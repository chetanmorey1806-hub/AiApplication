import { storageOwner } from './storage.js';
// Small IndexedDB key-value store for data too large for LocalStorage, such as uploaded datasets.
const DB = 'datamind'; const STORE = 'datasets';
let dbPromise = null;
const open = () => (dbPromise ??= new Promise((resolve, reject) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => { dbPromise = null; reject(r.error); };
}));
const tx = async (mode, fn) => {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode); const req = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(req.result); t.onerror = () => reject(t.error); t.onabort = () => reject(t.error);
  });
};
export const datasetStore = {
  put: (d) => tx('readwrite', (s) => s.put({ ...d, owner: storageOwner() })),
  get: (id) => tx('readonly', (s) => s.get(id)),
  remove: (id) => tx('readwrite', (s) => s.delete(id)),
  list: async () => (await tx('readonly', (s) => s.getAll())).filter((d) => (d.owner ?? storageOwner()) === storageOwner()).map(({ id, name, rows, columns, savedAt }) => ({ id, name, rowCount: rows.length, colCount: columns.length, savedAt })).sort((a, b) => b.savedAt.localeCompare(a.savedAt)),
};
