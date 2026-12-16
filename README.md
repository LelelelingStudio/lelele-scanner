# Lelele Scanner

**Lelele Scanner** is a free, open-source, privacy-first document scanning and management web application developed by **了了了岭工作室 (Leleleling Studio)**.

> Project status: early development. This repository currently contains the project foundation and design documentation. Features are implemented incrementally; do not assume a feature is complete until it is documented and tested.

## Project principles

- **Local-first privacy:** document images, OCR text, and generated documents are processed and stored on the user's device. The application must not upload document contents to a project server.
- **Offline-capable:** after the application shell and required language assets have been cached, supported features should work without a network connection.
- **Cross-device:** responsive layouts for phones, tablets, and desktop browsers.
- **Non-destructive editing:** preserve original images and store edits separately.
- **Open source:** licensed under GNU GPL v3.0.
- **Accessible and internationalized:** Simplified Chinese and English interfaces, light/dark/system themes.

## Planned capabilities

- Camera scanning and local image import.
- Automatic page-edge detection, automatic capture, and manual capture.
- Perspective correction, crop, rotate, image enhancement, and filters.
- Multi-page documents, folders, tags, and document search.
- Multilingual OCR with on-demand language data and offline reuse after download.
- Image-only PDF and searchable PDF export.
- Local IndexedDB persistence and recovery.
- Import/export using a versioned `.lelelescanner` backup file (restores are additive and do not overwrite existing documents).
- Batch task management with progress, cancellation, and recovery.
- Future advanced modes for books, identity cards, and receipts.

## Technology direction

- TypeScript and Vite
- Browser APIs: Camera, Canvas, IndexedDB, Web Workers
- OpenCV.js for document detection and perspective transforms
- Tesseract.js behind a replaceable OCR engine interface
- jsPDF or a verified equivalent for PDF generation
- Service Worker / PWA for offline application assets
- Vitest and Playwright for automated tests

Dependencies and bundled assets must be reviewed individually for license compatibility, maintenance status, security, size, and browser support before adoption.

## Development

Requirements: a current Node.js LTS release and npm.

```bash
npm install
npm run dev
```

Useful commands:

```bash
npm run build
npm run preview
npm run typecheck
npm run test
```

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Privacy boundary

The application is designed not to transmit scanned documents, OCR contents, or exported files to a project backend. Static hosting providers may still receive ordinary request metadata such as IP address, requested resources, and timestamps. Network access may be required for the first visit and for downloading optional OCR language data. The application must clearly disclose any optional network access.

## License

This project is licensed under the **GNU General Public License, version 3**. See [LICENSE](LICENSE). Third-party dependencies, fonts, icons, and OCR language data retain their own licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) as the project adds dependencies.

Commercial use is permitted under GPL-3.0. Distribution of covered modified versions must comply with GPL-3.0, including providing the corresponding source code as required by the license.
