// Reuse the same player actions as the browser. Each strategy gets one run per map.
const assert=require('node:assert/strict')
const {Simulation,Actions,Daily,GameMap}=require('./engine.cjs')
const sites=[1,2,6,0,3,7,4]
const strategies={
 basic:{upgrades:false},
 towers:{upgrades:true},
 spells:{upgrades:true,cast:'group'},
 archers:{upgrades:true,tower:'archer',hero:'ranger',cast:'group',train:true},
 mixed:{upgrades:true,hero:'mage',spells:['slam','meteor'],cast:'cluster',train:true}
}

function cast(g,mode){
 if(mode==='group'&&g.mobs.length>=6){
  for(const id of g.spells)Actions.castSpell(g,id,g.mobs[3].p)
 }
 if(mode!=='cluster'||g.mobs.length<3)return
 for(const id of g.spells){
  if(!Actions.canCast(g,id).success)continue
  const radius=Simulation.stats(g,id).reach
  let target,count=0
  for(const m of g.mobs){
   if(m.hp<=0)continue
   const hits=g.mobs.filter(other=>other.hp>0&&GameMap.dist(other.p,m.p)<=radius).length
   if(hits>count){count=hits;target=m.p}
  }
  if(count>=3)Actions.castSpell(g,id,target)
 }
}

function play(day,name){
 const strategy=strategies[name]
 const g=Simulation.createGame(day)
 assert.ok(Actions.selectSquad(g,strategy.hero||'knight',strategy.spells||['meteor','volley']).success)
 while(g.stage==='build'){
  for(const j of sites){
   const mixed=name==='mixed'&&j===1?'fort':[0,6,4].includes(j)?'spire':'archer'
   Actions.buildTower(g,j,strategy.tower||mixed)
  }
  if(strategy.upgrades)for(const j of sites)Actions.upgradeTower(g,j)
  if(strategy.train&&g.points){
   const id=g.wave<=2?g.hero:g.spells[0]
   assert.ok(Actions.upgradeSkill(g,id,0).success)
  }
  assert.ok(Actions.startWave(g).success)
  while(g.stage==='fight'){
   cast(g,strategy.cast)
   Simulation.step(g,1/30)
   assert.ok(g.time<350,name+' exceeded the run limit on day '+day)
  }
 }
 assert.ok(['won','lost'].includes(g.stage))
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
  row.review=scores.every(n=>n===0)?'all lost':scores.every(n=>n===10)?'all perfect':''
  rows.push(row)
 }
 console.log('Lives remaining (0 = defeat). One deterministic run per strategy.')
 console.table(rows)
}
module.exports={play}
