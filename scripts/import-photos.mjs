/**
 * Downloads the Pexels sample photography and cuts it into catalogue crops (ASSETS.md §6).
 * Usage: node scripts/import-photos.mjs [cacheDir]
 *
 * Crop spec: `cx`/`cy` = centre as a fraction of the source; `w` = crop width as a fraction of the
 * source width (height follows from the output aspect). `pad: true` keeps the whole frame and
 * extends the plain backdrop instead of cropping.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const cache = process.argv[2] ?? join(tmpdir(), "nova-photo-cache");
const IMG = join(root, "public/assets/images");

const PORTRAIT = { width: 1200, height: 1500 };
const TALL = { width: 1200, height: 1600 };
const WIDE = { width: 2000, height: 1250 };

const p = (slug, color, view) => `products/${slug}_${color}_${view}.jpg`;

/** [pexels id, output path, crop, output size?] */
const shots = [
  // Jackets
  [7760027, p("n01-drape-trench-coat", "camel", "front"), { cx: 0.5, cy: 0.55, w: 1 }],
  [7760027, p("n01-drape-trench-coat", "camel", "detail"), { cx: 0.55, cy: 0.72, w: 0.55 }],
  [5424917, p("n02-belted-cotton-trench", "camel", "front"), { cx: 0.5, cy: 0.45, w: 1 }],
  [5424917, p("n02-belted-cotton-trench", "camel", "detail"), { cx: 0.5, cy: 0.5, w: 0.5 }],
  [16428589, p("n03-denim-chore-jacket", "indigo", "front"), { cx: 0.5, cy: 0.38, w: 0.8 }],
  [16428589, p("n03-denim-chore-jacket", "indigo", "detail"), { cx: 0.5, cy: 0.36, w: 0.42 }],
  [6044973, p("n04-long-down-puffer", "black", "front"), { cx: 0.62, cy: 0.52, w: 0.8 }],
  [6045058, p("n04-long-down-puffer", "black", "lifestyle"), { cx: 0.5, cy: 0.55, w: 0.85 }],
  [10153584, p("n05-cream-car-coat", "cream", "front"), { cx: 0.5, cy: 0.42, w: 1 }],
  [10153584, p("n05-cream-car-coat", "cream", "detail"), { cx: 0.5, cy: 0.28, w: 0.6 }],
  [14577586, p("n06-camel-wool-coat", "sand", "front"), { cx: 0.33, cy: 0.36, w: 0.66 }],

  // Hoodies
  [9594679, p("n07-garment-dyed-hoodie", "sage", "front"), { cx: 0.63, cy: 0.55, w: 0.7 }],
  [9594679, p("n07-garment-dyed-hoodie", "blush", "front"), { cx: 0.27, cy: 0.55, w: 0.55 }],
  [9594667, p("n07-garment-dyed-hoodie", "sage", "detail"), { cx: 0.55, cy: 0.5, w: 0.45 }],
  [8217544, p("n08-heavyweight-hoodie", "white", "back"), { cx: 0.5, cy: 0.5, w: 0.533 }],
  [8217544, p("n08-heavyweight-hoodie", "white", "detail"), { cx: 0.5, cy: 0.42, w: 0.3 }],
  [6311603, p("n09-marl-fleece-hoodie", "grey", "back"), { cx: 0.47, cy: 0.5, w: 0.533 }],
  [6311231, p("n09-marl-fleece-hoodie", "grey", "front"), { cx: 0.45, cy: 0.62, w: 0.4 }],
  [6311056, p("n10-sand-loopback-hoodie", "sand", "back"), { cx: 0.5, cy: 0.55, w: 1 }],
  [6311056, p("n10-sand-loopback-hoodie", "sand", "detail"), { cx: 0.5, cy: 0.5, w: 0.55 }],

  // T-shirts
  [11671964, p("n11-white-crew-tee", "white", "front"), { cx: 0.46, cy: 0.5, w: 0.533 }],
  [12039633, p("n11-white-crew-tee", "white", "lifestyle"), { cx: 0.5, cy: 0.5, w: 0.533 }],
  [8532616, p("n12-black-crew-tee", "black", "front"), { cx: 0.5, cy: 0.5, w: 0.533 }],
  [8532638, p("n12-black-crew-tee", "black", "detail"), { cx: 0.5, cy: 0.5, w: 0.533 }],
  [9558233, p("n13-oversized-black-tee", "black", "front"), { cx: 0.55, cy: 0.71, w: 0.636 }],
  [9558898, p("n13-oversized-black-tee", "black", "side"), { cx: 0.55, cy: 0.65, w: 0.373 }],
  [6347888, p("n14-pigment-dyed-tee", "all", "lifestyle"), { cx: 0.3, cy: 0.5, w: 0.533 }],

  // Linen pieces (rail garments: plain studio wall, nothing else in frame)
  [22441317, p("n32-linen-short-sleeve-shirt", "navy", "front"), { cx: 0.5, cy: 0.45, w: 1 }],
  [22441317, p("n32-linen-short-sleeve-shirt", "navy", "detail"), { cx: 0.5, cy: 0.4, w: 0.45 }],
  [22441291, p("n33-linen-overshirt", "ecru", "front"), { cx: 0.5, cy: 0.45, w: 1 }],
  [22441291, p("n33-linen-overshirt", "ecru", "detail"), { cx: 0.5, cy: 0.37, w: 0.42 }],
  [22441276, p("n34-linen-button-vest", "black", "front"), { cx: 0.5, cy: 0.45, w: 1 }],
  [22441276, p("n34-linen-button-vest", "black", "detail"), { cx: 0.5, cy: 0.42, w: 0.42 }],
  [22441278, p("n35-linen-collarless-shirt", "white", "front"), { cx: 0.5, cy: 0.45, w: 1 }],
  [22441278, p("n35-linen-collarless-shirt", "white", "detail"), { cx: 0.5, cy: 0.42, w: 0.42 }],

  // Pants
  [19456445, p("n15-ivory-pleated-trouser", "ivory", "front"), { cx: 0.5, cy: 0.71, w: 0.636 }],
  [18173600, p("n16-wide-leg-trouser", "beige", "front"), { cx: 0.5, cy: 0.75, w: 0.548 }],
  [6764143, p("n17-indigo-straight-jean", "indigo", "front"), { cx: 0.5, cy: 0.58, w: 1 }],
  [4210866, p("n18-washed-stack-jean", "denim", "front"), { cx: 0.5, cy: 0.66, w: 0.9 }],
  [14577586, p("n19-slim-blue-jean", "denim", "front"), { cx: 0.73, cy: 0.74, w: 0.44 }],

  // Shoes
  [292998, p("n20-navy-derby", "navy", "front"), { cx: 0.37, cy: 0.5, w: 0.533 }],
  [5669253, p("n21-cap-toe-oxford", "cognac", "front"), { cx: 0.36, cy: 0.55, w: 0.533 }],
  [17975089, p("n22-penny-loafer", "black", "front"), { cx: 0.5, cy: 0.62, w: 0.4 }],
  [2112753, p("n23-patent-lace-up-boot", "black", "front"), { cx: 0.5, cy: 0.41, w: 0.85 }],
  [19456445, p("n31-studio-sneaker", "white", "front"), { cx: 0.5, cy: 0.9, w: 0.5 }],

  // Accessories
  [6786665, p("n24-canvas-tote", "black", "front"), { cx: 0.5, cy: 0.6, w: 1 }],
  [1152077, p("n25-buckle-satchel", "cognac", "front"), { pad: true }],
  [13525167, p("n26-top-handle-bag", "black", "front"), { cx: 0.5, cy: 0.38, w: 0.3 }],
  [13525167, p("n26-top-handle-bag", "cognac", "front"), { cx: 0.26, cy: 0.71, w: 0.3 }],
  [13525167, p("n26-top-handle-bag", "sage", "front"), { cx: 0.64, cy: 0.72, w: 0.3 }],
  [27353350, p("n27-acetate-cat-eye-sunglasses", "all", "lifestyle"), { cx: 0.5, cy: 0.6, w: 1 }],
  [6654763, p("n28-bridle-leather-belt", "cognac", "front"), { cx: 0.42, cy: 0.5, w: 0.533 }],
  [9603489, p("n29-drawstring-pouch", "ecru", "front"), { cx: 0.73, cy: 0.5, w: 0.606 }],
  [14577586, p("n30-quilted-clutch", "ecru", "front"), { cx: 0.17, cy: 0.8, w: 0.34 }],

  // Editorial
  [14577586, "editorial/shop-the-look.jpg", { full: true, max: 2000 }, "raw"],
  [1684912, "lookbook/look-01.jpg", { cx: 0.5, cy: 0.55, w: 1 }, TALL],
  [5432169, "lookbook/look-02.jpg", { cx: 0.5, cy: 0.5, w: 1 }, PORTRAIT],
  [10153584, "lookbook/look-03.jpg", { cx: 0.5, cy: 0.5, w: 1 }, TALL],
  [19456445, "lookbook/look-04.jpg", { cx: 0.5, cy: 0.6, w: 0.85 }, TALL],
  [9968414, "lookbook/look-05.jpg", { cx: 0.5, cy: 0.55, w: 1 }, TALL],
  [5706275, "editorial/rail-neutrals.jpg", { cx: 0.5, cy: 0.62, w: 1 }, PORTRAIT],
  [3965545, "editorial/atelier.jpg", { cx: 0.5, cy: 0.5, w: 1 }, WIDE],
];

function download(id) {
  mkdirSync(cache, { recursive: true });
  const file = join(cache, `${id}.jpg`);
  if (existsSync(file) && statSync(file).size > 5000) return file;
  const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=3600`;
  execFileSync("curl", ["-s", "-f", "-L", "--retry", "3", "-m", "120", "-o", file, url]);
  return file;
}

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

// ONLY=<text> re-imports just the shots whose output path contains the text (and skips the hero).
const only = process.env.ONLY;

for (const [id, out, crop, size = PORTRAIT] of shots) {
  if (only && !out.includes(only)) continue;
  const source = download(id);
  const target = join(IMG, out);
  mkdirSync(dirname(target), { recursive: true });
  const { width: W, height: H } = await sharp(source).metadata();
  let pipeline = sharp(source);

  if (crop.full) {
    pipeline = pipeline.resize({ width: crop.max, height: crop.max, fit: "inside" });
  } else if (crop.pad) {
    const extra = Math.max(0, Math.round((W * size.height) / size.width - H));
    pipeline = pipeline
      .extend({
        top: Math.floor(extra / 2),
        bottom: Math.ceil(extra / 2),
        extendWith: "copy",
      })
      .resize(size.width, size.height);
  } else {
    let w = Math.round(crop.w * W);
    let h = Math.round((w * size.height) / size.width);
    if (h > H) {
      h = H;
      w = Math.round((h * size.width) / size.height);
    }
    const left = clamp(Math.round(crop.cx * W - w / 2), 0, W - w);
    const top = clamp(Math.round(crop.cy * H - h / 2), 0, H - h);
    pipeline = pipeline.extract({ left, top, width: w, height: h }).resize(size.width, size.height);
  }

  await pipeline.jpeg({ quality: 82, mozjpeg: true }).toFile(target);
  console.log(`${id} → ${out}`);
}

/**
 * Hero cut-out: the source has a plain studio wall, so a flood fill from the frame edges through
 * pale, low-saturation pixels isolates the figure without any ML. Output is a transparent WebP.
 */
if (!only) {
  const source = download(7760027);
  const base = sharp(source).resize({ width: 2600, height: 2600, fit: "inside" });
  const { width: W0, height: H0 } = await base
    .clone()
    .toBuffer({ resolveWithObject: true })
    .then((r) => r.info);
  const height = Math.round(H0 * 0.97); // drops the strip of floor along the bottom
  const { data, info } = await base
    .clone()
    .extract({ left: 0, top: 0, width: W0, height })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const isWall = (i) => {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    return Math.max(r, g, b) - Math.min(r, g, b) < 18 && (r + g + b) / 3 > 165;
  };
  const seen = new Uint8Array(W * H);
  const stack = [];
  const push = (x, y) => {
    const k = y * W + x;
    if (x < 0 || y < 0 || x >= W || y >= H || seen[k] || !isWall(k * 4)) return;
    seen[k] = 1;
    stack.push(k);
  };
  for (let x = 0; x < W; x++) {
    push(x, 0);
    push(x, H - 1);
  }
  for (let y = 0; y < H; y++) {
    push(0, y);
    push(W - 1, y);
  }
  while (stack.length) {
    const k = stack.pop();
    const x = k % W;
    const y = (k - x) / W;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  const mask = Buffer.alloc(W * H);
  for (let k = 0; k < W * H; k++) mask[k] = seen[k] ? 0 : 255;
  const soft = await sharp(mask, { raw: { width: W, height: H, channels: 1 } })
    .blur(1.4)
    .linear(1.5, -96)
    .extractChannel(0)
    .raw()
    .toBuffer();
  console.log(
    `wall ${seen.reduce((a, v) => a + v, 0) / (W * H)}, mask bytes ${soft.length} of ${W * H}`,
  );
  for (let k = 0; k < W * H; k++) data[k * 4 + 3] = soft[k];

  // The coat is cut by the right edge of the source. Pull the skirt outwards into a swept hem so
  // the figure can stand in the centre of the frame.
  const OUT_W = 2400;
  const out = Buffer.alloc(OUT_W * H * 4);
  const X0 = Math.floor(W * 0.88);
  const SPLIT = H * 0.74;
  const smooth = (a, b, v) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const sample = (x, y, c) => {
    const x0 = Math.min(W - 1, Math.max(0, Math.floor(x)));
    const y0 = Math.min(H - 1, Math.max(0, Math.floor(y)));
    const x1 = Math.min(W - 1, x0 + 1);
    const y1 = Math.min(H - 1, y0 + 1);
    const fx = x - x0;
    const fy = y - y0;
    const at = (px, py) => data[(py * W + px) * 4 + c];
    return (
      (at(x0, y0) * (1 - fx) + at(x1, y0) * fx) * (1 - fy) +
      (at(x0, y1) * (1 - fx) + at(x1, y1) * fx) * fy
    );
  };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < OUT_W; x++) {
      let sx = x;
      let sy = y;
      let shape = 1;
      if (y >= SPLIT && x >= X0) {
        const t = (x - X0) / (OUT_W - X0);
        sx = X0 + (W - 1 - X0) * Math.pow(t, 0.72);
        sy = y + H * 0.05 * t * t;
        const top =
          H * (0.775 - 0.02 * Math.sin(Math.PI * Math.min(t * 1.6, 1)) + 0.245 * t ** 2.2);
        shape = smooth(top, top + 5, y) * (1 - smooth(0.93, 1, t));
      } else if (x >= W) {
        shape = 0;
      } else if (y < SPLIT) {
        // Soften the cuff where the source frame cuts it.
        shape = 1 - smooth(W - 26, W - 1, x);
      }
      const o = (y * OUT_W + x) * 4;
      for (let c = 0; c < 3; c++) out[o + c] = sample(sx, Math.min(sy, H - 1), c);
      out[o + 3] = shape === 0 ? 0 : sample(sx, Math.min(sy, H - 1), 3) * shape;
    }
  }
  mkdirSync(join(IMG, "hero"), { recursive: true });
  await sharp(out, { raw: { width: OUT_W, height: H, channels: 4 } })
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile(join(IMG, "hero/hero-figure.webp"));
  console.log(`hero figure ${OUT_W}×${H}`);
}
