// Inspect threat composition in the same v4 sample used by the player profiles.
// node tests/lab/encounters.cjs [days] [first seed]
const {GameConfig,Simulation:S}=require('../engine.cjs')
const {enemies,combat,rules,types}=GameConfig.get(4)
const count=Number(process.argv[2]??120),first=Number(process.argv[3]??20815)
const waves=[]
for(let day=first;day<first+count;day++){
 const g=S.createGame(day,4,4)
 for(const [i,q] of g.queues.entries()){
  const scale=combat.healthScale({wave:i})
  const row={encounter:g.encounter,wave:i+1,lead:0,hp:0,lives:0,seconds:0,speed:0,count:q.length}
  for(const type of types){row[type+'Weak']=0;row[type+'Resist']=0}
  row.seconds=(q.length-1)*(rules.spawnSeconds-i*rules.spawnReduction)*g.intervals[i]
  for(const id of q){
   const [,base,speed,,weak,resist,immune]=enemies[id]
   const hp=base*scale
   row.hp+=hp
   row.speed+=speed*(1+i*rules.speedGrowth)
   row.lives+=id.endsWith('ogre')?rules.ogreDamage:1
   if(id.replace(/^elite_/,'')===g.lead)row.lead+=hp
   row[types[weak]+'Weak']+=hp
   row[types[resist??immune]+'Resist']+=hp
  }
  waves.push(row)
 }
}
console.log('encounter,wave,days,meanHP,meanLifeCost,meanSpawnSpanSeconds,meanSpeed,signatureHP%,meleeWeak%,meleeResist%,ballisticWeak%,ballisticResist%,magicWeak%,magicResist%')
for(const rows of Object.values(Object.groupBy(waves,r=>r.encounter+r.wave))){
 const sum=k=>rows.reduce((n,row)=>n+row[k],0)
 const mean=k=>(sum(k)/rows.length).toFixed(1)
 const share=k=>(100*sum(k)/sum('hp')).toFixed(1)
 console.log([rows[0].encounter,rows[0].wave,rows.length,mean('hp'),mean('lives'),mean('seconds'),
  (sum('speed')/sum('count')).toFixed(1),share('lead'),...types.flatMap(t=>[share(t+'Weak'),share(t+'Resist')])].join(','))
}
