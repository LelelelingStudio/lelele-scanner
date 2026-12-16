import { createWorker } from "tesseract.js";

export type OcrLanguage = "chi_sim+eng" | "chi_sim" | "eng";

export interface OcrProgress {
  status: string;
  progress: number;
}

export interface RecognizedLine {
  text: string;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Recognize text in a browser Web Worker.
 * The image Blob is processed locally; engine and language assets are fetched on demand.
 */
export async function recognizeImage(
  image: Blob,
  language: OcrLanguage = "chi_sim+eng",
  onProgress?: (progress: OcrProgress) => void,
  signal?: AbortSignal
): Promise<{ text: string; lines: RecognizedLine[] }> {
  if (signal?.aborted) throw new DOMException("OCR cancelled.", "AbortError");
  const worker = await createWorker(language, 1, {
    logger: (message) => {
      onProgress?.({
        status: typeof message.status === "string" ? message.status : "recognizing",
        progress: typeof message.progress === "number" ? message.progress : 0
      });
    }
  });

  let termination: Promise<void> | null = null;
  const terminate = async (): Promise<void> => {
    if (!termination) {
      termination = worker.terminate().then(() => undefined);
    }
    await termination;
  };

  let abortHandler: (() => void) | undefined;
  try {
    if (signal?.aborted) throw new DOMException("OCR cancelled.", "AbortError");
    const recognition = worker.recognize(image, {}, { blocks: true });
    const result = signal
      ? await Promise.race([
          recognition,
          new Promise<never>((_, reject) => {
            abortHandler = () => {
              void terminate();
              reject(new DOMException("OCR cancelled.", "AbortError"));
            };
            signal.addEventListener("abort", abortHandler, { once: true });
          })
        ])
      : await recognition;
    const lines = (result.data.blocks ?? [])
      .flatMap((block) => block.paragraphs.flatMap((paragraph) => paragraph.lines))
      .filter((line) => line.text.trim().length > 0)
      .map((line) => ({ text: line.text.trim(), left: line.bbox.x0, top: line.bbox.y0, right: line.bbox.x1, bottom: line.bbox.y1 }));
    return { text: result.data.text.trim(), lines };
  } finally {
    if (signal && abortHandler) signal.removeEventListener("abort", abortHandler);
    await terminate();
  }
}
