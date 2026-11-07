---
name: accessibility
description: Use whenever building or reviewing interactive UI in NØVA — buttons, links, dialogs, sheets, forms, carousels, 3D interactions, animations, focus management, contrast, screen-reader text and touch targets. Targets WCAG 2.2 AA.
---

# NØVA accessibility

## Scope
Keyboard navigation, focus management, semantics, contrast, dialogs, motion preferences,
screen-reader support, touch accessibility.

## Read first
`docs/ACCESSIBILITY.md` (structure, keyboard table, contrast table, motion, media, forms, testing).

## Workflow
1. **Semantics first.** Choose the native element (`button` for actions, `a` for navigation, `ul`
   for lists of products, `h2/h3` hierarchy). ARIA only to fill gaps.
2. **Name everything.** Icon buttons get `aria-label`; decorative indices/readouts `aria-hidden`;
   images meaningful `alt` (concept renders say "Concept render: …").
3. **Keyboard parity.** Every pointer/3D interaction has a focusable DOM equivalent with the same
   result. Tab order follows visual order.
4. **Dialogs** via `@/components/ui/dialog` / `sheet` (Radix): title + description required, focus
   returns to the trigger, `Esc` closes.
5. **Feedback.** State changes (added to bag, form errors) announced via a polite live region;
   selected states via `aria-pressed`/`aria-checked`/`aria-current`.
6. **Motion.** Check `prefers-reduced-motion` behaviour (see `MOTION.md` §9); intro skippable.
7. **Contrast.** Only token pairs listed as allowed in ACCESSIBILITY.md §3; text over imagery sits on
   a scrim.
8. **Test.** Keyboard-only pass; Playwright flow test for new dialogs/forms; screen-reader spot check
   (NVDA + Chrome) per milestone.

## Rules
- Never remove focus outlines; use the shared `focus-visible` ring.
- Never put interactive elements inside other interactive elements.
- Touch targets ≥ 44px primary, ≥ 24px secondary with spacing.
- No information conveyed only by colour or motion.

## Quality checklist
- [ ] Native semantics, correct heading order, landmarks intact
- [ ] Accessible names for all controls; decorative content hidden
- [ ] Full keyboard operation incl. 3D equivalents; visible focus
- [ ] Dialog focus trap/return/Esc; live-region feedback
- [ ] Reduced motion honoured; contrast ≥ 4.5:1 for text
