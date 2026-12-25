const {test}=require('node:test')
const assert=require('node:assert/strict')
const {engine,createReleases,applicationVersion}=require('./engine.cjs')
const saved=require('./saved-wave.json')
const first={version:1,from:-Infinity}
const schedule={
 generators:[first,{version:2,from:saved.day}],
 rulesets:[first,{version:2,from:saved.day+1}]
}

test('the application has a semantic version independent of the build',()=>{
 assert.match(applicationVersion,/^\d+\.\d+\.\d+$/)
})

test('25 December 2026 switches new games to v2 and preserves same-day v1 saves and results',()=>{
 const {Daily}=engine()
 const day=Date.UTC(2026,11,25)/86400000
 assert.equal(Daily.plan(day-1,{},null,false).rulesetVersion,1)
 const fresh=Daily.plan(day,{},null,false)
 assert.deepEqual([fresh.generatorVersion,fresh.rulesetVersion],[1,2])
 assert.equal(Daily.plan(day,{}, {...saved,day,rulesetVersion:1},true).rulesetVersion,1)
 assert.equal(Daily.plan(day,{[day]:{rulesetVersion:1}},null,false).rulesetVersion,1)
})

test('an undated candidate loads only by explicit version',()=>{
 const {Simulation,modules,GameConfig}=engine({generators:[first],rulesets:[first,{version:2,from:null}]})
 assert.equal(GameConfig.versionForDay(Number.MAX_SAFE_INTEGER),1)
 assert.deepEqual(modules,[])
 Simulation.createGame(saved.day,1,2)
 assert.deepEqual(modules,['js/generators/v1.js','js/rulesets/v2.js'])
})

test('planning a run and reading historical statistics load no implementations',()=>{
 const {Daily,modules}=engine(schedule)
 const day=saved.day
 const history={[day-1]:{life:10,win:true},[day-2]:{rulesetVersion:2,maxLife:7,life:7,win:true}}
 assert.equal(Daily.totals(history).perfect,2)
 const plan=Daily.plan(day,history,null,false)
 assert.deepEqual([plan.generatorVersion,plan.rulesetVersion],[2,1])
 assert.deepEqual(modules,[])
 const restored=Daily.start(day,history,saved,true)
 assert.equal(restored.game.generatorVersion,1)
 Daily.start(day,history,saved,true)
 assert.deepEqual(modules,['js/generators/v1.js','js/rulesets/v1.js'])
})

test('parallel requests share a download and only the changed release loads next day',async()=>{
 const requests=[]
 const releases=createReleases({load:async path=>{
  requests.push(path)
  await Promise.resolve()
  if(path==='js/generators/v2.js')releases.generators.register(2,()=>({}))
  else releases.rulesets.register(path.endsWith('v1.js')?1:2,{combat:()=>({}),actions:()=>({})})
 }},schedule)
 const {Daily}=engine(schedule)
 const plan=Daily.plan(saved.day,{},null,false)
 await Promise.all([releases.prepare(plan),releases.prepare(plan)])
 assert.deepEqual(requests,['js/generators/v2.js','js/rulesets/v1.js'])
 await releases.prepare(Daily.plan(saved.day+1,{},null,false))
 assert.deepEqual(requests,['js/generators/v2.js','js/rulesets/v1.js','js/rulesets/v2.js'])
})

test('a failed or unregistered script can be retried without falling back',async()=>{
 let attempts=0
 const releases=createReleases({load:async()=>{
  if(++attempts===1)throw Error('offline')
  if(attempts===3)releases.generators.register(2,()=>({}))
 }},schedule)
 await assert.rejects(releases.generators.ensure(2),/offline/)
 await assert.rejects(releases.generators.ensure(2),/Missing registration/)
 await releases.generators.ensure(2)
 assert.equal(attempts,3)
})
