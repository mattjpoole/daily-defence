// Only change which casts are permitted. Keep both spells equipped for skills.
const {Simulation:S}=require('../engine.cjs')
const {attempt,layout,preferences,squad}=require('./player.cjs')
const {save}=require('./practice.cjs')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
function cohort(day){
 const g=S.createGame(day,4,4)
 if(!['swarm','court','raiders'].includes(g.encounter))return []
 const map=layout(g),rows=[]
 for(const pref in preferences){
  const [,a,b]=squad(g,'competent',pref)
  if(![a,b].includes('volley'))continue
  const other=a==='volley'?b:a
  const play=withhold=>attempt(S.createGame(day,4,4),map,'competent',pref,0,[],{withhold})
  const full=play(),without=play('volley'),only=play(other)
  rows.push({day,encounter:g.encounter,pref,other,full:full.life,without:without.life,only:only.life,
   volleyDamage:Math.round(full.damage.volley||0),otherDamage:Math.round(full.damage[other]||0),
   archerDamage:Math.round(Object.entries(full.damage).reduce((n,[k,v])=>n+(k.startsWith('archer')?v:0),0))})
 }
 return rows
}
if(!isMainThread&&workerData?.volley)parentPort.postMessage(workerData.volley.flatMap(cohort))
else if(require.main===module){
 const days=Array.from({length:120},(_,i)=>20815+i)
 Promise.all([0,1,2,3].map(j=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{volley:days.filter((_,i)=>i%4===j)}})
  w.on('message',resolve).on('error',reject)
 }))).then(parts=>{
  const rows=parts.flat().sort((a,b)=>a.day-b.day)
  save('tests/lab/volley-check.csv',rows)
  for(const [name,rs] of Object.entries(Object.groupBy(rows,r=>r.encounter))){
   console.log(name,rs.length,...['full','without','only'].map(k=>rs.filter(r=>r[k]===10).length))
  }
 })
}
