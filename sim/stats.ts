import { newGame, reduce } from "../src/engine/game";
import { brain, botAction, type Bot } from "../src/engine/bot";
import { legacies } from "../src/content/legacies";
export interface ChoiceStat {
  offers: number;
  picks: number;
  runs: number;
  wins: number;
}
export interface Stats {
  bot: Bot;
  seed: number;
  runs: number;
  wins: number;
  locks: number;
  finish: number[];
  scores: number[][];
  decisions: number[];
  wonDecisions: number[];
  selection: Record<string, ChoiceStat>;
}
export function batch(kind: Bot, runs: number, seed: number, start = 0): Stats {
  const out: Stats = {
    bot: kind,
    seed,
    runs,
    wins: 0,
    locks: 0,
    finish: Array(12).fill(0),
    scores: Array.from({ length: 12 }, () => []),
    decisions: [],
    wonDecisions: [],
    selection: {},
  };
  for (let i = start; i < start + runs; i++) {
    let s = newGame(String(seed + i), legacies[i % 3].id);
    const b = brain(s.seed);
    const picks = new Set<string>();
    const stat = (key: string) =>
      (out.selection[key] ??= { offers: 0, picks: 0, runs: 0, wins: 0 });
    let actions = 0;
    while (!["won", "lost"].includes(s.phase) && actions++ < 400) {
      const a = botAction(s, kind, b);
      if (!a) break;
      const next = reduce(s, a);
      if (next === s) break;
      if (a.type === "harvest") out.scores[s.season - 1].push(next.last.total);
      if (s.phase === "draft") {
        s.draft.forEach((id) => stat(id).offers++);
        s.shop.forEach((o) => stat(o.id).offers++);
      }
      const id =
        a.type === "draft"
          ? s.draft[a.index]
          : a.type === "buy"
            ? s.shop[a.index].id
            : null;
      if (id) {
        stat(id).picks++;
        picks.add(id);
      }
      s = next;
    }
    const won = s.phase === "won";
    if (!won && s.phase !== "lost") out.locks++;
    out.wins += Number(won);
    out.finish[s.season - 1]++;
    out.decisions.push(b.decisions);
    if (won) out.wonDecisions.push(b.decisions);
    for (const id of picks) {
      stat(id).runs++;
      stat(id).wins += Number(won);
    }
  }
  return out;
}
