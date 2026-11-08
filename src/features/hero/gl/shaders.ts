/** GLSL for the hero (WebGL2). Coordinates are CSS pixels, y down, like the DOM it replaces. */

const NOISE = /* glsl */ `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}
`;

/** Textured rectangle. `aPos` is 0..1; the quad is drawn at uRect moved by uOffset. */
export const QUAD_VS = /* glsl */ `#version 300 es
in vec2 aPos;
uniform vec2 uRes;
uniform vec4 uRect;
uniform vec2 uOffset;
uniform vec4 uUvRect;
out vec2 vUv;
out vec2 vPx;
void main() {
  vec2 px = uRect.xy + aPos * uRect.zw + uOffset;
  vUv = uUvRect.xy + aPos * uUvRect.zw;
  vPx = px;
  vec2 clip = px / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`;

/** Soft pool of studio light that follows the pointer. Additive (alpha stays 0). */
export const LIGHT_FS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vPx;
uniform vec2 uLightPx;
uniform float uRadius;
out vec4 color;
void main() {
  float g = exp(-distance(vPx, uLightPx) * distance(vPx, uLightPx) / (uRadius * uRadius));
  color = vec4(vec3(1.0, 0.95, 0.86) * g * 0.11, 0.0);
}`;

/** One wordmark letter: ivory face, light sweep, and a soft shadow thrown away from the light. */
export const LETTER_FS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vPx;
uniform sampler2D uTex;
uniform vec2 uLightPx;
uniform vec2 uTexPx;
uniform vec2 uClipX;
out vec4 color;
// The texture holds the whole word; each quad may only show its own letter.
float glyph(vec2 uv, float bias) {
  if (uv.x < uClipX.x || uv.x > uClipX.y) return 0.0;
  return texture(uTex, uv, bias).a;
}
void main() {
  float face = glyph(vUv, 0.0);
  vec2 away = normalize(vPx - uLightPx + 0.001);
  float reach = 34.0 * clamp(distance(vPx, uLightPx) / 700.0, 0.35, 1.0);
  float shade = 0.0;
  for (int i = 1; i <= 10; i++) {
    float k = float(i) / 10.0;
    shade += glyph(vUv - away * reach * k / uTexPx, 1.5) * (1.0 - k);
  }
  shade = clamp(shade / 3.4, 0.0, 1.0) * 0.26;
  float lit = exp(-distance(vPx, uLightPx) * distance(vPx, uLightPx) / 260000.0);
  vec3 ivory = vec3(0.965, 0.949, 0.918) * (0.97 + 0.05 * lit);
  float outside = 1.0 - face;
  color = vec4(ivory * face + vec3(0.25, 0.19, 0.12) * shade * outside, face + shade * outside);
}`;

/**
 * The photograph, alive. Fabric regions are displaced by flowing noise so the cloth (and its
 * silhouette) moves; folds are relit from normals derived from the photo's own luminance.
 */
export const FIGURE_FS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform vec2 uLightUv;
uniform float uTime;
uniform float uGust;
uniform float uShadow;
out vec4 color;
${NOISE}
float lum(vec2 p) { return dot(texture(uTex, p, 2.5).rgb, vec3(0.333)); }
void main() {
  float hem = smoothstep(0.52, 1.0, vUv.y);
  float train = smoothstep(0.6, 0.98, vUv.x) * smoothstep(0.68, 0.86, vUv.y);
  vec2 h = (vUv - vec2(0.55, 0.41)) / vec2(0.09, 0.06);
  float hair = exp(-dot(h, h));
  float amount = hem * 0.0055 + train * 0.021 + hair * 0.0035;
  float t = uTime * 0.7;
  vec2 q = vec2(vUv.x * 3.2, vUv.y * 5.0 - t * 0.55);
  vec2 flow = vec2(fbm(q + vec2(t * 0.3, 0.0)), fbm(q * 1.6 + vec2(3.1, -t * 0.42))) - 0.5;
  vec2 uv = vUv - flow * 2.0 * amount * (1.0 + uGust * 1.7);

  if (uShadow > 0.5) {
    float a = texture(uTex, uv, 5.0).a;
    color = vec4(vec3(0.2, 0.15, 0.1) * a * 0.26, a * 0.26);
    return;
  }

  vec4 c = texture(uTex, uv);
  vec2 e = uTexel * 9.0;
  vec3 n = normalize(vec3(
    (lum(uv - vec2(e.x, 0.0)) - lum(uv + vec2(e.x, 0.0))) * 2.4,
    (lum(uv - vec2(0.0, e.y)) - lum(uv + vec2(0.0, e.y))) * 2.4,
    1.0));
  vec3 l = normalize(vec3((uLightUv - vUv) * vec2(1.0, 1.05), 0.42));
  float diffuse = max(dot(n, l), 0.0);
  float wave = (fbm(q * 0.9 + vec2(-t * 0.5, t * 0.2)) - 0.5) * (hem * 0.05 + train * 0.12);
  c.rgb *= mix(0.97, 1.06, diffuse) * (1.0 + wave);
  color = c;
}`;

/**
 * A length of silk: a real mesh orbiting the figure on a tilted, twisting path. The back half is
 * drawn before the wordmark and the front half after the figure, so it weaves through them.
 */
export const SILK_VS = /* glsl */ `#version 300 es
in vec2 aPos;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform vec2 uTilt;
uniform float uTime;
uniform float uScroll;
uniform float uRx;
uniform float uDrop;
uniform float uWidth;
out vec3 vNormal;
out vec3 vTangent;
out float vZ;
out vec2 vSv;

vec3 ribbon(float s, float v) {
  float a = s * 6.2832 * 1.02 + uTime * 0.1 + uScroll * 1.8 + 2.6;
  float r = 1.0 + 0.2 * sin(s * 5.0 + uTime * 0.27) + 0.07 * sin(s * 13.0 - uTime * 0.4);
  vec3 c = vec3(cos(a) * uRx * r, 0.0, sin(a) * uRx * 0.56 * r);
  c.y = -sin(a) * uDrop + (0.5 - s) * uDrop * 0.9 + sin(s * 9.0 + uTime * 0.5) * uWidth * 0.9
    + sin(s * 21.0 - uTime * 0.8) * uWidth * 0.22;
  float tw = sin(s * 6.0 + uTime * 0.2) * 0.85 + s * 1.4;
  vec3 b = normalize(vec3(sin(a) * 0.35 * sin(tw) + 0.18 * sin(s * 8.0), cos(tw), sin(tw) * 0.85));
  float w = uWidth * pow(max(sin(3.14159 * s), 0.0), 0.8)
    * (0.7 + 0.3 * sin(s * 7.0 + uTime * 0.35) + 0.12 * sin(s * 19.0));
  vec3 p = c + b * v * w;
  // Ruffles grow towards the free edge of the cloth.
  float e = v * 0.5 + 0.5;
  p.z += sin(s * 46.0 + v * 3.0 + uTime * 1.1) * uWidth * 0.16 * e;
  p.y += sin(s * 38.0 - uTime * 0.9) * uWidth * 0.14 * e * e;
  p.x += sin(s * 27.0 + uTime * 0.7 + v * 2.0) * uWidth * 0.1 * e;
  return p;
}

void main() {
  float s = aPos.x;
  float v = aPos.y;
  vec3 p = ribbon(s, v);
  vec3 dS = ribbon(s + 0.002, v) - p;
  vec3 dV = ribbon(s, v + 0.02) - p;
  vTangent = normalize(dS);
  vNormal = normalize(cross(dS, dV));
  vZ = p.z;
  vSv = vec2(s, v);

  float focal = uRx * 3.2;
  float k = focal / (focal + p.z);
  vec2 px = uCenter + uTilt * (p.z / uRx) + p.xy * k;
  vec2 clip = px / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, clamp(p.z / (uRx * 1.6), -0.98, 0.98), 1.0);
}`;

export const SILK_FS = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vTangent;
in float vZ;
in vec2 vSv;
uniform float uSide;
uniform float uReveal;
uniform vec2 uLightDir;
out vec4 color;
void main() {
  if (vZ * uSide < 0.0) discard;
  float edge = smoothstep(1.0, 0.94, abs(vSv.y));
  float grow = smoothstep(uReveal, uReveal - 0.05, vSv.x);
  if (edge * grow < 0.01) discard;

  vec3 n = normalize(vNormal);
  if (n.z > 0.0) n = -n;
  vec3 l = normalize(vec3(uLightDir, -0.75));
  vec3 viewDir = vec3(0.0, 0.0, -1.0);
  vec3 h = normalize(l + viewDir);
  float wrap = dot(n, l) * 0.5 + 0.5;
  float th = dot(normalize(vTangent), h);
  float sheen = pow(max(1.0 - th * th, 0.0), 42.0);

  vec3 deep = vec3(0.62, 0.53, 0.42);
  vec3 mid = vec3(0.89, 0.83, 0.73);
  vec3 bright = vec3(1.0, 0.98, 0.94);
  vec3 c = mix(deep, mid, smoothstep(0.1, 0.72, wrap));
  c = mix(c, bright, sheen * 0.7);
  float alpha = edge * grow * mix(0.82, 0.96, wrap);
  color = vec4(c * alpha, alpha);
}`;
