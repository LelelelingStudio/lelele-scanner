# Data model

All records use stable IDs and schema versions. Store large binary assets separately from metadata.

## Planned object stores
- `documents`: title, folderId, tags, timestamps, pageOrder, schemaVersion.
- `pages`: documentId, order, originalAssetId, processedAssetId, editStateId, ocrResultId.
- `assets`: Blob, mediaType, dimensions, byteLength, checksum, createdAt.
- `edits`: non-destructive crop, perspective points, rotation, and filter parameters.
- `ocr_results`: text blocks, normalized geometry, language, confidence, engine and model versions.
- `folders`: name, parentId, timestamps.
- `tags`: name and color token.
- `tasks`: type, status, progress, checkpoint, error, timestamps.
- `settings`: locale, theme, scanner defaults, OCR preferences.
- `migrations`: completed migration identifiers.

## Invariants
- Original image assets are immutable.
- Page order is explicit and deterministic.
- Deletion accounts for referenced assets and recovery policy.
- Imports generate safe local IDs and never trust external archive IDs.
- Database migrations must be testable and recoverable.
