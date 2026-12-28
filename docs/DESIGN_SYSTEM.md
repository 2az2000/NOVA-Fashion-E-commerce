# Design system inventory

> Updated 2026-11-08 (D-028): `DESIGN.md` is authoritative. Entries for FrameCorners, ConceptImage, the intro, the 3D stage and GSAP reveals no longer exist.

Rules: `../DESIGN.md`. This file answers "does it already exist, and where?". Status: ✅ exists ·
🟡 refine planned · ⬜ planned (milestone 2). Update this table in the same change that adds or
changes a component.

## Tokens → code

| Token group | CSS (`src/styles/tokens.css`) | Tailwind usage |
| --- | --- | --- |
| Colours | `--nv-*` raw, `@theme --color-*` semantic | `bg-background`, `bg-panel`, `bg-surface`, `text-muted-foreground`, `border-border-strong`, `text-accent` |
| Type | `@utility type-*` in `base.css` | `type-display-xl`, `type-heading`, `type-label`, `type-product`, `type-hero` |
| Layout | `--nv-margin`, `--nv-gutter`, `--nv-section` | `nv-grid`, `px-page`, `py-section` |
| Motion (CSS) | `--ease-out-expo`, `--ease-out-soft` | `ease-out-soft`, `duration-300` |
| Motion (GSAP) | `src/config/motion.ts` | `motion.duration.*`, `motion.ease.*` |

## Components

| Component | Path | Status | Notes |
| --- | --- | --- | --- |
| Button (+ `ButtonArrow`) | `components/ui/button.tsx` | ✅ | signal / outline / ghost / link; md / sm / icon / inline |
| Dialog | `components/ui/dialog.tsx` | ✅ | Quick view, size guide, gallery zoom |
| Sheet | `components/ui/sheet.tsx` | ✅ | Cart drawer, filter sheet, full-screen menu |
| Field / Input / Textarea / Select / Checkbox / RadioCard | `components/ui/form.tsx` | ✅ | `Field` wires label, hint, error ids (`aria-describedby`, `aria-invalid`); native select |
| Accordion | `components/ui/accordion.tsx` | ✅ | Filters, PDP details, FAQ (Radix); reduced-motion safe |
| Price | `components/shared/price.tsx` | ✅ | Compare-at struck through + sr-only Was/Now; locale digits |
| Badge | `components/shared/badge.tsx` | ✅ | tones `new` / `sale` / `soldOut` / `lowStock` / `neutral` |
| TechLabel | `components/shared/tech-label.tsx` | ✅ | |
| FrameCorners | `components/shared/frame-corners.tsx` | ✅ | |
| SectionHeader | `components/shared/section-header.tsx` | ✅ | |
| Reveal | `components/shared/reveal.tsx` | 🟡 | opacity-only (D1) |
| AnchorLink | `components/shared/anchor-link.tsx` | ✅ | in-page only (footer back-to-top); navigation uses `Link` |
| PageHeader | `components/shared/page-header.tsx` | ✅ | inner-page h1, clears the fixed header |
| LocaleSwitch | `features/navigation/components/locale-switch.tsx` | ✅ | real link + query preservation |
| MediaImage (+ ConceptImage) | `components/shared/media-image.tsx` | ✅ | `placeholder:` URLs → PlaceholderArt; files → next/image with localised "Concept render" label |
| Wordmark, ErrorBoundary, InlineScript, SkipLink | `components/shared`, `components/layout` | ✅ | |
| SiteHeader / MobileMenu | `components/layout`, `features/navigation` | 🟡 | routes, search, wishlist, account, locale switch, full-screen menu |
| SiteFooter / FooterWordmark | `components/layout` | 🟡 | real link columns, localised |
| ProductCard | `features/products/components/product-card.tsx` | ✅ | badges, wishlist, quick view, quick add; actions below the image so the placeholder stamp stays visible |
| ProductRail | `features/products/components/product-rail.tsx` | ✅ | homepage rails |
| VariantPicker | `features/products/components/variant-picker.tsx` | ✅ | native radios; sold-out stays focusable |
| WishlistButton | `features/wishlist/components/wishlist-button.tsx` | ✅ | 44px, `aria-pressed` |
| Quick view | `features/products/components/product-preview-dialog.tsx` | ✅ | variant model, focus return (D2) |
| ProductDossier / FallingPhoto / ZoomDialog / SizeGuideDialog / RecentlyViewed | `features/products/components/*` | ✅ | PDP; the Falling Photograph staircase (D-052) replaced the Turntable Dossier (D-034) |
| ReviewNotes | `features/products/components/review-notes.tsx` | ✅ | PDP reviews as a fan of folded notes (D-056); averages and photographs in `lib/notes.ts`, styles in `notes.css` |
| CatalogView / FilterPanel / FilterSheet / SortSelect | `features/catalog/components/*` | ✅ | facets are real links; results stream |
| Category explorer | `features/catalog/components/category-explorer.tsx` | ✅ | home |
| BrandStory / NewsletterSection | `features/content`, `features/newsletter` | ✅ | home |
| Cart drawer / QuantityStepper | `features/cart/components/*` | ✅ | live server quote, stock clamp, free-shipping progress |
| Cart page | `features/cart/components/*` | ⬜ | Phase 6 |
| Checkout steps / order summary | `features/checkout/components/*` | ⬜ | |
| Hero (stage, copy, poster) | `features/hero/components/*` | ✅ | localised; garment mirrors in RTL (`computeStageLayout({ mirrored })`) |
| CollectionShowcase, LookbookTrack | `features/collections`, `features/campaigns` | ✅ | catalogue data; lookbook RTL (D4) |
