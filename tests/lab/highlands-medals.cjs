const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation,Achievements}=require('../engine.cjs').previewEngine()
const {attempt,layout}=require('./player.cjs')
const species=['golem','berserker','bat']
function year(start){
 const rows=species.map(id=>({start,id,days:0,available:0,kills:0}))
 for(let day=start;day<start+365;day++){
  const g=Simulation.createGame(day,5,5)
  if(!rows.some(r=>g.population.includes(r.id)))continue
  const tracker=Achievements.attach(g,{},Achievements.fresh())
  attempt(g,layout(g),'competent','balanced',0,[])
  assert.equal(tracker.run.counts.kills||0,g.kills)
  for(const row of rows){
   const total=g.queues.flat().filter(id=>id.replace(/^elite_/,'')===row.id).length
   const kills=tracker.run.counts[row.id]||0
   assert.ok(kills<=total)
   if(total)row.days++
   row.available+=total
   row.kills+=kills
  }
 }
 return rows
}
if(isMainThread){
 Promise.all(Array.from({length:5},(_,i)=>new Promise((resolve,reject)=>{
  new Worker(__filename,{workerData:20818+i*365}).once('message',resolve).once('error',reject)
 }))).then(years=>console.table(years.flat()))
}else parentPort.postMessage(year(workerData))
