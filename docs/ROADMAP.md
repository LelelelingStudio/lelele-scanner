# Roadmap

## Phase 1 — Foundation
- [x] Repository, GPL-3.0 license, project overview
- [x] Vite + TypeScript application shell
- [x] Responsive bilingual starting interface
- [ ] Theme and locale persistence hardening
- [x] Initial IndexedDB image store (schema migrations remain planned)
- [ ] PWA shell and offline tests

## Phase 2 — Scanner
- [x] Camera lifecycle, permission handling, and bilingual error feedback
- [x] Live camera preview, front/rear camera switching, and manual capture to local storage
- [x] Basic image import pipeline (multi-file selection and local persistence)
- [x] Experimental low-resolution live page-edge contour overlay (first-pass heuristic; accuracy tuning remains planned)
- [ ] Manual corner adjustment
- [ ] Auto-capture stability checks and manual override
- [ ] Multi-page scan sessions

## Phase 3 — Image editor
- [x] Persisted non-destructive 90° rotation and horizontal/vertical flipping
- [ ] Non-destructive crop and perspective correction
- [ ] Filters, undo/redo, and restore original

## Phase 4 — OCR
- [x] Initial OCR engine module using Tesseract.js
- [x] Simplified Chinese + English recognition
- [x] On-demand language data loading and browser-side caching (provided by Tesseract.js)
- [x] Worker-based recognition with progress reporting
- [x] Persist OCR text with local image records
- [x] Cancellation controls (terminate the active OCR worker)
- [x] Retry by running recognition again
- [ ] OCR layout and text editing
- [x] Search filenames and recognized OCR text in the local library

## Phase 5 — Document library
- [ ] Documents, pages, folders, and tags
- [ ] Autosave and crash recovery
- [ ] Search, sort, and batch operations

## Phase 6 — Export and backup
- [x] Local multi-image PDF export with saved rotation and flip settings
- [x] Searchable PDF text layer using locally stored OCR text and line positions
- [ ] TXT and image export
- [x] Versioned `.lelelescanner` JSON backup with document metadata, original images, OCR results, and page settings
- [x] Restore backups as additional documents without overwriting existing records
- [ ] Deeper import validation, damaged-backup recovery, and stress testing

## Phase 7 — Advanced scanning
- [ ] Book spreads and spine detection
- [ ] ID/card templates
- [ ] Receipt capture

## Phase 8 — Quality
- [ ] Offline and browser compatibility tests
- [ ] Large-document performance tests
- [ ] Privacy, security, and accessibility review

## Phase 9 — Release
- [ ] Third-party license inventory
- [ ] Release checklist and user documentation
- [ ] Versioned release and deployment
