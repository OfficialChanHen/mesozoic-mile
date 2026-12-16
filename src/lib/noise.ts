/** Repeatable noise from 0 to 1, so every visit and every still picture match. */
export function noise(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
