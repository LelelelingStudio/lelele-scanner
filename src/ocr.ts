import { createWorker } from "tesseract.js";

export type OcrLanguage = "chi_sim+eng" | "chi_sim" | "eng";

export interface OcrProgress {
  status: string;
  progress: number;
}

/**
 * Recognize text in a browser Web Worker.
 * The image Blob is processed locally; engine and language assets are fetched on demand.
 */
export async function recognizeImage(
  image: Blob,
  language: OcrLanguage = "chi_sim+eng",
  onProgress?: (progress: OcrProgress) => void
): Promise<string> {
  const worker = await createWorker(language, 1, {
    logger: (message) => {
      onProgress?.({
        status: typeof message.status === "string" ? message.status : "recognizing",
        progress: typeof message.progress === "number" ? message.progress : 0
      });
    }
  });

  try {
    const result = await worker.recognize(image);
    return result.data.text.trim();
  } finally {
    await worker.terminate();
  }
}
