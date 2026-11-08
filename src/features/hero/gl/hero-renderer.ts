import { damp, layoutScene, letterOffset, type SceneLayout } from "../lib/hero-scene";
import { FIGURE_FS, LETTER_FS, LIGHT_FS, QUAD_VS, SILK_FS, SILK_VS } from "./shaders";

/**
 * Hero renderer: dependency-free WebGL2, loaded lazily after the static hero is on screen.
 * Draw order: light → silk (back) → wordmark → figure shadow → figure → silk (front).
 */

type Uniforms = Record<string, WebGLUniformLocation | null>;

interface Program {
  program: WebGLProgram;
  u: Uniforms;
}

const MAX_DPR = 1.75;
const WORDMARK_STROKE = 0.013;

function compile(gl: WebGL2RenderingContext, vs: string, fs: string): Program {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("hero: shader allocation failed");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(`hero: ${gl.getShaderInfoLog(shader) ?? "shader error"}`);
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program, 0, "aPos");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`hero: ${gl.getProgramInfoLog(program) ?? "link error"}`);
  }
  const u: Uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) u[info.name] = gl.getUniformLocation(program, info.name);
  }
  return { program, u };
}

function texture(gl: WebGL2RenderingContext, source: TexImageSource): WebGLTexture {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function silkMesh(gl: WebGL2RenderingContext, segments: number, rows: number) {
  const vertices = new Float32Array((segments + 1) * (rows + 1) * 2);
  let p = 0;
  for (let i = 0; i <= segments; i++) {
    for (let j = 0; j <= rows; j++) {
      vertices[p++] = i / segments;
      vertices[p++] = (j / rows) * 2 - 1;
    }
  }
  const indices = new Uint16Array(segments * rows * 6);
  p = 0;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < rows; j++) {
      const a = i * (rows + 1) + j;
      const b = a + rows + 1;
      indices.set([a, b, a + 1, a + 1, b, b + 1], p);
      p += 6;
    }
  }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, count: indices.length };
}

function quadMesh(gl: WebGL2RenderingContext) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return vao;
}

/** Paints the wordmark exactly where the DOM letters sit, so the hand-over does not jump. */
function paintWordmark(letters: HTMLElement[], section: DOMRect, dpr: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(section.width * dpr);
  canvas.height = Math.ceil(section.height * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("hero: no 2D context");
  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  for (const letter of letters) {
    const style = getComputedStyle(letter);
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const glyph = letter.textContent ?? "";
    const metrics = ctx.measureText(glyph);
    const box = letter.getBoundingClientRect();
    const ascent = metrics.fontBoundingBoxAscent;
    const descent = metrics.fontBoundingBoxDescent;
    const baseline = box.top - section.top + (box.height - (ascent + descent)) / 2 + ascent;
    const x = box.left - section.left;
    // Same weight as the DOM layer's text stroke (hero-wordmark), so the hand-over does not jump.
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = Number.parseFloat(style.fontSize) * WORDMARK_STROKE;
    ctx.lineJoin = "round";
    ctx.strokeText(glyph, x, baseline);
    ctx.fillText(glyph, x, baseline);
  }
  return canvas;
}

export interface HeroRendererOptions {
  canvas: HTMLCanvasElement;
  section: HTMLElement;
  figure: HTMLImageElement;
  figureBox: HTMLElement;
  letters: HTMLElement[];
  /** Called on the first drawn frame, and again if the GPU context is lost. */
  onStateChange: (running: boolean) => void;
}

export function createHeroRenderer(options: HeroRendererOptions): () => void {
  const { canvas, section, figure, figureBox, letters, onStateChange } = options;
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });
  if (!gl) throw new Error("hero: WebGL2 unavailable");

  const light = compile(gl, QUAD_VS, LIGHT_FS);
  const letter = compile(gl, QUAD_VS, LETTER_FS);
  const fig = compile(gl, QUAD_VS, FIGURE_FS);
  const silk = compile(gl, SILK_VS, SILK_FS);
  const quad = quadMesh(gl);
  const compact = section.clientWidth < 768;
  const ribbon = silkMesh(gl, compact ? 220 : 420, compact ? 10 : 16);
  const figureTex = texture(gl, figure);
  let wordTex: WebGLTexture | null = null;

  let scene: SceneLayout;
  let width = 0;
  let height = 0;
  let wordSize = { w: 1, h: 1 };

  const measure = () => {
    const rect = section.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const box = figureBox.getBoundingClientRect();
    scene = layoutScene(
      { width, height },
      { x: box.left - rect.left, y: box.top - rect.top, width: box.width, height: box.height },
      letters.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - rect.left, y: r.top - rect.top, width: r.width, height: r.height };
      }),
    );
    if (wordTex) gl.deleteTexture(wordTex);
    wordTex = texture(gl, paintWordmark(letters, rect, dpr));
    wordSize = { w: width, h: height };
  };
  measure();

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, last: 0, moved: false };
  let gust = 0;
  const onPointer = (event: PointerEvent) => {
    const rect = section.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const speed = Math.hypot(x - pointer.tx, y - pointer.ty);
    gust = Math.min(1, gust + speed * 3.2);
    pointer.tx = x;
    pointer.ty = y;
    pointer.moved = true;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
  });
  io.observe(section);
  let pendingResize = false;
  const ro = new ResizeObserver(() => {
    pendingResize = true;
  });
  ro.observe(section);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const bindQuad = (p: Program) => {
    gl.useProgram(p.program);
    gl.bindVertexArray(quad);
    gl.uniform2f(p.u.uRes!, width, height);
  };

  const drawSilk = (side: number, t: number, scroll: number, reveal: number) => {
    gl.useProgram(silk.program);
    gl.bindVertexArray(ribbon.vao);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(silk.u.uRes!, width, height);
    gl.uniform2f(silk.u.uCenter!, scene.silk.cx, scene.silk.cy - scroll * height * 0.08);
    gl.uniform2f(silk.u.uTilt!, (pointer.x - 0.5) * 34, (pointer.y - 0.5) * 22);
    gl.uniform1f(silk.u.uTime!, t);
    gl.uniform1f(silk.u.uScroll!, scroll);
    gl.uniform1f(silk.u.uRx!, scene.silk.rx);
    gl.uniform1f(silk.u.uDrop!, scene.silk.drop);
    gl.uniform1f(silk.u.uWidth!, scene.silk.width);
    gl.uniform1f(silk.u.uSide!, side);
    gl.uniform1f(silk.u.uReveal!, reveal);
    gl.uniform2f(silk.u.uLightDir!, pointer.x * 2 - 1, pointer.y * 2 - 1);
    gl.drawElements(gl.TRIANGLES, ribbon.count, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.DEPTH_TEST);
  };

  let raf = 0;
  let previous = performance.now();
  let t = 0;
  let age = 0;
  let announced = false;

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    if (!visible || document.hidden) return;
    if (pendingResize) {
      pendingResize = false;
      measure();
    }
    t += dt;
    age += dt;
    if (!pointer.moved) {
      // No pointer (touch, or not moved yet): the light drifts on its own.
      pointer.tx = 0.5 + Math.cos(t * 0.31) * 0.28;
      pointer.ty = 0.42 + Math.sin(t * 0.43) * 0.2;
    }
    pointer.x = damp(pointer.x || pointer.tx, pointer.tx, 3.5, dt);
    pointer.y = damp(pointer.y || pointer.ty, pointer.ty, 3.5, dt);
    gust = damp(gust, 0.22 + 0.2 * Math.sin(t * 0.5), 1.4, dt);

    const scroll = Math.min(Math.max(window.scrollY / Math.max(height, 1), 0), 1);
    const reveal = Math.min(age / 2.6, 1) ** 2 * 1.08;
    const tiltX = pointer.x - 0.5;
    const tiltY = pointer.y - 0.5;
    const lightPx: [number, number] = [pointer.x * width, pointer.y * height];

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    bindQuad(light);
    gl.uniform4f(light.u.uRect!, 0, 0, width, height);
    gl.uniform4f(light.u.uUvRect!, 0, 0, 1, 1);
    gl.uniform2f(light.u.uOffset!, 0, 0);
    gl.uniform2f(light.u.uLightPx!, ...lightPx);
    gl.uniform1f(light.u.uRadius!, Math.max(width, height) * 0.42);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    drawSilk(1, t, scroll, reveal);

    bindQuad(letter);
    gl.bindTexture(gl.TEXTURE_2D, wordTex);
    gl.uniform2f(letter.u.uLightPx!, ...lightPx);
    gl.uniform2f(letter.u.uTexPx!, wordSize.w, wordSize.h);
    scene.letters.forEach((rect, i) => {
      const offset = letterOffset(i, tiltX, tiltY, scroll, width, height);
      const pad = 70;
      const x = rect.x - pad;
      const y = rect.y - pad;
      const w = rect.width + pad * 2;
      const h = rect.height + pad * 2;
      gl.uniform4f(letter.u.uRect!, x, y, w, h);
      gl.uniform4f(letter.u.uUvRect!, x / width, y / height, w / width, h / height);
      gl.uniform2f(letter.u.uClipX!, (rect.x - 2) / width, (rect.x + rect.width + 2) / width);
      gl.uniform2f(letter.u.uOffset!, offset.x, offset.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });

    bindQuad(fig);
    gl.bindTexture(gl.TEXTURE_2D, figureTex);
    const f = scene.figure;
    gl.uniform4f(fig.u.uRect!, f.x, f.y, f.width, f.height);
    gl.uniform4f(fig.u.uUvRect!, 0, 0, 1, 1);
    gl.uniform2f(fig.u.uTexel!, 1 / figure.naturalWidth, 1 / figure.naturalHeight);
    gl.uniform2f(fig.u.uLightUv!, (lightPx[0] - f.x) / f.width, (lightPx[1] - f.y) / f.height);
    gl.uniform1f(fig.u.uTime!, t);
    gl.uniform1f(fig.u.uGust!, gust);
    const figureX = tiltX * 12;
    const figureY = tiltY * 7 - scroll * height * 0.05;
    gl.uniform1f(fig.u.uShadow!, 1);
    gl.uniform2f(fig.u.uOffset!, figureX - tiltX * 34 + 16, figureY - tiltY * 18 + 12);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.uniform1f(fig.u.uShadow!, 0);
    gl.uniform2f(fig.u.uOffset!, figureX, figureY);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    drawSilk(-1, t, scroll, reveal);

    if (!announced) {
      announced = true;
      onStateChange(true);
    }
  };
  raf = requestAnimationFrame(frame);

  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", onPointer);
    canvas.removeEventListener("webglcontextlost", onLost);
    io.disconnect();
    ro.disconnect();
    onStateChange(false);
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    stop();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  return () => {
    stop();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
