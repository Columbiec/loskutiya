import type { Local } from "./schema";
export const bosses: Record<string, { name: Local; rule: Local }> = {
  drought: {
    name: ["Великая засуха", "Great drought"],
    rule: [
      "Водные лоскуты сохраняют гармонию, но не дают урожая. Горы дают ещё по 1 урожаю. Цель выше на 30%.",
      "Water keeps its harmony but yields nothing. Mountains gain 1 yield each. The target is 30% higher.",
    ],
  },
  locust: {
    name: ["Саранча", "Locust swarm"],
    rule: [
      "После первой укладки саранча уберёт один лес или поле, если они есть. Прогноз покажет, какой лоскут вернётся в колоду.",
      "After your first placement, one forest or field tile returns to the deck, if present. The preview shows which one.",
    ],
  },
  tide: {
    name: ["Тёмный прилив", "Dark tide"],
    rule: [
      "В начале сезона вода закрывает четыре клетки на краю поля. Лоскуты с них возвращаются в колоду.",
      "The tide clears and seals four edge cells.",
    ],
  },
};
