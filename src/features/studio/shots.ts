import type { ColorwayId, GarmentModelId } from "@/types/commerce";

/**
 * Declarative concept-render shots (docs/3D_PIPELINE.md §8). Each shot renders at `/studio/<id>`
 * and is captured by scripts/render-concepts.mjs into `public<output>`.
 */
export type Vec3 = [number, number, number];

export interface StudioSubject {
  model: GarmentModelId;
  colorway: ColorwayId;
  position?: Vec3;
  rotationY?: number;
}

interface BaseShot {
  id: string;
  /** Public path of the rendered JPEG. */
  output: string;
  width: number;
  height: number;
}

export interface SceneShot extends BaseShot {
  /** `studio` = seamless specimen backdrop; `hall` = hero architecture + portal. */
  kind: "studio" | "hall";
  subjects: StudioSubject[];
  camera: { position: Vec3; target: Vec3; fov: number };
  /** Scan line position (0 = top of garment, 1 = bottom); omitted = no scan. */
  scan?: number;
  portal?: { position: Vec3; scale?: number };
  /** Rim spot targets (default: camera target) — one narrow rim pair per target. */
  rimTargets?: Vec3[];
}

export interface HeroPosterShot extends BaseShot {
  kind: "hero";
}

export type Shot = SceneShot | HeroPosterShot;

// Looks float above the hall floor (y = -2.15): top raised, trouser hung beneath it.
const LOOK_TOP_Y = 0.55;
const TROUSER_UNDER_TOP: Vec3 = [0, LOOK_TOP_Y - 0.97, 0];

const FRAMING: Record<GarmentModelId, { target: Vec3; distance: number }> = {
  parka: { target: [0, 0.12, 0], distance: 8.1 },
  hoodie: { target: [0, 0.28, 0], distance: 7.4 },
  gilet: { target: [0, 0.14, 0], distance: 6.1 },
  trouser: { target: [0, -0.45, 0], distance: 7.6 },
};

const SLUGS: Record<GarmentModelId, string> = {
  parka: "n01-void-shell-parka",
  hoodie: "n02-monolith-hoodie",
  trouser: "n03-orbit-cargo-trouser",
  gilet: "n04-signal-baffle-gilet",
};

function productShot(
  model: GarmentModelId,
  colorway: ColorwayId,
  view: "front" | "back",
): SceneShot {
  const { target, distance } = FRAMING[model];
  return {
    id: `product-${model}-${colorway}-${view}`,
    output: `/assets/images/products/${SLUGS[model]}_${colorway}_${view}.jpg`,
    width: 1200,
    height: 1500,
    kind: "studio",
    subjects: [{ model, colorway, rotationY: view === "front" ? -0.3 : Math.PI + 0.3 }],
    camera: { position: [0, target[1] + 0.25, distance], target, fov: 26 },
  };
}

export const shots: Shot[] = [
  // Products — front per colourway + back for the primary colourway.
  productShot("parka", "void", "front"),
  productShot("parka", "void", "back"),
  productShot("parka", "graphite", "front"),
  productShot("parka", "silver", "front"),
  productShot("hoodie", "void", "front"),
  productShot("hoodie", "void", "back"),
  productShot("hoodie", "graphite", "front"),
  productShot("hoodie", "silver", "front"),
  productShot("trouser", "void", "front"),
  productShot("trouser", "void", "back"),
  productShot("trouser", "graphite", "front"),
  productShot("gilet", "void", "front"),
  productShot("gilet", "void", "back"),
  productShot("gilet", "silver", "front"),

  // Collection key visuals.
  {
    id: "collection-key-01",
    output: "/assets/images/collections/ch01-null-space_key-01.jpg",
    width: 1600,
    height: 2000,
    kind: "hall",
    subjects: [{ model: "parka", colorway: "void", rotationY: -0.45 }],
    camera: { position: [-1.1, -0.9, 7.6], target: [0, 0.2, 0], fov: 30 },
    portal: { position: [0, 0.12, -0.95] },
  },
  {
    id: "collection-key-02",
    output: "/assets/images/collections/ch01-null-space_key-02.jpg",
    width: 1200,
    height: 1500,
    kind: "hall",
    subjects: [{ model: "parka", colorway: "void", rotationY: -0.25 }],
    camera: { position: [0.55, 1.0, 2.6], target: [0, 0.78, 0.15], fov: 30 },
    scan: 0.3,
    portal: { position: [0, 0.12, -0.95] },
  },

  // Lookbook — full looks (top + trouser) and details.
  look("01", [
    { model: "parka", colorway: "void", position: [0, LOOK_TOP_Y, 0], rotationY: -0.35 },
    { model: "trouser", colorway: "void", position: TROUSER_UNDER_TOP, rotationY: -0.35 },
  ]),
  look("02", [
    { model: "hoodie", colorway: "graphite", position: [0, LOOK_TOP_Y, 0], rotationY: 0.4 },
    { model: "trouser", colorway: "graphite", position: TROUSER_UNDER_TOP, rotationY: 0.4 },
  ]),
  look("03", [
    { model: "gilet", colorway: "silver", position: [0, LOOK_TOP_Y, 0], rotationY: -0.25 },
    { model: "trouser", colorway: "void", position: TROUSER_UNDER_TOP, rotationY: -0.25 },
  ]),
  {
    id: "look-04",
    output: "/assets/images/lookbook/ch01-look-04.jpg",
    width: 1200,
    height: 1600,
    kind: "hall",
    subjects: [{ model: "parka", colorway: "silver", rotationY: 0.5 }],
    camera: { position: [0.6, -1.2, 7.4], target: [0, 0.15, 0], fov: 30 },
    portal: { position: [0, 0.12, -0.95] },
  },
  {
    id: "look-05",
    output: "/assets/images/lookbook/ch01-look-05.jpg",
    width: 1200,
    height: 1600,
    kind: "hall",
    subjects: [{ model: "parka", colorway: "void", rotationY: -0.15 }],
    camera: { position: [0.42, 0.5, 2.1], target: [0.04, 0.42, 0.35], fov: 26 },
    portal: { position: [0, 0.12, -0.95] },
  },

  // Campaign film poster — the lineup.
  {
    id: "campaign-film-poster",
    output: "/assets/images/campaigns/ch01-signal_film-poster.jpg",
    width: 2400,
    height: 1350,
    kind: "hall",
    subjects: [
      { model: "hoodie", colorway: "graphite", position: [-2.6, 0.05, 0.4], rotationY: 0.35 },
      { model: "parka", colorway: "void", rotationY: 0 },
      { model: "gilet", colorway: "silver", position: [2.6, 0.2, 0.4], rotationY: -0.35 },
    ],
    camera: { position: [0, 0.1, 11.5], target: [0, 0.1, 0], fov: 30 },
    portal: { position: [0, 0.12, -0.95] },
    rimTargets: [
      [-2.6, 0.05, 0.4],
      [0, 0, 0],
      [2.6, 0.2, 0.4],
    ],
  },

  // Hero posters: the live hero scene in its composed state (static fallback).
  {
    id: "hero-poster-desktop",
    output: "/assets/images/hero/hero-poster_desktop.jpg",
    width: 2400,
    height: 1350,
    kind: "hero",
  },
  {
    id: "hero-poster-mobile",
    output: "/assets/images/hero/hero-poster_mobile.jpg",
    width: 1080,
    height: 1920,
    kind: "hero",
  },
];

function look(n: string, subjects: StudioSubject[]): SceneShot {
  return {
    id: `look-${n}`,
    output: `/assets/images/lookbook/ch01-look-${n}.jpg`,
    width: 1200,
    height: 1600,
    kind: "hall",
    subjects,
    camera: { position: [0, 0.2, 10.6], target: [0, -0.07, 0], fov: 26 },
    portal: { position: [0, 0.95, -1.4], scale: 1.25 },
    rimTargets: [
      [0, 0.55, 0],
      [0, -1.1, 0],
    ],
  };
}

export function getShot(id: string): Shot | undefined {
  return shots.find((shot) => shot.id === id);
}
