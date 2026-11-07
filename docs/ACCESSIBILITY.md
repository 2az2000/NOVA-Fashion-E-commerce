# Accessibility

Target: **WCAG 2.2 AA**. A visually extreme site must be *more* careful, not less. Skill:
`.claude/skills/accessibility`.

## 1. Structure

- Landmarks: `header` (banner), `nav` (labelled "Primary"), `main#main`, `footer` (contentinfo).
- One `h1` (hero headline). Each section has an `h2` (the real title — decorative indices are
  `aria-hidden`). Products in the grid are `h3`.
- Skip link "Skip to content" is the first focusable element and targets `#main`.
- `lang` on `<html>`; Persian fragments carry `lang="fa" dir="rtl"`.

## 2. Keyboard

| Element | Behaviour |
| --- | --- |
| Skip Intro | Visible button during the intro; `Esc` skips; focus moves to `#hero-title` |
| Garment (3D) | DOM hotspot button "Inspect N-01 Void Shell Parka" is the keyboard equivalent of click |
| Product card | Whole card is a single `button` "View product: <name>"; swatches are separate toggle buttons (`aria-pressed`) |
| Product Preview | Radix Dialog: focus trapped, `Esc` closes, focus returns to the trigger; colour/size are radio groups |
| Bag sheet | Radix Dialog (sheet): same guarantees; quantity buttons labelled ("Increase quantity of …") |
| Mobile menu | Radix sheet; links close it and move focus to the target section |
| Lookbook | Desktop scrub: links inside frames are in the tab order and scroll into view on focus; mobile: native scroller with focusable items |

Focus ring: 2px `accent` outline + 3px offset on `:focus-visible`, never suppressed.

## 3. Colour and contrast

| Pair | Ratio | Allowed for |
| --- | --- | --- |
| `#F4F5F7` on `#080A0F` | 18.2:1 | All text |
| `#929BAA` on `#080A0F` | 7.1:1 | Secondary text |
| `#929BAA` on `#171C27` / `#222937` | 6.1:1 / 5.2:1 | Secondary text on surfaces |
| `#6BE7F5` on `#080A0F` | 13.6:1 | Accent text, focus |
| `#8B6CFF` on `#080A0F` | 5.4:1 | Violet text (rare, ≥ 14px) |
| `#FF6B7A` on `#080A0F` | 7.2:1 | Error text |
| `#646C7A` on `#080A0F` | 3.7:1 | Large text (≥ 24px) or decorative only |
| `#080A0F` on `#F4F5F7` / `#6BE7F5` (signal button rest / hover) | 18.2:1 / 13.6:1 | Button labels |

Text over 3D/imagery always sits on a guaranteed dark zone (gradient scrim defined in the hero).

## 4. Motion

- `prefers-reduced-motion: reduce` → static intro, no Lenis, no scrub, no parallax, no particle
  motion, instant reveals (see `MOTION.md` §9).
- Intro never exceeds 6s and is skippable; nothing flashes more than 3 times per second.
- Information is never conveyed only through animation (e.g. "added to bag" is announced via a
  polite live region and the count text).

## 5. Media and 3D

- Canvas is `aria-hidden`; the hero has a text description of the scene for screen readers
  (`sr-only` paragraph describing the garment and portal).
- Concept renders have descriptive `alt` ("Concept render: N-01 Void Shell Parka in Void, front").
  Decorative images use `alt=""`.
- The film slot has a text label and no autoplay with sound.

## 6. Forms

Newsletter: visible label, `type="email"`, `autocomplete="email"`, Zod validation with an error
message linked by `aria-describedby`, status announced in a live region.

## 7. Touch

Targets ≥ 44px for primary controls, ≥ 24px for swatches/size chips with spacing. No hover-only
content. No gesture-only interactions.

## 8. Testing

Automated: eslint `jsx-a11y` rules; Playwright keyboard flows (skip intro, open/close preview with
keyboard, focus return). Manual per milestone: keyboard-only pass, NVDA + Chrome pass of hero,
preview dialog and bag, 200% zoom, reduced-motion pass, Windows high-contrast smoke check.
