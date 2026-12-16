# .lelelescanner backup format — version 1

The `.lelelescanner` extension identifies a versioned JSON backup file. Version 1 is not a ZIP archive and does not compress or encrypt image data.

## Top-level fields

- `format`: fixed identifier, `lelele-scanner-backup`.
- `version`: integer format version; currently `1`.
- `createdAt`: ISO 8601 creation timestamp.
- `documents`: document metadata and ordered page IDs.
- `images`: original image metadata, base64 image bytes, OCR text and line boxes, and non-destructive orientation settings.

## Restore behavior

- Restore validates the format identifier, version, record counts, required fields, and encoded image data.
- Imported document and image IDs are regenerated locally.
- Restored documents are added alongside existing documents; existing records are not overwritten.
- The current importer rejects files larger than 256 MiB.
- The backup is a portable copy, not an encrypted vault. Anyone who obtains the file may be able to read its contents. Store it securely.
- Version 1 stores image bytes as base64 in JSON. This is simple and portable, but increases file size and memory use. A future container version may add streaming, compression, and integrity digests.

## Compatibility

Unknown versions and invalid required fields must be rejected. Future versions must preserve the additive-restore invariant and must not silently discard original image data.
