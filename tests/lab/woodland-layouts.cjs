// Run from the project root. Read only coordinate arrays from the three dev sketches.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {Simulation:S}=require('../engine.cjs')
const {gameOn,terrain}=require('./geometry.cjs')
const {preferences,attempt,layout}=require('./player.cjs')
const {read}=require('./biome-study.cjs')
const {save}=require('./practice.cjs')
const sketches=fs.readFileSync('dev/woodland-layouts.html','utf8').split('const sketches=')[1].split('async function show')[0]
const variants={}
for(const [title,id] of [['The Clearing','clearing'],['The Switchback','switchback'],['The Forest Edge','edge']]){
 const part=sketches.split("['"+title+"'")[1].split("['")[0]
 const coords=part.match(/\[\[-?\d+,\d+\](?:,\[\d+,\d+\])+\]/g)
 assert.equal(coords.length,2)
 const [route,pads]=coords.map(s=>JSON.parse(s))
 assert.equal(pads.length,8)
 variants[id]={terrain:{bridges:[]},route,routes:[route],pads,keep:route.at(-1),entrances:[{edge:'west',position:route[0],flag:[10,route[0][1]],routeIndex:0}]}
}
function run(day){
 const original=gameOn(terrain(day,'classic'),S.createGame(day,4,4))
 assert.equal(original.family,'classic')
 const rows=[]
 for(const [family,changes] of Object.entries({classic:{},...variants})){
  const base={...original,...changes,family}
  const map=layout(base)
  for(const pref in preferences){
   const g=gameOn(base,original)
   const {life,gold,waves}=attempt(g,map,'competent',pref,0,[])
   rows.push({day,encounter:g.encounter,family,length:map.length,pref,life,gold,win:+(life>0),perfect:+(life===10),firstLeak:waves.findIndex(w=>w.leaks.length)+1})
  }
 }
 return rows
}
if(!isMainThread)parentPort.postMessage(workerData.days.flatMap(run))
else{
 const refs=read('geometry-days').filter(r=>r.original==='classic'&&r.family==='classic')
 const days=[...new Set(refs.map(r=>+r.day))]
 assert.equal(days.length,49)
 const n=Math.min(8,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const worker=new Worker(__filename,{workerData:{days:days.filter((_,j)=>j%n===i)}})
  worker.once('message',resolve).once('error',reject)
 }))).then(groups=>{
  const rows=groups.flat().sort((a,b)=>a.day-b.day)
  assert.equal(rows.length,1176)
  for(const r of refs){
   const x=rows.find(x=>x.family==='classic'&&x.day===+r.day&&x.pref===r.pref)
   assert.deepEqual([x.encounter,x.life,x.gold],[r.encounter,+r.life,+r.gold])
  }
  save('tests/lab/woodland-layouts.csv',rows)
  console.log(rows.length,'battles,',refs.length,'Classic results reproduced')
 })
}
