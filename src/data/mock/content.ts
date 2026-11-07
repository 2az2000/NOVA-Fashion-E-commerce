import type {
  CampaignDtoInput,
  CollectionDtoInput,
  HeroDtoInput,
} from "@/data/schemas/content-dto";

/** Editorial content in CMS-like DTO shape. Imagery = NØVA concept renders. */

export const heroRecord: HeroDtoInput = {
  kicker: "Chapter 01 — Null Space",
  headline: ["Beyond the", "Ordinary."],
  support:
    "Oversized unisex garments, engineered in the space between body and signal. Built to be worn. Rendered to be seen.",
  product_handle: "n01-void-shell-parka",
};

export const collectionRecord: CollectionDtoInput = {
  handle: "null-space",
  chapter: "01",
  title: "Null Space",
  season: "SS27",
  statement:
    "A collection for the space between — between body and garment, between signal and silence.",
  description:
    "Chapter 01 strips technical outerwear back to volume, shell and hardware. Every piece is oversized and unisex, cut from recycled technical textiles and finished in polished alloy. Nothing decorative survives the cut.",
  key_media: {
    url: "/assets/images/collections/ch01-null-space_key-01.jpg",
    alt: "Concept render: N-01 Void Shell Parka suspended inside the brutalist hall, rim-lit in cyan",
    width: 1600,
    height: 2000,
    is_concept: true,
  },
  detail_media: {
    url: "/assets/images/collections/ch01-null-space_key-02.jpg",
    alt: "Concept render: close-up of the parka hood opening and alloy zip under a scan line",
    width: 1200,
    height: 1500,
    is_concept: true,
  },
  specs: [
    { key: "Pieces", value: "04 core / 12 total" },
    { key: "Textiles", value: "3L shell, ripstop, loopback, twill" },
    { key: "Fit", value: "Unisex, oversized" },
    { key: "Release", value: "Spring / Summer 2027" },
  ],
};

const L = "/assets/images/lookbook";

function look(index: number, title: string, caption: string, alt: string, handles: string[]) {
  const n = String(index).padStart(2, "0");
  return {
    id: `look-${n}`,
    index,
    title,
    caption,
    media: { url: `${L}/ch01-look-${n}.jpg`, alt, width: 1200, height: 1600, is_concept: true },
    product_handles: handles,
  };
}

export const campaignRecord: CampaignDtoInput = {
  title: "Signal",
  kicker: "Lookbook 01",
  statement: "Five looks, one instrument. Garments recorded in the hall before release.",
  looks: [
    look(
      1,
      "Total Void",
      "Shell parka over orbit trouser. Nothing reflects but the hardware.",
      "Concept render: N-01 parka and N-03 trouser in Void, floating as one look",
      ["n01-void-shell-parka", "n03-orbit-cargo-trouser"],
    ),
    look(
      2,
      "Graphite Study",
      "Monolith hoodie and orbit trouser in graphite, read as one slab.",
      "Concept render: N-02 hoodie and N-03 trouser in Graphite",
      ["n02-monolith-hoodie", "n03-orbit-cargo-trouser"],
    ),
    look(
      3,
      "Silver Baffle",
      "Baffle gilet in silver over void trouser. Volume without weight.",
      "Concept render: N-04 gilet in Silver with N-03 trouser in Void",
      ["n04-signal-baffle-gilet", "n03-orbit-cargo-trouser"],
    ),
    look(
      4,
      "Liquid Shell",
      "The parka in silver: a shell that behaves like poured metal.",
      "Concept render: N-01 parka in Silver, chrome-like, against the portal",
      ["n01-void-shell-parka"],
    ),
    look(
      5,
      "Hardware",
      "Two-way alloy zip, cord and aglet. The only things that shine.",
      "Concept render: detail of the N-01 hood, zip pull and cord",
      ["n01-void-shell-parka"],
    ),
  ],
  film: {
    title: "Signal — The Hall",
    poster: {
      url: "/assets/images/campaigns/ch01-signal_film-poster.jpg",
      alt: "Concept render: wide view of the hall with three garments suspended in a row",
      width: 2400,
      height: 1350,
      is_concept: true,
    },
    src: null,
    duration_label: "00:45",
  },
};
