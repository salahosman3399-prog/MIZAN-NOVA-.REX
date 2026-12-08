
/* MIZAN NOVA - Backup and Restore Manager */

import { APP_CONFIG } from "./config.js";
import { openDatabase } from "./database.js";

const BACKUP_FORMAT = "MIZAN_NOVA_BACKUP";
const BACKUP_VERSION = 1;

const STORE_NAMES = [
  "accounts",
  "operations",
  "problems",
  "periods",
  "journalEntries",
  "journalLines",
  "adjustments",
  "auditLog",
  "appSettings"
];

function readStore(store) {
  return new Promise((resolve, reject) => {
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function createBackup() {
  const db = await openDatabase();
  const transaction = db.transaction(STORE_NAMES, "readonly");

  const backup = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    app: APP_CONFIG.name,
    createdAt: new Date().toISOString(),
    databaseVersion: db.version,
    data: {}
  };

  try {
    const results = await Promise.all(
      STORE_NAMES.map(async (name) => {
        const records = await readStore(transaction.objectStore(name));
        return [name, records];
      })
    );

    for (const [name, records] of results) {
      backup.data[name] = records;
    }

    return backup;
  } catch (error) {
    transaction.abort();
    throw error;
  }
}

export async function downloadBackup() {
  const backup = await createBackup();

  const file = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `MIZAN-NOVA-REX-${date}.json`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);

  return true;
}

export function validateBackup(backup) {
  if (!backup || typeof backup !== "object") {
    throw new Error("ملف النسخة الاحتياطية غير صالح.");
  }

  if (backup.format !== BACKUP_FORMAT) {
    throw new Error("هذا الملف ليس نسخة احتياطية من MIZAN NOVA.");
  }

  if (backup.version !== BACKUP_VERSION) {
    throw new Error("إصدار النسخة الاحتياطية غير مدعوم.");
  }

  if (!backup.data || typeof backup.data !== "object") {
    throw new Error("بيانات النسخة الاحتياطية غير مكتملة.");
  }

  for (const name of STORE_NAMES) {
    if (!Array.isArray(backup.data[name])) {
      throw new Error(`بيانات المجموعة ${name} غير صالحة.`);
    }
  }

  return true;
}

export async function readBackupFile(file) {
  if (!(file instanceof File)) {
    throw new Error("يرجى اختيار ملف صحيح.");
  }

  if (file.size > 50 * 1024 * 1024) {
    throw new Error("حجم النسخة الاحتياطية أكبر من الحد المسموح.");
  }

  const content = await file.text();

  let backup;

  try {
    backup = JSON.parse(content);
  } catch {
    throw new Error("تعذر قراءة الملف. تأكد أنه ملف JSON صالح.");
  }

  validateBackup(backup);

  return backup;
}

export async function restoreBackup(backup, options = {}) {
  validateBackup(backup);

  if (options.replace !== true) {
    throw new Error("يجب تأكيد استبدال البيانات الحالية قبل الاستعادة.");
  }

  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAMES, "readwrite");

    transaction.oncomplete = () => {
      resolve(true);
    };

    transaction.onerror = () => {
      reject(
        transaction.error ||
        new Error("فشلت استعادة النسخة الاحتياطية.")
      );
    };

    transaction.onabort = () => {
      reject(
        transaction.error ||
        new Error("تم إلغاء استعادة النسخة الاحتياطية.")
      );
    };

    try {
      for (const name of STORE_NAMES) {
        const store = transaction.objectStore(name);

        store.clear();

        for (const record of backup.data[name]) {
          store.put(record);
        }
      }
    } catch (error) {
      transaction.abort();
      reject(error);
    }
  });
}
