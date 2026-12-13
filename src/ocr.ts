import { createWorker } from "tesseract.js";

export interface OcrProgress {
  status: string;
  progress: number;
}

/**
 * Recognize Simplified Chinese and English in a browser worker.
 * The image Blob is processed locally; only engine/language assets are fetched.
 */
export async function recognizeImage(
  image: Blob,
  onProgress?: (progress: OcrProgress) => void
): Promise<string> {
  const worker = await createWorker("chi_sim+eng", 1, {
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
