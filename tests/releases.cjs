const {test}=require('node:test')
const assert=require('node:assert/strict')
const {engine,createReleases,Releases}=require('./engine.cjs')
const saved=require('./saved-wave.json')
const first={version:1,from:-Infinity}
const schedule={
 generators:[first,{version:2,from:saved.day}],
 rulesets:[first,{version:2,from:saved.day+1}]
}

test('application releases switch features and version together and preview undated builds only on request',()=>{
 const day=20816
 const applications=[{version:'0.4.1',from:-Infinity},{version:'0.5.0',from:day,releaseDetails:true},
  {version:'0.6.0',from:null}]
 const {applicationForDay}=createReleases({},{...schedule,applications})
 assert.equal(applicationForDay(day-1),applications[0])
 assert.equal(applicationForDay(day),applications[1])
 assert.equal(applicationForDay(Number.MAX_SAFE_INTEGER),applications[1])
 assert.equal(applicationForDay(day-1,true),applications[2])
 assert.equal(Releases.applicationForDay(20815).version,'0.4.1')
 const release=Releases.applicationForDay(20816)
 assert.equal(release.version,'0.5.0')
 for(const feature of ['releaseDetails','combatSounds','music','enemyArt','defenderArt','castleArt','towerArt']){
  assert.ok(!Releases.applicationForDay(20815)[feature])
  assert.equal(release[feature],true)
 }
 const preview=Releases.applicationForDay(20815,true)
 assert.equal(preview.version,'0.6.0')
 assert.deepEqual({...preview,version:release.version,from:release.from},{...release})
 assert.throws(()=>applicationForDay(NaN),/UTC day/)
})

test('0.6.0 switches both challenge versions at midnight UTC on 31 December 2026',()=>{
 const {Daily,Simulation}=engine()
 const midnight=Date.UTC(2026,11,31),day=Daily.dayAt(midnight)
 assert.equal(day,20818)
 for(const [time,version,v,name,encounter] of [
  [midnight-1,'0.5.0',3,'The Silent Reeds','flood'],
  [midnight,'0.6.0',4,'The Lost Chapel','swarm']
 ]){
  const d=Daily.dayAt(time),g=Simulation.createGame(d)
  assert.equal(Releases.applicationForDay(d).version,version)
  assert.deepEqual([g.generatorVersion,g.rulesetVersion,g.name,g.encounter],[v,v,name,encounter])
 }
 const pinned={day,generatorVersion:3,rulesetVersion:3}
 for(const {game:g} of [Daily.start(day,{},pinned,true),Daily.start(day,{[day]:pinned},null,false)]){
  assert.deepEqual([g.generatorVersion,g.rulesetVersion,g.name],[3,3,'The Drowned Road'])
 }
})

test('reject malformed application schedules',()=>{
 const base={version:'0.4.1',from:-Infinity}
 const next={version:'0.5.0',from:20816}
 for(const applications of [[],[next],[base,base],[base,{...next,version:'beta'}],
  [base,next,{version:'0.6.0',from:20816}],[base,{version:'0.4.2',from:null},next]])
  assert.throws(()=>createReleases({},{...schedule,applications}),/application/i)
})

test('0.4.0 activates generator v3 at midnight on 28 December UTC and honours pinned results',()=>{
 const {Daily,Simulation}=engine()
 const launch=Date.UTC(2026,11,28)
 const today=Daily.dayAt(launch-1),tomorrow=Daily.dayAt(launch)
 for(const [day,version,name] of [[today,2,'Stillwater Causeway'],[tomorrow,3,'Howling Marsh']]){
  const g=Simulation.createGame(day)
  assert.deepEqual([g.generatorVersion,g.rulesetVersion,g.name],[version,3,name])
 }
 const pinned={day:tomorrow,generatorVersion:2,rulesetVersion:3}
 assert.equal(Daily.plan(tomorrow,{},pinned,true).generatorVersion,2)
 assert.equal(Daily.plan(tomorrow,{[tomorrow]:pinned},null,false).generatorVersion,2)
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
