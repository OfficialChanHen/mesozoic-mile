import { stops } from "@/data/stops";
import { smooth } from "@/lib/smooth";

/** The stop where the mile ends. */
export const LAST_DAY = stops.findIndex((stop) => stop.id === "impact");
/** Where the dust is thickest. The animals of the last day leave behind it, and the birds arrive. */
export const CURTAIN = LAST_DAY + 0.5;

/**
 * The last day, told by scrolling. The asteroid falls on the way to the stop and lands just past it.
 * Everything swells and fades over a tenth of a screen or more, so it never flashes.
 */
export function impactAt(progress: number) {
  const p = progress - LAST_DAY;
  return {
    /** 0 high in the sky, 1 on the ground. */
    fall: Math.min(Math.max((p + 0.65) / 0.85, 0), 1),
    /** How far the fireball and what it throws out have spread. */
    blast: Math.min(Math.max((p - 0.19) / 0.36, 0), 1),
    glow: smooth(0.2, 0.32, p) * (1 - smooth(0.32, 0.5, p)),
    dark: smooth(0.3, 0.48, p) * (1 - smooth(0.54, 0.8, p)),
    dust: smooth(0.34, 0.5, p) * (1 - smooth(0.52, 0.8, p)),
    /** Burnt ground and plants. */
    scorch: smooth(0.24, 0.46, p) * (1 - smooth(0.62, 0.8, p)),
    ash: smooth(0.24, 0.46, p) * (1 - smooth(0.6, 0.82, p)),
  };
}
