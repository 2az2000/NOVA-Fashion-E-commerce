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
    title: { en: "Moves beautifully", fa: "زیبا حرکت می‌کند" },
    body: {
      en: "The skirt swings when you walk and the cotton feels substantial. Sized down one for a neater shoulder.",
      fa: "دامنش با هر قدم تاب می‌خورد و پنبه‌اش پرمایه است. برای سرشانه‌ی مرتب‌تر یک سایز کوچک‌تر گرفتم.",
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
      en: "Longer than expected on a shorter frame, but that is the point of it.",
      fa: "روی قد کوتاه بلندتر از انتظار است، اما اصل ماجرا همین است.",
    },
    author: "Sample reviewer B.",
    created_at: "2026-10-11T10:00:00.000Z",
    is_sample: true,
  },
  {
    id: "rev_n07_1",
    product_id: "prd_n07",
    rating: 5,
    title: { en: "Lovely washed colour", fa: "رنگ شسته‌ی دوست‌داشتنی" },
    body: {
      en: "Soft from the first wear. Wash cold and the colour keeps its depth.",
      fa: "از اولین بار نرم است. با آب سرد بشویید تا رنگش عمقش را حفظ کند.",
    },
    author: "Sample reviewer C.",
    created_at: "2026-09-28T10:00:00.000Z",
    is_sample: true,
  },
  {
    id: "rev_n11_1",
    product_id: "prd_n11",
    rating: 5,
    title: { en: "The right weight", fa: "وزن درست" },
    body: {
      en: "Not see-through, and the collar has stayed flat after a dozen washes.",
      fa: "بدن‌نما نیست و یقه‌اش بعد از ده‌ها بار شست‌وشو هنوز صاف مانده.",
    },
    author: "Sample reviewer D.",
    created_at: "2026-08-14T10:00:00.000Z",
    is_sample: true,
  },
  {
    id: "rev_n17_1",
    product_id: "prd_n17",
    rating: 4,
    title: { en: "Worth the break-in", fa: "ارزش جاافتادن را دارد" },
    body: {
      en: "Stiff at first, then perfect. Runs slightly long.",
      fa: "اول سفت است و بعد عالی. کمی بلندتر از معمول است.",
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
    code: "AUTUMN25",
    kind: "fixed",
    value: 2500,
    min_subtotal: { amount_minor: 25000, currency: "USD" },
    active: true,
  },
  { code: "EXPIRED5", kind: "percent", value: 5, active: false },
];
