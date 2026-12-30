const {Simulation:S}=require('../engine.cjs')
const {attempt,layout}=require('./player.cjs')
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads')
const {read}=require('./biome-study.cjs')
const {save}=require('./practice.cjs')
const modes=['magic','ballistic','melee']
if(!isMainThread){
 const rows=[]
 for(const day of workerData.days){
  const map=layout(S.createGame(day,4,4))
  for(let seed=1;seed<=3;seed++)for(const mode of modes){
   const g=S.createGame(day,4,4)
   const a=attempt(g,map,'competent',mode,0,[],{randomSeed:seed*65537})
   rows.push({day,biome:g.biome,family:g.family,encounter:g.encounter,mode,seed,life:a.life})
  }
 }
 parentPort.postMessage(rows)
}else{
 const days=process.argv[3]?Array.from({length:120},(_,i)=>Number(process.argv[3])+i):
  read('magic-days').filter(r=>r.mode==='magic').map(r=>+r.day)
 const n=Math.min(10,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{days:days.filter((_,j)=>j%n===i)}})
  w.once('message',resolve).once('error',reject)
 }))).then(groups=>save(process.argv[2]??'tests/lab/magic-repeat-days.csv',groups.flat().sort((a,b)=>a.day-b.day)))
}
