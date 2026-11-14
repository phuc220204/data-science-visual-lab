# Handover: DATA-01 Final — Runtime Curriculum & Repository Integrity

## 1. Summary of Changes
- **Source Identity & Parity**: Implemented `verifySourceParity` in `src/domain/curriculum/validator.ts` comparing blocks, topic IDs, codes, titles, priorities, anchors, and all 6 sections against canonical source. Reject altered text even with unchanged claimed hash.
- **Lesson Contract Parity**: Authoritative alignment with `docs/contracts/lesson.schema.json` via strict Zod schemas (`.strict()`, `minItems: 4` challenges, 4 unique required pillars, ID regex, `maxNodes: 2..100`). Extra payload like `game.executablePayload` rejected.
- **Publication Gate**: Enforced `scope: 'topic'` for publication (micro_lab rejected), topicId/revision parity, coverage source/challenge refs, and required publication review record with evidence.
- **Repository Boundary & Immutability**: `server-only`, Promise-based async API, strict route-ID parsing (`1..100`, `'01'..'09'`; rejects `7abc`, `7.5`, `0`, `101`). Deep freeze internal cache and `safeClone` on output (`getTopic`, `listTopics`, `getBlocks`, `getBlockTopics`) provably prevents consumer cache corruption.
- **Single Type Authority**: All exported domain types derived from Zod schemas.

## 2. Files Modified / Created (Within Allowed Scope)
- `src/domain/curriculum/schema.ts`
- `src/domain/curriculum/types.ts`
- `src/domain/curriculum/validator.ts`
- `src/domain/curriculum/index.ts`
- `src/repositories/curriculum-repository.ts`
- `src/data/curriculum.json` (100 planned topics, lessonRef null, revision 1, prerequisites [])
- `src/data/competencies.json` (initialized empty)
- `src/data/glossary.vi.json` (initialized empty)
- `scripts/build-content.ts` (prebuild validation, schema-parsed source & plan)
- `scripts/validate-content.ts` (deep semantic and source parity checks)
- `tests/unit/curriculum.test.ts` (contract, schema, and deep immutability tests)
- `tests/unit/curriculum-validator.test.ts` (source parity, publication gates, negative fixtures)
- `tests/unit/empty.ts` & `vitest.config.mts`
- `package.json` (scripts: `build:content`, `validate-content`, `test`, `build` with pre-validation)
- `docs/harness/handovers/DATA-01-FINAL.md`

## 3. Verification Evidence
1. `npm run validate-content`: Exit code 0 (100 topics passed schema, semantic, and source parity checks).
2. `npm test` (`vitest run`): Exit code 0 (3 test files, 55 tests passed in 470ms).
3. `npm run typecheck` (`tsc --noEmit`): Exit code 0 (clean).
4. `npm run lint` (`eslint .`): Exit code 0 (clean, 0 errors, 0 warnings).
5. `npm run build` (`npm run validate-content && next build`): Exit code 0 (Turbopack production build succeeded; routes `/`, `/_not-found`, `/topics/[id]/preview`).

## 4. Boundaries & Limitations
- UI, theme, preview config, raw sources, and `STATUS.md` untouched.
- All 100 topics remain in `planned` status; no fake authored lessons published.
- Ready for Codex review.
