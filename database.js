
/* MIZAN NOVA - IndexedDB Manager */

import { APP_CONFIG } from "./config.js";
import { createDatabaseSchema } from "./database-schema.js";

let databasePromise = null;

export function openDatabase() {
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("هذا المتصفح لا يدعم التخزين المحلي المطلوب."));
      databasePromise = null;
      return;
    }

    const request = indexedDB.open(
      APP_CONFIG.storage.databaseName,
      APP_CONFIG.storage.databaseVersion
    );

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      const transaction = event.target.transaction;

      try {
        createDatabaseSchema(db, transaction);
      } catch (error) {
        console.error("Database schema error:", error);
        transaction.abort();
      }
    };

    request.onsuccess = () => {
      const db = request.result;

      db.onversionchange = () => {
        db.close();
        databasePromise = null;
      };

      db.onclose = () => {
        databasePromise = null;
      };

      resolve(db);
    };

    request.onerror = () => {
      databasePromise = null;
      reject(request.error || new Error("تعذر فتح قاعدة البيانات."));
    };

    request.onblocked = () => {
      console.warn("Database upgrade is blocked by another open connection.");
    };
  });

  return databasePromise;
}

export async function closeDatabase() {
  if (!databasePromise) return;

  try {
    const db = await databasePromise;
    db.close();
  } finally {
    databasePromise = null;
  }
}

export async function runTransaction(
  storeNames,
  mode,
  operation
) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    let result;
    let operationError = null;

    let transaction;

    try {
      transaction = db.transaction(storeNames, mode);
    } catch (error) {
      reject(error);
      return;
    }

    transaction.oncomplete = () => {
      if (operationError) {
        reject(operationError);
      } else {
        resolve(result);
      }
    };

    transaction.onerror = () => {
      reject(
        operationError ||
        transaction.error ||
        new Error("حدث خطأ أثناء تنفيذ عملية قاعدة البيانات.")
      );
    };

    transaction.onabort = () => {
      reject(
        operationError ||
        transaction.error ||
        new Error("تم إلغاء عملية قاعدة البيانات.")
      );
    };

    try {
      result = operation(transaction);
    } catch (error) {
      operationError = error;

      try {
        transaction.abort();
      } catch {
        reject(error);
      }
    }
  });
}

export async function checkDatabaseReady() {
  const db = await openDatabase();

  return {
    ready: db instanceof IDBDatabase,
    name: db.name,
    version: db.version
  };
}
