# NØVA Design System

The concept behind every rule here (D-045): **bold contemporary.** A neutral chalk-and-ink chassis, real
photographs that carry all the colour, one heavy grotesque for names and headings, soft generous corners
and three loud accents used sparingly. It should read as a fashion store first. The ideas that stay:
the wordmark set behind the figure, photographs you can shop by number. Inventory and token mapping: `docs/DESIGN_SYSTEM.md`.

Source of truth for values: `src/styles/tokens.css`. Change values there and here together.

## 1. Color

### Raw palette (never used directly in components)

| Token | Value | Role |
| --- | --- | --- |
| `--nv-ivory` | `#F4F1EA` | Page background (chalk) |
| `--nv-ivory-2` | `#ECE8DE` | Alternate sections |
| `--nv-linen` | `#E6E1D5` | Image wells, form fields, panels |
| `--nv-paper` | `#FFFDF9` | Dialogs, sheets |
| `--nv-sand` | `#DDD7C9` | Hover fill |
| `--nv-backdrop` | `#D6CCBA` | Hero studio backdrop |
| `--nv-ink` | `#14120E` | Primary text, primary button |
| `--nv-ink-2` | `#5D574C` | Secondary text |
| `--nv-ink-3` | `#8F8676` | Decorative text only |
| `--nv-accent` | `#C2330B` | Accent for text and selected marks (a flame dark enough for 4.5:1 on chalk) |
| `--nv-flame` | `#FF4A1C` | Sale, saved heart, focus ring (fills, never body text) |
| `--nv-lime` | `#D4FF3B` | New, hover fill of the primary button, success, accents on dark |
| `--nv-amber` | `#FFB81F` | Low stock |
| `--nv-danger` | `#A3302A` | Errors |

### Semantic tokens (use these, exposed as Tailwind colours)

`background` / `background-alt` · `panel` · `surface` / `surface-raised` · `hero` · `foreground` ·
`muted-foreground` · `subtle-foreground` · `border` / `border-strong` · `accent` · `stage-accent` ·
`destructive`. `stage-accent` (lime) exists only for the dark Turntable Stage band, where plain `accent` is too
dark on ink. `lime`, `flame` and `amber` are also Tailwind colours for badges and hovers.

Colour comes from the photographs, and from the tint each product card takes from the colour on show.
The accents stay small: stickers, a hover fill, a saved heart. They are never a section background.

## 2. Typography

| Family | Variable | Use |
| --- | --- | --- |
| Bricolage Grotesque | `--font-display` | Wordmark, display, headings, product names, prices, editorial lines (weights 600 to 800, tight tracking) |
| Instrument Sans | `--font-sans` | Body, labels, navigation |
| Vazirmatn | `--font-persian` | All Persian text, headings included (heavier weights, no tracking, no capitals) |

Scale classes live in `src/styles/base.css`: `type-display-2xl`, `-xl`, `-lg`, `type-heading`,
`type-editorial` (display face, medium weight), `type-body-lg`, `type-body`, `type-product`, `type-label`,
`type-micro`. Headings use sentence case. Only `type-label` and `type-micro` are uppercase and
tracked. Copy lines stay within `max-w-copy`.

## 3. Space, grid, breakpoints

Layout tokens: `--nv-margin`, `--nv-gutter`, `--nv-section`, `--nv-header-h` (announcement line +
navigation). `.nv-grid` is 4 / 8 / 12 columns. Breakpoints: `xs` 380 · `sm` 640 · `md` 768 ·
`lg` 1024 · `xl` 1280 · `2xl` 1536 · `3xl` 1920.

## 4. Surfaces

Soft and generous: radii 8, 12, 16, 22 and 30px (`rounded-sm` to `rounded-2xl`), pills and circles for
chips, badges and round controls, photographs inside rounded frames. The product card is the one
surface with real depth (tone-tinted shadow, 3D tilt, a glass size tray); elsewhere depth comes from a
change of paper tone and 1px hairlines.

## 5. Signature ideas

1. **The figure stands inside the word.** NØ and VA are set edge to edge on either side of a
   cut-out photograph, like a magazine cover you can walk into.
2. **Shop the look.** A framed photograph with numbered pins that answer (a lime pulse, a tinted
   product tile that rises and tilts, the photograph zooms toward the pin), always mirrored by a plain
   list of the same links that lights up in step, so nobody has to aim at a picture.
3. **Hover to the next photograph.** Cards cross-fade to the product's second image.

## 6. Components

**Buttons** (`src/components/ui/button.tsx`): `signal` (ink fill, default, one per view), `outline`,
`ghost`, `link`. Sizes `md` 48px, `sm` 40px, `icon` 44px. Labels use `type-label`.

**Header** (D-050): at the top an ink notice line (shipping and the prototype disclosure, a pulsing lime
dot) over a transparent bar: wordmark at the inline start (the Ø turns and goes flame on hover), the
primary nav centred, the tools at the inline end. Hover or an open panel fills a nav pill with ink; the
current page is a lime pill with `aria-current="page"` (New in on `/shop?sort=newest`, Shop on every other
shop URL). Shop and Collections open a quiet panel on hover or keyboard focus (never on touch): an "All"
tile with a lime count plus one tinted tile per category or collection with its real photograph, as links.
Tools: an outline Search pill (label from xl, round icon below), a segmented EN | FA control (the current
language filled, the other a link; the accessible name is unchanged) and the single ink Bag control with a
lime count coin that pops (and pings a ring) when something is added. After 40px the notice slides away and
a floating glass pill docks behind the bar; scrolling down hides the header, scrolling up (or keyboard
focus entering it) returns it; `--nv-header-h` never changes, so nothing shifts. Phones: a full-height menu
with numbered display-type rows (lime marker on the current one), category photograph chips, a search pill,
a large language control and the notice text. There is no wishlist or account link in the header because
the app has no such route.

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
new-arrivals rail. RTL mirrors the rails. Arrival and tilt: `MOTION.md`. Since D-046 the lg layout is
one fanned row (a compact masthead; two caption cards either side of a four-column plate, the outer
pieces lower than the inner ones) about 860px tall; tablet and phone are unchanged.

**The Turntable Stage** (homepage, replaces the Best sellers rail): the one dark moment in the
ivory page, a full-bleed ink band (`bg-foreground text-background`, hard top and bottom edges; the
owner chose it over an ivory section). One matted print of a real photograph stands on a round
plinth seen in perspective, with a faint mirrored reflection of the same photograph. Honest idea:
the product's own photographs are the faces of a real 3D object (1 photo = a print, 2 = a slab,
3 = a triangular prism); turning it shows the next real photograph, and each colour is a face you
can turn to. Around it: the header (kicker, title, line, a permanent "Sample ranking" note and the
"See all" link) in columns 1-3, a huge outlined ghost word of the category behind the print, an
ivory label card (category, name, price, swatches, one quick-add action, wishlist, "Open product")
in columns 9-12 overlapping the stage by one column, and a flat strip of the products plus a
"See all" tile below. The order is the mock popularity score, an invented order, never sales: no
numbers, ranks, "#1" or urgency anywhere. Chalk matte and card, lime accents, rounded corners. The server markup is the complete no-JS state; the strip, turn buttons, swatches,
quick add and wishlist come alive after hydration. Tablet: label card below the stage; phone: one
column, a snap strip. Fewer than two qualifying best sellers falls back to the plain rail. RTL
mirrors layout and every rotation. Motion: `MOTION.md`.

**Featured collection** (homepage, D-046): "the dealt hand". Statement, story, the collection's spec
pills and the CTA on the inline start; on the end one framed, slightly tilted photograph (3:4, paper mat,
a lime "N pieces" sticker) beside up to four real `ProductCard`s fanned like a hand of cards. Below `xl`
and on touch it is a snap-scrolling row. At most one viewport tall.

**Shop the look** (homepage, D-046): a framed photograph (max 34rem wide) with pins that are real focusable
links; the active pin (hover, focus, or its list row) turns lime, a tone-tinted product tile rises beside
it and tilts to the pointer, the photograph zooms toward the pin under a scrim, and the matching row of the
mirrored list lights up. Touch: the first tap opens the tile, the second follows the link.

**Lookbook, Brand story, Newsletter** (homepage tail, D-046): the lookbook is three overlapping, rotated,
white-framed photographs with lime number stickers and a "N looks" roundel; the active one straightens and
steps forward while a glass panel rises with the caption and the piece links (a snap row on touch and
below `lg`; `/lookbook` shows the same cards in an offset grid). The brand story is a big display
statement with numbered principle chips beside a taped, crooked print of the boutique photograph with an
overhanging "No logos" roundel. The newsletter is a lime tile (a deliberate exception to "accents are never
a section background" for this one band) with a large ink line whose last word sits in an ink pill, a pill
field with a round ink send button, and an ink "Prototype" roundel. Soft card-style shadows on these tiles
are allowed (the owner's brief overrides the old no-shadow note).

**Shop header and filter tool** (`/shop`, D-047): a display-face title with a tilted lime coin holding the
catalogue size (it counts up in CSS), then "category doors": one pill per category with a tinted real
product photograph and a live count, as real links to the `category` filter (several can be on; nothing is
hidden; a category left with no pieces is an inert dashed door). The sidebar is a sticky tool: status line,
a loud "Clear all", active filters as ink chips with one-tap removal, native `<details>` groups with count
badges (category and collection as ink rows with a lime tick, sizes as an even chip grid whose lime wash
rises with the number of pieces, colours as tinted pill swatches, price as a histogram over a two-handle
range with a live readout and a GET-form fallback, availability as a switch). The toolbar's result count is
large and ticks on change ("of N" and a share meter appear once filtered). On phones the filters open in a
bottom sheet with the same panel and a sticky "Show N products" bar, and the chips also sit in a row under
the toolbar. Category, collection and search pages share the sidebar and toolbar; only `/shop` has the
header and doors.

**The Rail** (product page, replaces "You may also like" when at least three pieces qualify): a
port of the reference "Product Rail Gallery" (`docs/prompt/ProductRailGalleryPrompt.md`) with real
photographs, in a rounded panel that takes the colour of the piece in front (D-049). Heading at the
start, note and "Browse the shop" at the end, then a metal bar with two brackets; each
piece hangs on its own chrome hook with a price tag on a thread and a soft cast shadow, resting
turned edge-on (−70°). The piece under the hand, focus, a tap or autoplay turns to face you while the
others slide apart and swing; an arch in its colour stands behind it, its price tag turns lime, and a
paper label slides under it with counter, price, name, "Choose size" and "Open product" (a hint while
the rail rests). Narrow screens get a swipe carousel with dots. A click (or a
second tap, or Enter) lifts the piece into a full-screen view: it flies off the bar onto a wire, with
counter, code, name, material and fit, price, Open product, Quick view and wishlist; closing flies it
back. Garments are cut-outs of the product's own photograph, never illustrations. Where the
photograph kept its wooden hanger it stays; the others get a drawn wooden hanger top behind the
collar. Back and side views are supported (`rail.back`, `rail.side`) but only ever real photographs:
none exist yet, so a resting piece is its front photo turned away and there is no Back button. A
different category ranks first, then a shared collection, then the sample popularity score; sold-out
pieces and the product itself stay off; the row caps at eight, and fewer than three keeps the plain
related cards. The server markup is a grid of the cut-outs with name and price links. RTL mirrors the
rail, so the first piece hangs at the inline start. Motion: `MOTION.md`.

**The Turntable Dossier** (product page, replaces the gallery, the details accordion and the old
`ProductView`): the product is read as a dossier of up to five chapters (Form, Cloth, Fit, Care,
Delivery; a chapter with nothing true to say is dropped) beside a plate of its own photographs. On a
wide, tall, motion-friendly screen the plate stays pinned and turns on a measured ring as you scroll:
a three-sided prism whose faces are the front photograph, a detail photograph and a back, side or
worn photograph. Where a product lacks a detail or back photograph, the face is an honest
enlargement of the front (cloth, drape), captioned as such. Editorial photographs are never faces.
A large ghost numeral, corner marks and a plate caption ("Plate 2 of 3", the sample-photography
note) frame it; the buy panel (colour, size, size guide, add to bag) stays beside it; a chapter index
with a progress hairline jumps between chapters. Elsewhere (narrow, short or reduced-motion) the
chapters flow normally, the plate is a drag or button turn ("Turn on", "Turn back") with a thumbnail
strip, and a sticky bottom bar keeps the price and "Choose size" or "Add" at hand on phones.
Zoom opens the full-screen photograph dialog. The product name is set in English even on Persian
pages (`lang="en"`); everything else mirrors in RTL, including the turn direction. The server
markup carries every chapter and the buy panel. Motion: `MOTION.md`.

**The Index** (withdrawn, D-038; `/shop` is the sidebar and grid again): the catalogue set as a typographic list instead of a wall of
cards. A slim masthead (kicker, "Shop" in the display face, a one-line brief) with the size of the catalogue as a
ghost numeral; a sticky bar of category links (filters inside the shop, current one underlined),
the count, Sort and one Filters button that opens the facets in a side drawer (only size, colour and
the sections in use start open). Below, one line per product: code, name at heading scale, category,
badges, colour dots, price, Quick view and wishlist, with a hairline that draws under the line in
focus. Beside the list a tall matted print (ivory mat, hairline, no shadow) turns on its vertical axis to the
photograph of the line pointed at or focused: the old print swings away, the new one in from the other
side, and a darker veil rides on prints that are away. "Plate n of 12" and the sample-photography
note sit under it. Pointer devices at 64rem and wider only; narrower screens and touch keep the plain
product grid with the same bar. The bar and the print take the header's place while it is hidden.
Names stay Latin on Persian pages; the print swings the mirrored way in RTL. The category pages,
collections and search keep the sidebar and grid (category pages the parallax header, D-036).
Motion: `MOTION.md`.

**Product card (D-044, "bold contemporary"):** a rounded tile tinted by the colour on show, with a 5:6
photograph inside it. It tilts toward the mouse in 3D (photograph, caption, controls and tray sit at
different depths) and the photograph moves against the tilt. Stickers overhang the photograph's start
corner: New (lime), a round "−N%" Sale (signal orange), Low stock (amber), Sold out (ink; the photograph
turns grey and the tile loses its tint). The wishlist heart (top-end) is a round frosted control that
fills with signal orange when saved; Quick view sits under it on hover. A "+" (bottom-end) leads to a
glass size tray: sizes toggle, sold-out sizes are struck and disabled, then one button reads "Select a
size", "Add to bag · M", "Added" (a one-size piece is preselected; touch opens the tray from the "+",
pointer devices on hover or focus). Below the photograph: the category in small caps, the name set big
(underline draws on hover), the price (a sale price in signal orange beside the struck original) and
round colour dots with the colour's name; choosing one retints the tile and swaps the photograph.
Faces: Bricolage Grotesque for names and prices, Instrument Sans for labels; Persian uses Vazirmatn
for both, without tracking or capitals. Names stay Latin.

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
| **Filter rail** | Desktop: sticky start column: status, "Clear all", removable ink chips, rounded `<details>` groups with badges, histogram price range. Mobile: bottom sheet with the same panel and a sticky "Show N products" bar (D-047) |
| **Variant picker** | Colour chips with swatch; 44px size squares; unavailable = line-through + `aria-disabled`, still focusable to explain why |
| **Plate (product page)** | Three-sided turntable of the product's photographs, thumbnail strip, full-screen zoom dialog, "Plate n of 3" caption with the sample-photography note; see The Turntable Dossier |
| **Cart drawer** | Inline-end sheet with 80px thumbnails, sticky totals, free-shipping progress |
| **Steps (checkout)** | `01 Contact / 02 Shipping / 03 Delivery / 04 Review`; completed steps link back |

## 10. Persian (RTL) typography

Under `:lang(fa)` every type utility drops tracking and uppercase (they break Persian joining).
Headings and `type-editorial` use Noto Naskh Arabic, not italic; everything else uses Vazirmatn with
looser line height. Codes, SKUs, sizes and the wordmark stay Latin inside `dir="ltr"` isolates.
Details: `docs/I18N.md` §3.
