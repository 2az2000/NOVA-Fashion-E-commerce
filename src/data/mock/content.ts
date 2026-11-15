import { pexelsCredit } from "@/data/mock/catalog/builder";
import type {
  BrandStoryDtoInput,
  CampaignDtoInput,
  EditDtoInput,
  HeroDtoInput,
} from "@/data/schemas/content-dto";

/** Editorial content in CMS-like DTO shape (bilingual). Imagery: sample photography (ASSETS.md). */

export const heroRecord: HeroDtoInput = {
  kicker: { en: "The Autumn Collection", fa: "کالکشن پاییز" },
  headline: [
    { en: "NØVA — quiet clothes,", fa: "NØVA — لباس‌هایی آرام،" },
    { en: "made to last.", fa: "برای ماندن." },
  ],
  support: {
    en: "Considered coats, denim and leather, cut to be worn for years.",
    fa: "پالتو، دنیم و چرم، با برشی سنجیده برای سال‌ها پوشیدن.",
  },
  image: {
    url: "/assets/images/hero/hero-figure.webp",
    alt: {
      en: "A person in a long camel trench coat turning away mid-stride",
      fa: "فردی با بارانی بلند شتری که در میانه‌ی حرکت رو برگردانده است",
    },
    ...pexelsCredit(7760027),
    width: 2400,
    height: 2522,
  },
  product_handle: "n01-drape-trench-coat",
  collection_handle: "autumn-edit",
};

const L = "/assets/images/lookbook";

function look(
  index: number,
  pexelsId: number,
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
      url: `${L}/look-${n}.jpg`,
      alt,
      ...pexelsCredit(pexelsId),
      width: 1200,
      height: index === 2 ? 1500 : 1600,
    },
    product_handles: handles,
  };
}

export const campaignRecord: CampaignDtoInput = {
  title: { en: "Autumn, worn", fa: "پاییز، بر تن" },
  kicker: { en: "Lookbook", fa: "لوک‌بوک" },
  statement: {
    en: "Five looks for the season, and the pieces that make them.",
    fa: "پنج استایل برای این فصل و قطعه‌هایی که آن‌ها را می‌سازند.",
  },
  looks: [
    look(
      1,
      1684912,
      { en: "The long trench", fa: "بارانی بلند" },
      {
        en: "A full-length coat does most of the work.",
        fa: "یک پالتوی تمام‌قد بیشتر کار را انجام می‌دهد.",
      },
      {
        en: "A long camel trench coat, seen from behind before a tall blue door",
        fa: "بارانی بلند شتری از پشت، در برابر دری بلند و آبی",
      },
      ["n01-drape-trench-coat", "n02-belted-cotton-trench"],
    ),
    look(
      2,
      5432169,
      { en: "Grey and boots", fa: "طوسی و بوت" },
      {
        en: "Soft tailoring, grounded by a heavy sole.",
        fa: "دوخت نرم، با زیره‌ای سنگین که به زمینش می‌آورد.",
      },
      {
        en: "A kneeling figure in an oversized grey jacket and black lace-up boots",
        fa: "فردی زانوزده با کت طوسی اورسایز و بوت بنددار مشکی",
      },
      ["n23-patent-lace-up-boot"],
    ),
    look(
      3,
      10153584,
      { en: "Light on light", fa: "روشن روی روشن" },
      {
        en: "A pale coat and a dark, polished shoe.",
        fa: "پالتویی روشن و کفشی تیره و براق.",
      },
      {
        en: "A cream coat over pale trousers and black loafers, cropped at the shoulders",
        fa: "پالتوی کرم روی شلوار روشن و لوفر مشکی، از شانه به پایین",
      },
      ["n05-cream-car-coat", "n22-penny-loafer"],
    ),
    look(
      4,
      19456445,
      { en: "Ivory, untucked", fa: "عاجی و رها" },
      {
        en: "A pleated trouser, made easy with white sneakers.",
        fa: "شلوار پیلی‌داری که با کتانی سفید راحت می‌شود.",
      },
      {
        en: "A black shirt, ivory pleated trousers and white sneakers, cropped at the shoulders, against a warm backdrop",
        fa: "پیراهن مشکی، شلوار پیلی عاجی و کتانی سفید، از شانه به پایین، در برابر پس‌زمینه‌ای گرم",
      },
      ["n15-ivory-pleated-trouser", "n31-studio-sneaker"],
    ),
    look(
      5,
      9968414,
      { en: "Walking weather", fa: "هوای قدم‌زدن" },
      {
        en: "Trench, tote and a long way home.",
        fa: "بارانی، کیف دستی و راهی طولانی تا خانه.",
      },
      {
        en: "A person in a long coat walking away down an autumn street",
        fa: "فردی با پالتوی بلند که در خیابانی پاییزی دور می‌شود",
      },
      ["n02-belted-cotton-trench", "n24-canvas-tote"],
    ),
  ],
  shop_the_look: {
    kicker: { en: "Shop the look", fa: "خرید استایل" },
    title: { en: "One outfit, laid out.", fa: "یک استایل، روی میز." },
    body: {
      en: "Select a number to go straight to the piece.",
      fa: "روی هر شماره بزنید تا مستقیم به همان قطعه بروید.",
    },
    image: {
      url: "/assets/images/editorial/shop-the-look.jpg",
      alt: {
        en: "A flat lay of a soft wool coat, ribbed knit, light blue jeans and a quilted clutch on white marble",
        fa: "چیدمانی از پالتوی پشمی نرم، بافت کبریتی، جین آبی روشن و کیف لایی‌دوزی‌شده روی مرمر سفید",
      },
      ...pexelsCredit(14577586),
      width: 1740,
      height: 2000,
    },
    pins: [
      { product_handle: "n06-camel-wool-coat", x: 30, y: 34 },
      { product_handle: "n19-slim-blue-jean", x: 73, y: 72 },
      { product_handle: "n30-quilted-clutch", x: 16, y: 78 },
    ],
  },
};

/**
 * The Edit (homepage): editor's choice, encoded as data. The lead is look-04, which truthfully shows
 * the ivory trouser; the coat, loafer and clutch are styling suggestions, never claimed as worn.
 * Not look-03 (already in the lookbook teaser) and not the Soft Wool Coat (visible brand label).
 * The statement names these pieces: change both together.
 */
export const editRecord: EditDtoInput = {
  look_id: "look-04",
  statement: {
    en: "Start with the ivory trouser. Add the lightest coat, a polished loafer and a small quilted bag.",
    fa: "از شلوار عاجی شروع کنید. پالتوی روشن، لوفر براق و یک کیف کوچک لایی‌دوزی‌شده را به آن اضافه کنید.",
  },
  pieces: [
    { product_handle: "n15-ivory-pleated-trouser", role: "piece" },
    { product_handle: "n05-cream-car-coat", role: "styled" },
    { product_handle: "n22-penny-loafer", role: "styled" },
    { product_handle: "n30-quilted-clutch", role: "complete" },
  ],
};

export const brandStoryRecord: BrandStoryDtoInput = {
  kicker: { en: "About NØVA", fa: "درباره‌ی NØVA" },
  title: { en: "Fewer pieces, better made.", fa: "قطعه‌های کمتر، با ساخت بهتر." },
  paragraphs: [
    {
      en: "NØVA makes unisex clothing for people who would rather buy once. Good cloth, patient construction and shapes that do not date.",
      fa: "NØVA پوشاک بدون جنسیت می‌سازد برای کسانی که ترجیح می‌دهند یک بار بخرند. پارچه‌ی خوب، دوخت باحوصله و فرم‌هایی که کهنه نمی‌شوند.",
    },
    {
      en: "Each collection is small, and the best pieces stay in the catalogue from one year to the next.",
      fa: "هر کالکشن کوچک است و بهترین قطعه‌ها سال به سال در کاتالوگ می‌مانند.",
    },
  ],
  principles: [
    {
      title: { en: "Cut for everyone", fa: "برش برای همه" },
      body: {
        en: "One pattern, graded wide. Fit is a choice, not a category.",
        fa: "یک الگو با درجه‌بندی گسترده. فرم یک انتخاب است، نه یک دسته.",
      },
    },
    {
      title: { en: "Natural cloth first", fa: "اول پارچه‌ی طبیعی" },
      body: {
        en: "Cotton, wool, linen and leather wherever they do the job.",
        fa: "پنبه، پشم، کتان و چرم، هر جا که از پس کار برآیند.",
      },
    },
    {
      title: { en: "No logos", fa: "بدون لوگو" },
      body: {
        en: "Nothing on the outside. The cut carries the name.",
        fa: "هیچ چیز روی لباس نیست. برش، نام را حمل می‌کند.",
      },
    },
  ],
  image: {
    url: "/assets/images/editorial/atelier.jpg",
    alt: {
      en: "A bright boutique with rails of neutral clothing and tall plants",
      fa: "بوتیکی روشن با رگال‌های لباس در رنگ‌های خنثی و گیاهان بلند",
    },
    ...pexelsCredit(3965545),
    width: 2000,
    height: 1250,
  },
};
