(()=>{
 const {position,dist}=GameMap.v1
 const types=['melee','ballistic','magic']
 // name, damage type, price, power, reach, seconds between attacks
 const units={
  fort:['Garrison',0,60,18,52,.65],archer:['Archer',1,50,9,82,.48],spire:['Arcane',2,75,31,68,1.15],
  knight:['Knight',0,0,18,56,.7],ranger:['Ranger',1,0,10,78,.54],mage:['Mage',2,0,26,68,1.2],
  meteor:['Meteor',2,0,85,55,22],volley:['Volley',1,0,54,85,17],slam:['Quake',0,0,100,45,19]
 }
 // name, health, speed, bounty, weakness, resistance, optional immunity and resisted damage factor
 const enemies={
  goblin:['Goblin',49,18,5,1,2],wolf:['Wolf',62,30,6,0,1],guard:['Guard',141,14,9,2,0],
  wisp:['Wisp',92,23,8,1,2],ogre:['Ogre',580,12,25,2,1]
 }
 const towers=['archer','fort','spire'],heroes=['knight','ranger','mage'],spells=['meteor','volley','slam']
 const rules={
  startingGold:150,lives:10,breakSeconds:15,waveGold:25,upgradeCosts:[50,100],
  resale:.75,maxRank:2,powerBonus:.45,hasteReduction:.26,spellSlots:2,
  weakness:1.6,resistance:.6,holdSeconds:3,ogreDamage:4,
  levelPower:.8,levelReach:6,soldiers:[2,2,3],
  healthGrowth:.32,healthBonus:{4:.48},speedGrowth:.04,spawnSeconds:1.37,spawnReduction:.125,
  meteorFlight:.62,volleyFlight:.5,meleeStrike:.14,arrowDelay:.14,arrowSpeed:410,
  soldierSpeed:80,soldierRest:.45,heroRecovery:.46,slamRecovery:1.15,spellRecovery:.75
 }
 const skillPaths=['Power','Haste']

function combat({rules,units,enemies}){
function initial({heroStart}){
 return {gold:rules.startingGold,life:rules.lives,wave:0,stage:'build',buildings:[],hero:'knight',spot:heroStart,points:0,
  ranks:{},cool:{},mobs:[],attacks:[],recovery:0,fx:[],kills:0,stars:[],time:0,tickFraction:0}
}
function stats(g,id,level=1){
 let [name,type,cost,power,reach,delay]=units[id]
 const [force,haste]=g.ranks[id]||[0,0]
 const count=id==='fort'?rules.soldiers[level-1]:1
 return {name,type,cost,count,power:Math.round(power*(1+rules.levelPower*(level-1))*(1+rules.powerBonus*force)/count),reach:reach+rules.levelReach*(level-1),delay:delay*(1-rules.hasteReduction)**haste}
}
const {breakSeconds}=rules
function finished(g){
 return g.stage==='won'||g.stage==='lost'
}
function betweenWaves(g){
 return g.stage==='build'&&g.wave>0
}
function tickBreak(g,seconds){
 if(!betweenWaves(g))return
 g.remaining=Math.max(0,(g.remaining??breakSeconds)-seconds)
 if(g.remaining===0)launch(g)
}
function launch(g){
 if(g.stage!=='build')return
 delete g.remaining
 g.stage='fight';g.spawn=0;g.next=0;g.before=g.life
 g.observe?.('launch')
}
function immune(mob,s){return enemies[mob.id][6]===s.type}
function damage(mob,s){
 if(immune(mob,s))return 0
 const info=enemies[mob.id]
 return s.power*(s.type===info[4]?rules.weakness:s.type===info[5] ? (info[7]??rules.resistance) : 1)
}
function hit(g,mob,s){
 if(mob.hp<=0)return
 const amount=damage(mob,s)
 if(!amount)return
 mob.hp-=amount
 if(rules.berserkSpeed)updateFighter(mob)
 mob.flash=.09
 if(mob.hp<=0){g.gold+=enemies[mob.id][3];g.kills++}
 if(mob.hp<=0)g.observe?.('kill',mob.id,enemies[mob.id][3])
}
function updateFighter(mob){
 const rider=rules.riders?.[mob.id]
 const speed=rules.berserkSpeed[rider??mob.id]
 if(!rider&&!speed)return
 // Fractional damage can leave a few ulps above zero or half health.
 const epsilon=1e-9
 if(mob.riderHp){
  if(mob.hp>epsilon)return
  // Preserve the spawn key, pending projectiles and current Garrison duel.
  mob.max=mob.riderHp
  mob.hp=mob.max+Math.min(0,mob.hp)
  delete mob.riderHp
  mob.dismounted=true
  mob.speed=enemies[rider][2]
 }
 if(mob.hp<=epsilon)mob.hp=0
 else if(speed&&!mob.berserk&&mob.hp<=mob.max/2+epsilon){
  mob.berserk=true
  mob.speed=speed
 }
}
function cast(g,id,p){
 if(g.stage!=='fight'||g.cool[id]>0)return
 const s=stats(g,id)
 g.cool[id]=s.delay
 g.observe?.('cast',id)
 if(id==='slam'){
  const before=g.kills
  const targets=[]
  for(const m of g.mobs)if(m.hp>0&&!immune(m,s)&&dist(m.p,p)<=s.reach){
   targets.push(m.p)
   hit(g,m,s)
  }
  g.observe?.('impact',g.kills-before)
  g.recovery=Math.max(g.recovery,rules.slamRecovery)
  effect(g,'slam',1.15,p,{r:s.reach,targets})
  return
 }
 const flight=id==='meteor'?rules.meteorFlight:rules.volleyFlight
 g.recovery=Math.max(g.recovery,flight+rules.spellRecovery)
 g.attacks.push({id,left:flight,p:[...p],r:s.reach,type:s.type,power:s.power})
 effect(g,id,flight+.75,p,{flight,r:s.reach})
}
function healthScale(g){return 1+g.wave*rules.healthGrowth+(rules.healthBonus[g.wave]??0)}
// Combat owns impact order and recovery. Only completed hits feed the artwork.
function advanceAttacks(g,dt){
 g.recovery=Math.max(0,g.recovery-dt)
 g.attacks=g.attacks.filter(attack=>{
  attack.left-=dt
  if(attack.left>0)return true
  if(attack.target!=null){
   const m=g.mobs.find(m=>m.key===attack.target)
   if(m?.hp>0){
    m.pending=Math.max(0,m.pending-damage(m,attack))
    hit(g,m,attack)
    effect(g,'impact',.18,m.p)
   }
  }else{
   const targets=[]
   const before=g.kills
   for(const m of g.mobs){
    if(m.hp<=0||dist(m.p,attack.p)>attack.r)continue
    hit(g,m,attack)
    targets.push(m.p)
    effect(g,'impact',.18,m.p)
   }
   g.observe?.('impact',g.kills-before)
   if(attack.id==='volley'){
    const volley=g.fx?.findLast(f=>f.kind==='volley')
    if(volley)volley.targets=targets
   }
  }
  return false
 })
}
function reserveHit(g,m,s,delay){
 g.attacks.push({target:m.key,left:delay,type:s.type,power:s.power})
 m.pending=(m.pending||0)+damage(m,s)
}
function effect(g,kind,duration,p,extra={}){
 g.fx?.push({kind,duration,left:duration,p,...extra})
}
function advanceEffects(g,dt){
 if(!g.fx)return
 g.fx=g.fx.filter(f=>{
  f.left-=dt
  if(f.target!=null){
   const m=g.mobs.find(m=>m.key===f.target)
   if(m?.hp>0)f.to=m.p
  }
  return f.left>0
 })
}
const launchHeight={archer:[10,17,16],spire:[22,26,22]}
function shoot(g,id,p,m,s,level){
 const origin=[p[0],p[1]-(launchHeight[id]?.[level-1]??8)]
 if(id===g.hero){
  const face=Math.sign(m.p[0]-p[0])||1
  g.heroFace=face
  const aim=Math.atan2(m.p[1]-p[1]+4,Math.abs(m.p[0]-p[0]))
  g.recovery=Math.max(g.recovery,Math.min(rules.heroRecovery,s.delay))
  effect(g,'hero',Math.min(.46,s.delay),p,{target:m.key,to:m.p,face,aim,type:s.type})
  if(id==='knight'){
   reserveHit(g,m,s,rules.meleeStrike)
   return
  }
  origin[0]+=face*(id==='mage'?13:11)
  origin[1]=p[1]-(id==='mage'?18:5)
 }
 const source={base:p,hero:id===g.hero}
 if(s.type===1){
  const flight=rules.arrowDelay+dist(origin,m.p)/rules.arrowSpeed
  effect(g,'arrow',flight,origin,{...source,target:m.key,to:m.p})
  reserveHit(g,m,s,flight)
 }else{
  hit(g,m,s)
  if(s.type===2)effect(g,'beam',.36,origin,{...source,target:m.key,to:m.p})
  else effect(g,'slash',.23,m.p,{dir:Math.sign(m.p[0]-p[0])||1})
 }
}
function walk(u,dest,dt){
 const d=dist(u.p,dest)
 u.moving=d>.1
 if(!u.moving)return true
 const fraction=Math.min(1,dt*rules.soldierSpeed/d)
 u.face=Math.sign(dest[0]-u.p[0])||u.face
 u.p=u.p.map((x,i)=>x+(dest[i]-x)*fraction)
 return fraction===1
}
function needsDamage(m){
 return m.hp+(m.riderHp||0)>(m.pending||0)
}
function deploy(g,dt){
 const held=new Set(),claimed=new Set(),duels=[]
 // Store only spawn numbers in soldiers and projectiles so saves survive JSON round trips.
 for(const t of g.buildings)for(const u of t?.squad||[]){
  if(u.target!=null)claimed.add(u.target)
  if(u.hold&&u.hold<rules.holdSeconds){
   const enemy=g.mobs.find(m=>m.key===u.target&&m.hp>0)
   if(enemy)duels.push([enemy.p,u.p])
  }
 }
 g.buildings.forEach((tower,j)=>{
  if(tower?.id!=='fort')return
  const base=g.pads[j],s=stats(g,'fort',tower.level)
  const squad=tower.squad??=[]
  while(squad.length<s.count)squad.push({p:base,face:1,cool:0,rest:0})
  for(const u of squad){
   u.cool=Math.max(0,u.cool-dt)
   u.rest=Math.max(0,u.rest-dt)
   let m=g.mobs.find(m=>m.key===u.target&&m.hp>0)
   if(!m||u.hold>=rules.holdSeconds||dist(base,m.p)>s.reach+12){
    if(u.target!=null)u.rest=rules.soldierRest
    u.target=null
    u.hold=0
    m=null
   }
   if(!m&&!u.rest){
    m=g.mobs.find(m=>needsDamage(m)&&!immune(m,s)&&!claimed.has(m.key)&&
     dist(base,m.p)<=s.reach&&(!m.fought?.includes(j)||
      (rules.garrisonHandover&&!u.fought?.includes(m.key)&&
       !g.mobs.some(other=>other!==m&&other.hp>0&&dist(base,other.p)<=s.reach))))
    if(m){
     u.target=m.key
     claimed.add(m.key)
    }
   }
   if(!m){walk(u,base,dt);continue}
   const gap=m.id==='ogre'||m.id==='elite_ogre'?16:12
   const dest=m.p.map((x,i)=>x+(base[i]-x)*gap/dist(base,m.p))
   if(!walk(u,dest,dt))continue
   // Leave space on the road for each duel, even when enemies arrive single file.
   if(!u.hold){
    if(duels.some(([enemy,ally])=>dist(enemy,m.p)<19||dist(ally,u.p)<14))continue
    duels.push([m.p,u.p])
    m.fought??=[]
    m.fought.push(j)
    // Squads last one wave. Record actual duels, never an abandoned approach.
    if(rules.garrisonHandover)(u.fought??=[]).push(m.key)
   }
   held.add(m.key)
   u.hold+=dt
   u.face=Math.sign(m.p[0]-u.p[0])||1
   u.angle=Math.atan2(m.p[1]-u.p[1],Math.abs(m.p[0]-u.p[0]))
   if(!u.cool){
    hit(g,m,s)
    u.cool=s.delay
    effect(g,'slash',.22,m.p,{dir:u.face})
   }
  }
 })
 return held
}
// Store the unfinished part of a tick in the checkpoint. Snap only roundoff
// near a tick boundary so splitting an interval across frames cannot lose a tick.
const hz=60
function step(g,seconds){
 if(g.stage!=='fight'||!(seconds>0)||!Number.isFinite(seconds))return
 const ticks=g.tickFraction+seconds*hz
 const count=Math.floor(ticks+1e-9)
 g.tickFraction=ticks-count<1e-9?0:ticks-count
 for(let i=0;i<count;i++){
  tick(g,1/hz)
  if(g.stage!=='fight'){g.tickFraction=0;break}
 }
}
function tick(g,dt){
 g.time+=dt
 // Older saved waves predate stable spawn IDs.
 g.mobs.forEach((m,i)=>m.key??=-1-i)
 advanceEffects(g,dt)
 advanceAttacks(g,dt)
 for(const k in g.cool)g.cool[k]=Math.max(0,g.cool[k]-dt)
 const q=g.queues[g.wave]
 if(g.next<q.length&&(g.spawn-=dt)<=0){
  const id=q[g.next++],hp=enemies[id][1]*healthScale(g)
  const mob={id,key:g.next,hp,max:hp,progress:0,flash:0,p:g.entrances[0].position}
  const rider=rules.riders?.[id]
  if(rider)mob.riderHp=enemies[rider][1]*healthScale(g)
  g.mobs.push(mob)
  g.observe?.('seen',id)
  g.spawn=(rules.spawnSeconds-rules.spawnReduction*g.wave)*(g.intervals?.[g.wave]??1)
 }
 const held=deploy(g,dt)
 g.mobs=g.mobs.filter(m=>{
  if(m.hp<=0)return false
  m.flash-=dt
  if(!held.has(m.key))m.progress+=dt*(m.speed??enemies[m.id][2])*(1+rules.speedGrowth*g.wave)
  m.p=position(g.routes[0],m.progress)
  if(!m.p)g.life=Math.max(0,g.life-(m.id==='ogre'||m.id==='elite_ogre'?rules.ogreDamage:1))
  return m.p
 })
 g.mobs.sort((a,b)=>b.progress-a.progress)
 g.pads.forEach((p,j)=>{
  const tower=j===g.spot?{id:g.hero,level:1}:g.buildings[j]
  if(!tower||tower.id==='fort'||g.cool[j]>0)return
  const s=stats(g,tower.id,tower.level)
  const target=g.mobs.find(m=>needsDamage(m)&&!immune(m,s)&&dist(p,m.p)<=s.reach)
  if(!target)return
  shoot(g,tower.id,p,target,s,tower.level)
  g.cool[j]=s.delay
 })
 if(!g.life)g.stage='lost'
 else if(g.next===q.length&&!g.mobs.length&&!g.recovery){
  for(const t of g.buildings)if(t?.squad)delete t.squad
  g.attacks=[]
  if(g.fx)g.fx=[]
  g.stars.push(g.life===g.before)
  g.observe?.('clear',g.wave===g.queues.length-1?0:rules.waveGold)
  if(g.wave===g.queues.length-1)g.stage='won'
  else {g.wave++;g.stage='build';g.remaining=breakSeconds;g.points++;g.gold+=rules.waveGold;g.cool={}}
 }
}

function frame(g,elapsed,speed){step(g,elapsed*speed)}
return {initial,stats,finished,betweenWaves,tickBreak,launch,cast,healthScale,step,frame,syncInput:true,hit,advanceEffects,shoot}
}

// Human players and simulations use the same commands. Rejections leave state untouched.
function actions({units,towers,heroes,spells,rules,skillPaths}){
 const ok=Object.freeze({success:true})
 const reject=reason=>({success:false,reason})
 const free=(g,j)=>Number.isInteger(j)&&g.pads[j]&&j!==g.spot&&!g.buildings[j]
 const equipped=g=>g.spells||spells.slice(0,rules.spellSlots)
 const upgradeCost=(g,t)=>rules.upgradeCosts[t.level-1]
 function refund(g,t){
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
  g.observe?.('build',id)
  return ok
 }
 function upgradeTower(g,j){
  if(Simulation.finished(g))return reject('Game over')
  const tower=g.buildings[j]
  if(!tower)return reject('Choose a tower')
  const cost=upgradeCost(g,tower)
  if(cost===undefined)return reject('Max level')
  if(g.gold<cost)return reject('Not enough gold')
  g.gold-=cost
  tower.level++
  if(tower.level===3)g.observe?.('upgrade',tower.id)
  return ok
 }
 function sellTower(g,j){
  if(Simulation.finished(g))return reject('Game over')
  const tower=g.buildings[j]
  if(!tower)return reject('Choose a tower')
  g.gold+=refund(g,tower)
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
  if(g.ranks[id].every(rank=>rank===rules.maxRank))g.observe?.('skills')
  g.points--
  return ok
 }
 function startWave(g){
  if(g.stage!=='build')return reject('Wave unavailable')
  if(!g.wave&&!g.buildings.some(Boolean))return reject('Build a tower on a + site first')
  Simulation.launch(g)
  if(g.wave>0)g.observe?.('early')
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
}

 Releases.rulesets.register(2,{rules,skillPaths,types,units,enemies,towers,heroes,spells,combat,actions})
})()
