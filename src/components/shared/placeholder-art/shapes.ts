import type { PlaceholderShape } from "@/types/media";

/**
 * Tech-pack flat geometry for placeholder imagery (DESIGN.md §9 "Placeholder art", D-018).
 * Canvas: 400 × 500 (4:5, the product image ratio). Hand-authored line drawings — no brand marks.
 *
 * `outline` is the closed silhouette (tinted with the variant colour); `lines` are seams, pockets
 * and trims; `hidden` are dashed construction lines (centre lines, hidden edges).
 */
export interface FlatView {
  outline: string;
  lines: string[];
  hidden?: string[];
}

type Segment = readonly [x1: number, y1: number, x2: number, y2: number];

export interface ShapeGeometry {
  front: FlatView;
  back: FlatView;
  /** `mirror` = the side view is the front view flipped (shoes: medial vs lateral). */
  side: FlatView | "mirror";
  /** Region of the front view the `detail` image zooms into (x, y, w, h; keep 4:5). */
  detail: readonly [x: number, y: number, w: number, h: number];
  /** Measurement lines on the front view: A = width, B = height/length. */
  dims: { a: Segment; b: Segment };
}

const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0`;

/** Short vertical knit ribs between two x positions. */
const ribs = (x1: number, x2: number, y1: number, y2: number, step: number) =>
  Array.from(
    { length: Math.floor((x2 - x1) / step) - 1 },
    (_, i) => `M${x1 + step * (i + 1)} ${y1} L${x1 + step * (i + 1)} ${y2}`,
  );

/** Sole lugs: a zigzag along the bottom edge. */
const lugs = (x1: number, x2: number, y: number, size: number) => {
  let d = `M${x1} ${y}`;
  for (let x = x1; x + size * 2 <= x2; x += size * 2) d += ` l${size} ${-size} l${size} ${size}`;
  return d;
};

const HOODIE_BODY =
  "C148 70 170 42 200 40 C230 42 252 70 250 110 L295 124 L356 330 L361 362 L322 369 L283 206 L279 410 L279 440 L121 440 L121 410 L117 206 L78 369 L39 362 L44 330 L105 124 Z";
const HOODIE_COMMON = [
  "M105 124 L117 206",
  "M295 124 L283 206",
  "M45 336 L84 343",
  "M355 336 L316 343",
  "M121 410 L279 410",
];

const TEE_BODY =
  "L292 108 L340 176 L306 206 L276 182 L278 420 L122 420 L124 182 L94 206 L60 176 L108 108 Z";
const TEE_COMMON = [
  "M108 108 L124 182",
  "M292 108 L276 182",
  "M67 169 L100 198",
  "M333 169 L300 198",
  "M122 405 L278 405",
];

const JACKET_OUTLINE =
  "M165 100 L168 66 L232 66 L235 100 L300 118 L358 338 L362 372 L320 378 L282 200 L285 445 L115 445 L118 200 L80 378 L38 372 L42 338 L100 118 Z";
const JACKET_COMMON = [
  "M100 118 L118 200",
  "M300 118 L282 200",
  "M44 345 L86 352",
  "M356 345 L314 352",
];

const GILET_OUTLINE =
  "M165 100 L168 64 L232 64 L235 100 L292 116 C282 150 280 182 286 214 L288 420 L112 420 L114 214 C120 182 118 150 108 116 Z";
/** Horizontal quilting baffles between the armholes and the hem. */
const baffles = (x1: number, x2: number, from: number, to: number, step: number) =>
  Array.from(
    { length: Math.floor((to - from) / step) + 1 },
    (_, i) => `M${x1} ${from + i * step} L${x2} ${from + i * step}`,
  );

const PANTS_OUTLINE =
  "M120 40 L280 40 L280 62 L296 250 L302 460 L215 460 L205 178 Q200 170 195 178 L185 460 L98 460 L104 250 L120 62 Z";
const PANTS_COMMON = [
  "M120 62 L280 62",
  "M140 40 L140 62",
  "M175 40 L175 62",
  "M225 40 L225 62",
  "M260 40 L260 62",
  "M99 440 L186 440",
  "M214 440 L301 440",
];

const CAP_CROWN = "M105 300 C105 180 295 180 295 300";
const CAP_SEAMS = [
  "M200 192 L200 306",
  "M200 192 C172 214 156 254 150 304",
  "M200 192 C228 214 244 254 250 304",
  circle(200, 190, 4),
];

const BEANIE_OUTLINE = "M118 330 C110 170 290 170 282 330 L286 350 L114 350 Z";
const BEANIE_COMMON = ["M114 292 L286 292", ...ribs(114, 286, 296, 346, 12)];

const BAG_OUTLINE =
  "M110 250 Q110 230 130 230 L270 230 Q290 230 290 250 L290 360 Q290 380 270 380 L130 380 Q110 380 110 360 Z";
const BAG_STRAP = ["M130 232 C125 90 275 90 270 232", "M144 232 C140 108 260 108 256 232"];

const SNEAKER_OUTLINE =
  "M70 362 C68 318 82 292 112 282 L152 272 C172 270 186 276 196 286 L252 300 C292 310 330 322 346 346 L352 360 C357 372 353 386 340 389 L76 389 C64 389 58 374 62 362 Z";

const BOOT_OUTLINE =
  "M100 140 L190 140 L196 300 C232 310 300 322 336 346 L344 362 C350 374 346 394 332 398 L94 398 C84 398 80 380 86 362 L96 360 Z";

export const shapes: Record<PlaceholderShape, ShapeGeometry> = {
  hoodie: {
    front: {
      outline: `M150 110 ${HOODIE_BODY}`,
      lines: [
        ...HOODIE_COMMON,
        "M168 112 C176 142 224 142 232 112",
        "M168 112 C170 80 184 62 200 60 C216 62 230 80 232 112",
        "M186 136 L184 194",
        "M214 136 L216 194",
        "M150 300 L250 300 L266 378 L134 378 Z",
      ],
      hidden: ["M200 142 L200 440"],
    },
    back: {
      outline: `M150 110 ${HOODIE_BODY}`,
      lines: [...HOODIE_COMMON, "M200 40 L200 118", "M150 110 C175 124 225 124 250 110"],
      hidden: ["M200 124 L200 440"],
    },
    side: {
      outline:
        "M176 124 C160 96 166 56 205 45 C242 38 264 72 258 116 L264 140 L270 410 L270 440 L138 440 L138 410 L142 300 L150 150 Z",
      lines: [
        "M176 124 C170 100 176 70 200 60",
        "M200 132 C222 142 232 178 234 220 L244 378 L204 386 L194 226 C192 190 196 160 200 132 Z",
        "M201 360 L242 352",
        "M172 128 L168 188",
        "M138 410 L270 410",
        "M142 300 L176 300 L180 378",
      ],
    },
    detail: [120, 250, 160, 200],
    dims: { a: [117, 470, 283, 470], b: [385, 110, 385, 440] },
  },

  tshirt: {
    front: {
      outline: `M165 92 C180 112 220 112 235 92 ${TEE_BODY}`,
      lines: [...TEE_COMMON, "M171 95 C184 120 216 120 229 95"],
      hidden: ["M200 112 L200 420"],
    },
    back: {
      outline: `M165 92 C185 100 215 100 235 92 ${TEE_BODY}`,
      lines: [...TEE_COMMON, "M193 100 L207 100 L207 112 L193 112 Z"],
      hidden: ["M200 100 L200 420"],
    },
    side: {
      outline: "M172 96 C185 92 205 90 222 96 L236 160 L240 420 L156 420 L158 160 Z",
      lines: [
        "M182 102 C206 106 226 124 236 152 L214 192 L188 182",
        "M216 186 L232 160",
        "M157 405 L240 405",
      ],
    },
    detail: [130, 70, 140, 175],
    dims: { a: [124, 455, 276, 455], b: [375, 92, 375, 420] },
  },

  jacket: {
    front: {
      outline: JACKET_OUTLINE,
      lines: [
        ...JACKET_COMMON,
        "M165 100 C185 108 215 108 235 100",
        "M200 66 L200 445",
        "M207 100 L207 445",
        "M222 168 L262 160",
        "M130 320 L185 320 L185 380 L130 380 Z",
        "M130 337 L185 337",
        "M215 320 L270 320 L270 380 L215 380 Z",
        "M215 337 L270 337",
        circle(132, 436, 4),
        circle(268, 436, 4),
      ],
    },
    back: {
      outline: JACKET_OUTLINE,
      lines: [...JACKET_COMMON, "M168 66 C190 78 210 78 232 66", "M109 160 L291 160"],
      hidden: ["M200 160 L200 445"],
    },
    side: {
      outline: "M175 104 L178 66 L218 64 L226 104 L240 130 L246 445 L150 445 L154 130 Z",
      lines: [
        "M196 110 C222 118 236 150 240 200 L252 382 L212 390 L200 210 C196 170 194 140 196 110 Z",
        "M178 66 L218 64",
        "M214 360 L250 354",
        "M150 320 L172 320 L172 380 L150 380",
      ],
    },
    detail: [150, 50, 150, 188],
    dims: { a: [118, 475, 282, 475], b: [385, 66, 385, 445] },
  },

  gilet: {
    front: {
      outline: GILET_OUTLINE,
      lines: [
        "M165 100 C185 108 215 108 235 100",
        "M200 64 L200 420",
        ...baffles(116, 284, 160, 400, 48),
        circle(130, 412, 4),
        circle(270, 412, 4),
      ],
    },
    back: {
      outline: GILET_OUTLINE,
      lines: ["M168 64 C190 76 210 76 232 64", ...baffles(116, 284, 136, 400, 48)],
      hidden: ["M200 76 L200 420"],
    },
    side: {
      outline: "M178 104 L180 64 L220 62 L226 104 L238 130 L244 420 L156 420 L160 130 Z",
      lines: ["M180 64 L220 62", ...baffles(160, 240, 160, 400, 48)],
    },
    detail: [140, 50, 120, 150],
    dims: { a: [114, 450, 286, 450], b: [330, 64, 330, 420] },
  },

  pants: {
    front: {
      outline: PANTS_OUTLINE,
      lines: [
        ...PANTS_COMMON,
        circle(200, 51, 3),
        "M210 62 L210 138 Q210 156 200 164",
        "M128 62 Q142 96 168 100",
        "M272 62 Q258 96 232 100",
        "M106 240 L158 240 L158 318 L106 318 Z",
        "M106 258 L158 258",
        "M242 240 L294 240 L294 318 L242 318 Z",
        "M242 258 L294 258",
        "M118 345 Q140 352 165 346",
        "M282 345 Q260 352 235 346",
      ],
    },
    back: {
      outline: PANTS_OUTLINE,
      lines: [
        ...PANTS_COMMON,
        "M121 92 L200 110 L279 92",
        "M200 62 L200 172",
        "M138 120 L186 120 L184 170 L140 170 Z",
        "M138 132 L186 132",
        "M214 120 L262 120 L260 170 L216 170 Z",
        "M214 132 L262 132",
      ],
    },
    side: {
      outline: "M168 40 L236 40 L240 62 L250 250 L256 460 L160 460 L162 250 L164 62 Z",
      lines: [
        "M164 62 L240 62",
        "M168 62 Q176 90 192 96",
        "M180 240 L232 240 L232 318 L180 318 Z",
        "M180 258 L232 258",
        "M161 345 Q176 352 192 346",
        "M160 440 L256 440",
      ],
      hidden: ["M206 62 L206 460"],
    },
    detail: [90, 200, 120, 150],
    dims: { a: [120, 24, 280, 24], b: [330, 40, 330, 460] },
  },

  cap: {
    front: {
      outline: `${CAP_CROWN} C300 314 294 332 278 336 C240 346 160 346 122 336 C106 332 100 314 105 300 Z`,
      lines: [
        ...CAP_SEAMS,
        "M105 300 C150 316 250 316 295 300",
        circle(162, 240, 2.5),
        circle(238, 240, 2.5),
        "M126 326 C165 336 235 336 274 326",
      ],
    },
    back: {
      outline: `${CAP_CROWN} Z`,
      lines: [...CAP_SEAMS, "M165 300 Q200 258 235 300", "M160 296 L240 296 L240 308 L160 308 Z"],
      hidden: ["M100 300 C150 330 250 330 300 300"],
    },
    side: {
      outline:
        "M110 300 C110 200 160 185 205 185 C250 185 278 220 285 300 L352 306 C356 318 340 324 320 322 L110 312 Z",
      lines: [
        "M110 300 L285 300",
        "M205 185 C200 230 196 270 196 300",
        circle(240, 238, 2.5),
        "M288 308 L345 313",
      ],
    },
    detail: [140, 170, 120, 150],
    dims: { a: [105, 385, 295, 385], b: [335, 186, 335, 346] },
  },

  beanie: {
    front: {
      outline: BEANIE_OUTLINE,
      lines: [...BEANIE_COMMON, "M186 305 L214 305 L214 326 L186 326 Z"],
      hidden: ["M200 190 L200 292"],
    },
    back: {
      outline: BEANIE_OUTLINE,
      lines: [...BEANIE_COMMON, "M200 188 L200 292"],
    },
    side: {
      outline: BEANIE_OUTLINE,
      lines: BEANIE_COMMON,
      hidden: ["M160 200 C180 240 186 270 188 292"],
    },
    detail: [140, 270, 120, 150],
    dims: { a: [114, 380, 286, 380], b: [320, 186, 320, 350] },
  },

  bag: {
    front: {
      outline: BAG_OUTLINE,
      lines: [
        ...BAG_STRAP,
        "M122 256 L278 256",
        "M262 256 L266 274 L258 274 Z",
        "M140 290 L260 290 L260 352 L140 352 Z",
        "M178 116 L198 108 L201 120 L181 128 Z",
      ],
    },
    back: {
      outline: BAG_OUTLINE,
      lines: [...BAG_STRAP, "M130 270 L270 270", "M130 310 L270 310", "M130 350 L270 350"],
    },
    side: {
      outline:
        "M180 240 Q180 230 190 230 L210 230 Q220 230 220 240 L222 370 Q222 380 212 380 L188 380 Q178 380 178 370 Z",
      lines: ["M196 232 L200 80", "M204 232 L208 80", "M180 256 L220 256"],
    },
    detail: [200, 220, 100, 125],
    dims: { a: [110, 410, 290, 410], b: [320, 230, 320, 380] },
  },

  sneaker: {
    front: {
      outline: SNEAKER_OUTLINE,
      lines: [
        "M64 362 L352 360",
        "M62 376 L355 374",
        "M160 274 C164 250 188 248 196 286",
        "M196 286 C220 296 240 306 262 312",
        "M202 296 l10 -8",
        "M216 300 l10 -8",
        "M230 304 l10 -8",
        "M244 308 l10 -8",
        "M300 316 C306 336 312 350 318 361",
        "M118 282 C104 300 100 330 104 361",
        "M130 340 C190 326 250 330 300 344",
        "M84 292 L76 276 L88 274 L94 288",
      ],
    },
    back: {
      outline: "M158 378 C150 320 156 262 200 252 C244 262 250 320 242 378 L248 390 L152 390 Z",
      lines: [
        "M152 378 L248 378",
        "M200 252 L200 290",
        "M192 252 L194 236 L206 236 L208 252",
        "M162 330 C180 320 220 320 238 330",
      ],
    },
    side: "mirror",
    detail: [180, 240, 120, 150],
    dims: { a: [58, 420, 357, 420], b: [380, 272, 380, 389] },
  },

  boot: {
    front: {
      outline: BOOT_OUTLINE,
      lines: [
        "M86 362 L344 362",
        "M92 384 L340 384",
        lugs(100, 330, 398, 6),
        "M100 158 L190 158",
        "M100 140 L94 122 L108 122 L110 140",
        "M186 176 L198 176",
        "M187 206 L199 206",
        "M188 236 L200 236",
        "M189 266 L201 266",
        "M290 326 C300 340 306 352 308 362",
        "M98 300 C130 300 150 320 150 362",
      ],
    },
    back: {
      outline: "M160 388 L158 150 L242 150 L240 388 L248 400 L152 400 Z",
      lines: ["M192 150 L192 130 L208 130 L208 150", "M158 168 L242 168", "M152 388 L248 388"],
      hidden: ["M200 168 L200 388"],
    },
    side: "mirror",
    detail: [150, 140, 100, 125],
    dims: { a: [82, 432, 346, 432], b: [375, 140, 375, 398] },
  },
};
