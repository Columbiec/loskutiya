export type Lang = "ru" | "en";
export type Biome =
  | "forest"
  | "field"
  | "water"
  | "mountain"
  | "village"
  | "magic"
  | "marsh"
  | "plain";
export type Local = [string, string];
export type Reward = { y?: number; h?: number; c?: number };
export type Piece = { id: number; type: string; up: number; loan?: boolean };
export type Placed = { piece: Piece; pos: number; age: number };
export interface Context {
  tile: Placed;
  near: Placed[];
  board: Placed[];
  size: number;
  is: (p: Placed, b: Biome) => boolean;
  adj: (b: Biome) => number;
  all: (b: Biome) => number;
  line: (b: Biome, rowOnly?: boolean) => number;
  group: (b: Biome) => number;
  edge: boolean;
  biomes: number;
}
export interface Tile {
  id: string;
  biome: Biome;
  name: Local;
  base: number;
  rule: Local;
  effect: (ctx: Context) => Reward;
}
export interface Relic {
  id: string;
  name: Local;
  rule: Local;
  rarity: 0 | 1 | 2;
  modifyHand?: number;
  modifyPlaces?: number;
  onScoreTile?: (c: Context) => Reward;
  repeat?: (c: Context) => boolean;
  onSeasonEnd?: (wealth: number) => number;
  onPlace?: (used: number) => number;
  move?: boolean;
}
export const biomeNames: Record<Biome, Local> = {
  forest: ["Лес", "Forest"],
  field: ["Поле", "Field"],
  water: ["Вода", "Water"],
  mountain: ["Гора", "Mountain"],
  village: ["Поселение", "Village"],
  magic: ["Мистика", "Mystic"],
  marsh: ["Болото", "Marsh"],
  plain: ["Нейтральный", "Neutral"],
};
