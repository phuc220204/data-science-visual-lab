# DATA-01 review corrections — source integrity and contract gates

Status: review corrections on the current implementation, not permission to alter source/spec/UI. Codex reproduced these failures independently, even though the initial30 tests pass.

## Required fixes

1. **Source identity:** validate-content currently only compares sourceSha256, which does not stop altered runtime title/priority/section text. Load and schema-parse the canonical source as unknown; compare block ID/title, each topic ID/code/title/block/priority/anchor and all six sections exactly. Validate exactly9 unique block metadata entries. Add a full canonical-source option to the pure validator or a separate source-comparison function used by the script. Reject missing source rather than silently skipping integrity. Build script must schema-parse both source and plan (duplicate/missing plan IDs included), not cast JSON.parse to interfaces. Add prebuild validation (not automatic regeneration that overwrites authored content).
2. **Lesson JSON/Zod parity:** the versioned JSON Schema at docs/contracts/lesson.schema.json is authoritative. Current Zod accepts an extra game.executablePayload and empty challenges; Codex confirmed both. Match strict object properties, required nonempty arrays, min4 challenges, unique four requiredPillars, ID regex/bounds, maxNodes2..100 and other schema constraints. Add compatibility tests using the real draft example and malformed mutations. Separate semantic controls/refs checks as needed; do not weaken the JSON Schema.
3. **Publication gate:** current validateCurriculum accepts a published micro_lab with a nominal approved record. Reject scope!=topic, lesson.topicId mismatch, lesson/review/catalog revision mismatch, lesson status mismatch, required pillar absent/empty, invalid source/coverage references. Parse lesson/review records at the boundary. Keep no lessons published in generated data. Full source coverage still requires the declared approved inventory/review; do not let a partial micro-lab become a full topic through flags alone.
4. **Repository boundary:** constructor must apply semantic integrity checks as well as schema parse (duplicate IDs/DAG cannot silently pass). Prevent client import of the full100-topic source payload: split pure catalog logic into domain if necessary and mark the Next-facing repository server-only. Return copies or readonly-safe data so consumers cannot mutate cached catalog. Keep API aligned with ARCHITECTURE: Promise-based listTopics/getTopic/getLesson facade; no invented dummy lessons. Route IDs are whole finite integers1..100. Remove parseInt permissiveness: Codex confirmed getTopic('7abc') returns7; invalid strings must not resolve to a topic. A documented strict route-ID parser can handle '7'/'07' at the route boundary.
5. **Single type authority:** infer exported domain types from Zod schemas instead of maintaining a long second parallel interface definition. Keep public shapes equal to DATA_SCHEMA, no any/ts-ignore or loose casts to hide drift.
6. **Vitest config cleanup:** vitest.config.mts already replaces the .ts config. Deleting only the obsolete vitest.config.ts created in this task is authorized; do not delete other files or use recursive/glob deletes. A scoped exact command permission is provided by Codex.

## Regression checks

- Changed source title/priority/section/anchor/block title rejected even with unchanged claimed hash.
- Empty/duplicate/missing block metadata rejected; duplicate/missing plan IDs rejected before write.
- Real sample lesson accepted; extra executable field, empty challenges, duplicate requiredPillars, bad IDs and out-of-range game config rejected.
- Published micro_lab, wrong-topic lesson, stale review revision, empty required pillar and invalid coverage IDs rejected.
- Invalid IDs including7abc, decimals, zero/101 and nonfinite rejected; '07' accepted only by explicit strict route parser.
- Source100 remains exact, all planned, no authored lessons fabricated; generator reproducible.
- Run build:content, validate-content, test, typecheck, lint; production build invokes content validation. Update handover with actual evidence. No UI/server/STATUS/core spec edits. Final<=150words, stop for Codex review.
