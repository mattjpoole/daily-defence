const {test}=require('node:test')
const assert=require('node:assert/strict')
const {Simulation,Actions,Daily,GameMap,GameConfig}=require('./engine.cjs')
const {createGame,step,launch}=Simulation

test('forecasts match every spawn and Ogre limits follow the scheduled generator',()=>{
 for(let day=20811;day<21176;day++){
  const g=createGame(day)
  assert.equal(g.queues.length,5)
  for(const [index,q] of g.queues.entries()){
   const counts={}
   for(const id of q){
    assert.ok(GameConfig.forGame(g).enemies[id])
    counts[id]=(counts[id]||0)+1
   }
   assert.deepEqual(counts,{...g.waves[index]},'day '+day+' wave '+(index+1))
   const ogres=(counts.ogre??0)+(counts.elite_ogre??0)
   if(g.generatorVersion<4)assert.equal(ogres,index===4?2:0)
   else assert.ok(ogres<=1,'day '+day+' wave '+(index+1))
  }
 }
})

test('walking the entire route reaches each bend before leaving the keep',()=>{
 for(let day=20811;day<20841;day++){
  const {route,biome}=createGame(day)
  let distance=0
  for(let i=0;i<route.length-1;i++){
   const point=GameMap.position(route,distance)
   // Diagonal segment lengths accumulate floating-point roundoff.
   if(biome==='highlands')assert.ok(GameMap.dist(point,route[i])<1e-9)
   else assert.deepEqual(point,route[i])
   distance+=GameMap.dist(route[i],route[i+1])
  }
  if(biome==='highlands'){
   assert.ok(GameMap.dist(GameMap.position(route,distance-1e-9),route.at(-1))<2e-9)
   assert.equal(GameMap.position(route,distance+1e-9),null)
  }else assert.equal(GameMap.position(route,distance),null)
 }
})

test('wave health scaling includes the final wave difficulty jump',()=>{
 for(const [wave,hp] of [49,64.68,80.36,96.04,135.24].entries()){
  const g=createGame(20811)
  g.wave=wave
  g.queues[wave]=['goblin']
  launch(g)
  step(g,1/60)
  assert.ok(Math.abs(g.mobs[0].hp-hp)<1e-9,'wave '+(wave+1))
 }
})

function leak(g,id){
 g.next=g.queues[g.wave].length
 g.mobs=[{id,hp:100,progress:5000,p:[381,90],flash:0}]
 step(g,1/60)
}

test('a leaked wave loses its star but pays the bonus and clears cooldowns',()=>{
 const g=createGame(20811)
 launch(g)
 g.cool.meteor=12
 leak(g,'wolf')
 assert.deepEqual([g.stage,g.life,g.gold,g.points,g.remaining],['build',9,175,1,15])
 assert.deepEqual([...g.stars],[false])
 assert.equal(Object.keys(g.cool).length,0)
 launch(g)
 g.next=g.queues[1].length
 step(g,1/60)
 assert.deepEqual([...g.stars],[false,true])
})

test('a single surviving life wins without awarding an extra upgrade',()=>{
 const g=createGame(20811)
 g.wave=4
 g.life=5
 g.stars=[true,false,true,true]
 launch(g)
 leak(g,'ogre')
 assert.deepEqual([g.stage,g.life,g.gold,g.points,g.remaining],['won',1,150,0,undefined])
 assert.equal(g.stars[4],false)
})

test('sending a wave early at countdown expiry cannot launch it twice',()=>{
 const g=createGame(20811)
 g.wave=1
 g.remaining=.001
 assert.ok(Actions.startWave(g).success)
 step(g,.05)
 Simulation.tickBreak(g,.1)
 assert.equal(Actions.startWave(g).success,false)
 assert.equal(g.next,1)
 assert.equal(g.mobs.length,1)
})

test('reloading a mixed squad mid-wave reproduces uninterrupted combat',()=>{
 const g=Daily.start(20811,{},null,false).game
 Actions.selectSquad(g,'ranger',['slam','meteor'])
 Actions.buildTower(g,0,'fort')
 Actions.buildTower(g,1,'spire')
 Actions.startWave(g)
 for(let i=0;i<240;i++)step(g,1/60)
 Actions.castSpell(g,'meteor',[65,105])
 const restored=Daily.start(g.day,{},JSON.parse(JSON.stringify(g)),true).game
 for(let i=0;i<900;i++){
  if(g.stage==='fight')step(g,1/60)
  if(restored.stage==='fight')step(restored,1/60)
 }
 assert.deepEqual(JSON.parse(JSON.stringify(restored)),JSON.parse(JSON.stringify(g)))
})

test('a new day clears upgrades, gold, cooldowns and previous squad choices',()=>{
 const {game}=Daily.start(20811,{},null,false)
 Actions.selectSquad(game,'mage',['volley','slam'])
 Actions.buildTower(game,1,'spire')
 game.points=1
 Actions.upgradeSkill(game,'mage',0)
 game.cool.slam=10
 const next=Daily.start(20812,{},game,true).game
 assert.deepEqual([next.gold,next.life,next.hero,next.points,next.buildings.length],[150,10,'knight',0,0])
 assert.equal(next.cool.slam,undefined)
 assert.equal(next.ranks.mage,undefined)
 assert.equal(next.squadReady,undefined)
})

test('unfinished runs stay out of history and recorded stars are snapshots',()=>{
 const history={}
 const {game}=Daily.start(20,history,null,false)
 Daily.record(history,game)
 assert.equal(history[20],undefined)
 game.stage='won'
 game.stars=[true,true,true,true,true]
 Daily.record(history,game)
 game.stars[0]=false
 assert.equal(history[20].stars[0],true)
})
