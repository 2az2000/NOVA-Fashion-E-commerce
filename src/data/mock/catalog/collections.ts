import type { CollectionDtoInput } from "@/data/schemas/catalog-dto";

/**
 * Three collections (docs/DATA_MODEL.md §4). Membership lives on products (`collection_ids`);
 * the repository derives `productIds`. Imagery: owned concept renders (labelled) or placeholders.
 */
export const collectionRecords: CollectionDtoInput[] = [
  {
    id: "col_null_space",
    handle: "null-space",
    title: { en: "Null Space", fa: "فضای تهی" },
    chapter: "01",
    season: { en: "SS27", fa: "بهار و تابستان ۲۰۲۷" },
    statement: {
      en: "A collection for the space between — between body and garment, between signal and silence.",
      fa: "کالکشنی برای فضای میانه — میان بدن و پوشاک، میان سیگنال و سکوت.",
    },
    description: {
      en: "Chapter 01 strips technical outerwear back to volume, shell and hardware. Every piece is oversized and unisex, cut from recycled technical textiles and finished in polished alloy. Nothing decorative survives the cut.",
      fa: "فصل ۰۱ پوشاک فنی را به حجم، پوسته و یراق تقلیل می‌دهد. همه‌ی قطعه‌ها اورسایز و بدون جنسیت‌اند، از منسوجات فنی بازیافتی بریده شده و با آلیاژ صیقلی پرداخت شده‌اند. هیچ تزئینی از برش جان سالم به در نمی‌برد.",
    },
    hero_image: {
      url: "/assets/images/collections/ch01-null-space_key-01.jpg",
      alt: {
        en: "Concept render: N-01 Void Shell Parka suspended inside the brutalist hall, rim-lit in cyan",
        fa: "رندر مفهومی: پارکای N-01 معلق در سالن بروتالیستی، با نور لبه‌ی فیروزه‌ای",
      },
      source: "owned",
      is_concept: true,
      width: 1600,
      height: 2000,
    },
    detail_image: {
      url: "/assets/images/collections/ch01-null-space_key-02.jpg",
      alt: {
        en: "Concept render: close-up of the parka hood opening and alloy zip under a scan line",
        fa: "رندر مفهومی: نمای نزدیک دهانه‌ی کلاه پارکا و زیپ آلیاژی زیر خط اسکن",
      },
      source: "owned",
      is_concept: true,
      width: 1200,
      height: 1500,
    },
    specs: [
      {
        key: { en: "Textiles", fa: "منسوجات" },
        value: {
          en: "3L shell, ripstop, loopback, twill",
          fa: "پوسته‌ی سه‌لایه، ریپ‌استاپ، لوپ‌بک، توییل",
        },
      },
      {
        key: { en: "Fit", fa: "فرم" },
        value: { en: "Unisex, oversized", fa: "بدون جنسیت، اورسایز" },
      },
      {
        key: { en: "Release", fa: "عرضه" },
        value: { en: "Spring / Summer 2027", fa: "بهار و تابستان ۲۰۲۷" },
      },
    ],
    sort_order: 0,
  },
  {
    id: "col_signal",
    handle: "signal",
    title: { en: "Signal", fa: "سیگنال" },
    chapter: "01",
    season: { en: "SS27", fa: "بهار و تابستان ۲۰۲۷" },
    statement: {
      en: "Five looks, one instrument. The lookbook capsule, recorded in the hall before release.",
      fa: "پنج استایل، یک ساز. کپسول لوک‌بوک، پیش از عرضه در سالن ثبت شده.",
    },
    description: {
      en: "Signal gathers the pieces worn in Lookbook 01 — the parka, the monolith hoodie, the orbit trouser — with a few new pieces built around them.",
      fa: "سیگنال قطعه‌هایی را که در لوک‌بوک ۰۱ پوشیده شدند گرد هم می‌آورد — پارکا، هودی مونولیت، شلوار اوربیت — همراه با چند قطعه‌ی تازه که پیرامون‌شان ساخته شده.",
    },
    hero_image: {
      url: "/assets/images/campaigns/ch01-signal_film-poster.jpg",
      alt: {
        en: "Concept render: the Signal lineup — hoodie, parka and gilet floating in the hall",
        fa: "رندر مفهومی: ترکیب سیگنال — هودی، پارکا و جلیقه معلق در سالن",
      },
      source: "owned",
      is_concept: true,
      width: 2400,
      height: 1350,
    },
    detail_image: {
      url: "/assets/images/lookbook/ch01-look-02.jpg",
      alt: {
        en: "Concept render: N-02 hoodie and N-03 trouser in Graphite",
        fa: "رندر مفهومی: هودی N-02 و شلوار N-03 به رنگ گرافیتی",
      },
      source: "owned",
      is_concept: true,
      width: 1200,
      height: 1600,
    },
    specs: [
      { key: { en: "Looks", fa: "استایل‌ها" }, value: { en: "05", fa: "۰۵" } },
      {
        key: { en: "Palette", fa: "پالت" },
        value: { en: "Void, graphite, silver", fa: "سیاه تهی، گرافیتی، نقره‌ای" },
      },
    ],
    sort_order: 1,
  },
  {
    id: "col_essentials",
    handle: "essentials",
    title: { en: "Essentials", fa: "ضروری‌ها" },
    statement: {
      en: "The constant layer. Heavy cottons, clean hardware, made to be worn daily between chapters.",
      fa: "لایه‌ی همیشگی. پنبه‌های سنگین، یراق تمیز، ساخته‌شده برای پوشیدن هرروزه در فاصله‌ی فصل‌ها.",
    },
    description: {
      en: "Essentials stay in the catalogue across chapters: tees, fleece, trousers, caps and bags built from the same textiles as the collections, in quieter colours.",
      fa: "ضروری‌ها در همه‌ی فصل‌ها در کاتالوگ می‌مانند: تی‌شرت، کرک، شلوار، کلاه و کیف از همان منسوجات کالکشن‌ها، در رنگ‌های آرام‌تر.",
    },
    hero_image: {
      url: "placeholder:tshirt/editorial",
      alt: {
        en: "Essentials — placeholder illustration, editorial photography pending",
        fa: "ضروری‌ها — تصویر موقت، عکاسی ادیتوریال در راه است",
      },
      source: "placeholder",
    },
    detail_image: {
      url: "placeholder:hoodie/lifestyle",
      alt: {
        en: "Essentials hoodie — placeholder illustration",
        fa: "هودی ضروری‌ها — تصویر موقت",
      },
      source: "placeholder",
    },
    specs: [
      { key: { en: "Availability", fa: "دسترسی" }, value: { en: "Year-round", fa: "در تمام سال" } },
      {
        key: { en: "Textiles", fa: "منسوجات" },
        value: { en: "Cotton, fleece, canvas", fa: "پنبه، کرک، کرباس" },
      },
    ],
    sort_order: 2,
  },
];
