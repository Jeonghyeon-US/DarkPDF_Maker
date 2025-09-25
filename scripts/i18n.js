class I18nManager {
    constructor() {
        this.currentLanguage = 'en';
        this.defaultLanguage = 'en';
        this._isInitialized = false;
        this._initPromise = null;
        this.translations = {
            en: {
                // Header
                'app.title': '📄 DarkPDF Maker',
                'app.subtitle': 'Easily convert scanned PDFs to dark mode',
                
                // Upload Section
                'upload.title': 'Drag and drop your PDF file here or click',
                'upload.subtitle': 'Supported format: PDF (max 50MB)',
                'upload.button': 'Select File',
                
                // Progress Section
                'progress.processing': 'Processing...',
                'progress.complete': '% complete',
                
                // Status Messages
                'status.waiting': 'Waiting...',
                'status.loading_pdf': 'Loading PDF file...',
                'status.pdf_loaded': 'PDF loaded ({0} pages)',
                'status.converting_to_images': 'Converting PDF to images... ({0}/{1})',
                'status.pdf_conversion_complete': 'PDF conversion complete ({0} pages)',
                'status.creating_pdf': 'Creating PDF document...',
                'status.generating_pdf': 'Generating PDF... ({0}/{1})',
                'status.pdf_generation_complete': 'PDF generation complete!',
                'status.inverting_colors': 'Inverting image colors... ({0}/{1})',
                'status.conversion_complete': 'Conversion completed!',
                
                // Preview Section
                'preview.title': 'Conversion Preview',
                'preview.original': 'Original',
                'preview.darkmode': 'Dark Mode',
                'preview.arrow': '→',
                'preview.original_placeholder': 'The first page of the uploaded PDF will be displayed here.',
                'preview.darkmode_placeholder': 'The first page of the converted dark mode PDF will be displayed here.',
                
                // Download Section
                'download.title': 'Conversion Complete!',
                'download.subtitle': 'Your dark mode PDF is ready.',
                'download.button': '📥 Download Dark Mode PDF',
                'download.reset': 'Convert New File',
                
                // Footer
                'footer.title': 'DarkPDF Maker - Dark Mode Converter for Scanned PDFs',
                'footer.subtitle': 'Processed securely in your web browser (files are not uploaded to servers)',
                
                // Loading
                'loading.text': 'Processing PDF...',
                
                // Error Messages
                'error.pdf_only': 'Only PDF files can be uploaded.',
                'error.file_too_large': 'File size exceeds 50MB.',
                'error.pdf_load_failed': 'PDF loading failed: {0}',
                'error.pdf_processing_failed': 'PDF processing failed: {0}',
                'error.image_inversion_failed': 'Image color inversion failed: {0}',
                'error.smart_inversion_failed': 'Smart image color inversion failed: {0}',
                'error.pdf_generation_failed': 'PDF generation failed: {0}',
                'error.page_render_failed': 'Page {0} rendering failed: {1}',
                'error.preview_generation_failed': 'Preview generation failed: {0}',
                'error.pdf_info_failed': 'PDF information reading failed: {0}',
                'error.no_pdf_to_download': 'No PDF to download.',
                'error.download_failed': 'An error occurred during download.',
                'error.unknown_error': 'An unknown error occurred.',
                'error.image_load_failed': 'Unable to load image.',
                
                // Success Messages
                'success.download_started': 'Download started!',
                
                // App Info
                'info.title': 'DarkPDF Maker v1.0',
                'info.description': '• Web application for converting PDFs to dark mode\n• All processing is done locally in your browser\n• Files are not uploaded to servers',
                'info.shortcuts': 'Shortcuts:\n• Ctrl/Cmd + O: Open file\n• Ctrl/Cmd + S: Download\n• Ctrl/Cmd + R: Reset',
                
                // PDF Info
                'pdf.info.title': 'Title',
                'pdf.info.author': 'Author',
                'pdf.info.creator': 'Creator',
                'pdf.info.untitled': 'Untitled',
                'pdf.info.unknown_author': 'Unknown Author',
                'pdf.info.unknown_creator': 'Unknown Creator',
                
                // Language
                'language.english': 'English',
                'language.korean': '한국어',
                'language.switch': 'Switch Language',
            },
            
            ko: {
                // Header
                'app.title': '📄 DarkPDF Maker',
                'app.subtitle': '스캔된 PDF를 쉽게 다크모드로 변환하세요',
                
                // Upload Section
                'upload.title': 'PDF 파일을 여기에 드래그하거나 클릭하세요',
                'upload.subtitle': '지원 형식: PDF (최대 50MB)',
                'upload.button': '파일 선택',
                
                // Progress Section
                'progress.processing': '처리 중...',
                'progress.complete': '% 완료',
                
                // Status Messages
                'status.waiting': '대기 중...',
                'status.loading_pdf': 'PDF 파일을 로드하는 중...',
                'status.pdf_loaded': 'PDF 로드 완료 ({0}페이지)',
                'status.converting_to_images': 'PDF를 이미지로 변환 중... ({0}/{1})',
                'status.pdf_conversion_complete': 'PDF 변환 완료 ({0}페이지)',
                'status.creating_pdf': 'PDF 문서를 생성하는 중...',
                'status.generating_pdf': 'PDF 생성 중... ({0}/{1})',
                'status.pdf_generation_complete': 'PDF 생성 완료!',
                'status.inverting_colors': '이미지 색상 반전 중... ({0}/{1})',
                'status.conversion_complete': '변환이 완료되었습니다!',
                
                // Preview Section
                'preview.title': '변환 미리보기',
                'preview.original': '원본',
                'preview.darkmode': '다크모드',
                'preview.arrow': '→',
                'preview.original_placeholder': '업로드된 PDF의 첫 페이지가 여기에 표시됩니다.',
                'preview.darkmode_placeholder': '변환된 다크모드 PDF의 첫 페이지가 여기에 표시됩니다.',
                
                // Download Section
                'download.title': '변환 완료!',
                'download.subtitle': '다크모드 PDF가 준비되었습니다.',
                'download.button': '📥 다크모드 PDF 다운로드',
                'download.reset': '새 파일 변환',
                
                // Footer
                'footer.title': 'DarkPDF Maker - 스캔된 PDF를 위한 다크모드 변환기',
                'footer.subtitle': '웹 브라우저에서 안전하게 처리됩니다 (파일이 서버에 업로드되지 않음)',
                
                // Loading
                'loading.text': 'PDF를 처리하고 있습니다...',
                
                // Error Messages
                'error.pdf_only': 'PDF 파일만 업로드 가능합니다.',
                'error.file_too_large': '파일 크기가 50MB를 초과합니다.',
                'error.pdf_load_failed': 'PDF 로드 실패: {0}',
                'error.pdf_processing_failed': 'PDF 처리 중 오류가 발생했습니다: {0}',
                'error.image_inversion_failed': '이미지 색상 반전 중 오류가 발생했습니다: {0}',
                'error.smart_inversion_failed': '스마트 이미지 색상 반전 중 오류가 발생했습니다: {0}',
                'error.pdf_generation_failed': 'PDF 생성 실패: {0}',
                'error.page_render_failed': '페이지 {0} 렌더링 실패: {1}',
                'error.preview_generation_failed': '미리보기 생성 실패: {0}',
                'error.pdf_info_failed': 'PDF 정보 읽기 실패: {0}',
                'error.no_pdf_to_download': '다운로드할 PDF가 없습니다.',
                'error.download_failed': '다운로드 중 오류가 발생했습니다.',
                'error.unknown_error': '알 수 없는 오류가 발생했습니다.',
                'error.image_load_failed': '이미지를 로드할 수 없습니다.',
                
                // Success Messages
                'success.download_started': '다운로드가 시작되었습니다!',
                
                // App Info
                'info.title': 'DarkPDF Maker v1.0',
                'info.description': '• PDF를 다크모드로 변환하는 웹 애플리케이션\n• 모든 처리는 브라우저에서 로컬로 수행됩니다\n• 파일이 서버에 업로드되지 않습니다',
                'info.shortcuts': '단축키:\n• Ctrl/Cmd + O: 파일 열기\n• Ctrl/Cmd + S: 다운로드\n• Ctrl/Cmd + R: 리셋',
                
                // PDF Info
                'pdf.info.title': '제목',
                'pdf.info.author': '저자',
                'pdf.info.creator': '생성자',
                'pdf.info.untitled': '제목 없음',
                'pdf.info.unknown_author': '저자 미상',
                'pdf.info.unknown_creator': '생성자 미상',
                
                // Language
                'language.english': 'English',
                'language.korean': '한국어',
                'language.switch': '언어 변경',
            }
        };
        
        this._initPromise = this.init();
    }
    
    /**
     * 다국어 시스템 초기화
     * @returns {Promise<void>}
     */
    async init() {
        // 로컬 스토리지에서 저장된 언어 설정 확인
        const savedLang = localStorage.getItem('darkpdf-language');
        
        // 언어 설정 (우선순위: 저장된 언어 > 기본 언어(영어))
        // 글로벌 사용자를 위해 기본값은 항상 영어로 설정
        this.currentLanguage = savedLang || 'en';
        
        // 초기화 완료를 나타내는 Promise resolve
        this._isInitialized = true;
        
        console.log(`🌍 Language initialized: ${this.currentLanguage}`);
        
        // 초기화 완료 이벤트 발생
        document.dispatchEvent(new CustomEvent('i18nInitialized', {
            detail: { language: this.currentLanguage }
        }));
    }
    
    /**
     * 언어 변경
     * @param {string} language 
     */
    setLanguage(language) {
        if (!this.translations[language]) {
            console.warn(`Language '${language}' not supported, falling back to ${this.defaultLanguage}`);
            language = this.defaultLanguage;
        }
        
        this.currentLanguage = language;
        localStorage.setItem('darkpdf-language', language);
        
        console.log(`🌍 Language changed to: ${language}`);
        
        // 페이지의 모든 텍스트 업데이트
        this.updateAllTexts();
        
        // 언어 변경 이벤트 발생
        document.dispatchEvent(new CustomEvent('languageChanged', { 
            detail: { language } 
        }));
    }
    
    /**
     * 현재 언어 가져오기
     * @returns {string}
     */
    getCurrentLanguage() {
        return this.currentLanguage;
    }
    
    /**
     * 번역 텍스트 가져오기 (fallback 지원)
     * @param {string} key 
     * @param {...any} args 
     * @returns {string}
     */
    t(key, ...args) {
        // 초기화되지 않은 경우 영어 기본값 사용
        if (!this._isInitialized) {
            console.warn('i18n not initialized, using English fallback');
            const fallbackTranslation = this.translations['en']?.[key] || key;
            if (args.length > 0) {
                return fallbackTranslation.replace(/\{(\d+)\}/g, (match, index) => {
                    return args[index] !== undefined ? args[index] : match;
                });
            }
            return fallbackTranslation;
        }
        
        const translation = this.translations[this.currentLanguage]?.[key] 
                         || this.translations[this.defaultLanguage]?.[key]
                         || key;
        
        // 매개변수 치환 ({0}, {1} 등)
        if (args.length > 0) {
            return translation.replace(/\{(\d+)\}/g, (match, index) => {
                return args[index] !== undefined ? args[index] : match;
            });
        }
        
        return translation;
    }
    
    /**
     * 페이지의 모든 번역 가능한 텍스트 업데이트
     */
    updateAllTexts() {
        // data-i18n 속성을 가진 모든 요소 찾기
        const elements = document.querySelectorAll('[data-i18n]');
        
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const args = element.hasAttribute('data-i18n-args') 
                ? JSON.parse(element.getAttribute('data-i18n-args'))
                : [];
            
            element.textContent = this.t(key, ...args);
        });
        
        // data-i18n-placeholder 속성을 가진 요소들 처리
        const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
        placeholderElements.forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            element.placeholder = this.t(key);
        });
        
        // data-i18n-title 속성을 가진 요소들 처리
        const titleElements = document.querySelectorAll('[data-i18n-title]');
        titleElements.forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            element.title = this.t(key);
        });
        
        // HTML lang 속성 업데이트
        document.documentElement.lang = this.currentLanguage;
    }
    
    /**
     * 지원되는 모든 언어 목록 반환
     * @returns {Array<{code: string, name: string}>}
     */
    getSupportedLanguages() {
        return [
            { code: 'en', name: this.t('language.english') },
            { code: 'ko', name: this.t('language.korean') }
        ];
    }
    
    /**
     * 번역된 텍스트로 요소 업데이트 (매개변수 지원)
     * @param {string} elementId 
     * @param {string} key 
     * @param {...any} args 
     */
    updateElement(elementId, key, ...args) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = this.t(key, ...args);
        }
    }
    
    /**
     * HTML 요소에 번역 키 설정
     * @param {HTMLElement} element 
     * @param {string} key 
     * @param {Array} args 
     */
    setElementTranslation(element, key, args = []) {
        element.setAttribute('data-i18n', key);
        if (args.length > 0) {
            element.setAttribute('data-i18n-args', JSON.stringify(args));
        }
        element.textContent = this.t(key, ...args);
    }
    /**
     * 초기화 완료 여부 확인
     * @returns {boolean}
     */
    isInitialized() {
        return this._isInitialized;
    }
    
    /**
     * 초기화 완료까지 대기
     * @returns {Promise<void>}
     */
    async waitForInitialization() {
        if (this._initPromise) {
            await this._initPromise;
        }
    }
    
    /**
     * 안전한 번역 함수 (초기화 대기 포함)
     * @param {string} key
     * @param {...any} args
     * @returns {Promise<string>}
     */
    async safeT(key, ...args) {
        await this.waitForInitialization();
        return this.t(key, ...args);
    }
}

// 전역 인스턴스 생성
window.i18n = new I18nManager();