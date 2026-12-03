import { B } from "../content/balance";
import { legacies, unlocks } from "../content/legacies";
import { tiles, tileById } from "../content/tiles";
import { relics, relicById } from "../content/relics";
import { events } from "../content/events";
import { weather } from "../content/weather";
import type { Piece, Placed } from "../content/schema";
import { hashSeed, sample, random } from "./random";
import { resolveScoring, type Score, type Field } from "./scoring";
export type Phase =
  "lay" | "result" | "draft" | "shop" | "event" | "won" | "lost";
export type Mode = "normal" | "daily" | "endless";
export interface Offer {
  id: string;
  kind: "tile" | "relic";
  price: number;
  sold: boolean;
}
interface Undo {
  board: Placed[];
  hand: number[];
  rng: number;
  coins: number;
  used: number;
}
export interface Game extends Field {
  seed: string;
  rng: number;
  legacy: string;
  mode: Mode;
  phase: Phase;
  season: number;
  threads: number;
  coins: number;
  deck: Piece[];
  hand: number[];
  nextId: number;
  target: number;
  used: number;
  discarded: boolean;
  moved: boolean;
  undo: Undo | null;
  blocked: number[];
  handBonus: number;
  last: Score;
  wonSeason: boolean;
  draft: string[];
  shop: Offer[];
  event: number;
  debt: number;
  unlocks: string[];
  harvests: number;
  best: number;
  income: number;
  completed: boolean;
  claimed: number;
  tide: number;
  eventsSeen: number[];
}
export type Action =
  | { type: "place"; id: number; pos: number }
  | { type: "discard"; ids: number[] }
  | { type: "move"; from: number; to: number }
  | { type: "buy" | "draft" | "choose" | "cut" | "upgrade"; index: number }
  | {
      type: "skipDraft" | "advance" | "harvest" | "undo" | "expand" | "endless";
    };
const zero = (): Score => ({ y: 0, h: 0, c: 0, total: 0, steps: [] });
function add(s: Game, type: string, loan = false) {
  const p = { id: s.nextId++, type, up: 0, loan };
  s.deck = [...s.deck, p];
  return p;
}
export function places(s: Game) {
  return (
    B.places +
    s.relics.reduce((n, id) => n + (relicById[id].modifyPlaces ?? 0), 0)
  );
}
export function handSize(s: Game) {
  return Math.max(
    B.minHand,
    B.hand +
      s.handBonus +
      s.relics.reduce((n, id) => n + (relicById[id].modifyHand ?? 0), 0) -
      Number(s.weather === "fog"),
  );
}
export function available(s: Game) {
  const used = new Set([...s.board.map((p) => p.piece.id), ...s.hand]);
  return s.deck.filter((p) => !used.has(p.id));
}
export function region(s: Game) {
  return Math.floor((s.season - 1) / 4);
}
export function seasonInRegion(s: Game) {
  return (s.season - 1) % 4;
}
export function validPos(s: Game, p: Piece, pos: number) {
  return (
    Number.isInteger(pos) &&
    pos >= 0 &&
    pos < s.size ** 2 &&
    !s.blocked.includes(pos) &&
    (p.type === "patch" || !s.board.some((t) => t.pos === pos))
  );
}
function draw(s: Game) {
  s.hand = [];
  const pool = available(s);
  while (pool.length < B.minHand) pool.push(add(s, "meadow", true));
  s.hand = sample(s, pool, handSize(s)).map((p) => p.id);
}
function floodCells(
  region: number,
  size: number,
  offset: number,
  boss: boolean,
) {
  if (region < 2) return [];
  const edge = size - 1;
  const ring = Array.from({ length: 4 * edge }, (_, i) => {
    const step = i % edge;
    if (i < edge) return step;
    if (i < 2 * edge) return step * size + edge;
    if (i < 3 * edge) return edge * size + edge - step;
    return (edge - step) * size;
  });
  return Array.from(
    { length: boss ? B.bossFlood : B.seasonFlood },
    (_, i) => ring[(offset + i) % ring.length],
  );
}
export function nextFlood(s: Game) {
  return seasonInRegion(s) === 3
    ? []
    : floodCells(region(s), s.size, s.tide, seasonInRegion(s) === 2);
}
export function openSeason(s: Game, clear: boolean) {
  const r = region(s),
    i = seasonInRegion(s);
  s.size = B.size[Math.min(2, r)];
  if (clear) {
    s.board = [];
    s.deck = s.deck.filter((p) => !p.loan);
    s.tide = 0;
  }
  s.weather = sample(s, Object.keys(weather), 1)[0];
  s.boss = i === 3 ? ["drought", "locust", "tide"][Math.min(2, r)] : "";
  s.board = s.board.map((p) => ({
    ...p,
    age:
      p.age +
      Number(
        !(s.weather === "frost" && tileById[p.piece.type].biome === "forest"),
      ),
  }));
  s.blocked = floodCells(r, s.size, s.tide, s.boss === "tide");
  s.tide += s.blocked.length;
  s.board = s.board.filter((p) => !s.blocked.includes(p.pos));
  if (s.weather === "wind" && s.board.length) {
    const empty = Array.from({ length: s.size ** 2 }, (_, j) => j).filter(
      (j) => !s.board.some((p) => p.pos === j) && !s.blocked.includes(j),
    );
    if (empty.length) {
      const chosen = sample(s, s.board, 1)[0];
      s.board = s.board.map((p) =>
        p === chosen ? { ...p, pos: sample(s, empty, 1)[0] } : p,
      );
    }
  }
  s.target = Math.ceil(
    B.targets[Math.min(2, r)][i] *
      (s.weather === "plenty" ? B.harvestYear : 1) *
      (s.boss === "drought" ? B.droughtBoss : 1) *
      (1 + s.debt / 100) *
      B.endlessGrowth ** Math.max(0, r - 2),
  );
  s.debt = 0;
  openAttempt(s);
}
function openAttempt(s: Game) {
  s.used = 0;
  s.moved = false;
  s.discarded = false;
  s.undo = null;
  s.phase = "lay";
  draw(s);
}
export function newGame(
  seed: string,
  legacy = "farmer",
  mode: Mode = "normal",
  unlocked: string[] = [],
): Game {
  const s: Game = {
    seed,
    rng: hashSeed(seed),
    legacy,
    mode,
    season: 1,
    size: 5,
    board: [],
    weather: "",
    boss: "",
    threads: B.threads,
    coins: B.coins,
    relics: [],
    deck: [],
    hand: [],
    nextId: 1,
    target: 0,
    used: 0,
    discarded: false,
    moved: false,
    undo: null,
    blocked: [],
    handBonus: 0,
    last: zero(),
    wonSeason: false,
    draft: [],
    shop: [],
    event: 0,
    debt: 0,
    unlocks: mode === "daily" ? [] : [...unlocked],
    phase: "lay",
    harvests: 0,
    best: 0,
    income: 0,
    completed: false,
    claimed: 0,
    tide: 0,
    eventsSeen: [],
  };
  for (const t of (legacies.find((l) => l.id === legacy) ?? legacies[0]).tiles)
    add(s, t);
  openSeason(s, true);
  return s;
}
function applyPlace(s: Game, p: Piece, pos: number) {
  s.board = [
    ...s.board.filter((t) => t.pos !== pos),
    { piece: p, pos, age: 0 },
  ];
  if (s.boss === "locust" && s.used === 0) {
    const victims = s.board.filter((t) =>
      ["forest", "field"].includes(tileById[t.piece.type].biome),
    );
    if (victims.length) {
      const at = Math.floor(random(s) * victims.length);
      s.board = s.board.filter((t) => t !== victims[at]);
    }
  }
}
export function previewScore(s: Game, p: Piece, pos: number, log = false) {
  const copy = { ...s };
  applyPlace(copy, p, pos);
  return resolveScoring(copy, log);
}
function offers(s: Game) {
  const pool = tiles
    .filter((t) => !(t.id in unlocks) || s.unlocks.includes(t.id))
    .map((t) => t.id);
  s.draft = sample(s, pool, 3);
  s.shop = [
    ...sample(s, pool, 3).map((id) => ({
      id,
      kind: "tile" as const,
      price: B.tilePrice,
      sold: false,
    })),
    ...sample(
      s,
      relics.filter(
        (r) =>
          !s.relics.includes(r.id) &&
          (!(r.id in unlocks) || s.unlocks.includes(r.id)),
      ),
      2,
    ).map((r) => ({
      id: r.id,
      kind: "relic" as const,
      price: B.relicPrices[r.rarity],
      sold: false,
    })),
  ];
}
function afterMarket(s: Game) {
  if (seasonInRegion(s) === 3) {
    if (s.season === 12 && !s.completed) {
      s.completed = true;
      s.phase = "won";
    } else {
      let pool = events
        .map((_, i) => i)
        .filter((i) => !s.eventsSeen.includes(i));
      if (!pool.length) {
        s.eventsSeen = [];
        pool = events.map((_, i) => i);
      }
      s.event = sample(s, pool, 1)[0];
      s.eventsSeen = [...s.eventsSeen, s.event];
      s.phase = "event";
    }
  } else {
    s.season++;
    openSeason(s, false);
  }
}
export function reduce(state: Game, a: Action): Game {
  const s = { ...state };
  if (
    a.type === "place" &&
    s.phase === "lay" &&
    s.used < places(s) &&
    s.hand.includes(a.id)
  ) {
    const p = s.deck.find((t) => t.id === a.id)!;
    if (!validPos(s, p, a.pos)) return state;
    s.undo = {
      board: s.board,
      used: s.used,
      hand: s.hand,
      rng: s.rng,
      coins: s.coins,
    };
    applyPlace(s, p, a.pos);
    s.hand = s.hand.filter((id) => id !== a.id);
    s.used++;
    for (const id of s.relics) s.coins += relicById[id].onPlace?.(s.used) ?? 0;
    return s;
  }
  if (a.type === "undo" && s.phase === "lay" && s.undo) {
    return { ...s, ...s.undo, undo: null };
  }
  if (
    a.type === "move" &&
    s.phase === "lay" &&
    !s.moved &&
    s.relics.includes("compass") &&
    s.board.some((t) => t.pos === a.from) &&
    validPos(s, { id: 0, type: "grove", up: 0 }, a.to)
  ) {
    s.board = s.board.map((p) => (p.pos === a.from ? { ...p, pos: a.to } : p));
    s.moved = true;
    s.undo = null;
    return s;
  }
  if (a.type === "discard" && s.phase === "lay" && !s.discarded) {
    const ids = [...new Set(a.ids)];
    if (
      !ids.length ||
      ids.length > B.discard ||
      ids.some((id) => !s.hand.includes(id))
    )
      return state;
    const spare = available(s);
    while (spare.length < ids.length) spare.push(add(s, "meadow", true));
    s.hand = [
      ...s.hand.filter((id) => !ids.includes(id)),
      ...sample(s, spare, ids.length).map((p) => p.id),
    ];
    s.discarded = true;
    s.undo = null;
    return s;
  }
  if (a.type === "harvest" && s.phase === "lay") {
    s.last = resolveScoring(s);
    s.harvests++;
    s.best = Math.max(s.best, s.last.total);
    s.wonSeason = s.last.total >= s.target;
    s.income = 0;
    if (s.wonSeason) {
      s.income =
        B.income +
        Math.min(
          B.overpayCap,
          Math.floor((s.last.total / s.target - 1) / B.overpayStep),
        ) +
        Math.min(B.interestCap, Math.floor(s.coins / B.interestStep)) +
        s.last.c +
        s.relics.reduce(
          (n, id) => n + (relicById[id].onSeasonEnd?.(s.coins) ?? 0),
          0,
        );
      s.coins += s.income;
    } else {
      s.threads--;
    }
    s.phase = "result";
    s.undo = null;
    return s;
  }
  if (a.type === "advance" && s.phase === "result") {
    if (!s.threads) {
      s.phase = "lost";
    } else if (s.wonSeason && s.season === 12 && !s.completed) {
      s.completed = true;
      s.phase = "won";
    } else if (s.wonSeason) {
      offers(s);
      s.phase = "draft";
    } else {
      if (seasonInRegion(s) === 3) openAttempt(s);
      else {
        s.season++;
        openSeason(s, false);
      }
    }
    return s;
  }
  if (a.type === "draft" && s.phase === "draft" && s.draft[a.index]) {
    add(s, s.draft[a.index]);
    s.phase = "shop";
    return s;
  }
  if (a.type === "skipDraft" && s.phase === "draft") {
    s.phase = "shop";
    return s;
  }
  if (a.type === "buy" && s.phase === "shop") {
    const o = s.shop[a.index];
    if (!o || o.sold || s.coins < o.price) return state;
    s.coins -= o.price;
    s.shop = s.shop.map((v, i) => (i === a.index ? { ...v, sold: true } : v));
    if (o.kind === "tile") add(s, o.id);
    else s.relics = [...s.relics, o.id];
    return s;
  }
  if ((a.type === "cut" || a.type === "upgrade") && s.phase === "shop") {
    const p = s.deck.find((x) => x.id === a.index);
    const price = a.type === "cut" ? B.cutPrice : B.upgradePrice;
    if (
      !p ||
      p.loan ||
      s.coins < price ||
      (a.type === "cut" && s.deck.filter((v) => !v.loan).length <= B.minHand)
    )
      return state;
    s.coins -= price;
    if (a.type === "cut") {
      s.deck = s.deck.filter((x) => x !== p);
      s.board = s.board.filter((x) => x.piece.id !== p.id);
      s.hand = s.hand.filter((id) => id !== p.id);
    } else {
      const next = { ...p, up: p.up + 1 };
      s.deck = s.deck.map((v) => (v === p ? next : v));
      s.board = s.board.map((v) =>
        v.piece.id === p.id ? { ...v, piece: next } : v,
      );
    }
    return s;
  }
  if (
    a.type === "expand" &&
    s.phase === "shop" &&
    s.coins >= B.handPrice &&
    s.handBonus + B.hand < B.maxHand
  ) {
    s.coins -= B.handPrice;
    s.handBonus++;
    return s;
  }
  if (a.type === "advance" && s.phase === "shop") {
    afterMarket(s);
    return s;
  }
  if (
    a.type === "choose" &&
    s.phase === "event" &&
    events[s.event].choices[a.index]
  ) {
    const e = events[s.event].choices[a.index];
    s.coins += e.coins;
    if (e.tile) add(s, e.tile);
    if (e.extra) add(s, "meadow");
    s.threads = Math.min(B.threads, s.threads + (e.thread ?? 0));
    s.debt = e.debt ?? 0;
    s.season++;
    openSeason(s, true);
    return s;
  }
  if (a.type === "endless" && s.phase === "won") {
    s.mode = "endless";
    afterMarket(s);
    return s;
  }
  return state;
}
