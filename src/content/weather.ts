import type { Local } from "./schema";
export const weather: Record<string, { name: Local; rule: Local }> = {
  dry: {
    name: ["Засуха", "Drought"],
    rule: [
      "Водные лоскуты теряют по 1 урожаю, горы получают по 1.",
      "Water −1 yield, mountains +1.",
    ],
  },
  rain: {
    name: ["Ливень", "Downpour"],
    rule: [
      "Поля получают по 1 урожаю, горы теряют по 1.",
      "Fields +1 yield, mountains −1.",
    ],
  },
  fog: {
    name: ["Туман", "Fog"],
    rule: ["На один лоскут меньше в руке.", "Draw one fewer tile."],
  },
  frost: {
    name: ["Мороз", "Frost"],
    rule: [
      "В этот сезон леса не взрослеют. Поселения дают ещё по 1 урожаю.",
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
      "Мистические лоскуты дают вдвое больше гармонии.",
      "Mystic tiles double their harmony.",
    ],
  },
  plague: {
    name: ["Мор", "Blight"],
    rule: ["Поселения теряют 1 урожай.", "Villages lose 1 yield."],
  },
};
