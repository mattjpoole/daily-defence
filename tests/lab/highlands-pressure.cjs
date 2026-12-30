// A full natural v5 rotation. No retries or forced families and encounters.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S}=require('../engine.cjs').previewEngine()
const {layout,attempt}=require('./player.cjs')
const {save}=require('./practice.cjs')
const plans=['balanced','ballistic','melee','magic']
function run(day){
 const g=S.createGame(day,5,5),map=layout(g)
 return [...plans,'balanced'].map((pref,i)=>{
  const profile=i===plans.length?'casual':'competent'
  const {waves,life}=attempt(structuredClone({...g,random:undefined}),map,profile,pref,0,[])
  const row={day,biome:g.biome,family:g.family,encounter:g.encounter,profile,pref,life}
  let before=10
  for(let j=0;j<5;j++){
   const wave=waves[j],after=wave?.life??before
   row['loss'+(j+1)]=before-after
   row['leaks'+(j+1)]=wave?.leaks.join('/')??''
   assert.equal(before>after,!!wave?.leaks.length)
   before=after
  }
  assert.equal(before,life)
  return row
 })
}
if(!isMainThread)parentPort.postMessage(workerData.flatMap(run))
else{
 const days=Array.from({length:365},(_,i)=>22643+i)
 const n=Math.min(6,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const worker=new Worker(__filename,{workerData:days.filter((_,j)=>j%n===i)})
  worker.once('message',resolve).once('error',reject)
 }))).then(parts=>{
  const rows=parts.flat().sort((a,b)=>a.day-b.day)
  assert.equal(rows.length,1825)
  save('tests/lab/highlands-pressure.csv',rows)
  console.log(rows.length,'first attempts')
 })
}
