export interface LocalImage {
  id: string;
  name: string;
  type: string;
  size: number;
  createdAt: number;
  blob: Blob;
  ocrText?: string;
  ocrLanguage?: string;
  ocrUpdatedAt?: number;
  ocrLines?: Array<{ text: string; left: number; top: number; right: number; bottom: number }>;
  rotation?: number;
  flipX?: boolean;
  flipY?: boolean;
}

const DATABASE_NAME = "lelele-scanner";
const DATABASE_VERSION = 3;
const STORE_NAME = "images";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open local database."));
    request.onblocked = () => reject(new Error("The local database is blocked by another tab."));
  });
}

function makeId(): string {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `image-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function saveImages(files: File[]): Promise<LocalImage[]> {
  const database = await openDatabase();
  const records: LocalImage[] = files.map((file) => ({
    id: makeId(),
    name: file.name,
    type: file.type || "application/octet-stream",
    size: file.size,
    createdAt: Date.now(),
    blob: file.slice(0, file.size, file.type || "application/octet-stream")
  }));

  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    records.forEach((record) => store.add(record));
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Could not save images."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Image import was cancelled."));
  }).finally(() => database.close());

  return records;
}

export async function getImages(): Promise<LocalImage[]> {
  const database = await openDatabase();
  try {
    const records = await new Promise<LocalImage[]>((resolve, reject) => {
      const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).getAll();
      request.onsuccess = () => resolve(request.result as LocalImage[]);
      request.onerror = () => reject(request.error ?? new Error("Could not read local images."));
    });
    return records.sort((a, b) => b.createdAt - a.createdAt);
  } finally {
    database.close();
  }
}

export async function saveImageOcr(
  id: string,
  text: string,
  language: string,
  lines?: Array<{ text: string; left: number; top: number; right: number; bottom: number }>
): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        const record = request.result as LocalImage | undefined;
        if (!record) {
          transaction.abort();
          return;
        }
        store.put({
          ...record,
          ocrText: text,
          ocrLanguage: language,
          ocrUpdatedAt: Date.now(),
          ocrLines: lines ?? []
        });
      };

      request.onerror = () => reject(request.error ?? new Error("Could not read image for OCR update."));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not save OCR text."));
      transaction.onabort = () => reject(transaction.error ?? new Error("OCR text update was cancelled."));
    });
  } finally {
    database.close();
  }
}

export async function updateImageTransform(
  id: string,
  transform: { rotation?: number; flipX?: boolean; flipY?: boolean }
): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);
      request.onsuccess = () => {
        const record = request.result as LocalImage | undefined;
        if (!record) {
          transaction.abort();
          return;
        }
        store.put({ ...record, ...transform });
      };
      request.onerror = () => reject(request.error ?? new Error("Could not read image for transform update."));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not save image transform."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Image transform update was cancelled."));
    });
  } finally {
    database.close();
  }
}

export async function deleteImage(id: string): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not delete image."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Image deletion was cancelled."));
    });
  } finally {
    database.close();
  }
}
