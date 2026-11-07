import type { ProductDtoInput } from "@/data/schemas/product-dto";

/**
 * Mock catalogue in API (DTO) shape. All media are NØVA concept renders produced by the
 * in-repo studio (`/studio/[shot]` + scripts/render-concepts.mjs) — flagged `is_concept`.
 */

const P = "/assets/images/products";
const W = 1200;
const H = 1500;

function media(handle: string, color: string, view: "front" | "back", label: string) {
  return {
    url: `${P}/${handle}_${color}_${view}.jpg`,
    alt: `Concept render: ${label}, ${view} view`,
    width: W,
    height: H,
    is_concept: true,
    view,
  } as const;
}

export const productRecords: ProductDtoInput[] = [
  {
    id: "prd_n01",
    handle: "n01-void-shell-parka",
    code: "N-01",
    title: "Void Shell Parka",
    category: "outerwear",
    price: { amount_minor: 64000, currency: "USD" },
    description:
      "An oversized three-layer shell cut long and wide, with a hood that holds its own volume. The silhouette stays architectural whether the body inside moves or not.",
    garment_model: "parka",
    is_concept: true,
    featured_rank: 1,
    specs: [
      { key: "Shell", value: "3L recycled nylon ripstop, 0.14 mm" },
      { key: "Membrane", value: "20k / 20k waterproof-breathable" },
      { key: "Hardware", value: "Polished alloy two-way zip" },
      { key: "Fit", value: "Oversized, drop shoulder, unisex" },
      { key: "Length", value: "104 cm (size M)" },
    ],
    colors: [
      {
        id: "void",
        name: "Void",
        swatch_hex: "#0c0e13",
        media: [
          media("n01-void-shell-parka", "void", "front", "N-01 Void Shell Parka in Void"),
          media("n01-void-shell-parka", "void", "back", "N-01 Void Shell Parka in Void"),
        ],
      },
      {
        id: "graphite",
        name: "Graphite",
        swatch_hex: "#2a303c",
        media: [
          media("n01-void-shell-parka", "graphite", "front", "N-01 Void Shell Parka in Graphite"),
        ],
      },
      {
        id: "silver",
        name: "Silver",
        swatch_hex: "#aeb6c2",
        media: [
          media("n01-void-shell-parka", "silver", "front", "N-01 Void Shell Parka in Silver"),
        ],
      },
    ],
    sizes: [
      { code: "XS", in_stock: true },
      { code: "S", in_stock: true },
      { code: "M", in_stock: true },
      { code: "L", in_stock: true },
      { code: "XL", in_stock: false },
    ],
  },
  {
    id: "prd_n02",
    handle: "n02-monolith-hoodie",
    code: "N-02",
    title: "Monolith Hoodie",
    category: "tops",
    price: { amount_minor: 26000, currency: "USD" },
    description:
      "Heavyweight loopback jersey with a sculpted, double-layer hood and a dropped, boxy body. Built to hang like a slab.",
    garment_model: "hoodie",
    is_concept: true,
    featured_rank: 2,
    specs: [
      { key: "Fabric", value: "480 gsm brushed loopback cotton" },
      { key: "Finish", value: "Garment-dyed, enzyme washed" },
      { key: "Hood", value: "Double-layer, structured crown" },
      { key: "Fit", value: "Boxy, dropped shoulder, unisex" },
    ],
    colors: [
      {
        id: "void",
        name: "Void",
        swatch_hex: "#0c0e13",
        media: [
          media("n02-monolith-hoodie", "void", "front", "N-02 Monolith Hoodie in Void"),
          media("n02-monolith-hoodie", "void", "back", "N-02 Monolith Hoodie in Void"),
        ],
      },
      {
        id: "graphite",
        name: "Graphite",
        swatch_hex: "#2a303c",
        media: [
          media("n02-monolith-hoodie", "graphite", "front", "N-02 Monolith Hoodie in Graphite"),
        ],
      },
      {
        id: "silver",
        name: "Silver",
        swatch_hex: "#aeb6c2",
        media: [media("n02-monolith-hoodie", "silver", "front", "N-02 Monolith Hoodie in Silver")],
      },
    ],
    sizes: [
      { code: "XS", in_stock: true },
      { code: "S", in_stock: true },
      { code: "M", in_stock: true },
      { code: "L", in_stock: true },
      { code: "XL", in_stock: true },
    ],
  },
  {
    id: "prd_n03",
    handle: "n03-orbit-cargo-trouser",
    code: "N-03",
    title: "Orbit Cargo Trouser",
    category: "bottoms",
    price: { amount_minor: 34000, currency: "USD" },
    description:
      "A wide, straight trouser in technical twill with floating cargo panels and a stacked hem that pools over the shoe.",
    garment_model: "trouser",
    is_concept: true,
    featured_rank: 3,
    specs: [
      { key: "Fabric", value: "4-way stretch technical twill, 290 gsm" },
      { key: "Pockets", value: "Two floating cargo, two hand" },
      { key: "Waist", value: "Internal drawcord, alloy aglets" },
      { key: "Fit", value: "Wide straight, full length, unisex" },
    ],
    colors: [
      {
        id: "void",
        name: "Void",
        swatch_hex: "#0c0e13",
        media: [
          media("n03-orbit-cargo-trouser", "void", "front", "N-03 Orbit Cargo Trouser in Void"),
          media("n03-orbit-cargo-trouser", "void", "back", "N-03 Orbit Cargo Trouser in Void"),
        ],
      },
      {
        id: "graphite",
        name: "Graphite",
        swatch_hex: "#2a303c",
        media: [
          media(
            "n03-orbit-cargo-trouser",
            "graphite",
            "front",
            "N-03 Orbit Cargo Trouser in Graphite",
          ),
        ],
      },
    ],
    sizes: [
      { code: "XS", in_stock: false },
      { code: "S", in_stock: true },
      { code: "M", in_stock: true },
      { code: "L", in_stock: true },
      { code: "XL", in_stock: true },
    ],
  },
  {
    id: "prd_n04",
    handle: "n04-signal-baffle-gilet",
    code: "N-04",
    title: "Signal Baffle Gilet",
    category: "outerwear",
    price: { amount_minor: 42000, currency: "USD" },
    description:
      "A sleeveless insulated layer with horizontal baffles and a high funnel collar. Volume without weight, worn over anything.",
    garment_model: "gilet",
    is_concept: true,
    featured_rank: 4,
    specs: [
      { key: "Shell", value: "20D recycled nylon, ciré finish" },
      { key: "Fill", value: "Recycled synthetic down, 120 gsm" },
      { key: "Collar", value: "14 cm funnel, alloy zip garage" },
      { key: "Fit", value: "Oversized, cropped, unisex" },
    ],
    colors: [
      {
        id: "void",
        name: "Void",
        swatch_hex: "#0c0e13",
        media: [
          media("n04-signal-baffle-gilet", "void", "front", "N-04 Signal Baffle Gilet in Void"),
          media("n04-signal-baffle-gilet", "void", "back", "N-04 Signal Baffle Gilet in Void"),
        ],
      },
      {
        id: "silver",
        name: "Silver",
        swatch_hex: "#aeb6c2",
        media: [
          media("n04-signal-baffle-gilet", "silver", "front", "N-04 Signal Baffle Gilet in Silver"),
        ],
      },
    ],
    sizes: [
      { code: "S", in_stock: true },
      { code: "M", in_stock: true },
      { code: "L", in_stock: true },
      { code: "XL", in_stock: true },
    ],
  },
];
