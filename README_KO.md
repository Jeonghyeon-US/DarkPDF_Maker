# 📄 DarkPDF Maker

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![No Dependencies](https://img.shields.io/badge/Dependencies-None-green.svg)]()

> 🌙 스캔된 PDF를 쉽게 다크모드로 변환하여 어두운 환경에서 편안한 독서 경험을 제공합니다

**DarkPDF Maker**는 스캔된 PDF 문서의 색상을 반전시켜 다크모드로 변환하는 클라이언트 사이드 웹 애플리케이션입니다. 어두운 환경에서도 텍스트의 선명도와 가독성을 유지하면서 편안한 독서가 가능합니다.

**[English README](README.md)** | **[라이브 데모](#데모)**

## ✨ 주요 특징

- **🌐 클라이언트 사이드 처리**: 모든 처리가 브라우저에서 로컬로 수행되며 파일이 서버에 업로드되지 않음
- **📤 드래그 앤 드롭 지원**: 직관적인 파일 업로드 인터페이스
- **🔄 실시간 미리보기**: 변환 전후 비교를 실시간으로 확인 가능
- **🎯 고품질 출력**: 2배 스케일 렌더링으로 선명하고 깔끔한 결과물
- **📱 반응형 디자인**: 데스크톱과 모바일 모두 지원
- **🌍 다국어 지원**: 영어와 한국어 지원
- **⚡ 별도 설치 불필요**: 최신 웹 브라우저에서 바로 작동

## 🖼️ 데모

### 변환 전후 비교
![DarkPDF Maker 데모](asset/Screenshot%202025-09-25%20at%2022.59.44.png)

### 사용자 인터페이스
![DarkPDF Maker 인터페이스](asset/Screenshot%202025-09-25%20at%2023.00.05.png)

## 🚀 빠른 시작

### 방법 1: 파일 직접 열기
단순히 `index.html` 파일을 웹 브라우저에서 열기 (CORS 제한으로 일부 기능이 제한될 수 있음)

### 방법 2: 로컬 서버 (권장)
```bash
# 저장소 복제
git clone https://github.com/yourusername/DarkPDF_Maker.git
cd DarkPDF_Maker

# 로컬 서버 시작 (Python 3)
python -m http.server 8000

# 또는 Python 2 사용시
python -m SimpleHTTPServer 8000

# 브라우저에서 열기
open http://localhost:8000
```

### 방법 3: Node.js 서버
```bash
# 간단한 HTTP 서버 전역 설치
npm install -g http-server

# 프로젝트 디렉터리에서 서버 시작
http-server

# 브라우저에서 열기 (보통 http://localhost:8080)
```

## 🎮 사용 방법

1. **PDF 업로드**: PDF 파일을 드래그 앤 드롭하거나 "파일 선택" 버튼 클릭
2. **처리 과정**: PDF 변환 진행 상황을 실시간으로 확인
3. **미리보기**: 변환 전후 비교를 통해 결과 검토
4. **다운로드**: "다크모드 PDF 다운로드" 버튼을 클릭하여 변환된 파일 저장
5. **언어 변경**: 우상단 🌐 버튼을 사용하여 영어/한국어 전환

### ⌨️ 키보드 단축키
- `Ctrl/Cmd + O`: 파일 열기
- `Ctrl/Cmd + S`: 다운로드 (변환 완료 후)
- `Ctrl/Cmd + R`: 애플리케이션 리셋

## 🏗️ 기술 아키텍처

### 핵심 기술
- **프론트엔드**: HTML5, CSS3, 바닐라 JavaScript (ES6+)
- **PDF 처리**: [PDF.js](https://mozilla.github.io/pdf.js/) - PDF 렌더링
- **PDF 생성**: [pdf-lib](https://pdf-lib.js.org/) - 새로운 문서 생성
- **이미지 처리**: Canvas API - 픽셀 레벨 색상 조작

### 프로젝트 구조
```
DarkPDF_Maker/
├── index.html              # 메인 HTML 파일
├── styles/
│   └── main.css            # 메인 스타일시트
├── scripts/
│   ├── main.js             # 메인 애플리케이션 로직
│   ├── pdfProcessor.js     # PDF 처리 모듈
│   ├── imageProcessor.js   # 이미지 처리 모듈
│   └── i18n.js             # 다국어 지원
├── asset/                  # 데모 이미지 및 자산
└── README.md               # 이 파일
```

### 클래스 아키텍처

#### 🎯 DarkPDFMaker (메인 컨트롤러)
- UI 상태 관리
- 이벤트 처리
- 워크플로우 조정
- 에러 처리

#### 📚 PDFProcessor
- PDF 파일 로드 및 파싱
- 페이지별 이미지 변환
- 진행 상황 콜백 관리
- 이미지에서 PDF 재생성

#### 🎨 ImageProcessor
- Canvas 기반 이미지 조작
- 색상 반전 알고리즘 (일반 및 스마트)
- 이미지 크기 조정 및 최적화
- Data URL ↔ Blob 변환

#### 🌍 I18nManager
- 다국어 지원
- 동적 텍스트 업데이트
- 로케일 감지 및 저장

### 데이터 플로우
```
PDF 업로드 → PDF.js → Canvas 렌더링 → 이미지 추출 → 색상 반전 → pdf-lib → 새 PDF → 다운로드
```

## ⚙️ 설정

### 색상 반전 모드
- **일반 반전**: 단순한 RGB 값 반전 (255 - value)
- **스마트 반전**: 밝기 기반 선택적 반전으로 텍스트 가독성 향상

### 지원 형식
- **입력**: PDF 파일 (최대 50MB)
- **출력**: 색상이 반전된 PDF
- **브라우저 지원**: Chrome 90+, Firefox 88+, Safari 14+

## 🔧 개발

### 필수 요구사항
- ES6+ 지원 최신 웹 브라우저
- 로컬 웹 서버 (테스트용)

### 개발 환경 설정
```bash
# 복제 및 이동
git clone <your-repo-url>
cd DarkPDF_Maker

# 개발 서버 시작
python -m http.server 8000

# 브라우저 개발자 도구로 디버깅
# 콘솔에서 showAppInfo() 사용하여 앱 정보 확인
```

### 프로덕션 배포
빌드 과정이 필요 없는 순수 클라이언트 사이드 애플리케이션:
- 모든 의존성은 CDN을 통해 로드
- 트랜스파일이나 번들링 불필요
- 정적 웹 호스팅에 파일만 업로드하면 배포 완료

## 🐛 알려진 제한사항

1. **큰 파일**: 매우 큰 PDF (>50MB)는 브라우저 메모리 문제를 일으킬 수 있음
2. **복잡한 레이아웃**: 컬러 이미지나 복잡한 그래픽이 포함된 PDF는 완벽하게 반전되지 않을 수 있음
3. **브라우저 호환성**: Canvas API를 지원하는 최신 브라우저 필요
4. **처리 시간**: 큰 문서는 처리하는 데 몇 분이 걸릴 수 있음

## 🔮 로드맵

- [ ] 스마트 반전 알고리즘 개선
- [ ] 배치 처리 (여러 파일 동시 처리)
- [ ] 반전 강도 조절 기능
- [ ] PWA (Progressive Web App) 지원
- [ ] 추가 색상 모드 (세피아, 그레이스케일)
- [ ] PDF 압축 옵션
- [ ] 클라우드 저장소 연동

## 🤝 기여하기

기여를 환영합니다! Pull Request를 자유롭게 제출해 주세요. 큰 변경사항의 경우, 먼저 이슈를 열어 논의해 주시기 바랍니다.

### 개발 가이드라인
- 바닐라 JavaScript 사용 (프레임워크 없음)
- 기존 코드 스타일과 패턴 준수
- 새로운 함수에 JSDoc 주석 추가
- 제출 전 여러 브라우저에서 테스트

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 있습니다 - 자세한 내용은 [LICENSE](LICENSE) 파일을 참조하세요.

## 🙏 감사의 말

- [PDF.js](https://mozilla.github.io/pdf.js/) - Mozilla의 PDF 렌더링 라이브러리
- [pdf-lib](https://pdf-lib.js.org/) - PDF 생성 및 수정 라이브러리
- [Claude Code](https://claude.ai/code) - AI 기반 개발 도구

## 🌟 Star History

이 프로젝트가 도움이 되었다면 ⭐️를 눌러주세요!

---

**DarkPDF Maker** - 어두운 환경에서 편안한 PDF 독서를 위한 도구  
