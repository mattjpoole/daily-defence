// Simulate only alternative Woodland encounters. Read the earlier v4 Mixed
// and practice results for unchanged conditions in the reporting step.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S,Releases}=require('../engine.cjs')
const {layout,attempt,practice,profiles,preferences}=require('./player.cjs')
const {plan,prefs}=require('./woodland-intel.cjs')
const {save}=require('./practice.cjs')
const days=Array.from({length:120},(_,i)=>20815+i)
const rates=[40,30,25,20,10,0]
const catalog=Releases.generators.get(4).balance.profiles
const pool=Object.keys(catalog).filter(k=>!catalog[k].biome||catalog[k].biome==='woodland')
function schedule(day){
 const g=S.createGame(day,4,4,{biome:'woodland'})
 const streams=Releases.generators.get(2).streams(day)
 const roll=streams('encounter/chance').random()
 const named=streams('encounter').pick(pool)
 const natural=S.createGame(day,4,4)
 const woodland=natural.biome==='woodland'
 const at=rate=>roll<rate/100?'mixed':named
 assert.equal(g.encounter,at(25))
 if(woodland)assert.deepEqual(g.queues,natural.queues)
 return {day,woodland,roll,named,original:at(40),at}
}
function run(day){
 const {named,original,woodland}=schedule(day)
 const fresh=()=>S.createGame(day,4,4,{biome:'woodland',encounter:named})
 const w=S.createGame(day,4,4,{biome:'woodland'})
 const g=fresh(),map=layout(g),trials=[],histories=[]
 for(const k of ['route','pads','family','heroStart'])assert.deepEqual(g[k],w[k])
 if(original===named)for(const k of ['waves','queues','intervals'])assert.deepEqual(g[k],w[k])
 for(const pref of prefs)for(let seed=0;seed<4;seed++){
  const row={day,named,pref,seed}
  for(const mode of ['neutral','competent','fixed']){
   const {team,prior,fixed}=plan(g,pref,mode)
   const options={randomSeed:seed*65537}
   if(mode!=='competent')Object.assign(options,{skills:'hero',intelligence:{squad:team,prior,fixed}})
   const a=attempt(fresh(),map,'competent',pref,0,[],options)
   row[mode]=a.life
  }
  trials.push(row)
 }
 if(woodland&&original==='mixed'){
  for(const profile in profiles)for(const pref in preferences){
   const {attempts}=practice(day,profile,pref,{},fresh)
   const lives=attempts.map(x=>x.life)
   if(profile==='competent'&&prefs.includes(pref))assert.equal(lives[0],trials.find(r=>r.pref===pref&&r.seed===0).competent)
   histories.push({day,biome:'woodland',encounter:named,profile,pref,first:lives[0],best:Math.max(...lives),attempts:lives.length,lives:lives.join('/')})
  }
 }
 return {trials,histories}
}
if(!isMainThread&&workerData?.mixRate){
 for(const day of workerData.mixRate)parentPort.postMessage(run(day))
}else if(require.main===module){
 const trials=[],histories=[],n=Math.min(10,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{mixRate:days.filter((_,j)=>j%n===i)}})
  w.on('message',data=>{
   trials.push(...data.trials)
   histories.push(...data.histories)
   if(trials.length%240===0)console.log(trials.length/12,'seeds')
  }).once('error',reject).once('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  assert.equal(histories.length,576)
  assert.equal(trials.length,1440)
  save('tests/lab/mixed-rate-trials.csv',trials.sort((a,b)=>a.day-b.day))
  save('tests/lab/mixed-rate-practice.csv',histories.sort((a,b)=>a.day-b.day))
  console.log(3*trials.length+histories.reduce((n,r)=>n+r.attempts,0),'battles')
 })
}
module.exports={schedule,days,rates,pool}
