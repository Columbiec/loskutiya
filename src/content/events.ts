import type { Local } from "./schema";
export interface Choice {
  name: Local;
  coins: number;
  tile?: string;
  thread?: number;
  extra?: number;
  debt?: number;
}
export interface LandEvent {
  name: Local;
  choices: [Choice, Choice];
}
const c = (
  ru: string,
  en: string,
  coins: number,
  other: Partial<Choice> = {},
): Choice => ({ name: [ru, en], coins, ...other });
export const events: LandEvent[] = [
  {
    name: ["Странствующий коробейник", "Traveling peddler"],
    choices: [
      c("Взять Шахту и лужайку", "Take a Mine and a Meadow", 0, {
        tile: "mine",
        extra: 1,
      }),
      c(
        "Получить 5 монет, следующая цель +8%",
        "Gain 5 coins, next target +8%",
        5,
        {
          debt: 8,
        },
      ),
    ],
  },
  {
    name: ["Мост через топь", "Marsh crossing"],
    choices: [
      c("Взять Мост и лужайку", "Take a Bridge and a Meadow", 0, {
        tile: "bridge",
        extra: 1,
      }),
      c(
        "Вернуть одну нить, следующая цель +15%",
        "Mend a thread, next target +15%",
        0,
        {
          thread: 1,
          debt: 15,
        },
      ),
    ],
  },
  {
    name: ["Ночная ярмарка", "Night fair"],
    choices: [
      c(
        "Взять Рынок, следующая цель +6%",
        "Take a Market, next target +6%",
        0,
        {
          tile: "market",
          debt: 6,
        },
      ),
      c("Получить 6 монет и лужайку", "Gain 6 coins and a Meadow", 6, {
        extra: 1,
      }),
    ],
  },
  {
    name: ["Забытый сад", "Forgotten orchard"],
    choices: [
      c("Взять Сад и лужайку", "Take an Orchard and a Meadow", 0, {
        tile: "orchard",
        extra: 1,
      }),
      c(
        "Получить 4 монеты, следующая цель +6%",
        "Gain 4 coins, next target +6%",
        4,
        {
          debt: 6,
        },
      ),
    ],
  },
  {
    name: ["Камни у дороги", "Song of stones"],
    choices: [
      c("Взять Руины, следующая цель +10%", "Take Ruins, next target +10%", 0, {
        tile: "ruins",
        debt: 10,
      }),
      c("Взять Утёс и лужайку", "Take a Cliff and a Meadow", 0, {
        tile: "cliff",
        extra: 1,
      }),
    ],
  },
  {
    name: ["Швея у дороги", "Roadside tailor"],
    choices: [
      c(
        "Вернуть одну нить и взять лужайку",
        "Mend a thread and take a Meadow",
        0,
        { thread: 1, extra: 1 },
      ),
      c(
        "Взять Хутор, следующая цель +8%",
        "Take a Hamlet, next target +8%",
        0,
        {
          tile: "hamlet",
          debt: 8,
        },
      ),
    ],
  },
];
