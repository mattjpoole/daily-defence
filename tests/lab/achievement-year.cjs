// Run from repository root. Only the disposable VM observes kills and casts.
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {geometry,plan}=require('../causeway-placement.cjs')
const {cast}=require('../balance.cjs')
const path='js/rulesets/v2.js'
let counts,spellHits
function add(id){counts[id]=(counts[id]||0)+1}
const runtime=require('../engine.cjs').engine(undefined,{[path]:(ctx,run)=>{
 ctx.recordCast=(id,s)=>{add(id);if(id==='slam')s.quake=true}
 ctx.recordKill=(id,source)=>{
  add(id)
  spellHits.set(source,(spellHits.get(source)||0)+1)
 }
 // Quake shares one stats object per cast. Projectiles share an attack per impact.
 let src=fs.readFileSync(path,'utf8')
 for(const [key,extra] of [['g.kills++',';recordKill(mob.id,s)'],['g.cool[id]=s.delay',';recordCast(id,s)']]){
  assert.equal(src.split(key).length,2)
  src=src.replace(key,key+extra)
 }
 run(src,path)
}})
const {Simulation:S,Actions:A}=runtime
const heroes=['knight','ranger','mage'],pairs=[['slam','meteor'],['meteor','volley'],['volley','slam']]
const builds=[['fort','archer','spire'],['fort','fort','spire'],['fort','spire','spire'],
 ['archer','archer','archer'],['spire','spire','spire'],['fort','archer','archer']]
function playBattle(create,hero,ids,picks,zone,aim,split){
 const g=create()
 g.fx=null
 counts={}
 spellHits=new Map()
 const setup=plan(g,geometry(g),zone,hero,ids[1])
 assert(A.selectSquad(g,hero,picks).success)
 if(g.spot!==setup.hero)assert(A.moveHero(g,setup.hero).success)
 const sites=setup.sites.slice(0,ids.length)
 const orders=sites.map((site,i)=>()=>A.buildTower(g,site,ids[i]))
 for(let l=0;l<2;l++)for(const site of sites)orders.push(()=>A.upgradeTower(g,site))
 let last=-1
 function buy(){
  if(last===g.gold)return
  while(orders.length&&orders[0]().success)orders.shift()
  last=g.gold
 }
 while(g.stage==='build'){
  buy()
  if(g.points)assert(A.upgradeSkill(g,split&&g.wave>2?picks[0]:hero,g.wave<=2?0:1).success)
  assert(A.startWave(g).success)
  while(g.stage==='fight'){
   if(aim!=='group')buy()
   if(aim)cast(g,{cast:aim},runtime)
   S.step(g,1/30)
   assert(g.time<1200)
  }
 }
 // The simulation sends each wave manually as soon as it becomes available.
 if(g.wave===g.queues.length-1)add('speedRun')
 assert.equal(['wolf','wisp','guard','ogre','goblin'].reduce((n,k)=>n+(counts[k]||0),0),g.kills)
 const types=new Set()
 for(const t of g.buildings)if(t){
  types.add(t.id);add(t.id)
  if(t.level===3)add(t.id+'3')
 }
 if(g.life){
  if(types.size===1)add('single')
  if(types.size===3)add('combined')
  if(!picks.some(k=>counts[k]))add('noMagic')
 }
 if(Object.values(g.ranks).some(([a,b])=>a===2&&b===2))add('skills')
 for(const [s,n] of spellHits)if(n>=5&&(s.id==='volley'||s.id==='meteor'||s.quake))add('crowd')
 const {rules,units,enemies}=runtime.GameConfig.forGame(g)
 const towers=g.buildings.filter(Boolean)
 const spent=towers.reduce((sum,t)=>sum+units[t.id][2]+rules.upgradeCosts.slice(0,t.level-1).reduce((a,b)=>a+b,0),0)
 const gold=g.gold+spent-rules.startingGold
 assert.equal(gold,g.wave*rules.waveGold+Object.entries(enemies).reduce((sum,[id,e])=>sum+(counts[id]||0)*e[3],0))
 return {hero,life:g.life,counts,career:{kills:g.kills,gold,waves:g.wave+Number(g.stage==='won'),towers:towers.length}}
}
function simulate({day,i,encounter}){
 // The matched Woodland study overrides only the encounter. Preserve the
 // original v2 schedule and Casual attendance for achievement pacing runs.
 const create=()=>encounter?S.createGame(day,3,3,{biome:'woodland',encounter}):S.createGame(day,2,3)
 const battle=playBattle.bind(null,create)
 const g=create()
 let state=Math.imul(day,2654435761)>>>0
 function pick(a){state=(Math.imul(1664525,state)+1013904223)>>>0;return a[Math.floor(state/2**32*a.length)]}
 const zone=()=>pick(['entrance','crossing','keep'])
 const wolf=g.encounter==='flood',guard=g.encounter==='legion'
 const runs={
  Loyalist:[battle('mage',builds[2],pairs[0],'entrance','cluster',false)],
  Explorer:[battle(pick(heroes),pick(builds),pick(pairs),zone(),'cluster',i%2)],
  Strategist:[battle(wolf?'knight':'mage',builds[wolf?1:guard?2:0],pairs[wolf?2:guard?0:1],'crossing','cluster',true)],
  Casual:[],
  Perfectionist:[battle('mage',builds[1],pairs[0],'entrance','cluster',false)]
 }
 if(encounter||[0,2,5].includes(i%7))runs.Casual.push(battle(pick(heroes),pick(builds),pick(pairs),zone(),pick(['group',null]),true))
 const p=runs.Perfectionist
 if(p[0].life<10||i%3===0){
  p.push(battle('mage',builds[2],pairs[0],'crossing','cluster',false))
  if(p[0].life<10&&p[1].life<10)p.push(battle('knight',builds[0],pairs[2],'entrance','cluster',false))
 }
 return {day,biome:g.biome,encounter:g.encounter,runs}
}
module.exports={simulate}
if(require.main===module&&!isMainThread){
 for(let i=0;i<workerData.length;i+=24)parentPort.postMessage(workerData.slice(i,i+24).map(simulate))
}else if(require.main===module){
 const first=Number(process.argv[4]||20814)
 const days=Array.from({length:Number(process.argv[2]||365)},(_,offset)=>({day:first+offset,i:offset%365}))
 const rows=[],n=Math.min(8,days.length,require('node:os').availableParallelism())
 for(let j=0;j<n;j++)new Worker(__filename,{workerData:days.filter((_,i)=>i%n===j)}).on('message',batch=>{
  rows.push(...batch)
  console.log(rows.length,'of',days.length,'days simulated')
  if(rows.length===days.length)fs.writeFileSync(process.argv[3]||'achievement-runs.json',JSON.stringify(rows.sort((a,b)=>a.day-b.day)))
 })
}
