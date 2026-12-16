# Architecture

## Principles
1. Separate presentation, application workflows, domain models, engines, and infrastructure.
2. Preserve original images; edits are non-destructive.
3. Keep document data local. Do not add a document-upload backend.
4. Run expensive work in Web Workers where practical.
5. Use versioned data and explicit migrations.
6. Make scanner, image, OCR, PDF, and backup engines replaceable through typed interfaces.

## Planned layers
- Presentation: responsive pages and reusable components.
- Application: workflows, task orchestration, settings, and localization.
- Domain: documents, pages, assets, OCR results, and export models.
- Engines: scanner, image processing, OCR, PDF, and backup.
- Infrastructure: IndexedDB, browser APIs, PWA, and workers.

## Runtime constraints
Camera access requires HTTPS or localhost and explicit user permission. Offline behavior begins only after the app shell and required optional assets have been cached. Browser storage is quota-limited and is not a permanent backup.

## Current status
The repository includes a bilingual local image workspace with versioned local backup and additive restore. Users can import multiple image files, persist them in IndexedDB, view previews, download originals, and delete local records.

The initial OCR workflow uses Tesseract.js in a browser Web Worker for Simplified Chinese and English. Users can choose combined Chinese/English, Chinese-only, or English-only recognition. OCR text and language metadata are saved alongside each image in IndexedDB. The local library can search filenames and recognized text. The engine and language assets are loaded on demand; the image Blob is processed in the browser and is not uploaded to the project server. Cancellation, editable OCR layout, camera scanning, image correction, PDF export, and backup engines remain planned.
