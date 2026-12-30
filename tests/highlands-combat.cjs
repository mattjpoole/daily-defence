const {test}=require('node:test')
const assert=require('node:assert/strict')
const {Simulation:S,Daily,GameConfig,Releases,Achievements}=require('./engine.cjs').previewEngine()
const options={family:'glen',encounter:'mixed'}
const plan={day:20818,generatorVersion:5,rulesetVersion:5,options}
const clone=x=>JSON.parse(JSON.stringify(x))
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' vs '+expected)
const hit=(g,power,type=1)=>S.hit(g,g.mobs[0],{power,type})

// Isolate each species on a short lane until the phase 4 encounter scripts land.
function lane(id,wave=0,fort=false){
 const {game:g}=Daily.create(plan)
 g.route=[[0,100],[300,100]]
 g.routes=[g.route]
 g.entrances[0].position=g.route[0]
 g.keep=g.route[1]
 g.pads=[[35,130],[300,230]]
 g.spot=1
 if(fort)g.buildings[0]={id:'fort',level:1}
 g.wave=wave
 g.queues[wave]=[id]
 g.waves[wave]={[id]:1}
 S.launch(g)
 S.step(g,1/60)
 return g
}

test('Highlands stats, budgets, damage traits, wave scaling and single-life breaches',()=>{
 const roster=GameConfig.get(5).enemies
 const {cost}=Releases.generators.get(5).balance
 for(const [id,hp,speed,gold,points,damage] of [
  ['golem',240,10,18,24,[4,0,16]],['elite_golem',360,10,27,36,[4,0,16]],
  ['berserker',84,20,7,9,[16,10,4]],['elite_berserker',60,32,11,14,[16,10,4]]
 ]){
  assert.deepEqual([...roster[id].slice(1,4)],[hp,speed,gold])
  assert.equal(cost(id),points)
  const g=lane(id,4),m=g.mobs[0]
  near(m.max,hp*2.76)
  near(m.progress,speed*1.16/60)
  if(id==='elite_berserker')near(m.riderHp,84*2.76)
  damage.forEach((amount,type)=>{
   const before=m.hp
   hit(g,10,type)
   near(before-m.hp,amount)
  })
  S.step(g,32)
  assert.deepEqual([g.life,g.kills,g.stage],[9,0,'won'])
 }
})

test('Garrison holds Golems normally and keeps the same duel through dismount and rage',()=>{
 for(const id of ['golem','elite_golem','berserker','elite_berserker']){
  const g=lane(id,0,true),m=g.mobs[0]
  S.step(g,.65)
  const soldier=g.buildings[0].squad[0],at=m.progress,hold=soldier.hold
  assert.equal(soldier.target,m.key)
  assert.ok(hold>0)
  if(id.endsWith('berserker')){
   hit(g,m.hp+(m.riderHp||0)-42)
   assert.equal(m.berserk,true)
   assert.equal(m.speed,30)
  }
  S.step(g,.2)
  assert.equal(soldier.target,m.key)
  near(soldier.hold,hold+.2)
  near(m.progress,at)
  if(id.endsWith('golem')){
   S.step(g,3)
   assert.equal(soldier.target,null)
   assert.equal(g.buildings[0].squad[1].target,m.key)
  }
 }
})

test('Berserk is a single speed increase at half of scaled health, only on foot',()=>{
 for(const id of ['berserker','elite_berserker']){
  const g=lane(id,2),m=g.mobs[0]
  if(m.riderHp){
   hit(g,m.hp*.75)
   assert.ok(!m.berserk)
   hit(g,m.hp)
   assert.equal(m.speed,20)
   near(m.hp,84*S.healthScale(g))
  }
  hit(g,m.hp/2-1)
  assert.ok(!m.berserk)
  hit(g,1)
  assert.equal(m.berserk,true)
  hit(g,1)
  const start=m.progress
  S.step(g,.5)
  near(m.progress-start,30*1.08*.5)
  S.step(g,15)
  assert.equal(g.life,9)
 }
})

test('Mount overkill passes through once, with one kill and one bounty for both stages',()=>{
 for(const power of [60,75,102,144,200]){
  const g=lane('elite_berserker'),m=g.mobs[0],start=g.gold
  const tracker=Achievements.attach(g,{},Achievements.fresh())
  hit(g,power)
  assert.equal(m.max,84)
  if(power<144){
   assert.equal(m.hp,144-power)
   assert.equal(m.speed,power>=102?30:20)
   assert.equal(g.gold,start)
   assert.equal(g.kills,0)
   hit(g,m.hp)
  }
  hit(g,10)
  assert.equal(g.gold,start+11)
  assert.equal(g.kills,1)
  assert.deepEqual([tracker.run.counts.kills,tracker.run.counts.berserker,tracker.run.counts.gold],[1,1,11])
 }
})

test('A queued projectile can still hit the same rider after the mount falls',()=>{
 const g=lane('elite_berserker'),m=g.mobs[0]
 S.shoot(g,'archer',[10,100],m,{...S.stats(g,'archer'),power:65},1)
 g.buildings[0]={id:'archer',level:1}
 S.step(g,1/60)
 assert.equal(g.attacks.length,2)
 S.step(g,.4)
 assert.equal(m.hp,84-5-9)
 assert.equal(m.pending,0)
 assert.equal(m.speed,20)
})

test('Archer ignores stone targets and a spell can kill the rider without a second bounty',()=>{
 const g=lane('golem'),golem=g.mobs[0]
 g.buildings[0]={id:'archer',level:1}
 g.queues[0].push('elite_berserker')
 g.spawn=0
 S.step(g,1/60)
 const rider=g.mobs.find(m=>m.id==='elite_berserker')
 assert.equal(g.attacks.length,1)
 assert.equal(g.attacks[0].target,rider.key)
 const gold=g.gold
 S.cast(g,'slam',rider.p)
 assert.equal(golem.hp,200)
 assert.equal(g.kills,1)
 S.step(g,.5)
 assert.equal(g.gold,gold+11)
 assert.equal(g.mobs.length,1)
 assert.equal(g.mobs[0],golem)
 assert.equal(g.attacks.length,0)
})

test('Saving mid-wave and disabling effects preserve mount, rider and Berserk outcomes',()=>{
 const resume=g=>Daily.create({...plan,checkpoint:clone(g)}).game
 function run(save,fx){
  let g=lane('elite_berserker')
  if(!fx)g.fx=null
  const states=[]
  for(const amount of [29,35,38,42]){
   S.shoot(g,'archer',[10,100],g.mobs[0],{...S.stats(g,'archer'),power:amount},1)
   S.step(g,.05)
   if(save)g=resume(g)
   S.step(g,.65)
   const m=g.mobs[0]
   states.push([m?.hp,m?.speed,m?.progress,m?.berserk,g.life,g.gold,g.kills])
  }
  assert.equal(g.kills,1)
  return states
 }
 const original=run(false,true)
 for(const fx of [true,false])assert.deepEqual(run(true,fx),original)
})
