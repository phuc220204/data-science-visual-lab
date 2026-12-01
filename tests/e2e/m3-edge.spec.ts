import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import m3 from '@/data/m3-ui.vi.json';
import copy from '@/data/lesson-ui.vi.json';
import { lessonRegistry } from '@/data/lessons/registry';
import { variantSet } from '@/domain/lesson-content';
import { readSavedProgress } from './progress-storage';
import { PROGRESS_KEY } from '@/repositories/progress-controller';
import { emptyProgress } from '@/domain/progress';

test('Python reports syntax errors, cancels, times out and recovers with the current draft', async ({ page }) => {
  await page.goto('/topic/01?review=1&challenge=py.refactor&variant=py.refactor.b');
  const editor = page.getByRole('textbox', { name: m3.code.input, exact: true });
  const run = page.getByRole('button', { name: m3.code.run, exact: true });
  const cancel = page.getByRole('button', { name: m3.code.cancel, exact: true });
  await editor.fill('def broken(');
  await run.click();
  await expect(page.getByText(/SyntaxError/)).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(copy.assessment.correct, { exact: true })).toHaveCount(0);
  await editor.fill('while True:\n    pass');
  await run.click();
  await cancel.click();
  await expect(page.getByText('Đã dừng lần chạy.')).toBeVisible();
  await run.click();
  await expect(page.getByText(/Chạy mã quá 5 giây/)).toBeVisible({ timeout: 16000 });
  await editor.fill('result = 2 + 3');
  await run.click();
  await expect(page.getByRole('heading', { name: m3.code.output })).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('5', { exact: true })).toBeVisible();
  await expect(page.locator('iframe[title="Runtime Python và SQLite"]')).toHaveCount(0);
  await page.getByRole('button', { name: m3.code.editor, exact: true }).click();
  await expect(page.locator('.monaco-editor').first()).toBeVisible({ timeout: 12000 });
});

test('dashboard HTML exports five plots and the four narrative sections', async ({ page }) => {
  const bundle = lessonRegistry.byTopic.get(5)!;
  const challenge = bundle.lesson.challenges.find(item => item.id === 'viz.story')!;
  const variant = variantSet(bundle, challenge.variantSetId)!.variants[0];
  if (variant.exercise?.kind !== 'decision') throw new Error('chart fixture');
  await page.goto('/topic/05?review=1&challenge=viz.story');
  for (const stage of variant.exercise.lab.stages) {
    await page.getByRole('combobox', { name: stage.label, exact: true })
      .selectOption(variant.exercise.solution.choices[stage.id]);
  }
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: m3.decision.export, exact: true }).click();
  const exported = await readFile(await (await downloading).path(), 'utf8');
  expect(exported.match(/<svg /g)).toHaveLength(5);
  expect(exported).toContain('CC BY 4.0');
  expect(exported).toContain('Daqing Chen');
  expect(exported.match(/<h2>[^<]+<\/h2>/g)).toEqual([
    '<h2>Tổng quan</h2>', '<h2>Yếu tố chính</h2>', '<h2>Phân khúc</h2>', '<h2>Khuyến nghị</h2>',
  ]);
});

test('moves a v2 legacy draft into IndexedDB and exports a merge-only block', async ({ page, browser }) => {
  const { mistakes, ...legacy } = emptyProgress({ curriculumVersion: '1.0.0', sourceSha256: 'f'.repeat(64) });
  const raw = JSON.stringify({ ...legacy, mistakes, schemaVersion: 2, drafts: [{
    lessonId: 'topic.07', lessonRevision: 2, challengeId: 'stats.center', variantId: 'stats.center.a',
    answer: { mean: '6' }, updatedAt: '2026-11-24T12:00:00Z',
  }] });
  await page.addInitScript(({ key, raw }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, raw); }, { key: PROGRESS_KEY, raw });
  await page.goto('/topic/07?review=1&challenge=stats.center');
  const mean = page.getByLabel('Mean (phút)', { exact: true });
  await expect(mean).toHaveValue('6');
  await mean.fill('7');
  await mean.press('Tab');
  await expect.poll(async () => (await readSavedProgress(page))?.schemaVersion).toBe(3);
  expect(await page.evaluate(key => localStorage.getItem(key), PROGRESS_KEY)).toBe(raw);
  await page.goto('/settings');
  await page.getByLabel(copy.storage.exportScope).selectOption('KHOI_I');
  const exported = page.waitForEvent('download');
  await page.getByRole('button', { name: copy.storage.export }).click();
  const data = await readFile(await (await exported).path());
  const context = await browser.newContext({ baseURL: new URL(page.url()).origin });
  try {
    const restored = await context.newPage();
    await restored.goto('/settings');
    await restored.getByLabel(copy.storage.file).setInputFiles({ name: 'block.json', mimeType: 'application/json', buffer: data });
    await restored.getByRole('button', { name: copy.storage.inspect }).click();
    await expect(restored.getByText(copy.storage.partial)).toBeVisible();
    await expect(restored.getByRole('button', { name: copy.storage.replace })).toBeDisabled();
    await restored.getByRole('button', { name: copy.storage.merge }).click();
    await expect(restored.getByText(copy.storage.confirmed)).toBeVisible();
    expect((await readSavedProgress(restored))?.drafts[0]?.answer).toEqual({ mean: '7' });
  } finally { await context.close(); }
});

test('resume opens the same variant and previews stay separate from official review', async ({ page }) => {
  await page.goto('/topic/07?review=1&challenge=stats.center&variant=stats.center.b');
  await page.getByLabel('Mean (phút)', { exact: true }).fill('1');
  await page.getByLabel('Median (phút)', { exact: true }).fill('6');
  await page.getByLabel('Mode (phút)', { exact: true }).fill('5');
  await page.getByRole('button', { name: copy.assessment.submit, exact: true }).click();
  await expect(page.getByText(copy.assessment.wrong, { exact: true })).toBeVisible();
  await expect.poll(async () => (await readSavedProgress(page))?.mistakes.length).toBe(1);
  await page.goto('/');
  await page.getByRole('link', { name: m3.review.resumePreview }).click();
  await expect(page.getByText('Biến thể 2', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Mean (phút)', { exact: true })).toHaveValue('1');
  await page.goto('/review');
  await expect(page.getByText(m3.review.noNotes)).toBeVisible();
  await page.getByRole('link', { name: m3.review.preview }).click();
  await expect(page.getByRole('link', { name: m3.review.retry })).toHaveCount(1);
  await page.getByRole('link', { name: m3.review.retry }).click();
  await expect(page.getByText('Biến thể 2', { exact: true })).toBeVisible();
});
