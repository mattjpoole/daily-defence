const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const {previewEngine,Releases}=require('./engine.cjs')
const {play}=require('./balance.cjs')
const {practice,layout}=require('./lab/player.cjs')

test('diagonal projection clamps at endpoints and equal distances take equal combat time',()=>{
 const {GameMap,Simulation:S}=previewEngine()
 const a=[0,0],b=[120,90]
 assert.deepEqual([...GameMap.project(a,b,[57,49])],[60,45])
 assert.deepEqual([...GameMap.project(b,a,[-12,-9])],a)
 assert.deepEqual([...GameMap.project(a,b,[240,180])],b)
 function travel(end){
  const g=S.createGame(20818,5,5,{family:'moor'})
  g.route=[a,end];g.routes=[g.route];g.entrances[0].position=a
  g.queues[0]=['goblin'];g.pads[g.spot]=[370,220]
  S.launch(g)
  for(let i=1;i<=400;i++){
   S.step(g,1/60)
   if(g.life<10)return i
  }
  assert.fail('No breach')
 }
 assert.equal(travel(b),travel([150,0]))
})

test('Highlands roads fit the gate, protect site clearance and offer distinct coverage',()=>{
 const {Simulation:S,GameMap:{dist,project}}=previewEngine()
 const castle=require('node:vm').runInNewContext(require('node:fs').readFileSync('js/castle-art.js','utf8')+';CastleArt.layout')
 let repeats=0
 for(const family of ['moor','glen','switchback'])for(let i=0;i<24;i++){
  const edge=['west','north','east','south'][i%4]
  const g=S.createGame(20818+i,5,5,{family,edge})
  assert.equal(g.terrain.kind,'highlands')
  assert.equal(g.entrances[0].edge,edge)
  assert.equal(g.routes.length,1)
  assert.deepEqual(structuredClone(castle(g).route),structuredClone(g.route))
  assert.equal(g.pads.length,8)
  const {length,coverage}=layout(g)
  assert.ok(length>=610&&length<=860)
  for(const [j,p] of g.pads.entries()){
   const nearest=Math.min(...g.route.slice(1).map((q,k)=>dist(p,project(g.route[k],q,p))))
   assert.ok(nearest>=30&&nearest<=50)
   assert.ok(g.pads.slice(0,j).every(q=>dist(p,q)>=44))
  }
  if(family==='moor'){
   const open=new Set(coverage.archer.flat())
   assert.ok(Array.from({length:190},(_,k)=>k+5).some(k=>!open.has(k)))
  }
  if(family==='switchback')repeats+=coverage.archer.filter(row=>row.some((v,k)=>k&&v>row[k-1]+1)).length
 }
 assert.ok(repeats>=48)
})

test('Switchback keeps one central ridge per seed across encounters and orientations',()=>{
 const {Simulation:S,GameMap:{dist}}=previewEngine()
 const retained=new Set()
 for(let day=20818;day<20842;day++){
  let first
  for(const [edge,encounter] of [['west','siege'],['south','awakening']]){
   const g=S.createGame(day,5,5,{family:'switchback',edge,encounter})
   const ridge=[[157,78],[176,174]].map(([x,y],i)=>
    dist(g.pads[2+i],[g.keep[0]<200?400-x:x,g.keep[1]<130?260-y:y]))
   assert.equal(ridge.filter(d=>d<45).length,1)
   assert.equal(ridge.filter(d=>d>=85).length,1)
   const index=ridge.findIndex(d=>d<45)
   first??=index
   assert.equal(index,first)
   retained.add(index)
  }
 }
 assert.equal(retained.size,2)
})

test('v4 maps, waves and mixed-strategy outcomes match the pre-Highlands baseline',()=>{
 const h=createHash('sha256')
 for(let d=20818;d<20830;d++){
  const {route,pads,terrain,queues,waves,intervals,population,stage,life,gold,kills,time,stars}=
   play(d,'mixed',{},null,{generatorVersion:4,rulesetVersion:4})
  h.update(JSON.stringify({route,pads,terrain,queues,waves,intervals,population,stage,life,gold,kills,time,stars}))
 }
 assert.equal(h.digest('hex'),'3d8030aabd983dccc974f4d271ea963be726815d23b31a416688a2819fddeb78')
})

test('v5 supersedes v4 and leaves earlier rules unchanged',()=>{
 const api=previewEngine()
 for(const kind of ['generators','rulesets']){
  assert.ok(Releases[kind].get(5))
  for(const r of [Releases,api.Releases])assert.equal(r[kind].versionForDay(99999),5)
 }
 for(const group of ['enemies','rules']){
  for(const [key,value] of Object.entries(api.GameConfig.get(4)[group])){
   assert.deepEqual(api.GameConfig.get(5)[group][key],value)
  }
 }
 assert.equal(api.GameConfig.get(4).enemies.golem,undefined)
})

test('v5 keeps waves independent of layout, scenery draws and story selection',()=>{
 const {Simulation:S,BattlefieldStories}=previewEngine()
 const script=g=>[g.encounter,g.population,g.waves,g.queues,g.intervals]
 for(const encounter of ['','mixed','siege','awakening','reivers']){
  for(let day=20818;day<20830;day++){
   const options={biome:'highlands',encounter}
   const original=S.createGame(day,5,5,options)
   const expected=structuredClone(script(original))
   for(const family of ['moor','glen','switchback']){
    const g=S.createGame(day,5,5,{...options,family,edge:'north'})
    assert.equal(g.family,family)
    assert.equal(g.biome,'highlands')
    assert.equal(g.entrances[0].edge,'north')
    if(encounter)assert.equal(g.encounter,encounter)
    for(let i=0;i<50;i++)g.random()
    const {story,line}=BattlefieldStories.describe(g)
    assert.ok(g.name.length>0&&g.name.length<=24)
    assert.ok(story.length>0&&story.length<=170)
    assert.doesNotMatch(story+line,/undefined|[{}]/)
    assert.equal(!!line,g.encounter!=='mixed')
    const replay=S.createGame(day,5,5,{...options,family,edge:'north'})
    assert.equal(g.name,replay.name)
    assert.deepEqual({...BattlefieldStories.describe(replay)},{story,line})
    assert.deepEqual(structuredClone(script(g)),expected)
   }
  }
 }
 for(const options of [{family:'moor',encounter:'swarm'},{biome:'woodland',encounter:'reivers'},
  {family:'glen',biome:'marshlands'},{biome:'highlands',edge:'invalid'}]){
  assert.throws(()=>S.createGame(20818,5,5,options),/Unsupported/)
 }
})

test('the practice simulator can run a pinned Highlands encounter',()=>{
 const battlefield={family:'switchback',encounter:'awakening'}
 const result=practice(20818,'adaptive','balanced',{battlefield})
 assert.equal(result.family,battlefield.family)
 assert.equal(result.encounter,battlefield.encounter)
 assert.equal(result.attempts[0].waves[0].preview.golem,1)
 assert.ok(result.attempts[0].waves.length>0)
})
