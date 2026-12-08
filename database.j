
/* MIZAN NOVA - Database Schema */

const STORE_DEFINITIONS = [
  {
    name: "accounts",
    options: { keyPath: "id" },
    indexes: [
      ["code", "code", { unique: true }],
      ["name", "name", { unique: false }],
      ["type", "type", { unique: false }]
    ]
  },
  {
    name: "operations",
    options: { keyPath: "id" },
    indexes: [
      ["problemId", "problemId", { unique: false }],
      ["date", "date", { unique: false }]
    ]
  },
  {
    name: "problems",
    options: { keyPath: "id" },
    indexes: [
      ["status", "status", { unique: false }],
      ["createdAt", "createdAt", { unique: false }],
      ["savedAt", "savedAt", { unique: false }]
    ]
  },
  {
    name: "periods",
    options: { keyPath: "id" },
    indexes: [
      ["problemId", "problemId", { unique: true }],
      ["status", "status", { unique: false }]
    ]
  },
  {
    name: "journalEntries",
    options: { keyPath: "id" },
    indexes: [
      ["problemId", "problemId", { unique: false }],
      ["periodId", "periodId", { unique: false }],
      ["status", "status", { unique: false }],
      ["date", "date", { unique: false }],
      ["reversalOf", "reversalOf", { unique: false }]
    ]
  },
  {
    name: "journalLines",
    options: { keyPath: "id" },
    indexes: [
      ["entryId", "entryId", { unique: false }],
      ["accountId", "accountId", { unique: false }],
      ["problemId", "problemId", { unique: false }]
    ]
  },
  {
    name: "adjustments",
    options: { keyPath: "id" },
    indexes: [
      ["problemId", "problemId", { unique: false }],
      ["periodId", "periodId", { unique: false }],
      ["entryId", "entryId", { unique: false }]
    ]
  },
  {
    name: "auditLog",
    options: { keyPath: "id" },
    indexes: [
      ["entityType", "entityType", { unique: false }],
      ["entityId", "entityId", { unique: false }],
      ["createdAt", "createdAt", { unique: false }]
    ]
  },
  {
    name: "appSettings",
    options: { keyPath: "key" },
    indexes: []
  }
];

function ensureIndex(store, name, keyPath, options) {
  if (!store.indexNames.contains(name)) {
    store.createIndex(name, keyPath, options);
  }
}

export function createDatabaseSchema(db, transaction) {
  for (const definition of STORE_DEFINITIONS) {
    const store = db.objectStoreNames.contains(definition.name)
      ? transaction.objectStore(definition.name)
      : db.createObjectStore(
          definition.name,
          definition.options
        );

    for (const [name, keyPath, options] of definition.indexes) {
      ensureIndex(store, name, keyPath, options);
    }
  }
}
