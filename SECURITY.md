# Security Policy

## Reporting
Do not publish sensitive security reports or sample documents containing personal information in public issues. Use GitHub's private vulnerability reporting feature if enabled for this repository.

## Project security requirements
- Treat imported images and backup files as untrusted.
- Enforce size and resource limits before decoding or decompression.
- Use a restrictive Content Security Policy where hosting permits.
- Avoid unsafe HTML insertion and untrusted script execution.
- Keep dependencies updated and review security advisories.
- Never log document contents, OCR text, or private file names.
- Scope camera permissions to active scanning sessions.
