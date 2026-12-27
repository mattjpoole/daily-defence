const {test}=require('node:test')
const assert=require('node:assert/strict')
const {previewEngine,engine}=require('./engine.cjs')
const edges=['north','east','south','west']

test('generator v3 keeps seeded geography and the Marshlands encounter draw across a year',()=>{
 const {GameMap}=engine()
 const seen=new Set()
 for(let day=20814;day<21179;day++){
  const old=GameMap.daily(day,2),g=GameMap.daily(day,3)
  for(const key of ['biome','family','terrain','routes','entrances','pads','heroStart','name'])
   assert.deepEqual(g[key],old[key])
  assert.equal(g.random(),old.random())
  if(g.biome==='woodland'){
   const draw=GameMap.daily(day,2,{biome:'marshlands'}).encounter
   assert.equal(g.encounter,({mixed:'mixed',flood:'raiders',legion:'court'})[draw])
   seen.add(g.encounter)
   if(g.encounter!=='mixed'){
    const lead=g.encounter==='raiders'?'goblin':'wisp'
    assert.equal(g.queues.length,5)
    assert.ok(g.queues.every(q=>q[0]===lead))
    assert.equal(g.waves[4].ogre,2)
    assert.deepEqual(GameMap.daily(day,3,{encounter:g.encounter}).queues,g.queues)
    continue
   }
  }
  for(const key of ['encounter','encounterName','waves','queues'])assert.deepEqual(g[key],old[key])
 }
 assert.deepEqual(seen,new Set(['mixed','raiders','court']))
 for(const encounter of ['raiders','court']){
  assert.throws(()=>GameMap.daily(20816,2,{family:'classic',encounter}),/Unsupported/)
  assert.throws(()=>GameMap.daily(20816,3,{biome:'marshlands',encounter}),/Unsupported/)
 }
})

test('generator v2 loads its families on demand in the release build',()=>{
 const {GameMap,modules}=previewEngine()
 assert.deepEqual(modules,[])
 GameMap.daily(20812,2,{family:'causeway'})
 GameMap.daily(20813,2,{family:'choke'})
 assert.deepEqual(modules,['js/generators/v2/causeway.js','js/generators/v2/long-road.js','js/generators/v2/choke.js','js/generators/v2/encounters.js','js/generators/v2/marshlands.js','dev/control.js','js/generators/v2.js'])
 assert.equal(engine().GameMap.daily(20812,2).family,GameMap.daily(20812,2).family)
 for(const key of ['edge','biome','family','encounter'])assert.throws(()=>GameMap.daily(20812,2,{[key]:'unknown'}),/Unsupported/)
})

test('seeded Causeways have one continuous road, a crossing, eight dry sites and matching previews',()=>{
 const {GameMap}=previewEngine()
 const offsets=new Map(edges.map(e=>[e,new Set()]))
 for(let day=20812;day<21177;day++){
  const g=GameMap.daily(day,2,{family:'causeway'})
  const {entrances,routes,keep,pads,heroStart,terrain,waves,queues}=g
  assert.equal(entrances.length,1)
  assert.equal(routes.length,1)
  const [{edge,position,routeIndex}]=entrances
  const axis=edge==='north'||edge==='south'?1:0
  offsets.get(edge).add(position[1-axis])
  assert.equal(position[axis],{north:-10,east:410,south:270,west:-10}[edge])
  const route=routes[routeIndex]
  assert.deepEqual(route[0],position)
  assert.deepEqual(route.at(-1),keep)
  assert.ok(GameMap.dist(keep,position)>220)
  const onSegment=([x,y],[a,b],[u,v])=>Math.hypot(
   Math.max(0,Math.min(a,u)-x,x-Math.max(a,u)),
   Math.max(0,Math.min(b,v)-y,y-Math.max(b,v)))
  const [{from,to}]=terrain.crossings
  assert.ok(route.slice(1).some((p,i)=>!onSegment(from,route[i],p)&&!onSegment(to,route[i],p)))
  assert.equal(pads.length,8)
  assert.ok(pads[heroStart])
  for(const [i,p] of pads.entries()){
   assert.ok(terrain.islands.some(({p:q})=>GameMap.dist(p,q)===0))
   assert.ok(pads.slice(0,i).every(q=>GameMap.dist(p,q)>=43))
   const d=Math.min(...route.slice(1).map((q,j)=>onSegment(p,route[j],q)))
   assert.ok(d>=28&&d<=59)
  }
  assert.equal(waves.length,5)
  for(const [i,wave] of waves.entries()){
   assert.deepEqual([...queues[i]].sort(),Object.entries(wave).flatMap(([id,n])=>Array(n).fill(id)).sort())
  }
 }
 for(const values of offsets.values())assert.ok(values.size>30)
})

test('entrance overrides leave names, waves, queues and scenery randomness independent',()=>{
 const {GameMap}=previewEngine()
 for(const day of [-719162,0,20812,2932896]){
  const a=GameMap.daily(day,2,{family:'causeway'})
  const same=GameMap.daily(day,2,{biome:a.biome,family:a.family,edge:a.entrances[0].edge})
  assert.equal(JSON.stringify(a),JSON.stringify(same))
  const draw=a.random()
  for(const edge of edges){
   const b=GameMap.daily(day,2,{family:'causeway',edge})
   assert.equal(b.entrances[0].edge,edge)
   assert.deepEqual(b.queues,a.queues)
   assert.deepEqual(b.waves,a.waves)
   assert.equal(b.name,a.name)
   assert.equal(b.random(),draw)
  }
 }
})

test('control reproduces the four playtested Causeways and identifies overrides in diagnostics',()=>{
 const {Simulation,GameplayLog}=previewEngine()
 for(const [day,kills] of [[20812,99],[20815,92],[20817,97],[20818,98]]){
  const g=Simulation.createGame(day,2,2,{encounter:'control'})
  assert.equal(g.queues.flat().length,kills)
  assert.equal(g.waves[0].goblin,10)
  const state=GameplayLog.snapshot(g)
  assert.equal(state.encounter,'control')
  assert.equal(state.edge,g.entrances[0].edge)
 }
})

function assertWaveBudgets(g,enemies){
 const budgets=[[46,54,70],[75,87,114],[112,130,171],[163,181,241],[242,264,382]]
 const points={goblin:5,wolf:8,guard:12,wisp:10,ogre:48}
 for(const [i,q] of g.queues.entries()){
  const [min,max,cap]=budgets[i]
  const income=q.reduce((n,id)=>n+enemies[id][3],0)
  assert.ok(income>=min&&income<=max)
  assert.ok(q.reduce((n,id)=>n+points[id],0)<=cap)
  assert.equal(q.filter(id=>id==='ogre').length,i===4?2:0)
  assert.deepEqual([...q].sort(),Object.entries(g.waves[i]).flatMap(([id,n])=>Array(n).fill(id)).sort())
 }
}

test('late Raider waves reinforce goblins within the existing wave budgets',()=>{
 const {GameMap,GameConfig}=engine()
 const {enemies}=GameConfig.get(3)
 for(let day=20814;day<20934;day++){
  const g=GameMap.daily(day,3,{encounter:'raiders'})
  assertWaveBudgets(g,enemies)
  assert.ok(g.waves.slice(0,2).every(w=>!w.guard))
  for(const [i,w] of g.waves.slice(2).entries()){
   assert.ok(w.guard>=5)
   assert.ok(w.wolf>=[5,11,16][i])
   assert.equal(g.queues[i+2][0],'goblin')
  }
 }
})

test('encounter selection keeps geography stable and respects v2 income, threat and preview limits',()=>{
 const {GameMap,GameConfig}=previewEngine()
 const {enemies}=GameConfig.get(2)
 const selected=new Set(),variants={flood:new Set(),legion:new Set(),mixed:new Set()}
 for(let day=20812;day<20932;day++){
  const seeded=GameMap.daily(day,2,{biome:'marshlands'})
  selected.add(seeded.encounter)
  const draw=seeded.random()
  for(const [encounter,lead] of [['flood','wolf'],['legion','guard'],['mixed',null]]){
   const g=GameMap.daily(day,2,{biome:'marshlands',encounter})
   if(seeded.encounter===encounter)assert.deepEqual(g.queues,seeded.queues)
   for(const key of ['terrain','routes','entrances','pads','heroStart','name','modifiers'])assert.deepEqual(g[key],seeded[key])
   assert.equal(g.random(),draw)
   assert.equal(g.encounter,encounter)
   assert.equal(g.queues.length,5)
   assert.equal(g.waves.length,5)
   if(lead)assert.equal(g.queues[0][0],lead)
   else{
    assert.equal(g.encounterName,null)
    assert.ok(g.waves.every((wave,i)=>wave.wolf&&(i===0?wave.goblin:wave.wisp)))
   }
   variants[encounter].add(JSON.stringify(g.waves))
   assertWaveBudgets(g,enemies)
  }
 }
 assert.deepEqual([...selected].sort(),['flood','legion','mixed'])
 assert.ok(Object.values(variants).every(v=>v.size>100))
})

test('the Legion trial uses exactly the lab settings and keeps v2 unchanged',()=>{
 const {Simulation,GameConfig,modules}=previewEngine()
 const experiment=require('./lab/strategy-validation.json').variants.resistReach
 for(const day of [20863,20872,20873,20888]){
  const trial=Simulation.createGame(day,2,3,{family:'causeway',encounter:'legion'})
  const daily=Simulation.createGame(day,2,2,{family:'causeway',encounter:'legion'})
  assert.equal(trial.encounter,'legion')
  assert.deepEqual(trial.queues,daily.queues)
  assert.deepEqual(trial.pads,daily.pads)
  assert.deepEqual({...GameConfig.get(3).rules},{...GameConfig.get(2).rules,...experiment.rules})
  assert.equal(Simulation.stats(trial,'archer',3).reach,82)
  assert.equal(Simulation.stats(daily,'archer',3).reach,94)
  const wolf={id:'wolf',hp:100}
  Simulation.hit(trial,wolf,{type:1,power:10})
  assert.equal(wolf.hp,96)
 }
 assert.deepEqual(modules.filter(m=>m.startsWith('js/rulesets')),['js/rulesets/v2.js'])
})

test('Long Road gives every site one continuous attack interval across v2 and v3 ranges',()=>{
 const {GameMap}=previewEngine()
 for(const edge of edges)for(let day=20812;day<20862;day++){
  const g=GameMap.daily(day,2,{family:'longroad',edge})
  const ref=GameMap.daily(day,2,{edge,family:'causeway'})
  assert.deepEqual(g.entrances,ref.entrances)
  assert.deepEqual(g.queues,ref.queues)
  assert.equal(g.pads.length,8)
  assert.equal(g.family,'longroad')
  assert.equal(JSON.stringify(g),JSON.stringify(GameMap.daily(day,2,{edge,family:'longroad'})))
  for(const [x,y] of g.pads)for(const radius of [52,56,58,64,68,74,78,80,82,88,94]){
   let intervals=0,end=-Infinity,progress=0
   for(const [i,[a,b]] of g.route.slice(0,-1).entries()){
    const [c,d]=g.route[i+1],length=GameMap.dist([a,b],[c,d])
    const along=(x-a)*Math.sign(c-a)+(y-b)*Math.sign(d-b)
    const half=Math.sqrt(radius**2-(a===c?x-a:y-b)**2)
    const lo=progress+Math.max(0,along-half),hi=progress+Math.min(length,along+half)
    if(hi>=lo){
     if(lo>end+1e-8)intervals++
     end=hi
    }
    progress+=length
   }
   assert.equal(intervals,1)
  }
 }
})

test('Choke Point concentrates four sites on the approach from any edge',()=>{
 const {GameMap}=previewEngine()
 for(const edge of edges)for(let day=20812;day<20862;day++){
  const g=GameMap.daily(day,2,{family:'choke',edge})
  const ref=GameMap.daily(day,2,{edge,family:'causeway'})
  assert.equal(g.family,'choke')
  assert.deepEqual(g.entrances,ref.entrances)
  assert.deepEqual(g.queues,ref.queues)
  assert.equal(JSON.stringify(g),JSON.stringify(GameMap.daily(day,2,{family:'choke',edge})))
  const length=g.route.slice(1).reduce((s,p,i)=>s+GameMap.dist(p,g.route[i]),0)
  assert.ok(length>600&&length<900)
  for(const s of [86,110]){
   const p=GameMap.position(g.route,s)
   assert.ok(g.pads.slice(0,4).every(q=>GameMap.dist(p,q)<=52))
  }
  for(const pad of g.pads)assert.ok(GameMap.dist(pad,g.entrances[0].flag)>=36)
 }
})

test('Classic Woodland preserves v1 maps, scenery and waves without Marshlands encounters',()=>{
 const {GameMap}=previewEngine()
 for(let day=20812;day<20852;day++){
  const old=GameMap.daily(day,1),g=GameMap.daily(day,2,{family:'classic'})
  assert.equal(g.generatorVersion,2)
  assert.equal(g.biome,'woodland')
  for(const field of ['name','terrain','routes','pads','heroStart','keep'])assert.deepEqual(g[field],old[field])
  for(let i=0;i<20;i++)assert.equal(g.random(),old.random())
  assert.deepEqual(g.queues,old.queues)
  assert.deepEqual(g.waves,old.waves)
  assert.equal(g.encounterName,null)
 }
 for(const encounter of ['legion','flood','control'])
  assert.throws(()=>GameMap.daily(20812,2,{family:'classic',encounter}),/Unsupported encounter/)
 assert.throws(()=>GameMap.daily(20812,2,{family:'classic',edge:'east'}),/west/)
 assert.throws(()=>GameMap.daily(20812,2,{family:'longroad',biome:'woodland'}),/Unsupported/)
})

test('ruleset v2 can play through Causeway from each edge',()=>{
 const {Simulation,Actions}=previewEngine()
 for(const edge of edges){
  const g=Simulation.createGame(20812,2,2,{edge})
  assert.ok(Actions.selectSquad(g,'mage',['slam','meteor']).success)
  let steps=0
  while(g.stage==='build'){
   for(const i of g.pads.keys())if(i!==g.spot)Actions.buildTower(g,i,'archer')
   for(const i of g.pads.keys())Actions.upgradeTower(g,i)
   assert.ok(Actions.startWave(g).success)
   while(g.stage==='fight'){
    assert.ok(++steps<15000)
    Simulation.step(g,1/30)
   }
  }
  assert.ok(['won','lost'].includes(g.stage))
 }
})
