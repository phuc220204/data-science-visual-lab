import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { lessonRegistry } from '@/data/lessons/registry';
import { referenceArtifact } from '@/domain/lab-exercise';
import type { Variant } from '@/domain/lesson-content';
import { variantSet } from '@/domain/lesson-content';
import { edgeKey, type PipelineArtifact, type PipelineCase } from '@/domain/pipeline-lab';
import { readSavedProgress } from './progress-storage';
import copy from '@/data/lesson-ui.vi.json';
import game from '@/data/game-ui.vi.json';
import m3 from '@/data/m3-ui.vi.json';

async function assembleGraph(page: Page, lab: PipelineCase, target: PipelineArtifact) {
  const start = lab.initial;
  const form = page.locator('.pipeline-controls');
  await expect(form.getByRole('button', { name: game.pipeline.connect })).toBeVisible();
  const registry = new Set(start.nodes);
  const removed = start.nodes.filter(id => !target.nodes.includes(id));
  if (removed.length) {
    const list = form.locator('details').filter({ has: page.locator('summary').filter({ hasText: game.pipeline.nodes }) });
    await list.locator('summary').click();
    for (const id of removed) {
      const nodeSelect = lab.nodes.find(node => node.id === id)?.label;
      if (!nodeSelect) throw new Error(`Missing label of ${id}`);
      await list.getByRole('button', { name: `${game.pipeline.remove} ${nodeSelect}`, exact: true }).click();
      registry.delete(id);
    }
  }
  for (const id of target.nodes.filter(id => !registry.has(id))) {
    await form.getByRole('combobox', { name: game.pipeline.node, exact: true }).selectOption(id);
    await form.getByRole('button', { name: game.pipeline.add, exact: true }).click();
  }

  const desired = new Set(target.edges.map(edgeKey));
  const remaining = start.edges.filter(edge => registry.has(edge.from) && registry.has(edge.to));
  const obsolete = remaining.filter(edge => !desired.has(edgeKey(edge)));
  if (obsolete.length) {
    const list = form.locator('details').filter({ has: page.locator('summary').filter({ hasText: game.pipeline.edges }) });
    await list.locator('summary').click();
    for (const edge of obsolete) await list.getByRole('button', {
      name: `${game.pipeline.disconnect} ${edgeKey(edge)}`, exact: true,
    }).click();
  }
  const present = new Set(remaining.map(edgeKey));
  for (const edge of target.edges.filter(item => !present.has(edgeKey(item)))) {
    await form.getByRole('combobox', { name: game.pipeline.from, exact: true }).selectOption(`${edge.from}:${edge.fromPort}`);
    await form.getByRole('combobox', { name: game.pipeline.to, exact: true }).selectOption(`${edge.to}:${edge.toPort}`);
    await form.getByRole('button', { name: game.pipeline.connect, exact: true }).press('Enter');
  }
  await expect(page.getByText(game.pipeline.clear, { exact: true })).toBeVisible();
}

async function answer(page: Page, variant: Variant) {
  const task = variant.exercise;
  if (task) {
    const artifact = referenceArtifact(task);
    if (artifact.kind === 'sequence') {
      for (const id of artifact.steps) {
        await page.getByRole('combobox', { name: game.action, exact: true }).selectOption(id);
        await page.getByRole('button', { name: game.run, exact: true }).press('Enter');
      }
    } else if (artifact.kind === 'code') {
      await page.getByRole('textbox', { name: m3.code.input, exact: true }).fill(artifact.source);
    } else if (artifact.kind === 'decision' && task.kind === 'decision') {
      for (const stage of task.lab.stages) {
        await page.getByRole('combobox', { name: stage.label, exact: true }).selectOption(artifact.choices[stage.id]);
      }
    } else if (artifact.kind === 'pipeline' && task.kind === 'pipeline') {
      await assembleGraph(page, task.lab, artifact);
    } else if (artifact.kind === 'threshold') {
      const candidates = page.getByRole('combobox', { name: game.threshold.candidates, exact: true });
      if (await candidates.locator('option').evaluateAll(
        (options, value) => options.some(option => option.getAttribute('value') === value),
        String(artifact.value),
      )) {
        await candidates.selectOption(String(artifact.value));
      } else {
        const range = page.getByRole('slider');
        const hundredths = Math.round(Number(await range.inputValue()) * 100);
        const offset = Math.round(artifact.value * 100) - hundredths;
        const key = offset < 0 ? 'ArrowLeft' : 'ArrowRight';
        for (let count = 0; count < Math.abs(offset); count += 1) await range.press(key);
        await expect(range).toHaveValue(String(artifact.value));
      }
      await page.getByRole('button', { name: game.threshold.lock, exact: true }).press('Enter');
      await expect(page.getByRole('table', { name: game.threshold.testMatrix })).toBeVisible();
    }
  }
  for (const field of variant.fields) {
    const input = page.getByLabel(field.label, { exact: true });
    if (field.kind === 'number') await input.fill(String(field.expected));
    else await input.selectOption(field.expected);
  }
  await page.getByRole('button', { name: copy.assessment.submit, exact: true }).press('Enter');
  await expect(page.getByText(copy.assessment.correct, { exact: true })).toBeVisible({ timeout: task?.kind === 'code' ? 90000 : 5000 });
}

const viewport = [360, 768, 1440] as const;
for (const topic of [...lessonRegistry.byTopic.keys()].filter(id => id !== 7)) {
  const width = viewport[topic % viewport.length];
  test(`pilot ${topic} completes the rubric at ${width}px`, async ({ page, browser }, info) => {
    test.setTimeout(180000);
    const published = info.project.name === 'approved-fixture';
    const lesson = lessonRegistry.byTopic.get(topic)!;
    const code = String(topic).padStart(2, '0');
    const route = `/topic/${code}${published ? '' : '?review=1'}`;
    await page.setViewportSize({ width, height: 920 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    await expect(page.getByRole('heading', { name: `${code}. ${lesson.lesson.title}` })).toBeVisible();
    await expect(page.getByRole('combobox', { name: game.case, exact: true })).toBeVisible();
    const theory = page.locator('.lesson-exploration .lesson-guide');
    await expect(theory.getByRole('heading', { name: copy.assessment.theory, exact: true })).toBeVisible();
    const openingMethod = lesson.guide.methods[0];
    await expect(theory.getByText(openingMethod.description, { exact: true })).toBeVisible();
    for (const method of lesson.guide.methods.slice(1)) {
      await theory.getByText(method.label, { exact: true }).click();
      await expect(theory.getByText(method.description, { exact: true })).toBeVisible();
    }
    if (topic === 20) await expect(page.locator('.react-flow')).toBeVisible();
    if (topic === 51) await expect(page.getByRole('button', { name: game.threshold.lock, exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    for (const [index, challenge] of lesson.lesson.challenges.entries()) {
      await page.getByRole('tab', { name: copy.pillars[challenge.pillar], exact: true }).press('Enter');
      await page.getByRole('button', { name: challenge.prompt, exact: true }).press('Enter');
      const alternate = !published && index === 0;
      if (alternate) {
        await page.getByRole('button', { name: copy.assessment.reveal, exact: true }).press('Enter');
        await expect(page.getByText(copy.assessment.revealNotice, { exact: true })).toBeVisible();
        await page.getByRole('button', { name: copy.assessment.nextVariant, exact: true }).press('Enter');
        await expect(page.getByText('Biến thể 2', { exact: true })).toBeVisible();
      }
      await answer(page, variantSet(lesson, challenge.variantSetId)!.variants[alternate ? 1 : 0]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    await expect(page.locator('.lesson-pillar.complete')).toHaveCount(4);
    await expect(page.getByText(published ? copy.assessment.done : copy.assessment.reviewPass, { exact: true })).toBeVisible();
    await expect.poll(async () => (await readSavedProgress(page))?.evidence.length).toBe(published ? lesson.lesson.challenges.length : 0);
    if (published) {
      await page.reload();
      await expect(page.getByText(copy.assessment.done, { exact: true })).toBeVisible();
      await page.goto('/settings');
      const exportButton = page.getByRole('button', { name: copy.storage.export });
      await expect(exportButton).toBeEnabled();
      const downloading = page.waitForEvent('download');
      await exportButton.click();
      const data = await readFile(await (await downloading).path());
      const clean = await browser.newContext({ baseURL: new URL(page.url()).origin });
      try {
        const restored = await clean.newPage();
        await restored.goto('/settings');
        await restored.getByLabel(copy.storage.file).setInputFiles({
          name: 'progress.json', mimeType: 'application/json', buffer: data,
        });
        await restored.getByRole('button', { name: copy.storage.inspect, exact: true }).press('Enter');
        await restored.getByRole('button', { name: copy.storage.merge, exact: true }).press('Enter');
        await expect(restored.getByText(copy.storage.confirmed, { exact: true })).toBeVisible();
        await restored.goto(route);
        if (lesson.lesson.challenges.some(challenge => challenge.validator.id === 'runtime.code')) {
          await expect(restored.getByText(copy.assessment.done, { exact: true })).toHaveCount(0);
          const recheck = lesson.lesson.challenges.filter(challenge => challenge.validator.id === 'runtime.code');
          await expect.poll(async () => (await readSavedProgress(restored))?.evidence
            .filter(item => item.provenance === 'imported_unverified').length).toBe(recheck.length);
          for (const challenge of recheck) {
            const variant = variantSet(lesson, challenge.variantSetId)!.variants[1];
            await restored.goto(`${route}?challenge=${challenge.id}&variant=${variant.id}`);
            await answer(restored, variant);
          }
        }
        await expect(restored.getByText(copy.assessment.done, { exact: true })).toBeVisible();
      } finally {
        await clean.close();
      }
    } else {
      await expect(page.getByText(copy.assessment.done, { exact: true })).toHaveCount(0);
      await page.goto('/');
      await expect(page.getByRole('progressbar', { name: 'Chủ đề đã vững' })).toHaveAttribute('aria-valuenow', '0');
    }
  });
}
