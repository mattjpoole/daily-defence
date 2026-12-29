// Diagnostic first attempts only. Use the original layouts, budgets and enemy scripts.
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {Simulation:S,GameConfig,BattlefieldStories,Releases}=require('../engine.cjs')
const {attempt,layout}=require('./player.cjs')
const {policy}=require('./intelligence.cjs')
const {read}=require('./biome-study.cjs')
const {save}=require('./practice.cjs')
const {units,rules,enemies}=GameConfig.get(4)
const {affinities}=Releases.generators.get(4).balance
const isOgre=k=>k.endsWith('ogre')
const days=read('intelligence-days').filter(r=>r.mode==='encounter'&&r.encounter==='siege').map(r=>+r.day)
assert.equal(days.length,12)
function plans(g){
 const bio=policy(g,'biome').intelligence,lead=policy(g,'encounter',true).intelligence
 const cases=[]
 for(const [team,squad] of [['biome',bio.squad],['siege',lead.squad]]){
  for(const [forecast,extra] of [['biome',0],['light',.2],['medium',.4],['siege',.6],['preview',null]]){
   const prior={...affinities[g.biome]}
   const weight=Object.values(prior).reduce((a,b)=>a+b,0)
   prior.ogre+=weight*extra/(1-extra)
   if(forecast==='siege')prior.ogre=lead.prior.ogre
   cases.push({team,forecast,intelligence:{squad,feedback:false,...(extra===null?{}:{prior})}})
  }
 }
 return cases
}
function inspect(day){
 const g=S.createGame(day,4,4)
 const {line}=BattlefieldStories.describe(g)
 assert.equal(g.lead,'ogre')
 return g.waves.map((w,i)=>{
  let hp=0,ogreHP=0,n=0,ogres=0,weak=0
  for(const [id,count] of Object.entries(w)){
   const life=count*enemies[id][1]*S.healthScale({...g,wave:i})
   hp+=life;n+=count
   if(isOgre(id)){ogreHP+=life;ogres+=count}
   if(enemies[id][4]===1)weak+=life
  }
  return {day,wave:i+1,biome:g.biome,family:g.family,line,n,ogres,chief:w.elite_ogre||0,
   hp,ogreHP,weak,ogrePosition:g.queues[i].findIndex(isOgre)+1,
   mix:Object.entries(w).map(([k,v])=>k+'='+v).join('/')}
 })
}
function run(day){
 const original=S.createGame(day,4,4),map=layout(original),rows=[]
 for(const {team,forecast,intelligence} of plans(original))for(let seed=0;seed<4;seed++){
  const g=S.createGame(day,4,4)
  const a=attempt(g,map,'adaptive','balanced',0,[],{intelligence,randomSeed:seed*65537})
  const spent={archer:0,spire:0,fort:0},levels={}
  for(const [,,kind,id,j] of a.actions){
   if(kind==='build'){spent[id]+=units[id][2];levels[j]=1}
   if(kind==='upgrade')spent[id]+=rules.upgradeCosts[levels[j]++-1]
  }
  const leaks=a.waves.flatMap(w=>w.leaks)
  const ogres=leaks.filter(isOgre).length
  rows.push({day,seed,team,forecast,hero:a.hero,spells:a.picks.join('/'),life:a.life,win:+(a.life>0),
   perfect:+(a.life===10),gold:a.gold,casts:a.casts,...spent,ogres,escorts:leaks.length-ogres,
   lives:a.waves.map(w=>w.life).join('/'),leaks:a.waves.flatMap(w=>w.leaks.map(k=>(w.index+1)+'-'+k)).join('/')})
 }
 return rows
}
function validate(rows){
 const ref=[...read('intelligence-days').map(r=>({...r,seed:0})),...read('intelligence-repeat')].filter(r=>r.encounter==='siege')
 assert.equal(rows.length,480)
 assert.equal(new Set(rows.map(r=>[r.day,r.seed,r.team,r.forecast].join('/'))).size,480)
 let checks=0
 for(const r of rows){
  const mode=r.team==='biome'&&r.forecast==='biome'?'biome':
   r.team==='siege'&&r.forecast==='siege'?'encounter':
   r.team==='siege'&&r.forecast==='preview'?'preview':null
  if(!mode||mode==='biome'&&+r.seed)continue
  const old=ref.find(x=>x.mode===mode&&+x.seed===+r.seed&&+x.day===+r.day)
  for(const k of ['life','gold','casts','archer','spire','fort','hero','spells'])assert.equal(String(r[k]),String(old[k]))
  checks++
 }
 assert.equal(checks,108)
}
if(!isMainThread&&workerData?.siegeAudit){
 for(const day of workerData.siegeAudit)parentPort.postMessage(run(day))
}else if(require.main===module){
 const rows=[],n=Math.min(8,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{siegeAudit:days.filter((_,j)=>j%n===i)}})
  w.on('message',rs=>rows.push(...rs)).on('error',reject).on('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day)
  save('tests/lab/siege-runs.csv',rows)
  validate(rows)
  save('tests/lab/siege-waves.csv',days.flatMap(inspect))
  console.log('480 runs, 108 matched controls')
 })
}
module.exports={days,plans,inspect,validate}
