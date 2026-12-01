import type { Page } from '@playwright/test';
import type { Progress } from '@/domain/progress';

export function readSavedProgress(page: Page): Promise<Progress | null> {
  return page.evaluate(async () => {
    const raw = await new Promise<string | null>((resolve, reject) => {
      const open = indexedDB.open('ds100-progress');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        if (!db.objectStoreNames.contains('snapshots')) { db.close(); resolve(null); return; }
        const request = db.transaction('snapshots').objectStore('snapshots').get('current');
        request.onsuccess = () => { db.close(); resolve(request.result ?? null); };
        request.onerror = () => { db.close(); reject(request.error); };
      };
    });
    return raw === null ? null : JSON.parse(raw);
  });
}
