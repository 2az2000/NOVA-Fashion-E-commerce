/**
 * The product card's pointer tilt (D-044, MOTION.md "Card system").
 *
 * One shared requestAnimationFrame loop eases every active card toward the pointer and writes
 * seven CSS variables on the card (--rx --ry --lift --mx --my --px --py); the stylesheet turns
 * them into rotation, lift, parallax and glare. The loop sleeps once every card has settled, and
 * nothing is attached for touch, coarse pointers or `prefers-reduced-motion`.
 */

type Channel = "rx" | "ry" | "lift" | "px" | "py" | "mx" | "my";

const CHANNELS: Channel[] = ["rx", "ry", "lift", "px", "py", "mx", "my"];
const REST: Record<Channel, number> = { rx: 0, ry: 0, lift: 0, px: 0, py: 0, mx: 0.5, my: 0.5 };
/** Degrees of tilt across the card, and how much the size tray calms it. */
const TILT_X = 14;
const TILT_Y = 17;
const TRAY_DAMPING = 0.25;
const SETTLE = 0.002;

interface Tracked {
  current: Record<Channel, number>;
  target: Record<Channel, number>;
}

const tracked = new Map<HTMLElement, Tracked>();
let running = false;

function tick() {
  let live = false;
  tracked.forEach((state, element) => {
    for (const channel of CHANNELS) {
      const ease = channel === "lift" ? 0.12 : 0.16;
      const delta = state.target[channel] - state.current[channel];
      if (Math.abs(delta) > SETTLE) {
        state.current[channel] += delta * ease;
        live = true;
      } else {
        state.current[channel] = state.target[channel];
      }
      element.style.setProperty(`--${channel}`, state.current[channel].toFixed(3));
    }
  });
  running = live;
  if (live) requestAnimationFrame(tick);
}

function wake() {
  if (running) return;
  running = true;
  requestAnimationFrame(tick);
}

function stateOf(element: HTMLElement): Tracked {
  let state = tracked.get(element);
  if (!state) {
    state = { current: { ...REST }, target: { ...REST } };
    tracked.set(element, state);
  }
  return state;
}

/** Whether this device should tilt at all: a mouse, and no request for reduced motion. */
export function canTilt(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Starts tilting `element`; returns the cleanup. Does nothing where `canTilt()` is false. */
export function attachCardTilt(element: HTMLElement): () => void {
  if (!canTilt()) return () => undefined;

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const box = element.getBoundingClientRect();
    const nx = (event.clientX - box.left) / box.width;
    const ny = (event.clientY - box.top) / box.height;
    const overTray = event.target instanceof Element && event.target.closest("[data-card-tray]");
    const damping = overTray ? TRAY_DAMPING : 1;
    stateOf(element).target = {
      rx: (0.5 - ny) * TILT_X * damping,
      ry: (nx - 0.5) * TILT_Y * damping,
      lift: 1,
      px: (nx - 0.5) * 2,
      py: (ny - 0.5) * 2,
      mx: nx,
      my: ny,
    };
    wake();
  };
  const onLeave = () => {
    stateOf(element).target = { ...REST };
    wake();
  };

  element.addEventListener("pointermove", onMove);
  element.addEventListener("pointerleave", onLeave);
  return () => {
    element.removeEventListener("pointermove", onMove);
    element.removeEventListener("pointerleave", onLeave);
    tracked.delete(element);
    for (const channel of CHANNELS) element.style.removeProperty(`--${channel}`);
  };
}
