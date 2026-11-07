# Product requirements

Direction since 2026-11-07: **Hybrid Immersive Commerce — commerce first, immersive experience
second.** (Milestone 1, the cinematic homepage prototype, is preserved and extended; see
`EXISTING_PROJECT_AUDIT.md`.)

Priority order: working purchase path → product presentation → accessibility → bilingual (en/fa)
correctness → visual art direction → motion → 3D → performance → maintainability. Accessibility and a
working purchase path are never traded for visuals. Routes, flows and data shapes are specified in
`ROUTES_AND_FLOWS.md` and `DATA_MODEL.md`.

## 1. Product definition

| Item | Decision |
| --- | --- |
| Brand / business | NØVA — premium unisex fashion |
| Categories | Hoodies · T-Shirts · Pants · Jackets · Accessories · Shoes |
| Type | Frontend-first e-commerce prototype (demo market) |
| Languages | English (default, LTR) · Persian (full RTL) |
| Backend | Mock repositories behind interfaces; Server Actions for pricing/stock checks |
| Auth / orders | Simulated, stored on the device. Payment disabled — never claim a charge happened |
| Imagery | No real product photography exists → clearly labelled placeholders (`source: "placeholder"`); 3D concept renders only as editorial imagery |

## 2. Functional requirements

### FR-1 Global shell
- FR-1.1 Header: wordmark, primary nav (Shop, Collections, Lookbook, About), search, wishlist (count),
  account, cart (count) opening the cart drawer, language switch (en ⇄ fa, preserves path).
- FR-1.2 Full-screen navigation (all breakpoints < lg, optional on desktop) with categories and
  editorial links; search overlay (`/` shortcut, instant results, "view all" → `/search?q=`).
- FR-1.3 Footer: newsletter, shop/help/brand link columns, socials ("soon"), legal line, wordmark.
- FR-1.4 Skip link, error boundaries, loading and empty states on every route.

### FR-2 Homepage (evolves the existing one — hero preserved)
1. Header · 2. **Cinematic hero** (existing 3D scene, intro storyboard, skip, reduced-motion and
   no-WebGL fallbacks; CTAs → `/shop` and the hero product's PDP) · 3. New Arrivals rail ·
4. Featured Collection (existing editorial spread → `/collections/[slug]`) · 5. Best Sellers ·
6. Interactive Category Explorer (6 categories) · 7. Lookbook strip (existing) · 8. Brand Story ·
9. Newsletter · 10. Footer. Every CTA has a real destination.

### FR-3 Catalog (`/shop`, `/shop/[category]`, `/collections/[slug]`, `/search`)
- Filters: category, price range, size, colour, collection, availability. Sort: newest, price ↑,
  price ↓, popularity. Search: name, description, category, tags, collection.
- Filters, sort and search combine and live in URL query params (shareable, back-button safe).
- Product card: primary image, hover secondary image, name, price, compare-at, New / Sale / Sold out
  badges, colour dots, wishlist toggle, Quick View, Quick Add (only when the variant is unambiguous).
- Empty state with "clear filters"; result count announced politely.

### FR-4 Product detail (`/product/[slug]`)
- Gallery: front, back, side, detail, lifestyle, editorial; thumbnails, zoom, colour-specific images,
  swipe on mobile, keyboard-operable.
- Info: name, subtitle, description, price/compare-at, SKU (of selected variant), materials, fit,
  care, colours, sizes, stock status ("Only 2 left", "Sold out").
- Variant selection: colour + size (size omitted for one-size accessories). Unavailable variants are
  visibly disabled and **cannot be added**. Add to cart validates against current stock.
- Size guide dialog, shipping & returns accordion, reviews summary, related products, recently viewed.

### FR-5 Cart & wishlist (`/cart`, drawer, `/wishlist`)
- Add/remove, update quantity (capped by stock), duplicate variants merge, unavailable lines
  flagged and excluded from checkout, coupon codes, subtotal/discount/shipping/total.
- Wishlist add/remove, persists, "move to cart" when a valid variant is chosen.

### FR-6 Checkout (`/checkout`, `/checkout/success`)
- Steps: contact → shipping address → shipping method → review. Zod validation with localised
  messages. Payment step present but **disabled** ("No payment is taken in this prototype").
- Places a simulated order: mock ID, customer + address snapshot, item snapshots (SKU, name, colour,
  size, unit price, quantity, image), totals, timestamp, `payment: "not_charged"`.

### FR-7 Account (`/account/**`)
- Simulated register / login / logout, profile, address book (CRUD, default), order history and
  order detail. Guests can check out; their orders appear after registering with the same email.

### FR-8 Brand & information
`/about`, `/contact` (form, honest "not sent"), `/faq` (accordion), `/shipping`, `/returns`,
`/size-guide` (all categories), `/lookbook`, `/collections`.

### FR-9 System
Custom 404 (localised), route error boundaries with retry, `loading.tsx` skeletons, empty states,
offline notice when `navigator.onLine` is false.

## 3. Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-1 | Works without WebGL; content and navigation readable without JS |
| NFR-2 | WCAG 2.2 AA: contrast, focus visible + returned, keyboard, dialogs, targets ≥ 24px (44px primary) |
| NFR-3 | `prefers-reduced-motion` and `Save-Data` honoured |
| NFR-4 | Budgets in `PERFORMANCE_GUIDELINES.md`; 3D never in the critical path |
| NFR-5 | Layout integrity 320–2560px in **both** directions |
| NFR-6 | Complete en/fa translation coverage (UI, errors, products, emails-as-text); RTL composition reviewed, not just mirrored |
| NFR-7 | UI consumes domain types only; mock → API swap touches only `src/data` + services |
| NFR-8 | SEO: per-route metadata, canonical + `hreflang`, sitemap, robots, Product JSON-LD |

## 4. Acceptance criteria (this transformation)

1. Homepage works; existing hero intact with 3D fallback. 2. Every sitemap route resolves in en and
fa. 3. Language switch keeps the current page; RTL/LTR correct. 4. Listing, search, filters, sort
work together via URL. 5. PDP variant selection; unavailable variants cannot be added. 6. Cart and
wishlist persist after refresh. 7. Checkout validation; mock orders created with snapshots; order
history shows them. 8. Mobile layout verified. 9. `npm run verify` and the Playwright suite pass.
