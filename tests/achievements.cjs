const {test}=require('node:test')
const assert=require('node:assert/strict')
const {Simulation:S,Actions:A,Achievements:M,Daily}=require('./engine.cjs')
const {policies}=require('./lab/achievement-pacing.cjs')
const clone=x=>JSON.parse(JSON.stringify(x))
const day=20813
function start(history={},profile=M.fresh(),practice=false,version=3,hero='mage'){
 const g=S.createGame(day,2,version)
 g.practice=practice
 const t=M.attach(g,history,profile)
 assert(A.selectSquad(g,hero,['meteor','slam']).success)
 assert(A.buildTower(g,g.spot===0?1:0,'archer').success)
 return {g,t,profile,history}
}
const find=(t,id)=>t.collection().find(x=>x.id===id)
function finish({g,t,history},life){
 g.life=life
 g.stage=life?'won':'lost'
 t.finish()
 Daily.record(history,g)
 t.refresh()
}
test('58 stable achievement IDs cover 224 unlocks and preserve prior thresholds',()=>{
 const actual=Object.fromEntries(Object.entries(M.definitions).map(([k,d])=>[k,clone(d[3])]))
 assert.deepEqual(actual,{...policies.combined,bat:[50,200,1000,2750,4500],
  golem:[5,20,75,175,300],berserker:[25,100,750,1750,3000],
  highlands:[1],awakening:[1],reivers:[1]})
 assert.equal(Object.keys(actual).length,58)
 assert.equal(Object.values(actual).flat().length,224)
 const catalogue=require('node:fs').readFileSync('ACHIEVEMENTS.md','utf8').split(/\r?\n/).filter(s=>s.startsWith('- '))
 assert.equal(catalogue.length,58)
 Object.values(M.definitions).forEach(([,name,,levels],i)=>{
  assert.equal(catalogue[i].split('**')[1],name)
  assert.deepEqual(catalogue[i].split(' · ')[1]?.replaceAll(',','').split(' / ').map(Number)??[1],clone(levels))
 })
})
test('Speed Run needs every timed wave sent early in one run, including across reloads',()=>{
 for(const version of [1,2,3])for(const practice of [false,true])for(const automatic of [0,1,2,3,4]){
  let {g,t,profile}=start({},M.fresh(),practice,version)
  assert(A.startWave(g).success)
  for(let wave=1;wave<g.queues.length;wave++){
   assert.equal(find(t,'speedRun').rank,0)
   g.stage='build'
   g.wave=wave
   g.remaining=1
   if(wave===automatic)S.tickBreak(g,1)
   else assert(A.startWave(g).success)
   assert.equal(g.stage,'fight')
   assert(!A.startWave(g).success)
   if(wave===2){
    g=clone(g)
    t=M.attach(g,{},profile)
   }
  }
  assert.equal(find(t,'speedRun').rank,automatic?0:1)
  assert.deepEqual(clone(t.run.events.filter(e=>e.id==='speedRun').map(e=>e.wave)),automatic?[]:[5])
 }
})
test('shared encounters are secret until daily launch and unlock once across biomes',()=>{
 for(const encounter of ['swarm','siege'])for(const first of ['woodland','marshlands']){
  const profile=M.fresh()
  const other=first==='woodland'?'marshlands':'woodland'
  for(const [i,biome] of [first,first,other].entries()){
   const g=S.createGame(21071+i,4,4,{biome,encounter})
   g.practice=i===0
   const t=M.attach(g,{},profile)
   assert.equal(find(t,encounter).hidden,i<2)
   assert(A.selectSquad(g,'mage',['meteor','slam']).success)
   assert(A.buildTower(g,g.spot===0?1:0,'archer').success)
   assert.equal(t.run.events.length,0)
   assert(A.startWave(g).success)
   assert.deepEqual(clone(t.run.events.map(e=>e.id)),i===0?[]:i===1?[biome,encounter]:[biome])
   const medal=find(t,encounter)
   assert.equal(medal.hidden,i===0)
   assert.equal(medal.rank,i===0?0:1)
   if(i)assert.equal(medal.desc,'Discover '+g.encounterName)
  }
 }
})
test('Woodland discovery medals unlock on daily launch only',()=>{
 for(const encounter of ['raiders','court','mixed'])for(const practice of [true,false]){
  const g=S.createGame(20816,3,3,{biome:'woodland',encounter})
  g.practice=practice
  const t=M.attach(g,{},M.fresh())
  assert(A.selectSquad(g,'mage',['meteor','slam']).success)
  assert(A.buildTower(g,g.spot===0?1:0,'archer').success)
  assert.equal(t.run.events.length,0)
  assert(A.startWave(g).success)
  assert.deepEqual(clone(t.run.events.map(e=>e.id)),practice?[]:encounter==='mixed'?['woodland']:['woodland',encounter])
 }
})
test('first wave discovers named content, checkpoint restores without repeating awards',()=>{
 const {g,t,profile}=start()
 assert.equal(t.run.events.length,0)
 assert(find(t,'flood').hidden)
 assert(find(t,'wolf').hidden)
 assert.equal(find(t,'single').name,'Secret challenge')
 assert.match(find(t,'single').desc,/one tower/)
 assert(A.startWave(g).success)
 assert.deepEqual(clone(t.run.events.map(e=>e.id)),['marshlands','flood'])
 S.step(g,1/30)
 assert(!find(t,g.queues[0][0]).hidden)
 const resumed=clone(g),p=clone(profile)
 const restored=M.attach(resumed,{},p)
 assert.equal(restored.run.events.length,2)
 assert.equal(find(restored,'archer').value,1)
 assert.equal(find(restored,'legion').name,'Undiscovered')
 assert(!find(restored,'flood').hidden)
})
test('historical records restore known counts and retain higher earned ranks after rebalancing',()=>{
 const history={}
 for(let i=1;i<=4;i++)history[day-i]={win:true,life:10,kills:250,stars:[true,true,true,true,true]}
 const p=M.fresh()
 p.ranks.kills=3
 const {t}=start(history,clone(p))
 assert.equal(find(t,'kills').value,1000)
 assert.equal(find(t,'kills').rank,3)
 assert.equal(find(t,'kills').goal,20000)
 assert.equal(find(t,'waves').value,20)
 assert.equal(find(t,'flawless').rank,1)
 assert.equal(find(t,'wolf').value,0)
 assert.equal(t.run.events.length,0)
})
test('earned tiers survive a threshold increase, checkpoint replay and stale storage writes',()=>{
 const localStorage={}
 const storage=require('node:vm').runInNewContext(require('node:fs').readFileSync('js/storage.js','utf8')+'\nGameStorage',{Daily,localStorage})
 const history={[day-1]:{life:7,win:true,kills:1000,stars:[]}}
 const {profile}=start(history)
 assert.equal(profile.ranks.kills,1)
 assert(storage.saveAwards(profile))
 const levels=M.definitions.kills[3],original=levels[0]
 try{
  levels[0]=1500
  const stale=M.fresh()
  assert(storage.saveAwards(stale))
  const restored=M.fresh()
  storage.mergeAwards(restored)
  const {t}=start(history,restored)
  assert.equal(find(t,'kills').rank,1)
  assert.equal(find(t,'kills').goal,5000)
  assert.equal(t.run.events.length,0)
 }finally{levels[0]=original}
})
test('a checkpoint before wave one retains purchases without double counting',()=>{
 const {g,profile}=start()
 const saved=clone(g)
 const tracker=M.attach(saved,{},profile)
 assert.equal(find(tracker,'towers').value,0)
 assert(A.startWave(saved).success)
 assert.equal(find(tracker,'towers').value,1)
})
test('each hero earns one medal on practice completion, including a loss',()=>{
 let profile=M.fresh()
 const history={}
 for(const hero of ['knight','ranger','mage']){
  const id=hero+'Practice'
  const run=start(history,profile,true,3,hero)
  S.launch(run.g)
  assert.equal(find(run.t,id).rank,0)
  finish(run,0)
  assert.deepEqual(clone(run.t.run.events.filter(e=>e.id.endsWith('Practice')).map(e=>e.id)),[id])
  assert.equal(find(run.t,hero).value,0)
  profile=clone(profile)
  const replay=start(history,profile,true,3,hero)
  assert.equal(find(replay.t,id).rank,1)
  S.launch(replay.g)
  finish(replay,10)
  assert.equal(find(replay.t,id).value,1)
  assert(!replay.t.run.events.some(e=>e.id===id))
 }
})
test('practice awards tactics and limits each improvement to once per day',()=>{
 const history={[day]:{win:false,life:0,stars:[],kills:1}},profile=M.fresh()
 for(let i=0;i<2;i++){
  const run=start(history,profile,true)
  S.launch(run.g)
  run.g.observe('kill','wolf',6)
  finish(run,10)
  run.t.finish()
  assert.equal(find(run.t,'practice').value,i+1)
  assert.equal(find(run.t,'comeback').value,1)
  assert.equal(find(run.t,'improve').value,1)
  assert.equal(find(run.t,'kills').value,1)
  assert.equal(find(run.t,'mage').value,0)
  assert.equal(find(run.t,'magePractice').rank,1)
  assert.equal(find(run.t,'towers').value,0)
  assert.equal(find(run.t,'single').rank,1)
  assert.equal(find(run.t,'noMagic').rank,1)
  assert.equal(find(run.t,'flood').rank,0)
  if(i)assert.equal(run.t.run.events.length,0)
 }
})
test('daily results count successful purchases, level three, earned gold and hero outcomes once',()=>{
 const run=start(),{g,t,history,profile}=run
 const site=g.buildings.findIndex(Boolean)
 g.gold=500
 assert(A.upgradeTower(g,site).success)
 assert(A.upgradeTower(g,site).success)
 assert(!A.upgradeTower(g,site).success)
 assert(A.sellTower(g,site).success)
 assert(A.buildTower(g,site,'fort').success)
 assert(A.startWave(g).success)
 g.points=4
 for(const i of [0,0,1,1])assert(A.upgradeSkill(g,'mage',i).success)
 S.hit(g,{id:'goblin',hp:1},{type:0,power:10})
 g.stars.push(true)
 g.observe('clear',25)
 finish(run,10)
 const restored=start(history,clone(profile),true).t
 for(const [id,value] of Object.entries({towers:2,archer3:1,kills:1,goblin:1,skills:1,gold:30,waves:1,mage:1,mageW:1,mageP:1,magePractice:0,single:0,played:1,perfect:1})){
  assert.equal(find(restored,id).value,value,id)
 }
 assert.equal(history[day].unlocks.length,t.run.events.length)
})
for(const v of [1,2,3])for(const spell of ['slam','meteor']){
 test('v'+v+' '+spell+' counts five kills on one impact, including a restored projectile',()=>{
  const {g,profile}=start({},M.fresh(),false,v)
  S.launch(g)
  g.mobs=Array.from({length:5},(_,key)=>({id:'goblin',key,hp:1,p:[10,10],progress:0}))
  assert(A.castSpell(g,spell,[10,10]).success)
  assert(!A.castSpell(g,spell,[10,10]).success)
  const saved=clone(g),t=M.attach(saved,{},profile)
  if(spell==='meteor'){
   assert.equal(find(t,'crowd').rank,0)
   if(v===1)S.advanceEffects(saved,1)
   else{
    saved.queues[0]=[]
    saved.mobs.forEach(m=>{m.p=saved.route[0]})
    saved.attacks[0].p=saved.route[0]
    saved.attacks[0].left=0
    S.step(saved,1/30)
   }
  }
  assert.equal(find(t,spell).value,1)
  assert.equal(find(t,'crowd').rank,1)
  assert.equal(find(t,'goblin').value,5)
 })
}

test('Highlands discoveries unlock once on daily launch, including after reload',()=>{
 const {Simulation,Achievements}=require('./engine.cjs').previewEngine()
 const profile=Achievements.fresh()
 for(const [i,encounter] of ['awakening','awakening','reivers','mixed','reivers'].entries()){
  const g=Simulation.createGame(20818+i,5,5,{biome:'highlands',encounter})
  g.practice=i===0
  const t=Achievements.attach(g,{},profile)
  assert.equal(find(t,'highlands').hidden,i<2)
  Simulation.launch(g)
  const ids=clone(t.run.events.map(e=>e.id))
  assert.deepEqual(ids,[[],['highlands','awakening'],['reivers'],[],[]][i])
  const restored=Achievements.attach(clone(g),{},clone(profile))
  assert.deepEqual(clone(restored.run.events.map(e=>e.id)),ids)
 }
})
test('new slaying medals reveal on sight, credit elites once and restore historical counts',()=>{
 const {Simulation,Achievements}=require('./engine.cjs').previewEngine()
 for(const [id,encounter] of [['bat','swarm'],['golem','awakening'],['berserker','reivers']]){
  const elite='elite_'+id,threshold=Achievements.definitions[id][3][0]
  const fresh=()=>Simulation.createGame(20818,5,5,{encounter})
  const g=fresh(),profile=Achievements.fresh(),history={}
  const t=Achievements.attach(g,history,profile)
  assert.ok(find(t,id).hidden)
  Simulation.launch(g)
  g.observe('seen',elite)
  assert.equal(find(t,id).hidden,false)
  assert.equal(find(t,id).value,0)
  for(let i=1;i<threshold;i++)g.observe('kill',id,1)
  const m={id:elite,hp:1,max:1}
  if(id==='berserker'){
   m.riderHp=84
   Simulation.hit(g,m,{power:1,type:1})
   assert.ok(m.dismounted)
   assert.equal(find(t,id).value,threshold-1)
  }
  Simulation.hit(g,m,{power:500,type:2})
  assert.equal(find(t,id).value,threshold)
  assert.equal(find(t,id).rank,1)
  assert.equal(t.run.events.filter(e=>e.id===id).length,1)
  const old={[g.day-1]:{life:0,win:false,kills:threshold,stars:[],achievementCounts:{[id]:threshold}}}
  const practice=fresh()
  practice.practice=true
  const restored=Achievements.attach(practice,old,Achievements.fresh())
  Simulation.launch(practice)
  practice.observe('kill',elite,1)
  assert.equal(find(restored,id).rank,1)
  assert.equal(find(restored,id).value,threshold)
  assert.equal(restored.run.events.length,0)
 }
})
