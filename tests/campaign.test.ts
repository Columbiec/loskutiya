import { expect, it } from "vitest";
import { newGame, reduce, projected } from "../src/engine/game";
import { resolveScoring } from "../src/engine/scoring";
it("предпросмотр, отмена и повторная укладка детерминированы", () => {
  const s = newGame("thread");
  const id = s.hand[0],
    p = s.deck.find((x) => x.id === id)!;
  const a = { type: "place" as const, id, pos: 0 };
  const n = reduce(s, a);
  expect(projected(s, p, 0).total).toBe(resolveScoring(n).total);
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
