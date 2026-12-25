const {test}=require('node:test')
const assert=require('node:assert/strict')
const {GameConfig,GameplayLog,engine,manifest,createReleases}=require('./engine.cjs')
const saved=require('./saved-wave.json')
const day=saved.day
const original=GameConfig.get(1)
// Only this isolated engine sees a second release. Both days still use generator v1.
const changed={version:2,from:day}
const tuning={
 rules:{...original.rules,lives:7,startingGold:200,upgradeCosts:[20,80],spawnSeconds:2,
  weakness:2,waveGold:40,breakSeconds:8,healthGrowth:.5},
 units:{...original.units,archer:['Archer',1,40,15,82,.48]}}
const schedule={...manifest,rulesets:[manifest.rulesets[0],changed]}
const {Simulation,Actions,Daily}=engine(schedule,{
 'js/rulesets/v2.js':(context,run)=>{
  // Reuse the original combat and commands with test-only balance values.
  const source=require('node:fs').readFileSync('js/rulesets/v1.js','utf8')
  context.testRules={register:(_,config)=>run('Releases.rulesets').register(2,{...config,...tuning})}
  run('((Releases)=>{'+source+'})({rulesets:testRules})')
 }
})

test('invalid releases cannot replace published rules or shift a cutoff',()=>{
 const check=entry=>createReleases({},{...manifest,rulesets:[...schedule.rulesets,entry]})
 assert.throws(()=>check({...changed,version:1}),/Duplicate/)
 assert.throws(()=>check({...changed,version:3}),/dates must increase/)
})

test('the ruleset switches at midnight independently of the map generator',()=>{
 const before=Simulation.createGame(day-1)
 const current=Simulation.createGame(day)
 const replay=Simulation.createGame(day,1,1)
 assert.equal(before.rulesetVersion,1)
 assert.equal(current.rulesetVersion,2)
 assert.equal(current.generatorVersion,1)
 assert.equal(replay.rulesetVersion,1)
 assert.deepEqual(replay.queues,current.queues)
 assert.deepEqual(replay.route,current.route)
 assert.deepEqual([before.gold,current.gold,replay.gold],[150,200,150])
 assert.deepEqual([current.life,replay.life],[7,10])
 assert.ok(Object.isFrozen(original.units.archer))
 assert.ok(Object.isFrozen(original.rules.upgradeCosts))
})

test('interleaved games retain their own economy, damage, spawn timing and rewards',()=>{
 const games=[Simulation.createGame(day),Simulation.createGame(day,1,1)]
 for(const g of games){
  assert.ok(Actions.buildTower(g,0,'archer').success)
  assert.ok(Actions.upgradeTower(g,0).success)
  Actions.startWave(g)
  Simulation.step(g,1/60)
 }
 assert.deepEqual(games.map(g=>g.gold),[140,50])
 assert.deepEqual(games.map(g=>Actions.refund(g,g.buildings[0])),[45,75])
 assert.deepEqual(games.map(g=>g.spawn),[2,1.37])
 for(const g of games){
  const mob={id:'goblin',hp:100}
  Simulation.hit(g,mob,Simulation.stats(g,'archer'))
  assert.equal(mob.hp,g.rulesetVersion===2?70:85.6)
  g.mobs=[]
  g.next=g.queues[0].length
  Simulation.step(g,1/60)
 }
 assert.deepEqual(games.map(g=>g.remaining),[8,15])
 assert.deepEqual(games.map(g=>g.gold),[180,75])
 assert.deepEqual(games.map(g=>Simulation.healthScale(g)),[1.5,1.32])
})

test('legacy and versioned saves, results and practice preserve their rules',()=>{
 const old=Daily.start(day,{},saved,true).game
 assert.equal(old.rulesetVersion,1)
 assert.equal(Daily.start(day,{[day]:{win:true}},null,false).game.rulesetVersion,1)
 const fresh=Daily.start(day,{},null,false).game
 const resumed=Daily.start(day,{},JSON.parse(JSON.stringify(fresh)),true).game
 assert.equal(GameplayLog.snapshot(resumed).rulesetVersion,2)
 const history={[day-1]:{win:true,life:10}}
 Daily.record(history,{...resumed,stage:'won'})
 assert.equal(history[day].rulesetVersion,2)
 assert.equal(Daily.start(day,history,null,false).game.rulesetVersion,2)
 assert.equal(Daily.totals(history).perfect,2)
 assert.throws(()=>Daily.start(day,{}, {...saved,rulesetVersion:999},true),/Unsupported ruleset/)
})
