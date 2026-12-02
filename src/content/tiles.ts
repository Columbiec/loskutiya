import type {Tile,Biome,Local,Context,Reward} from './schema';
const t=(id:string,biome:Biome,name:Local,base:number,rule:Local,effect:(c:Context)=>Reward=()=>({})):Tile=>({id,biome,name,base,rule,effect});
export const tiles:Tile[]=[
t('grove','forest',['Роща','Grove'],2,['+1 урожай за соседний лес.','+1 yield per adjacent forest.'],c=>({y:c.adj('forest')})),
t('oak','forest',['Старый дуб','Old oak'],1,['+1 урожай за прожитый сезон, до +6.','+1 yield per season survived, up to 6.'],c=>({y:Math.min(6,c.tile.age)})),
t('forester','forest',['Лесник','Forester'],1,['+0,5 гармонии за другой лес в линии, до +2.','+0.5 harmony per other forest in line, up to 2.'],c=>({h:Math.min(2,c.line('forest')*.5)})),
t('wheat','field',['Пшеничное поле','Wheat field'],2,['+2 урожая рядом с водой.','+2 yield beside water.'],c=>({y:c.adj('water')?2:0})),
t('garden','field',['Огород','Garden'],1,['+1 урожай за соседнее поселение.','+1 yield per adjacent village.'],c=>({y:c.adj('village')})),
t('pasture','field',['Пастбище','Pasture'],2,['+1 урожай за другое поле в ряду.','+1 yield per other field in its row.'],c=>({y:c.line('field',true)})),
t('lake','water',['Озеро','Lake'],1,['Каждое соседнее поле даёт +1 урожай.','Each adjacent field gains +1 yield.']),
t('river','water',['Река','River'],1,['+1 урожай за воду в связной группе, до +5.','+1 yield per connected water tile, up to 5.'],c=>({y:Math.min(c.group('water'),5)})),
t('falls','water',['Водопад','Waterfall'],0,['+1 гармония рядом с горой.','+1 harmony beside a mountain.'],c=>({h:c.adj('mountain')?1:0})),
t('cliff','mountain',['Утёс','Cliff'],3,['Соседние поселения теряют 1 урожай, минимум 0.','Adjacent villages lose 1 yield, minimum 0.']),
t('mine','mountain',['Шахта','Mine'],2,['+2 урожая за соседнюю гору и +1 монета при сборе.','+2 yield per adjacent mountain and +1 harvest coin.'],c=>({y:c.adj('mountain')*2,c:1})),
t('hamlet','village',['Хутор','Hamlet'],2,['+0,5 гармонии за каждый биом по соседству.','+0.5 harmony per distinct adjacent biome.'],c=>({h:c.biomes*.5})),
t('meadow','plain',['Лужайка','Meadow'],1,['Даёт базовый урожай.','Produces its base yield.'])
];
export const tileById:Record<string,Tile>=Object.fromEntries(tiles.map(v=>[v.id,v]));
