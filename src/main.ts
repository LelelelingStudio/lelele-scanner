import "./styles.css";
import { createDocument, createBackupBlob, deleteDocument, deleteImage, getDocumentImages, getDocuments, getImages, restoreBackupFile, saveImageOcr, saveImages, reorderDocumentPages, updateDocumentTitle, type LocalImage } from "./storage";
import { recognizeImage, type OcrLanguage } from "./ocr";
import { updateImageTransform } from "./storage";
import { exportSearchablePdf } from "./pdf";

type Locale = "zh-CN" | "en-US";
type Theme = "light" | "dark" | "system";

const copy = {
  "zh-CN": {
    pageDescription: "Lelele Scanner：注重隐私的本地文档扫描与管理工具。",
    documentsLabel: "文档",
    eyebrow: "了了了岭工作室 · 开源项目",
    title: "你的本地文档工作台",
    intro: "导入纸质文件照片，在本地整理和管理。图片保存在当前浏览器中，不会上传到项目服务器。",
    scan: "摄像头扫描",
    cameraTitle: "摄像头扫描", cameraClose: "关闭", cameraSwitch: "切换摄像头", cameraCapture: "拍摄并保存",
    cameraStarting: "正在请求摄像头权限…", cameraReady: "摄像头已就绪。将文档放入画面后拍摄。",
    cameraSaved: "照片已保存到本地文档库。", cameraUnavailable: "当前浏览器不支持摄像头访问。",
    cameraSecure: "摄像头需要在 HTTPS 或 localhost 页面中使用。",
    cameraDenied: "摄像头权限被拒绝。请在浏览器网站设置中允许摄像头访问。",
    cameraMissing: "没有找到可用摄像头。", cameraBusy: "摄像头无法启动，可能正被其他应用占用。",
    cameraFailed: "摄像头启动失败，请检查设备和浏览器权限。", cameraCaptureFailed: "拍摄失败，请重试。",
    cameraNoFrame: "摄像头画面尚未准备好，请稍候。",
    cameraEdgeHint: "将纸张完整放入画面，尽量让背景与纸张形成明显反差。轮廓提示为实验功能。",
    import: "导入图片",
    addPages: "添加页面",
    importHint: "一次选择多张图片，会自动整理成一份文档。打开文档后，可以继续添加页面。",
    addPagesHint: "选择的图片会添加到当前这份文档中。",
    renameDocument: "重命名",
    movePageUp: "上移",
    movePageDown: "下移",
    pageOrderSaved: "页面顺序已更新。",
    save: "保存",
    cancel: "取消",
    scanMore: "继续扫描",
    newScanDocument: "扫描文档",
    library: "我的文档",
    emptyTitle: "这里还没有图片",
    emptyText: "选择一张或多张 JPG、PNG、WebP 等图片，开始建立你的本地文档库。",
    chooseImages: "选择图片开始",
    nothingToExport: "添加页面后即可导出 PDF。",
    help: "使用指南",
    backupExport: "导出本地备份", backupImport: "恢复备份", backupHint: "备份包含文档、原图、文字识别结果和页面设置。恢复会作为新文档加入，不会覆盖现有内容。", backupPreparing: "正在打包本地备份…", backupDone: "备份已生成。请妥善保存文件。", backupFailed: "备份操作失败，请检查可用存储空间和文件格式。", backupConfirm: "将备份中的文档添加到当前文档库？现有文档不会被覆盖。", backupRestored: "备份恢复完成：{documents} 份文档，{images} 张图片。", backupInvalid: "无法读取备份。请确认这是有效的 Lelele Scanner 备份文件。",
    guideWelcomeTitle: "几步开始使用",
    guideWelcomeText: "Lelele Scanner 可以把纸张照片整理成文档，并在本地完成文字识别和 PDF 导出。",
    guideSteps: [
      { title: "导入图片", text: "选择手机或电脑里的纸张照片。支持一次选择多张图片，它们会组成一份文档。" },
      { title: "拍摄纸张", text: "也可以打开摄像头扫描。拍摄后会自动保存到本地；请把整张纸放进画面。" },
      { title: "整理页面和识别文字", text: "打开文档后，可以调整页面顺序、旋转图片，也可以识别页面中的文字。" },
      { title: "导出 PDF", text: "点击导出 PDF，系统会自动为尚未识别的页面进行文字识别，并生成可搜索 PDF。" }
    ],
    guideSkip: "跳过引导",
    guidePrevious: "上一步",
    guideNext: "下一步",
    guideFinish: "开始使用",
    guideStep: "第 {current} 步，共 {total} 步",
    count: "张图片",
    delete: "删除",
    deleteDocument: "删除文档",
    confirmDeleteDocument: "确定删除这份文档及其中的所有页面吗？此操作无法撤销。",
    documentDeleted: "文档及其页面已删除。",
    emptyDocumentTitle: "这份文档还没有页面",
    emptyDocumentText: "可以导入图片，或使用摄像头扫描，页面会自动保存在这份文档中。",
    addFirstPage: "添加第一页",
    documentUpdated: "更新于",
    download: "下载原图",
    language: "语言",
    autoLanguage: "自动（跟随设备）",
    theme: "主题",
    system: "跟随系统",
    light: "浅色",
    dark: "深色",
    importing: "正在保存图片到本地…",
    imported: "已将 {count} 张图片保存到本地。",
    noImages: "请选择有效的图片文件。",
    importError: "导入失败。请检查浏览器存储空间和权限后重试。",
    deleteError: "删除失败，请重试。",
    deleted: "图片已从本地文档库删除。",
    privacyTitle: "本地存储",
    privacyText: "图片使用浏览器 IndexedDB 保存。清除浏览器网站数据可能会删除这些图片，请定期下载备份。",
    footer: "由 了了了岭工作室 出品 · GNU GPL-3.0",
    size: "大小",
    recognize: "识别文字",
    recognizing: "正在识别",
    ocrLoading: "正在加载 OCR 引擎和语言数据，首次使用可能需要一些时间…",
    ocrDone: "文字识别完成，结果已保存在本地。",
    ocrFailed: "识别失败。请检查网络连接后重试。",
    ocrCancel: "取消识别", ocrCancelled: "已取消文字识别。",
    ocrEmpty: "没有识别到文字。",
    ocrResult: "识别结果",
    copyText: "复制文字",
    copied: "已复制识别文字。",
    copyFailed: "复制失败，请检查浏览器权限。",
    ocrLanguage: "识别语言",
    mixedLanguage: "中文 + English",
    chineseOnly: "仅中文",
    englishOnly: "仅英文",
    searchPlaceholder: "搜索文件名或识别出的文字…",
    noSearchResults: "没有找到匹配的图片或文字。",
    rotateLeft: "向左旋转 90°", rotateRight: "向右旋转 90°", flipHorizontal: "水平翻转", flipVertical: "垂直翻转", transformSaved: "图像方向设置已保存在本地。",     exportPdf: "导出 PDF", exportAllPdf: "导出全部文档 PDF", exportCurrentDocumentPdf: "导出此文档 PDF", exportSearchablePdf: "导出 PDF", moreActions: "更多操作", advancedSettings: "高级设置", pdfPreparing: "正在整理文档并生成 PDF…", pdfSearchablePreparing: "正在生成可搜索 PDF…", pdfCancel: "取消导出", pdfCancelled: "已取消 PDF 导出。", pdfPreparingPage: "正在整理 PDF 页面", pdfDone: "PDF 已生成并开始下载。", pdfSearchableDone: "可搜索 PDF 已生成并开始下载。", pdfFailed: "PDF 导出失败，请检查图片是否可读取及设备存储空间。", pdfNeedsOcr: "请先识别所有图片，再导出可搜索 PDF。",
  },
  "en-US": {
    pageDescription: "Lelele Scanner — privacy-first local document scanning and management.",
    documentsLabel: "DOCUMENTS",
    eyebrow: "LELELELING STUDIO · OPEN SOURCE",
    title: "Your local document workspace",
    intro: "Import photos of paper documents and organize them locally. Images stay in this browser and are not uploaded to the project server.",
    scan: "Scan with camera",
    cameraTitle: "Camera scanner", cameraClose: "Close", cameraSwitch: "Switch camera", cameraCapture: "Capture and save",
    cameraStarting: "Requesting camera permission…", cameraReady: "Camera is ready. Place the document in view and capture it.",
    cameraSaved: "Photo saved to your local library.", cameraUnavailable: "This browser does not support camera access.",
    cameraSecure: "Camera access requires an HTTPS or localhost page.",
    cameraDenied: "Camera permission was denied. Allow camera access in your browser's site settings.",
    cameraMissing: "No available camera was found.", cameraBusy: "The camera could not start. It may be in use by another app.",
    cameraFailed: "Could not start the camera. Check your device and browser permissions.",
    cameraCaptureFailed: "Capture failed. Please try again.", cameraNoFrame: "The camera is not ready yet. Please wait a moment.",
    cameraEdgeHint: "Fit the whole page in view. A contrasting background helps. Edge highlighting is experimental.",
    import: "Import images",
    addPages: "Add pages",
    importHint: "Select multiple images to group them into one document. Open a document to add more pages to it.",
    addPagesHint: "Selected images will be added to this document.",
    renameDocument: "Rename",
    movePageUp: "Move up",
    movePageDown: "Move down",
    pageOrderSaved: "Page order updated.",
    save: "Save",
    cancel: "Cancel",
    scanMore: "Scan more pages",
    newScanDocument: "Scanned document",
    library: "My documents",
    emptyTitle: "No images yet",
    emptyText: "Choose one or more JPG, PNG, WebP, or other image files to start your local library.",
    chooseImages: "Choose images to get started",
    nothingToExport: "Add pages before exporting a PDF.",
    help: "Quick guide",
    backupExport: "Create local backup", backupImport: "Restore backup", backupHint: "Backups include documents, original images, OCR text, and page settings. Restore adds new documents without replacing existing ones.", backupPreparing: "Preparing local backup…", backupDone: "Backup created. Store the file somewhere safe.", backupFailed: "Backup operation failed. Check available storage and file format.", backupConfirm: "Add the documents in this backup to your library? Existing documents will not be replaced.", backupRestored: "Backup restored: {documents} documents, {images} images.", backupInvalid: "Could not read this backup. Make sure it is a valid Lelele Scanner backup file.",
    guideWelcomeTitle: "Get started in a few steps",
    guideWelcomeText: "Lelele Scanner turns paper photos into documents, with local text recognition and PDF export.",
    guideSteps: [
      { title: "Import images", text: "Choose photos of your documents from your phone or computer. Select multiple images to add them to one document." },
      { title: "Capture a page", text: "You can also scan with your camera. Captured pages are saved locally. Keep the whole page in view." },
      { title: "Organize and recognize", text: "Open a document to reorder pages, rotate images, or recognize the text on a page." },
      { title: "Export a PDF", text: "Choose Export PDF. Pages that have not been recognized yet are processed automatically to create a searchable PDF." }
    ],
    guideSkip: "Skip guide",
    guidePrevious: "Previous",
    guideNext: "Next",
    guideFinish: "Start using",
    guideStep: "Step {current} of {total}",
    count: "image(s)",
    delete: "Delete",
    deleteDocument: "Delete document",
    confirmDeleteDocument: "Delete this document and all its pages? This cannot be undone.",
    documentDeleted: "Document and its pages deleted.",
    emptyDocumentTitle: "This document has no pages yet",
    emptyDocumentText: "Import images or scan with your camera. New pages will be saved in this document.",
    addFirstPage: "Add the first page",
    documentUpdated: "Updated",
    download: "Download original",
    language: "Language",
    autoLanguage: "Automatic (device language)",
    theme: "Theme",
    system: "System",
    light: "Light",
    dark: "Dark",
    importing: "Saving images locally…",
    imported: "Saved {count} image(s) locally.",
    noImages: "Choose valid image files first.",
    importError: "Import failed. Check browser storage space and permissions, then try again.",
    deleteError: "Could not delete this image. Please try again.",
    deleted: "Image deleted from your local library.",
    privacyTitle: "Local storage",
    privacyText: "Images are stored in browser IndexedDB. Clearing this site's browser data may delete them, so download backups regularly.",
    footer: "Developed by Leleleling Studio · GNU GPL-3.0",
    size: "Size",
    recognize: "Recognize text",
    recognizing: "Recognizing",
    ocrLoading: "Loading the OCR engine and language data. The first run may take a little while…",
    ocrDone: "Text recognition complete. The result was saved locally.",
    ocrFailed: "Recognition failed. Check your internet connection and try again.",
    ocrCancel: "Cancel recognition", ocrCancelled: "Text recognition cancelled.",
    ocrEmpty: "No text was detected.",
    ocrResult: "Recognized text",
    copyText: "Copy text",
    copied: "Recognized text copied.",
    copyFailed: "Could not copy text. Check browser permissions.",
    ocrLanguage: "OCR language",
    mixedLanguage: "中文 + English",
    chineseOnly: "Chinese only",
    englishOnly: "English only",
    searchPlaceholder: "Search filenames or recognized text…",
    noSearchResults: "No matching images or text found.",
    rotateLeft: "Rotate left 90°", rotateRight: "Rotate right 90°", flipHorizontal: "Flip horizontally", flipVertical: "Flip vertically", transformSaved: "Image orientation saved locally.",     exportPdf: "Export PDF", exportAllPdf: "Export all documents", exportCurrentDocumentPdf: "Export this document", exportSearchablePdf: "Export PDF", moreActions: "More actions", advancedSettings: "Advanced settings", pdfPreparing: "Preparing document and creating PDF…", pdfSearchablePreparing: "Creating searchable PDF…", pdfCancel: "Cancel export", pdfCancelled: "PDF export cancelled.", pdfPreparingPage: "Preparing PDF page", pdfDone: "PDF created; download started.", pdfSearchableDone: "Searchable PDF created; download started.", pdfFailed: "PDF export failed. Check image readability and available device storage.", pdfNeedsOcr: "Recognize text on every image before exporting a searchable PDF.",
  }
} as const;

type LocalePreference = "auto" | Locale;
const storedLocale = localStorage.getItem("lelele-locale");
let localePreference: LocalePreference = storedLocale === "zh-CN" || storedLocale === "en-US" ? storedLocale : "auto";
function detectLocale(): Locale {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  const preferred = languages.find((language) => {
    const normalized = language.toLowerCase();
    return normalized.startsWith("zh") || normalized.startsWith("en");
  });
  return preferred?.toLowerCase().startsWith("zh") ? "zh-CN" : "en-US";
}
let locale: Locale = localePreference === "auto" ? detectLocale() : localePreference;
const storedTheme = localStorage.getItem("lelele-theme");
let theme: Theme = storedTheme === "light" || storedTheme === "dark" || storedTheme === "system"
  ? storedTheme
  : "system";
let imageUrls: string[] = [];
let cameraStream: MediaStream | null = null;
let cameraFacing: "environment" | "user" = "environment";
let cameraRequestId = 0;
let edgeDetectionTimer: number | null = null;
let librarySearch = "";
let selectedDocumentId: string | null = null;
let activeCameraDocumentId: string | null = null;
const storedOcrLanguage = localStorage.getItem("lelele-ocr-language");
let ocrLanguage: OcrLanguage = storedOcrLanguage === "chi_sim" || storedOcrLanguage === "eng"
  ? storedOcrLanguage
  : "chi_sim+eng";

function stopEdgeDetection(): void {
  if (edgeDetectionTimer !== null) clearTimeout(edgeDetectionTimer);
  edgeDetectionTimer = null;
  const overlay = document.querySelector<HTMLCanvasElement>("#camera-overlay");
  const context = overlay?.getContext("2d");
  if (overlay && context) context.clearRect(0, 0, overlay.width, overlay.height);
}

function startEdgeDetection(video: HTMLVideoElement): void {
  stopEdgeDetection();
  const overlay = document.querySelector<HTMLCanvasElement>("#camera-overlay");
  const overlayContext = overlay?.getContext("2d");
  if (!overlay || !overlayContext) return;

  // Analyze a small preview only; never run document detection on the full camera frame.
  const sample = document.createElement("canvas");
  sample.width = 240;
  sample.height = 180;
  const sampleContext = sample.getContext("2d", { willReadFrequently: true });
  if (!sampleContext) return;

  overlay.width = video.videoWidth;
  overlay.height = video.videoHeight;

  const detect = (): void => {
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      sampleContext.drawImage(video, 0, 0, sample.width, sample.height);
      const pixels = sampleContext.getImageData(0, 0, sample.width, sample.height).data;
      const gray = new Uint8Array(sample.width * sample.height);
      for (let i = 0, p = 0; i < pixels.length; i += 4, p++) {
        gray[p] = pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114;
      }

      let minSum = Infinity, maxSum = -Infinity, minDiff = Infinity, maxDiff = -Infinity;
      let edgeCount = 0;
      for (let y = 2; y < sample.height - 2; y += 2) {
        for (let x = 2; x < sample.width - 2; x += 2) {
          const i = y * sample.width + x;
          const gx = -gray[i - sample.width - 1] + gray[i - sample.width + 1]
            - 2 * gray[i - 1] + 2 * gray[i + 1]
            - gray[i + sample.width - 1] + gray[i + sample.width + 1];
          const gy = -gray[i - sample.width - 1] - 2 * gray[i - sample.width] - gray[i - sample.width + 1]
            + gray[i + sample.width - 1] + 2 * gray[i + sample.width] + gray[i + sample.width + 1];
          if (Math.abs(gx) + Math.abs(gy) < 180) continue;
          edgeCount++;
          const sum = x + y, diff = x - y;
          if (sum < minSum) minSum = sum;
          if (sum > maxSum) maxSum = sum;
          if (diff < minDiff) minDiff = diff;
          if (diff > maxDiff) maxDiff = diff;
        }
      }

      overlayContext.clearRect(0, 0, overlay.width, overlay.height);
      const corners = [
        { x: (minSum + minDiff) / 2, y: (minSum - minDiff) / 2 },
        { x: (minSum + maxDiff) / 2, y: (maxDiff - minSum) / 2 },
        { x: (maxSum + maxDiff) / 2, y: (maxSum - maxDiff) / 2 },
        { x: (maxSum + minDiff) / 2, y: (minDiff - maxSum) / 2 }
      ];
      const valid = edgeCount > 24 && corners.every((p) =>
        Number.isFinite(p.x) && Number.isFinite(p.y)
        && p.x >= 0 && p.x <= sample.width && p.y >= 0 && p.y <= sample.height
      );
      if (valid) {
        const xs = corners.map((p) => p.x), ys = corners.map((p) => p.y);
        if ((Math.max(...xs) - Math.min(...xs)) >= sample.width * 0.28
          && (Math.max(...ys) - Math.min(...ys)) >= sample.height * 0.28) {
          overlayContext.beginPath();
          corners.forEach((point, index) => {
            const x = point.x / sample.width * overlay.width;
            const y = point.y / sample.height * overlay.height;
            if (index === 0) overlayContext.moveTo(x, y);
            else overlayContext.lineTo(x, y);
          });
          overlayContext.closePath();
          overlayContext.strokeStyle = "#36d69a";
          overlayContext.lineWidth = Math.max(3, overlay.width / 500);
          overlayContext.shadowColor = "#062c20";
          overlayContext.shadowBlur = 5;
          overlayContext.stroke();
        }
      }
    }

    // A timer avoids waking the main thread on every display refresh.
    edgeDetectionTimer = window.setTimeout(detect, 300);
  };

  edgeDetectionTimer = window.setTimeout(detect, 0);
}
function stopCameraStream(): void {
  cameraRequestId += 1;
  stopEdgeDetection();
  cameraStream?.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  const video = document.querySelector<HTMLVideoElement>("#camera-video");
  if (video) video.srcObject = null;
}

function closeCamera(): void {
  stopCameraStream();
  activeCameraDocumentId = null;
  document.querySelector<HTMLElement>("#camera-panel")?.classList.add("hidden");
}

async function startCamera(): Promise<void> {
  const t = copy[locale];
  const panel = document.querySelector<HTMLElement>("#camera-panel");
  const video = document.querySelector<HTMLVideoElement>("#camera-video");
  const capture = document.querySelector<HTMLButtonElement>("#camera-capture");
  if (!panel || !video || !capture) return;

  stopCameraStream();
  activeCameraDocumentId = selectedDocumentId;
  const requestId = cameraRequestId;
  panel.classList.remove("hidden");
  capture.disabled = true;
  setStatus(t.cameraStarting);

  if (!navigator.mediaDevices?.getUserMedia) {
    panel.classList.add("hidden");
    setStatus(t.cameraUnavailable);
    return;
  }
  if (!window.isSecureContext) {
    panel.classList.add("hidden");
    setStatus(t.cameraSecure);
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: cameraFacing },
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 30, max: 30 }
      }
    });
    if (requestId !== cameraRequestId) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    cameraStream = stream;
    video.srcObject = stream;
    await video.play();
    if (requestId === cameraRequestId) {
      capture.disabled = false;
      startEdgeDetection(video);
      setStatus(t.cameraReady);
    }
  } catch (error) {
    if (requestId !== cameraRequestId) return;
    console.error(error);
    cameraStream?.getTracks().forEach((track) => track.stop());
    cameraStream = null;
    video.srcObject = null;
    panel.classList.add("hidden");
    const name = error instanceof DOMException ? error.name : "";
    if (name === "NotAllowedError" || name === "SecurityError") setStatus(t.cameraDenied);
    else if (name === "NotFoundError" || name === "DevicesNotFoundError") setStatus(t.cameraMissing);
    else if (name === "NotReadableError" || name === "TrackStartError") setStatus(t.cameraBusy);
    else setStatus(t.cameraFailed);
  }
}

async function captureCameraFrame(): Promise<void> {
  const t = copy[locale];
  const video = document.querySelector<HTMLVideoElement>("#camera-video");
  const capture = document.querySelector<HTMLButtonElement>("#camera-capture");
  if (!video || !capture || !cameraStream) return;
  if (!video.videoWidth || !video.videoHeight) {
    setStatus(t.cameraNoFrame);
    return;
  }
  capture.disabled = true;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D context is unavailable.");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Could not encode camera frame.")), "image/jpeg", 0.92);
    });
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const file = new File([blob], `scan-${timestamp}.jpg`, { type: "image/jpeg" });
    if (!activeCameraDocumentId) {
      const newDocument = await createDocument(t.newScanDocument);
      activeCameraDocumentId = newDocument.id;
    }
    selectedDocumentId = activeCameraDocumentId;
    await saveImages([file], activeCameraDocumentId);
    await refreshLibrary();
    setStatus(t.cameraSaved);
  } catch (error) {
    console.error(error);
    setStatus(t.cameraCaptureFailed);
  } finally {
    if (cameraStream) capture.disabled = false;
  }
}

function formatSize(bytes: number): string {
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  if (bytes < 1024) return `${number.format(bytes)} B`;
  if (bytes < 1024 * 1024) return `${number.format(bytes / 1024)} KB`;
  return `${number.format(bytes / (1024 * 1024))} MB`;
}

function clearImageUrls(): void {
  imageUrls.forEach((url) => URL.revokeObjectURL(url));
  imageUrls = [];
}

function setStatus(message: string): void {
  const status = document.querySelector<HTMLParagraphElement>("#status");
  if (status) status.textContent = message;
}

function createImageCard(record: LocalImage, t: typeof copy[Locale], language: OcrLanguage, pageOrder?: { index: number; pageIds: string[] }): HTMLElement {
  const card = document.createElement("article");
  card.className = "image-card";

  const preview = document.createElement("img");
  preview.className = "image-preview";
  preview.alt = record.name;
  const url = URL.createObjectURL(record.blob);
  imageUrls.push(url);
  preview.src = url;
  const rotation = ((record.rotation ?? 0) % 360 + 360) % 360;
  preview.style.transform = `rotate(${rotation}deg) scaleX(${record.flipX ? -1 : 1}) scaleY(${record.flipY ? -1 : 1})`;

  const details = document.createElement("div");
  details.className = "image-details";
  const name = document.createElement("h3");
  name.textContent = record.name;
  name.title = record.name;
  const meta = document.createElement("p");
  meta.textContent = `${t.size}: ${formatSize(record.size)} · ${new Intl.DateTimeFormat(locale).format(new Date(record.createdAt))}`;
  details.append(name, meta);

  const actions = document.createElement("div");
  actions.className = "image-actions";
  const download = document.createElement("a");
  download.className = "small-button";
  download.href = url;
  download.download = record.name;
  download.textContent = t.download;

  const remove = document.createElement("button");
  remove.className = "small-button danger";
  remove.type = "button";
  remove.textContent = t.delete;
  remove.addEventListener("click", async () => {
    remove.disabled = true;
    try {
      await deleteImage(record.id);
      setStatus(t.deleted);
      await refreshLibrary();
    } catch (error) {
      console.error(error);
      setStatus(t.deleteError);
      remove.disabled = false;
    }
  });

  const recognize = document.createElement("button");
  recognize.className = "small-button";
  recognize.type = "button";
  recognize.textContent = t.recognize;
  recognize.addEventListener("click", async () => {
    recognize.disabled = true;
    const controller = new AbortController();
    const cancel = document.createElement("button");
    cancel.className = "small-button danger";
    cancel.type = "button";
    cancel.textContent = t.ocrCancel;
    cancel.addEventListener("click", () => controller.abort(), { once: true });
    actions.append(cancel);
    recognize.textContent = t.ocrLoading;
    setStatus(t.ocrLoading);
    try {
      const result = await recognizeImage(record.blob, language, (progress) => {
        const percent = Math.round(progress.progress * 100);
        recognize.textContent = progress.status === "recognizing text"
          ? `${t.recognizing} ${percent}%`
          : t.ocrLoading;
      }, controller.signal);
      await saveImageOcr(record.id, result.text, language, result.lines);
      setStatus(result.text ? t.ocrDone : t.ocrEmpty);
      await refreshLibrary();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setStatus(t.ocrCancelled);
      } else {
        console.error(error);
        setStatus(t.ocrFailed);
      }
    } finally {
      cancel.remove();
      recognize.disabled = false;
      recognize.textContent = t.recognize;
    }
  });

  const rotateLeft = document.createElement("button");
  rotateLeft.className = "small-button";
  rotateLeft.type = "button";
  rotateLeft.textContent = t.rotateLeft;
  rotateLeft.addEventListener("click", async () => {
    rotateLeft.disabled = true;
    try {
      await updateImageTransform(record.id, { rotation: ((record.rotation ?? 0) + 270) % 360 });
      setStatus(t.transformSaved);
      await refreshLibrary();
    } catch (error) {
      console.error(error);
      setStatus(t.importError);
      rotateLeft.disabled = false;
    }
  });

  const rotateRight = document.createElement("button");
  rotateRight.className = "small-button";
  rotateRight.type = "button";
  rotateRight.textContent = t.rotateRight;
  rotateRight.addEventListener("click", async () => {
    rotateRight.disabled = true;
    try {
      await updateImageTransform(record.id, { rotation: ((record.rotation ?? 0) + 90) % 360 });
      setStatus(t.transformSaved);
      await refreshLibrary();
    } catch (error) {
      console.error(error);
      setStatus(t.importError);
      rotateRight.disabled = false;
    }
  });

  const flipHorizontal = document.createElement("button");
  flipHorizontal.className = "small-button";
  flipHorizontal.type = "button";
  flipHorizontal.textContent = t.flipHorizontal;
  flipHorizontal.addEventListener("click", async () => {
    flipHorizontal.disabled = true;
    try {
      await updateImageTransform(record.id, { flipX: !record.flipX });
      setStatus(t.transformSaved);
      await refreshLibrary();
    } catch (error) {
      console.error(error);
      setStatus(t.importError);
      flipHorizontal.disabled = false;
    }
  });

  const flipVertical = document.createElement("button");
  flipVertical.className = "small-button";
  flipVertical.type = "button";
  flipVertical.textContent = t.flipVertical;
  flipVertical.addEventListener("click", async () => {
    flipVertical.disabled = true;
    try {
      await updateImageTransform(record.id, { flipY: !record.flipY });
      setStatus(t.transformSaved);
      await refreshLibrary();
    } catch (error) {
      console.error(error);
      setStatus(t.importError);
      flipVertical.disabled = false;
    }
  });

  const orderControls = document.createElement("div");
  orderControls.className = "page-order-controls";
  if (pageOrder) {
    const pageNumber = document.createElement("span");
    pageNumber.className = "page-number";
    pageNumber.textContent = locale === "zh-CN" ? `第 ${pageOrder.index + 1} 页` : `Page ${pageOrder.index + 1}`;
    const moveUp = document.createElement("button");
    moveUp.className = "small-button";
    moveUp.type = "button";
    moveUp.textContent = t.movePageUp;
    moveUp.disabled = pageOrder.index === 0;
    moveUp.addEventListener("click", async () => {
      const nextOrder = [...pageOrder.pageIds];
      [nextOrder[pageOrder.index - 1], nextOrder[pageOrder.index]] =
        [nextOrder[pageOrder.index], nextOrder[pageOrder.index - 1]];
      moveUp.disabled = true;
      try {
        await reorderDocumentPages(record.documentId!, nextOrder);
        setStatus(t.pageOrderSaved);
        await refreshLibrary();
      } catch (error) {
        console.error(error);
        setStatus(t.importError);
        moveUp.disabled = false;
      }
    });
    const moveDown = document.createElement("button");
    moveDown.className = "small-button";
    moveDown.type = "button";
    moveDown.textContent = t.movePageDown;
    moveDown.disabled = pageOrder.index === pageOrder.pageIds.length - 1;
    moveDown.addEventListener("click", async () => {
      const nextOrder = [...pageOrder.pageIds];
      [nextOrder[pageOrder.index], nextOrder[pageOrder.index + 1]] =
        [nextOrder[pageOrder.index + 1], nextOrder[pageOrder.index]];
      moveDown.disabled = true;
      try {
        await reorderDocumentPages(record.documentId!, nextOrder);
        setStatus(t.pageOrderSaved);
        await refreshLibrary();
      } catch (error) {
        console.error(error);
        setStatus(t.importError);
        moveDown.disabled = false;
      }
    });
    orderControls.append(pageNumber, moveUp, moveDown);
  }

  const advancedActions = document.createElement("details");
  advancedActions.className = "card-advanced";
  const advancedSummary = document.createElement("summary");
  advancedSummary.textContent = t.moreActions;
  advancedActions.append(advancedSummary);
  actions.append(download, rotateLeft, rotateRight, flipHorizontal, flipVertical, recognize, remove);
  advancedActions.append(actions);
  if (pageOrder) card.append(preview, details, orderControls, advancedActions);
  else card.append(preview, details, advancedActions);

  if (record.ocrText) {
    const result = document.createElement("section");
    result.className = "ocr-result";
    const resultHeading = document.createElement("div");
    resultHeading.className = "ocr-result-heading";
    const resultTitle = document.createElement("strong");
    resultTitle.textContent = t.ocrResult;
    const copyText = document.createElement("button");
    copyText.className = "small-button";
    copyText.type = "button";
    copyText.textContent = t.copyText;
    copyText.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(record.ocrText ?? "");
        setStatus(t.copied);
      } catch (error) {
        console.error(error);
        setStatus(t.copyFailed);
      }
    });
    resultHeading.append(resultTitle, copyText);
    const text = document.createElement("pre");
    text.className = "ocr-result-text";
    text.textContent = record.ocrText;
    result.append(resultHeading, text);
    card.append(result);
  }

  return card;
}

async function refreshLibrary(): Promise<void> {
  const t = copy[locale];
  const grid = document.querySelector<HTMLDivElement>("#image-grid");
  const count = document.querySelector<HTMLSpanElement>("#image-count");
  if (!grid || !count) return;

  clearImageUrls();
  grid.replaceChildren();

  try {
    const documents = await getDocuments();
    const images = await getImages();
    const query = librarySearch.trim().toLocaleLowerCase();
    if (selectedDocumentId) {
      const selectedDocument = documents.find((item) => item.id === selectedDocumentId);
      if (!selectedDocument) selectedDocumentId = null;
      else {
        const pages = await getDocumentImages(selectedDocumentId);
        const filteredPages = query
          ? pages.filter((record) => record.name.toLocaleLowerCase().includes(query) ||
              (record.ocrText ?? "").toLocaleLowerCase().includes(query))
          : pages;
        count.textContent = `${filteredPages.length} / ${pages.length} ${t.count}`;
        const exportButton = document.querySelector<HTMLButtonElement>("#export-pdf");
        if (exportButton) {
          exportButton.textContent = t.exportCurrentDocumentPdf;
          exportButton.disabled = pages.length === 0;
          exportButton.title = pages.length === 0 ? t.nothingToExport : t.exportCurrentDocumentPdf;
        }
        const importButton = document.querySelector<HTMLButtonElement>("#import");
        const scanButton = document.querySelector<HTMLButtonElement>("#scan");
        if (importButton) importButton.textContent = t.addPages;
        if (scanButton) scanButton.textContent = t.scanMore;
        const importHint = document.querySelector<HTMLParagraphElement>("#import-hint");
        if (importHint) importHint.textContent = t.addPagesHint;
        const back = document.createElement("button");
        back.className = "secondary document-back";
        back.type = "button";
        back.textContent = locale === "zh-CN" ? "← 返回文档列表" : "← All documents";
        back.addEventListener("click", () => {
          selectedDocumentId = null;
          void refreshLibrary();
        });
        grid.append(back);
        const heading = document.createElement("div");
        heading.className = "document-detail-heading";
        const titleGroup = document.createElement("div");
        titleGroup.className = "document-title-group";
        const title = document.createElement("h3");
        title.textContent = selectedDocument.title;
        const rename = document.createElement("button");
        rename.className = "small-button";
        rename.type = "button";
        rename.textContent = t.renameDocument;
        rename.addEventListener("click", () => {
          const editor = document.createElement("form");
          editor.className = "document-title-editor";
          const input = document.createElement("input");
          input.type = "text";
          input.value = selectedDocument.title;
          input.maxLength = 100;
          input.required = true;
          input.setAttribute("aria-label", t.renameDocument);
          const save = document.createElement("button");
          save.className = "small-button";
          save.type = "submit";
          save.textContent = t.save;
          const cancel = document.createElement("button");
          cancel.className = "small-button";
          cancel.type = "button";
          cancel.textContent = t.cancel;
          cancel.addEventListener("click", () => void refreshLibrary());
          editor.append(input, save, cancel);
          titleGroup.replaceChildren(editor);
          input.focus();
          input.select();
          editor.addEventListener("submit", async (event) => {
            event.preventDefault();
            const nextTitle = input.value.trim();
            if (!nextTitle) {
              input.focus();
              return;
            }
            save.disabled = true;
            try {
              await updateDocumentTitle(selectedDocument.id, nextTitle);
              await refreshLibrary();
            } catch (error) {
              console.error(error);
              setStatus(t.importError);
              save.disabled = false;
            }
          });
        });
        titleGroup.append(title, rename);
        const subtitle = document.createElement("p");
        subtitle.textContent = locale === "zh-CN" ? `${pages.length} 个页面` : `${pages.length} pages`;
        heading.append(titleGroup, subtitle);
        grid.append(heading);
        if (filteredPages.length === 0) {
          const empty = document.createElement("div");
          empty.className = "empty-state";
          const description = document.createElement("p");
          description.textContent = pages.length ? t.noSearchResults : t.emptyDocumentText;
          if (pages.length === 0) {
            const emptyHeading = document.createElement("h3");
            emptyHeading.textContent = t.emptyDocumentTitle;
            const addFirstPage = document.createElement("button");
            addFirstPage.type = "button";
            addFirstPage.className = "primary";
            addFirstPage.textContent = t.addFirstPage;
            addFirstPage.addEventListener("click", () => {
              document.querySelector<HTMLInputElement>("#files")?.click();
            });
            empty.append(emptyHeading, description, addFirstPage);
          } else {
            empty.append(description);
          }
          grid.append(empty);
        } else {
          filteredPages.forEach((record) => {
            const pageIndex = pages.findIndex((page) => page.id === record.id);
            const pageOrder = query ? undefined : {
              index: pageIndex,
              pageIds: pages.map((page) => page.id)
            };
            grid.append(createImageCard(record, t, ocrLanguage, pageOrder));
          });
        }
        return;
      }
    }
    const importButton = document.querySelector<HTMLButtonElement>("#import");
    const scanButton = document.querySelector<HTMLButtonElement>("#scan");
    if (importButton) importButton.textContent = t.import;
    if (scanButton) scanButton.textContent = t.scan;
    const importHint = document.querySelector<HTMLParagraphElement>("#import-hint");
    if (importHint) importHint.textContent = t.importHint;
    count.textContent = `${documents.length} ${locale === "zh-CN" ? "份文档" : "documents"} · ${images.length} ${t.count}`;
    const exportButton = document.querySelector<HTMLButtonElement>("#export-pdf");
    if (exportButton) {
      exportButton.textContent = t.exportAllPdf;
      exportButton.disabled = images.length === 0;
      exportButton.title = images.length === 0 ? t.nothingToExport : t.exportAllPdf;
    }
    if (documents.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const heading = document.createElement("h3");
      heading.textContent = locale === "zh-CN" ? "还没有文档" : "No documents yet";
      const description = document.createElement("p");
      description.textContent = t.emptyText;
      const chooseImages = document.createElement("button");
      chooseImages.type = "button";
      chooseImages.className = "primary";
      chooseImages.textContent = t.chooseImages;
      chooseImages.addEventListener("click", () => {
        document.querySelector<HTMLInputElement>("#files")?.click();
      });
      empty.append(heading, description, chooseImages);
      grid.append(empty);
      return;
    }
    const visibleDocuments = documents.filter((item) => {
      if (!query) return true;
      return item.title.toLocaleLowerCase().includes(query) ||
        images.some((record) => record.documentId === item.id &&
          (record.name.toLocaleLowerCase().includes(query) ||
           (record.ocrText ?? "").toLocaleLowerCase().includes(query)));
    });
    if (visibleDocuments.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const description = document.createElement("p");
      description.textContent = t.noSearchResults;
      empty.append(description);
      grid.append(empty);
      return;
    }
    visibleDocuments.forEach((item) => {
      const pages = images.filter((record) => record.documentId === item.id);
      const wrapper = document.createElement("article");
      wrapper.className = "document-card-wrapper";
      const card = document.createElement("button");
      card.type = "button";
      card.className = "document-card";
      const preview = document.createElement("span");
      preview.className = "document-card-icon";
      if (pages.length > 0) {
        preview.classList.add("has-thumbnails");
        const thumbnails = document.createElement("span");
        thumbnails.className = "document-card-thumbnails";
        pages.slice(0, 3).forEach((page, index) => {
          const thumbnail = document.createElement("img");
          thumbnail.className = "document-card-thumbnail";
          thumbnail.alt = "";
          thumbnail.loading = "lazy";
          thumbnail.dataset.previewIndex = String(index);
          const thumbnailUrl = URL.createObjectURL(page.blob);
          imageUrls.push(thumbnailUrl);
          thumbnail.src = thumbnailUrl;
          thumbnails.append(thumbnail);
        });
        preview.append(thumbnails);
        const pageCount = document.createElement("span");
        pageCount.className = "document-card-page-count";
        pageCount.textContent = String(pages.length);
        preview.append(pageCount);
      } else {
        preview.textContent = "▤";
        preview.setAttribute("aria-hidden", "true");
      }
      const info = document.createElement("span");
      info.className = "document-card-info";
      const title = document.createElement("strong");
      title.textContent = item.title;
      const meta = document.createElement("small");
      const pageLabel = locale === "zh-CN" ? "页" : "pages";
      const emptyLabel = locale === "zh-CN" ? " · 空文档" : " · Empty document";
      const totalSize = pages.reduce((sum, page) => sum + page.size, 0);
      const updatedLabel = locale === "zh-CN" ? t.documentUpdated : t.documentUpdated;
      meta.textContent = `${pages.length} ${pageLabel}${pages.length === 0 ? emptyLabel : ""} · ${formatSize(totalSize)} · ${updatedLabel} ${new Date(item.updatedAt).toLocaleDateString(locale)}`;
      info.append(title, meta);
      const arrow = document.createElement("span");
      arrow.className = "document-card-arrow";
      arrow.textContent = "›";
      card.append(preview, info, arrow);
      card.addEventListener("click", () => {
        selectedDocumentId = item.id;
        void refreshLibrary();
      });
      const removeDocument = document.createElement("button");
      removeDocument.type = "button";
      removeDocument.className = "small-button danger document-delete";
      removeDocument.textContent = t.deleteDocument;
      removeDocument.addEventListener("click", async () => {
        if (!window.confirm(t.confirmDeleteDocument)) return;
        removeDocument.disabled = true;
        try {
          await deleteDocument(item.id);
          if (selectedDocumentId === item.id) selectedDocumentId = null;
          setStatus(t.documentDeleted);
          await refreshLibrary();
        } catch (error) {
          console.error(error);
          setStatus(t.deleteError);
          removeDocument.disabled = false;
        }
      });
      wrapper.append(card, removeDocument);
      grid.append(wrapper);
    });
  } catch (error) {
    console.error(error);
    setStatus(t.importError);
  }
}

function render(): void {
  closeCamera();
  clearImageUrls();
  const t = copy[locale];
  document.documentElement.lang = locale;
  document.documentElement.dataset.theme = theme;
  document.title = "Lelele Scanner";
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (description) description.content = t.pageDescription;
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  app.innerHTML = `
    <div class="shell workspace-shell">
      <header class="topbar">
        <a class="brand" href="#"><span class="brand-mark">L</span><span>Lelele <b>Scanner</b></span></a>
        <div class="controls">
          <button class="small-button guide-help" id="help-guide" type="button">${t.help}</button>
          <label><span>${t.language}</span><select id="locale"><option value="auto" ${localePreference === "auto" ? "selected" : ""}>${t.autoLanguage}</option><option value="zh-CN" ${locale === "zh-CN" && localePreference !== "auto" ? "selected" : ""}>简体中文</option><option value="en-US" ${locale === "en-US" && localePreference !== "auto" ? "selected" : ""}>English</option></select></label>
          <label><span>${t.theme}</span><select id="theme"><option value="system" ${theme === "system" ? "selected" : ""}>${t.system}</option><option value="light" ${theme === "light" ? "selected" : ""}>${t.light}</option><option value="dark" ${theme === "dark" ? "selected" : ""}>${t.dark}</option></select></label>
        </div>
      </header>
      <main>
        <section class="workspace-heading">
          <div class="eyebrow"><i></i>${t.eyebrow}</div>
          <h1>${t.title}</h1>
          <p class="intro">${t.intro}</p>
          <div class="actions">
            <button class="primary" id="import">${t.import}</button>
            <button class="secondary" id="scan" type="button">${t.scan}</button>
            
            
            <input id="files" type="file" accept="image/*" multiple hidden>
          </div>
          <p class="action-hint" id="import-hint">${t.importHint}</p>
          <p class="status" id="status" aria-live="polite"></p>
          <section class="camera-panel hidden" id="camera-panel" aria-label="${t.cameraTitle}">
            <div class="camera-panel-heading"><h2>${t.cameraTitle}</h2><button class="small-button" id="camera-close" type="button">${t.cameraClose}</button></div>
            <div class="camera-view"><video id="camera-video" autoplay muted playsinline></video><canvas id="camera-overlay" aria-hidden="true"></canvas></div><p class="camera-edge-hint">${t.cameraEdgeHint}</p>
            <div class="camera-controls"><button class="small-button" id="camera-switch" type="button">${t.cameraSwitch}</button><button class="primary" id="camera-capture" type="button" disabled>${t.cameraCapture}</button></div>
          </section>
        </section>
        <section class="library-section">
          <div class="library-heading"><div><div class="eyebrow">${t.documentsLabel}</div><h2>${t.library}</h2></div><div class="library-tools"><input class="library-search" id="image-search" type="search" placeholder="${t.searchPlaceholder}" aria-label="${t.searchPlaceholder}"><span id="image-count" class="image-count">…</span><button class="secondary export-library-button" id="export-pdf" type="button">${t.exportPdf}</button></div></div><details class="advanced-settings"><summary>${t.advancedSettings}</summary><label class="ocr-language-control"><span>${t.ocrLanguage}</span><select id="ocr-language"><option value="chi_sim+eng" ${ocrLanguage === "chi_sim+eng" ? "selected" : ""}>${t.mixedLanguage}</option><option value="chi_sim" ${ocrLanguage === "chi_sim" ? "selected" : ""}>${t.chineseOnly}</option><option value="eng" ${ocrLanguage === "eng" ? "selected" : ""}>${t.englishOnly}</option></select></label><div class="backup-tools"><p>${t.backupHint}</p><button class="small-button" id="backup-export" type="button">${t.backupExport}</button><button class="small-button" id="backup-import" type="button">${t.backupImport}</button><input id="backup-file" type="file" accept=".lelelescanner,application/json" hidden></div></details>
          <div class="image-grid" id="image-grid"></div>
        </section>
        <section class="privacy"><span>◎</span><div><h2>${t.privacyTitle}</h2><p>${t.privacyText}</p></div></section>
      </main>
      <footer><span>${t.footer}</span><a href="https://github.com/LelelelingStudio/lelele-scanner" target="_blank" rel="noreferrer">GitHub ↗</a></footer>
      <div class="guide-backdrop hidden" id="guide-backdrop">
        <section class="guide-dialog" role="dialog" aria-modal="true" aria-labelledby="guide-title" aria-describedby="guide-description">
          <div class="guide-topline"><span>${t.guideWelcomeTitle}</span><button class="guide-close" id="guide-close" type="button" aria-label="${t.guideSkip}">×</button></div>
          <p class="guide-welcome">${t.guideWelcomeText}</p>
          <p class="guide-step" id="guide-step"></p>
          <div class="guide-progress" id="guide-progress" aria-hidden="true"></div>
          <h2 id="guide-title"></h2>
          <p class="guide-description" id="guide-description"></p>
          <div class="guide-actions">
            <button class="secondary" id="guide-skip" type="button">${t.guideSkip}</button>
            <div><button class="secondary" id="guide-previous" type="button">${t.guidePrevious}</button><button class="primary" id="guide-next" type="button">${t.guideNext}</button></div>
          </div>
        </section>
      </div>
    </div>`;

  const guideBackdrop = document.querySelector<HTMLDivElement>("#guide-backdrop");
  const guideTitle = document.querySelector<HTMLHeadingElement>("#guide-title");
  const guideDescription = document.querySelector<HTMLParagraphElement>("#guide-description");
  const guideStepLabel = document.querySelector<HTMLParagraphElement>("#guide-step");
  const guideProgress = document.querySelector<HTMLDivElement>("#guide-progress");
  const guidePrevious = document.querySelector<HTMLButtonElement>("#guide-previous");
  const guideNext = document.querySelector<HTMLButtonElement>("#guide-next");
  const guideSteps = t.guideSteps;
  let guideIndex = 0;
  const closeGuide = (remember: boolean) => {
    guideBackdrop?.classList.add("hidden");
    if (remember) localStorage.setItem("lelele-guide-seen", "true");
    document.querySelector<HTMLButtonElement>("#help-guide")?.focus();
  };
  const updateGuide = () => {
    if (!guideTitle || !guideDescription || !guideStepLabel || !guideProgress || !guidePrevious || !guideNext) return;
    const step = guideSteps[guideIndex];
    guideTitle.textContent = step.title;
    guideDescription.textContent = step.text;
    guideStepLabel.textContent = t.guideStep.replace("{current}", String(guideIndex + 1)).replace("{total}", String(guideSteps.length));
    guideProgress.replaceChildren(...guideSteps.map((_, index) => {
      const dot = document.createElement("span");
      if (index <= guideIndex) dot.className = "active";
      return dot;
    }));
    guidePrevious.disabled = guideIndex === 0;
    guidePrevious.style.visibility = guideIndex === 0 ? "hidden" : "visible";
    guideNext.textContent = guideIndex === guideSteps.length - 1 ? t.guideFinish : t.guideNext;
  };
  const openGuide = () => {
    guideIndex = 0;
    updateGuide();
    guideBackdrop?.classList.remove("hidden");
    document.querySelector<HTMLButtonElement>("#guide-next")?.focus();
  };
  document.querySelector<HTMLButtonElement>("#help-guide")?.addEventListener("click", openGuide);
  document.querySelector<HTMLButtonElement>("#guide-close")?.addEventListener("click", () => closeGuide(true));
  document.querySelector<HTMLButtonElement>("#guide-skip")?.addEventListener("click", () => closeGuide(true));
  guidePrevious?.addEventListener("click", () => {
    guideIndex = Math.max(0, guideIndex - 1);
    updateGuide();
  });
  guideNext?.addEventListener("click", () => {
    if (guideIndex < guideSteps.length - 1) {
      guideIndex += 1;
      updateGuide();
    } else {
      closeGuide(true);
    }
  });
  guideBackdrop?.addEventListener("click", (event) => {
    if (event.target === guideBackdrop) closeGuide(true);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && guideBackdrop && !guideBackdrop.classList.contains("hidden")) closeGuide(true);
  });
  if (localStorage.getItem("lelele-guide-seen") !== "true") openGuide();

  document.querySelector<HTMLSelectElement>("#locale")?.addEventListener("change", (event) => {
    const selected = (event.target as HTMLSelectElement).value;
    localePreference = selected === "zh-CN" || selected === "en-US" ? selected : "auto";
    localStorage.setItem("lelele-locale", localePreference);
    locale = localePreference === "auto" ? detectLocale() : localePreference;
    render();
    void refreshLibrary();
  });
  document.querySelector<HTMLSelectElement>("#theme")?.addEventListener("change", (event) => {
    theme = (event.target as HTMLSelectElement).value as Theme;
    localStorage.setItem("lelele-theme", theme);
    document.documentElement.dataset.theme = theme;
  });
  document.querySelector<HTMLSelectElement>("#ocr-language")?.addEventListener("change", (event) => {
    ocrLanguage = (event.target as HTMLSelectElement).value as OcrLanguage;
    localStorage.setItem("lelele-ocr-language", ocrLanguage);
  });
  const searchInput = document.querySelector<HTMLInputElement>("#image-search");
  if (searchInput) {
    searchInput.value = librarySearch;
    searchInput.addEventListener("input", () => {
      librarySearch = searchInput.value;
      void refreshLibrary();
    });
  }
  document.querySelector<HTMLButtonElement>("#export-pdf")?.addEventListener("click", async (event) => {
    const button = event.currentTarget as HTMLButtonElement;
    button.disabled = true;
    const controller = new AbortController();
    const cancelButton = document.createElement("button");
    cancelButton.className = "small-button danger";
    cancelButton.type = "button";
    cancelButton.textContent = t.pdfCancel;
    cancelButton.addEventListener("click", () => controller.abort(), { once: true });
    button.insertAdjacentElement("afterend", cancelButton);
    setStatus(t.pdfPreparing);
    try {
      const documents = await getDocuments();
      const exportDocuments = selectedDocumentId
        ? documents.filter((item) => item.id === selectedDocumentId)
        : documents;
      const records: LocalImage[] = [];
      for (const item of exportDocuments) {
        records.push(...await getDocumentImages(item.id));
      }
      if (records.length === 0) throw new Error("No pages to export.");
      for (let index = 0; index < records.length; index++) {
        const record = records[index];
        if (record.ocrUpdatedAt) continue;
        setStatus(`${t.recognizing} ${index + 1}/${records.length}`);
        const result = await recognizeImage(record.blob, ocrLanguage, (progress) => {
          if (progress.status === "recognizing text") {
            const percent = Math.round(progress.progress * 100);
            setStatus(`${t.recognizing} ${index + 1}/${records.length} · ${percent}%`);
          } else {
            setStatus(t.ocrLoading);
          }
        }, controller.signal);
        await saveImageOcr(record.id, result.text, ocrLanguage, result.lines);
        record.ocrText = result.text;
        record.ocrLines = result.lines;
        record.ocrUpdatedAt = Date.now();
      }
      setStatus(t.pdfSearchablePreparing);
      const exportTitle = selectedDocumentId ? exportDocuments[0]?.title : undefined;
      await exportSearchablePdf(records, exportTitle, (current, total) => {
        setStatus(`${t.pdfPreparingPage} ${current}/${total}…`);
      }, controller.signal);
      setStatus(t.pdfSearchableDone);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setStatus(t.pdfCancelled);
      } else {
        console.error(error);
        setStatus(t.pdfFailed);
      }
    } finally {
      cancelButton.remove();
      button.disabled = false;
    }
  });

  document.querySelector<HTMLButtonElement>("#backup-export")?.addEventListener("click", async (event) => {
    const button = event.currentTarget as HTMLButtonElement;
    button.disabled = true;
    setStatus(t.backupPreparing);
    try {
      const blob = await createBackupBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "lelele-scanner-backup-" + new Date().toISOString().slice(0, 10) + ".lelelescanner";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      setStatus(t.backupDone);
    } catch (error) {
      console.error(error);
      setStatus(t.backupFailed);
    } finally {
      button.disabled = false;
    }
  });
  document.querySelector<HTMLButtonElement>("#backup-import")?.addEventListener("click", () => {
    document.querySelector<HTMLInputElement>("#backup-file")?.click();
  });
  document.querySelector<HTMLInputElement>("#backup-file")?.addEventListener("change", async (event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!window.confirm(t.backupConfirm)) {
      input.value = "";
      return;
    }
    setStatus(t.backupPreparing);
    try {
      const restored = await restoreBackupFile(file);
      selectedDocumentId = null;
      setStatus(t.backupRestored.replace("{documents}", String(restored.documents)).replace("{images}", String(restored.images)));
      await refreshLibrary();
    } catch (error) {
      console.error(error);
      setStatus(t.backupInvalid);
    } finally {
      input.value = "";
    }
  });

  document.querySelector<HTMLButtonElement>("#scan")?.addEventListener("click", () => { void startCamera(); });
  document.querySelector<HTMLButtonElement>("#camera-close")?.addEventListener("click", closeCamera);
  document.querySelector<HTMLButtonElement>("#camera-switch")?.addEventListener("click", () => {
    cameraFacing = cameraFacing === "environment" ? "user" : "environment";
    void startCamera();
  });
  document.querySelector<HTMLButtonElement>("#camera-capture")?.addEventListener("click", () => { void captureCameraFrame(); });
  document.querySelector<HTMLButtonElement>("#import")?.addEventListener("click", () => {
    document.querySelector<HTMLInputElement>("#files")?.click();
  });
  document.querySelector<HTMLInputElement>("#files")?.addEventListener("change", async (event) => {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []).filter((file) => file.type.startsWith("image/") && file.size > 0);
    if (files.length === 0) {
      setStatus(t.noImages);
      input.value = "";
      return;
    }
    setStatus(t.importing);
    try {
      await saveImages(files, selectedDocumentId ?? undefined, locale === "zh-CN" ? "导入的文档" : "Imported document");
      setStatus(t.imported.replace("{count}", String(files.length)));
      await refreshLibrary();
    } catch (error) {
      console.error(error);
      setStatus(t.importError);
    } finally {
      input.value = "";
    }
  });
}

render();
void refreshLibrary();
window.addEventListener("languagechange", () => {
  if (localePreference !== "auto") return;
  const nextLocale = detectLocale();
  if (nextLocale === locale) return;
  locale = nextLocale;
  render();
  void refreshLibrary();
});
window.addEventListener("pagehide", stopCameraStream);

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
      console.warn("Offline support could not be registered.", error);
    });
  });
}
