const Simulation=(()=>{
const {rules,units,enemies}=GameConfig
const {daily,position,dist}=GameMap
function createGame(day){
 return {...daily(day),day,gold:rules.startingGold,life:rules.lives,wave:0,stage:'build',buildings:[],hero:'knight',spot:5,points:0,
  ranks:{},cool:{},mobs:[],fx:[],kills:0,stars:[],time:0}
}
function stats(g,id,level=1){
 let [name,type,cost,power,reach,delay]=units[id]
 const [force,haste]=g.ranks[id]||[0,0]
 const count=id==='fort'?(level===3?3:2):1
 return {name,type,cost,count,power:Math.round(power*(1+.8*(level-1))*(1+rules.powerBonus*force)/count),reach:reach+6*(level-1),delay:delay*(1-rules.hasteReduction)**haste}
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
}
function damage(mob,s){
 const info=enemies[mob.id]
 return s.power*(s.type===info[4]?rules.weakness:s.type===info[5] ? rules.resistance : 1)
}
function hit(g,mob,s){
 if(mob.hp<=0)return
 mob.hp-=damage(mob,s)
 mob.flash=.09
 if(mob.hp<=0){g.gold+=enemies[mob.id][3];g.kills++}
}
function cast(g,id,p){
 if(g.stage!=='fight'||g.cool[id]>0)return
 const s=stats(g,id)
 g.cool[id]=s.delay
 if(id==='slam'){
  const targets=[]
  for(const m of g.mobs)if(m.hp>0&&dist(m.p,p)<=s.reach){
   targets.push(m.p)
   hit(g,m,s)
  }
  effect(g,'slam',1.15,p,{r:s.reach,targets})
  return
 }
 const flight=id==='meteor' ? .62 : .5
 effect(g,id,flight+.75,p,{flight,r:s.reach,type:s.type,power:s.power})
}
function healthScale(wave){return 1+wave*.32+(wave===4 ? .48 : 0)}
function effect(g,kind,duration,p,extra={}){
 g.fx.push({kind,duration,left:duration,p,...extra})
}
function advanceEffects(g,dt){
 const impacts=[]
 g.fx=g.fx.filter(f=>{
  f.left-=dt
  if(f.flight&&!f.landed&&f.duration-f.left>=f.flight){
   f.landed=true
   if(f.kind==='volley')f.targets=[]
   for(const m of g.mobs){
    if(m.hp<=0||dist(m.p,f.p)>f.r)continue
    hit(g,m,f)
    if(f.targets)f.targets.push(m.p)
    impacts.push(m.p)
   }
  }
  if(f.target!=null){
   const m=g.mobs.find(m=>m.key===f.target)
   if(m?.hp>0){
    f.to=m.p
    const strike=f.kind==='hero'&&f.type===0&&!f.struck&&f.duration-f.left>=.14
    if(strike||(f.kind==='arrow'&&f.left<=0)){
     if(strike)f.struck=true
     m.pending=Math.max(0,m.pending-damage(m,f))
     hit(g,m,f)
     impacts.push(m.p)
    }
   }
  }
  return f.left>0
 })
 for(const p of impacts)effect(g,'impact',.18,p)
}
const launchHeight={archer:[10,17,16],spire:[22,26,22]}
function shoot(g,id,p,m,s,level){
 const origin=[p[0],p[1]-(launchHeight[id]?.[level-1]??8)]
 if(id===g.hero){
  const face=Math.sign(m.p[0]-p[0])||1
  g.heroFace=face
  const aim=Math.atan2(m.p[1]-p[1]+4,Math.abs(m.p[0]-p[0]))
  effect(g,'hero',Math.min(.46,s.delay),p,{target:m.key,to:m.p,face,aim,type:s.type,power:s.power})
  if(id==='knight'){
   m.pending=(m.pending||0)+damage(m,s)
   return
  }
  origin[0]+=face*(id==='mage'?13:11)
  origin[1]=p[1]-(id==='mage'?18:5)
 }
 const source={base:p,hero:id===g.hero}
 if(s.type===1){
  const flight=.14+dist(origin,m.p)/410
  effect(g,'arrow',flight,origin,{...source,target:m.key,to:m.p,type:1,power:s.power})
  m.pending=(m.pending||0)+damage(m,s)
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
 const fraction=Math.min(1,dt*80/d)
 u.face=Math.sign(dest[0]-u.p[0])||u.face
 u.p=u.p.map((x,i)=>x+(dest[i]-x)*fraction)
 return fraction===1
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
    if(u.target!=null)u.rest=.45
    u.target=null
    u.hold=0
    m=null
   }
   if(!m&&!u.rest){
    m=g.mobs.find(m=>m.hp>(m.pending||0)&&!claimed.has(m.key)&&
     !m.fought?.includes(j)&&dist(base,m.p)<=s.reach)
    if(m){
     u.target=m.key
     claimed.add(m.key)
    }
   }
   if(!m){walk(u,base,dt);continue}
   const gap=m.id==='ogre'?16:12
   const dest=m.p.map((x,i)=>x+(base[i]-x)*gap/dist(base,m.p))
   if(!walk(u,dest,dt))continue
   // Leave space on the road for each duel, even when enemies arrive single file.
   if(!u.hold){
    if(duels.some(([enemy,ally])=>dist(enemy,m.p)<19||dist(ally,u.p)<14))continue
    duels.push([m.p,u.p])
    m.fought??=[]
    m.fought.push(j)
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
function step(g,dt){
 g.time+=dt
 // Older saved waves predate stable spawn IDs.
 g.mobs.forEach((m,i)=>m.key??=-1-i)
 advanceEffects(g,dt)
 for(const k in g.cool)g.cool[k]=Math.max(0,g.cool[k]-dt)
 const q=g.queues[g.wave]
 if(g.next<q.length&&(g.spawn-=dt)<=0){
  const id=q[g.next++],hp=enemies[id][1]*healthScale(g.wave)
  g.mobs.push({id,key:g.next,hp,max:hp,progress:0,flash:0,p:g.route[0]})
  g.spawn=1.37-.125*g.wave
 }
 const held=deploy(g,dt)
 g.mobs=g.mobs.filter(m=>{
  if(m.hp<=0)return false
  m.flash-=dt
  if(!held.has(m.key))m.progress+=dt*enemies[m.id][2]*(1+.04*g.wave)
  m.p=position(g.route,m.progress)
  if(!m.p)g.life=Math.max(0,g.life-(m.id==='ogre'?rules.ogreDamage:1))
  return m.p
 })
 g.mobs.sort((a,b)=>b.progress-a.progress)
 g.pads.forEach((p,j)=>{
  const tower=j===g.spot?{id:g.hero,level:1}:g.buildings[j]
  if(!tower||tower.id==='fort'||g.cool[j]>0)return
  const s=stats(g,tower.id,tower.level)
  const target=g.mobs.find(m=>m.hp>(m.pending||0)&&dist(p,m.p)<=s.reach)
  if(!target)return
  shoot(g,tower.id,p,target,s,tower.level)
  g.cool[j]=s.delay
 })
 if(!g.life)g.stage='lost'
 else if(g.next===q.length&&!g.mobs.length&&!g.fx.some(f=>f.flight||f.kind==='hero'||f.kind==='slam')){
  for(const t of g.buildings)if(t?.squad)delete t.squad
  g.fx=[]
  g.stars.push(g.life===g.before)
  if(g.wave===g.queues.length-1)g.stage='won'
  else {g.wave++;g.stage='build';g.remaining=breakSeconds;g.points++;g.gold+=rules.waveGold;g.cool={};g.fx=[]}
 }
}

return {createGame,stats,finished,betweenWaves,tickBreak,launch,cast,healthScale,step,hit,advanceEffects,shoot}
})()
