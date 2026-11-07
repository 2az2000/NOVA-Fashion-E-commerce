import type { LocalizedDto, ProductDtoInput } from "@/data/schemas/catalog-dto";
import type { PlaceholderShape, ProductImageType } from "@/types/media";

/**
 * Builds API-shaped product records from compact definitions: expands colour × size variants with
 * SKUs and stock, and composes the image set (placeholder flats per view; owned concept renders
 * only as `editorial`, never as product photography — D-018).
 */

type L = LocalizedDto;

export const palette = {
  void: { name: { en: "Void", fa: "سیاه تهی" }, hex: "#0c0e13", sku: "VOI" },
  graphite: { name: { en: "Graphite", fa: "گرافیتی" }, hex: "#2a303c", sku: "GRA" },
  silver: { name: { en: "Silver", fa: "نقره‌ای" }, hex: "#aeb6c2", sku: "SIL" },
  bone: { name: { en: "Bone", fa: "استخوانی" }, hex: "#d8d3c6", sku: "BON" },
  ash: { name: { en: "Ash", fa: "خاکستری" }, hex: "#6b717c", sku: "ASH" },
  moss: { name: { en: "Moss", fa: "خزه‌ای" }, hex: "#3f4a3a", sku: "MOS" },
  signal: { name: { en: "Signal", fa: "فیروزه‌ای سیگنال" }, hex: "#4fd3e3", sku: "SIG" },
} as const;

export type ColorKey = keyof typeof palette;

export const sizeRuns = {
  apparel: ["XS", "S", "M", "L", "XL", "XXL"],
  shoes: ["38", "39", "40", "41", "42", "43", "44", "45"],
  one: [],
} as const;

export type SizeRun = keyof typeof sizeRuns;

export const care = {
  technical: [
    { en: "Machine wash cold, 30 °C", fa: "شست‌وشو با ماشین در آب سرد، ۳۰ درجه" },
    { en: "Do not tumble dry", fa: "در خشک‌کن نگذارید" },
    {
      en: "Restore water repellency with low heat",
      fa: "برای بازگرداندن خاصیت ضدآب، حرارت کم دهید",
    },
  ],
  jersey: [
    { en: "Wash inside out, 30 °C", fa: "پشت‌ورو و در ۳۰ درجه بشویید" },
    { en: "Dry flat", fa: "به‌صورت خوابیده خشک کنید" },
    { en: "Do not bleach", fa: "از سفیدکننده استفاده نکنید" },
  ],
  knit: [
    { en: "Hand wash cold", fa: "با دست در آب سرد بشویید" },
    { en: "Dry flat in shape", fa: "خوابیده و در فرم اصلی خشک کنید" },
  ],
  footwear: [
    { en: "Wipe clean with a damp cloth", fa: "با پارچه‌ی نمدار تمیز کنید" },
    { en: "Air dry away from direct heat", fa: "دور از حرارت مستقیم در هوای آزاد خشک کنید" },
  ],
  bag: [
    { en: "Spot clean only", fa: "فقط لکه‌گیری موضعی" },
    { en: "Do not machine wash", fa: "در ماشین لباسشویی نشویید" },
  ],
} satisfies Record<string, L[]>;

const VIEW: Record<ProductImageType, L> = {
  front: { en: "front view", fa: "نمای جلو" },
  back: { en: "back view", fa: "نمای پشت" },
  side: { en: "side view", fa: "نمای کنار" },
  detail: { en: "detail", fa: "جزئیات" },
  lifestyle: { en: "lifestyle", fa: "سبک زندگی" },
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

export interface ProductDef {
  n: number;
  slug: string;
  name: string;
  category: ProductDtoInput["category"];
  placeholder: PlaceholderShape;
  garment?: ProductDtoInput["garment_model"];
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
  /** Owned concept renders: colour → available views (milestone-1 studio output). */
  renders?: Partial<Record<ColorKey, ("front" | "back")[]>>;
  status?: ProductDtoInput["status"];
}

const money = (major: number) => ({
  amount_minor: Math.round(major * 100),
  currency: "USD" as const,
});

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

  const placeholderImage = (type: ProductImageType, color?: ColorKey) => {
    const colorName = color ? palette[color].name : undefined;
    return {
      id: `img_${skuCode.toLowerCase()}_${color ?? "all"}_${type}`,
      url: `placeholder:${def.placeholder}/${type}`,
      source: "placeholder" as const,
      type,
      color_id: color,
      sort_order: SORT[type],
      is_primary: false,
      alt: {
        en: `${def.name}${colorName ? ` in ${colorName.en}` : ""}, ${VIEW[type].en} — placeholder illustration`,
        fa: `${def.name}${colorName ? ` به رنگ ${colorName.fa}` : ""}، ${VIEW[type].fa} — تصویر موقت`,
      },
    };
  };

  const [primary, ...others] = def.colors as [ColorKey, ...ColorKey[]];
  const images: ProductDtoInput["images"] = [
    { ...placeholderImage("front", primary), is_primary: true },
    placeholderImage("back", primary),
    placeholderImage("side", primary),
    placeholderImage("detail", primary),
    placeholderImage("lifestyle"),
    ...others.flatMap((color) => [
      placeholderImage("front", color),
      placeholderImage("back", color),
    ]),
  ];

  const renderEntries = Object.entries(def.renders ?? {}) as [ColorKey, ("front" | "back")[]][];
  if (renderEntries.length === 0) {
    images.push(placeholderImage("editorial"));
  } else {
    for (const [color, views] of renderEntries) {
      views.forEach((view, i) => {
        images.push({
          id: `img_${skuCode.toLowerCase()}_${color}_editorial_${view}`,
          url: `/assets/images/products/${def.slug}_${color}_${view}.jpg`,
          source: "owned",
          is_concept: true,
          width: 1200,
          height: 1500,
          type: "editorial",
          color_id: color,
          sort_order: SORT.editorial + i,
          is_primary: false,
          alt: {
            en: `Concept render: ${def.name} in ${palette[color].name.en}, ${VIEW[view].en}`,
            fa: `رندر مفهومی: ${def.name} به رنگ ${palette[color].name.fa}، ${VIEW[view].fa}`,
          },
        });
      });
    }
  }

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
    tags: def.tags,
    placeholder: def.placeholder,
    garment_model: def.garment,
    created_at: `${def.created}T09:00:00.000Z`,
    updated_at: "2026-11-01T09:00:00.000Z",
  };
}
