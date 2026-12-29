const test=require('node:test')
const assert=require('node:assert/strict')
const {practice,profiles,preferences,squad,attempt,layout}=require('./player.cjs')
const {Simulation:S}=require('../engine.cjs')
test('briefing gives immunity priority over preference, resistance alone leaves the hero unchanged',()=>{
 const swarm={lead:'bat',biome:'woodland'}
 assert.deepEqual(squad(swarm,'casual','melee'),['knight','slam','meteor'])
 assert.deepEqual(squad(swarm,'competent','melee'),['ranger','meteor','volley'])
 assert.deepEqual(squad(swarm,'competent','magic'),['mage','meteor','volley'])
 assert.equal(squad({...swarm,lead:'goblin'},'competent','magic')[0],'mage')
 for(const pref in preferences)for(const profile in profiles){
  const [hero,...spells]=squad(swarm,profile,pref)
  assert.equal(new Set(spells).size,2)
  if(['adaptive','expert'].includes(profile))assert.equal(hero,'ranger')
 }
})
test('seeded practice resets between days, stops at perfection and respects attempt limits',()=>{
 for(const p in profiles){
  const {attempts}=practice(20815,p)
  assert.ok(attempts.length<=profiles[p][0])
  assert.ok(attempts.slice(0,-1).every(a=>a.life<10))
  if(attempts.length<profiles[p][0])assert.equal(attempts.at(-1).life,10)
  assert.equal(new Set(attempts.map(a=>a.rngSeed)).size,attempts.length)
  for(const a of attempts){
   assert.equal(a.waves.length-1,a.actions.filter(x=>x[2]==='skill').length)
   assert.equal(a.actions.filter(x=>x[0]===0&&!x[1]&&x[2]==='build').length,2)
   if(p==='casual')assert.equal(a.moves.length+a.sales,0)
   const combat=a.actions.filter(x=>x[1]>0)
   for(let i=1;i<combat.length;i++)if(combat[i][0]===combat[i-1][0])
    assert.ok(combat[i][1]-combat[i-1][1]>=profiles[p][1]-.001)
  }
 }
 const a=practice(20817,'adaptive')
 practice(20818,'casual')
 assert.deepEqual(practice(20817,'adaptive'),a)
})
test('hidden future preview and queue cannot change earlier actions',()=>{
 function play(change){
  const g=S.createGame(20815,4,4)
  if(change){
   g.waves[4]={bat:1}
   g.queues[4]=['bat']
  }
  return attempt(g,layout(g),'expert','melee',0,[]).actions.filter(a=>a[0]<4)
 }
 assert.deepEqual(play(true),play(false))
})
test('independent controls for skills, reserve and movement',()=>{
 for(const skills of ['hero','spell','hybrid']){
  const a=practice(20815,'competent','balanced',{skills,movement:'static',reserve:true}).attempts[0]
  assert.equal(a.moves.length,0)
  assert.ok(a.actions.filter(x=>x[2]==='build').length-a.sales<=6)
  assert.equal((a.ranks[a.hero]||[]).reduce((n,r)=>n+r,0),{hero:4,spell:0,hybrid:2}[skills])
 }
})
test('replaying an action trace with the ordinary engine reproduces outcomes',()=>{
 const day=20815
 const {Actions:A}=require('../engine.cjs')
 const a=practice(day,'adaptive').attempts[0]
 const g=S.createGame(day,4,4)
 A.selectSquad(g,a.hero,a.picks)
 for(const w of a.waves){
  let t=0
  for(const [,when,kind,x,y,z] of a.actions.filter(action=>action[0]===w.index)){
   if(when&&g.stage==='build')A.startWave(g)
   S.step(g,when-t)
   t=when
   const result=kind==='move'?A.moveHero(g,y):kind==='build'?A.buildTower(g,y,x):
    kind==='upgrade'?A.upgradeTower(g,y):kind==='sell'?A.sellTower(g,x):
    kind==='skill'?A.upgradeSkill(g,x,y):A.castSpell(g,x,[y,z])
   assert.ok(result.success)
  }
  if(g.stage==='build')A.startWave(g)
  S.step(g,300)
  assert.deepEqual([g.life,g.gold],[w.life,w.gold])
 }
})
