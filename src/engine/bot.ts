import { random, sample, hashSeed } from "./random";
import { places, reduce, validPos, type Game, type Action } from "./game";
import { resolveScoring, adjacent } from "./scoring";
import { tileById } from "../content/tiles";
import { B } from "../content/balance";
export type Bot = "random" | "greedy" | "lookahead";
export interface Brain {
  rng: number;
  decisions: number;
}
export const brain = (seed: string): Brain => ({
  rng: hashSeed("bot/" + seed),
  decisions: 0,
});
function options(s: Game, b: Brain, n: number) {
  const pieces = s.hand.map((id) => s.deck.find((p) => p.id === id)!);
  const result: Action[] = [];
  for (let i = 0; i < n; i++) {
    const p = pieces[i % pieces.length];
    let cells = Array.from({ length: s.size ** 2 }, (_, j) => j).filter((j) =>
      validPos(s, p, j),
    );
    if (!cells.length) continue;
    if (i > 0 && s.board.length && random(b) < 0.85) {
      const connected = cells.filter((j) =>
        s.board.some((t) => adjacent(j, t.pos, s.size)),
      );
      if (connected.length) cells = connected;
    }
    const pos = cells[Math.floor(random(b) * cells.length)];
    result.push({ type: "place", id: p.id, pos });
  }
  return result;
}
function value(s: Game, id: string) {
  const p = tileById[id];
  if (!p) return 0;
  return (
    p.base +
    Number(
      ["ruins", "hamlet", "bog", "forester", "volcano", "witch"].includes(id),
    ) *
      5 +
    Number(["echo", "mine", "falls", "orchard"].includes(id)) * 2 +
    s.deck.filter((t) => tileById[t.type].biome === p.biome).length * 0.14
  );
}
export function botAction(s: Game, kind: Bot, b: Brain): Action | null {
  b.decisions++;
  if (s.phase === "lay") {
    if (s.used >= places(s) || !s.hand.length) return { type: "harvest" };
    const candidates = options(
      s,
      b,
      kind === "random" ? 1 : kind === "greedy" ? 3 : 7,
    );
    if (!candidates.length) return { type: "harvest" };
    b.decisions++; // choice of card and destination
    if (kind === "random") return candidates[0];
    let best = candidates[0],
      high = -Infinity;
    const ranked = candidates.map((a) => {
      const state = reduce(s, a);
      return { a, state, score: resolveScoring(state, false).total };
    });
    ranked.sort((a, b) => b.score - a.score);
    if (ranked.length > 1) b.decisions++; // inspect a second placement forecast
    if (kind === "lookahead") {
      for (const v of ranked.slice(0, 3)) {
        let future = v.score;
        if (v.state.hand.length && v.state.used < places(v.state)) {
          for (const a of options(v.state, b, 3))
            future = Math.max(
              future,
              resolveScoring(reduce(v.state, a), false).total,
            );
        }
        const estimate = v.score * 0.4 + future * 0.6;
        if (estimate > high) {
          high = estimate;
          best = v.a;
        }
      }
    } else best = ranked[0].a;
    if (
      !s.discarded &&
      s.used === 0 &&
      ranked[0].score < resolveScoring(s, false).total + 2 &&
      s.hand.length >= 3
    ) {
      return { type: "discard", ids: s.hand.slice(0, 2) };
    }
    return best;
  }
  if (s.phase === "result") return { type: "advance" };
  if (s.phase === "draft") {
    const ix =
      kind === "random"
        ? Math.floor(random(b) * 3)
        : s.draft
            .map((id) => value(s, id))
            .reduce((idx, v, i, arr) => (v > arr[idx] ? i : idx), 0);
    return { type: "draft", index: ix };
  }
  if (s.phase === "shop") {
    const choices = s.shop
      .map((o, i) => ({ o, i }))
      .filter(({ o }) => !o.sold && o.price <= s.coins);
    if (kind === "random") {
      if (choices.length && random(b) < 0.55)
        return { type: "buy", index: sample(b, choices, 1)[0].i };
    } else {
      const picks = choices.filter(
        ({ o }) => o.kind === "relic" && o.id !== "compass",
      );
      if (picks.length) {
        const rating = (id: string) =>
          [
            "calendar",
            "hem",
            "ribbon",
            "bead",
            "lens",
            "needle",
            "thimble",
            "spindle",
          ].includes(id)
            ? 2
            : 1;
        picks.sort((a, b) => rating(b.o.id) - rating(a.o.id));
        return { type: "buy", index: picks[0].i };
      }
      if (s.coins >= B.tilePrice + 4) {
        const pick = choices.find(
          ({ o }) => o.kind === "tile" && value(s, o.id) > 6,
        );
        if (pick) return { type: "buy", index: pick.i };
      }
      if (s.coins >= B.upgradePrice + 7) {
        const deck = s.deck
          .filter((p) => !p.loan)
          .sort((a, b) => value(s, b.type) - value(s, a.type));
        return { type: "upgrade", index: deck[0].id };
      }
    }
    return { type: "advance" };
  }
  if (s.phase === "event")
    return { type: "choose", index: Math.floor(random(b) * 2) };
  return null;
}
