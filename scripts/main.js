class DarkPDFMaker {
    constructor() {
        // i18n 인스턴스 참조
        this.i18n = window.i18n || this._createFallbackI18n();
        // DOM 요소들
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.uploadBtn = document.getElementById('uploadBtn');
        this.progressSection = document.getElementById('progressSection');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.statusSection = document.getElementById('statusSection');
        this.statusIcon = document.getElementById('statusIcon');
        this.statusMessage = document.getElementById('statusMessage');
        this.previewSection = document.getElementById('previewSection');
        this.previewBefore = document.getElementById('previewBefore');
        this.previewAfter = document.getElementById('previewAfter');
        this.downloadSection = document.getElementById('downloadSection');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        
        // 언어 선택기 요소들
        this.languageBtn = document.getElementById('languageBtn');
        this.languageText = document.getElementById('languageText');
        this.languageDropdown = document.getElementById('languageDropdown');

        // 상태 관리
        this.currentPDFFile = null;
        this.processedPDFBytes = null;
        this.originalImages = null;
        this.invertedImages = null;

        // 초기화
        this.init();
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
                    'error.pdf_only': 'Only PDF files can be uploaded.',
                    'error.file_too_large': 'File size exceeds 50MB.',
                    'error.no_pdf_to_download': 'No PDF to download.',
                    'error.download_failed': 'An error occurred during download.',
                    'error.unknown_error': 'An unknown error occurred.',
                    'success.download_started': 'Download started!',
                    'status.waiting': 'Waiting...',
                    'status.conversion_complete': 'Conversion completed!',
                    'progress.complete': '% complete',
                    'preview.original': 'Original',
                    'preview.darkmode': 'Dark Mode',
                    'preview.original_placeholder': 'The first page of the uploaded PDF will be displayed here.',
                    'preview.darkmode_placeholder': 'The first page of the converted dark mode PDF will be displayed here.',
                    'info.title': 'DarkPDF Maker v1.0',
                    'info.description': '• Web application for converting PDFs to dark mode\n• All processing is done locally in your browser\n• Files are not uploaded to servers',
                    'info.shortcuts': 'Shortcuts:\n• Ctrl/Cmd + O: Open file\n• Ctrl/Cmd + S: Download\n• Ctrl/Cmd + R: Reset'
                };
                return fallbacks[key] || key;
            },
            getCurrentLanguage: () => 'en',
            setLanguage: () => {},
            updateAllTexts: () => {}
        };
    }
    
    /**
     * 안전한 번역 함수
     * @param {string} key
     * @param {...any} args
     * @returns {string}
     */
    _safeT(key, ...args) {
        try {
            return this.i18n.t(key, ...args);
        } catch (error) {
            console.warn(`Translation failed for key: ${key}`, error);
            return key;
        }
    }

    /**
     * 애플리케이션 초기화
     */
    init() {
        this.setupEventListeners();
        this.setupPDFProcessor();
        this.setupLanguageSelector();
        this.resetApp();
    }

    /**
     * 이벤트 리스너 설정
     */
    setupEventListeners() {
        // 파일 업로드 버튼
        this.uploadBtn.addEventListener('click', () => {
            this.fileInput.click();
        });

        // 파일 선택
        this.fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.handleFileUpload(file);
            }
        });

        // 드래그 앤 드롭
        this.uploadArea.addEventListener('click', () => {
            this.fileInput.click();
        });

        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.classList.add('dragover');
        });

        this.uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('dragover');
        });

        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileUpload(files[0]);
            }
        });

        // 다운로드 버튼
        this.downloadBtn.addEventListener('click', () => {
            this.downloadProcessedPDF();
        });

        // 리셋 버튼
        this.resetBtn.addEventListener('click', () => {
            this.resetApp();
        });

        // 키보드 단축키
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                if (e.key === 'o') {
                    e.preventDefault();
                    this.fileInput.click();
                } else if (e.key === 's' && this.processedPDFBytes) {
                    e.preventDefault();
                    this.downloadProcessedPDF();
                } else if (e.key === 'r') {
                    e.preventDefault();
                    this.resetApp();
                }
            }
        });
    }
    
    /**
     * 언어 선택기 설정
     */
    setupLanguageSelector() {
        // 언어 버튼 클릭 이벤트
        this.languageBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isVisible = this.languageDropdown.style.display !== 'none';
            this.languageDropdown.style.display = isVisible ? 'none' : 'block';
        });
        
        // 언어 옵션 클릭 이벤트
        const languageOptions = document.querySelectorAll('.language-option');
        languageOptions.forEach(option => {
            option.addEventListener('click', () => {
                const lang = option.getAttribute('data-lang');
                this.changeLanguage(lang);
                this.languageDropdown.style.display = 'none';
            });
        });
        
        // 외부 클릭 시 드롭다운 닫기
        document.addEventListener('click', (e) => {
            if (!this.languageBtn.contains(e.target) && !this.languageDropdown.contains(e.target)) {
                this.languageDropdown.style.display = 'none';
            }
        });
        
        // 초기 언어 설정
        this.updateLanguageUI();
        
        // 언어 변경 이벤트 리스너
        document.addEventListener('languageChanged', () => {
            this.updateLanguageUI();
            this.updateDynamicTexts();
        });
    }
    
    /**
     * 언어 변경
     * @param {string} language 
     */
    changeLanguage(language) {
        if (this.i18n && this.i18n.setLanguage) {
            this.i18n.setLanguage(language);
        }
    }
    
    /**
     * 언어 UI 업데이트
     */
    updateLanguageUI() {
        const currentLang = this.i18n.getCurrentLanguage ? this.i18n.getCurrentLanguage() : 'en';
        const langName = currentLang === 'ko' ? this._safeT('language.korean') : this._safeT('language.english');
        this.languageText.textContent = langName;
        
        // 활성 옵션 표시
        const options = document.querySelectorAll('.language-option');
        options.forEach(option => {
            option.classList.toggle('active', option.getAttribute('data-lang') === currentLang);
        });
    }
    
    /**
     * 동적으로 생성된 텍스트 업데이트
     */
    updateDynamicTexts() {
        // 미리보기 placeholder 텍스트 업데이트
        const previewBefore = document.getElementById('previewBefore');
        const previewAfter = document.getElementById('previewAfter');
        
        if (previewBefore && !previewBefore.querySelector('img')) {
            previewBefore.innerHTML = `
                <h4 data-i18n="preview.original">${this._safeT('preview.original')}</h4>
                <div class="preview-frame">
                    ${this._safeT('preview.original_placeholder')}
                </div>
            `;
        }
        
        if (previewAfter && !previewAfter.querySelector('img')) {
            previewAfter.innerHTML = `
                <h4 data-i18n="preview.darkmode">${this._safeT('preview.darkmode')}</h4>
                <div class="preview-frame">
                    ${this._safeT('preview.darkmode_placeholder')}
                </div>
            `;
        }
        
        // 진행률 텍스트 업데이트
        const progressText = document.getElementById('progressText');
        if (progressText && progressText.textContent.includes('%')) {
            const percentage = progressText.textContent.match(/\d+/)?.[0] || '0';
            progressText.textContent = `${percentage}${this._safeT('progress.complete')}`;
        }
    
    }

    /**
     * PDF 프로세서 콜백 설정
     */
    setupPDFProcessor() {
        // PDF 프로세서가 아직 로드되지 않은 경우 기다림
        if (!window.pdfProcessor) {
            console.warn('PDFProcessor not yet loaded, will retry...');
            setTimeout(() => this.setupPDFProcessor(), 100);
            return;
        }

        window.pdfProcessor.setProgressCallback((progress) => {
            this.updateProgress(progress);
        });

        window.pdfProcessor.setStatusCallback((status) => {
            this.updateStatus(status, '⏳');
        });
    }

    /**
     * 파일 업로드 처리
     * @param {File} file 
     */
    async handleFileUpload(file) {
        try {
            // 파일 유효성 검사
            if (!this.validateFile(file)) {
                return;
            }

            this.currentPDFFile = file;
            this.showLoading(true);
            this.hideAllSections();
            this.showSection(this.progressSection);
            this.showSection(this.statusSection);

            // PDF 처리 시작
            await this.processPDF(file);

        } catch (error) {
            this.handleError(error);
        } finally {
            this.showLoading(false);
        }
    }

    /**
     * 파일 유효성 검사
     * @param {File} file 
     * @returns {boolean}
     */
    validateFile(file) {
        // PDF 파일 확인
        if (file.type !== 'application/pdf') {
            this.showError(this._safeT('error.pdf_only'));
            return false;
        }

        // 파일 크기 확인 (50MB 제한)
        const maxSize = 50 * 1024 * 1024; // 50MB
        if (file.size > maxSize) {
            this.showError(this._safeT('error.file_too_large'));
            return false;
        }

        return true;
    }

    /**
     * PDF 처리 메인 로직
     * @param {File} file 
     */
    async processPDF(file) {
        try {
            // PDF 정보 가져오기
            const pdfInfo = await window.pdfProcessor.getPDFInfo(file);
            console.log('PDF 정보:', pdfInfo);

            // 미리보기 이미지 생성
            const previewImage = await window.pdfProcessor.generatePreviewImage(file);
            this.displayPreviewBefore(previewImage);

            // PDF 전체 처리 (변환 + 반전 + 재결합)
            const result = await window.pdfProcessor.processEntirePDF(file, {
                scale: 2.0,
                invertType: 'normal', // 또는 'smart'
                quality: 1.0
            });

            this.processedPDFBytes = result.pdfBytes;
            this.originalImages = result.originalImages;
            this.invertedImages = result.invertedImages;

            // 반전된 미리보기 표시
            if (result.invertedImages.length > 0) {
                const firstInvertedImage = await window.imageProcessor.loadImageFromUrl(result.invertedImages[0]);
                const resizedInvertedImage = await window.imageProcessor.resizeImage(firstInvertedImage, 300, 400);
                this.displayPreviewAfter(resizedInvertedImage);
            }

            // 처리 완료 UI 표시
            this.showProcessingComplete();

        } catch (error) {
            throw new Error(this._safeT('error.pdf_processing_failed', error.message));
        }
    }

    /**
     * 미리보기 이미지 표시 (원본)
     * @param {string} imageDataURL 
     */
    displayPreviewBefore(imageDataURL) {
        this.previewBefore.innerHTML = `
            <h4 data-i18n="preview.original">${this._safeT('preview.original')}</h4>
            <div class="preview-frame">
                <img src="${imageDataURL}" alt="${this._safeT('preview.original')}" />
            </div>
        `;
        this.showSection(this.previewSection);
    }

    /**
     * 미리보기 이미지 표시 (반전)
     * @param {string} imageDataURL 
     */
    displayPreviewAfter(imageDataURL) {
        this.previewAfter.innerHTML = `
            <h4 data-i18n="preview.darkmode">${this._safeT('preview.darkmode')}</h4>
            <div class="preview-frame">
                <img src="${imageDataURL}" alt="${this._safeT('preview.darkmode')}" />
            </div>
        `;
    }

    /**
     * 처리 완료 UI 표시
     */
    showProcessingComplete() {
        this.updateStatus(this._safeT('status.conversion_complete'), '✅');
        this.updateProgress(100);
        
        setTimeout(() => {
            this.hideSection(this.progressSection);
            this.hideSection(this.statusSection);
            this.showSection(this.downloadSection);
        }, 1000);
    }

    /**
     * 처리된 PDF 다운로드
     */
    downloadProcessedPDF() {
        if (!this.processedPDFBytes) {
            this.showError(this._safeT('error.no_pdf_to_download'));
            return;
        }

        try {
            const blob = new Blob([this.processedPDFBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = this.generateFileName();
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            URL.revokeObjectURL(url);
            
            this.showSuccess(this._safeT('success.download_started'));
        } catch (error) {
            this.handleError(new Error(this._safeT('error.download_failed')));
        }
    }

    /**
     * 파일명 생성
     * @returns {string}
     */
    generateFileName() {
        const now = new Date();
        const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const originalName = this.currentPDFFile ? 
            this.currentPDFFile.name.replace('.pdf', '') : 
            'document';
        
        return `${originalName}_dark_${timestamp}.pdf`;
    }

    /**
     * 진행률 업데이트
     * @param {number} progress 
     */
    updateProgress(progress) {
        this.progressFill.style.width = `${progress}%`;
        this.progressText.textContent = `${progress}${this._safeT('progress.complete')}`;
    }

    /**
     * 상태 메시지 업데이트
     * @param {string} message 
     * @param {string} icon 
     */
    updateStatus(message, icon = '⏳') {
        this.statusIcon.textContent = icon;
        this.statusMessage.textContent = message;
    }

    /**
     * 섹션 표시
     * @param {HTMLElement} section 
     */
    showSection(section) {
        section.style.display = 'block';
        section.classList.add('fade-in');
    }

    /**
     * 섹션 숨기기
     * @param {HTMLElement} section 
     */
    hideSection(section) {
        section.style.display = 'none';
        section.classList.remove('fade-in');
    }

    /**
     * 모든 섹션 숨기기
     */
    hideAllSections() {
        this.hideSection(this.progressSection);
        this.hideSection(this.statusSection);
        this.hideSection(this.previewSection);
        this.hideSection(this.downloadSection);
    }

    /**
     * 로딩 오버레이 표시/숨기기
     * @param {boolean} show 
     */
    showLoading(show) {
        this.loadingOverlay.style.display = show ? 'flex' : 'none';
    }

    /**
     * 성공 메시지 표시
     * @param {string} message 
     */
    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    /**
     * 에러 메시지 표시
     * @param {string} message 
     */
    showError(message) {
        this.showNotification(message, 'error');
        this.updateStatus(message, '❌');
        this.showSection(this.statusSection);
    }

    /**
     * 알림 메시지 표시
     * @param {string} message 
     * @param {string} type 
     */
    showNotification(message, type = 'info') {
        // 간단한 알림 구현 (실제로는 더 정교한 토스트 알림 라이브러리 사용 권장)
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            background: ${type === 'error' ? '#dc3545' : type === 'success' ? '#28a745' : '#007bff'};
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    /**
     * 에러 처리
     * @param {Error} error 
     */
    handleError(error) {
        console.error('DarkPDF Maker 오류:', error);
        this.showError(error.message || this._safeT('error.unknown_error'));
        this.showLoading(false);
    }

    /**
     * 애플리케이션 리셋
     */
    resetApp() {
        // 상태 초기화
        this.currentPDFFile = null;
        this.processedPDFBytes = null;
        this.originalImages = null;
        this.invertedImages = null;

        // UI 초기화
        this.hideAllSections();
        this.showLoading(false);
        this.updateProgress(0);
        this.updateStatus(this._safeT('status.waiting'), '⏳');

        // 파일 입력 초기화
        this.fileInput.value = '';

        // 미리보기 초기화
        this.previewBefore.innerHTML = `
            <h4 data-i18n="preview.original">${this._safeT('preview.original')}</h4>
            <div class="preview-frame">
                ${this._safeT('preview.original_placeholder')}
            </div>
        `;
        
        this.previewAfter.innerHTML = `
            <h4 data-i18n="preview.darkmode">${this._safeT('preview.darkmode')}</h4>
            <div class="preview-frame">
                ${this._safeT('preview.darkmode_placeholder')}
            </div>
        `;

        // 드래그 상태 초기화
        this.uploadArea.classList.remove('dragover');

        // 메모리 정리
        if (window.imageProcessor) {
            window.imageProcessor.cleanup();
        }
        if (window.pdfProcessor) {
            window.pdfProcessor.cleanup();
        }
    }

    /**
     * 애플리케이션 정보 표시
     */
    showInfo() {
        const info = `${this._safeT('info.title')}

${this._safeT('info.description')}

${this._safeT('info.shortcuts')}`;
        
        alert(info);
    }
}

// CSS 애니메이션 추가
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .notification {
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
`;
document.head.appendChild(style);

// DOM이 로드되면 애플리케이션 시작
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // 다국어 시스템 초기화 대기
        await window.i18n.waitForInitialization();
        
        // 모든 텍스트 업데이트
        window.i18n.updateAllTexts();
        
        // 메인 애플리케이션 초기화
        window.darkPDFMaker = new DarkPDFMaker();
        
        // 개발자 도구에서 사용할 수 있도록 전역 함수 추가
        window.showAppInfo = () => window.darkPDFMaker.showInfo();
        
        console.log('🌙 DarkPDF Maker가 로드되었습니다!');
        console.log('ℹ️  정보를 보려면 showAppInfo()를 실행하세요.');
    } catch (error) {
        console.error('🚨 애플리케이션 초기화 실패:', error);
        // fallback: 기본 영어로 애플리케이션 시작
        window.darkPDFMaker = new DarkPDFMaker();
    }
});