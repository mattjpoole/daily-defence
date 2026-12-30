// Compare roads with identical enemy scripts. No Highland enemies or balance changes.
const assert=require('node:assert/strict')
const {Simulation:S}=require('../engine.cjs').previewEngine()
const {layout,attempt}=require('./player.cjs')
const {gameOn,coverageStats}=require('./geometry.cjs')
const {save}=require('./practice.cjs')
const families=['classic','clearing','edge','causeway','longroad','choke','moor','glen','switchback']
const towers=['fort','spire','archer']
const plans=['balanced','ballistic','melee','magic']
function measure(day,family){
 const version=families.indexOf(family)<6?4:5
 const base=S.createGame(day,version,version,{family,encounter:'mixed'})
 const map=layout(base)
 const result={day,family,length:Math.round(map.length)}
 for(const tower of towers){
  const {gap,multi}=coverageStats(map.coverage[tower],map.length)
  result[tower+'Gap']=Math.round(gap)
  result[tower+'Repeat']=multi
 }
 for(const encounter of ['mixed','siege']){
  const waves=S.createGame(day,4,4,{biome:'marshlands',encounter})
  for(const plan of plans){
   const g=gameOn(base,waves)
   // Hold pre-battle intelligence constant as well as the enemies.
   g.biome='marshlands'
   result[encounter+'_'+plan]=attempt(g,map,'competent',plan,0,[]).life
  }
 }
 return result
}
function report(count){
 const rows=[]
 for(const family of families){
  const days=Array.from({length:count},(_,i)=>measure(20818+i,family))
  rows.push(...days)
  const mean=key=>+(days.reduce((n,r)=>n+r[key],0)/count).toFixed(1)
  const summary={family,length:mean('length')}
  for(const tower of towers)summary[tower]=mean(tower+'Gap')+' / '+mean(tower+'Repeat')
  for(const id of ['mixed','siege']){
   const lives=days.flatMap(d=>plans.map(p=>d[id+'_'+p]))
   summary[id]=[lives.filter(n=>n>0).length,lives.filter(n=>n===10).length,lives.length].join('/')
  }
  console.log(JSON.stringify(summary))
 }
 return rows
}
if(require.main===module){
 const count=Number(process.argv[2]??8)
 assert.ok(Number.isInteger(count)&&count>0)
 const rows=report(count)
 if(process.argv[3])save(process.argv[3],rows)
}
