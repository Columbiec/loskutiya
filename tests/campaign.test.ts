import { expect, it } from "vitest";
import {
  newGame,
  reduce,
  previewScore,
  openSeason,
  nextFlood,
} from "../src/engine/game";
import { resolveScoring } from "../src/engine/scoring";
it("предпросмотр, отмена и повторная укладка детерминированы", () => {
  const s = newGame("thread");
  const id = s.hand[0],
    p = s.deck.find((x) => x.id === id)!;
  const a = { type: "place" as const, id, pos: 0 };
  const n = reduce(s, a);
  expect(previewScore(s, p, 0).total).toBe(resolveScoring(n).total);
  expect(reduce(n, { type: "undo" })).toEqual(s);
  expect(reduce(newGame("thread"), a)).toEqual(n);
});
it("при трёх неудачах забег заканчивается", () => {
  let s = newGame("empty");
  for (let i = 0; i < 3; i++) {
    s = reduce(reduce(s, { type: "harvest" }), { type: "advance" });
  }
  expect(s.phase).toBe("lost");
  expect(s.threads).toBe(0);
});

it("повтор прилива сохраняет поле, затопление и цель", () => {
  const s = newGame("retry");
  const piece = s.deck[0];
  Object.assign(s, {
    season: 12,
    size: 7,
    target: 999,
    weather: "wind",
    boss: "tide",
    board: [{ piece, pos: 8, age: 2 }],
    blocked: [3, 4, 5, 6],
    tide: 7,
    used: 4,
    discarded: true,
    moved: true,
    hand: s.hand.filter((id) => id !== piece.id),
  });
  const result = reduce(s, { type: "harvest" });
  const next = reduce(result, { type: "advance" });
  expect(next).toMatchObject({
    phase: "lay",
    season: s.season,
    target: s.target,
    weather: s.weather,
    board: s.board,
    blocked: s.blocked,
    tide: s.tide,
    threads: s.threads - 1,
    used: 0,
    discarded: false,
    moved: false,
  });
  expect(next.hand).not.toContain(piece.id);
});

it("предупреждение о приливе совпадает с затоплением в следующем сезоне", () => {
  const s = newGame("shore");
  s.season = 11;
  openSeason(s, true);
  const flood = nextFlood(s);
  s.board = [{ piece: s.deck[0], pos: flood[0], age: 0 }];
  s.season++;
  openSeason(s, false);
  expect(flood).toHaveLength(4);
  expect(s.blocked).toEqual(flood);
  expect(s.board).toEqual([]);
  expect(s.deck[0]).toBeDefined();
});

it("саранча меняет прогноз и поле только при первой укладке", () => {
  const s = newGame("locust");
  s.boss = "locust";
  const first = s.deck.find((p) => p.type === "wheat")!;
  const second = s.deck.find((p) => p.type === "grove")!;
  s.hand = [first.id, second.id];
  const a = { type: "place" as const, id: first.id, pos: 0 };
  const n = reduce(s, a);
  expect(previewScore(s, first, 0, true)).toEqual(resolveScoring(n));
  expect(n.board).toEqual([]);
  expect(reduce(n, { type: "undo" })).toEqual(s);
  expect(
    reduce(n, { type: "place", id: second.id, pos: 0 }).board[0].piece,
  ).toBe(second);
});

it("бесплатный лоскут можно пропустить, а последний сбор ведёт к победе", () => {
  const s = newGame("victory");
  const skipped = reduce({ ...s, phase: "draft" }, { type: "skipDraft" });
  expect(skipped.phase).toBe("shop");
  expect(skipped.deck).toBe(s.deck);

  const won = reduce(
    { ...s, phase: "result", season: 12, wonSeason: true },
    { type: "advance" },
  );
  expect(won).toMatchObject({ phase: "won", completed: true });
  const event = reduce(won, { type: "endless" });
  expect(event).toMatchObject({ phase: "event", mode: "endless" });
  expect(reduce(event, { type: "choose", index: 0 })).toMatchObject({
    phase: "lay",
    season: 13,
    board: [],
  });
});

it("мост даёт хутору два разных биома, а погода не делает урожай поселения отрицательным", () => {
  const score = resolveScoring({
    size: 5,
    board: ["hamlet", "bridge", "cliff", "cliff"].map((type, id) => ({
      piece: { id, type, up: 0 },
      pos: [6, 7, 1, 5][id],
      age: 0,
    })),
    weather: "plague",
    boss: "",
    relics: [],
  });
  expect(score.steps[0]).toMatchObject({ y: 0, h: 1.5 });
});
