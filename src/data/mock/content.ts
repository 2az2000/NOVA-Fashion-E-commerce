import type {
  BrandStoryDtoInput,
  CampaignDtoInput,
  HeroDtoInput,
} from "@/data/schemas/content-dto";

/** Editorial content in CMS-like DTO shape (bilingual). Imagery = NØVA concept renders. */

export const heroRecord: HeroDtoInput = {
  kicker: { en: "Chapter 01 — Null Space", fa: "فصل ۰۱ — فضای تهی" },
  headline: [
    { en: "Beyond the", fa: "فراتر از" },
    { en: "Ordinary.", fa: "معمول." },
  ],
  support: {
    en: "Oversized unisex garments, engineered in the space between body and signal. Built to be worn. Rendered to be seen.",
    fa: "پوشاک اورسایز و بدون جنسیت، مهندسی‌شده در فاصله‌ی میان بدن و سیگنال. ساخته شده برای پوشیدن. رندر شده برای دیده‌شدن.",
  },
  product_handle: "n01-void-shell-parka",
  collection_handle: "null-space",
};

const L = "/assets/images/lookbook";

function look(
  index: number,
  title: { en: string; fa: string },
  caption: { en: string; fa: string },
  alt: { en: string; fa: string },
  handles: string[],
) {
  const n = String(index).padStart(2, "0");
  return {
    id: `look-${n}`,
    index,
    title,
    caption,
    media: {
      url: `${L}/ch01-look-${n}.jpg`,
      alt,
      source: "owned" as const,
      is_concept: true,
      width: 1200,
      height: 1600,
    },
    product_handles: handles,
  };
}

export const campaignRecord: CampaignDtoInput = {
  title: { en: "Signal", fa: "سیگنال" },
  kicker: { en: "Lookbook 01", fa: "لوک‌بوک ۰۱" },
  statement: {
    en: "Five looks, one instrument. Garments recorded in the hall before release.",
    fa: "پنج استایل، یک ساز. پوشاکی که پیش از عرضه در سالن ثبت شدند.",
  },
  looks: [
    look(
      1,
      { en: "Total Void", fa: "تهیِ کامل" },
      {
        en: "Shell parka over orbit trouser. Nothing reflects but the hardware.",
        fa: "پارکای پوسته‌ای روی شلوار اوربیت. هیچ چیز جز یراق بازتاب ندارد.",
      },
      {
        en: "Concept render: N-01 parka and N-03 trouser in Void, floating as one look",
        fa: "رندر مفهومی: پارکای N-01 و شلوار N-03 به رنگ سیاه تهی، معلق در یک استایل",
      },
      ["n01-void-shell-parka", "n03-orbit-cargo-trouser"],
    ),
    look(
      2,
      { en: "Graphite Study", fa: "مطالعه‌ی گرافیتی" },
      {
        en: "Monolith hoodie and orbit trouser in graphite, read as one slab.",
        fa: "هودی مونولیت و شلوار اوربیت به رنگ گرافیتی، که مثل یک تخته‌سنگ خوانده می‌شوند.",
      },
      {
        en: "Concept render: N-02 hoodie and N-03 trouser in Graphite",
        fa: "رندر مفهومی: هودی N-02 و شلوار N-03 به رنگ گرافیتی",
      },
      ["n02-monolith-hoodie", "n03-orbit-cargo-trouser"],
    ),
    look(
      3,
      { en: "Silver Baffle", fa: "کوک نقره‌ای" },
      {
        en: "Baffle gilet in silver over void trouser. Volume without weight.",
        fa: "جلیقه‌ی کوک‌دار نقره‌ای روی شلوار سیاه تهی. حجم بدون وزن.",
      },
      {
        en: "Concept render: N-04 gilet in Silver with N-03 trouser in Void",
        fa: "رندر مفهومی: جلیقه‌ی N-04 به رنگ نقره‌ای با شلوار N-03 به رنگ سیاه تهی",
      },
      ["n04-signal-baffle-gilet", "n03-orbit-cargo-trouser"],
    ),
    look(
      4,
      { en: "Liquid Shell", fa: "پوسته‌ی مایع" },
      {
        en: "The parka in silver: a shell that behaves like poured metal.",
        fa: "پارکا به رنگ نقره‌ای: پوسته‌ای که مثل فلز ریخته‌شده رفتار می‌کند.",
      },
      {
        en: "Concept render: N-01 parka in Silver, chrome-like, against the portal",
        fa: "رندر مفهومی: پارکای N-01 به رنگ نقره‌ای، کرومی، در برابر دروازه",
      },
      ["n01-void-shell-parka"],
    ),
    look(
      5,
      { en: "Hardware", fa: "یراق" },
      {
        en: "Two-way alloy zip, cord and aglet. The only things that shine.",
        fa: "زیپ آلیاژی دوطرفه، بند و سربند. تنها چیزهایی که می‌درخشند.",
      },
      {
        en: "Concept render: detail of the N-01 hood, zip pull and cord",
        fa: "رندر مفهومی: جزئیات کلاه N-01، سر زیپ و بند",
      },
      ["n01-void-shell-parka"],
    ),
  ],
  film: {
    title: { en: "Signal — The Hall", fa: "سیگنال — سالن" },
    poster: {
      url: "/assets/images/campaigns/ch01-signal_film-poster.jpg",
      alt: {
        en: "Concept render: wide view of the hall with three garments suspended in a row",
        fa: "رندر مفهومی: نمای باز سالن با سه پوشاک معلق در یک ردیف",
      },
      source: "owned",
      is_concept: true,
      width: 2400,
      height: 1350,
    },
    src: null,
    duration_label: "00:45",
  },
};

export const brandStoryRecord: BrandStoryDtoInput = {
  kicker: { en: "About NØVA", fa: "درباره‌ی NØVA" },
  title: { en: "Garments as instruments.", fa: "پوشاک به‌مثابه‌ی ساز." },
  paragraphs: [
    {
      en: "NØVA designs oversized, unisex garments the way an instrument is built: every panel, seam and piece of hardware has a measured reason to exist.",
      fa: "NØVA پوشاک اورسایز و بدون جنسیت را همان‌گونه طراحی می‌کند که یک ساز ساخته می‌شود: هر پنل، درز و قطعه‌ی یراق دلیلی سنجیده برای بودن دارد.",
    },
    {
      en: "We release in chapters. Each one starts in the hall — a digital studio where pieces are scanned and recorded before a single sample is cut.",
      fa: "ما در قالب فصل‌ها عرضه می‌کنیم. هر فصل در سالن آغاز می‌شود — استودیویی دیجیتال که قطعه‌ها پیش از بریدن نخستین نمونه، در آن اسکن و ثبت می‌شوند.",
    },
  ],
  principles: [
    {
      title: { en: "Unisex by construction", fa: "بدون جنسیت از پایه" },
      body: {
        en: "Patterns are drafted on one block, graded wide. Fit is a choice, not a category.",
        fa: "الگوها روی یک پایه کشیده و گشاد درجه‌بندی می‌شوند. فرم یک انتخاب است، نه یک دسته.",
      },
    },
    {
      title: { en: "Recycled technical textiles", fa: "منسوجات فنی بازیافتی" },
      body: {
        en: "Shells, ripstops and fills come from recycled sources wherever performance allows.",
        fa: "پوسته‌ها، ریپ‌استاپ‌ها و پرها هر جا که عملکرد اجازه دهد از منابع بازیافتی می‌آیند.",
      },
    },
    {
      title: { en: "Nothing decorative", fa: "هیچ چیز تزئینی" },
      body: {
        en: "No logos on the outside. Hardware and volume carry the identity.",
        fa: "هیچ لوگویی روی بیرون نیست. یراق و حجم، هویت را حمل می‌کنند.",
      },
    },
  ],
  image: {
    url: "/assets/images/lookbook/ch01-look-05.jpg",
    alt: {
      en: "Concept render: close detail of a hood aperture and alloy zip",
      fa: "رندر مفهومی: جزئیات نزدیک دهانه‌ی کلاه و زیپ آلیاژی",
    },
    source: "owned",
    is_concept: true,
    width: 1200,
    height: 1600,
  },
};
