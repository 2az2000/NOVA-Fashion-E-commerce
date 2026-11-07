---
name: testing-qa
description: Use before finishing any NØVA task and when adding features, fixing bugs or reviewing regressions — Vitest unit tests for rules, Playwright e2e across desktop/mobile and en/fa, visual review screenshots, baseline comparison and acceptance criteria.
---

# NØVA testing & QA

## Read first
`docs/TESTING_STRATEGY.md` · acceptance criteria in `docs/PRODUCT_REQUIREMENTS.md` §4 · baseline in
`docs/EXISTING_PROJECT_AUDIT.md` §10.

## Workflow
1. **Baseline first** when touching shared code: run `npm run check` and note existing failures so
   new failures are distinguishable.
2. **Unit (Vitest)** for every pure rule you add or change (`*.test.ts` colocated). Cover edge cases.
3. **E2E (Playwright, `e2e/`)** for user-visible flows. Use roles/labels, not CSS. Use `?intro=0`
   unless testing the intro. Cover both locales where text or layout matters.
4. **Run:** `npm run check`, `npm run build`, then `npm run test:e2e` (reuses a server on :3100; start
   one with `npx next start -p 3100` after building to avoid rebuilding).
5. **Visual review:** screenshots at 1440×900 and 390×844 in en and fa for any changed page; compare
   against `docs/ART_DIRECTION.md` checklist.
6. **Record** results and new known issues in `docs/IMPLEMENTATION_ROADMAP.md`.

## Rules
- A failing test is a finding: decide whether the product or the test is wrong, and say which.
- Never weaken an assertion to make a test pass without documenting why.
- Hidden-until-revealed content must still be reachable by `getByRole` (tests caught D1).

## Quality checklist
- [ ] check + build green; e2e green (or failures documented with cause)
- [ ] New rules unit-tested; new flows e2e-tested
- [ ] Both locales and mobile exercised
- [ ] Roadmap updated with results
