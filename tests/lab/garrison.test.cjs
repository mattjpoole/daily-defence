const test=require('node:test')
const assert=require('node:assert/strict')
const {experimental}=require('./engine.cjs')
const {policy}=require('./garrison.cjs')
test('handover priority depends on whether the second enemy is available',()=>{
 const ogre={id:'ogre',fought:[0]},bat={id:'bat'},guard={id:'guard'}
 const pick=(mode,other)=>policy(mode).pick({mobs:[ogre,other]},0,{},m=>m!==bat,()=>true)
 assert.equal(pick('current',bat),undefined)
 assert.equal(pick('alone',bat),undefined)
 assert.equal(pick('backup',bat),ogre)
 assert.equal(pick('backup',guard),guard)
 assert.equal(pick('alone',guard),guard)
 assert.equal(pick('front',guard),ogre)
})
test('an isolated wave five Ogre gets one duel per soldier, one at a time',()=>{
 const {Simulation:S,observe}=experimental()
 for(const k of ['damage','unit','attack','hold','progress'])observe[k]=()=>{}
 for(const mode of ['current','alone','backup','front'])for(const level of [1,2,3]){
  const g=S.createGame(20815,4,4)
  const p=observe.garrison=policy(mode)
  g.wave=4
  g.spot=-1
  g.pads=[[140,130]]
  g.buildings=[{id:'fort',level}]
  g.entrances[0].position=[0,100]
  g.routes=[[[0,100],[210,100]]]
  g.queues[4]=['ogre']
  S.launch(g)
  let ticks=0
  while(g.stage==='fight'&&ticks++<2400){
   S.step(g,1/60)
   const squad=g.buildings[0].squad||[]
   assert.ok(squad.filter(u=>u.target!=null).length<=1)
  }
  assert.ok(ticks<2400)
  assert.equal(p.stats.duels,mode==='current'?1:level===3?3:2)
  assert.equal(p.stats.ogres,p.stats.duels-1)
 }
})
