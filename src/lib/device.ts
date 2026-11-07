import type { DeviceProfile } from "@/config/quality";

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/** WebGL 2 availability probe. The context is released immediately. */
export function detectWebGL2(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Reads the device signals used by `resolveQualityTier`. Client-only. */
export function readDeviceProfile(): DeviceProfile {
  const nav = navigator as NavigatorWithHints;
  return {
    width: window.innerWidth,
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
    cores: nav.hardwareConcurrency || undefined,
    memoryGb: nav.deviceMemory,
    saveData: Boolean(nav.connection?.saveData),
    webgl2: detectWebGL2(),
  };
}
