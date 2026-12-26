// All records live outside the game. Delayed projectiles keep their firing site
// and level, including when an upgrade happens before the impact.
function traceGame(runtime,length){
 const waves=[],purchases=[]
 let w,known=[],startLife,startKills
 const units=new Map(),windows=new Map(),spans=new Map()
 function unit(g,id,site,level){
  return id+'@'+site+'#'+level
 }
 function record(key){
  if(!w.sources[key])w.sources[key]={damage:0,kills:0,attacks:0,held:0,active:0,deployed:0}
  return w.sources[key]
 }
 function register(g,id,site,level){
  const key=unit(g,id,site,level)
  const prior=units.get(site)
  if(prior?.key===key)return
  if(prior)close(prior,g.time)
  const count=runtime.Simulation.stats(g,id,level).count
  const span={key,start:g.time,count}
  units.set(site,span)
  if(!spans.has(site))spans.set(site,[])
  spans.get(site).push(span)
  record(key)
 }
 function close(span,time){
  span.end=time
  record(span.key).deployed+=(time-span.start)*span.count
 }
 Object.assign(runtime.observe,{
  unit,
  attack(g,s,soldier=0){
   record(s.source).attacks++
   if(!s.source.includes('@'))return
   const key=s.source.split('#')[0]+':'+soldier
   const list=windows.get(key)??[]
   list.push({start:g.time,end:g.time+s.delay,source:s.source})
   windows.set(key,list)
  },
  damage(mob,s,amount){
   const row=record(s.source)
   row.damage+=Math.min(mob.hp,amount)
   if(amount>=mob.hp)row.kills++
  },
  hold(key,dt){record(key).held+=dt},
  progress(m){
   const progress=Math.min(1,m.progress/length)
   if(progress>w.peak){w.peak=progress;w.furthest=m.id}
  }
 })
 function registerBoard(g){
  register(g,g.hero,g.spot,1)
  g.buildings.forEach((t,i)=>{if(t)register(g,t.id,i,t.level)})
 }
 function begin(g){
  w={wave:g.wave+1,start:g.time,opening:g.gold,spent:0,peak:0,furthest:null,sources:{}}
  startLife=g.life
  startKills=g.kills
  registerBoard(g)
  waves.push(w)
 }
 function purchase(g,cost){
  const site=g.buildings.findIndex((t,i)=>t&&t.level!==known[i])
  const {id,level}=g.buildings[site]
  known[site]=level
  register(g,id,site,level)
  purchases.push({time:g.time,wave:g.wave+1,site,id,level,cost})
  w.spent+=cost
 }
 function end(g){
  w.duration=g.time-w.start
  w.life=g.life
  w.lost=startLife-g.life
  w.kills=g.kills-startKills
  w.closing=g.gold
  w.bonus=g.stage==='build'?runtime.GameConfig.forGame(g).rules.waveGold:0
  w.bounty=w.closing-w.opening+w.spent-w.bonus
  for(const span of units.values())close(span,g.time)
  // Cooldowns can straddle a purchase. Split time between the levels deployed,
  // but credit the attack and eventual damage to the level that fired.
  for(const list of windows.values())for(const [i,a] of list.entries()){
   const end=Math.min(a.end,list[i+1]?.start??g.time)
   const site=Number(a.source.split(/[@#]/)[1])
   for(const span of spans.get(site)){
    record(span.key).active+=Math.max(0,Math.min(end,span.end)-Math.max(a.start,span.start))
   }
  }
  for(const [key,s] of Object.entries(w.sources)){
   if(s.active>s.deployed+1e-6)throw Error('Invalid utilisation for '+key)
   if(!s.deployed&&!s.attacks&&!s.damage)delete w.sources[key]
  }
  spans.clear()
  windows.clear()
  units.clear()
  const kills=Object.values(w.sources).reduce((n,s)=>n+s.kills,0)
  if(kills!==w.kills||w.sources.undefined)throw Error('Unattributed impact')
 }
 return {waves,purchases,begin,purchase,end}
}
module.exports={traceGame}
