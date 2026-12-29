// On the 49 natural Woodland days, suppress each equipped spell separately.
// The original squad, skill rules and execution seed stay in place. Later choices may change.
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S}=require('../engine.cjs')
const {attempt,layout,squad}=require('./player.cjs')
const {read}=require('./biome-study.cjs')
const {save}=require('./practice.cjs')
const prefs=['magic','melee','ballistic']
if(!isMainThread){
 const rows=[]
 for(const day of workerData.days){
  const fresh=()=>S.createGame(day,4,4)
  const g=fresh(),map=layout(g)
  assert.equal(g.biome,'woodland')
  for(const pref of prefs){
   const [hero,...picks]=squad(g,'competent',pref)
   for(const withhold of picks)for(let seed=0;seed<4;seed++){
    const a=attempt(fresh(),map,'competent',pref,0,[],{withhold,randomSeed:seed*65537})
    assert.ok(!a.actions.some(x=>x[2]==='cast'&&x[3]===withhold))
    rows.push({day,encounter:g.encounter,pref,seed,hero,withhold,life:a.life})
   }
  }
 }
 parentPort.postMessage(rows)
}else{
 const days=read('magic-days').filter(r=>r.mode==='magic'&&r.biome==='woodland').map(r=>+r.day)
 assert.equal(days.length,49)
 const n=Math.min(3,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{days:days.filter((_,j)=>j%n===i)}})
  w.once('message',resolve).once('error',reject)
 }))).then(groups=>{
  const rows=groups.flat().sort((a,b)=>a.day-b.day)
  assert.equal(rows.length,1176)
  save('tests/lab/woodland-spells-days.csv',rows)
  console.log(rows.length,'individual spell controls')
 })
}
