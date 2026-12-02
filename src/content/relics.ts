import type {Relic} from './schema';
export const relics:Relic[]=[];
export const relicById:Record<string,Relic>=Object.fromEntries(relics.map(r=>[r.id,r]));
