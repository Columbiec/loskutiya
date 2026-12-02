import { it, expect } from "vitest";
import { hashSeed, sample } from "../src/engine/random";
it("replays a seed without replacement", () => {
  const a = { rng: hashSeed("linen") };
  const b = { ...a };
  expect(sample(a, [1, 2, 3], 4)).toEqual(sample(b, [1, 2, 3], 3));
  expect(a).toEqual(b);
});
