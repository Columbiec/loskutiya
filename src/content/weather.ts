import type { Local } from "./schema";
export const weather: Record<string, { name: Local; rule: Local }> = {
  dry: {
    name: ["Засуха", "Drought"],
    rule: ["Вода −1 урожай, горы +1.", "Water −1 yield, mountains +1."],
  },
  rain: {
    name: ["Ливень", "Downpour"],
    rule: ["Поля +1 урожай, горы −1.", "Fields +1 yield, mountains −1."],
  },
  fog: {
    name: ["Туман", "Fog"],
    rule: ["На один лоскут меньше в руке.", "Draw one fewer tile."],
  },
  frost: {
    name: ["Мороз", "Frost"],
    rule: [
      "Леса не стареют, поселения +1 урожай.",
      "Forests do not age, villages +1 yield.",
    ],
  },
  plenty: {
    name: ["Урожайный год", "Bounty"],
    rule: ["Цель сезона на 10% ниже.", "The season target is 10% lower."],
  },
  wind: {
    name: ["Ветер", "Wind"],
    rule: [
      "В начале сезона ветер переносит один лоскут.",
      "One tile moves when the season starts.",
    ],
  },
  eclipse: {
    name: ["Затмение", "Eclipse"],
    rule: [
      "Мистика удваивает свою гармонию.",
      "Mystic tiles double their harmony.",
    ],
  },
  plague: {
    name: ["Мор", "Blight"],
    rule: ["Поселения теряют 1 урожай.", "Villages lose 1 yield."],
  },
};
