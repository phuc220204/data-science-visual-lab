# UX-01A — M0 shell design review

Decision: **accepted for M0 shell/dashboard only**. Reviewer: Codex. User wants a live preview as early as practical.

Split the coherent M0 shell design from the future M1 Arena storyboard. Reviewed fresh-launch wireframe, token colors/type/motion, dashboard planned states and root UX_SPEC. M0 shell has no grading or topic publication. The ongoing UX-01 repair may continue only in docs/ux; it does not block scaffold/config work in disjoint paths.

## Binding implementation directives

- Fresh state: all topics planned, done0, core0/41, published0; no fake lesson/XP or start-learning link to an unpublished lesson.
- Use slate950 root/slate900 panels, cyan interactive focus, amber core, emerald only valid pass. Body16px, explicit font-size/radius variables or correctly matching Tailwind classes, touch targets44px as project target.
- Use responsive sizing/min-width0 and bounded scroll regions; do not hide layout overflow with global clipping.
- No XML anchors, hashes/evidence internals or Variant B in default learner-facing shell.
- Generic UI copy in JSON; curriculum through future repository/runtime JSON. No live Arena/assessment or DONE controls in FE-00.

## Remaining gate

UX-01B (M1 Arena) remains changes_requested until the topic-coverage/required-challenge counts, exploration-vs-assessment and grading storyboard contradictions are fully resolved. FE-04/assessment UX cannot use partial four-question completion as full-topic DONE. Core PRD/DATA_SCHEMA/ASSESSMENT_PROGRESS override illustrative storyboards.

Next authorized task: FE-00 only, followed by independent checks and local preview. This scope split preserves the grading gate while avoiding a needless delay to the requested live UI.
