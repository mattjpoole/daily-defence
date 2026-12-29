// Additional planning control. Retain Competent placement, movement, casting,
// reaction time and mistakes. Change squad selection, shopping and skill decisions.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {Simulation:S}=require('../engine.cjs')
const {attempt,layout}=require('./player.cjs')
const {prefs}=require('./woodland-intel.cjs')
const {save}=require('./practice.cjs')
if(!isMainThread){
 const rows=[]
 for(const day of workerData.days){
  const natural=S.createGame(day,4,4).biome
  const fresh=()=>S.createGame(day,4,4,{biome:'woodland'})
  const base=fresh(),map=layout(base)
  for(const pref of prefs)for(let seed=0;seed<4;seed++){
   const a=attempt(fresh(),map,'competent',pref,0,[],{randomSeed:seed*65537,
    selection:'adaptive',shopping:'adaptive',skills:'adaptive'})
   const order=a.actions.filter(x=>x[2]==='build').map(x=>x[3][0].toUpperCase()).join('')
   rows.push({day,natural,family:base.family,encounter:base.encounter,pref,seed,mode:'planning',reused:0,
    hero:a.hero,picks:a.picks.join('/'),order,skills:Object.keys(a.ranks).join('/'),life:a.life,casts:a.casts})
  }
 }
 parentPort.postMessage(rows)
}else{
 const n=Math.min(4,require('node:os').availableParallelism())
 const days=Array.from({length:120},(_,i)=>20815+i)
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{days:days.filter((_,j)=>j%n===i)}})
  w.once('message',resolve).once('error',reject)
 }))).then(groups=>{
  const rows=groups.flat().sort((a,b)=>a.day-b.day)
  save('tests/lab/woodland-planning-days.csv',rows)
  console.log(rows.length,'targeted planning attempts')
 })
}
