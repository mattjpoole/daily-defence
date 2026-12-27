// node tests/lab/woodland.cjs results.json [first UTC day] [days]
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {simulate}=require('./achievement-year.cjs')
const {run}=require('./reedwatch.cjs')
const {GameMap}=require('../engine.cjs')
const assert=require('node:assert/strict')
const encounters=['mixed','raiders','court']
function report(rows){
 const profiles=Object.keys(rows[0].life)
 const summary=[]
 for(const encounter of encounters){
  const group=rows.filter(r=>r.encounter===encounter)
  const attempts=group.reduce((n,r)=>n+profiles.length+r.attempts.length,0)
  console.log(encounter,attempts,'battles including practice and Reedwatch')
  for(const profile of [...profiles,'Best with practice','Reedwatch']){
   const lives=group.map(r=>profile==='Reedwatch'?r.reed:profile==='Best with practice'?Math.max(...r.attempts):r.life[profile])
   summary.push({encounter,profile,wins:lives.filter(x=>x>0).length,perfect:lives.filter(x=>x===10).length,
    meanLives:(lives.reduce((n,x)=>n+x,0)/group.length).toFixed(2)})
  }
 }
 console.table(summary)
}
function compare(day,i){
 const map=GameMap.daily(day,3)
 return encounters.map(encounter=>{
  const options={biome:'woodland',encounter}
  const test=GameMap.daily(day,3,options)
  assert.deepEqual(test.routes,map.routes)
  assert.deepEqual(test.pads,map.pads)
  const {runs}=simulate({day,i,encounter})
  const reed=run(day,{generator:3,family:'',...options})
  return {day,encounter,life:Object.fromEntries(Object.entries(runs).map(([id,a])=>[id,a[0].life])),
   attempts:runs.Perfectionist.map(r=>r.life),reed:reed.life}
 })
}
if(!isMainThread){
 for(const [day,i] of workerData)parentPort.postMessage(compare(day,i))
}else{
 const file=process.argv[2],first=Number(process.argv[3]||20814),count=Number(process.argv[4]||365)
 assert(file&&Number.isInteger(first)&&Number.isInteger(count)&&count>0)
 const days=Array.from({length:count},(_,i)=>[first+i,i]).filter(([d])=>GameMap.daily(d,3).biome==='woodland')
 assert(days.length)
 const rows=[],n=Math.min(8,days.length,require('node:os').availableParallelism())
 for(let j=0;j<n;j++)new Worker(__filename,{workerData:days.filter((_,i)=>i%n===j)}).on('message',batch=>{
  rows.push(...batch)
  const done=rows.length/3
  if(done%10===0||done===days.length)console.log(done,'of',days.length)
  if(done===days.length){
   require('node:fs').writeFileSync(file,JSON.stringify(rows.sort((a,b)=>a.day-b.day)))
   report(rows)
  }
 })
}
