import { BACKUP_KEY, PROGRESS_KEY, type ProgressStorage } from '@/repositories/progress-controller';

export const PROGRESS_DATABASE = 'ds100-progress';
export const PROGRESS_STORE = 'snapshots';
export const PROGRESS_SIGNAL = 'ds100.progress.changed';

let opening: Promise<IDBDatabase> | undefined;

function open() {
  if (!opening) opening = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(PROGRESS_DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(PROGRESS_STORE);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Storage upgrade blocked'));
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => { database.close(); opening = undefined; };
      resolve(database);
    };
  }).catch(error => { opening = undefined; throw error; });
  return opening;
}

function legacyValue(key: string): string | null {
  try { return window.localStorage.getItem(key); }
  catch { return null; }
}

function announce() {
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(PROGRESS_SIGNAL);
    channel.postMessage('saved');
    channel.close();
  }
  try { window.localStorage.setItem(PROGRESS_SIGNAL, crypto.randomUUID()); }
  catch { /* The transaction already committed. */ }
}

export const browserProgressStorage: ProgressStorage = {
  async read() {
    const db = await open();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(PROGRESS_STORE, 'readwrite');
      const store = transaction.objectStore(PROGRESS_STORE);
      const request = store.get('current');
      let value: string | null = null;
      transaction.onabort = () => reject(transaction.error ?? new Error('Storage read aborted'));
      transaction.oncomplete = () => resolve(value);
      request.onsuccess = () => {
        if (typeof request.result === 'string') value = request.result;
        else {
          value = legacyValue(PROGRESS_KEY);
          if (value !== null) {
            store.put(value, 'current');
            store.put(value, 'legacy');
          }
          const backup = legacyValue(BACKUP_KEY);
          if (backup !== null) store.put(backup, 'backup');
        }
      };
    });
  },
  async compareAndSet(expected, next, backup) {
    const db = await open();
    const saved = await new Promise<boolean>((resolve, reject) => {
      const transaction = db.transaction(PROGRESS_STORE, 'readwrite');
      const store = transaction.objectStore(PROGRESS_STORE);
      const request = store.get('current');
      let matched = false;
      transaction.onabort = () => reject(transaction.error ?? new Error('Storage write aborted'));
      transaction.oncomplete = () => resolve(matched);
      request.onsuccess = () => {
        if ((request.result ?? null) !== expected) return;
        if (backup !== undefined) store.put(backup, 'backup');
        store.put(next, 'current');
        matched = true;
      };
    });
    if (saved) announce();
    return saved;
  },
};
