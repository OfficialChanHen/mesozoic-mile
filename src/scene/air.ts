import { stops } from "@/data/stops";
import { noise } from "@/lib/noise";
import { smooth } from "@/lib/smooth";
import { impactAt } from "./impact";

export type Drift = "leaf" | "ash" | "sand";
type Air = { kind: Drift; amount: number };

/** Leaves need broad-leaved trees, ash needs fire and sand needs a desert. Elsewhere the air is clear. */
const airs: Record<string, Air> = {
  eruptions: { kind: "ash", amount: 0.7 },
  iguanodon: { kind: "leaf", amount: 0.2 },
  spinosaurus: { kind: "leaf", amount: 0.3 },
  velociraptor: { kind: "sand", amount: 0.6 },
  tyrannosaurus: { kind: "leaf", amount: 0.5 },
};

export function airAt(progress: number): Air {
  const { ash } = impactAt(progress);
  if (ash) return { kind: "ash", amount: ash };
  const near = Math.min(Math.max(Math.round(progress), 0), stops.length - 1);
  const { kind, amount } = airs[stops[near].id] ?? { kind: "leaf", amount: 0 };
  return { kind, amount: amount * (1 - smooth(0.25, 0.48, Math.abs(progress - near))) };
}

/** Box widths blown along and box heights fallen each second, and how far it sways. */
const ways: Record<Drift, { blow: number; sink: number; sway: number }> = {
  leaf: { blow: 0.012, sink: 0.07, sway: 0.03 },
  ash: { blow: 0.015, sink: 0.04, sway: 0.012 },
  sand: { blow: 0.32, sink: 0.02, sway: 0.004 },
};

const wrap = (x: number) => x - Math.floor(x);

/** One flake's place in a box 1 wide, high and deep. It leaves at one side and comes back at the other. */
export function flakeAt(kind: Drift, index: number, seconds: number) {
  const { blow, sink, sway } = ways[kind];
  const own = 0.7 + noise(index + 31) * 0.6;
  return {
    x: wrap(noise(index) + seconds * blow * own + Math.sin(seconds * 1.3 + index) * sway),
    y: 1 - wrap(noise(index + 57) + seconds * sink * own),
    z: noise(index + 113),
    turn: seconds * own * 1.6 + index,
  };
}
