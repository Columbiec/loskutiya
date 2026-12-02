// Экономика, цели, ограничения и параметры модели времени.
export const B={size:[5,6,7],targets:[[12,20,32,65],[30,50,80,150],[55,95,150,300]],scale:[1,1,1],endlessGrowth:1.55,
  hand:5,minHand:3,places:4,coins:4,threads:3,deck:16,discard:2,
  income:3,overpayCap:3,overpayStep:.25,interestStep:5,interestCap:3,harvestYear:.9,droughtBoss:1.3,
  tilePrice:3,relicPrices:[6,8,11],cutPrice:3,upgradePrice:4,handPrice:8,maxHand:8,
  spoolSeason:1,spoolWin:6,decisionSeconds:[8,12],echoCap:3,stepMs:440} as const;
