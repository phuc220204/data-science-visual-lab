import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { lessonRegistry } from '@/data/lessons/registry';
import { variantSet } from '@/domain/lesson-content';
import { readSavedProgress } from './progress-storage';
import { MAX_PROGRESS_BYTES } from '@/domain/progress';
import copy from '@/data/lesson-ui.vi.json';
import m3 from '@/data/m3-ui.vi.json';

const bundle = lessonRegistry.byTopic.get(7)!;

async function enterAnswers(page: Page, index: number, version: number, wrong = false) {
  const challenge = bundle.lesson.challenges[index];
  const variant = variantSet(bundle, challenge.variantSetId)!.variants[version];
  for (const [i, field] of variant.fields.entries()) {
    const input = page.getByLabel(field.label, { exact: true });
    if (field.kind === 'number') {
      await input.fill(String(field.expected + (wrong && i === 0 ? 10 : 0)));
    } else {
      const answer = wrong && i === 0 ? field.options.find(option => option.id !== field.expected)!.id : field.expected;
      await input.selectOption(answer);
    }
  }
  await page.getByRole('button', { name: copy.assessment.submit }).click();
}

async function enterChallenge(page: Page, index: number) {
  const challenge = bundle.lesson.challenges[index];
  await page.getByRole('tab', { name: copy.pillars[challenge.pillar], exact: true }).click();
  await page.getByRole('button', { name: challenge.prompt }).click();
}

const upload = async (page: Page, text: string) => {
  await page.getByLabel(copy.storage.file).setInputFiles({
    name: 'progress.json', mimeType: 'application/json', buffer: Buffer.from(text),
  });
  await page.getByRole('button', { name: copy.storage.inspect }).click();
};

test('real four-pillar evaluator gates DONE, then reload and backup restore it', async ({ page, browser }, info) => {
  await page.goto('/topic/07');
  await enterChallenge(page, 0);
  await page.getByRole('button', { name: copy.assessment.reveal, exact: true }).click();
  await enterAnswers(page, 0, 0);
  await expect(page.getByText(copy.assessment.assisted)).toBeVisible();
  await expect(page.getByText('0/3 thử thách đạt')).toBeVisible();
  await page.getByRole('button', { name: copy.assessment.nextVariant }).click();
  await expect(page.getByText('Biến thể 2', { exact: true })).toBeVisible();

  const mistakes = new Set(['essence', 'tooling', 'pitfall', 'practice']);
  for (const [index, challenge] of bundle.lesson.challenges.entries()) {
    if (index > 0) await enterChallenge(page, index);
    const version = index === 0 ? 1 : 0;
    if (mistakes.delete(challenge.pillar)) {
      await enterAnswers(page, index, version, true);
      await expect(page.getByText(copy.assessment.wrong)).toBeVisible();
      if (index === 0) await page.screenshot({ path: info.outputPath('M1-feedback-failure.jpg'), type: 'jpeg', quality: 88 });
    }
    if (index === bundle.lesson.challenges.length - 1) {
      await expect(page.locator('.lesson-pillar.complete')).toHaveCount(3);
      await expect(page.getByText(copy.assessment.done, { exact: true })).toHaveCount(0);
    }
    await enterAnswers(page, index, version);
    await expect(page.getByText(copy.assessment.correct, { exact: true })).toBeVisible();
  }
  await expect(page.getByText(copy.assessment.done, { exact: true })).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.screenshot({ path: info.outputPath('M1-assessment-complete.jpg'), type: 'jpeg', quality: 88 });
  await expect.poll(async () => (await readSavedProgress(page))?.evidence.length).toBe(7);

  await page.reload();
  await expect(page.getByText(copy.assessment.done, { exact: true })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('progressbar', { name: 'Chủ đề đã vững' })).toHaveAttribute('aria-valuenow', '1');

  await page.goto('/review');
  await expect(page.getByText(m3.review.upcoming, { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: m3.review.start })).toHaveCount(0);
  const anyMistake = page.getByRole('link', { name: m3.review.retry });
  await expect(anyMistake).toHaveCount(4);
  const nextDay = new Date(Date.now() + 48 * 60 * 60 * 1000);
  await page.clock.setFixedTime(nextDay);
  await page.reload();
  await page.getByRole('button', { name: m3.review.start }).click();
  const recall = page.getByRole('combobox', { name: 'Dãy thời gian có một lượt cực dài. Chỉ số nào bền vững hơn?' });
  await recall.selectOption('other');
  await page.getByRole('button', { name: m3.review.submit }).click();
  await expect(page.getByText('Median dựa theo thứ tự và ít bị kéo bởi điểm lớn.')).toBeVisible();
  await recall.selectOption('right');
  await page.getByRole('button', { name: m3.review.submit }).click();
  await expect(page.getByText(m3.review.success)).toBeVisible();
  await expect(page.getByRole('button', { name: m3.review.start })).toHaveCount(0);

  await page.goto('/settings');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: copy.storage.export }).click();
  const download = await downloading;
  const exported = await readFile(await download.path(), 'utf8');
  const fresh = await browser.newContext({ baseURL: new URL(page.url()).origin });
  try {
    const restored = await fresh.newPage();
    await restored.goto('/settings');
    await expect(restored.getByText(copy.storage.saved, { exact: true })).toBeVisible();
    await upload(restored, '{');
    await expect(restored.getByText(copy.storage.invalid)).toBeVisible();
    await upload(restored, 'x'.repeat(MAX_PROGRESS_BYTES + 1));
    await expect(restored.getByText(copy.storage.size)).toBeVisible();
    await upload(restored, exported);
    await expect(restored.locator('dl').filter({ hasText: copy.storage.verified }).getByText('7', { exact: true })).toBeVisible();
    await restored.getByRole('button', { name: copy.storage.cancel, exact: true }).click();
    expect(await readSavedProgress(restored)).toBeNull();
    await upload(restored, exported);
    await restored.getByRole('button', { name: copy.storage.merge, exact: true }).click();
    await expect(restored.getByText(copy.storage.confirmed)).toBeVisible();
    await restored.goto('/topic/07');
    await expect(restored.getByText(copy.assessment.done, { exact: true })).toBeVisible();
  } finally {
    await fresh.close();
  }
});

test('two browser tabs detect stale writes and preserve drafts', async ({ page, context }) => {
  const second = await context.newPage();
  await page.goto('/topic/07?pillar=essence');
  await second.goto('/settings');
  await expect(second.getByText(copy.storage.saved, { exact: true })).toBeVisible();
  await page.getByLabel('Mean (phút)', { exact: true }).fill('6');
  await page.getByLabel('Mean (phút)', { exact: true }).press('Tab');
  await expect(second.getByText(copy.storage.conflict)).toBeVisible();
  await second.getByRole('button', { name: copy.storage.reload }).click();
  await expect(second.getByText(copy.storage.saved, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Mean (phút)', { exact: true })).toHaveValue('6');
});
