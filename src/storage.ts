export interface LocalDocument {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  pageIds: string[];
}

export interface LocalImage {
  id: string;
  name: string;
  type: string;
  size: number;
  createdAt: number;
  blob: Blob;
  documentId?: string;
  ocrText?: string;
  ocrLanguage?: string;
  ocrUpdatedAt?: number;
  ocrLines?: Array<{ text: string; left: number; top: number; right: number; bottom: number }>;
  rotation?: number;
  flipX?: boolean;
  flipY?: boolean;
}

const DATABASE_NAME = "lelele-scanner";
const DATABASE_VERSION = 4;
const STORE_NAME = "images";
const DOCUMENT_STORE_NAME = "documents";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = (event) => {
      const database = request.result;
      const transaction = request.transaction;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
      const documents = database.objectStoreNames.contains(DOCUMENT_STORE_NAME)
        ? transaction!.objectStore(DOCUMENT_STORE_NAME)
        : database.createObjectStore(DOCUMENT_STORE_NAME, { keyPath: "id" });

      // Preserve existing images and OCR data by placing legacy records in one
      // "unsorted" document. No image blobs are rewritten or discarded.
      if ((event as IDBVersionChangeEvent).oldVersion < 4) {
        const images = transaction!.objectStore(STORE_NAME);
        const pageIds: string[] = [];
        const documentId = makeId();
        const cursorRequest = images.openCursor();
        cursorRequest.onsuccess = () => {
          const cursor = cursorRequest.result;
          if (cursor) {
            const record = cursor.value as LocalImage;
            record.documentId = documentId;
            pageIds.push(record.id);
            cursor.update(record);
            cursor.continue();
          } else if (pageIds.length > 0) {
            const now = Date.now();
            const document: LocalDocument = {
              id: documentId,
              title: "未整理文档",
              createdAt: now,
              updatedAt: now,
              pageIds
            };
            documents.put(document);
          }
        };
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

export async function createDocument(title = "未命名文档"): Promise<LocalDocument> {
  const database = await openDatabase();
  const now = Date.now();
  const document: LocalDocument = {
    id: makeId(),
    title,
    createdAt: now,
    updatedAt: now,
    pageIds: []
  };
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(DOCUMENT_STORE_NAME, "readwrite");
      transaction.objectStore(DOCUMENT_STORE_NAME).add(document);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not create document."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Document creation was cancelled."));
    });
    return document;
  } finally {
    database.close();
  }
}

export async function getDocuments(): Promise<LocalDocument[]> {
  const database = await openDatabase();
  try {
    const documents = await new Promise<LocalDocument[]>((resolve, reject) => {
      const request = database.transaction(DOCUMENT_STORE_NAME, "readonly")
        .objectStore(DOCUMENT_STORE_NAME).getAll();
      request.onsuccess = () => resolve(request.result as LocalDocument[]);
      request.onerror = () => reject(request.error ?? new Error("Could not read documents."));
    });
    return documents.sort((a, b) => b.updatedAt - a.updatedAt);
  } finally {
    database.close();
  }
}

export async function updateDocumentTitle(id: string, title: string): Promise<void> {
  const normalizedTitle = title.trim();
  if (!normalizedTitle) throw new Error("Document title cannot be empty.");
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(DOCUMENT_STORE_NAME, "readwrite");
      const store = transaction.objectStore(DOCUMENT_STORE_NAME);
      const request = store.get(id);
      request.onsuccess = () => {
        const record = request.result as LocalDocument | undefined;
        if (!record) {
          transaction.abort();
          return;
        }
        store.put({ ...record, title: normalizedTitle, updatedAt: Date.now() });
      };
      request.onerror = () => reject(request.error ?? new Error("Could not read document."));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not rename document."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Document rename was cancelled."));
    });
  } finally {
    database.close();
  }
}

export async function getDocumentImages(documentId: string): Promise<LocalImage[]> {
  const database = await openDatabase();
  try {
    return await new Promise<LocalImage[]>((resolve, reject) => {
      const transaction = database.transaction([STORE_NAME, DOCUMENT_STORE_NAME], "readonly");
      const imageRequest = transaction.objectStore(STORE_NAME).getAll();
      const documentRequest = transaction.objectStore(DOCUMENT_STORE_NAME).get(documentId);
      let records: LocalImage[] | null = null;
      let pageIds: string[] | null = null;
      const finish = (): void => {
        if (!records || !pageIds) return;
        const byId = new Map(records.map((record) => [record.id, record]));
        const ordered = pageIds.map((id) => byId.get(id)).filter((record): record is LocalImage => Boolean(record));
        const included = new Set(ordered.map((record) => record.id));
        records
          .filter((record) => !included.has(record.id))
          .sort((a, b) => a.createdAt - b.createdAt)
          .forEach((record) => ordered.push(record));
        resolve(ordered);
      };
      imageRequest.onsuccess = () => {
        records = (imageRequest.result as LocalImage[]).filter((record) => record.documentId === documentId);
        finish();
      };
      documentRequest.onsuccess = () => {
        const document = documentRequest.result as LocalDocument | undefined;
        pageIds = document?.pageIds ?? [];
        finish();
      };
      imageRequest.onerror = () => reject(imageRequest.error ?? new Error("Could not read document pages."));
      documentRequest.onerror = () => reject(documentRequest.error ?? new Error("Could not read document order."));
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not read document pages."));
    });
  } finally {
    database.close();
  }
}

export async function reorderDocumentPages(documentId: string, pageIds: string[]): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction([STORE_NAME, DOCUMENT_STORE_NAME], "readwrite");
      const imageRequest = transaction.objectStore(STORE_NAME).getAll();
      const documentRequest = transaction.objectStore(DOCUMENT_STORE_NAME).get(documentId);
      let imagesReady = false;
      let documentReady = false;
      let records: LocalImage[] = [];
      let currentDocument: LocalDocument | undefined;
      const update = (): void => {
        if (!imagesReady || !documentReady) return;
        if (!currentDocument) {
          transaction.abort();
          return;
        }
        const actualIds = records
          .filter((record) => record.documentId === documentId)
          .map((record) => record.id);
        const requested = new Set(pageIds);
        if (requested.size !== pageIds.length || requested.size !== actualIds.length ||
          actualIds.some((id) => !requested.has(id))) {
          transaction.abort();
          return;
        }
        transaction.objectStore(DOCUMENT_STORE_NAME).put({
          ...currentDocument,
          pageIds: [...pageIds],
          updatedAt: Date.now()
        });
      };
      imageRequest.onsuccess = () => {
        records = imageRequest.result as LocalImage[];
        imagesReady = true;
        update();
      };
      documentRequest.onsuccess = () => {
        currentDocument = documentRequest.result as LocalDocument | undefined;
        documentReady = true;
        update();
      };
      imageRequest.onerror = () => reject(imageRequest.error ?? new Error("Could not verify document pages."));
      documentRequest.onerror = () => reject(documentRequest.error ?? new Error("Could not read document order."));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not reorder document pages."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Page order update was cancelled."));
    });
  } finally {
    database.close();
  }
}

export async function saveImages(files: File[], documentId?: string, newDocumentTitle?: string): Promise<LocalImage[]> {
  const database = await openDatabase();
  const now = Date.now();
  const targetDocumentId = documentId ?? makeId();
  const records: LocalImage[] = files.map((file) => ({
    id: makeId(),
    name: file.name,
    type: file.type || "application/octet-stream",
    size: file.size,
    createdAt: now,
    documentId: targetDocumentId,
    blob: file.slice(0, file.size, file.type || "application/octet-stream")
  }));

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction([STORE_NAME, DOCUMENT_STORE_NAME], "readwrite");
      const imageStore = transaction.objectStore(STORE_NAME);
      const documentStore = transaction.objectStore(DOCUMENT_STORE_NAME);
      const addPages = (document: LocalDocument): void => {
        document.pageIds.push(...records.map((record) => record.id));
        document.updatedAt = now;
        records.forEach((record) => imageStore.add(record));
        documentStore.put(document);
      };

      if (documentId) {
        const request = documentStore.get(documentId);
        request.onsuccess = () => {
          const document = request.result as LocalDocument | undefined;
          if (!document) {
            transaction.abort();
            return;
          }
          addPages(document);
        };
        request.onerror = () => reject(request.error ?? new Error("Could not find the target document."));
      } else {
        const document: LocalDocument = {
          id: targetDocumentId,
          title: files.length > 1 ? newDocumentTitle ?? "Imported document" : files[0]?.name ?? newDocumentTitle ?? "Imported document",
          createdAt: now,
          updatedAt: now,
          pageIds: []
        };
        addPages(document);
      }

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not save images."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Image import was cancelled."));
    });
    return records;
  } finally {
    database.close();
  }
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
      const transaction = database.transaction([STORE_NAME, DOCUMENT_STORE_NAME], "readwrite");
      const images = transaction.objectStore(STORE_NAME);
      const documents = transaction.objectStore(DOCUMENT_STORE_NAME);
      const request = images.get(id);
      request.onsuccess = () => {
        const record = request.result as LocalImage | undefined;
        images.delete(id);
        if (record?.documentId) {
          const documentRequest = documents.get(record.documentId);
          documentRequest.onsuccess = () => {
            const document = documentRequest.result as LocalDocument | undefined;
            if (document) {
              document.pageIds = document.pageIds.filter((pageId) => pageId !== id);
              document.updatedAt = Date.now();
              documents.put(document);
            }
          };
        }
      };
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not delete image."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Image deletion was cancelled."));
    });
  } finally {
    database.close();
  }
}

export async function deleteDocument(id: string): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction([STORE_NAME, DOCUMENT_STORE_NAME], "readwrite");
      const images = transaction.objectStore(STORE_NAME);
      const request = images.getAll();
      request.onsuccess = () => {
        (request.result as LocalImage[])
          .filter((record) => record.documentId === id)
          .forEach((record) => images.delete(record.id));
        transaction.objectStore(DOCUMENT_STORE_NAME).delete(id);
      };
      request.onerror = () => reject(request.error ?? new Error("Could not read document pages."));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not delete document."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Document deletion was cancelled."));
    });
  } finally {
    database.close();
  }
}
