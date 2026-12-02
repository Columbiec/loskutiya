import { tileById } from "../content/tiles";
import { relicById } from "../content/relics";
import type { Context, Biome, Placed, Piece } from "../content/schema";
import { B } from "../content/balance";
export interface Field {
  size: number;
  board: Placed[];
  weather: string;
  boss: string;
  relics: string[];
}
export type ScoreStep = {
  id: number;
  pos: number;
  type: string;
  y: number;
  h: number;
  c: number;
  repeat: number;
};
export type Score = {
  y: number;
  h: number;
  c: number;
  total: number;
  steps: ScoreStep[];
};
export function adjacent(a: number, b: number, n: number) {
  return (
    Math.abs((a % n) - (b % n)) +
      Math.abs(Math.floor(a / n) - Math.floor(b / n)) ===
    1
  );
}
export function isBiome(p: Placed, b: Biome) {
  return (
    tileById[p.piece.type].biome === b ||
    (p.piece.type === "bridge" && (b === "field" || b === "water"))
  );
}
function context(s: Field, tile: Placed): Context {
  const { board, size: n } = s;
  const pos = tile.pos;
  const near = board.filter((p) => adjacent(pos, p.pos, n));
  const bio = new Set<Biome>();
  for (const p of near) {
    bio.add(tileById[p.piece.type].biome);
    if (p.piece.type === "bridge") {
      bio.add("water");
      bio.add("field");
    }
  }
  return {
    tile,
    near,
    board,
    size: n,
    is: isBiome,
    adj: (b) => near.filter((p) => isBiome(p, b)).length,
    all: (b) => board.filter((p) => isBiome(p, b)).length,
    line: (b, rowOnly = false) =>
      board.filter(
        (p) =>
          p !== tile &&
          isBiome(p, b) &&
          (Math.floor(pos / n) === Math.floor(p.pos / n) ||
            (!rowOnly && pos % n === p.pos % n)),
      ).length,
    group: (b) => {
      const seen = new Set([pos]);
      const queue = [pos];
      for (const at of queue)
        for (const p of board)
          if (!seen.has(p.pos) && adjacent(at, p.pos, n) && isBiome(p, b)) {
            seen.add(p.pos);
            queue.push(p.pos);
          }
      return seen.size;
    },
    edge: pos < n || pos >= n * (n - 1) || pos % n === 0 || pos % n === n - 1,
    biomes: bio.size,
  };
}
export function resolveScoring(s: Field, log = true): Score {
  const out: Score = { y: 0, h: 0, c: 0, total: 0, steps: [] };
  const hooks = s.relics.map((id) => relicById[id]);
  for (const tile of s.board) {
    const def = tileById[tile.piece.type],
      b = def.biome,
      c = context(s, tile),
      effect = def.effect(c);
    let y = def.base + tile.piece.up + (effect.y ?? 0),
      h = effect.h ?? 0,
      coins = effect.c ?? 0;
    if (b === "field")
      y += c.near.filter((p) => p.piece.type === "lake").length;
    if (b === "village")
      y = Math.max(
        0,
        y - c.near.filter((p) => p.piece.type === "cliff").length,
      );
    if (b === "marsh")
      h += 0.5 * c.near.filter((p) => p.piece.type === "bog").length;
    if (s.weather === "dry")
      y += Number(b === "mountain") - Number(b === "water");
    if (s.weather === "rain")
      y += Number(b === "field") - Number(b === "mountain");
    if (s.weather === "frost" && b === "village") y++;
    if (s.weather === "plague" && b === "village") y--;
    let times =
      1 +
      Number(
        c.near.some(
          (p) =>
            p.piece.type === "echo" &&
            p.pos + 1 === tile.pos &&
            p.pos % s.size !== s.size - 1,
        ),
      );
    for (const r of hooks) {
      const e = r.onScoreTile?.(c);
      if (e) {
        y += e.y ?? 0;
        h += e.h ?? 0;
        coins += e.c ?? 0;
      }
      if (r.repeat?.(c)) times++;
    }
    if (s.weather === "eclipse" && b === "magic") h *= 2;
    if (s.boss === "drought") {
      if (b === "water") y = 0;
      if (b === "mountain") y++;
    }
    times = Math.min(times, B.echoCap);
    for (let i = 0; i < times; i++) {
      out.y += y;
      out.h += h;
      out.c += coins;
      if (log)
        out.steps.push({
          id: tile.piece.id,
          pos: tile.pos,
          type: def.id,
          y,
          h,
          c: coins,
          repeat: i,
        });
    }
  }
  out.y = Math.max(0, out.y);
  out.total = Math.floor(out.y * (1 + out.h));
  return out;
}
export function previewScore(field: Field, piece?: Piece, pos?: number) {
  if (!piece || pos === undefined) return resolveScoring(field, false);
  return resolveScoring(
    {
      ...field,
      board: [
        ...field.board.filter((p) => p.pos !== pos),
        { piece, pos, age: 0 },
      ],
    },
    false,
  );
}
