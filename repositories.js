
/* MIZAN NOVA - Data Repositories */

import { runTransaction } from "./database.js";

function validateStoreName(storeName) {
  if (typeof storeName !== "string" || !storeName.trim()) {
    throw new TypeError("اسم مجموعة البيانات غير صحيح.");
  }
}

export async function addRecord(storeName, record) {
  validateStoreName(storeName);

  if (!record || typeof record !== "object") {
    throw new TypeError("البيانات المراد حفظها غير صحيحة.");
  }

  const request = await runTransaction(
    storeName,
    "readwrite",
    (transaction) => transaction.objectStore(storeName).add(record)
  );

  return request.result;
}

export async function getRecord(storeName, key) {
  validateStoreName(storeName);

  const request = await runTransaction(
    storeName,
    "readonly",
    (transaction) => transaction.objectStore(storeName).get(key)
  );

  return request.result ?? null;
}

export async function getAllRecords(storeName) {
  validateStoreName(storeName);

  const request = await runTransaction(
    storeName,
    "readonly",
    (transaction) => transaction.objectStore(storeName).getAll()
  );

  return request.result;
}

export async function updateRecord(storeName, record) {
  validateStoreName(storeName);

  if (!record || typeof record !== "object") {
    throw new TypeError("البيانات المراد تحديثها غير صحيحة.");
  }

  const request = await runTransaction(
    storeName,
    "readwrite",
    (transaction) => transaction.objectStore(storeName).put(record)
  );

  return request.result;
}

export async function deleteRecord(storeName, key) {
  validateStoreName(storeName);

  await runTransaction(
    storeName,
    "readwrite",
    (transaction) => transaction.objectStore(storeName).delete(key)
  );

  return true;
}

export async function countRecords(storeName) {
  validateStoreName(storeName);

  const request = await runTransaction(
    storeName,
    "readonly",
    (transaction) => transaction.objectStore(storeName).count()
  );

  return request.result;
}

export async function getRecordsByIndex(
  storeName,
  indexName,
  value
) {
  validateStoreName(storeName);

  if (typeof indexName !== "string" || !indexName.trim()) {
    throw new TypeError("اسم الفهرس غير صحيح.");
  }

  const request = await runTransaction(
    storeName,
    "readonly",
    (transaction) =>
      transaction.objectStore(storeName).index(indexName).getAll(value)
  );

  return request.result;
}
