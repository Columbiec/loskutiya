import { openSeason, type Game } from "./game";
export function debugSeason(state: Game, season: number) {
  const s = { ...state, season };
  openSeason(s, true);
  return s;
}
