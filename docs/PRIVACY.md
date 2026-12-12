# Privacy model

## Data handling commitments
- Scanned images, OCR text, and exported documents are processed locally.
- No project backend is provided for document uploads.
- No analytics or telemetry should be added by default.
- Optional network access (such as downloading OCR language data) must be disclosed and user-controlled.

## Important limits
- Static hosting providers may receive ordinary request metadata.
- First-time loading and optional model downloads require network access.
- IndexedDB is subject to browser quotas and data-clearing actions. It is not a backup.
- Camera access requires explicit browser permission and a secure context.

## Review checklist
- Inspect network requests during scan, OCR, and export.
- Ensure logs never contain document text or image data.
- Avoid third-party scripts that can access the application origin.
- Document all external requests and their purpose.
