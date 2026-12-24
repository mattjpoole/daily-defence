// Human players and simulations use the same commands. Rejections leave state untouched.
const Actions=(()=>{
 const {units,towers,heroes,spells,rules,skillPaths}=GameConfig
 const ok=Object.freeze({success:true})
 const reject=reason=>({success:false,reason})
 const free=(g,j)=>Number.isInteger(j)&&g.pads[j]&&j!==g.spot&&!g.buildings[j]
 const equipped=g=>g.spells||spells.slice(0,rules.spellSlots)
 const upgradeCost=t=>rules.upgradeCosts[t.level-1]
 function refund(t){
  const spent=rules.upgradeCosts.slice(0,t.level-1).reduce((sum,cost)=>sum+cost,units[t.id][2])
  return Math.floor(spent*rules.resale)
 }
 function selectSquad(g,hero,picks){
  if(g.stage!=='build'||g.wave)return reject('Squad already deployed')
  if(!heroes.includes(hero)||!Array.isArray(picks)||picks.length!==rules.spellSlots||
     new Set(picks).size!==rules.spellSlots||!picks.every(id=>spells.includes(id)))return reject('Invalid squad')
  g.hero=hero
  g.spells=[...picks]
  g.squadReady=true
  return ok
 }
 function moveHero(g,j){
  if(Simulation.finished(g))return reject('Game over')
  if(!free(g,j))return reject('Choose an empty site')
  g.spot=j
  return ok
 }
 function buildTower(g,j,id){
  if(Simulation.finished(g))return reject('Game over')
  if(!free(g,j)||!towers.includes(id))return reject('Choose a tower and an empty site')
  const cost=units[id][2]
  if(g.gold<cost)return reject('Need '+(cost-g.gold)+' more gold')
  g.gold-=cost
  g.buildings[j]={id,level:1}
  return ok
 }
 function upgradeTower(g,j){
  if(Simulation.finished(g))return reject('Game over')
  const tower=g.buildings[j]
  if(!tower)return reject('Choose a tower')
  const cost=upgradeCost(tower)
  if(cost===undefined)return reject('Max level')
  if(g.gold<cost)return reject('Not enough gold')
  g.gold-=cost
  tower.level++
  return ok
 }
 function sellTower(g,j){
  if(Simulation.finished(g))return reject('Game over')
  const tower=g.buildings[j]
  if(!tower)return reject('Choose a tower')
  g.gold+=refund(tower)
  delete g.buildings[j]
  return ok
 }
 function upgradeSkill(g,id,path){
  if(Simulation.finished(g))return reject('Game over')
  if(id!==g.hero&&!equipped(g).includes(id))return reject('Choose a squad member')
  if(!Number.isInteger(path)||!skillPaths[path])return reject('Unknown skill')
  if(g.points<1)return reject('No skill points')
  const ranks=g.ranks[id]||[0,0]
  if(ranks[path]>=rules.maxRank)return reject('Max rank')
  ranks[path]++
  g.ranks[id]=ranks
  g.points--
  return ok
 }
 function startWave(g){
  if(g.stage!=='build')return reject('Wave unavailable')
  if(!g.wave&&!g.buildings.some(Boolean))return reject('Build a tower on a + site first')
  Simulation.launch(g)
  return ok
 }
 function canCast(g,id){
  if(!equipped(g).includes(id))return reject('Spell unavailable')
  if(g.stage!=='fight')return reject('Spells are available during waves')
  if(g.cool[id]>0)return reject('Spell recharging')
  return ok
 }
 function castSpell(g,id,p){
  const ready=canCast(g,id)
  if(!ready.success)return ready
  Simulation.cast(g,id,p)
  return ok
 }
 return {equipped,upgradeCost,refund,selectSquad,moveHero,buildTower,upgradeTower,sellTower,upgradeSkill,startWave,canCast,castSpell}
})()
