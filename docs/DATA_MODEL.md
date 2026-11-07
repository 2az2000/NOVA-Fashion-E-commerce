# Data model

Domain types: `src/types/catalog.ts`, `src/types/media.ts`. DTO schemas (Zod):
`src/data/schemas/catalog-dto.ts`. Mock records: `src/data/mock/catalog/*` (built by `builder.ts`:
colour × size variants, SKUs `N01-VOI-M`, image sets). Repository: `CatalogRepository`
(`mock-catalog-repository.ts`, validated once with cross-record integrity checks). Rules:
`src/features/catalog/lib/{availability,badges,gallery,query,search,filter}.ts`. Service:
`src/services/catalog.ts`. Repositories: `src/data/repositories/*`. Services (business rules):
`src/services/*` (server) and `src/features/*/lib` (pure client rules). Decision: D-019.

## 1. Conventions

- **Money is integer minor units** (`{ amountMinor, currency }`) — refines the brief's
  `price: number` to avoid float errors (existing pattern, kept).
- **Localisation happens in repositories.** DTOs carry `{ en, fa }` strings; repositories take a
  `locale` and return resolved strings, so UI never handles both languages. Product **names are
  brand proper nouns** and stay Latin in both locales; subtitles, descriptions, materials, fit, care,
  colour names, categories and SEO are translated.
- Dates are ISO strings. IDs are strings with prefixes (`prd_`, `var_`, `col_`, `ord_`, `cus_`).

## 2. Catalog

```ts
type ProductCategory = "hoodies" | "tshirts" | "pants" | "jackets" | "accessories" | "shoes";
type ProductStatus = "draft" | "active" | "archived";

interface Product {
  id; slug; name; subtitle?; description;
  category: ProductCategory; collectionIds: string[]; status: ProductStatus;
  featured; isNew; isBestSeller; popularity: number;          // popularity drives "Popularity" sort
  price: Money; compareAtPrice?: Money;
  materials: string[]; fit?: string; careInstructions?: string[];
  colors: ProductColor[];                                       // ordered, derived from variants
  sizes: string[];                                              // ordered; [] = one size
  images: ProductImage[]; variants: ProductVariant[];
  sizeGuideId?: string; tags: string[]; seo: ProductSEO;
  placeholder: PlaceholderShape;                                // art for placeholder imagery
  createdAt; updatedAt;
}
interface ProductVariant { id; sku; colorId: string; size: string | null; price?: Money; stock: number }
interface ProductColor { id; name; hex }
type ProductImageType = "front" | "back" | "side" | "detail" | "lifestyle" | "editorial";
interface ProductImage {
  id; url; alt; type: ProductImageType;
  source: "placeholder" | "owned" | "licensed"; license?; attribution?;
  colorId?; sortOrder: number; isPrimary: boolean;
}
interface ProductSEO { title; description; keywords: string[]; ogImage? }
```

Rules (enforced in `src/features/catalog/lib/availability.ts`, unit tested):
- Stock and SKU live on the variant. A variant is a colour × size combination (`size: null` for
  one-size accessories).
- `isVariantAvailable = product.status === "active" && variant.stock > 0`.
- Product availability: `sold_out` (no available variant) · `low_stock` (total ≤ 5) · `in_stock`.
- Effective variant price = `variant.price ?? product.price`.
- Images may target a colour (`colorId`); gallery = images for the selected colour, then
  colour-agnostic images, by `sortOrder`.
- **Placeholder images** use `url = "placeholder:{shape}/{type}"` and `source: "placeholder"`;
  `MediaImage` renders them with the in-code tech-flat art system. Real photography only changes
  `url`/`source` (D-018). Shapes: `hoodie · tshirt · jacket · pants · cap · beanie · bag · sneaker ·
  boot` (`src/types/media.ts`); helpers `placeholderUrl` / `parsePlaceholderUrl` (`src/lib/media.ts`).

`Collection { id; slug; name; chapter; season; statement; description; heroImage; detailImage;
specs; productIds }` · `SizeGuide { id; category; unit: "cm"; columns: string[]; rows: { size;
values: string[] }[]; notes }` · `Review { id; productId; rating 1–5; title; body; author;
createdAt }` · `Coupon { code; kind: "percent" | "fixed"; value; minSubtotal?; active }`.

## 3. Shopping (client-persisted through `src/lib/browser-store.ts`)

```ts
interface CartItem { variantId; productId; quantity; addedAt }
interface Cart { items: CartItem[]; couponCode?: string }
interface WishlistItem { productId; colorId?; addedAt }
interface Customer { id; email; firstName; lastName; phone?; passwordHash; createdAt } // simulated
interface Address { id; customerId; label; fullName; line1; line2?; city; region?; postalCode;
                    country; phone; isDefault }
interface Order {
  id: string;                       // NV-YYMMDD-XXXX
  customerId?: string; email: string; locale;
  status: "placed"; payment: "not_charged";
  items: OrderItem[]; shippingAddress: AddressSnapshot; shippingMethod: ShippingMethodSnapshot;
  subtotal: Money; discount: Money; shipping: Money; total: Money; couponCode?;
  createdAt: string;
}
interface OrderItem {               // purchase-time snapshot — never re-read from the catalog
  productId; variantId; sku; name; colorName; size: string | null;
  unitPrice: Money; quantity; image?: { url; alt; source };
}
interface NewsletterSubscriber { email; locale; createdAt }
```

Pricing authority: the client cart holds only IDs and quantities. `quoteCart` (Server Action,
`src/features/cart/actions.ts`) re-reads products from the repository, clamps quantities to stock,
flags unavailable lines, applies the coupon and returns priced lines + totals. Checkout places the
order from a fresh quote, so snapshots always reflect repository prices at purchase time.

Shipping methods: `standard` ($15, free over $300, 3–5 days) · `express` ($35, 1–2 days).
Coupons (mock): `NOVA10` (10 %, any), `SIGNAL25` ($25 off over $250).

## 4. Mock dataset

30 products (5 per category), 3 collections (Chapter 01 *Null Space*, *Signal* lookbook capsule,
*Essentials*), 6 size guides, 2–3 reviews for best sellers. Stock is deliberately mixed (sold-out
sizes, one fully sold-out product, low stock) so availability rules are exercised. The four
original products (N-01…N-04) keep their codes, copy and concept renders (as `editorial` images).
