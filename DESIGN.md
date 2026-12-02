# NØVA Design System

The concept behind every rule here: **a quiet atelier with a shop floor.** Warm paper, ink, real
photographs and one classical typeface doing most of the work. It should read as a fashion store
first. The new ideas are in how the classic parts combine: the wordmark set behind the figure,
photographs you can shop by number. Inventory and token mapping: `docs/DESIGN_SYSTEM.md`.

Source of truth for values: `src/styles/tokens.css`. Change values there and here together.

## 1. Color

### Raw palette (never used directly in components)

| Token | Value | Role |
| --- | --- | --- |
| `--nv-ivory` | `#F6F2EA` | Page background |
| `--nv-ivory-2` | `#EFE9DD` | Alternate sections |
| `--nv-linen` | `#E8E1D3` | Image wells, form fields, panels |
| `--nv-paper` | `#FFFDF8` | Dialogs, sheets |
| `--nv-sand` | `#E0D8C8` | Hover fill |
| `--nv-backdrop` | `#D6CCBA` | Hero studio backdrop |
| `--nv-ink` | `#1E1A15` | Primary text, primary button |
| `--nv-ink-2` | `#665D50` | Secondary text |
| `--nv-ink-3` | `#8F8676` | Decorative text only |
| `--nv-brass` | `#7F5F31` | The one accent: focus, selected state, hover on links |
| `--nv-oxblood` | `#6E2A26` | Reserved secondary |
| `--nv-danger` | `#A3302A` | Errors |

### Semantic tokens (use these, exposed as Tailwind colours)

`background` / `background-alt` · `panel` · `surface` / `surface-raised` · `hero` · `foreground` ·
`muted-foreground` · `subtle-foreground` · `border` / `border-strong` · `accent` · `stage-accent` ·
`destructive`. `stage-accent` (brass mixed 55% with ivory, a lit brass) exists only for the dark
Turntable Stage band, where plain `accent` reaches ~3:1 on ink; nothing else uses it.

Colour comes from the photographs. The accent stays small: a focus ring, a selected outline, a link
on hover. It is never a section background.

## 2. Typography

| Family | Variable | Use |
| --- | --- | --- |
| Bodoni Moda | `--font-display` | Wordmark, display, section headings, editorial italics |
| Jost | `--font-sans` | Body, product names, labels, navigation, prices |
| Vazirmatn | `--font-persian` | All Persian body and label text |
| Noto Naskh Arabic | `--font-persian-display` | Persian headings and editorial lines |

Scale classes live in `src/styles/base.css`: `type-display-2xl`, `-xl`, `-lg`, `type-heading`,
`type-editorial` (serif italic), `type-body-lg`, `type-body`, `type-product`, `type-label`,
`type-micro`. Headings use sentence case. Only `type-label` and `type-micro` are uppercase and
tracked. Copy lines stay within `max-w-copy`.

## 3. Space, grid, breakpoints

Layout tokens: `--nv-margin`, `--nv-gutter`, `--nv-section`, `--nv-header-h` (announcement line +
navigation). `.nv-grid` is 4 / 8 / 12 columns. Breakpoints: `xs` 380 · `sm` 640 · `md` 768 ·
`lg` 1024 · `xl` 1280 · `2xl` 1536 · `3xl` 1920.

## 4. Surfaces

Square corners (tailored, not moulded). No drop shadows and no glass. Depth comes from a change of
paper tone and 1px hairlines.

## 5. Signature ideas

1. **The figure stands inside the word.** NØ and VA are set edge to edge on either side of a
   cut-out photograph, like a magazine cover you can walk into.
2. **Shop the look.** A photograph with numbered pins, always mirrored by a plain list of the same
   links, so nobody has to aim at a picture.
3. **Hover to the next photograph.** Cards cross-fade to the product's second image.

## 6. Components

**Buttons** (`src/components/ui/button.tsx`): `signal` (ink fill, default, one per view), `outline`,
`ghost`, `link`. Sizes `md` 48px, `sm` 40px, `icon` 44px. Labels use `type-label`.

**Header:** ink announcement line (shipping and the prototype disclosure), then wordmark at the
inline start with navigation and tools at the inline end. Transparent over the hero, solid after
scrolling, hides on scroll down and returns on scroll up.

**Hero:** full-viewport studio gradient, figure in the centre, wordmark halves either side, kicker
top centre, serif tagline under the word, Scroll cue bottom start, primary action bottom centre,
index and featured product bottom end. On phones the backdrop colour rises behind the copy.
With WebGL2, a lazy layer takes over the wordmark and figure (`MOTION.md`). The static markup is
complete without it.

**Category carousel** (directly under the hero): arched photographs in a straight 3D row, Cover Flow
style. The front card faces you; its neighbours swing round to about 58° and sit behind it, fading
towards the page colour; only the few nearest cards show, so the row works for six categories or
sixty. A light streak sweeps each card as it passes the front, cards breathe a few pixels out of
phase, a soft floor shadow sits underneath, and the row tilts toward the pointer and leans with the
scroll position. Drag and trackpad swipes carry inertia; a click on a side card brings it forward before
it navigates. On first sight the cards fan out from the middle. Nothing moves on its own, so there
is nothing to pause. The cards are decorative: the real controls are the name links and prev /
next buttons. The section opens with a gradient that continues the hero's backdrop. RTL mirrors
the row so "next" always arrives from the inline end.

**The Edit** (homepage, replaces the New arrivals rail): one printed page. A centred masthead
(kicker, title, a line about these pieces, a computed date range), one large 3:4 worn photograph on
the central axis, and four product cards on the rails either side like captions around a plate: the
piece it shows, two to style with, one to complete the look. Symmetrical, flat, no overlap, a
hairline above. The pieces and the line are editor's-choice data (`editRecord`), filtered by rules
in `features/products/lib/edit.ts` (photographed, in stock, a stand-in from the same collection,
never more than four). Cards are the unchanged `ProductCard`; the photograph is not a link and has
no pins; only the lead piece is claimed as worn. Tablet and phone stack: masthead, photograph,
cards 2 × 2, one outline button. With fewer than two pieces the section falls back to the plain
new-arrivals rail. RTL mirrors the rails. Arrival and tilt: `MOTION.md`.

**The Turntable Stage** (homepage, replaces the Best sellers rail): the one dark moment in the
ivory page, a full-bleed ink band (`bg-foreground text-background`, hard top and bottom edges; the
owner chose it over an ivory section). One matted print of a real photograph stands on a round
plinth seen in perspective, with a faint mirrored reflection of the same photograph. Honest idea:
the product's own photographs are the faces of a real 3D object (1 photo = a print, 2 = a slab,
3 = a triangular prism); turning it shows the next real photograph, and each colour is a face you
can turn to. Around it: the header (kicker, title, line, a permanent "Sample ranking" note and the
"See all" link) in columns 1-3, a huge Bodoni ghost word of the category behind the print, an
ivory label card (category, name, price, swatches, one quick-add action, wishlist, "Open product")
in columns 9-12 overlapping the stage by one column, and a flat strip of the products plus a
"See all" tile below. The order is the mock popularity score, an invented order, never sales: no
numbers, ranks, "#1" or urgency anywhere. Ivory matte and card, brass hairlines, square corners,
no shadows. The server markup is the complete no-JS state; the strip, turn buttons, swatches,
quick add and wishlist come alive after hydration. Tablet: label card below the stage; phone: one
column, a snap strip. Fewer than two qualifying best sellers falls back to the plain rail. RTL
mirrors layout and every rotation. Motion: `MOTION.md`.

**The Rail** (product page, replaces "You may also like" when at least three pieces qualify): a
rack you flip through. Garments hang close together on a matte ink bar and overlap, each leaning
about 38° on its hook; the piece under your hand parts the rack and turns to face you, and its
neighbours swing as they are pushed aside. Each piece is a real photograph cut out of its backdrop,
never an illustration. Where the photograph kept its own wooden hanger (the linen pieces) that
hanger stays, and a drawn hook runs from the bar into it; the others hang from the same drawn hook
into the collar. The best match hangs in the middle, facing you; the rest alternate outwards. A
different category ranks first, then a shared collection, then the sample popularity score; sold-out
pieces and the product itself stay off; the row caps at eight, and fewer than three keeps the plain
related cards. Under the rack, a hairline row names the piece in front (counter, code, name, price),
with previous / next and "Look closer". "Look closer" opens a dialog: the piece hangs from a short rod
and swings to rest, a square hang tag shows its code and price, with material and fit chips, open the
product, quick view and wishlist; it says the piece was photographed from the front only, and can be
turned a little by dragging (about 40° with a rubber band). Heading, an honest sample-photography
note and an outline "Browse the shop" sit above. On a phone the rack slides edge to edge and a swipe
flips it. The server markup is a grid of the cut-outs with name and price links; the rack replaces
that view after measurement. RTL mirrors the rack, so the first piece hangs at the inline start.
Motion: `MOTION.md`.

**Product card:** 4:5 photograph on `panel`; badges top-start; wishlist top-end; quick view and
quick add appear on hover or focus at the bottom end (touch shows quick add only). Below: name,
price, and swatches when there is more than one colour.

**Footer:** shop and site links, the prototype disclosure, a large serif wordmark.

## 7. Interactive states

Hover only on `(hover: hover)` devices, 150–300ms, never layout-shifting. Focus-visible: 2px accent
outline, 3px offset. Selected: accent outline plus `aria-pressed` / `aria-checked`. Disabled: 40%
opacity with the reason in text nearby.

## 8. Forbidden

Illustrated or 3D stand-ins for products · images with another brand's visible logo · drop shadows ·
glassmorphism · emoji · more than one primary button per view · raw hex or arbitrary px in
components (catalogue swatch data excepted).

## 9. Commerce components

| Component | Rules |
| --- | --- |
| **Price** | Tabular digits. Compare-at follows in muted text with line-through and an sr-only "was". The sale price is never red; the `Sale` badge signals it |
| **Badges** | `type-micro`, 1px outline. `Sale` is the only filled badge. Max two per card |
| **Form controls** | 48px, `panel` background, 1px `border-strong`, accent focus; label above; error below with `aria-describedby` |
| **Filter rail** | Desktop: sticky start column with accordions and removable chips. Mobile: full-height sheet with sticky "Show N results" |
| **Variant picker** | Colour chips with swatch; 44px size squares; unavailable = line-through + `aria-disabled`, still focusable to explain why |
| **Gallery** | Vertical thumbnails + main image (desktop), swipe strip with counter (mobile); 2× pointer zoom; full-screen dialog; sample-photography note below |
| **Cart drawer** | Inline-end sheet with 80px thumbnails, sticky totals, free-shipping progress |
| **Steps (checkout)** | `01 Contact / 02 Shipping / 03 Delivery / 04 Review`; completed steps link back |

## 10. Persian (RTL) typography

Under `:lang(fa)` every type utility drops tracking and uppercase (they break Persian joining).
Headings and `type-editorial` use Noto Naskh Arabic, not italic; everything else uses Vazirmatn with
looser line height. Codes, SKUs, sizes and the wordmark stay Latin inside `dir="ltr"` isolates.
Details: `docs/I18N.md` §3.
