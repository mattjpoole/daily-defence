const {test}=require('node:test')
const assert=require('node:assert/strict')
const {GameMap,Simulation,Daily,GameplayLog}=require('./engine.cjs')
const saved=require('./saved-wave.json')
const {day}=saved

test('challenge geometry and the starting hero survive a JSON checkpoint',()=>{
 const g=Simulation.createGame(day,1,2)
 assert.deepEqual([g.width,g.height,g.spot],[400,260,g.heroStart])
 assert.equal(g.route,g.routes[0])
 assert.equal(g.entrances[0].position,g.route[0])
 assert.equal(g.keep,g.route.at(-1))
 assert.equal(g.modifiers.length,0)
 g.spot=0
 const resumed=Daily.start(day,{},JSON.parse(JSON.stringify(g)),true).game
 assert.equal(resumed.route,resumed.routes[0])
 assert.equal(resumed.spot,0)
 assert.equal(resumed.heroStart,5)
})

test('the original daily challenge is reproducible by day and version',()=>{
 const original=Simulation.createGame(day)
 assert.equal(GameMap.versionForDay(day),1)
 assert.equal(original.generatorVersion,1)
 assert.equal(original.name,'Briarwood Hollow')
 Simulation.createGame(day+1)
 const replay=Simulation.createGame(day,1)
 assert.equal(JSON.stringify(replay),JSON.stringify(original))
 assert.equal(replay.random(),original.random())
})

test('legacy saves retain their challenge and record v1 on subsequent saves and results',()=>{
 const {game}=Daily.start(day,{},saved,true)
 const original=Simulation.createGame(day,1)
 for(const key of ['name','route','pads','waves']){
  assert.deepEqual(game[key],JSON.parse(JSON.stringify(original[key])))
 }
 assert.equal(game.random(),original.random())
 assert.equal(saved.generatorVersion,undefined)
 const checkpoint=JSON.parse(JSON.stringify(game))
 assert.equal(checkpoint.generatorVersion,1)
 const resumed=Daily.start(day,{},checkpoint,true).game
 assert.equal(GameplayLog.snapshot(resumed).generatorVersion,1)
 const history={}
 Daily.record(history,{...resumed,stage:'won'})
 assert.equal(history[day].generatorVersion,1)
 assert.equal(Daily.start(day,history,null,false).game.generatorVersion,1)
})

test('saved and practice runs honour pinned versions and ignore unrelated saves',()=>{
 const future={...saved,generatorVersion:999}
 assert.throws(()=>Daily.start(day,{},future,true),GameMap.UnsupportedVersionError)
 assert.throws(()=>Daily.start(day,{[day]:future},null,false),GameMap.UnsupportedVersionError)
 assert.equal(Daily.start(day+1,{},future,true).game.day,day+1)
 const legacy={[day]:{day,win:true}}
 const replay=Daily.start(day,legacy,future,true).game
 assert.equal(replay.practice,true)
 assert.equal(replay.generatorVersion,1)
})

test('invalid seeds and unknown versions cannot silently select another challenge',()=>{
 assert.throws(()=>GameMap.daily(NaN),/UTC day/)
 assert.throws(()=>GameMap.daily(day+0.5,1),/UTC day/)
 assert.throws(()=>GameMap.daily(day,0),GameMap.UnsupportedVersionError)
})
