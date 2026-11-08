import type { CollectionDtoInput } from "@/data/schemas/catalog-dto";

import { pexelsCredit } from "./builder";

/**
 * Three collections (docs/DATA_MODEL.md §4). Membership lives on products (`collection_ids`);
 * the repository derives `productIds`. Imagery: sample photography (ASSETS.md §6).
 */
export const collectionRecords: CollectionDtoInput[] = [
  {
    id: "col_autumn",
    handle: "autumn-edit",
    title: { en: "The Autumn Edit", fa: "گزیده‌ی پاییز" },
    season: { en: "Autumn 2026", fa: "پاییز ۲۰۲۶" },
    statement: {
      en: "Long coats, soft tailoring and the colours of the street in October.",
      fa: "پالتوهای بلند، دوخت نرم و رنگ‌های خیابان در مهرماه.",
    },
    description: {
      en: "Camel, cream and sand, cut in cotton and wool with enough room to layer. Pieces chosen to be worn together through the whole season.",
      fa: "شتری، کرم و شنی، بریده‌شده از پنبه و پشم با جای کافی برای لایه‌پوشی. قطعه‌هایی که برای پوشیدن کنار هم در تمام فصل انتخاب شده‌اند.",
    },
    hero_image: {
      url: "/assets/images/lookbook/look-01.jpg",
      alt: {
        en: "A person in a long camel trench coat standing before a tall blue door, seen from behind",
        fa: "فردی با بارانی بلند شتری، ایستاده در برابر دری بلند و آبی، از پشت",
      },
      ...pexelsCredit(1684912),
      width: 1200,
      height: 1600,
    },
    detail_image: {
      url: "/assets/images/products/n01-drape-trench-coat_camel_detail.jpg",
      alt: {
        en: "Close-up of the back belt and storm flap of a camel trench coat",
        fa: "نمای نزدیک کمربند پشت و فلپ بارانی شتری",
      },
      ...pexelsCredit(7760027),
      width: 1200,
      height: 1500,
    },
    specs: [
      {
        key: { en: "Cloth", fa: "پارچه" },
        value: { en: "Cotton gabardine, wool, twill", fa: "گاباردین پنبه، پشم، توییل" },
      },
      {
        key: { en: "Palette", fa: "پالت" },
        value: { en: "Camel, cream, sand", fa: "شتری، کرم، شنی" },
      },
    ],
    sort_order: 0,
  },
  {
    id: "col_leather",
    handle: "leather-goods",
    title: { en: "Leather Goods", fa: "چرم" },
    statement: {
      en: "Bags, belts and shoes in leather that gets better with age.",
      fa: "کیف، کمربند و کفش از چرمی که با گذر زمان بهتر می‌شود.",
    },
    description: {
      en: "Full-grain and vegetable-tanned leathers, finished by hand. Made to be repaired rather than replaced.",
      fa: "چرم‌های تمام‌دانه و دباغی گیاهی با پرداخت دستی. ساخته‌شده برای تعمیر، نه تعویض.",
    },
    hero_image: {
      url: "/assets/images/products/n26-top-handle-bag_cognac_front.jpg",
      alt: {
        en: "Cognac grained-leather top-handle bag on pale linen",
        fa: "کیف دسته‌دار چرم دانه‌دار کنیاکی روی کتان روشن",
      },
      ...pexelsCredit(13525167),
      width: 1200,
      height: 1500,
    },
    detail_image: {
      url: "/assets/images/products/n25-buckle-satchel_cognac_front.jpg",
      alt: {
        en: "Twin-buckle satchel in vegetable-tanned leather",
        fa: "کیف دوسگکی از چرم دباغی گیاهی",
      },
      ...pexelsCredit(1152077),
      width: 1200,
      height: 1500,
    },
    specs: [
      {
        key: { en: "Leather", fa: "چرم" },
        value: { en: "Full-grain, vegetable-tanned", fa: "تمام‌دانه، دباغی گیاهی" },
      },
    ],
    sort_order: 1,
  },
  {
    id: "col_essentials",
    handle: "essentials",
    title: { en: "Essentials", fa: "ضروری‌ها" },
    statement: {
      en: "The constant layer. Heavy cottons and honest denim, worn every day.",
      fa: "لایه‌ی همیشگی. پنبه‌های سنگین و دنیم صادق، برای پوشیدن هر روز.",
    },
    description: {
      en: "Essentials stay in the catalogue year-round: tees, fleece, denim and everyday bags in quiet colours.",
      fa: "ضروری‌ها در تمام سال در کاتالوگ می‌مانند: تی‌شرت، فلیس، دنیم و کیف‌های روزمره در رنگ‌های آرام.",
    },
    hero_image: {
      url: "/assets/images/editorial/rail-neutrals.jpg",
      alt: {
        en: "A white rail of shirts and jackets in warm neutral colours",
        fa: "رگالی سفید از پیراهن و کت در رنگ‌های خنثای گرم",
      },
      ...pexelsCredit(5706275),
      width: 1200,
      height: 1500,
    },
    detail_image: {
      url: "/assets/images/products/n14-pigment-dyed-tee_all_lifestyle.jpg",
      alt: {
        en: "Pigment-dyed T-shirts on wooden hangers",
        fa: "تی‌شرت‌های رنگدانه‌ای روی چوب‌لباسی چوبی",
      },
      ...pexelsCredit(6347888),
      width: 1200,
      height: 1500,
    },
    specs: [
      { key: { en: "Availability", fa: "دسترسی" }, value: { en: "Year-round", fa: "در تمام سال" } },
    ],
    sort_order: 2,
  },
];
