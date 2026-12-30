const {test}=require('node:test')
const assert=require('node:assert/strict')
const {Simulation:S,GameConfig,GameMap,Releases,BattlefieldStories}=require('./engine.cjs')

test('v4 uses reproducible populations and validates every preview, bounty and threat cap',()=>{
 assert.equal(GameMap.versionForDay(21000),4)
 assert.equal(GameConfig.versionForDay(21000),4)
 assert.ok(!GameConfig.get(3).enemies.bat)
 assert.throws(()=>S.createGame(20815,4,3),/Ruleset/)
 const {budgets,cost,profiles}=Releases.generators.get(4).balance
 const enemies=GameConfig.get(4).enemies
 const seen=new Set()
 for(let day=20815;day<21180;day++){
  const old=S.createGame(day,3,3),g=S.createGame(day,4,4)
  assert.equal(g.biome,old.biome)
  if(g.family===old.family){
   assert.deepEqual(g.route,old.route)
   assert.deepEqual(g.pads,old.pads)
  }else{
   assert.equal(old.family,'classic')
   assert.ok(['clearing','edge'].includes(g.family))
  }
  assert.deepEqual(g.queues,S.createGame(day,4,4).queues)
  assert.ok(g.population.length>=2&&g.population.length<=5)
  assert.equal(new Set(g.population).size,g.population.length)
  assert.deepEqual(new Set(g.queues.flat().map(id=>id.replace(/^elite_/,''))),new Set(g.population))
  assert.ok(BattlefieldStories.describe(g).story)
  if(g.lead)assert.ok(g.population.includes(profiles[g.encounter].lead))
  seen.add(g.encounter)
  for(const [i,q] of g.queues.entries()){
   const [low,high,cap]=budgets[i]
   const gold=q.reduce((sum,id)=>sum+enemies[id][3],0)
   assert.ok(gold>=low&&gold<=high)
   assert.ok(q.reduce((sum,id)=>sum+cost(id),0)<=cap)
   if(i<2)assert.ok(!q.some(id=>id.startsWith('elite_')))
   if(i===0)assert.ok(!q.includes('ogre'))
   if(g.lead&&g.lead!=='ogre'&&i>=2){
    assert.equal(q[0],'elite_'+g.lead)
    assert.ok(q.at(-1).endsWith(g.lead))
    assert.equal(q.filter(id=>id.startsWith('elite_')).length,[1,2,4][i-2])
    assert.equal(q.includes('ogre'),i===3&&g.population.includes('ogre'))
   }
   assert.ok(q.filter(id=>id.endsWith('ogre')).length<=1)
   if(q.includes('elite_ogre')){
    assert.equal(i,4)
    assert.equal(g.encounter,'siege')
   }
   const pace=profiles[g.encounter]?.spacing?.[i-2]??1
   assert.ok(g.intervals[i]>=.95*pace&&g.intervals[i]<=1.05*pace)
   const counts={}
   for(const id of q)counts[id]=(counts[id]??0)+1
   assert.deepEqual(counts,{...g.waves[i]})
  }
 }
 assert.deepEqual(seen,new Set(['mixed',...Object.keys(profiles)]))
})

test('Silverleaf Bend trial retains its road and ends with Goblin Chieftains',()=>{
 const daily=GameMap.daily(20816,3)
 const trial=GameMap.daily(20816,4,{encounter:'raiders',family:'classic'})
 assert.deepEqual(trial.route,daily.route)
 assert.deepEqual(trial.pads,daily.pads)
 assert.equal(trial.waves[4].elite_goblin,4)
 assert.equal(daily.waves[4].ogre,2)
 assert.equal(GameMap.daily(20816,4).encounter,'court')
 assert.equal(GameMap.daily(20816,4,{encounter:'mixed'}).encounter,'mixed')
})

test('v4 uses the same seeded roll for 25% Woodland and 40% Marshlands Mixed',()=>{
 for(let day=20815;day<20935;day++){
  const roll=Releases.generators.get(2).streams(day)('encounter/chance').random()
  for(const [biome,chance] of [['woodland',.25],['marshlands',.4]]){
   assert.equal(GameMap.daily(day,4,{biome}).encounter==='mixed',roll<chance,biome+' '+day)
  }
 }
})

test('shared encounters work in both biomes and the Ogre experiment retains the population',()=>{
 for(const biome of ['woodland','marshlands'])for(const encounter of ['swarm','siege']){
  const g=S.createGame(20815,4,4,{biome,encounter})
  const capped=S.createGame(20815,4,4,{biome,encounter,ogreLimit:2})
  assert.equal(g.biome,biome)
  assert.equal(g.lead,encounter==='swarm'?'bat':'ogre')
  assert.deepEqual(capped.population,g.population)
  assert.ok(capped.queues.every(q=>q.filter(id=>id.endsWith('ogre')).length<=2))
 }
})

test('elite enemies keep their counters and an Ogre War Chief breach costs four lives',()=>{
 const {enemies}=GameConfig.get(4)
 for(const [id,unit] of Object.entries(enemies)){
  if(id.startsWith('elite_'))continue
  const elite=enemies['elite_'+id]
  assert.deepEqual(elite.slice(4,6),unit.slice(4,6))
  assert.equal(elite[6],unit[6])
  assert.ok(elite[1]>unit[1]&&elite[3]>unit[3])
 }
 const g=S.createGame(20815,4,4)
 assert.equal(enemies.elite_wolf[2],37.5)
 assert.equal(enemies.elite_bat[2],36)
 assert.equal(enemies.elite_guard[1],324)
 for(const version of [1,2,3]){
  assert.deepEqual([...GameConfig.get(version).enemies.goblin],['Goblin',49,18,5,1,2])
 }
 assert.deepEqual([...enemies.goblin],['Goblin',58,24,5,1,2])
 assert.deepEqual([...enemies.elite_goblin],['Goblin Chieftain',116,24,8,1,2])
 assert.equal(enemies.elite_ogre[1],1160)
 for(const [id,damage] of [['wisp',40],['elite_wisp',20]]){
  const target={id,hp:100}
  S.hit(g,target,{type:2,power:100})
  assert.equal(target.hp,100-damage)
 }
 g.queues[0]=['elite_ogre']
 g.routes=[[[0,0],[1,0]]]
 S.launch(g)
 S.step(g,1)
 assert.equal(g.life,6)
})

function loneOgre(version,level){
 const g=S.createGame(20815,version,version)
 g.wave=4
 g.spot=-1
 g.pads=[[140,130]]
 g.buildings=[{id:'fort',level}]
 g.entrances[0].position=[0,100]
 g.routes=[[[0,100],[210,100]]]
 g.queues[4]=['ogre']
 S.launch(g)
 return g
}
test('only v4 hands a lone Ogre to each soldier once, even across a saved duel',()=>{
 for(const version of [2,3,4])for(const level of [1,2,3]){
  let g=loneOgre(version,level),previous=-1
  const turns=[]
  for(let tick=0;tick<2400&&g.stage==='fight';tick++){
   S.step(g,1/60)
   const squad=g.buildings[0].squad||[]
   assert.ok(squad.filter(u=>u.target!=null).length<=1)
   const fighting=squad.findIndex(u=>u.hold>0)
   if(fighting>=0&&fighting!==previous){
    turns.push(fighting)
    g=JSON.parse(JSON.stringify(g))
   }
   previous=fighting
  }
  assert.notEqual(g.stage,'fight')
  assert.equal(turns.length,version<4?1:level===3?3:2)
  assert.equal(new Set(turns).size,turns.length)
 }
})
test('a living Bat in Garrison range prevents a handover until it leaves',()=>{
 const g=loneOgre(4,2)
 for(let t=0;t<1200&&!g.buildings[0].squad?.some(u=>u.hold>=3);t++)S.step(g,1/60)
 const ogre=g.mobs[0]
 assert.equal(ogre.fought.length,1)
 const bat={...ogre,key:2,id:'bat',progress:140,p:[140,100],fought:[]}
 g.mobs.push(bat)
 S.step(g,1)
 assert.ok(g.buildings[0].squad.every(u=>u.target==null))
 S.step(g,1.5)
 assert.equal(ogre.fought.length,2)
})

function battle(){
 const g=S.createGame(20815,4,4)
 g.queues[0]=['bat']
 g.pads=[[0,20],[0,25]]
 g.spot=0
 g.routes=[[[0,0],[400,0]]]
 g.entrances[0].position=[0,0]
 g.buildings[1]={id:'fort',level:3}
 S.launch(g)
 S.step(g,.5)
 return g
}
test('Bats pass through Garrison and Knight range and ignore Quake in a mixed group',()=>{
 const g=battle(),bat=g.mobs[0]
 assert.equal(bat.progress,15)
 assert.equal(bat.hp,bat.max)
 assert.equal(g.attacks.length,0)
 assert.ok(g.buildings[1].squad.every(u=>u.target==null))
 const guard={...bat,id:'guard',key:2,hp:200,progress:14,p:[14,0]}
 g.mobs.push(guard)
 S.step(g,1/60)
 assert.equal(g.attacks[0].target,2)
 assert.equal(g.buildings[1].squad[0].target,2)
 S.cast(g,'slam',bat.p)
 assert.equal(guard.hp,160)
 assert.equal(bat.hp,bat.max)
 assert.deepEqual([...g.fx.at(-1).targets],[guard.p])
})
test('ballistic attacks gain 60%, magic hits normally and melee cannot damage a Bat',()=>{
 const g=battle()
 for(const [id,factor] of Object.entries({archer:1.6,ranger:1.6,volley:1.6,mage:1,spire:1,meteor:1,fort:0,knight:0,slam:0})){
  const m={id:'bat',hp:200}
  const s=S.stats(g,id)
  S.hit(g,m,s)
  assert.equal(m.hp,200-s.power*factor,id)
 }
 const gold=g.gold
 S.cast(g,'volley',[30,0])
 S.step(g,.6)
 assert.equal(g.kills,1)
 assert.equal(g.gold,gold+6)
})

test('Woodland families keep the same battle and provide eight reachable, separated sites',()=>{
 const seen=new Set()
 for(let day=20815;day<20935;day++){
  const natural=S.createGame(day,4,4)
  if(natural.biome!=='woodland')continue
  seen.add(natural.family)
  for(const family of ['classic','clearing','edge']){
   const g=S.createGame(day,4,4,{family})
   assert.equal(g.family,family)
   for(const key of ['queues','intervals','population','waves','encounter'])assert.deepEqual(g[key],natural[key])
   if(family==='classic')continue
   const again=S.createGame(day,4,4,{biome:'woodland',family})
   assert.deepEqual(g.route,again.route)
   assert.deepEqual(g.pads,again.pads)
   assert.deepEqual(g.keep,g.route.at(-1))
   assert.deepEqual(g.entrances[0].position,g.route[0])
   assert.equal(g.pads.length,8)
   for(const [i,p] of g.pads.entries()){
    const [x,y]=p
    assert.ok(x>=20&&x<=380&&y>=20&&y<=240)
    assert.ok(g.pads.slice(i+1).every(q=>GameMap.dist(p,q)>=43))
    assert.ok(GameMap.dist(p,g.keep)>=44)
    const gap=Math.min(...g.route.slice(1).map(([u,v],j)=>{
     const [a,b]=g.route[j]
     return Math.hypot(Math.max(0,Math.min(a,u)-x,x-Math.max(a,u)),Math.max(0,Math.min(b,v)-y,y-Math.max(b,v)))
    }))
    assert.ok(gap>=28&&gap<=52)
   }
  }
 }
 assert.deepEqual([...seen].sort(),['classic','clearing','edge'])
 for(const family of ['clearing','edge']){
  assert.throws(()=>S.createGame(20816,4,4,{biome:'marshlands',family}))
  assert.throws(()=>S.createGame(20816,3,3,{family}))
 }
 assert.throws(()=>S.createGame(20816,4,4,{family:'switchback'}))
})
