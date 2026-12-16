# Development

## Requirements
- Node.js LTS
- npm

## Setup
```bash
npm install
npm run dev
```

## Checks
```bash
npm run typecheck
npm run test
npm run build
npm run preview
```

## Working rules
- Keep changes focused and small.
- Never commit secrets, private documents, or user scan samples.
- Add tests for data transformations and file-format parsing.
- Backup files use the `.lelelescanner` extension and versioned JSON; imports are validated and restored as new records.
- Treat imported files as untrusted input; validate size, type, structure, and resource use.
- Use Web Workers for expensive processing when appropriate.
- Document new network access, permissions, and data handling.
- Review dependency, font, icon, and OCR model licenses before bundling.
