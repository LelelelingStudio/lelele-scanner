import type { LocalImage } from "./storage";

interface PdfOcrLine { text: string; left: number; top: number; right: number; bottom: number; }
interface PdfPageImage {
  bytes: Uint8Array; width: number; height: number; sourceWidth: number; sourceHeight: number;
  rotation: number; flipX: boolean; flipY: boolean; ocrText: string; ocrLines: PdfOcrLine[];
}
const MAX_PAGE_DIMENSION = 2400;
const JPEG_QUALITY = 0.88;

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not encode a PDF page.")), "image/jpeg", JPEG_QUALITY));
}
async function preparePage(record: LocalImage): Promise<PdfPageImage> {
  const bitmap = await createImageBitmap(record.blob);
  try {
    const sourceWidth = bitmap.width, sourceHeight = bitmap.height;
    const rotation = ((record.rotation ?? 0) % 360 + 360) % 360;
    const swap = rotation === 90 || rotation === 270;
    const rotatedWidth = swap ? bitmap.height : bitmap.width;
    const rotatedHeight = swap ? bitmap.width : bitmap.height;
    const scale = Math.min(1, MAX_PAGE_DIMENSION / Math.max(rotatedWidth, rotatedHeight));
    const width = Math.max(1, Math.round(rotatedWidth * scale));
    const height = Math.max(1, Math.round(rotatedHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D context is unavailable.");
    context.translate(width / 2, height / 2);
    context.rotate(rotation * Math.PI / 180);
    context.scale((record.flipX ? -1 : 1) * scale, (record.flipY ? -1 : 1) * scale);
    context.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
    const blob = await canvasBlob(canvas);
    canvas.width = 0;
    canvas.height = 0;
    return {
      bytes: new Uint8Array(await blob.arrayBuffer()),
      width, height, sourceWidth, sourceHeight, rotation,
      flipX: Boolean(record.flipX), flipY: Boolean(record.flipY),
      ocrText: record.ocrText ?? "", ocrLines: record.ocrLines ?? []
    };
  } finally {
    bitmap.close();
  }
}
function ascii(value: string): Uint8Array { return new TextEncoder().encode(value); }
function utf16Hex(value: string): string {
  let result = "";
  for (let i = 0; i < value.length; i++) result += value.charCodeAt(i).toString(16).padStart(4, "0").toUpperCase();
  return result;
}
function makeToUnicodeCMap(pages: PdfPageImage[]): Uint8Array {
  const codes = new Set<number>();
  for (const page of pages) {
    const text = page.ocrLines.map((line) => line.text).join("\n") || page.ocrText;
    for (let i = 0; i < text.length; i++) codes.add(text.charCodeAt(i));
  }
  const sorted = Array.from(codes).sort((a,b)=>a-b), blocks: string[] = [];
  for (let i = 0; i < sorted.length; i += 100) {
    const part = sorted.slice(i,i+100);
    blocks.push(`${part.length} beginbfchar\n${part.map((code) => { const hex=code.toString(16).padStart(4,"0").toUpperCase(); return `<${hex}> <${hex}>`; }).join("\n")}\nendbfchar`);
  }
  return ascii([
    "/CIDInit /ProcSet findresource begin","12 dict begin","begincmap",
    "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def",
    "/CMapName /LeleleScannerToUnicode def","/CMapType 2 def",
    "1 begincodespacerange","<0000> <FFFF>","endcodespacerange",...blocks,
    "endcmap","CMapName currentdict /CMap defineresource pop","end","end"
  ].join("\n"));
}
function transformedBounds(page: PdfPageImage, line: PdfOcrLine): {left:number;top:number;right:number;bottom:number} {
  const radians=page.rotation*Math.PI/180;
  const rotatedSourceWidth = page.rotation === 90 || page.rotation === 270 ? page.sourceHeight : page.sourceWidth;
  const scale = page.width / rotatedSourceWidth;
  const points=[[line.left,line.top],[line.right,line.top],[line.left,line.bottom],[line.right,line.bottom]].map(([x,y])=>{
    const dx=(x-page.sourceWidth/2)*(page.flipX?-1:1)*scale;
    const dy=(y-page.sourceHeight/2)*(page.flipY?-1:1)*scale;
    return {x:page.width/2+dx*Math.cos(radians)-dy*Math.sin(radians),y:page.height/2+dx*Math.sin(radians)+dy*Math.cos(radians)};
  });
  return {left:Math.min(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),right:Math.max(...points.map(p=>p.x)),bottom:Math.max(...points.map(p=>p.y))};
}
function textLines(page: PdfPageImage): PdfOcrLine[] {
  if (page.ocrLines.length) return page.ocrLines;
  const lines=page.ocrText.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const h=page.sourceHeight/(lines.length+1);
  return lines.map((text,i)=>({text,left:page.sourceWidth*.04,right:page.sourceWidth*.96,top:h*i,bottom:h*(i+.7)}));
}
function pageContent(page: PdfPageImage, x:number,y:number,drawWidth:number,drawHeight:number): Uint8Array {
  const commands=["q",`${drawWidth.toFixed(3)} 0 0 ${drawHeight.toFixed(3)} ${x.toFixed(3)} ${y.toFixed(3)} cm`,"/Im0 Do","Q"];
  const sx=drawWidth/page.width, sy=drawHeight/page.height;
  for (const line of textLines(page)) {
    if (!line.text) continue;
    const b=transformedBounds(page,line), tx=x+b.left*sx, ty=y+(page.height-b.bottom)*sy;
    const fs=Math.max(4,Math.min(28,(b.bottom-b.top)*sy)), width=Math.max(1,(b.right-b.left)*sx);
    const units=Array.from(line.text).reduce((sum,c)=>sum+(c.charCodeAt(0)<128?.52:1),0);
    const hz=Math.max(25,Math.min(100,width/Math.max(1,units*fs)*100));
    commands.push(`BT /F0 ${fs.toFixed(2)} Tf 3 Tr ${hz.toFixed(2)} Tz 1 0 0 1 ${tx.toFixed(3)} ${ty.toFixed(3)} Tm <${utf16Hex(line.text)}> Tj ET`);
  }
  return ascii(commands.join("\n")+"\n");
}
function buildPdf(pages: PdfPageImage[]): Blob {
  const chunks:Uint8Array[]=[], offsets:number[]=[0]; let length=0;
  const append=(part:Uint8Array)=>{chunks.push(part);length+=part.length;};
  const object=(id:number,parts:Uint8Array[])=>{offsets[id]=length;append(ascii(`${id} 0 obj\n`));parts.forEach(append);append(ascii("\nendobj\n"));};
  append(ascii("%PDF-1.4\n%LELE\n"));
  const pageIds=pages.map((_,i)=>6+i*3), cmap=makeToUnicodeCMap(pages);
  object(1,[ascii("<< /Type /Catalog /Pages 2 0 R >>")]);
  object(2,[ascii(`<< /Type /Pages /Kids [${pageIds.map(id=>`${id} 0 R`).join(" ")}] /Count ${pages.length} >>`)]);
  object(3,[ascii("<< /Type /Font /Subtype /Type0 /BaseFont /STSong-Light /Encoding /UniGB-UCS2-H /DescendantFonts [4 0 R] /ToUnicode 5 0 R >>")]);
  object(4,[ascii("<< /Type /Font /Subtype /CIDFontType0 /BaseFont /STSong-Light /CIDSystemInfo << /Registry (Adobe) /Ordering (GB1) /Supplement 5 >> /DW 1000 >>")]);
  object(5,[ascii(`<< /Length ${cmap.length} >>\nstream\n`),cmap,ascii("\nendstream")]);
  pages.forEach((page,i)=>{
    const pid=pageIds[i], iid=pid+1, cid=pid+2, landscape=page.width>page.height;
    const pw=landscape?842:595, ph=landscape?595:842, margin=18;
    const scale=Math.min((pw-margin*2)/page.width,(ph-margin*2)/page.height);
    const dw=page.width*scale, dh=page.height*scale, x=(pw-dw)/2, y=(ph-dh)/2;
    const content=pageContent(page,x,y,dw,dh);
    object(pid,[ascii(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${iid} 0 R >> /Font << /F0 3 0 R >> >> /Contents ${cid} 0 R >>`)]);
    object(iid,[ascii(`<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.bytes.length} >>\nstream\n`),page.bytes,ascii("\nendstream")]);
    object(cid,[ascii(`<< /Length ${content.length} >>\nstream\n`),content,ascii("endstream")]);
  });
  const xref=length,count=5+pages.length*3;
  let table=`xref\n0 ${count+1}\n0000000000 65535 f \n`;
  for(let id=1;id<=count;id++) table+=`${String(offsets[id]).padStart(10,"0")} 00000 n \n`;
  table+=`trailer\n<< /Size ${count+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`; append(ascii(table));
  return new Blob(chunks.map((chunk) => chunk.buffer as ArrayBuffer),{type:"application/pdf"});
}
async function downloadPdf(records:LocalImage[],suffix:string,documentTitle?:string,onProgress?:(current:number,total:number)=>void,signal?:AbortSignal):Promise<void>{
  if(!records.length) throw new Error("There are no images to export.");
  const pages:PdfPageImage[]=[];
  for(let index=0;index<records.length;index++){
    if(signal?.aborted) throw new DOMException("PDF export cancelled.","AbortError");
    onProgress?.(index+1,records.length);
    pages.push(await preparePage(records[index]));
  }
  if(signal?.aborted) throw new DOMException("PDF export cancelled.","AbortError");
  const blob=buildPdf(pages), url=URL.createObjectURL(blob), link=document.createElement("a");
  const safeTitle=documentTitle?.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g,"-").replace(/[. ]+$/g,"").slice(0,80);
  link.href=url;link.download=`${safeTitle || `lelele-scanner-${suffix === "searchable" ? "all-documents" : suffix}`}-${new Date().toISOString().slice(0,10)}.pdf`;
  document.body.append(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export async function exportImagesToPdf(records:LocalImage[]):Promise<void>{await downloadPdf(records,"images");}
export async function exportSearchablePdf(records:LocalImage[],documentTitle?:string,onProgress?:(current:number,total:number)=>void,signal?:AbortSignal):Promise<void>{
  if(!records.length) throw new Error("There are no images to export.");
  if(records.some(r=>!r.ocrUpdatedAt)) throw new Error("Run OCR on every image before exporting a searchable PDF.");
  if(signal?.aborted) throw new DOMException("PDF export cancelled.","AbortError");
  await downloadPdf(records,"searchable",documentTitle,onProgress,signal);
}
