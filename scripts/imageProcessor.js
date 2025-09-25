class ImageProcessor {
    constructor(i18nInstance = null) {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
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
                    'error.image_load_failed': 'Unable to load image.',
                    'error.image_inversion_failed': `Image color inversion failed: ${args[0]}`,
                    'error.smart_inversion_failed': `Smart image color inversion failed: ${args[0]}`
                };
                return fallbacks[key] || key;
            }
        };
    }

    /**
     * 이미지 파일을 로드하여 HTMLImageElement로 반환
     * @param {File|Blob} imageFile 
     * @returns {Promise<HTMLImageElement>}
     */
    async loadImage(imageFile) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const url = URL.createObjectURL(imageFile);
            
            img.onload = () => {
                URL.revokeObjectURL(url);
                resolve(img);
            };
            
            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error(this.i18n.t('error.image_load_failed')));
            };
            
            img.src = url;
        });
    }

    /**
     * 이미지 URL에서 이미지를 로드
     * @param {string} imageUrl 
     * @returns {Promise<HTMLImageElement>}
     */
    async loadImageFromUrl(imageUrl) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            
            img.onload = () => {
                resolve(img);
            };
            
            img.onerror = () => {
                reject(new Error(this.i18n.t('error.image_load_failed')));
            };
            
            img.src = imageUrl;
        });
    }

    /**
     * 이미지의 색상을 반전시킵니다
     * @param {HTMLImageElement} image 
     * @param {Object} options - 반전 옵션
     * @param {number} options.quality - 이미지 품질 (0.1 ~ 1.0, 기본값: 1.0)
     * @param {string} options.format - 출력 형식 ('image/png', 'image/jpeg', 기본값: 'image/png')
     * @returns {Promise<string>} 반전된 이미지의 Data URL
     */
    async invertImageColors(image, options = {}) {
        const { quality = 1.0, format = 'image/png' } = options;
        
        try {
            // Canvas 크기를 이미지 크기에 맞게 조정
            this.canvas.width = image.width;
            this.canvas.height = image.height;

            // 이미지를 Canvas에 그리기
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(image, 0, 0);

            // 이미지 데이터 가져오기
            const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
            const data = imageData.data;

            // 픽셀별로 색상 반전 처리
            for (let i = 0; i < data.length; i += 4) {
                data[i] = 255 - data[i];         // Red
                data[i + 1] = 255 - data[i + 1]; // Green
                data[i + 2] = 255 - data[i + 2]; // Blue
                // Alpha 채널(data[i + 3])은 그대로 유지
            }

            // 반전된 이미지 데이터를 Canvas에 적용
            this.ctx.putImageData(imageData, 0, 0);

            // Canvas를 Data URL로 변환하여 반환
            return this.canvas.toDataURL(format, quality);
        } catch (error) {
            throw new Error(this.i18n.t('error.image_inversion_failed', error.message));
        }
    }

    /**
     * 이미지에 스마트 색상 반전을 적용합니다 (텍스트 가독성 향상)
     * @param {HTMLImageElement} image 
     * @param {Object} options - 반전 옵션
     * @returns {Promise<string>} 반전된 이미지의 Data URL
     */
    async smartInvertImageColors(image, options = {}) {
        const { quality = 1.0, format = 'image/png', threshold = 128 } = options;
        
        try {
            // Canvas 크기를 이미지 크기에 맞게 조정
            this.canvas.width = image.width;
            this.canvas.height = image.height;

            // 이미지를 Canvas에 그리기
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(image, 0, 0);

            // 이미지 데이터 가져오기
            const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
            const data = imageData.data;

            // 픽셀별로 스마트 색상 반전 처리
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];

                // 밝기 계산 (가중 평균)
                const brightness = 0.299 * r + 0.587 * g + 0.114 * b;

                // 밝기에 따른 반전 처리
                if (brightness > threshold) {
                    // 밝은 색상은 어둡게
                    data[i] = Math.max(0, r - 200);
                    data[i + 1] = Math.max(0, g - 200);
                    data[i + 2] = Math.max(0, b - 200);
                } else {
                    // 어두운 색상은 밝게
                    data[i] = Math.min(255, r + 200);
                    data[i + 1] = Math.min(255, g + 200);
                    data[i + 2] = Math.min(255, b + 200);
                }
            }

            // 반전된 이미지 데이터를 Canvas에 적용
            this.ctx.putImageData(imageData, 0, 0);

            // Canvas를 Data URL로 변환하여 반환
            return this.canvas.toDataURL(format, quality);
        } catch (error) {
            throw new Error(this.i18n.t('error.smart_inversion_failed', error.message));
        }
    }

    /**
     * Canvas 이미지를 Blob으로 변환
     * @param {string} format - 이미지 형식
     * @param {number} quality - 이미지 품질
     * @returns {Promise<Blob>}
     */
    async canvasToBlob(format = 'image/png', quality = 1.0) {
        return new Promise((resolve) => {
            this.canvas.toBlob(resolve, format, quality);
        });
    }

    /**
     * 이미지 크기 조정
     * @param {HTMLImageElement} image 
     * @param {number} maxWidth - 최대 너비
     * @param {number} maxHeight - 최대 높이
     * @returns {Promise<string>} 크기 조정된 이미지의 Data URL
     */
    async resizeImage(image, maxWidth, maxHeight) {
        const ratio = Math.min(maxWidth / image.width, maxHeight / image.height);
        const width = image.width * ratio;
        const height = image.height * ratio;

        this.canvas.width = width;
        this.canvas.height = height;

        this.ctx.clearRect(0, 0, width, height);
        this.ctx.drawImage(image, 0, 0, width, height);

        return this.canvas.toDataURL('image/png', 1.0);
    }

    /**
     * 이미지 데이터 URL을 Blob으로 변환
     * @param {string} dataURL 
     * @returns {Blob}
     */
    dataURLToBlob(dataURL) {
        const arr = dataURL.split(',');
        const mime = arr[0].match(/:(.*?);/)[1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        
        return new Blob([u8arr], { type: mime });
    }

    /**
     * 이미지 품질과 용량 최적화
     * @param {HTMLImageElement} image 
     * @param {Object} options 
     * @returns {Promise<string>}
     */
    async optimizeImage(image, options = {}) {
        const { 
            maxWidth = 1920, 
            maxHeight = 1080, 
            quality = 0.9,
            format = 'image/jpeg'
        } = options;

        // 크기가 너무 크면 리사이즈
        if (image.width > maxWidth || image.height > maxHeight) {
            const resizedDataURL = await this.resizeImage(image, maxWidth, maxHeight);
            const resizedImage = await this.loadImageFromUrl(resizedDataURL);
            
            this.canvas.width = resizedImage.width;
            this.canvas.height = resizedImage.height;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(resizedImage, 0, 0);
        } else {
            this.canvas.width = image.width;
            this.canvas.height = image.height;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(image, 0, 0);
        }

        return this.canvas.toDataURL(format, quality);
    }

    /**
     * Canvas 정리 (메모리 최적화)
     */
    cleanup() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.canvas.width = 0;
        this.canvas.height = 0;
    }
}

// 전역 인스턴스 생성 (의존성 주입 지원)
if (typeof window !== 'undefined') {
    // i18n이 초기화될 때까지 대기 후 생성
    document.addEventListener('i18nInitialized', () => {
        window.imageProcessor = new ImageProcessor(window.i18n);
    });
    
    // fallback: i18n 이벤트가 없을 경우 직접 생성
    setTimeout(() => {
        if (!window.imageProcessor) {
            window.imageProcessor = new ImageProcessor();
        }
    }, 200);
}