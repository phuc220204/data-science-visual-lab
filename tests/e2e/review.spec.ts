import { expect, test } from '@playwright/test';
import { readSavedProgress } from './progress-storage';
import { lessonRegistry } from '@/data/lessons/registry';
import { variantSet, type Variant } from '@/domain/lesson-content';
import copy from '@/data/lesson-ui.vi.json';
import catalog from '@/data/curriculum.json';

test('catalog, preview, planned and invalid topic have distinct entry points', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Cốt lõi (41)' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Tìm trong lộ trình…' }).fill('thong ke mo ta');
  await expect(page.getByRole('heading', { name: '07. Thống kê mô tả' })).toBeVisible();
  await expect(page.getByText('Chờ duyệt nội dung', { exact: true })).toBeVisible();
  await expect((await request.get('/topics/07/preview')).status()).toBe(200);
  await expect((await request.get('/topic/7abc')).status()).toBe(404);
  const planned = catalog.topics.find(topic => topic.content.status === 'planned');
  if (planned) {
    await page.goto(`/topic/${planned.code}`);
    await expect(page.getByText('Chủ đề đang được biên soạn')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nộp lời giải' })).toHaveCount(0);
  }
  await page.goto('/topic/07');
  await expect(page.getByRole('link', { name: 'Mở bản chờ duyệt' })).toBeVisible();
});

test('review lesson keyboard, discovery and answer feedback never award official progress', async ({ page }) => {
  await page.goto('/topic/07?review=1');
  const slider = page.getByRole('slider', { name: 'Thời gian lượt đang thử (phút)' });
  await slider.focus();
  await slider.press('End');
  await expect(page.getByText('4 → 18,4', { exact: true })).toBeVisible();
  await page.getByLabel('Cách đổi mẫu').selectOption('append');
  await expect(page.getByText('3 → 3,5', { exact: true })).toBeVisible();
  await page.getByLabel('Quy ước độ phân tán').selectOption('0');
  await expect(page.getByRole('row', { name: /Phương sai 4,4/ })).toBeVisible();
  await page.getByLabel('Dữ liệu đang xem').selectOption('ordinal');
  await expect(page.getByText('Mức giữa', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Nguồn và học sâu' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Nguồn và học sâu' })).toBeFocused();
  const explore = page.getByRole('tab', { name: 'Khám phá', exact: true });
  await explore.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Bản chất' })).toBeFocused();
  await page.getByLabel('Mean (phút)', { exact: true }).fill('5');
  await page.getByLabel('Median (phút)', { exact: true }).fill('4');
  await page.getByLabel('Mode (phút)', { exact: true }).fill('3');
  await page.getByRole('button', { name: 'Nộp lời giải' }).click();
  await expect(page.getByText('Còn mục cần sửa.', { exact: false })).toBeVisible();
  await page.getByLabel('Mean (phút)', { exact: true }).fill('6');
  await page.getByRole('button', { name: 'Nộp lời giải' }).click();
  await expect(page.getByText('Đáp án đạt mọi tiêu chí.')).toBeVisible();
  await page.reload();
  await page.getByRole('tab', { name: 'Bản chất' }).click();
  await expect(page.getByLabel('Mean (phút)', { exact: true })).toHaveValue('6');
  const stored = await readSavedProgress(page);
  expect(stored?.evidence).toEqual([]);
});

test('review revision 2 can complete all four pillars without issuing official evidence', async ({ page }) => {
  const bundle = lessonRegistry.byTopic.get(7)!;
  const tooling = bundle.lesson.challenges.find(challenge => challenge.id === 'stats.tooling')!;
  const [first, second] = variantSet(bundle, tooling.variantSetId)!.variants;
  const ui = copy.assessment;
  const submit = async (variant: Variant, useTotalForFrequency = false) => {
    for (const field of variant.fields) {
      const input = page.getByLabel(field.label, { exact: true });
      if (field.kind === 'choice') await input.selectOption(field.expected);
      else await input.fill(useTotalForFrequency && field.id === 'read-frequency' ? '6' : String(field.expected));
    }
    await page.getByRole('button', { name: ui.submit }).click();
  };

  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto('/topic/07?review=1&challenge=stats.tooling');
  await expect(page.getByRole('table', { name: first.table?.label })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.getByRole('button', { name: ui.reveal, exact: true }).click();
  await submit(first);
  await expect(page.getByText(ui.assisted, { exact: true })).toBeVisible();
  await expect(page.locator('.lesson-pillar.complete')).toHaveCount(0);

  await page.getByRole('button', { name: ui.nextVariant }).click();
  await expect(page.getByRole('row', { name: /50% 22/ })).toBeVisible();
  await submit(second, true);
  await expect(page.getByLabel('Số lượt của kênh xuất hiện nhiều nhất', { exact: true }))
    .toHaveAttribute('aria-invalid', 'true');
  await submit(second);
  await expect(page.locator('.lesson-pillar.complete')).toHaveCount(1);

  for (const challenge of bundle.lesson.challenges.filter(challenge => challenge.id !== tooling.id)) {
    await page.getByRole('tab', { name: copy.pillars[challenge.pillar], exact: true }).click();
    await page.getByRole('button', { name: challenge.prompt, exact: true }).click();
    await submit(variantSet(bundle, challenge.variantSetId)!.variants[0]);
    await expect(page.getByText(ui.correct, { exact: true })).toBeVisible();
  }
  await expect(page.locator('.lesson-pillar.complete')).toHaveCount(4);
  await expect(page.getByText(ui.reviewPass, { exact: true })).toBeVisible();
  await expect(page.getByText(ui.done, { exact: true })).toHaveCount(0);
  await expect.poll(async () => (await readSavedProgress(page))?.drafts.length).toBe(8);
  const stored = await readSavedProgress(page);
  expect(stored?.evidence).toEqual([]);
  expect(stored?.reveals).toMatchObject([{ lessonRevision: 2, variantId: first.id }]);
  await page.goto('/');
  await expect(page.getByRole('progressbar', { name: 'Chủ đề đã vững' })).toHaveAttribute('aria-valuenow', '0');
});

for (const width of [360, 768, 1440]) {
  test(`review lesson fits a ${width}px viewport with reduced motion`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByRole('progressbar', { name: 'Chủ đề đã vững' })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: info.outputPath(`M1-dashboard-${width}.jpg`), type: 'jpeg', quality: 88 });
    await page.goto('/topic/07?review=1');
    await expect(page.getByRole('slider')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.screenshot({ path: info.outputPath(`M1-arena-${width}.jpg`), type: 'jpeg', quality: 88 });
    if (width === 360) {
      await page.getByRole('slider').press('End');
      await page.getByRole('img', { name: /Phân bố trước và sau/ }).scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath('M1-simulator-360.jpg'), type: 'jpeg', quality: 88 });
    }
    await page.getByRole('tab', { name: 'Thực hành' }).click();
    await page.getByRole('button', { name: 'Lập bảng theo hai kênh' }).click();
    await expect(page.getByRole('table', { name: 'Lượt giao mô phỏng' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
