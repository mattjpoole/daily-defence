// Reuse the same player actions as the browser. Each strategy gets one run per map.
const assert=require('node:assert/strict')
const {Simulation,Actions,Daily,GameMap,GameConfig}=require('./engine.cjs')
const sites=[1,2,6,0,3,7,4]
const strategies={
 basic:{upgrades:false},
 towers:{upgrades:true},
 spells:{upgrades:true,cast:'group'},
 archers:{upgrades:true,tower:'archer',hero:'ranger',cast:'group',train:true},
 mixed:{upgrades:true,hero:'mage',spells:['slam','meteor'],cast:'cluster',train:true,fort:true}
}

function cast(g,strategy,{Actions:commands=Actions,Simulation:sim=Simulation}={}){
 const mode=strategy.cast
 const targets=id=>{
  if(g.rulesetVersion!==4)return g.mobs
  const {enemies,units}=GameConfig.forGame(g)
  return g.mobs.filter(m=>enemies[m.id][6]!==units[id][1])
 }
 if(mode==='group'&&g.mobs.length>=6){
  for(const id of g.spells){
   const mobs=targets(id)
   if(mobs.length>=6)commands.castSpell(g,id,mobs[3].p)
  }
 }
 if(!['cluster','fixed'].includes(mode)||g.mobs.length<3)return
 for(const id of g.spells){
  if(strategy.skip?.includes(id))continue
  if(!commands.canCast(g,id).success)continue
  const radius=sim.stats(g,id).reach
  let target,count=0
  const mobs=targets(id)
  for(const m of mobs){
   if(m.hp<=0)continue
   const hits=mobs.filter(other=>other.hp>0&&GameMap.dist(other.p,m.p)<=radius).length
   if(hits>count){count=hits;target=m.p}
  }
  // Hold the firing trigger constant when comparing aim alone.
  if(count>=3)commands.castSpell(g,id,mode==='fixed'?mobs[2].p:target)
 }
}

function play(day,name,overrides={},metrics=null,{generatorVersion,rulesetVersion,hz=30}={}){
 assert.ok(Object.hasOwn(strategies,name),'Unknown strategy '+name)
 const strategy={...strategies[name],...overrides}
 const g=Simulation.createGame(day,generatorVersion,rulesetVersion)
 let furthest=0
 assert.ok(Actions.selectSquad(g,strategy.hero||'knight',strategy.spells||['meteor','volley']).success)
 while(g.stage==='build'){
  for(const j of sites){
   const mixed=strategy.fort&&j===1?'fort':[0,6,4].includes(j)?'spire':'archer'
   Actions.buildTower(g,j,strategy.tower||mixed)
  }
  if(strategy.upgrades)for(const j of sites)Actions.upgradeTower(g,j)
  // Leave skipped points unspent so the remaining upgrades happen on the same waves.
  const recipient=g.wave<=2?'hero':'spell'
  if(g.points&&(strategy.train===true||strategy.train==='haste'||strategy.train===recipient)){
   const id=recipient==='hero'?g.hero:g.spells[0]
   assert.ok(Actions.upgradeSkill(g,id,strategy.train==='haste'?1:0).success)
  }
  assert.ok(Actions.startWave(g).success)
  while(g.stage==='fight'){
   cast(g,strategy)
   Simulation.step(g,1/hz)
   if(metrics&&g.mobs.length)furthest=Math.max(furthest,g.mobs[0].progress)
   assert.ok(g.time<350,name+' exceeded the run limit on day '+day)
  }
 }
 assert.ok(['won','lost'].includes(g.stage))
 if(metrics){
  const length=g.route.slice(1).reduce((sum,p,i)=>sum+GameMap.dist(g.route[i],p),0)
  metrics.peak=g.life<GameConfig.forGame(g).rules.lives?100:100*furthest/length
 }
 return g
}

if(require.main===module){
 const days=Number(process.argv[2]??7)
 if(!Number.isInteger(days)||days<1||days>366)throw Error('Choose 1 to 366 days')
 const first=Daily.dayAt(Date.now())
 const rows=[]
 for(let day=first;day<first+days;day++){
  const row={date:new Date(day*86400000).toISOString().slice(0,10),map:GameMap.daily(day).name}
  const scores=Object.keys(strategies).map(name=>row[name]=play(day,name).life)
  const lives=GameConfig.get(GameConfig.versionForDay(day)).rules.lives
  row.review=scores.every(n=>n===0)?'all lost':scores.every(n=>n===lives)?'all perfect':''
  rows.push(row)
 }
 console.log('Lives remaining (0 = defeat). One deterministic run per strategy.')
 console.table(rows)
}
module.exports={play,cast}
