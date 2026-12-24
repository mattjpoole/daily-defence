const GameConfig=(()=>{
 const types=['melee','ballistic','magic']
 // name, damage type, price, power, reach, seconds between attacks
 const units={
  fort:['Garrison',0,60,18,52,.65],archer:['Archer',1,50,9,82,.48],spire:['Arcane',2,75,31,68,1.15],
  knight:['Knight',0,0,18,56,.7],ranger:['Ranger',1,0,10,78,.54],mage:['Mage',2,0,26,68,1.2],
  meteor:['Meteor',2,0,85,55,22],volley:['Volley',1,0,54,85,17],slam:['Quake',0,0,100,45,19]
 }
 // name, health, speed, bounty, weakness, resistance
 const enemies={
  goblin:['Goblin',49,18,5,1,2],wolf:['Wolf',62,30,6,0,1],guard:['Guard',141,14,9,2,0],
  wisp:['Wisp',92,23,8,1,2],ogre:['Ogre',580,12,25,2,1]
 }
 const towers=['archer','fort','spire'],heroes=['knight','ranger','mage'],spells=['meteor','volley','slam']
 const rules={
  startingGold:150,lives:10,breakSeconds:15,waveGold:25,upgradeCosts:[50,100],
  resale:.75,maxRank:2,powerBonus:.45,hasteReduction:.26,spellSlots:2,
  weakness:1.6,resistance:.6,holdSeconds:3,ogreDamage:4
 }
 const skillPaths=['Power','Haste']
 return {rules,skillPaths,types,units,enemies,towers,heroes,spells}
})()
