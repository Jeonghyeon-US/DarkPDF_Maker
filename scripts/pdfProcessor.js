class PDFProcessor {
    constructor(i18nInstance = null) {
        // PDF.js 라이브러리 초기화
        if (typeof pdfjsLib !== 'undefined') {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 
                'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
        
        this.progressCallback = null;
        this.statusCallback = null;
        this.i18n = i18nInstance || window.i18n || this._createFallbackI18n();
    }
    
    /**
     * fallback i18n 객체 생성
     * @returns {Object}
     */
    _createFallbackI18n() {
        return {
            t: (key, ...args) => {
                // 기본 영어 메시지로 fallback
                const fallbacks = {
                    'status.loading_pdf': 'Loading PDF file...',
                    'status.pdf_loaded': `PDF loaded (${args[0]} pages)`,
                    'status.converting_to_images': `Converting PDF to images... (${args[0]}/${args[1]})`,
                    'status.pdf_conversion_complete': `PDF conversion complete (${args[0]} pages)`,
                    'status.creating_pdf': 'Creating PDF document...',
                    'status.generating_pdf': `Generating PDF... (${args[0]}/${args[1]})`,
                    'status.pdf_generation_complete': 'PDF generation complete!',
                    'status.inverting_colors': `Inverting image colors... (${args[0]}/${args[1]})`,
                    'error.pdf_load_failed': `PDF loading failed: ${args[0]}`,
                    'error.page_render_failed': `Page ${args[0]} rendering failed: ${args[1]}`,
                    'error.pdf_processing_failed': `PDF processing failed: ${args[0]}`,
                    'error.pdf_generation_failed': `PDF generation failed: ${args[0]}`,
                    'error.preview_generation_failed': `Preview generation failed: ${args[0]}`,
                    'error.pdf_info_failed': `PDF information reading failed: ${args[0]}`,
                    'pdf.info.untitled': 'Untitled',
                    'pdf.info.unknown_author': 'Unknown Author',
                    'pdf.info.unknown_creator': 'Unknown Creator'
                };
                return fallbacks[key] || key;
            }
        };
    }

    /**
     * 진행 상황 콜백 설정
     * @param {Function} callback 
     */
    setProgressCallback(callback) {
        this.progressCallback = callback;
    }

    /**
     * 상태 메시지 콜백 설정
     * @param {Function} callback 
     */
    setStatusCallback(callback) {
        this.statusCallback = callback;
    }

    /**
     * PDF 파일을 로드합니다
     * @param {File} pdfFile 
     * @returns {Promise<PDFDocumentProxy>}
     */
    async loadPDF(pdfFile) {
        try {
            this.updateStatus(this.i18n.t('status.loading_pdf'));
            
            const arrayBuffer = await pdfFile.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            
            this.updateStatus(this.i18n.t('status.pdf_loaded', pdf.numPages));
            return pdf;
        } catch (error) {
            throw new Error(this.i18n.t('error.pdf_load_failed', error.message));
        }
    }

    /**
     * PDF의 특정 페이지를 이미지로 변환합니다
     * @param {PDFDocumentProxy} pdf 
     * @param {number} pageNum 
     * @param {number} scale - 스케일 (기본값: 2.0)
     * @returns {Promise<string>} 이미지 Data URL
     */
    async renderPageToImage(pdf, pageNum, scale = 2.0) {
        try {
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale });

            // Canvas 생성
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            // 페이지 렌더링
            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };

            await page.render(renderContext).promise;

            // Canvas를 Data URL로 변환
            return canvas.toDataURL('image/png', 1.0);
        } catch (error) {
            throw new Error(this.i18n.t('error.page_render_failed', pageNum, error.message));
        }
    }

    /**
     * PDF의 모든 페이지를 이미지로 변환합니다
     * @param {File} pdfFile 
     * @param {Object} options 
     * @returns {Promise<Array<string>>} 이미지 Data URL 배열
     */
    async convertPDFToImages(pdfFile, options = {}) {
        const { scale = 2.0, format = 'image/png' } = options;
        
        try {
            const pdf = await this.loadPDF(pdfFile);
            const numPages = pdf.numPages;
            const images = [];

            this.updateStatus(this.i18n.t('status.converting_to_images', 0, numPages));

            for (let i = 1; i <= numPages; i++) {
                this.updateProgress((i - 1) / numPages * 50); // 50%까지가 PDF→이미지 변환
                this.updateStatus(this.i18n.t('status.converting_to_images', i, numPages));

                const imageDataURL = await this.renderPageToImage(pdf, i, scale);
                images.push(imageDataURL);

                // 브라우저가 멈추지 않도록 잠시 대기
                await this.sleep(10);
            }

            this.updateStatus(this.i18n.t('status.pdf_conversion_complete', numPages));
            return images;
        } catch (error) {
            throw new Error(this.i18n.t('error.pdf_processing_failed', error.message));
        }
    }

    /**
     * 이미지 배열을 PDF로 결합합니다
     * @param {Array<string>} imageDataURLs - 이미지 Data URL 배열
     * @param {Object} options 
     * @returns {Promise<Uint8Array>} PDF 바이트 배열
     */
    async combineImagesToPDF(imageDataURLs, options = {}) {
        const { 
            title = 'DarkPDF 변환 결과',
            author = 'DarkPDF Maker'
        } = options;

        try {
            this.updateStatus(this.i18n.t('status.creating_pdf'));

            // PDF 문서 생성
            const pdfDoc = await PDFLib.PDFDocument.create();
            pdfDoc.setTitle(title);
            pdfDoc.setAuthor(author);
            pdfDoc.setCreationDate(new Date());

            const totalImages = imageDataURLs.length;
            
            for (let i = 0; i < totalImages; i++) {
                const progress = 50 + (i / totalImages * 50); // 50%부터 100%까지가 PDF 생성
                this.updateProgress(progress);
                this.updateStatus(this.i18n.t('status.generating_pdf', i + 1, totalImages));

                const imageDataURL = imageDataURLs[i];
                
                // Data URL에서 이미지 임베드
                let image;
                if (imageDataURL.startsWith('data:image/png')) {
                    image = await pdfDoc.embedPng(imageDataURL);
                } else if (imageDataURL.startsWith('data:image/jpeg') || imageDataURL.startsWith('data:image/jpg')) {
                    image = await pdfDoc.embedJpg(imageDataURL);
                } else {
                    // PNG로 기본 처리
                    image = await pdfDoc.embedPng(imageDataURL);
                }

                // 페이지 추가
                const page = pdfDoc.addPage();
                const { width, height } = page.getSize();

                // 이미지 크기를 페이지에 맞게 조정
                const imageRatio = image.width / image.height;
                const pageRatio = width / height;

                let imageWidth, imageHeight;
                if (imageRatio > pageRatio) {
                    // 이미지가 페이지보다 더 넓음
                    imageWidth = width;
                    imageHeight = width / imageRatio;
                } else {
                    // 이미지가 페이지보다 더 높음
                    imageHeight = height;
                    imageWidth = height * imageRatio;
                }

                // 이미지를 페이지 중앙에 배치
                const x = (width - imageWidth) / 2;
                const y = (height - imageHeight) / 2;

                page.drawImage(image, {
                    x: x,
                    y: y,
                    width: imageWidth,
                    height: imageHeight,
                });

                // 브라우저가 멈추지 않도록 잠시 대기
                await this.sleep(10);
            }

            this.updateStatus(this.i18n.t('status.pdf_generation_complete'));
            this.updateProgress(100);

            // PDF 바이트 배열 반환
            const pdfBytes = await pdfDoc.save();
            return pdfBytes;
        } catch (error) {
            throw new Error(this.i18n.t('error.pdf_generation_failed', error.message));
        }
    }

    /**
     * PDF 파일의 전체 처리 (변환 + 색상반전 + 재결합)
     * @param {File} pdfFile 
     * @param {Object} options 
     * @returns {Promise<Uint8Array>}
     */
    async processEntirePDF(pdfFile, options = {}) {
        const { 
            scale = 2.0,
            invertType = 'normal', // 'normal' 또는 'smart'
            quality = 1.0
        } = options;

        try {
            // 1. PDF를 이미지로 변환
            const originalImages = await this.convertPDFToImages(pdfFile, { scale });
            
            // 2. 각 이미지의 색상 반전
            const invertedImages = [];
            const totalImages = originalImages.length;

            for (let i = 0; i < totalImages; i++) {
                const progress = 25 + (i / totalImages * 50); // 25%~75%가 색상반전
                this.updateProgress(progress);
                this.updateStatus(this.i18n.t('status.inverting_colors', i + 1, totalImages));

                const originalImage = await window.imageProcessor.loadImageFromUrl(originalImages[i]);
                
                let invertedDataURL;
                if (invertType === 'smart') {
                    invertedDataURL = await window.imageProcessor.smartInvertImageColors(originalImage, { quality });
                } else {
                    invertedDataURL = await window.imageProcessor.invertImageColors(originalImage, { quality });
                }
                
                invertedImages.push(invertedDataURL);
                
                // 브라우저가 멈추지 않도록 잠시 대기
                await this.sleep(10);
            }

            // 3. 반전된 이미지들을 PDF로 결합
            const pdfBytes = await this.combineImagesToPDF(invertedImages);

            return {
                pdfBytes,
                originalImages,
                invertedImages
            };
        } catch (error) {
            throw new Error(this.i18n.t('error.pdf_processing_failed', error.message));
        }
    }

    /**
     * PDF 파일 정보 얻기
     * @param {File} pdfFile 
     * @returns {Promise<Object>}
     */
    async getPDFInfo(pdfFile) {
        try {
            const pdf = await this.loadPDF(pdfFile);
            const metadata = await pdf.getMetadata();
            
            return {
                numPages: pdf.numPages,
                title: metadata.info.Title || this.i18n.t('pdf.info.untitled'),
                author: metadata.info.Author || this.i18n.t('pdf.info.unknown_author'),
                creator: metadata.info.Creator || this.i18n.t('pdf.info.unknown_creator'),
                creationDate: metadata.info.CreationDate || null,
                modificationDate: metadata.info.ModDate || null,
                fileSize: pdfFile.size
            };
        } catch (error) {
            throw new Error(this.i18n.t('error.pdf_info_failed', error.message));
        }
    }

    /**
     * 미리보기용 첫 페이지 이미지 생성
     * @param {File} pdfFile 
     * @param {number} maxWidth 
     * @param {number} maxHeight 
     * @returns {Promise<string>}
     */
    async generatePreviewImage(pdfFile, maxWidth = 300, maxHeight = 400) {
        try {
            const pdf = await this.loadPDF(pdfFile);
            const firstPageImage = await this.renderPageToImage(pdf, 1, 1.0);
            
            // 이미지 크기 조정
            const image = await window.imageProcessor.loadImageFromUrl(firstPageImage);
            const resizedImage = await window.imageProcessor.resizeImage(image, maxWidth, maxHeight);
            
            return resizedImage;
        } catch (error) {
            throw new Error(this.i18n.t('error.preview_generation_failed', error.message));
        }
    }

    /**
     * 상태 메시지 업데이트
     * @param {string} message 
     */
    updateStatus(message) {
        if (this.statusCallback) {
            this.statusCallback(message);
        }
    }

    /**
     * 진행률 업데이트
     * @param {number} progress (0-100)
     */
    updateProgress(progress) {
        if (this.progressCallback) {
            this.progressCallback(Math.round(progress));
        }
    }

    /**
     * 비동기 대기 함수
     * @param {number} ms 
     * @returns {Promise<void>}
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 메모리 정리
     */
    cleanup() {
        // 필요시 추가적인 정리 작업
    }
}

// 전역 인스턴스 생성 (의존성 주입 지원)
if (typeof window !== 'undefined') {
    // i18n이 초기화될 때까지 대기 후 생성
    document.addEventListener('i18nInitialized', () => {
        window.pdfProcessor = new PDFProcessor(window.i18n);
    });
    
    // fallback: i18n 이벤트가 없을 경우 직접 생성
    setTimeout(() => {
        if (!window.pdfProcessor) {
            window.pdfProcessor = new PDFProcessor();
        }
    }, 200);
}