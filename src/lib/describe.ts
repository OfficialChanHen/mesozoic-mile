import { formatMa } from "./walk";

export const describeRange = (from: number, to: number) => (from === to ? `about ${formatMa(from)}` : `${formatMa(from)} to ${formatMa(to)}`) + " million years ago";

export function describeLength([least, most]: [number, number]) {
  const small = most < 1;
  const say = (meters: number) => String(small ? Math.round(meters * 100) : Math.round(meters * 10) / 10);
  return `${least === most ? `about ${say(most)}` : `${say(least)} to ${say(most)}`} ${small ? "cm" : "m"}`;
}
