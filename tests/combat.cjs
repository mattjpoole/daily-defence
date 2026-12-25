const {test}=require('node:test')
const assert=require('node:assert/strict')
const {Actions,Simulation}=require('./engine.cjs')
const {createGame,hit,stats,shoot,advanceEffects,step}=Simulation

test('v2 resolves saved projectiles and clears waves independently of animation duration',()=>{
 function replay(mode){
  let g=createGame(20811,1,2)
  Simulation.launch(g)
  g.next=g.queues[0].length
  const p=g.route[0]
  const m={id:'guard',key:1,hp:100,max:100,p,progress:0,flash:0}
  g.mobs=[m]
  if(mode==='off')g.fx=null
  for(const id of ['knight','archer'])shoot(g,id,p,m,stats(g,id),1)
  for(const id of ['meteor','volley'])Simulation.cast(g,id,p)
  assert.equal(g.attacks.length,4)
  if(mode==='long')for(const f of g.fx)f.duration=f.left=300
  if(mode==='short')advanceEffects(g,100)
  assert.equal(m.hp,100)
  step(g,.1)
  g=JSON.parse(JSON.stringify(g))
  const snapshots=[]
  for(let i=0;i<100&&g.stage==='fight';i++){
   step(g,1/60)
   const {fx,...state}=g
   snapshots.push(JSON.stringify(state))
  }
  assert.deepEqual([g.stage,g.kills,g.life,g.points,g.remaining],['build',1,10,1,15])
  assert.equal(g.attacks.length,0)
  return snapshots
 }
 const expected=replay('normal')
 for(const mode of ['off','long','short'])assert.deepEqual(replay(mode),expected)
})

test('v2 Quake recovery and wave rewards ignore removed or lingering artwork',()=>{
 const g=createGame(20811,1,2)
 Simulation.launch(g)
 g.next=g.queues[0].length
 Simulation.cast(g,'slam',[50,50])
 g.fx=[]
 step(g,1)
 assert.equal(g.stage,'fight')
 g.fx.push({kind:'hero',duration:90,left:90})
 step(g,.2)
 assert.deepEqual([g.stage,g.gold,g.points],['build',175,1])
})

// Damage from a ten-point hit, in melee / ballistic / magic order.
const matchups={
 goblin:[10,16,6],wolf:[16,6,10],guard:[6,10,16],wisp:[10,16,6],ogre:[10,6,16]
}
for(const [id,damage] of Object.entries(matchups)){
 test(id+' takes the expected damage from each attack type',()=>{
  const game=createGame(20811)
  for(const [type,expected] of damage.entries()){
   const enemy={id,hp:100}
   hit(game,enemy,{type,power:10})
   assert.equal(100-enemy.hp,expected,'damage type '+type)
  }
 })
}

test('simultaneous arrows award a single bounty when either shot would kill',()=>{
 const g=createGame(20811)
 const m={id:'guard',key:1,hp:5,p:[50,50]}
 g.mobs=[m]
 for(let i=0;i<2;i++)shoot(g,'archer',[40,40],m,stats(g,'archer'),1)
 advanceEffects(g,1)
 assert.deepEqual([g.gold,g.kills],[159,1])
})

test('an arrow whose target escaped cannot hit a different enemy',()=>{
 const g=createGame(20811)
 const m={id:'wolf',key:1,hp:20,p:[50,50]}
 shoot(g,'archer',[40,40],m,stats(g,'archer'),1)
 g.mobs=[{...m,key:2,pending:0}]
 advanceEffects(g,1)
 assert.equal(g.mobs[0].hp,20)
 assert.equal(g.kills,0)
})

for(const [id,kind,expected] of [['ranger','arrow',84],['mage','beam',84.4]]){
 test(id+' attacks resolve once with the correct timing and damage type',()=>{
  const g=createGame(20811)
  Actions.selectSquad(g,id,['meteor','volley'])
  const m={id:'goblin',key:1,hp:100,p:[50,50]}
  g.mobs=[m]
  shoot(g,id,[40,40],m,stats(g,id),1)
  assert.ok(g.fx.some(f=>f.kind===kind))
  assert.equal(m.hp,kind==='arrow'?100:expected)
  advanceEffects(g,1)
  assert.equal(m.hp,expected)
 })
}

for(const [spell,radius,delay] of [['meteor',55,22],['volley',85,17],['slam',45,19]]){
 test(spell+' includes the edge of its radius and recharges during combat',()=>{
  const g=createGame(20811)
  Actions.selectSquad(g,'mage',[spell,spell==='meteor'?'slam':'meteor'])
  Actions.buildTower(g,0,'archer')
  Actions.startWave(g)
  const target=x=>({id:'ogre',hp:580,p:[100+x,100]})
  const inside=target(radius),outside=target(radius+.01)
  g.mobs=[inside,outside]
  assert.ok(Actions.castSpell(g,spell,[100,100]).success)
  advanceEffects(g,1)
  assert.ok(inside.hp<580)
  assert.equal(outside.hp,580)
  assert.equal(g.cool[spell],delay)
  g.mobs=[]
  g.spawn=delay+1
  for(let i=0;i<delay*4-1;i++)step(g,.25)
  assert.equal(Actions.castSpell(g,spell,[100,100]).success,false)
  step(g,.25)
  assert.ok(Actions.castSpell(g,spell,[100,100]).success)
 })
}

for(const [id,powers,reach] of [['archer',[9,16,23],82],['fort',[9,16,16],52],['spire',[31,56,81],68]]){
 test(id+' upgrades apply range and per-attacker power at each level',()=>{
  const g=createGame(20811)
  g.gold=300
  Actions.buildTower(g,0,id)
  for(const [i,power] of powers.entries()){
   if(i)assert.ok(Actions.upgradeTower(g,0).success)
   const s=stats(g,id,g.buildings[0].level)
   assert.equal(s.power,power)
   assert.equal(s.reach,reach+i*6)
   assert.equal(s.count,id==='fort'?(i===2?3:2):1)
  }
 })
}
