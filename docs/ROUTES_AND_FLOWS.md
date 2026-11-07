# Routes & user flows

All storefront routes live under `src/app/[locale]/` (`locale ∈ {en, fa}`, default `en`). The
proxy (`src/proxy.ts`, next-intl) redirects `/` → `/{preferred}` using the `NEXT_LOCALE` cookie,
then `Accept-Language`. Slugs are shared across locales (English, kebab-case).

## 1. Sitemap

| Route | Rendering | Data | Notes |
| --- | --- | --- | --- |
| `/[locale]` | Static (cached) | home service | 10 sections, 3D hero |
| `/[locale]/shop` | Static shell + streamed results (`searchParams`) | catalog service | Filters/sort/search in URL |
| `/[locale]/shop/[category]` | idem, `generateStaticParams` for 6 categories | catalog | 404 on unknown category |
| `/[locale]/product/[slug]` | Static per product (`generateStaticParams`) | product + related | Client: variants, gallery, recently viewed |
| `/[locale]/collections` | Static | collections | |
| `/[locale]/collections/[slug]` | Static | collection + products | Editorial header + grid |
| `/[locale]/lookbook` | Static | campaign | Film strip (existing `LookbookTrack`) |
| `/[locale]/search` | Streamed (`searchParams.q`) | catalog search | Same grid as shop |
| `/[locale]/cart` | Static shell, client cart | Server Action quote | |
| `/[locale]/checkout` | Static shell, client flow | Server Action quote | Payment disabled |
| `/[locale]/checkout/success` | Client (`?order=`) | browser order store | |
| `/[locale]/wishlist` | Static shell, client | Server Action product lookup | |
| `/[locale]/account` | Client (session gate) | browser stores | Redirects to login when signed out |
| `/[locale]/account/login`, `/register` | Static + client forms | browser customer store | Simulated |
| `/[locale]/account/orders`, `/orders/[id]` | Client | browser order store | |
| `/[locale]/account/addresses` | Client | browser address store | |
| `/[locale]/about`, `/contact`, `/faq`, `/shipping`, `/returns`, `/size-guide` | Static | messages + size guides | |
| `not-found`, `error`, `loading` | per segment | — | Localised |
| `/studio/[shot]` (outside `[locale]`) | Dev only | studio shots | Own root layout; 404 in production |

Route groups: `[locale]/(store)` = header + footer chrome; `[locale]/(checkout)` = focused chrome
(wordmark + secure-flow header, minimal footer) for `/checkout*`.

## 2. User flows

### F1 Discover → buy
Home → hero CTA "Shop the collection" → `/shop` → filter (size M, colour Void) → card hover/quick
view → PDP → choose colour + size → Add to cart → drawer opens with the line → Checkout → contact →
address → shipping method → review → **Place order (no payment)** → `/checkout/success?order=NV-…`.

### F2 Search
`/` key or header search → overlay → type ≥ 2 chars → top 6 results + categories → Enter or "View
all" → `/search?q=…` (filters still available) → PDP.

### F3 Quick add
Card "Quick add" visible only when the product has exactly one available variant (e.g. one-size
accessory); otherwise the button reads "Choose options" and opens Quick View.

### F4 Wishlist → cart
Card/PDP heart → `/wishlist` → choose size where needed → "Move to cart" (removes from wishlist).

### F5 Account
Register (name, email, password) → session → `/account` → addresses (add/edit/default) → orders list
→ order detail. Logout clears the session only (orders and addresses stay on the device).
Guest checkout orders are attached to an account registered later with the same email.

### F6 Language
Header switch → same route in the other locale (`/en/product/x` ⇄ `/fa/product/x`), query preserved,
cookie stored, `dir` flips, scroll position reset to top.

### F7 Unavailable variant
PDP: sold-out sizes are disabled with "Sold out" text; if stock changes while in the cart, the cart
line shows "No longer available" / "Only N left — quantity adjusted" and checkout excludes it.

## 3. Navigation map

Header primary: Shop · Collections · Lookbook · About. Full-screen menu adds the six categories,
New arrivals (`/shop?sort=newest`), Best sellers (`/shop?sort=popularity`), Help (FAQ, Shipping,
Returns, Size guide, Contact). Footer mirrors Shop / Help / Brand columns.

## Catalogue URL parameters

Parsed by `features/catalog/lib/query.ts` (unknown values dropped, numbers clamped, defaults
omitted when serialising). Lists are comma-separated; any filter change resets `page`.

| Param | Example | Meaning |
| --- | --- | --- |
| `q` | `q=monolith` | Search (bilingual, prefix match; sort defaults to relevance) |
| `category` | `category=hoodies,pants` | OR within; pinned by the path on `/shop/[category]` |
| `size` | `size=M,L` | Products **available** in any of these sizes |
| `color` | `color=void,bone` | Products offered in any of these colours |
| `collection` | `collection=essentials` | Collection slugs; pinned on `/collections/[slug]` |
| `min` / `max` | `min=100&max=300` | Price in major units, inclusive (swapped if reversed) |
| `stock` | `stock=1` | Hide sold-out products (they are listed by default, marked sold out) |
| `sort` | `sort=price-asc` | `popularity` (default) · `newest` · `price-asc` · `price-desc` |
| `page` | `page=2` | 12 per page; clamped to the last page |

Facet counts are computed against every *other* active filter (standard faceted search).

