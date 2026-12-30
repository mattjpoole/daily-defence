// Fixed seed blocks keep later runs comparable. First attempts only.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S}=require('../engine.cjs').previewEngine()
const {layout,attempt}=require('./player.cjs')
const {save}=require('./practice.cjs')
const families=['moor','glen','switchback']
const threats=['mixed','siege','awakening','reivers']
const preferences=['balanced','ballistic','melee','magic']
function run(day,matched){
 const rows=[],scripts=new Map(),roads=new Map()
 function play(version,options){
  const g=S.createGame(day,version,version,options)
  const {biome,family,encounter}=g
  if(matched){
   const script=JSON.stringify([g.population,g.queues,g.intervals])
   const road=JSON.stringify([g.route,g.pads,g.spot])
   assert.equal(script,scripts.get(encounter)??script)
   assert.equal(road,roads.get(family)??road)
   scripts.set(encounter,script)
   roads.set(family,road)
  }
  const map=layout(g)
  for(const pref of preferences){
   const game=structuredClone({...g,random:undefined})
   const {life,hero,waves}=attempt(game,map,'competent',pref,0,[])
   const loss={}
   let before=10
   for(let i=0;i<5;i++){
    const remaining=waves[i]?.life??before
    loss['loss'+(i+1)]=before-remaining
    before=remaining
   }
   assert.equal(before,life)
   rows.push({sample:matched?'matched':'rotation',day,version,biome,family,encounter,pref,hero,life,...loss})
  }
 }
 if(matched){
  for(const family of families)for(const encounter of threats)play(5,{family,encounter})
 }else for(const version of [4,5])play(version)
 return rows
}
if(!isMainThread){
 const rows=workerData.flatMap(day=>run(day,day<22643))
 parentPort.postMessage(rows)
}else if(require.main===module){
 const days=[...Array.from({length:24},(_,i)=>20818+i),...Array.from({length:120},(_,i)=>22643+i)]
 const n=Math.min(6,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const worker=new Worker(__filename,{workerData:days.filter((_,j)=>j%n===i)})
  worker.once('message',resolve).once('error',reject)
 }))).then(parts=>{
  const rows=parts.flat().sort((a,b)=>a.day-b.day)
  assert.equal(rows.length,2112)
  save(process.argv[2]??'tests/lab/highlands-one-ridge.csv',rows)
  console.log(rows.length,'first attempts')
 })
}
module.exports={run}
