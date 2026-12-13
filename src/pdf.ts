import type { LocalImage } from "./storage";

interface PdfPageImage {
  bytes: Uint8Array;
  width: number;
  height: number;
}

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not encode a PDF page.")), "image/jpeg", 0.92);
  });
}

async function preparePage(record: LocalImage): Promise<PdfPageImage> {
  const bitmap = await createImageBitmap(record.blob);
  const rotation = ((record.rotation ?? 0) % 360 + 360) % 360;
  const quarterTurn = rotation === 90 || rotation === 270;
  const width = quarterTurn ? bitmap.height : bitmap.width;
  const height = quarterTurn ? bitmap.width : bitmap.height;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Canvas 2D context is unavailable.");
  }
  context.translate(width / 2, height / 2);
  context.rotate(rotation * Math.PI / 180);
  context.scale(record.flipX ? -1 : 1, record.flipY ? -1 : 1);
  context.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
  bitmap.close();
  const blob = await canvasBlob(canvas);
  return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height };
}

function ascii(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

function joinBytes(parts: Uint8Array[]): Uint8Array {
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

function buildPdf(pages: PdfPageImage[]): Blob {
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;
  const append = (part: Uint8Array): void => {
    chunks.push(part);
    byteLength += part.length;
  };
  const addObject = (id: number, parts: Uint8Array[]): void => {
    offsets[id] = byteLength;
    append(ascii(`${id} 0 obj\n`));
    parts.forEach(append);
    append(ascii("\nendobj\n"));
  };

  append(ascii("%PDF-1.4\n%LELE\n"));
  const pageIds = pages.map((_, index) => 3 + index * 3);
  addObject(1, [ascii("<< /Type /Catalog /Pages 2 0 R >>")]);
  addObject(2, [ascii(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`)]);

  pages.forEach((page, index) => {
    const pageId = pageIds[index];
    const imageId = pageId + 1;
    const contentId = pageId + 2;
    const landscape = page.width > page.height;
    const pageWidth = landscape ? 842 : 595;
    const pageHeight = landscape ? 595 : 842;
    const margin = 18;
    const scale = Math.min((pageWidth - margin * 2) / page.width, (pageHeight - margin * 2) / page.height);
    const drawWidth = page.width * scale;
    const drawHeight = page.height * scale;
    const x = (pageWidth - drawWidth) / 2;
    const y = (pageHeight - drawHeight) / 2;
    const content = ascii(`q\n${drawWidth.toFixed(3)} 0 0 ${drawHeight.toFixed(3)} ${x.toFixed(3)} ${y.toFixed(3)} cm\n/Im0 Do\nQ\n`);

    addObject(pageId, [ascii(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`)]);
    addObject(imageId, [
      ascii(`<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.bytes.length} >>\nstream\n`),
      page.bytes,
      ascii("\nendstream")
    ]);
    addObject(contentId, [
      ascii(`<< /Length ${content.length} >>\nstream\n`),
      content,
      ascii("endstream")
    ]);
  });

  const xrefOffset = byteLength;
  const objectCount = 2 + pages.length * 3;
  let xref = `xref\n0 ${objectCount + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= objectCount; id++) {
    xref += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  append(ascii(xref));
  return new Blob(chunks, { type: "application/pdf" });
}

export async function exportImagesToPdf(records: LocalImage[]): Promise<void> {
  if (records.length === 0) throw new Error("There are no images to export.");
  const pages: PdfPageImage[] = [];
  for (const record of records) pages.push(await preparePage(record));
  const pdf = buildPdf(pages);
  const url = URL.createObjectURL(pdf);
  const link = document.createElement("a");
  link.href = url;
  link.download = `lelele-scanner-${new Date().toISOString().slice(0, 10)}.pdf`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
