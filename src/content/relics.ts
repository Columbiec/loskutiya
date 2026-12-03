import type { Relic } from "./schema";
export const relics: Relic[] = [
  {
    id: "thimble",
    name: ["Напёрсток", "Thimble"],
    rule: ["+1 лоскут в руку.", "Draw one extra tile."],
    rarity: 0,
    modifyHand: 1,
  },
  {
    id: "calendar",
    name: ["Календарь", "Calendar"],
    rule: ["+1 укладка за сезон.", "One extra placement each season."],
    rarity: 2,
    modifyPlaces: 1,
  },
  {
    id: "lens",
    name: ["Лупа", "Lens"],
    rule: [
      "Поселения с тремя или четырьмя соседями приносят свои бонусы ещё раз.",
      "Villages with at least three neighbors repeat.",
    ],
    rarity: 2,
    repeat: (c) => c.is(c.tile, "village") && c.near.length >= 3,
  },
  {
    id: "purse",
    name: ["Кошель", "Purse"],
    rule: [
      "+3 монеты при успешном сборе.",
      "Gain 3 coins on a successful harvest.",
    ],
    rarity: 1,
    onSeasonEnd: () => 3,
  },
  {
    id: "compass",
    name: ["Компас", "Compass"],
    rule: [
      "Раз за сезон переместите лоскут на пустую клетку.",
      "Move a tile to an empty cell once per season.",
    ],
    rarity: 1,
    move: true,
  },
  {
    id: "needle",
    name: ["Золотая игла", "Golden needle"],
    rule: [
      "Каждый мистический лоскут даёт ещё 0,5 гармонии.",
      "Mystic tiles gain +0.5 harmony.",
    ],
    rarity: 2,
    onScoreTile: (c) => ({ h: c.is(c.tile, "magic") ? 0.5 : 0 }),
  },
  {
    id: "comb",
    name: ["Гребень", "Weaving comb"],
    rule: ["Леса дают +1 урожай.", "Forests gain +1 yield."],
    rarity: 0,
    onScoreTile: (c) => ({ y: Number(c.is(c.tile, "forest")) }),
  },
  {
    id: "sickle",
    name: ["Серп", "Sickle"],
    rule: ["Поля дают +1 урожай.", "Fields gain +1 yield."],
    rarity: 0,
    onScoreTile: (c) => ({ y: Number(c.is(c.tile, "field")) }),
  },
  {
    id: "shell",
    name: ["Ракушка", "Seashell"],
    rule: ["Вода даёт +1 урожай.", "Water gains +1 yield."],
    rarity: 0,
    onScoreTile: (c) => ({ y: Number(c.is(c.tile, "water")) }),
  },
  {
    id: "pick",
    name: ["Медная кирка", "Copper pick"],
    rule: ["Горы дают +1 урожай.", "Mountains gain +1 yield."],
    rarity: 0,
    onScoreTile: (c) => ({ y: Number(c.is(c.tile, "mountain")) }),
  },
  {
    id: "key",
    name: ["Ключ", "Brass key"],
    rule: ["Поселения дают +1 урожай.", "Villages gain +1 yield."],
    rarity: 0,
    onScoreTile: (c) => ({ y: Number(c.is(c.tile, "village")) }),
  },
  {
    id: "salt",
    name: ["Болотная соль", "Bog salt"],
    rule: ["Болота дают +1 урожай.", "Marshes gain +1 yield."],
    rarity: 0,
    onScoreTile: (c) => ({ y: Number(c.is(c.tile, "marsh")) }),
  },
  {
    id: "hem",
    name: ["Кромка", "Hem"],
    rule: ["Лоскуты по краям дают +1 урожай.", "Edge tiles gain +1 yield."],
    rarity: 2,
    onScoreTile: (c) => ({ y: Number(c.edge) }),
  },
  {
    id: "pin",
    name: ["Булавка", "Pin"],
    rule: [
      "Первая укладка сезона приносит монету.",
      "The first stitch of a season earns a coin.",
    ],
    rarity: 0,
    onPlace: (n) => Number(n === 1),
  },
  {
    id: "bell",
    name: ["Колокольчик", "Bell"],
    rule: ["Одинокие лоскуты дают +1 урожай.", "Isolated tiles gain +1 yield."],
    rarity: 0,
    onScoreTile: (c) => ({ y: Number(!c.near.length) }),
  },
  {
    id: "ribbon",
    name: ["Лента", "Ribbon"],
    rule: [
      "Каждый лоскут с четырьмя соседями даёт ещё 0,5 гармонии.",
      "Gain +0.5 harmony with four neighbors.",
    ],
    rarity: 1,
    onScoreTile: (c) => ({ h: c.near.length === 4 ? 0.5 : 0 }),
  },
  {
    id: "knot",
    name: ["Узелок", "Knot"],
    rule: [
      "Если до удачного сбора у вас было 8 монет или больше, получите ещё 2.",
      "Earn 2 extra coins on success with at least 8 saved.",
    ],
    rarity: 1,
    onSeasonEnd: (n) => (n >= 8 ? 2 : 0),
  },
  {
    id: "chalk",
    name: ["Мелок", "Tailor chalk"],
    rule: [
      "Нейтральные лоскуты дают +2 урожая.",
      "Neutral tiles gain +2 yield.",
    ],
    rarity: 0,
    onScoreTile: (c) => ({ y: c.is(c.tile, "plain") ? 2 : 0 }),
  },
  {
    id: "spindle",
    name: ["Веретено", "Spindle"],
    rule: [
      "Лоскуты возрастом от двух сезонов дают +1 урожай.",
      "Tiles aged two seasons gain +1 yield.",
    ],
    rarity: 1,
    onScoreTile: (c) => ({ y: Number(c.tile.age >= 2) }),
  },
  {
    id: "bead",
    name: ["Бусина", "Bead"],
    rule: [
      "Лоскут даёт ещё 0,5 гармонии, если по соседству хотя бы три разных биома.",
      "Gain +0.5 harmony beside three distinct biomes.",
    ],
    rarity: 2,
    onScoreTile: (c) => ({ h: c.biomes >= 3 ? 0.5 : 0 }),
  },
  {
    id: "hook",
    name: ["Крючок", "Hook"],
    rule: [
      "Лоскут даёт ещё 2 урожая, если рядом есть и вода, и лес.",
      "Gain +2 yield beside water and forest.",
    ],
    rarity: 0,
    onScoreTile: (c) => ({ y: c.adj("water") && c.adj("forest") ? 2 : 0 }),
  },
  {
    id: "mirror",
    name: ["Зеркальце", "Mirror"],
    rule: [
      "Мистические лоскуты без соседей приносят свои бонусы ещё раз.",
      "Isolated mystic tiles trigger twice.",
    ],
    rarity: 2,
    repeat: (c) => c.is(c.tile, "magic") && !c.near.length,
  },
  {
    id: "wax",
    name: ["Вощёная нить", "Waxed thread"],
    rule: [
      "Четвёртая укладка сезона приносит 2 монеты.",
      "The fourth stitch of a season earns 2 coins.",
    ],
    rarity: 1,
    onPlace: (n) => (n === 4 ? 2 : 0),
  },
  {
    id: "brooch",
    name: ["Янтарная брошь", "Amber brooch"],
    rule: [
      "Улучшенные лоскуты дают +0,5 гармонии.",
      "Upgraded tiles gain +0.5 harmony.",
    ],
    rarity: 2,
    onScoreTile: (c) => ({ h: c.tile.piece.up > 0 ? 0.5 : 0 }),
  },
];
export const relicById: Record<string, Relic> = Object.fromEntries(
  relics.map((r) => [r.id, r]),
);
