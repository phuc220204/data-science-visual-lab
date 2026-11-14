# UX-01 repair — Review findings to resolve before FE handoff

Status: PREPARED, dispatch only after the current UX-01 run finishes.

Keep changes within the existing UX-01 allowed paths. Do not scaffold. Read the reviewer findings below, fix all affected UX files, and update the handover with the corrections. Do not rewrite core specs to justify the draft.

## Major findings

1. **Numerical inconsistency in WIREFRAMES:** the experiment replaces 8 with 80 in `[2,3,3,4,8]`. It does not append a sixth item. After replacement N=5, mean=18.4, median=3, sample variance=1186.3 and sample std=34.4427060493 (ddof=1). Before N=5, mean4, median3, sample variance5.5, sample std2.3452078799. Correct all labels/tables/diagram arrows, remove N6/30.297 and explain the distinction between variance denominator and sqrt for std.
2. **Topic coverage gate:** four short example questions about mean/median/outliers do not complete full source topic07. Each pillar can contain multiple required challenges. Show required-challenge subcounts and an explicit full-coverage gate covering mode/variance/std/quantile/IQR/skew/kurtosis/sample-population/measurement scales/source practices before topic DONE. The flow may illustrate part of the experience but cannot label that partial demo as full-topic mastery.
3. **Explore vs assess:** tutorial slider + already-revealed explanation must not immediately issue essence credit. Add a separate unseen equivalent assessment variant after exploration; revealed solution requires a new unrevealed variant.
4. **Truthful launch state:** current M0 catalog is all planned, published0, done0/100 and core0/41. Add a fresh-launch wireframe/state and label any future M1 published/DONE storyboard explicitly. A suggested next CTA must not say 'Học tiếp' for planned topic08; use view-goals or a real available lesson/review.
5. **No certification claim:** replace 'chứng nhận năng lực khách quan' with self-study completion backed by current evidence. Local browser progress is not a tamper-proof certificate. Hashes identify versions, not proof of identity or authenticity.
6. **No invented browser limits:** storage usage may be measured but do not hardcode universal 5MB quota or fake source hash. Show 'tùy trình duyệt / dung lượng đã dùng', actual source hash only when loaded, or clearly labeled design placeholders.
7. **Design-token accuracy:** no claim that WCAG is already empirically verified without a recorded calculation. Recalculate text contrast using the hex pairs and document the method; disabled controls are exempt from text contrast requirements, not a special 'disabled standard'. 44px is this project's target (WCAG2.1 SC2.5.5 is AAA), not a blanket AA claim. Ensure numeric font sizes/radii actually match their Tailwind classes/custom CSS variables; current body15 vs text-base16 and H1-28 vs text-2xl/text-3xl are inconsistent.

Reviewer independently computed sRGB luminance contrasts (root #020617 / panel #0f172a): #f1f5f9 = 18.41 / 16.30; #cbd5e1 = 13.59 / 12.02; #94a3b8 = 7.87 / 6.96; #475569 = 2.66 / 2.36. These are design-pair calculations, not an implemented-page WCAG audit. Official references: https://www.w3.org/WAI/WCAG21/Understanding/target-size.html and https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html.

## Additional handoff corrections

- Do not prescribe body/main `overflow-x:hidden` as the solution to overflow: fit grid children with min-width:0, responsive wrapping, bounded labeled scroll regions, and test actual scrollWidth. Avoid hiding focused or required content.
- Learner-facing main flows must use plain Vietnamese. XML anchors pNNNN, hashes, schema versions, evidence internals, critical invariants and 'Variant B' are authoring/debug metadata, not the default header/learning UI. Put provenance/detail in an optional advanced drawer if needed. Say 'Bài tương tự' to learners.
- Keep AT mapping exact: AT-31 is no required external browsing; AT-32 is cross-topic terminology/units/convention consistency. Drawer behavior supports FR-11/15 but is not a replacement for AT-32.
- Choose new assessments from prevalidated variant sets/IDs (or a tested deterministic generator with its own coverage tests). Do not let an arbitrary generated seed bypass known fixture/rubric validation.

## Acceptance

No remaining contradictions with PRD, LEARNING_DESIGN, DATA_SCHEMA, ASSESSMENT_PROGRESS. Preserve optional source drawer, keyboard/touch paths and cohesive editorial narrative. Report exact files changed and findings resolved; Codex performs final review.
