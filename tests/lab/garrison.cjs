// Matched first attempts, v4 only. No changes to the shipped ruleset.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S}=require('../engine.cjs')
const {attempt,layout,profiles,preferences}=require('./player.cjs')
const {save}=require('./practice.cjs')
function policy(mode){
 const fought=new WeakMap()
 const stats={duels:0,repeats:0,ogres:0,third:0}
 return {stats,pick(g,j,u,eligible,inRange){
  let fallback
  for(const m of g.mobs){
   if(!eligible(m))continue
   if(!m.fought?.includes(j))return m
   if(mode==='current'||fought.get(m)?.has(u))continue
   if(mode==='front')return m
   fallback??=m
  }
  if(mode==='alone'&&fallback&&g.mobs.some(m=>m!==fallback&&inRange(m)))return
  return fallback
 },start(g,j,u,m){
  if(!fought.has(m))fought.set(m,new Set())
  const seen=fought.get(m)
  assert(!seen.has(u))
  seen.add(u)
  stats.duels++
  if(m.fought.includes(j)){
   stats.repeats++
   if(m.id.endsWith('ogre'))stats.ogres++
   if(m.fought.filter(k=>k===j).length===2)stats.third++
  }
 }}
}
function run(day,modes){
 const rows=[],fresh=()=>S.createGame(day,4,4),g=fresh(),map=layout(g)
 function compare(profile,pref,placement,options){
  for(const mode of modes){
   const garrison=policy(mode)
   const a=attempt(fresh(),map,profile,pref,0,[],{...options,garrison})
   const forts=a.actions.filter(x=>x[2]==='build'&&x[3]==='fort')
   const rear=forts.filter(x=>map.coverage.fort[x[4]].some(i=>i>=134)).length
   rows.push({day,biome:g.biome,encounter:g.encounter,profile,pref,placement,mode,life:a.life,forts:forts.length,rear,...garrison.stats})
  }
 }
 for(const p of Object.keys(profiles))for(const pref of Object.keys(preferences))compare(p,pref,'normal',{})
 for(const pref of ['balanced','melee'])for(const rearFort of [false,true]){
  const intelligence={squad:preferences[pref].slice(0,3),fixed:true,prior:{guard:1,ogre:1,bat:1,wolf:1,goblin:1,wisp:1}}
  compare('competent',pref,rearFort?'rear':'standard',{rearFort,intelligence,skills:'hero'})
 }
 return rows
}
if(!isMainThread&&workerData?.fortDays){
 for(const d of workerData.fortDays)parentPort.postMessage(run(d,workerData.modes))
}else if(require.main===module){
 const days=Array.from({length:+(process.argv[2]||120)},(_,i)=>20815+i)
 const alone=process.argv[3]==='alone'
 const modes=alone?['alone']:['current','backup','front']
 const rows=[],n=Math.min(alone?6:10,days.length,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{modes,fortDays:days.filter((_,j)=>j%n===i)}})
  w.on('message',data=>{
   rows.push(...data)
   if(rows.length%(280*modes.length)===0)console.log(rows.length/(28*modes.length),'days')
  }).once('error',reject).once('exit',c=>c?reject(Error('exit '+c)):resolve())
 }))).then(()=>{
  assert.equal(rows.length,days.length*28*modes.length)
  save(alone?'tests/lab/garrison-alone.csv':'tests/lab/garrison-days.csv',rows.sort((a,b)=>a.day-b.day))
 })
}
module.exports={policy,run}
