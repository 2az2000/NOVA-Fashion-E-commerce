---
name: i18n-rtl
description: Use whenever NØVA UI text, locale routing, language switching, number/date/currency formatting, Persian typography or right-to-left layout is touched — new pages, components, forms, errors, metadata. English (LTR, default) and Persian (RTL) must both be complete and composed correctly.
---

# NØVA internationalisation & RTL

## Read first
`docs/I18N.md` (setup, content rules, RTL composition) · `DESIGN.md` §10 (Persian typography).

## Workflow
1. **Strings:** add keys to `src/messages/en.json` **and** `src/messages/fa.json` in the same change,
   namespaced by feature. Use `useTranslations` (client) / `getTranslations` (server). ICU plurals
   for counts. Never concatenate translated fragments.
2. **Links/navigation:** import `Link`, `redirect`, `useRouter`, `usePathname` from `@/i18n/navigation`
   — never from `next/link`/`next/navigation` for locale routes.
3. **Formatting:** `formatMoney(money, locale)`, `useFormatter()` for dates/numbers; Persian digits
   come from `fa-IR`.
4. **Layout:** logical utilities only (`ps-`, `me-`, `start-`, `end-`, `text-start`). Directional
   icons get `rtl:-scale-x-100`. Horizontal motion uses a direction sign from `document.dir`.
5. **Typography:** rely on the `:lang(fa)` overrides in `base.css` (Vazirmatn, tracking 0, no
   uppercase). Wrap codes/SKUs/sizes in `<span dir="ltr">` isolates.
6. **Server Actions / Route Handlers:** pass `locale` explicitly.
7. **Verify** both locales visually (1440 + 390) and with the e2e locale smoke test.

## Rules
- No literal user-facing text in components (aria-labels, alts, errors and metadata included).
- Zod schemas emit message keys; the form layer translates them.
- Do not mirror by `direction: rtl` alone — check composition (hero side, drawer edge, scrub direction).

## Quality checklist
- [ ] en + fa keys added; no missing-key warnings
- [ ] Links locale-aware; language switch keeps the path and query
- [ ] Numbers/prices/dates localised
- [ ] RTL composition reviewed, directional icons/motion flipped
- [ ] Persian text not tracked/uppercased; Latin codes isolated
