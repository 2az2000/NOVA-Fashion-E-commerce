import type { LocalizedDto, ProductDtoInput } from "@/data/schemas/catalog-dto";
import type { RailGarment, RailHanger } from "@/types/catalog";
import type { ProductImageType } from "@/types/media";

/**
 * Builds API-shaped product records from compact definitions: expands colour × size variants with
 * SKUs and stock, and composes the image set from the sample photography (ASSETS.md §6). A product
 * only offers colours that were actually photographed.
 */

type L = LocalizedDto;

export const palette = {
  black: { name: { en: "Black", fa: "مشکی" }, hex: "#16140f", sku: "BLK" },
  white: { name: { en: "White", fa: "سفید" }, hex: "#f4f2ee", sku: "WHT" },
  ivory: { name: { en: "Ivory", fa: "عاجی" }, hex: "#e6dfd0", sku: "IVO" },
  cream: { name: { en: "Cream", fa: "کرم" }, hex: "#ddd5c4", sku: "CRM" },
  ecru: { name: { en: "Ecru", fa: "نخودی" }, hex: "#d9cfbc", sku: "ECR" },
  beige: { name: { en: "Beige", fa: "بژ" }, hex: "#c9b08e", sku: "BEI" },
  sand: { name: { en: "Sand", fa: "شنی" }, hex: "#cdb8a0", sku: "SND" },
  camel: { name: { en: "Camel", fa: "شتری" }, hex: "#a98c68", sku: "CAM" },
  cognac: { name: { en: "Cognac", fa: "کنیاکی" }, hex: "#8f4f28", sku: "COG" },
  grey: { name: { en: "Grey Marl", fa: "طوسی ملانژ" }, hex: "#a4a7ab", sku: "GRY" },
  stone: { name: { en: "Stone", fa: "سنگی" }, hex: "#8d8f8a", sku: "STN" },
  sage: { name: { en: "Sage", fa: "مریم‌گلی" }, hex: "#b4b9a2", sku: "SAG" },
  blush: { name: { en: "Blush", fa: "صورتی خاکی" }, hex: "#c9aa9a", sku: "BLS" },
  forest: { name: { en: "Forest", fa: "سبز جنگلی" }, hex: "#3f6450", sku: "FOR" },
  rust: { name: { en: "Rust", fa: "زنگاری" }, hex: "#a44d30", sku: "RST" },
  navy: { name: { en: "Navy", fa: "سرمه‌ای" }, hex: "#1c2436", sku: "NAV" },
  indigo: { name: { en: "Indigo", fa: "نیلی" }, hex: "#27405f", sku: "IND" },
  denim: { name: { en: "Light Denim", fa: "جین روشن" }, hex: "#8fa9c4", sku: "DEN" },
  tortoise: { name: { en: "Tortoise", fa: "لاک‌پشتی" }, hex: "#4e3424", sku: "TOR" },
  oxblood: { name: { en: "Oxblood", fa: "زرشکی" }, hex: "#8e2024", sku: "OXB" },
} as const;

export type ColorKey = keyof typeof palette;

export const sizeRuns = {
  apparel: ["XS", "S", "M", "L", "XL", "XXL"],
  shoes: ["38", "39", "40", "41", "42", "43", "44", "45"],
  one: [],
} as const;

export type SizeRun = keyof typeof sizeRuns;

export const care = {
  tailored: [
    { en: "Dry clean only", fa: "فقط خشک‌شویی" },
    { en: "Steam to refresh", fa: "برای تازه‌شدن بخار دهید" },
    { en: "Store on a wide hanger", fa: "روی چوب‌لباسی پهن نگه دارید" },
  ],
  jersey: [
    { en: "Wash inside out, 30 °C", fa: "پشت‌ورو و در ۳۰ درجه بشویید" },
    { en: "Dry flat", fa: "به‌صورت خوابیده خشک کنید" },
    { en: "Do not bleach", fa: "از سفیدکننده استفاده نکنید" },
  ],
  linen: [
    { en: "Wash at 30 °C", fa: "در ۳۰ درجه بشویید" },
    { en: "Line dry, iron damp", fa: "روی بند خشک کنید و نیمه‌مرطوب اتو کنید" },
  ],
  denim: [
    { en: "Wash cold, inside out", fa: "پشت‌ورو و با آب سرد بشویید" },
    { en: "Line dry", fa: "روی بند خشک کنید" },
  ],
  footwear: [
    { en: "Clean with a soft brush and leather balm", fa: "با برس نرم و واکس چرم تمیز کنید" },
    { en: "Rest on shoe trees between wears", fa: "بین استفاده‌ها قالب کفش بگذارید" },
  ],
  leather: [
    { en: "Wipe with a dry, soft cloth", fa: "با پارچه‌ی خشک و نرم تمیز کنید" },
    { en: "Keep away from direct sun", fa: "دور از نور مستقیم آفتاب نگه دارید" },
  ],
  canvas: [
    { en: "Spot clean only", fa: "فقط لکه‌گیری موضعی" },
    { en: "Do not machine wash", fa: "در ماشین لباسشویی نشویید" },
  ],
} satisfies Record<string, L[]>;

const VIEW: Record<ProductImageType, L> = {
  front: { en: "front view", fa: "نمای جلو" },
  back: { en: "back view", fa: "نمای پشت" },
  side: { en: "side view", fa: "نمای کنار" },
  detail: { en: "detail", fa: "جزئیات" },
  lifestyle: { en: "styled", fa: "استایل‌شده" },
  editorial: { en: "editorial", fa: "ادیتوریال" },
};

const SORT: Record<ProductImageType, number> = {
  front: 0,
  back: 1,
  side: 2,
  detail: 3,
  lifestyle: 4,
  editorial: 5,
};

/** One catalogue photo: colour (`null` = shared by all colours), view, Pexels photo id. */
export type PhotoDef = [color: ColorKey | null, view: ProductImageType, pexelsId: number];

export interface ProductDef {
  n: number;
  slug: string;
  name: string;
  category: ProductDtoInput["category"];
  subtitle: L;
  description: L;
  materials: L[];
  fit: L;
  care: L[];
  /** Major units (USD). */
  price: number;
  compareAt?: number;
  colors: ColorKey[];
  sizes: SizeRun;
  collections: string[];
  featured?: boolean;
  isNew?: boolean;
  best?: boolean;
  popularity: number;
  tags: string[];
  created: string;
  sizeGuide?: string;
  /** Explicit stock per colour (one number per size, or one for one-size). */
  stock?: Partial<Record<ColorKey, number[]>>;
  /** First entry is the primary image; files come from `scripts/import-photos.mjs`. */
  photos: [PhotoDef, ...PhotoDef[]];
  /**
   * Set when `scripts/make-rail-cutouts.mjs` produced a clean cut-out of one of the photos above:
   * the garment shape, the photo it was cut from (colour and view) and whether that photo kept its
   * own wooden hanger (otherwise the rail draws one behind the garment).
   */
  rail?: {
    garment: RailGarment;
    source: [color: ColorKey | null, view: ProductImageType];
    hanger?: RailHanger;
  };
  status?: ProductDtoInput["status"];
}

const money = (major: number) => ({
  amount_minor: Math.round(major * 100),
  currency: "USD" as const,
});

/** Licence record for a Pexels sample photograph (ASSETS.md §5). */
export function pexelsCredit(id: number) {
  return {
    source: "licensed" as const,
    license: "Pexels License — https://www.pexels.com/license/",
    attribution: `https://www.pexels.com/photo/${id}/`,
  };
}

/** Deterministic, varied stock (includes zeros) when a definition has no explicit matrix. */
function seededStock(n: number, colorIndex: number, sizeIndex: number): number {
  return (n * 7 + colorIndex * 13 + sizeIndex * 5) % 14;
}

export function buildProduct(def: ProductDef): ProductDtoInput {
  const code = `N-${String(def.n).padStart(2, "0")}`;
  const skuCode = `N${String(def.n).padStart(2, "0")}`;
  const sizes = [...sizeRuns[def.sizes]];
  const sizeSlots: (string | null)[] = sizes.length > 0 ? sizes : [null];

  const variants = def.colors.flatMap((color, ci) =>
    sizeSlots.map((size, si) => ({
      id: `var_${skuCode.toLowerCase()}_${color}_${(size ?? "os").toLowerCase()}`,
      sku: `${skuCode}-${palette[color].sku}-${size ?? "OS"}`,
      color_id: color,
      size,
      stock: def.stock?.[color]?.[si] ?? seededStock(def.n, ci, si),
    })),
  );

  const images: ProductDtoInput["images"] = def.photos.map(([color, view, pexelsId], i) => {
    const colorName = color ? palette[color].name : undefined;
    return {
      id: `img_${skuCode.toLowerCase()}_${color ?? "all"}_${view}`,
      url: `/assets/images/products/${def.slug}_${color ?? "all"}_${view}.jpg`,
      ...pexelsCredit(pexelsId),
      width: 1200,
      height: 1500,
      type: view,
      color_id: color ?? undefined,
      sort_order: SORT[view] + i * 10,
      is_primary: i === 0,
      alt: {
        en: `${def.name}${colorName ? ` in ${colorName.en}` : ""}, ${VIEW[view].en}`,
        fa: `${def.name}${colorName ? ` به رنگ ${colorName.fa}` : ""}، ${VIEW[view].fa}`,
      },
    };
  });

  return {
    id: `prd_${skuCode.toLowerCase()}`,
    handle: def.slug,
    code,
    title: def.name,
    subtitle: def.subtitle,
    description: def.description,
    category: def.category,
    collection_ids: def.collections,
    status: def.status ?? "active",
    featured: def.featured ?? false,
    is_new: def.isNew ?? false,
    is_best_seller: def.best ?? false,
    popularity: def.popularity,
    price: money(def.price),
    compare_at_price: def.compareAt ? money(def.compareAt) : undefined,
    materials: def.materials,
    fit: def.fit,
    care: def.care,
    colors: def.colors.map((color) => ({
      id: color,
      name: palette[color].name,
      hex: palette[color].hex,
    })),
    sizes,
    variants,
    images,
    size_guide_id: def.sizeGuide ?? `sg_${def.category}`,
    rail: def.rail
      ? {
          front: `/assets/images/rail/${def.slug}_front.webp`,
          garment: def.rail.garment,
          hanger: def.rail.hanger ?? "drawn",
          source_image_id: `img_${skuCode.toLowerCase()}_${def.rail.source[0] ?? "all"}_${def.rail.source[1]}`,
        }
      : undefined,
    tags: def.tags,
    created_at: `${def.created}T09:00:00.000Z`,
    updated_at: "2026-11-01T09:00:00.000Z",
  };
}
