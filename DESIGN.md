# NØVA Design System

The concept behind every rule here: **NØVA is a scanning instrument.** The site examines garments the
way a lab examines specimens: dark space, a single precise light, viewfinder frames, measured
technical readouts, and one cyan scan line. Everything in this file supports that idea. Creative
rationale is in `docs/ART_DIRECTION.md`; the component inventory and token-to-code mapping is in
`docs/DESIGN_SYSTEM.md`.

Source of truth for values: `src/styles/tokens.css`. Change values there and here together.

## 1. Color

### Raw palette (never used directly in components)

| Token | Value | Role |
| --- | --- | --- |
| `--nv-void` | `#080A0F` | Base background, 3D fog colour |
| `--nv-void-2` | `#0C0F15` | Alternate section background |
| `--nv-charcoal` | `#11151D` | Commerce panels: filter rail, form fields, product wells (between void-2 and graphite) |
| `--nv-graphite` | `#171C27` | Surfaces (dialogs, sheets, media wells) |
| `--nv-graphite-2` | `#222937` | Raised surface, hover fill |
| `--nv-silver` | `#BFC8D6` | Metal, hairlines (alpha), icons |
| `--nv-cyan` | `#6BE7F5` | Signal accent: scan line, focus, active state |
| `--nv-violet` | `#8B6CFF` | Secondary accent: rim light, rare highlights |
| `--nv-text` | `#F4F5F7` | Primary text |
| `--nv-text-2` | `#929BAA` | Secondary text (7.1:1 on void) |
| `--nv-text-3` | `#646C7A` | Decorative readouts only, ≥ 18px or `aria-hidden` |
| `--nv-danger` | `#FF6B7A` | Errors |

### Semantic tokens (use these — exposed as Tailwind colours)

| Tailwind class root | Maps to | Use |
| --- | --- | --- |
| `background` / `background-alt` | void / void-2 | Page and alternating sections |
| `panel` | charcoal | Filter rail, inputs, product image wells |
| `surface` / `surface-raised` | graphite / graphite-2 | Panels, media wells, hover fill |
| `foreground` | text | Primary text, primary button fill |
| `muted-foreground` | text-2 | Secondary copy, metadata |
| `subtle-foreground` | text-3 | Decorative labels only |
| `border` / `border-strong` | silver @ 12% / 28% | Hairlines, outlines |
| `accent` | cyan | Scan line, focus ring, selected indicators |
| `signal` | violet | Secondary highlight, never for text on dark < 18px |
| `metal` | silver | Icons, chrome references |
| `destructive` | danger | Error text and borders |

**Accent budget:** cyan + violet together cover < 5% of any viewport. They are light, not paint.
Never use them as section backgrounds or gradient fills. No other hues exist in the UI.

## 2. Typography

| Family | Variable | Use |
| --- | --- | --- |
| Space Grotesk (500–700) | `--font-display` | Display, headings, product names, wordmark |
| Sora (300–500) | `--font-sans` | Body, editorial statements |
| JetBrains Mono (400–500) | `--font-mono` | Technical labels, navigation, prices, indices |
| Vazirmatn (300–600) | `--font-persian` | All `lang="fa"` content (auto via `:lang(fa)`) |

### Scale (fluid; classes defined in `src/styles/base.css`)

| Class | Size | Line height | Tracking | Family / weight |
| --- | --- | --- | --- | --- |
| `type-display-2xl` | `clamp(4.25rem, 12.5vw, 15rem)` | 0.82 | -0.045em | Display 600, uppercase |
| `type-display-xl` | `clamp(3.25rem, 9vw, 10rem)` | 0.86 | -0.04em | Display 600, uppercase |
| `type-display-lg` | `clamp(2.5rem, 5.5vw, 6rem)` | 0.9 | -0.035em | Display 500, uppercase |
| `type-heading` | `clamp(1.75rem, 2.6vw, 2.75rem)` | 1.0 | -0.02em | Display 500 |
| `type-editorial` | `clamp(1.25rem, 1.8vw, 1.75rem)` | 1.3 | -0.01em | Sans 300 |
| `type-body-lg` | `1.0625rem` | 1.6 | 0 | Sans 400 |
| `type-body` | `0.9375rem` | 1.6 | 0 | Sans 400 |
| `type-label` | `0.6875rem` | 1.2 | 0.14em | Mono 500, uppercase |
| `type-micro` | `0.625rem` | 1.2 | 0.16em | Mono 400, uppercase, decorative only |

Rules (Latin): display type is uppercase and set tight; the hero uses a dedicated `type-hero` size so `ORDINARY.` fits 320px; body copy max 38ch (`max-w-[38ch]` is the one allowed
arbitrary value, aliased as `max-w-copy`); never more than three type sizes in one composition block;
numbers in prices and indices always mono with `tabular-nums`.

## 3. Space, grid, breakpoints

- Spacing uses the Tailwind 4 scale (0.25rem steps). Layout tokens: `--nv-margin`
  `clamp(1rem, 4vw, 4rem)` (page inline margin), `--nv-gutter` `clamp(1rem, 2vw, 2rem)`,
  `--nv-section` `clamp(6rem, 14vw, 14rem)` (vertical rhythm between sections).
- Grid: `.nv-grid` = 4 cols < 768px, 8 cols 768–1023px, 12 cols ≥ 1024px; gutter `--nv-gutter`;
  margins `--nv-margin`. Compositions break the grid deliberately (offset starts, overlaps) but
  always snap to column lines.
- Breakpoints: `xs` 380 · `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536 · `3xl` 1920.
  Behaviour per breakpoint is specified in `docs/RESPONSIVE_STRATEGY.md`.

## 4. Borders, surfaces, depth

- **Radius is 0.** Everything is cut, not moulded. The only exception: none.
- **No drop shadows.** Depth = darker/lighter surface + 1px hairline (`border-border`).
- **No glassmorphism.** The header uses solid `background/90`; no blur stacks.
- Glow is reserved for the cyan scan line and focus ring.

## 5. Signature motifs

1. **Viewfinder corners** (`<FrameCorners />`) on media, hotspots and active cards.
2. **Technical labels** (`<TechLabel />`): mono, uppercase, index + key + value, separated by `—`
   or `/`. Decorative readouts are `aria-hidden`; meaningful labels are real text.
3. **Scan line**: 1px cyan line with a 24px fading trail; used for hover reveals, image wipes and the
   3D garment scan. Moves top → bottom or left → right only.
4. **Indices**: every section and product has a code (`Ø1`, `N-01`). Indices are decorative; the
   accessible name comes from the real heading.

## 6. Components

### Buttons (`src/components/ui/button.tsx`)

| Variant | Look | Use |
| --- | --- | --- |
| `signal` (default) | Foreground fill, void text; hover: cyan wipe left→right; arrow nudges 4px | One primary action per view |
| `outline` | 1px `border-strong`, transparent; hover: `surface-raised` fill, border foreground | Secondary actions |
| `ghost` | Text only; hover: `surface-raised` | Toolbar / icon actions |
| `link` | Mono label, underline grows from left on hover | Inline navigation |

Sizes: `md` 48px tall (default, primary CTAs), `sm` 40px, `icon` 44×44 (minimum touch target).
Labels are mono uppercase `type-label`. Icons from Lucide at 16px, stroke 1.5.

### Navigation

Fixed 64px bar. Left: `NØVA` wordmark (link home). Centre (≥ lg): indexed links
`Ø1 Collection · Ø2 Shop · Ø3 Lookbook` in mono. Right: `Bag (n)` button. < lg: wordmark + bag +
`Menu` button opening a full-screen sheet with large display links. Transparent over the hero, solid
`background/90` with a bottom hairline after 80px of scroll; hides on scroll down, returns on scroll up.

### Product card ("specimen")

Media well 4:5 on `surface`, `FrameCorners`, top-left index (`N-01`), top-right `Concept render`
label. Below: name (display 500, title case — contrasts with uppercase display and labels), category (mono, muted), price (mono, tabular). Colour
swatches are 16px squares with a 1px outline; selected = cyan outline + offset. Hover (pointer only):
the alternate view wipes in behind a scan line; corners extend; `View product` label appears.
Touch: the alternate view is reachable by the swatches and the preview dialog — no hover-only info.

### Editorial components

- `SectionHeader`: index + kicker (mono) + display title + optional meta column.
- `Statement`: `type-editorial` paragraph, max 28ch, often offset 1–2 columns.
- `SpecList`: mono key/value rows separated by hairlines.

## 7. Interactive states

| State | Treatment |
| --- | --- |
| Hover | Only on `(hover: hover)` devices (Tailwind 4 default). 150–300ms, never layout-shifting |
| Focus-visible | 2px `accent` outline, 3px offset, always visible, never removed |
| Active | 1px translate-y, no colour flash |
| Selected | Cyan indicator (outline / underline / dot) + `aria-pressed` / `aria-checked` |
| Disabled | 40% opacity, `cursor-not-allowed`, reason given in text nearby |
| Loading | Mono label with animated ellipsis or percentage, never a generic spinner |

## 8. Forbidden

Rounded cards · drop shadows · glassmorphism · gradient backgrounds · neon glow on text ·
centered hero layouts · stock icon grids · emoji · more than one primary button per view ·
arbitrary hex values or px sizes in components · uncontrolled glitch effects.

## 9. Commerce components (milestone 2)

Commerce is first; every component below keeps the instrument language but optimises for scanning
and decision-making. Inventory and file locations: `docs/DESIGN_SYSTEM.md`.

| Component | Rules |
| --- | --- |
| **Price** | Mono, tabular. Compare-at follows in `muted-foreground` with line-through and an sr-only "was". Sale price never coloured red — the `Sale` badge carries the signal |
| **Badges** | `type-micro`, 1px outline, no fill: `New` = accent outline/text · `Sale −20%` = foreground fill, background text (the only filled badge) · `Sold out` = border-strong outline, muted text · `Low stock` = accent dot + text. Max two per card |
| **Product card** | Image well `panel` 4:5, placeholder or photo, hover → secondary image (pointer only). Wishlist heart top-end (44px target). Quick view / Quick add appear on hover/focus on desktop and as a persistent bar on touch. Name (title case), price row, colour dots (≤ 5 then "+N") |
| **Form controls** | Height 48px, `panel` background, 1px `border-strong`, focus = accent border + ring; label above in `type-label`; error text `destructive` below with `aria-describedby`. Checkboxes/radios square. No floating labels |
| **Filter rail** | Desktop: sticky start column, accordions per facet, applied filters as removable chips above the grid. Mobile: "Filters (n)" button → full-height sheet with sticky "Show N results" |
| **Variant picker** | Colour: labelled chips with swatch; size: 44px squares; unavailable = line-through + `aria-disabled`, still focusable to explain "Sold out" |
| **Gallery** | Main image + vertical thumbnails (desktop), swipe strip with counter (mobile); zoom = 2× pan on pointer, full-screen dialog on tap |
| **Cart drawer** | Inline-end sheet, 28rem; lines with 80px thumbnail; sticky totals; free-shipping progress hairline (accent fill) |
| **Placeholder art** | Tech-pack flats: 1px silver line drawing on `panel`, faint measurement grid, colour tint from variant hex at 18 % opacity, view label + `Placeholder — photography pending` stamp. Category-specific silhouettes, view-specific compositions (front/back/side/detail/lifestyle/editorial). Never mistaken for a photograph |
| **Steps (checkout)** | Numbered mono indices `01 Contact / 02 Shipping / 03 Delivery / 04 Review`, current step `foreground`, completed steps link back |

## 10. Persian (RTL) typography

All Latin faces lack Persian glyphs, so under `:lang(fa)` every type utility switches to Vazirmatn:
display 700, headings 600, body 400, labels 500 at 0.75rem. `letter-spacing: 0` and
`text-transform: none` always (tracking breaks Persian joining); line-height +0.1. Product codes,
SKUs, sizes and the wordmark stay Latin inside `dir="ltr"` isolates. Display sizes step down one
level in fa (Persian x-height is larger). Details: `docs/I18N.md` §3.
