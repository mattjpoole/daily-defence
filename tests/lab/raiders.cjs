// Same sites, heroes, purchase policy and spells as the scheduled v3 Raiders audit.
// Keep the original Classic road and encounter on the v4 trial.
const assert=require('node:assert/strict')
const {GameMap}=require('../engine.cjs')
const {fight}=require('./effectiveness.cjs')
const trials=[]
for(let day=20815;day<20935;day++){
 const daily=GameMap.daily(day,3)
 if(daily.encounter!=='raiders')continue
 const options={encounter:'raiders',family:'classic'}
 const trial=GameMap.daily(day,4,options)
 assert.deepEqual(trial.route,daily.route)
 assert.deepEqual(trial.pads,daily.pads)
 for(const hero of ['mage','ranger'])for(const build of ['archer','arcane','mixed']){
  const result=fight(day,4,build,hero,0,undefined,options)
  if(day===20816)console.log('Silverleaf Bend',hero,build,result.lives,result.breaches.map(b=>b.id))
  trials.push(result)
 }
}
for(const [name,rows] of Object.entries(Object.groupBy(trials,r=>r.hero+' '+r.build))){
 console.log(name,rows.length,'runs',rows.filter(r=>r.life>0).length,'wins',rows.filter(r=>r.life===10).length,'perfect')
}
console.log('Breaches',Object.fromEntries(Object.entries(Object.groupBy(trials.flatMap(r=>r.breaches),b=>b.id)).map(([id,list])=>[id,list.length])))
