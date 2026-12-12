import "./styles.css";

type Locale = "zh-CN" | "en-US";
type Theme = "light" | "dark" | "system";

const copy = {
  "zh-CN": {
    eyebrow: "了了了岭工作室 · 开源项目",
    title: "让纸质文档，<br>变成随身数字资料。",
    intro: "Lelele Scanner 是一款以隐私为先的本地文档扫描与管理工具。扫描、整理和识别都尽可能在你的设备上完成。",
    scan: "开始扫描", import: "导入图片", library: "功能规划", local: "本地优先", offline: "离线可用", open: "开源自由",
    f1: "文档扫描", d1: "使用摄像头拍摄纸张，自动检测边缘，并可手动调整。",
    f2: "图像优化", d2: "裁剪、透视矫正、旋转和增强，同时保留原始图片。",
    f3: "文字识别", d3: "按需加载多语言 OCR 模型，下载后可离线识别。",
    f4: "文档管理", d4: "多页文档、文件夹、搜索和本地自动保存。",
    privacy: "隐私承诺", privacyText: "应用不会主动上传扫描图片、OCR 内容或导出的文档。首次加载应用及下载 OCR 语言资源时仍可能需要网络。",
    status: "项目基础界面已建立。扫描、OCR、导出和本地数据库将在后续阶段逐步实现。",
    language: "语言", theme: "主题", system: "跟随系统", light: "浅色", dark: "深色",
    footer: "由 了了了岭工作室 出品 · GNU GPL-3.0"
  },
  "en-US": {
    eyebrow: "LELELELING STUDIO · OPEN SOURCE",
    title: "Turn paper documents<br>into your digital library.",
    intro: "Lelele Scanner is a privacy-first document scanning and management app. Scanning, organizing, and recognition are designed to happen on your device.",
    scan: "Start scanning", import: "Import images", library: "Planned features", local: "Local-first", offline: "Offline-ready", open: "Open source",
    f1: "Document scanning", d1: "Capture paper with your camera, detect page edges, and adjust them manually.",
    f2: "Image enhancement", d2: "Crop, correct perspective, rotate, and enhance while preserving originals.",
    f3: "Text recognition", d3: "Load multilingual OCR data on demand and reuse it offline after download.",
    f4: "Document library", d4: "Multi-page documents, folders, search, and automatic local saving.",
    privacy: "Privacy commitment", privacyText: "The app does not intentionally upload scanned images, OCR content, or exported documents. Network access may still be needed for the first app load and OCR language assets.",
    status: "The project foundation is in place. Scanning, OCR, export, and local database features will be implemented incrementally.",
    language: "Language", theme: "Theme", system: "System", light: "Light", dark: "Dark",
    footer: "Developed by Leleleling Studio · GNU GPL-3.0"
  }
} as const;

let locale: Locale = localStorage.getItem("lelele-locale") as Locale || (navigator.language.toLowerCase().startsWith("zh") ? "zh-CN" : "en-US");
let theme: Theme = localStorage.getItem("lelele-theme") as Theme || "system";

function render(): void {
  const t = copy[locale];
  document.documentElement.lang = locale;
  document.documentElement.dataset.theme = theme;
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;
  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <a class="brand" href="#"><span class="brand-mark">L</span><span>Lelele <b>Scanner</b></span></a>
        <div class="controls">
          <label><span>${t.language}</span><select id="locale"><option value="zh-CN" ${locale==="zh-CN"?"selected":""}>简体中文</option><option value="en-US" ${locale==="en-US"?"selected":""}>English</option></select></label>
          <label><span>${t.theme}</span><select id="theme"><option value="system" ${theme==="system"?"selected":""}>${t.system}</option><option value="light" ${theme==="light"?"selected":""}>${t.light}</option><option value="dark" ${theme==="dark"?"selected":""}>${t.dark}</option></select></label>
        </div>
      </header>
      <main>
        <section class="hero">
          <div>
            <div class="eyebrow"><i></i>${t.eyebrow}</div>
            <h1>${t.title}</h1>
            <p class="intro">${t.intro}</p>
            <div class="actions"><button class="primary" id="scan">${t.scan}</button><button class="secondary" id="import">${t.import}</button><input id="files" type="file" accept="image/*" multiple hidden></div>
            <p class="status" id="status" aria-live="polite"></p>
            <div class="trust"><span>✓ ${t.local}</span><span>⌁ ${t.offline}</span><span>⌘ ${t.open}</span></div>
          </div>
          <div class="visual" aria-label="Document preview illustration">
            <div class="paper"><small>DOCUMENT / 001</small><div class="heading"></div><div class="heading short"></div><hr><i></i><i></i><i class="short"></i><br><i></i><i class="short"></i><i></i><b>LOCAL<br>ONLY</b></div>
            <span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span>
            <div class="visual-label">● LOCAL PROCESSING</div>
          </div>
        </section>
        <section class="metrics"><div><b>01</b>${t.local}</div><div><b>02</b>${t.offline}</div><div><b>03</b>${t.open}</div></section>
        <section class="features"><div class="section-head"><div class="eyebrow">WORKSPACE</div><h2>${t.library}</h2></div><div class="grid">
          <article><span>▤</span><h3>${t.f1}</h3><p>${t.d1}</p></article>
          <article><span>◈</span><h3>${t.f2}</h3><p>${t.d2}</p></article>
          <article><span>文</span><h3>${t.f3}</h3><p>${t.d3}</p></article>
          <article><span>▦</span><h3>${t.f4}</h3><p>${t.d4}</p></article>
        </div></section>
        <section class="privacy"><span>◎</span><div><h2>${t.privacy}</h2><p>${t.privacyText}</p></div></section>
        <p class="note">${t.status}</p>
      </main>
      <footer><span>${t.footer}</span><a href="https://github.com/LelelelingStudio/lelele-scanner" target="_blank" rel="noreferrer">GitHub ↗</a></footer>
    </div>`;
  document.querySelector<HTMLSelectElement>("#locale")?.addEventListener("change", e => { locale=(e.target as HTMLSelectElement).value as Locale; localStorage.setItem("lelele-locale",locale); render(); });
  document.querySelector<HTMLSelectElement>("#theme")?.addEventListener("change", e => { theme=(e.target as HTMLSelectElement).value as Theme; localStorage.setItem("lelele-theme",theme); render(); });
  document.querySelector<HTMLButtonElement>("#import")?.addEventListener("click",()=>document.querySelector<HTMLInputElement>("#files")?.click());
  document.querySelector<HTMLInputElement>("#files")?.addEventListener("change",e=>{
    const selected=Array.from((e.target as HTMLInputElement).files ?? []);
    const status=document.querySelector<HTMLParagraphElement>("#status");
    if(status) status.textContent=locale==="zh-CN"?`已选择 ${selected.length} 张图片。图片导入和保存功能正在开发中。`:`${selected.length} image(s) selected. Import and saving are not implemented yet.`;
  });
  document.querySelector<HTMLButtonElement>("#scan")?.addEventListener("click",()=>{
    const status=document.querySelector<HTMLParagraphElement>("#status");
    if(status) status.textContent=locale==="zh-CN"?"摄像头扫描功能将在扫描引擎阶段实现。":"Camera scanning will be implemented in the scanner engine phase.";
  });
}
render();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
      console.warn('Offline support could not be registered.', error);
    });
  });
}
