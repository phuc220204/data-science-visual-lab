'use client';

import { useEffect } from 'react';
import { progressController } from '@/lib/browser-progress';
import { PROGRESS_SIGNAL } from '@/lib/progress-storage';
import type { ProgressIdentity } from '@/domain/progress';

export function ProgressBootstrap({ curriculumVersion, sourceSha256 }: ProgressIdentity) {
  useEffect(() => {
    void progressController.start({ curriculumVersion, sourceSha256 });
    const update = () => { void progressController.onExternalChange(); };
    const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(PROGRESS_SIGNAL);
    if (channel) channel.onmessage = update;
    const onStorage = (event: StorageEvent) => {
      if (event.key === PROGRESS_SIGNAL) update();
    };
    const save = () => { void progressController.flush(); };
    if (!channel) window.addEventListener('storage', onStorage);
    window.addEventListener('pagehide', save);
    return () => {
      channel?.close();
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pagehide', save);
    };
  }, [curriculumVersion, sourceSha256]);
  return null;
}
