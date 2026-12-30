const {test}=require('node:test')
const assert=require('node:assert/strict')
const {previewEngine}=require('./engine.cjs')
const {Releases,Simulation:S,GameConfig}=previewEngine()
const {plan,battle,cost,weights}=Releases.generators.get(5).balance
const {budgets}=Releases.generators.get(4).balance
const {enemies}=GameConfig.get(5)
const species=id=>id.replace(/^elite_/,'')
const settings={
 awakening:{lead:'golem',escorts:['wisp','wolf','goblin'],pace:[1,1,1.1,1,.9],group:2,elite:[0,0,1,2,2]},
 reivers:{lead:'berserker',escorts:['wolf','guard','goblin'],pace:[1,1,.9,.75,.6],group:4,elite:[0,0,1,2,4]}
}

function check(g){
 const profile=settings[g.encounter]
 const seen=new Set()
 assert.equal(g.queues.length,5)
 assert.equal(new Set(g.population).size,g.population.length)
 assert.ok(g.population.length>=2&&g.population.length<=(profile?4:5))
 if(profile){
  assert.equal(g.population[0],profile.lead)
  assert.ok(g.population.slice(1).every(id=>profile.escorts.includes(id)))
 }else assert.ok(g.population.every(id=>Object.hasOwn(weights,id)))
 for(const [i,q] of g.queues.entries()){
  const [low,high,cap]=budgets[i]
  const sum=f=>q.reduce((n,id)=>n+f(id),0)
  const gold=sum(id=>enemies[id][3])
  assert.ok(gold>=low&&gold<=high&&sum(cost)<=cap)
  const counts={}
  for(const id of q){
   seen.add(species(id))
   counts[id]=(counts[id]||0)+1
  }
  assert.deepEqual(counts,{...g.waves[i]})
  const spacing=g.intervals[i]/(profile?.pace[i]??1)
  assert.ok(spacing>=.95-1e-10&&spacing<=1.05+1e-10)
  assert.ok(sum(id=>Number(species(id)==='ogre'))<=1)
  if(!profile)continue
  const {lead,elite,group}=profile
  const n=counts['elite_'+lead]||0
  assert.equal(n,elite[i])
  assert.ok(counts[lead]>0)
  if(lead==='golem'){
   assert.ok(counts.golem<=[1,2,3,3,5][i])
   assert.ok(n+counts.golem<=[1,2,4,5,7][i])
  }
  if(i<2)continue
  if(lead==='berserker')assert.ok(n*11+counts.berserker*7>=low*[.55,.65,.75][i-2])
  assert.equal(q[0],'elite_'+lead)
  assert.equal(species(q.at(-1)),lead)
  let run=0
  for(const id of q){
   if(id==='elite_'+lead)assert.equal(run,0)
   run=species(id)===lead?run+1:0
   assert.ok(run<=group)
  }
 }
 assert.deepEqual([...seen].sort(),[...g.population].sort())
}

test('Highlands waves respect budgets, timing, party order and all fourteen escort combinations',()=>{
 assert.deepEqual({...weights},{goblin:2,wolf:6,guard:6,wisp:2,ogre:1,berserker:4})
 for(const encounter of ['awakening','reivers','mixed','siege']){
  const combinations=new Set(),speciesSeen=new Set()
  for(let day=20818;day<20978;day++){
   const g=battle(plan(day,{biome:'highlands'}).stream,encounter)
   check(g)
   combinations.add(g.population.slice(1).sort().join('/'))
   for(const id of g.population)speciesSeen.add(id)
  }
  if(settings[encounter])assert.equal(combinations.size,7)
  else assert.deepEqual([...speciesSeen].sort(),Object.keys(weights).sort())
 }
})

test('v5 retains established maps and waves on matching biome overrides',()=>{
 for(const biome of ['woodland','marshlands'])for(let day=20818;day<20842;day++){
  const old=S.createGame(day,4,4,{biome}),next=S.createGame(day,5,5,{biome})
  for(const field of ['route','pads','family','encounter','population','queues','intervals'])
   assert.deepEqual(next[field],old[field])
 }
})

// Run directly for a multi-year audit including terrain generation and seeded biome selection.
if(require.main===module&&!process.env.NODE_TEST_CONTEXT){
 const counts={}
 for(let day=20818;day<20818+365*5;day++){
  const g=S.createGame(day,5,5)
  const row=counts[g.biome]??={days:0}
  row.days++
  row[g.encounter]=(row[g.encounter]||0)+1
  if(g.biome==='highlands')check(g)
 }
 console.table(counts)
}
