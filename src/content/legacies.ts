import type { Local } from "./schema";
export interface Legacy {
  id: string;
  name: Local;
  description: Local;
  tiles: string[];
  cost: number;
}
const base = [
  "grove",
  "wheat",
  "lake",
  "hamlet",
  "cliff",
  "garden",
  "pasture",
  "river",
  "oak",
  "meadow",
];
export const legacies: Legacy[] = [
  [
    "farmer",
    ["Фермер", "Farmer"],
    ["Поля, вода и уютные хутора.", "Fields, water and quiet hamlets."],
    ["wheat", "garden", "mill", "lake", "hamlet", "orchard"],
    0,
  ],
  [
    "ranger",
    ["Лесничий", "Ranger"],
    ["Соседние леса растут вместе.", "Build a canopy of neighboring forests."],
    ["grove", "grove", "oak", "pine", "forester", "hamlet"],
    0,
  ],
  [
    "miner",
    ["Горняк", "Miner"],
    [
      "Горные цепи, шахты и водопады.",
      "Mountain ranges, mines and waterfalls.",
    ],
    ["mine", "mine", "cliff", "falls", "ridge", "volcano"],
    0,
  ],
  [
    "mystic",
    ["Мистик", "Mystic"],
    ["Руины и повторные срабатывания.", "Ruins and repeated triggers."],
    ["ruins", "echo", "altar", "beacon", "circle", "hamlet"],
    8,
  ],
  [
    "trader",
    ["Торговец", "Trader"],
    ["Монеты и тесные кварталы.", "Coins and bustling neighborhoods."],
    ["market", "market", "inn", "loom", "hamlet", "mill"],
    10,
  ],
  [
    "bogdweller",
    ["Болотник", "Marsh keeper"],
    ["Риск и множители болот.", "Take risks with marsh multipliers."],
    ["bog", "bog", "witch", "peat", "reeds", "wisp"],
    12,
  ],
].map((row) => {
  const [id, name, description, extra, cost] = row as [
    string,
    Local,
    Local,
    string[],
    number,
  ];
  return { id, name, description, tiles: [...base, ...extra], cost };
});
export const unlocks: Record<string, number> = {
  mystic: 8,
  trader: 10,
  bogdweller: 12,
  wisp: 4,
  circle: 4,
  mirror: 6,
  brooch: 6,
};
