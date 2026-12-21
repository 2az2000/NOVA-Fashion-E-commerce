/**
 * The tint a product card takes from the colour being shown (DESIGN.md §9, D-044).
 *
 * The catalogue supplies one swatch `hex` per colour. The card ground is a lighter, more saturated
 * relative of it: a pastel with the swatch's hue, so a sage hoodie sits on soft green and a cognac
 * bag on warm orange. Near-black colours get a cool blue-grey (a black piece on a dark ground
 * would vanish) and near-neutral colours a warm paper tone. Pure and deterministic.
 */

export interface Tone {
  hue: number;
  saturation: number;
  lightness: number;
}

const COOL_HUE = 222;
const WARM_NEUTRAL: Tone = { hue: 38, saturation: 24, lightness: 78 };

function parseHex(hex: string): [number, number, number] | null {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!match) return null;
  return [
    parseInt(match[1] as string, 16) / 255,
    parseInt(match[2] as string, 16) / 255,
    parseInt(match[3] as string, 16) / 255,
  ];
}

/** The card tint for a swatch colour. */
export function toneFor(hex: string): Tone {
  const rgb = parseHex(hex);
  if (!rgb) return WARM_NEUTRAL;
  const [r, g, b] = rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const chroma = max - min;
  const lightness = (max + min) / 2;

  let hue = 0;
  if (chroma > 0) {
    if (max === r) hue = ((g - b) / chroma) % 6;
    else if (max === g) hue = (b - r) / chroma + 2;
    else hue = (r - g) / chroma + 4;
    hue = Math.round((hue * 60 + 360) % 360);
  }

  if (lightness < 0.2) {
    return { hue: chroma > 0.05 ? hue : COOL_HUE, saturation: 32, lightness: 78 };
  }
  if (chroma < 0.06) return WARM_NEUTRAL;

  const saturation = Math.round(Math.min(0.85, Math.max(0.42, 0.38 + chroma * 1.6)) * 100);
  return { hue, saturation, lightness: 72 };
}

/** The same tone as a CSS colour (the value of the card's `--tone`). */
export function toneCss(hex: string): string {
  const { hue, saturation, lightness } = toneFor(hex);
  return `hsl(${hue} ${saturation}% ${lightness}%)`;
}
