# .lelelescanner backup format — design

The `.lelelescanner` extension identifies a versioned application backup container. It is not a renamed ZIP file.

## Planned container fields
- Fixed magic bytes
- Container format version
- Compression identifier
- Manifest length and manifest
- Data block table with offsets, lengths, media types, and logical identifiers
- Data blocks for document metadata, pages, original images, processed images, thumbnails, edit states, and OCR results
- Integrity digests

## Requirements
- Define byte order and maximum lengths before implementation.
- Reject path traversal, duplicate logical IDs, invalid offsets, oversized manifests, and decompression bombs.
- Validate every block before importing.
- Import transactionally; do not partially overwrite existing user data.
- Map external IDs to newly generated local IDs.
- Handle unknown optional fields safely and reject unsupported required versions.
- Provide recovery reports for damaged archives.

SHA-256 detects accidental corruption; it does not encrypt data or authenticate the sender. Encryption, if added, requires a separate authenticated-encryption and key-derivation design.
