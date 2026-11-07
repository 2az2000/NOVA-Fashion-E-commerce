import type { Product, ProductCategory } from "@/types/catalog";

/**
 * Catalogue search (FR-4): bilingual, typo-tolerant only where it is cheap (normalisation).
 * Every query token must match somewhere (AND); matches in name/code weigh most. Category
 * vocabulary is bilingual regardless of the page locale — people type English on /fa too.
 */

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Lowercase, strip diacritics, unify Arabic/Persian letter forms and digits, drop ZWNJ/hyphens. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ًͯ-ٰٟ]/g, "")
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[أإآ]/g, "ا")
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
    .replace(/[‌‍­-]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(query: string): string[] {
  const normalized = normalizeSearchText(query);
  return normalized ? [...new Set(normalized.split(" "))] : [];
}

const CATEGORY_TERMS: Record<ProductCategory, string[]> = {
  jackets: [
    "jacket",
    "jackets",
    "coat",
    "parka",
    "shell",
    "outerwear",
    "gilet",
    "کاپشن",
    "کت",
    "پارکا",
    "بارانی",
    "جلیقه",
  ],
  hoodies: ["hoodie", "hoodies", "sweatshirt", "هودی", "سویشرت"],
  tshirts: ["tshirt", "tshirts", "tee", "tees", "تیشرت", "تی شرت"],
  pants: ["pants", "trousers", "trouser", "cargo", "شلوار"],
  shoes: ["shoes", "shoe", "sneakers", "sneaker", "boots", "boot", "کفش", "کتانی", "بوت"],
  accessories: ["accessories", "cap", "hat", "beanie", "bag", "اکسسوری", "کلاه", "کیف"],
};

interface Field {
  text: string;
  weight: number;
}

function fieldsOf(product: Product, collectionNames: string[]): Field[] {
  return [
    { text: `${product.name} ${product.code} ${product.code.replace("-", "")}`, weight: 5 },
    {
      text: [product.subtitle ?? "", ...CATEGORY_TERMS[product.category], ...collectionNames].join(
        " ",
      ),
      weight: 3,
    },
    { text: product.colors.map((color) => `${color.name} ${color.id}`).join(" "), weight: 2 },
    { text: [...product.tags, ...product.materials, product.description].join(" "), weight: 1 },
  ].map((field) => ({ text: normalizeSearchText(field.text), weight: field.weight }));
}

/**
 * Relevance score; 0 = no match. A token matches a field when it starts any word of it
 * (prefix search: "hood" → "hoodie"), or — for tokens of 4+ characters — appears anywhere.
 */
export function scoreProduct(
  product: Product,
  tokens: string[],
  collectionNames: string[] = [],
): number {
  if (tokens.length === 0) return 0;
  const fields = fieldsOf(product, collectionNames);
  let score = 0;
  for (const token of tokens) {
    let best = 0;
    for (const field of fields) {
      const words = field.text.split(" ");
      if (words.includes(token)) best = Math.max(best, field.weight * 2);
      else if (words.some((word) => word.startsWith(token)))
        best = Math.max(best, field.weight * 1.5);
      else if (token.length >= 4 && field.text.includes(token)) best = Math.max(best, field.weight);
    }
    if (best === 0) return 0;
    score += best;
  }
  return score;
}
