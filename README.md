# 📄 DarkPDF Maker

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![No Dependencies](https://img.shields.io/badge/Dependencies-None-green.svg)]()

> 🌙 Easily convert scanned PDFs to dark mode for comfortable reading in low-light environments

**DarkPDF Maker** is a client-side web application that converts scanned PDF documents to dark mode by inverting their colors, making them easier to read in dark environments while preserving text clarity and readability.

**[한국어 README](README_KO.md)** | **[Live Demo](#demo)**

## ✨ Features

- **🌐 Client-Side Processing**: All processing happens locally in your browser - no files uploaded to servers
- **📤 Drag & Drop Support**: Intuitive file upload with drag and drop functionality  
- **🔄 Real-Time Preview**: See before and after comparison of your PDF conversion
- **🎯 High Quality Output**: 2x scale rendering for crisp, clear results
- **📱 Responsive Design**: Works on both desktop and mobile devices
- **🌍 Multilingual**: English and Korean language support
- **⚡ No Installation**: Works directly in any modern web browser

## 🖼️ Demo

### Before & After Conversion
![DarkPDF Maker Demo](asset/Screenshot%202025-09-25%20at%2022.59.44.png)

### User Interface
![DarkPDF Maker Interface](asset/Screenshot%202025-09-25%20at%2023.00.05.png)

## 🚀 Quick Start

### Option 1: Direct File Access
Simply open `index.html` in your web browser (some features may be limited due to CORS)

### Option 2: Local Server (Recommended)
```bash
# Clone the repository
git clone https://github.com/yourusername/DarkPDF_Maker.git
cd DarkPDF_Maker

# Start a local server (Python 3)
python -m http.server 8000

# Or using Python 2
python -m SimpleHTTPServer 8000

# Open in browser
open http://localhost:8000
```

### Option 3: Node.js Server
```bash
# Install a simple HTTP server globally
npm install -g http-server

# Start server in project directory
http-server

# Open in browser (usually http://localhost:8080)
```

## 🎮 How to Use

1. **Upload PDF**: Drag and drop your PDF file or click "Select File"
2. **Processing**: Watch the progress as your PDF is converted
3. **Preview**: Review the before/after comparison 
4. **Download**: Click "Download Dark Mode PDF" to save your converted file
5. **Language**: Use the 🌐 button in the top-right to switch between English/Korean

### ⌨️ Keyboard Shortcuts
- `Ctrl/Cmd + O`: Open file
- `Ctrl/Cmd + S`: Download (after conversion)  
- `Ctrl/Cmd + R`: Reset application

## 🏗️ Technical Architecture

### Core Technologies
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **PDF Processing**: [PDF.js](https://mozilla.github.io/pdf.js/) for rendering
- **PDF Generation**: [pdf-lib](https://pdf-lib.js.org/) for creating new documents
- **Image Processing**: Canvas API for pixel-level color manipulation

### Project Structure
```
DarkPDF_Maker/
├── index.html              # Main HTML file
├── styles/
│   └── main.css            # Main stylesheet  
├── scripts/
│   ├── main.js             # Main application logic
│   ├── pdfProcessor.js     # PDF processing module
│   ├── imageProcessor.js   # Image processing module
│   └── i18n.js             # Internationalization
├── asset/                  # Demo images and assets
└── README.md               # This file
```

### Class Architecture

#### 🎯 DarkPDFMaker (Main Controller)
- UI state management
- Event handling  
- Workflow coordination
- Error handling

#### 📚 PDFProcessor
- PDF file loading and parsing
- Page-by-page image conversion
- Progress callback management  
- PDF regeneration from images

#### 🎨 ImageProcessor  
- Canvas-based image manipulation
- Color inversion algorithms (normal & smart)
- Image resizing and optimization
- Data URL ↔ Blob conversion

#### 🌍 I18nManager
- Multi-language support
- Dynamic text updates
- Locale detection and persistence

### Data Flow
```
PDF Upload → PDF.js → Canvas Rendering → Image Extraction → Color Inversion → pdf-lib → New PDF → Download
```

## ⚙️ Configuration

### Color Inversion Modes
- **Normal Inversion**: Simple RGB value inversion (255 - value)
- **Smart Inversion**: Brightness-based selective inversion for better text readability

### Supported Formats
- **Input**: PDF files (max 50MB)
- **Output**: PDF with inverted colors
- **Browser Support**: Chrome 90+, Firefox 88+, Safari 14+

## 🔧 Development

### Prerequisites
- Modern web browser with ES6+ support
- Local web server (for testing)

### Development Setup
```bash
# Clone and navigate
git clone <your-repo-url>
cd DarkPDF_Maker

# Start development server
python -m http.server 8000

# Open browser developer tools for debugging
# Use showAppInfo() in console for app information
```

### Building for Production
No build step required! This is a pure client-side application:
- All dependencies are loaded via CDN
- No transpilation or bundling needed
- Simply deploy the files to any static web hosting

## 🐛 Known Limitations

1. **Large Files**: Very large PDFs (>50MB) may cause browser memory issues
2. **Complex Layouts**: PDFs with color images or complex graphics may not invert perfectly  
3. **Browser Compatibility**: Requires modern browsers with Canvas API support
4. **Processing Time**: Large documents may take several minutes to process

## 🔮 Roadmap

- [ ] Smart inversion algorithm improvements
- [ ] Batch processing (multiple files)
- [ ] Inversion intensity controls
- [ ] Progressive Web App (PWA) support
- [ ] Additional color modes (sepia, grayscale)
- [ ] PDF compression options
- [ ] Cloud storage integration

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

### Development Guidelines
- Use vanilla JavaScript (no frameworks)
- Follow existing code style and patterns
- Add JSDoc comments for new functions
- Test in multiple browsers before submitting

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [PDF.js](https://mozilla.github.io/pdf.js/) - Mozilla's PDF rendering library
- [pdf-lib](https://pdf-lib.js.org/) - PDF creation and modification library  
- [Claude Code](https://claude.ai/code) - AI-assisted development

## 🌟 Star History

If this project helped you, please consider giving it a ⭐️!

---

**DarkPDF Maker** - Making PDF reading comfortable in dark environments  