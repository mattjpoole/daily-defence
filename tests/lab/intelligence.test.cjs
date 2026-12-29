const test=require('node:test')
const assert=require('node:assert/strict')
const {Simulation:S}=require('../engine.cjs')
const {layout}=require('./player.cjs')
const {policy,play,fixed}=require('./intelligence.cjs')
test('the information available at squad lock respects each condition',()=>{
 const w={biome:'woodland',lead:'goblin'},m={biome:'marshlands',lead:'wolf'}
 for(const mode of [...fixed,'neutral'])assert.deepEqual(policy(w,mode),policy(m,mode))
 const bio=policy(m,'biome')
 assert.deepEqual(bio,policy({...m,lead:'guard'},'biome'))
 assert.notDeepEqual(bio,policy(w,'biome'))
 const a=policy(m,'encounter').intelligence
 assert.equal(a.squad[0],'knight')
 assert.equal(a.prior.wolf,36)
 const b=policy(m,'preview').intelligence
 assert.deepEqual(a.squad,b.squad)
 assert.equal(b.prior,undefined)
 assert.equal(b.feedback,false)
})
test('fixed and forecast plans do not read previews',()=>{
 for(const mode of ['balanced','neutral','biome','encounter']){
  const g=S.createGame(20815,4,4)
  const map=layout(g)
  Object.defineProperty(g,'waves',{get(){throw Error('Preview read')}})
  assert.ok(play(g,map,mode).life>=0)
 }
})
test('a mixed encounter adds no signature intelligence',()=>{
 const day=20816,g=S.createGame(day,4,4),map=layout(g)
 assert.equal(g.encounter,'mixed')
 assert.deepEqual({...play(g,map,'biome'),mode:'encounter'},play(S.createGame(day,4,4),map,'encounter'))
})
test('Siege brings a sustained magic counter and plans spending from the biome until preview',()=>{
 for(const biome of ['woodland','marshlands']){
  const g={biome,lead:'ogre'}
  const plan=policy(g,'encounter').intelligence
  assert.deepEqual(plan.prior,policy(g,'biome').intelligence.prior)
  assert.deepEqual(plan.squad,biome==='woodland'?['mage','volley','slam']:['mage','meteor','volley'])
  assert.deepEqual(policy(g,'preview').intelligence.squad,plan.squad)
  assert.equal(policy(g,'preview').intelligence.prior,undefined)
  const old=policy(g,'encounter',true).intelligence
  assert.ok(old.prior.ogre>plan.prior.ogre)
  assert.deepEqual(old.squad,['mage','meteor','slam'])
 }
})
test('Siege changes only the higher profiles and retains evidence from retries',()=>{
 const {squad,attempt}=require('./player.cjs')
 const g=S.createGame(20844,4,4)
 for(const profile of ['casual','competent'])
  assert.deepEqual(squad(g,profile,'melee'),squad(g,profile,'melee',[],undefined,true))
 for(const profile of ['adaptive','expert']){
  assert.deepEqual(squad(g,profile,'balanced'),['mage','meteor','volley'])
  const observed=[{preview:{wolf:10},leaks:['wolf']}]
  assert.ok(squad(g,profile,'balanced',observed).includes('slam'))
 }
 const a=attempt(g,layout(g),'adaptive','balanced',0,[])
 assert.equal(a.waves[0].weights.ogre,undefined)
 assert.ok(a.waves[1].weights.ogre>0)
})
