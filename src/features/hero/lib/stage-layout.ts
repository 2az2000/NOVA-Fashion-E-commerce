/**
 * Responsive framing of the hero stage (docs/RESPONSIVE_STRATEGY.md → hero composition).
 * Pure maths so it can be unit tested and shared by the camera rig, the stage and the studio.
 *
 * Landscape: garment centre-right (~64% across), ~60% of viewport height — mirrored to centre-left
 * in RTL so the headline keeps the start side (docs/I18N.md §3).
 * Portrait: garment centred in the upper part, sleeves may crop at the edges (editorial crop).
 */
export const HERO_FOV = 30;

export interface StageLayout {
  /** Camera distance from the stage plane (z = 0) in the composed state. */
  distance: number;
  stageX: number;
  stageY: number;
  /** Visible half-extent of the stage plane at `distance`. */
  halfWidth: number;
  halfHeight: number;
  portrait: boolean;
}

export function computeStageLayout(
  aspect: number,
  { fovDeg = HERO_FOV, mirrored = false }: { fovDeg?: number; mirrored?: boolean } = {},
): StageLayout {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 16 / 9;
  const tanHalf = Math.tan((fovDeg * Math.PI) / 360);
  const portrait = safeAspect < 0.9;

  const desiredHalfHeight = portrait ? 2.6 : 2.0;
  const neededHalfWidth = portrait ? 1.25 : 2.9;
  const distance = Math.max(desiredHalfHeight / tanHalf, neededHalfWidth / (tanHalf * safeAspect));

  const halfHeight = distance * tanHalf;
  const halfWidth = halfHeight * safeAspect;

  return {
    distance,
    stageX: portrait ? 0 : Math.min(halfWidth * 0.28, 1.6) * (mirrored ? -1 : 1),
    stageY: portrait ? halfHeight * 0.2 : 0.05,
    halfWidth,
    halfHeight,
    portrait,
  };
}

/** Frame-rate independent exponential approach; snaps when `snap` (frozen / reduced motion). */
export function approach(
  current: number,
  target: number,
  lambda: number,
  delta: number,
  snap: boolean,
) {
  if (snap) return target;
  return target + (current - target) * Math.exp(-lambda * Math.min(delta, 0.1));
}

export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
