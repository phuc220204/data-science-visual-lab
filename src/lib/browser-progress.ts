'use client';

import { z } from 'zod';
import { useStore } from 'zustand';
import { createProgressController, type ProgressState } from '@/repositories/progress-controller';
import { browserProgressStorage } from './progress-storage';

const CatalogSchema = z.object({
  lessons: z.array(z.unknown()).max(100), approvals: z.array(z.unknown()).max(100),
}).strict();

export const progressController = createProgressController(browserProgressStorage, async lessonIds => {
  const { createLessonRegistry } = await import('@/domain/lesson-content');
  const ids = lessonIds.filter(id => /^topic\.(?:0[1-9]|[1-9][0-9]|100)$/.test(id));
  if (!ids.length) return createLessonRegistry([], []);
  const query = new URLSearchParams(ids.map(id => ['id', id]));
  const response = await fetch(`/learning/catalog?${query}`, { credentials: 'same-origin' });
  if (!response.ok) throw new Error('catalog');
  const { lessons, approvals } = CatalogSchema.parse(await response.json());
  return createLessonRegistry(lessons, approvals);
});

export function useProgress<T>(select: (state: ProgressState) => T): T {
  return useStore(progressController.store, select);
}
