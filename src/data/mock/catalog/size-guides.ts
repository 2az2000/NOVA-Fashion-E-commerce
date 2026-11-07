import type { SizeGuideDtoInput } from "@/data/schemas/catalog-dto";

/** Six size guides, one per category (garment measurements in cm, prototype data). */

const APPAREL = ["XS", "S", "M", "L", "XL", "XXL"];
const FLAT = {
  en: "Garment measurements, taken flat. Between sizes? Size down for a closer fit.",
  fa: "اندازه‌های خود لباس، به‌صورت خوابیده. بین دو سایز هستید؟ برای فرم جذب‌تر سایز کوچک‌تر را بردارید.",
};
const PROTOTYPE = {
  en: "Prototype data — measurements are illustrative until production samples exist.",
  fa: "داده‌ی نمونه‌ی اولیه — اندازه‌ها تا آماده‌شدن نمونه‌های تولید، تقریبی‌اند.",
};

const rows = (sizes: string[], ...columns: (string | number)[][]) =>
  sizes.map((size, i) => ({ size, values: columns.map((column) => String(column[i])) }));

const chest = { en: "Chest", fa: "دور سینه" };
const length = { en: "Length", fa: "قد" };
const sleeve = { en: "Sleeve", fa: "آستین" };

export const sizeGuideRecords: SizeGuideDtoInput[] = [
  {
    id: "sg_jackets",
    category: "jackets",
    unit: "cm",
    columns: [chest, length, sleeve],
    rows: rows(
      APPAREL,
      [124, 130, 136, 142, 148, 154],
      [100, 102, 104, 106, 108, 110],
      [84, 86, 88, 90, 92, 94],
    ),
    notes: [FLAT, PROTOTYPE],
  },
  {
    id: "sg_hoodies",
    category: "hoodies",
    unit: "cm",
    columns: [chest, length, sleeve],
    rows: rows(
      APPAREL,
      [120, 126, 132, 138, 144, 150],
      [70, 72, 74, 76, 78, 80],
      [60, 62, 64, 66, 68, 70],
    ),
    notes: [FLAT, PROTOTYPE],
  },
  {
    id: "sg_tshirts",
    category: "tshirts",
    unit: "cm",
    columns: [chest, length, { en: "Shoulder", fa: "سرشانه" }],
    rows: rows(
      APPAREL,
      [112, 118, 124, 130, 136, 142],
      [68, 70, 72, 74, 76, 78],
      [52, 54, 56, 58, 60, 62],
    ),
    notes: [FLAT, PROTOTYPE],
  },
  {
    id: "sg_pants",
    category: "pants",
    unit: "cm",
    columns: [
      { en: "Waist", fa: "دور کمر" },
      { en: "Hip", fa: "دور باسن" },
      { en: "Inseam", fa: "فاق تا پاچه" },
    ],
    rows: rows(
      APPAREL,
      [70, 76, 82, 88, 94, 100],
      [104, 110, 116, 122, 128, 134],
      [80, 81, 82, 83, 84, 85],
    ),
    notes: [FLAT, PROTOTYPE],
  },
  {
    id: "sg_shoes",
    category: "shoes",
    unit: "cm",
    columns: [
      { en: "UK", fa: "انگلیس" },
      { en: "US", fa: "آمریکا" },
      { en: "Foot length", fa: "طول پا" },
    ],
    rows: rows(
      ["38", "39", "40", "41", "42", "43", "44", "45"],
      [5, 6, 6.5, 7.5, 8, 9, 9.5, 10.5],
      [6, 7, 7.5, 8.5, 9, 10, 10.5, 11.5],
      [24.0, 24.7, 25.3, 26.0, 26.7, 27.3, 28.0, 28.7].map((cm) => cm.toFixed(1)),
    ),
    notes: [
      {
        en: "Sizes are EU. Measure your foot heel to toe, standing.",
        fa: "سایزها اروپایی‌اند. طول پا را ایستاده از پاشنه تا انگشت اندازه بگیرید.",
      },
      PROTOTYPE,
    ],
  },
  {
    id: "sg_accessories",
    category: "accessories",
    unit: "cm",
    columns: [{ en: "Head circumference", fa: "دور سر" }],
    rows: [{ size: "OS", values: ["56–60"] }],
    notes: [
      {
        en: "One size. Caps adjust with a slide buckle; beanies stretch.",
        fa: "تک‌سایز. کلاه کپ با سگک کشویی تنظیم می‌شود و کلاه بافتنی کش می‌آید.",
      },
      PROTOTYPE,
    ],
  },
];
