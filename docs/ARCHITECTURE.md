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
The repository now includes a bilingual local image workspace. Users can import multiple image files, persist them in IndexedDB, view previews, download originals, and delete local records. Camera scanning, image correction, OCR, PDF export, and backup engines are still planned.
