# Design system inventory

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
| AnchorLink | `components/shared/anchor-link.tsx` | 🟡 | home-only anchors until Phase 3 routes (D5) |
| LocaleSwitch | `features/navigation/components/locale-switch.tsx` | ✅ | real link + query preservation |
| MediaImage (+ ConceptImage) | `components/shared/media-image.tsx` | ✅ | `placeholder:` URLs → PlaceholderArt; files → next/image with localised "Concept render" label |
| PlaceholderArt | `components/shared/placeholder-art/*` | ✅ | 9 shapes × 6 views, title-block stamp, tint per variant; review sheet `/studio/placeholders` (dev). Moved from `features/products` so shared UI never imports a feature |
| Wordmark, ErrorBoundary, InlineScript, SkipLink | `components/shared`, `components/layout` | ✅ | |
| SiteHeader / MobileMenu | `components/layout`, `features/navigation` | 🟡 | routes, search, wishlist, account, locale switch, full-screen menu |
| SiteFooter / FooterWordmark | `components/layout` | 🟡 | real link columns, localised |
| ProductCard | `features/products/components/product-card.tsx` | 🟡 | badges, wishlist, quick add |
| Quick view | `features/products/components/product-preview-dialog.tsx` | 🟡 | variant model, focus return (D2) |
| ProductGallery / VariantPicker / SizeGuide | `features/products/components/*` | ⬜ | PDP |
| Filter rail / sort / active chips | `features/catalog/components/*` | ⬜ | |
| Category explorer | `features/catalog/components/category-explorer.tsx` | ⬜ | home |
| Cart drawer / cart page | `features/cart/components/*` | 🟡 | from `Bag` |
| Checkout steps / order summary | `features/checkout/components/*` | ⬜ | |
| Hero (stage, copy, poster) | `features/hero/components/*` | ✅ | localisation + RTL composition planned |
| CollectionShowcase, LookbookTrack | `features/collections`, `features/campaigns` | ✅ | RTL maths for lookbook (D4) |
