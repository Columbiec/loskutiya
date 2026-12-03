import { B } from "../content/balance";
import type { Game } from "./game";
import type { Lang } from "../content/schema";
import { unlocks } from "../content/legacies";
import { tileById } from "../content/tiles";
import { relicById } from "../content/relics";
export interface Settings {
  lang: Lang;
  volume: number;
  mute: boolean;
  reduced: boolean;
  safeColors: boolean;
  large: boolean;
  tutorial: boolean;
  speed: number;
}
export interface RecordEntry {
  seed: string;
  mode: string;
  season: number;
  best: number;
  won: boolean;
  spools: number;
}
export interface Save {
  version: 2;
  settings: Settings;
  game: Game | null;
  spools: number;
  unlocks: string[];
  records: RecordEntry[];
}
export const saveKey = "loskutiya.workshop";
export function fresh(): Save {
  return {
    version: 2,
    settings: {
      lang: "ru",
      volume: 0.45,
      mute: false,
      reduced: false,
      safeColors: false,
      large: false,
      tutorial: true,
      speed: 1,
    },
    game: null,
    spools: 0,
    unlocks: [],
    records: [],
  };
}
export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(saveKey);
    if (!raw) return fresh();
    const data = JSON.parse(raw);
    if (![1, 2].includes(data.version)) return fresh();
    const d = {
      ...fresh(),
      ...data,
      version: 2,
      settings: { ...fresh().settings, ...data.settings },
    } as Save;
    if (data.version === 1) {
      d.spools = data.spools ?? data.bobbins ?? 0;
      if (d.game)
        d.game = { eventsSeen: [], tide: 0, claimed: 0, ...data.game };
    }
    if (
      d.game &&
      (!Array.isArray(d.game.deck) ||
        !d.game.deck.every((p) => tileById[p.type]) ||
        !d.game.relics.every((id) => relicById[id]))
    )
      d.game = null;
    return d;
  } catch {
    return fresh();
  }
}
export function persist(s: Save) {
  try {
    localStorage.setItem(saveKey, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
export function claim(s: Save) {
  const g = s.game;
  if (!g || !["won", "lost"].includes(g.phase) || g.harvests <= g.claimed)
    return;
  const spools =
    (g.harvests - g.claimed) * B.spoolSeason +
    (g.phase === "won" ? B.spoolWin : 0);
  g.claimed = g.harvests;
  s.spools += spools;
  s.records.unshift({
    seed: g.seed,
    mode: g.mode,
    season: g.season,
    best: g.best,
    won: g.completed,
    spools,
  });
  s.records = s.records.slice(0, 40);
}
export function unlock(s: Save, id: string) {
  const cost = unlocks[id];
  if (!cost || s.unlocks.includes(id) || s.spools < cost) return false;
  s.spools -= cost;
  s.unlocks.push(id);
  return true;
}
export function dailySeed(date = new Date()) {
  return "daily-" + date.toISOString().slice(0, 10);
}
