export function hashSeed(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
export function random(state: { rng: number }): number {
  let t = (state.rng = (state.rng + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function sample<T>(
  state: { rng: number },
  pool: readonly T[],
  n: number,
): T[] {
  const items = [...pool];
  const out: T[] = [];
  while (items.length && out.length < n) {
    out.push(items.splice(Math.floor(random(state) * items.length), 1)[0]);
  }
  return out;
}
