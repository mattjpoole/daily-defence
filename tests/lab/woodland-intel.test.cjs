const test=require('node:test')
const assert=require('node:assert/strict')
const {Simulation:S}=require('../engine.cjs')
const {attempt,layout,preferences}=require('./player.cjs')
const {prefs,plan}=require('./woodland-intel.cjs')
test('blind preparation does not depend on the encounter, biome or wave preview',()=>{
 for(const pref of prefs)for(const mode of ['fixed','neutral','briefing']){
  const g=S.createGame(20815,4,4,{biome:'woodland',encounter:'swarm'})
  const map=layout(g)
  const control=plan(g,pref,mode)
  if(mode!=='briefing')assert.deepEqual(control,plan({lead:'guard',biome:'marshlands'},pref,mode))
  Object.defineProperty(g,'waves',{get(){throw Error('Read hidden preview')}})
  const a=attempt(g,map,'competent',pref,0,[],{skills:'hero',intelligence:{squad:control.team,prior:control.prior,fixed:control.fixed}})
  if(mode==='fixed'){
   const order=a.actions.filter(x=>x[2]==='build').map(x=>x[3][0].toUpperCase()).join('')
   assert.ok(preferences[pref][3].startsWith(order))
  }
 }
})
test('the preview alone never changes the squad at selection',()=>{
 for(const pref of prefs)for(const lead of ['bat','goblin','wisp','ogre',undefined]){
  const g={biome:'woodland',lead}
  assert.deepEqual(plan(g,pref,'preview').team,plan(g,pref,'neutral').team)
  assert.deepEqual(plan(g,pref,'competent').team,plan(g,pref,'briefing').team)
  assert.equal(plan(g,pref,'preview').prior,undefined)
  assert.equal(plan(g,pref,'competent').prior,undefined)
 }
})
