const {test}=require('node:test')
const assert=require('node:assert/strict')
const {engine,manifest}=require('./engine.cjs')
const {createHash}=require('node:crypto')
const {play}=require('./balance.cjs')

test('v1 preserves the scenery stream, path interpolation and distance arithmetic',()=>{
 const {GameMap}=engine()
 const hash=createHash('sha256')
 for(let day=20811;day<20843;day++){
  const {route,random}=GameMap.daily(day,1)
  const samples=Array.from({length:64},()=>random())
  for(let d=0;d<1000;d+=3.125)samples.push(GameMap.v1.position(route,d))
  for(const p of route)samples.push(GameMap.v1.dist(p,[22.5,111.125]))
  hash.update(JSON.stringify(samples))
 }
 assert.equal(hash.digest('hex'),'62c38cae62a07b0a6c31b043e3a6b47e619b610b87d789ff5a99a4405afd2de0')
})

test('v2 matches 16 fixed-step runs recorded before separating visual effects',()=>{
 const hash=createHash('sha256')
 for(const name of ['towers','archers','mixed','spells'])for(let day=20811;day<20815;day++){
  const g=play(day,name,{},null,{generatorVersion:1,rulesetVersion:2})
  hash.update(JSON.stringify([g.stage,g.wave,g.time,g.life,g.gold,g.kills,g.points,g.stars,g.cool,g.mobs]))
 }
 assert.equal(hash.digest('hex'),'31e95ebcd3d70f19f1ba2d35253f0d91fc1890f5120b644e4cd45214a4f6603a')
})

function validate(api,day,generatorVersion,rulesetVersion){
 const {Simulation,GameConfig,GameMap}=api
 const g=Simulation.createGame(day,generatorVersion,rulesetVersion)
 const config=GameConfig.forGame(g)
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
 const inside=p=>point(p)&&p[0]>=0&&p[0]<=g.width&&p[1]>=0&&p[1]<=g.height
 assert.ok(g.width>0&&g.height>0&&inside(g.keep))
 assert.ok(g.pads.every(inside))
 assert.ok(Number.isInteger(g.heroStart)&&g.pads[g.heroStart])
 assert.equal(g.spot,g.heroStart)
 assert.equal(g.modifiers.length,0,'current rulesets support no modifiers')
 assert.equal(g.routes.length,1,'current rulesets support one route')
 assert.equal(g.entrances.length,g.routes.length)
 for(const [i,route] of g.routes.entries()){
  assert.ok(route.length>=2&&route.every(point))
  assert.deepEqual(route[0],g.entrances[i].position)
  assert.deepEqual(route.at(-1),g.keep)
  assert.ok(route.slice(1).every(inside))
  let length=0
  for(let j=1;j<route.length;j++){
   const a=route[j-1],b=route[j],distance=GameMap.dist(a,b)
   assert.ok(distance>0)
   if(g.biome!=='highlands'||j===route.length-1)assert.ok(a[0]===b[0]||a[1]===b[1])
   if(g.biome==='highlands')assert.ok(GameMap.dist(GameMap.position(route,length),a)<1e-8)
   else assert.deepEqual(GameMap.position(route,length),a)
   length+=distance
  }
  if(g.biome==='highlands')assert.equal(GameMap.position(route,length+1e-8),null)
  else assert.equal(GameMap.position(route,length),null)
 }
 assert.ok(g.waves.length>0)
 assert.equal(g.waves.length,g.queues.length)
 for(const [i,queue] of g.queues.entries()){
  assert.ok(queue.length>0)
  const counts={}
  for(const id of queue){
   assert.ok(Object.hasOwn(config.enemies,id),'unsupported enemy '+id)
   counts[id]=(counts[id]||0)+1
  }
  assert.deepEqual(counts,{...g.waves[i]})
 }
}

function checkSchedule(schedule){
 const api=engine(schedule)
 const cutoffs=new Set(Object.values(schedule).flat().map(entry=>entry.from).filter(Number.isSafeInteger))
 const days=new Set([20811])
 for(const day of cutoffs){days.add(day-1);days.add(day)}
 const pairs=new Set()
 for(const day of days){
  const expected=entries=>entries.filter(e=>e.from!==null&&e.from<=day).at(-1).version
  const gen=expected(schedule.generators),rules=expected(schedule.rulesets)
  const plan=api.Daily.plan(day,{},null,false)
  assert.deepEqual([plan.generatorVersion,plan.rulesetVersion],[gen,rules])
  const game=api.Simulation.createGame(day)
  assert.deepEqual([game.generatorVersion,game.rulesetVersion],[gen,rules])
  validate(api,day,gen,rules)
  const pair=gen+'/'+rules
  if(pairs.has(pair))continue
  pairs.add(pair)
  for(let seed=20811;seed<20843;seed++)validate(api,seed,gen,rules)
 }
}
test('scheduled pairs support both sides of each generator and ruleset cutoff',()=>checkSchedule(manifest))
test('battlefield release switches both versions and preserves same-day saves and practice',()=>{
 const day=Date.UTC(2026,11,26)/86400000
 const {Daily}=engine()
 const fresh=Daily.plan(day,{},null,false)
 assert.deepEqual([fresh.generatorVersion,fresh.rulesetVersion],[2,3])
 const old={day,generatorVersion:1,rulesetVersion:2}
 for(const plan of [Daily.plan(day,{},old,true),Daily.plan(day,{[day]:old},null,false)]){
  assert.deepEqual([plan.generatorVersion,plan.rulesetVersion],[1,2])
 }
})

test('the v2 daily rotation preserves geography, encounters, queues and scenery',()=>{
 const {GameMap}=engine()
 const hash=createHash('sha256'),pairs=new Set()
 for(let day=20813;day<20877;day++){
  const g=GameMap.daily(day,2)
  pairs.add(g.family+'/'+g.encounter)
  if(g.encounter==='mixed')assert.equal(g.encounterName,null)
  else assert.equal(g.queues[0][0],g.encounter==='flood'?'wolf':'guard')
  if(g.biome==='woodland'){
   assert.equal(g.encounter,'mixed')
   assert.deepEqual(g.queues,GameMap.daily(day,1).queues)
  }
  for(const [x,y] of g.pads)assert.ok(g.route.slice(1).some(([u,v],i)=>{
   const [a,b]=g.route[i]
   return Math.hypot(Math.max(0,Math.min(a,u)-x,x-Math.max(a,u)),Math.max(0,Math.min(b,v)-y,y-Math.max(b,v)))<=82
  }))
  hash.update(JSON.stringify([g,g.random(),g.random()]))
 }
 assert.equal(pairs.size,10)
 assert.equal(hash.digest('hex'),'87f4fdcde666d469297f7036ef9b474f9c4c381c3f283b3d6dd2f3debec6c0cf')
})
test('a trial v2 cutoff selects the real rules without changing the deployed schedule',()=>{
 checkSchedule({generators:[manifest.generators[0]],rulesets:[manifest.rulesets[0],{version:2,from:20820}]})
})

test('the Highlands cutoff switches all three versions and preserves v4 saves and practice',()=>{
 const day=20818
 const {Daily,Releases}=engine()
 assert.equal(Releases.applicationForDay(day-1).version,'0.5.0')
 assert.equal(Releases.applicationForDay(day).version,'0.7.0')
 const game=Daily.start(day,{},null,false).game
 assert.deepEqual([game.biome,game.generatorVersion,game.rulesetVersion],['marshlands',5,5])
 const pinned={day,generatorVersion:4,rulesetVersion:4}
 for(const {game:g} of [Daily.start(day,{},pinned,true),Daily.start(day,{[day]:pinned},null,false)]){
  assert.deepEqual([g.generatorVersion,g.rulesetVersion],[4,4])
 }
})
