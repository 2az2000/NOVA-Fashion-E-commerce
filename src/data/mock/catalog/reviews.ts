import type { CouponDtoInput, ReviewDtoInput } from "@/data/schemas/catalog-dto";

/**
 * SAMPLE reviews (prototype data, not real customers). `is_sample: true` is enforced by the
 * schema and the UI labels them "Sample reviews" (CLAUDE.md rule 8 — never fake claims).
 */
export const reviewRecords: ReviewDtoInput[] = [
  {
    id: "rev_n01_1",
    product_id: "prd_n01",
    rating: 5,
    title: { en: "Holds its shape", fa: "فرمش را نگه می‌دارد" },
    body: {
      en: "The hood stands on its own and the shell shrugs off rain. Sized down one for a less dramatic fit.",
      fa: "کلاه خودش می‌ایستد و پوسته باران را پس می‌زند. برای فرم کم‌اغراق‌تر یک سایز کوچک‌تر گرفتم.",
    },
    author: "Sample reviewer A.",
    created_at: "2026-10-02T10:00:00.000Z",
    is_sample: true,
  },
  {
    id: "rev_n01_2",
    product_id: "prd_n01",
    rating: 4,
    title: { en: "Long, in a good way", fa: "بلند، به معنای خوبش" },
    body: {
      en: "Longer than expected on a shorter frame, but the volume is the point.",
      fa: "روی قد کوتاه‌تر از انتظار بلندتر است، اما حجم دقیقاً هدف است.",
    },
    author: "Sample reviewer B.",
    created_at: "2026-10-11T10:00:00.000Z",
    is_sample: true,
  },
  {
    id: "rev_n02_1",
    product_id: "prd_n02",
    rating: 5,
    title: { en: "Heaviest hoodie I own", fa: "سنگین‌ترین هودی‌ام" },
    body: {
      en: "Dense and warm, drapes like a coat. Wash cold and it keeps the colour.",
      fa: "متراکم و گرم، مثل پالتو می‌افتد. با آب سرد بشویید تا رنگش بماند.",
    },
    author: "Sample reviewer C.",
    created_at: "2026-09-28T10:00:00.000Z",
    is_sample: true,
  },
  {
    id: "rev_n05_1",
    product_id: "prd_n05",
    rating: 5,
    title: { en: "The right boxy", fa: "باکسیِ درست" },
    body: {
      en: "Short and wide without looking cropped. Bought it in all three colours.",
      fa: "کوتاه و پهن، بی‌آنکه کوتاه‌شده به نظر برسد. هر سه رنگش را خریدم.",
    },
    author: "Sample reviewer D.",
    created_at: "2026-08-14T10:00:00.000Z",
    is_sample: true,
  },
  {
    id: "rev_n13_1",
    product_id: "prd_n13",
    rating: 4,
    title: { en: "Pairs with the Phase hoodie", fa: "جفتِ هودی Phase" },
    body: {
      en: "Same fleece as the hoodie, deep pockets. Runs slightly long.",
      fa: "همان کرک هودی، جیب‌های عمیق. کمی بلندتر از معمول است.",
    },
    author: "Sample reviewer E.",
    created_at: "2026-09-03T10:00:00.000Z",
    is_sample: true,
  },
];

/** Mock coupons (docs/DATA_MODEL.md §3). EXPIRED5 exists to exercise the inactive path. */
export const couponRecords: CouponDtoInput[] = [
  { code: "NOVA10", kind: "percent", value: 10, active: true },
  {
    code: "SIGNAL25",
    kind: "fixed",
    value: 2500,
    min_subtotal: { amount_minor: 25000, currency: "USD" },
    active: true,
  },
  { code: "EXPIRED5", kind: "percent", value: 5, active: false },
];
