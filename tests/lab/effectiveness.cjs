// node tests/lab/effectiveness.cjs [output.json] [days] [first seed]
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {experimental}=require('./engine.cjs')
const {traceGame}=require('./trace.cjs')
const {geometry}=require('../causeway-placement.cjs')
const runtime=experimental()
const {Simulation:S,GameConfig,GameMap}=require('../engine.cjs')
const builds={archer:'AAFAFAA',arcane:'SSFSFSS',mixed:'ASFAFAS',swapA:'ASFAFAS',swapS:'SSFAFAS'}
const ids={A:'archer',S:'spire',F:'fort'}
function strength(version=4){
 const {enemies,combat,units,rules}=GameConfig.get(version)
 const rows=[]
 for(const id of Object.keys(units)){
  const tower=units[id][2]>0
  for(const level of tower?[1,2,3]:[1]){
   const s=combat.stats({ranks:{}},id,level)
   const cost=s.cost+rules.upgradeCosts.slice(0,level-1).reduce((a,b)=>a+b,0)
   for(const enemy of Object.keys(enemies)){
    const target={id:enemy,hp:10000}
    S.hit({rulesetVersion:version},target,s)
    const hit=10000-target.hp,dps=hit*s.count/s.delay
    rows.push({id,level,enemy,cost,reach:s.reach,delay:s.delay,count:s.count,hit,dps,per100:cost?dps*100/cost:null})
   }
  }
 }
 return rows
}
// Use the same eight positions for every arm, including the hero and Garrisons.
// Choose on geometry alone, using the shorter ranged unit's reach.
function sitesFor(g,road){
 const free=g.pads.map((_,i)=>i)
 return [68,68,68,52,68,52,68,68].map(reach=>{
  const scores=free.map(i=>road.reduce((n,p)=>n+Number(p.d[i]<=reach),0))
  return free.splice(scores.indexOf(Math.max(...scores)),1)[0]
 })
}
function fight(day,v,build,hero,rotation=0,api=runtime,options={}){
 const {Simulation:sim,Actions:actions,GameConfig:config}=api
 const g=sim.createGame(day,v,v,options)
 const {road,length}=geometry(g)
 const [spot,...positions]=sitesFor(g,road)
 const sites=positions.slice(rotation).concat(positions.slice(0,rotation))
 const {units,enemies}=config.get(v)
 const costs=id=>units[id][2]
 const trace=api.observe&&traceGame(api,length)
 const totals={},firstTower=[],breaches=[]
 const stat=id=>totals[id]??={damage:0,waste:0,hits:0,active:0,deployed:0,shots:0,held:0,spent:0,byEnemy:{}}
 if(trace){
  const progress=api.observe.progress
  api.observe.progress=m=>{
   progress(m)
   if(!m.p&&m.hp>0)breaches.push({wave:g.wave+1,id:m.id,hp:m.hp})
  }
  const record=api.observe.damage
  api.observe.damage=(m,s,amount)=>{
   record(m,s,amount)
   if(s.source.includes('@'+sites[0]+'#')){
    const w=firstTower[g.wave]??={damage:0,waste:0,goblin:0}
    w.damage+=Math.min(m.hp,amount)
    w.waste+=Math.max(0,amount-m.hp)
    if(m.id==='goblin')w.goblin+=Math.min(m.hp,amount)
   }
   const t=stat(s.source.split('@')[0])
   t.hits++
   t.waste+=Math.max(0,amount-m.hp)
   t.byEnemy[m.id]=(t.byEnemy[m.id]??0)+Math.min(m.hp,amount)
  }
 }
 g.fx=null
 assert.ok(actions.selectSquad(g,hero,['meteor','slam']).success)
 if(g.spot!==spot)assert.ok(actions.moveHero(g,spot).success)
 const orders=[]
 function buildAt(i){orders.push([i,ids[builds[build][i]]])}
 for(const i of [0,1,2,3])buildAt(i)
 for(const i of [0,1])orders.push([i])
 for(const i of [4,5,6])buildAt(i)
 for(const i of [2,3,4,5,6,0,1,2,3,4,5,6])orders.push([i])
 const lives=[],purchases=[],times=[]
 while(g.stage==='build'){
  // Swap tests follow the same purchase calendar even when the cheaper tower
  // would allow earlier spending. Pick thresholds below guaranteed wave income.
  const calendar=[150,220,320,450,610]
  while(orders.length){
   const [i,id]=orders[0],site=sites[i]
   if(build.startsWith('swap')){
    const budget=calendar[g.wave]-purchases.reduce((sum,p)=>sum+p.cost,0)
    const shadow=i===0&&id?costs('spire'):id?costs(id):actions.upgradeCost(g,g.buildings[site])
    if(budget<shadow+(build==='swapA'&&purchases.length?25:0))break
   }
   const before=g.gold
   const result=id?actions.buildTower(g,site,id):actions.upgradeTower(g,site)
   if(!result.success){assert.ok(!build.startsWith('swap'));break}
   const src=g.buildings[site].id
   stat(src).spent+=before-g.gold
   purchases.push({wave:g.wave+1,site,id:src,cost:before-g.gold})
   orders.shift()
  }
  if(g.points)assert.ok(actions.upgradeSkill(g,hero,g.wave<=2?0:1).success)
  trace?.begin(g)
  assert.ok(actions.startWave(g).success)
  while(g.stage==='fight'){
   sim.step(g,.75)
   assert.ok(g.time<1200)
   if(g.stage!=='fight')break
   for(const spell of g.spells){
    if(!actions.canCast(g,spell).success)continue
    const s=sim.stats(g,spell)
    const targets=g.mobs.filter(m=>enemies[m.id][6]!==s.type)
    let best=2,point
    for(const m of targets){
     const n=targets.filter(t=>GameMap.dist(m.p,t.p)<=s.reach).length
     if(n>best){best=n;point=m.p}
    }
    if(point){assert.ok(actions.castSpell(g,spell,point).success);break}
   }
  }
  trace?.end(g)
  lives.push(g.life)
  times.push(g.time)
 }
 for(const w of trace?.waves??[])for(const [key,s] of Object.entries(w.sources)){
  const t=stat(key.split('@')[0])
  t.damage+=s.damage
  t.active+=s.active
  t.deployed+=s.deployed
  t.shots+=s.attacks
  t.held+=s.held
 }
 return {day,v,encounter:g.encounter,biome:g.biome,hero,build,rotation,spot,sites,lives,life:g.life,purchases,totals,times,firstTower,breaches}
}
function compare(day){
 const runs=[]
 for(const v of [3,4]){
  const g=GameMap.daily(day,v)
  if(v===3&&g.encounter!=='raiders')continue
  for(const hero of ['mage','ranger']){
   for(const build of ['archer','arcane','mixed'])runs.push(fight(day,v,build,hero))
   if(v===3)for(const build of ['swapA','swapS']){
    for(let rotation=0;rotation<(day===20816?7:1);rotation++)runs.push(fight(day,v,build,hero,rotation))
   }
  }
 }
 return runs
}
module.exports={fight,strength,compare}
if(!isMainThread&&workerData?.audit)parentPort.postMessage(workerData.audit.flatMap(compare))
else if(require.main===module){
 const count=Number(process.argv[3]??120),first=Number(process.argv[4]??20815)
 assert.ok(Number.isSafeInteger(count)&&count>0&&Number.isSafeInteger(first))
 const days=Array.from({length:count},(_,i)=>first+i)
 const n=Math.min(count,6,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,j)=>new Promise((resolve,reject)=>{
  const worker=new Worker(__filename,{workerData:{audit:days.filter((_,i)=>i%n===j)}})
  worker.once('message',resolve).once('error',reject)
 }))).then(parts=>{
  const runs=parts.flat().sort((a,b)=>a.day-b.day)
  console.log(runs.length,'battles')
  if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],JSON.stringify({runs,strength:strength()}))
 })
}
