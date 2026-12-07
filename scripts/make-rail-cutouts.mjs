/**
 * Cuts the real garment photographs out of their backdrops and normalises them for the product
 * page's clothes rail (ASSETS.md section 8, D-033). No model and no library beyond `sharp`: the
 * backdrop is found by colour distance from a smooth surface fitted to the frame's border and
 * flood-filled from the edges (like the hero cut-out in import-photos.mjs), or by darkness for a
 * black garment on a bright wall. Photographed hangers, wires and anything that is not the garment
 * are removed with the `cuts` of `rail-landmarks.json`.
 *
 * Usage: node scripts/make-rail-cutouts.mjs [--only <slug>] [--qa <dir>] [--work]
 *   --qa <dir>   also writes the QA contact sheet (each cut-out on ivory, ink and mid grey, with
 *                200% and 300% crops) and masks into <dir>
 *   --work       writes the gridded working images into <dir> (to pick landmarks) and stops
 *
 * Output: public/assets/images/rail/<slug>_front.webp, 800 x 1240 px, alpha, at most 150 KB. The
 * canvas is 4x the component's 200 x 310 viewBox: collar apex at (100, 34), shoulders scaled to the
 * garment's shoulder width, kept inside x 12-188 and y 24-304. Never recolours, never invents a
 * back or side view.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(root, "public/assets/images/rail");
const cache = join(tmpdir(), "nova-photo-cache");

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const only = option("--only");
const qaDir = option("--qa");

/** Canvas pixels per component viewBox unit: 4x, so a piece stays sharp at 2x device pixels. */
const K = 4;
const CANVAS_W = 200 * K;
const CANVAS_H = 310 * K;
const APEX = [100 * K, 34 * K];
/** Safe area in viewBox units: x 5-195, y 24-308. */
const SAFE = { left: 5 * K, right: 195 * K, bottom: 308 * K };
/** Shoulder width in component units per garment (spec). Scaled x2 on the canvas. */
const SHOULDER_UNITS = { tee: 132, knit: 132, hoodie: 132, shirt: 132, jacket: 142, coat: 146 };
const MAX_LEVEL_DEGREES = 6;
const MAX_BYTES = 150 * 1024;

const config = JSON.parse(readFileSync(join(root, "scripts/rail-landmarks.json"), "utf8"));

// ---------------------------------------------------------------------------------------------
// Source
// ---------------------------------------------------------------------------------------------

function download(id) {
  mkdirSync(cache, { recursive: true });
  const file = join(cache, `${id}.jpg`);
  if (existsSync(file) && statSync(file).size > 5000) return file;
  const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=3600`;
  execFileSync("curl", ["-s", "-f", "-L", "--retry", "3", "-m", "120", "-o", file, url]);
  return file;
}

/** The working image: the Pexels photograph cropped to `crop` (fractions) and resized to `width`. */
async function loadWorking(piece) {
  const file = download(piece.pexels);
  const meta = await sharp(file).metadata();
  const [x0, y0, x1, y1] = piece.crop ?? [0, 0, 1, 1];
  const left = Math.round(x0 * meta.width);
  const top = Math.round(y0 * meta.height);
  const width = Math.round((x1 - x0) * meta.width);
  const height = Math.round((y1 - y0) * meta.height);
  const { data, info } = await sharp(file)
    .extract({ left, top, width, height })
    .resize({ width: piece.width ?? 1200 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { rgb: data, W: info.width, H: info.height };
}

// ---------------------------------------------------------------------------------------------
// Colour
// ---------------------------------------------------------------------------------------------

const LIN = new Float32Array(256).map((_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});
const labF = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);

/** CIE Lab planes (D65) for an RGB buffer. */
function toLab(rgb, N) {
  const L = new Float32Array(N);
  const A = new Float32Array(N);
  const B = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = LIN[rgb[i * 3]];
    const g = LIN[rgb[i * 3 + 1]];
    const b = LIN[rgb[i * 3 + 2]];
    const x = labF((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
    const y = labF(0.2126 * r + 0.7152 * g + 0.0722 * b);
    const z = labF((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
    L[i] = 116 * y - 16;
    A[i] = 500 * (x - y);
    B[i] = 200 * (y - z);
  }
  return { L, A, B };
}

// ---------------------------------------------------------------------------------------------
// Mask
// ---------------------------------------------------------------------------------------------

/** Solves the small normal equations of a least-squares fit (Gauss-Jordan). */
function solve(M, v) {
  const n = v.length;
  const a = M.map((row, i) => [...row, v[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    [a[c], a[p]] = [a[p], a[c]];
    const d = a[c][c] || 1e-9;
    for (let k = c; k <= n; k++) a[c][k] /= d;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = a[r][c];
      for (let k = c; k <= n; k++) a[r][k] -= f * a[c][k];
    }
  }
  return a.map((row) => row[n]);
}

const basis = (x, y) => [1, x, y, x * x, x * y, y * y];

/** A smooth (quadratic) surface per Lab channel, fitted to the pixels in `seed`. */
function fitSurface(planes, seed, W, H) {
  const idx = [];
  for (let i = 0; i < seed.length; i++) if (seed[i]) idx.push(i);
  const stride = Math.max(1, Math.floor(idx.length / 20000));
  const coeff = planes.map((plane) => {
    const M = Array.from({ length: 6 }, () => new Array(6).fill(0));
    const v = new Array(6).fill(0);
    for (let k = 0; k < idx.length; k += stride) {
      const i = idx[k];
      const f = basis((i % W) / W, Math.floor(i / W) / H);
      for (let r = 0; r < 6; r++) {
        v[r] += f[r] * plane[i];
        for (let c = 0; c < 6; c++) M[r][c] += f[r] * f[c];
      }
    }
    return solve(M, v);
  });
  return (i) => {
    const f = basis((i % W) / W, Math.floor(i / W) / H);
    return coeff.map((c) => c.reduce((s, ck, k) => s + ck * f[k], 0));
  };
}

function floodFromBorder(candidate, W, H) {
  const seen = new Uint8Array(W * H);
  const stack = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const k = y * W + x;
    if (seen[k] || !candidate[k]) return;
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
  return seen;
}

/** Connected components (4-neighbour) of `mask === value`; returns labels and sizes. */
function components(mask, W, H, value = 1) {
  const label = new Int32Array(W * H);
  const sizes = [0];
  let n = 0;
  const stack = [];
  for (let s = 0; s < W * H; s++) {
    if (label[s] || mask[s] !== value) continue;
    n++;
    let size = 0;
    label[s] = n;
    stack.push(s);
    while (stack.length) {
      const k = stack.pop();
      size++;
      const x = k % W;
      const y = (k - x) / W;
      const nb = [
        x > 0 ? k - 1 : -1,
        x < W - 1 ? k + 1 : -1,
        y > 0 ? k - W : -1,
        y < H - 1 ? k + W : -1,
      ];
      for (const j of nb) {
        if (j >= 0 && !label[j] && mask[j] === value) {
          label[j] = n;
          stack.push(j);
        }
      }
    }
    sizes.push(size);
  }
  return { label, sizes, count: n };
}

/** Chessboard distance to the nearest zero pixel (two-pass chamfer). */
function distance(mask, W, H) {
  const d = new Uint16Array(W * H);
  const BIG = 60000;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (!mask[k]) continue;
      let v = BIG;
      if (x > 0) v = Math.min(v, d[k - 1] + 1);
      if (y > 0) v = Math.min(v, d[k - W] + 1);
      if (x > 0 && y > 0) v = Math.min(v, d[k - W - 1] + 1);
      if (x < W - 1 && y > 0) v = Math.min(v, d[k - W + 1] + 1);
      d[k] = x === 0 || y === 0 ? Math.min(v, 1) : v;
    }
  for (let y = H - 1; y >= 0; y--)
    for (let x = W - 1; x >= 0; x--) {
      const k = y * W + x;
      if (!mask[k]) continue;
      let v = d[k];
      if (x < W - 1) v = Math.min(v, d[k + 1] + 1);
      if (y < H - 1) v = Math.min(v, d[k + W] + 1);
      if (x < W - 1 && y < H - 1) v = Math.min(v, d[k + W + 1] + 1);
      if (x > 0 && y < H - 1) v = Math.min(v, d[k + W - 1] + 1);
      d[k] = v;
    }
  return d;
}

const erode = (mask, W, H, r) => {
  const d = distance(mask, W, H);
  return mask.map((_, k) => (d[k] > r ? 1 : 0));
};
const dilate = (mask, W, H, r) => {
  const inv = mask.map((v) => (v ? 0 : 1));
  const d = distance(inv, W, H);
  return mask.map((_, k) => (d[k] > r ? 0 : 1));
};

function inPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

async function blurredRgb(rgb, W, H, sigma) {
  if (!sigma) return rgb;
  return sharp(rgb, { raw: { width: W, height: H, channels: 3 } })
    .blur(sigma)
    .raw()
    .toBuffer();
}

/** 1 = garment. */
async function computeMask(work, piece) {
  const { rgb, W, H } = work;
  const N = W * H;
  const opts = piece.mask ?? {};
  const smooth = await blurredRgb(rgb, W, H, opts.blur ?? 1.2);
  const lab = toLab(smooth, N);
  let fg = new Uint8Array(N);
  let delta = null;
  let isBackdrop = () => false;

  if (opts.mode === "dark") {
    for (let i = 0; i < N; i++) fg[i] = lab.L[i] < opts.maxL ? 1 : 0;
  } else {
    const band = Math.round(opts.seedBand ?? 0.03 * Math.min(W, H));
    let seed = new Uint8Array(N);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
        const skip = (opts.skipSeed ?? []).some((p) => inPolygon(x, y, p));
        if (edge < band && !skip) seed[y * W + x] = 1;
      }
    const planes = [lab.L, lab.A, lab.B];
    const T = opts.tolerance ?? 10;
    let surface = fitSurface(planes, seed, W, H);
    delta = new Float32Array(N);
    const lift = new Float32Array(N);
    const tint = new Float32Array(N);
    const refresh = () => {
      for (let i = 0; i < N; i++) {
        const [l, a, b] = surface(i);
        delta[i] = Math.hypot(lab.L[i] - l, lab.A[i] - a, lab.B[i] - b);
        lift[i] = lab.L[i] - l;
        tint[i] = Math.hypot(lab.A[i] - a, lab.B[i] - b);
      }
    };
    // A pixel is backdrop when it is close to the fitted surface; with `brighter` set, a pixel that is
    // lighter than the backdrop by that many L units is garment (white on pale grey, ecru on taupe).
    // `leak` (px): backdrop must be at least this thick to count, so it cannot seep through thin gaps.
    const backdropCandidate = () => {
      const raw = new Uint8Array(N).map((_, i) => (isBackdrop(i) ? 1 : 0));
      return opts.leak ? dilate(erode(raw, W, H, opts.leak), W, H, opts.leak) : raw;
    };
    // `chroma`: a pixel whose hue matches the backdrop's (within this much a*/b*) and that is at most
    // `maxLift` L units darker or lighter is backdrop too (wall shadows behind a coat).
    isBackdrop = (i) =>
      (delta[i] < T ||
        (opts.chroma !== undefined &&
          tint[i] < opts.chroma &&
          Math.abs(lift[i]) < (opts.maxLift ?? 45))) &&
      (opts.brighter === undefined || lift[i] < opts.brighter);
    refresh();
    // Refit on the pixels that already look like backdrop so the garment never pulls the surface.
    for (let pass = 0; pass < 3; pass++) {
      const bg = floodFromBorder(backdropCandidate(), W, H);
      const next = new Uint8Array(N);
      for (let i = 0; i < N; i++) next[i] = bg[i] && seed[i] ? 1 : 0;
      // Interior backdrop, away from the garment's edge, is the best sample.
      const bgDist = distance(bg, W, H);
      for (let i = 0; i < N; i++) if (bg[i] && bgDist[i] > 6) next[i] = 1;
      surface = fitSurface(planes, next, W, H);
      refresh();
    }
    const candidate = backdropCandidate();
    const bg = floodFromBorder(candidate, W, H);
    if (opts.enclosedMin) {
      // Backdrop seen through a gap (between an arm and the body) is still backdrop.
      const pockets = components(candidate, W, H, 1);
      for (let i = 0; i < N; i++) {
        const c = pockets.label[i];
        if (c && pockets.sizes[c] >= opts.enclosedMin) bg[i] = 1;
      }
    }
    for (let i = 0; i < N; i++) fg[i] = bg[i] ? 0 : 1;
  }

  // Anything that is not the garment: photographed hangers, wires, props, the wall behind a hem.
  for (const cut of piece.cuts ?? []) {
    // `where`: every listed condition must hold for a pixel to be removed (otherwise all inside).
    const w = cut.where ?? {};
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const k = y * W + x;
        if (!fg[k] || !inPolygon(x, y, cut.polygon)) continue;
        if (w.orBackdrop && isBackdrop(k)) {
          fg[k] = 0;
          continue;
        }
        const r = rgb[k * 3];
        const g = rgb[k * 3 + 1];
        const b = rgb[k * 3 + 2];
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        const light = (r + g + b) / 3;
        const warm = r - b;
        if (w.minSat !== undefined && sat < w.minSat) continue;
        if (w.maxSat !== undefined && sat > w.maxSat) continue;
        if (w.minLight !== undefined && light < w.minLight) continue;
        if (w.maxLight !== undefined && light > w.maxLight) continue;
        if (w.minWarm !== undefined && warm < w.minWarm) continue;
        if (w.maxWarm !== undefined && warm > w.maxWarm) continue;
        fg[k] = 0;
      }
  }
  for (const add of piece.adds ?? []) {
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) if (inPolygon(x, y, add)) fg[y * W + x] = 1;
  }

  // Close small gaps, smooth the outline, drop specks, fill enclosed holes.
  const closeR = opts.close ?? 3;
  if (closeR) fg = erode(dilate(fg, W, H, closeR), W, H, closeR);
  const smoothSigma = opts.smooth ?? 2.5;
  if (smoothSigma) {
    const soft = await sharp(Buffer.from(fg.map((v) => v * 255)), {
      raw: { width: W, height: H, channels: 1 },
    })
      .blur(smoothSigma)
      .extractChannel(0)
      .raw()
      .toBuffer();
    fg = new Uint8Array(N).map((_, i) => (soft[i] > 127 ? 1 : 0));
  }
  const openR = opts.open ?? 2;
  if (openR) fg = dilate(erode(fg, W, H, openR), W, H, openR);
  const fgc = components(fg, W, H, 1);
  const minArea = (opts.minArea ?? 0.01) * N;
  const keep = new Uint8Array(fgc.count + 1);
  for (let c = 1; c <= fgc.count; c++) keep[c] = fgc.sizes[c] >= minArea ? 1 : 0;
  for (let i = 0; i < N; i++) fg[i] = keep[fgc.label[i]] ? 1 : 0;
  const bgc = components(fg, W, H, 0);
  const holeMax = (opts.holeMax ?? 0.02) * N;
  const touchesBorder = new Uint8Array(bgc.count + 1);
  for (let x = 0; x < W; x++) {
    touchesBorder[bgc.label[x]] = 1;
    touchesBorder[bgc.label[(H - 1) * W + x]] = 1;
  }
  for (let y = 0; y < H; y++) {
    touchesBorder[bgc.label[y * W]] = 1;
    touchesBorder[bgc.label[y * W + W - 1]] = 1;
  }
  for (let i = 0; i < N; i++) {
    const c = bgc.label[i];
    if (c && !touchesBorder[c] && bgc.sizes[c] < holeMax) fg[i] = 1;
  }
  return fg;
}

// ---------------------------------------------------------------------------------------------
// Edge: erode, decontaminate colours inwards, feather
// ---------------------------------------------------------------------------------------------

/** Pushes interior colours outward over the edge band so no backdrop colour survives. */
function decontaminate(rgb, interior, W, H, steps) {
  const out = Buffer.from(rgb);
  const known = new Uint8Array(interior);
  let frontier = [];
  for (let k = 0; k < W * H; k++) if (known[k]) frontier.push(k);
  for (let s = 0; s < steps; s++) {
    const next = [];
    const stage = [];
    for (const k of frontier) {
      const x = k % W;
      const y = (k - x) / W;
      for (const j of [
        x > 0 ? k - 1 : -1,
        x < W - 1 ? k + 1 : -1,
        y > 0 ? k - W : -1,
        y < H - 1 ? k + W : -1,
      ]) {
        if (j < 0 || known[j]) continue;
        stage.push([j, k]);
      }
    }
    for (const [j, k] of stage) {
      if (known[j]) continue;
      known[j] = 1;
      out[j * 3] = out[k * 3];
      out[j * 3 + 1] = out[k * 3 + 1];
      out[j * 3 + 2] = out[k * 3 + 2];
      next.push(j);
    }
    frontier = next;
  }
  return out;
}

async function buildRgba(work, fg, piece) {
  const { rgb, W, H } = work;
  const opts = piece.mask ?? {};
  const inner = erode(fg, W, H, opts.erode ?? 2);
  const colour = decontaminate(rgb, inner, W, H, 10);
  const alpha = await sharp(Buffer.from(inner.map((v) => v * 255)), {
    raw: { width: W, height: H, channels: 1 },
  })
    .blur(opts.feather ?? 1.1)
    .extractChannel(0)
    .raw()
    .toBuffer();
  const rgba = Buffer.alloc(W * H * 4);
  for (let k = 0; k < W * H; k++) {
    rgba[k * 4] = colour[k * 3];
    rgba[k * 4 + 1] = colour[k * 3 + 1];
    rgba[k * 4 + 2] = colour[k * 3 + 2];
    rgba[k * 4 + 3] = alpha[k];
  }
  return rgba;
}

// ---------------------------------------------------------------------------------------------
// Normalise onto the canvas
// ---------------------------------------------------------------------------------------------

async function render(rgba, W, H, scale, degrees, apex) {
  const w = Math.max(1, Math.round(W * scale));
  const h = Math.max(1, Math.round(H * scale));
  const rotated = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
    .resize(w, h, { kernel: "lanczos3" })
    .rotate(degrees, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W2, height: H2 } = rotated.info;
  const r = (degrees * Math.PI) / 180;
  const px = apex[0] * (w / W) - w / 2;
  const py = apex[1] * (h / H) - h / 2;
  const ax = W2 / 2 + px * Math.cos(r) - py * Math.sin(r);
  const ay = H2 / 2 + px * Math.sin(r) + py * Math.cos(r);
  const left = Math.round(APEX[0] - ax);
  const top = Math.round(APEX[1] - ay);
  const canvas = Buffer.alloc(CANVAS_W * CANVAS_H * 4);
  for (let y = 0; y < H2; y++) {
    const cy = y + top;
    if (cy < 0 || cy >= CANVAS_H) continue;
    for (let x = 0; x < W2; x++) {
      const cx = x + left;
      if (cx < 0 || cx >= CANVAS_W) continue;
      const s = (y * W2 + x) * 4;
      const d = (cy * CANVAS_W + cx) * 4;
      canvas[d] = rotated.data[s];
      canvas[d + 1] = rotated.data[s + 1];
      canvas[d + 2] = rotated.data[s + 2];
      canvas[d + 3] = rotated.data[s + 3];
    }
  }
  return canvas;
}

/** Extent of the visible garment around the apex (alpha above ~10%). */
function extent(canvas) {
  let minX = CANVAS_W;
  let maxX = 0;
  let maxY = 0;
  let minY = CANVAS_H;
  for (let y = 0; y < CANVAS_H; y++)
    for (let x = 0; x < CANVAS_W; x++) {
      if (canvas[(y * CANVAS_W + x) * 4 + 3] < 26) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  return { minX, maxX, minY, maxY };
}

async function encode(canvas) {
  for (let quality = 82; quality >= 50; quality -= 4) {
    const buffer = await sharp(canvas, { raw: { width: CANVAS_W, height: CANVAS_H, channels: 4 } })
      .webp({ quality, alphaQuality: 90, effort: 6, smartSubsample: true })
      .toBuffer();
    if (buffer.length <= MAX_BYTES) return { buffer, quality };
  }
  throw new Error(`cut-out exceeds the ${MAX_BYTES / 1024} KB budget`);
}

async function makeOne(slug, piece) {
  const work = await loadWorking(piece);
  const { W, H } = work;
  if (flag("--work")) {
    mkdirSync(qaDir, { recursive: true });
    await sharp(work.rgb, { raw: { width: W, height: H, channels: 3 } })
      .jpeg({ quality: 85 })
      .toFile(join(qaDir, `work-${slug}.jpg`));
    return null;
  }
  const fg = await computeMask(work, piece);
  const rgba = await buildRgba(work, fg, piece);
  if (qaDir) {
    mkdirSync(qaDir, { recursive: true });
    await sharp(Buffer.from(fg.map((v) => v * 255)), { raw: { width: W, height: H, channels: 1 } })
      .png()
      .toFile(join(qaDir, `mask-${slug}.png`));
  }

  const [lx, ly] = piece.left;
  const [rx, ry] = piece.right;
  const tilt = (Math.atan2(ry - ly, rx - lx) * 180) / Math.PI;
  const degrees = Math.max(-MAX_LEVEL_DEGREES, Math.min(MAX_LEVEL_DEGREES, -tilt));
  const shoulder = Math.hypot(rx - lx, ry - ly);
  const units = SHOULDER_UNITS[piece.garment];
  let scale = (units * K) / shoulder;

  // A sleeve past the canvas edge is clipped there, so its true reach is unknown: shrink and render
  // again until the whole garment sits inside the safe area.
  let canvas = await render(rgba, W, H, scale, degrees, piece.apex);
  let fit = 1;
  for (let pass = 0; pass < 8; pass++) {
    const box = extent(canvas);
    const step = Math.min(
      1,
      (APEX[0] - SAFE.left) / Math.max(1, APEX[0] - box.minX),
      (SAFE.right - APEX[0]) / Math.max(1, box.maxX - APEX[0]),
      (SAFE.bottom - APEX[1]) / Math.max(1, box.maxY - APEX[1]),
    );
    if (step > 0.999) break;
    fit *= step;
    canvas = await render(rgba, W, H, scale * fit, degrees, piece.apex);
  }
  const { buffer, quality } = await encode(canvas);
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, `${slug}_front.webp`), buffer);
  console.log(
    `${slug}: shoulders ${units}u, level ${degrees.toFixed(1)} deg, fit ${fit.toFixed(3)}, ${(buffer.length / 1024).toFixed(1)} KB (q${quality})`,
  );
  return canvas;
}

// ---------------------------------------------------------------------------------------------
// QA contact sheet
// ---------------------------------------------------------------------------------------------

const QA_GROUNDS = [
  { name: "background", rgb: { r: 246, g: 242, b: 234 } },
  { name: "foreground", rgb: { r: 30, g: 26, b: 21 } },
  { name: "mid grey", rgb: { r: 128, g: 128, b: 128 } },
];

async function qaSheet(canvases) {
  const rows = [];
  for (const [slug, canvas] of canvases) {
    const png = await sharp(canvas, { raw: { width: CANVAS_W, height: CANVAS_H, channels: 4 } })
      .png()
      .toBuffer();
    const panels = [];
    for (const ground of QA_GROUNDS) {
      panels.push(
        await sharp({
          create: { width: CANVAS_W, height: CANVAS_H, channels: 3, background: ground.rgb },
        })
          .composite([{ input: png }])
          .png()
          .toBuffer(),
      );
    }
    const zoom = async (region, factor, ground) => {
      const flat = await sharp({
        create: { width: CANVAS_W, height: CANVAS_H, channels: 3, background: ground.rgb },
      })
        .composite([{ input: png }])
        .png()
        .toBuffer();
      return sharp(flat)
        .extract(region)
        .resize({ width: region.width * factor, kernel: "nearest" })
        .png()
        .toBuffer();
    };
    // 200%: collar and shoulders on ivory. 300%: the left hem corner on ink.
    panels.push(
      await zoom({ left: 50 * K, top: 24 * K, width: 100 * K, height: 75 * K }, 1, QA_GROUNDS[0]),
    );
    panels.push(
      await zoom({ left: 12 * K, top: 180 * K, width: 67 * K, height: 75 * K }, 1.5, QA_GROUNDS[1]),
    );
    rows.push({ slug, panels });
  }
  const gutter = 8;
  const widths = [CANVAS_W, CANVAS_W, CANVAS_W, 100 * K, 100 * K];
  const rowW = widths.reduce((s, w) => s + w + gutter, 0);
  const composites = [];
  rows.forEach((row, r) => {
    let x = 0;
    row.panels.forEach((panel, i) => {
      composites.push({ input: panel, left: x, top: r * (CANVAS_H + gutter) });
      x += widths[i] + gutter;
    });
  });
  mkdirSync(qaDir, { recursive: true });
  await sharp({
    create: {
      width: rowW,
      height: rows.length * (CANVAS_H + gutter),
      channels: 3,
      background: { r: 60, g: 60, b: 60 },
    },
  })
    .composite(composites)
    .jpeg({ quality: 88 })
    .toFile(join(qaDir, "rail-qa.jpg"));
  console.log(`QA sheet: ${join(qaDir, "rail-qa.jpg")}`);
}

const canvases = [];
for (const [slug, piece] of Object.entries(config.pieces)) {
  if (only && slug !== only) continue;
  const canvas = await makeOne(slug, piece);
  if (canvas) canvases.push([slug, canvas]);
}
if (qaDir && canvases.length && !flag("--work")) await qaSheet(canvases);
