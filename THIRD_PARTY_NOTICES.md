# Third-party notices

## Runtime dependencies

### Tesseract.js
- Version: 7.0.0 (declared as `^7.0.0` in `package.json`)
- Source: https://github.com/naptha/tesseract.js
- Package: https://www.npmjs.com/package/tesseract.js
- License: Apache-2.0
- Usage: Browser-side OCR engine, loaded as an application dependency.
- Recognition data: Simplified Chinese (`chi_sim`) and English (`eng`) language data are fetched on demand by Tesseract.js and cached by the browser library. These model files are separate assets and retain their own upstream licensing and attribution terms.

The project's GPL-3.0 license does not replace the separate licenses of third-party components and assets. Before release, verify the exact versions and license notices of transitive packages and downloaded language data.
