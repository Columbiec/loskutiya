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
      c("Взять Шахту и Лужайку", "Take a Mine and a Meadow", 0, {
        tile: "mine",
        extra: 1,
      }),
      c("Получить 5 монет, цель +8%", "Gain 5 coins, next target +8%", 5, {
        debt: 8,
      }),
    ],
  },
  {
    name: ["Мост через топь", "Marsh crossing"],
    choices: [
      c("Взять Мост и Лужайку", "Take a Bridge and a Meadow", 0, {
        tile: "bridge",
        extra: 1,
      }),
      c("Восстановить нить, цель +15%", "Mend a thread, next target +15%", 0, {
        thread: 1,
        debt: 15,
      }),
    ],
  },
  {
    name: ["Ночная ярмарка", "Night fair"],
    choices: [
      c("Взять Рынок, цель +6%", "Take a Market, next target +6%", 0, {
        tile: "market",
        debt: 6,
      }),
      c("Получить 6 монет и Лужайку", "Gain 6 coins and a Meadow", 6, {
        extra: 1,
      }),
    ],
  },
  {
    name: ["Забытый сад", "Forgotten orchard"],
    choices: [
      c("Взять Сад и Лужайку", "Take an Orchard and a Meadow", 0, {
        tile: "orchard",
        extra: 1,
      }),
      c("Получить 4 монеты, цель +6%", "Gain 4 coins, next target +6%", 4, {
        debt: 6,
      }),
    ],
  },
  {
    name: ["Песня камней", "Song of stones"],
    choices: [
      c("Взять Руины, цель +10%", "Take Ruins, next target +10%", 0, {
        tile: "ruins",
        debt: 10,
      }),
      c("Взять Утёс и Лужайку", "Take a Cliff and a Meadow", 0, {
        tile: "cliff",
        extra: 1,
      }),
    ],
  },
  {
    name: ["Швея у дороги", "Roadside tailor"],
    choices: [
      c(
        "Восстановить нить и взять Лужайку",
        "Mend a thread and take a Meadow",
        0,
        { thread: 1, extra: 1 },
      ),
      c("Взять Хутор, цель +8%", "Take a Hamlet, next target +8%", 0, {
        tile: "hamlet",
        debt: 8,
      }),
    ],
  },
];
