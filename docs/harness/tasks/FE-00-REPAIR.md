# FE-00 reviewer findings — resolve before accepting scaffold

Status: PREPARED; apply after initial FE-00 handover. Only FE-00 allowed paths, no STATUS/core docs.

1. **P0 curriculum integrity:** src/data/ui-copy.vi.json currently invents nine block names/ranges (e.g. Block I 01–15) that contradict the audited source (Block I 01–11, Block II12–29, etc.). Remove the entire curriculum block-list payload and rendering from this shell. Generic interface copy must not be a substitute curriculum database. DATA-01 will generate the real curriculum and FE-03 renders it via repository. Do not merely copy/fix the block titles into ui-copy.
2. **Learner copy:** remove visible M0/DATA-01/implementation file paths and developer assurance copy ('không số liệu giả/XP ảo'). Use simple learner-facing preparation status and one clear next action if available. No product-page implementation details. Remove unsupported copyright-ownership claims in footer.
3. **Navigation:** do not create enabled /review or /settings links if their pages do not exist. Render honest noninteractive upcoming states or create minimal honest informative pages only if scope extended by reviewer. No dead links/404 nav; mobile must retain usable home navigation.
4. **Tailwind coverage:** current content scanning omits src/features and src/games; include src/**/*.{js,ts,jsx,tsx,mdx} so later feature modules actually get styling. Keep no global overflow clipping.
5. **Toolchain:** independently confirm Next16 flat ESLint config works. Keep the intended core-web-vitals AND recommended TypeScript rules using their native flat exports (eslint-config-next/core-web-vitals and eslint-config-next/typescript). The current replacement imports only the default eslint-config-next, dropping the original TypeScript/core-web-vitals extension intent; do not weaken rules to avoid FlatCompat errors. Tailwind3 must use a compatible tailwind-merge version or document verified compatibility. Do not install both motion packages.
6. **Touch/layout:** verify header fits360px without page overflow; no tiny active controls, no fake displayed progress/published counts. Main skip link/focus visible and no keyboard trap.

Checks: npm run typecheck, npm run lint, npm run build; report exact results. Codex will run these again and check browser. Do not claim accepted. Final<=100words.

Handover version correction: installed npm ls currently shows TypeScript5.9.3, PostCSS8.5.33, not the older declared minimum ranges5.8.2/8.5.3. Report actual lockfile resolutions, not package.json range lower bounds.
