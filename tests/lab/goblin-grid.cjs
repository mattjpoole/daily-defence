// 120 natural days plus the 14 additional Woodland Raiders scripts from the previous audit.
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {Simulation:S}=require('../engine.cjs')
const {setup}=require('./goblin-trial.cjs')
const grid=[49,54,58].flatMap(hp=>[18,21,24].map(speed=>({hp,speed})))
const prefs=['magic','ballistic','melee']
function trial({hp,speed}){
 const {attempt,layout,preferences}=setup({hp,speed})
 const rows=[]
 for(let day=20815;day<=20934;day++){
  const original=S.createGame(day,4,4)
  const cases=[original]
  if(original.biome!=='woodland'){
   const w=S.createGame(day,4,4,{biome:'woodland'})
   if(w.encounter==='raiders')cases.push(w)
  }
  for(const base of cases){
   const natural=+(base===original)
   if(!base.population.includes('goblin'))continue
   const map=layout(base)
   for(const mode of base.encounter==='raiders'?['competent','fixed']:['competent']){
    for(const pref of prefs)for(let seed=0;seed<4;seed++){
     const g=S.createGame(day,4,4,natural?{}:{biome:'woodland'})
     const options={randomSeed:seed*65537}
     if(mode==='fixed')Object.assign(options,{skills:'hero',intelligence:{
      squad:preferences[pref].slice(0,3),fixed:true,prior:{guard:1}}})
     const a=attempt(g,map,'competent',pref,0,[],options)
     rows.push({hp,speed,day,natural,biome:g.biome,family:g.family,encounter:g.encounter,mode,pref,seed,
      life:a.life,firstLeak:a.waves.findIndex(w=>w.leaks.length)+1,leaks:a.waves.flatMap(w=>w.leaks).join('/')})
    }
   }
  }
  if((day-20814)%30===0)parentPort.postMessage({progress:day-20814})
 }
 return rows
}
const key=r=>[r.day,r.biome,r.mode,r.pref,r.seed].join('/')
function baseline(){
 const {read}=require('./biome-study.cjs')
 const refs=new Map()
 for(const r of read('woodland-audit-days')){
  const natural=r.terrain===r.natural&&r.pool===r.natural&&r.weights===r.natural
  if(natural||(+r.cell===0&&r.encounter==='raiders'))
   refs.set(key({...r,biome:r.terrain,mode:'competent'}),+r.life)
 }
 for(const r of read('woodland-intel-days'))
  if(r.mode==='fixed'&&r.encounter==='raiders')refs.set(key({...r,biome:'woodland'}),+r.life)
 return refs
}
function validate(rows){
 const refs=baseline()
 assert.equal(refs.size,134*12+18*12)
 for(const {hp,speed} of grid){
  const rs=rows.filter(r=>+r.hp===hp&&+r.speed===speed)
  assert.equal(rs.length,1068)
  assert.equal(new Set(rs.map(key)).size,rs.length)
  for(const r of rs){
   assert.ok(refs.has(key(r)))
   if(hp===49&&speed===18)assert.equal(+r.life,refs.get(key(r)))
  }
 }
}
if(!isMainThread&&workerData?.goblin)parentPort.postMessage(trial(workerData.goblin))
else if(require.main===module){
 let progress=0
 Promise.all(grid.map(goblin=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{goblin}})
  w.on('message',data=>{
   if(data.progress){progress++;if(progress%3===0)console.log(progress*30,'of 1080 scenario days')}
   else resolve(data)
  }).once('error',reject).once('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(groups=>{
  const rows=groups.flat()
  validate(rows)
  require('./practice.cjs').save('tests/lab/goblin-grid-days.csv',rows)
  console.log(rows.length,'battles, 1068 baseline results reproduced')
 })
}
module.exports={grid,prefs,key,baseline,validate}
