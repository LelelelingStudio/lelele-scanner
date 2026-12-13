import "./styles.css";
import { deleteImage, getImages, saveImageOcr, saveImages, type LocalImage } from "./storage";
import { recognizeImage, type OcrLanguage } from "./ocr";

type Locale = "zh-CN" | "en-US";
type Theme = "light" | "dark" | "system";

const copy = {
  "zh-CN": {
    eyebrow: "了了了岭工作室 · 开源项目",
    title: "你的本地文档工作台",
    intro: "导入纸质文件照片，在本地整理和管理。图片保存在当前浏览器中，不会上传到项目服务器。",
    scan: "摄像头扫描（开发中）",
    import: "导入图片",
    library: "我的图片",
    emptyTitle: "这里还没有图片",
    emptyText: "选择一张或多张 JPG、PNG、WebP 等图片，开始建立你的本地文档库。",
    count: "张图片",
    delete: "删除",
    download: "下载原图",
    language: "语言",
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
    noSearchResults: "没有找到匹配的图片或文字。"
  },
  "en-US": {
    eyebrow: "LELELELING STUDIO · OPEN SOURCE",
    title: "Your local document workspace",
    intro: "Import photos of paper documents and organize them locally. Images stay in this browser and are not uploaded to the project server.",
    scan: "Camera scanning (in development)",
    import: "Import images",
    library: "My images",
    emptyTitle: "No images yet",
    emptyText: "Choose one or more JPG, PNG, WebP, or other image files to start your local library.",
    count: "image(s)",
    delete: "Delete",
    download: "Download original",
    language: "Language",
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
    noSearchResults: "No matching images or text found."
  }
} as const;

const storedLocale = localStorage.getItem("lelele-locale");
let locale: Locale = storedLocale === "zh-CN" || storedLocale === "en-US"
  ? storedLocale
  : (navigator.language.toLowerCase().startsWith("zh") ? "zh-CN" : "en-US");
const storedTheme = localStorage.getItem("lelele-theme");
let theme: Theme = storedTheme === "light" || storedTheme === "dark" || storedTheme === "system"
  ? storedTheme
  : "system";
let imageUrls: string[] = [];
let librarySearch = "";
const storedOcrLanguage = localStorage.getItem("lelele-ocr-language");
let ocrLanguage: OcrLanguage = storedOcrLanguage === "chi_sim" || storedOcrLanguage === "eng"
  ? storedOcrLanguage
  : "chi_sim+eng";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function clearImageUrls(): void {
  imageUrls.forEach((url) => URL.revokeObjectURL(url));
  imageUrls = [];
}

function setStatus(message: string): void {
  const status = document.querySelector<HTMLParagraphElement>("#status");
  if (status) status.textContent = message;
}

function createImageCard(record: LocalImage, t: typeof copy[Locale], language: OcrLanguage): HTMLElement {
  const card = document.createElement("article");
  card.className = "image-card";

  const preview = document.createElement("img");
  preview.className = "image-preview";
  preview.alt = record.name;
  const url = URL.createObjectURL(record.blob);
  imageUrls.push(url);
  preview.src = url;

  const details = document.createElement("div");
  details.className = "image-details";
  const name = document.createElement("h3");
  name.textContent = record.name;
  name.title = record.name;
  const meta = document.createElement("p");
  meta.textContent = `${t.size}: ${formatSize(record.size)} · ${new Date(record.createdAt).toLocaleDateString(locale)}`;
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
    recognize.textContent = t.ocrLoading;
    setStatus(t.ocrLoading);
    try {
      const text = await recognizeImage(record.blob, language, (progress) => {
        const percent = Math.round(progress.progress * 100);
        recognize.textContent = progress.status === "recognizing text"
          ? `${t.recognizing} ${percent}%`
          : t.ocrLoading;
      });
      await saveImageOcr(record.id, text, language);
      setStatus(text ? t.ocrDone : t.ocrEmpty);
      await refreshLibrary();
    } catch (error) {
      console.error(error);
      setStatus(t.ocrFailed);
      recognize.disabled = false;
      recognize.textContent = t.recognize;
    }
  });

  actions.append(download, recognize, remove);
  card.append(preview, details, actions);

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
    const images = await getImages();
    const query = librarySearch.trim().toLocaleLowerCase();
    const filteredImages = query
      ? images.filter((record) =>
          record.name.toLocaleLowerCase().includes(query) ||
          (record.ocrText ?? "").toLocaleLowerCase().includes(query)
        )
      : images;
    count.textContent = `${filteredImages.length} / ${images.length} ${t.count}`;
    if (images.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const heading = document.createElement("h3");
      heading.textContent = t.emptyTitle;
      const description = document.createElement("p");
      description.textContent = t.emptyText;
      empty.append(heading, description);
      grid.append(empty);
      return;
    }
    if (filteredImages.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const description = document.createElement("p");
      description.textContent = t.noSearchResults;
      empty.append(description);
      grid.append(empty);
      return;
    }
    filteredImages.forEach((record) => grid.append(createImageCard(record, t, ocrLanguage)));
  } catch (error) {
    console.error(error);
    setStatus(t.importError);
  }
}

function render(): void {
  clearImageUrls();
  const t = copy[locale];
  document.documentElement.lang = locale;
  document.documentElement.dataset.theme = theme;
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  app.innerHTML = `
    <div class="shell workspace-shell">
      <header class="topbar">
        <a class="brand" href="#"><span class="brand-mark">L</span><span>Lelele <b>Scanner</b></span></a>
        <div class="controls">
          <label><span>${t.language}</span><select id="locale"><option value="zh-CN" ${locale === "zh-CN" ? "selected" : ""}>简体中文</option><option value="en-US" ${locale === "en-US" ? "selected" : ""}>English</option></select></label>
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
            <button class="secondary" id="scan" disabled title="${t.scan}">${t.scan}</button>
            <input id="files" type="file" accept="image/*" multiple hidden>
          </div>
          <p class="status" id="status" aria-live="polite"></p>
        </section>
        <section class="library-section">
          <div class="library-heading"><div><div class="eyebrow">LOCAL LIBRARY</div><h2>${t.library}</h2></div><div class="library-tools"><input class="library-search" id="image-search" type="search" placeholder="${t.searchPlaceholder}" aria-label="${t.searchPlaceholder}"><label class="ocr-language-control"><span>${t.ocrLanguage}</span><select id="ocr-language"><option value="chi_sim+eng" ${ocrLanguage === "chi_sim+eng" ? "selected" : ""}>${t.mixedLanguage}</option><option value="chi_sim" ${ocrLanguage === "chi_sim" ? "selected" : ""}>${t.chineseOnly}</option><option value="eng" ${ocrLanguage === "eng" ? "selected" : ""}>${t.englishOnly}</option></select></label><span id="image-count" class="image-count">…</span></div></div>
          <div class="image-grid" id="image-grid"></div>
        </section>
        <section class="privacy"><span>◎</span><div><h2>${t.privacyTitle}</h2><p>${t.privacyText}</p></div></section>
      </main>
      <footer><span>${t.footer}</span><a href="https://github.com/LelelelingStudio/lelele-scanner" target="_blank" rel="noreferrer">GitHub ↗</a></footer>
    </div>`;

  document.querySelector<HTMLSelectElement>("#locale")?.addEventListener("change", (event) => {
    locale = (event.target as HTMLSelectElement).value as Locale;
    localStorage.setItem("lelele-locale", locale);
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
      await saveImages(files);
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

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
      console.warn("Offline support could not be registered.", error);
    });
  });
}
