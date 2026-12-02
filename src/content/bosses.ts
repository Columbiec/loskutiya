import type { Local } from "./schema";
export const bosses: Record<string, { name: Local; rule: Local }> = {
  drought: {
    name: ["Великая засуха", "Great drought"],
    rule: [
      "Вода даёт 0 урожая, горы +1. Цель ×1,3.",
      "Water yields zero, mountains +1. Target ×1.3.",
    ],
  },
  locust: {
    name: ["Саранча", "Locust swarm"],
    rule: [
      "После укладки саранча съедает один лес или поле.",
      "After each stitch, a forest or field returns to the bag.",
    ],
  },
  tide: {
    name: ["Тёмный прилив", "Dark tide"],
    rule: [
      "Прилив смывает и закрывает четыре клетки кромки.",
      "The tide clears and seals four edge cells.",
    ],
  },
};
