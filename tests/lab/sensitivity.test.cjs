const test=require('node:test')
const assert=require('node:assert/strict')
const {attempt,layout}=require('./player.cjs')
const {Simulation:S}=require('../engine.cjs')
const day=20815
function play(profile,options={}){
 const g=S.createGame(day,4,4)
 return attempt(g,layout(g),profile,'balanced',0,[],options)
}
const buys=a=>a.actions.filter(x=>['upgrade','build'].includes(x[2]))
test('Casual break limit and mid-wave affordability are independent',()=>{
 const original=play('casual',{onePerBreak:true})
 const breaks=play('casual')
 const funds=play('casual',{onePerBreak:true,onFunds:true})
 assert.deepEqual(breaks,play('casual',{onePerBreak:false,onFunds:false}))
 for(const a of [original,breaks,funds]){
  assert.deepEqual(buys(a).slice(0,2),buys(original).slice(0,2))
  assert.deepEqual(a.picks,original.picks)
 }
 for(const a of [original,funds]){
  for(const w of a.waves.slice(1))assert.ok(buys(a).filter(([i,t])=>i===w.index&&!t).length<=1)
 }
 assert.ok(breaks.waves.slice(1).some(w=>buys(breaks).filter(([i,t])=>i===w.index&&!t).length>1))
 assert.ok(buys(funds).some(([i,t])=>t>0&&i===0))
 assert.ok(original.waves.some(w=>w.canBuy))
})
test('Competent controls suppress only the requested action type',()=>{
 const none=play('competent',{casting:'off'})
 assert.equal(none.casts,0)
 assert.ok(none.actions.some(a=>a[2]==='skill'))
 const untrained=play('competent',{skills:'off'})
 assert.ok(untrained.casts>0)
 assert.deepEqual({...untrained.ranks},{})
 const prep=play('competent',{prepOnly:true})
 assert.ok(buys(prep).every(a=>!a[1]))
 assert.ok(prep.casts>0)
 const withheld=play('competent',{withhold:'volley'})
 assert.ok(withheld.picks.includes('volley'))
 assert.ok(withheld.casts>0)
 assert.ok(withheld.actions.every(a=>a[2]!=='cast'||a[3]!=='volley'))
})
