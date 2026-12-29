const test=require('node:test')
const assert=require('node:assert/strict')
const {tracker,measure}=require('./pressure.cjs')
const {Simulation:S}=require('../engine.cjs')
const {layout}=require('./player.cjs')
test('progress samples retain HP at the first crossing and cap exits at the castle',()=>{
 const t=tracker(100)
 t.start(0,.4)
 const m={key:1,p:[10,20],hp:100,max:100,progress:40}
 t.progress(m)
 assert.equal(t.waves[0].units[0].hp,undefined)
 t.progress({...m,progress:41,hp:64})
 t.progress({...m,progress:70,hp:32})
 t.progress({...m,progress:101,hp:12,p:null})
 assert.deepEqual(t.waves[0].units,[{max:100,hp:64,progress:1}])
 t.start(1,.75)
 t.progress({...m,progress:68})
 assert.deepEqual(t.waves[1].units,[{max:100,progress:.68}])
})
test('full input replays recover the real wave outcome and forks are independent',()=>{
 const day=20815
 const map=layout(S.createGame(day,4,4))
 const first=measure(day,'competent','balanced',map,true)
 assert.ok(first.some(r=>r.cast>0))
 assert.ok(first.some(r=>r.move>0))
 assert.equal(first.length,5)
 assert.deepEqual(measure(day,'competent','balanced',map),first)
 for(const r of first){
  assert.ok(r.crossMax<=r.spawnHP&&r.crossHP<=r.crossMax)
  assert.ok(r.furthest>=r.mean&&r.furthest<=1)
  if(!r.move)assert.equal(r.moveSaved,0)
 }
})
test('static Casual has no combat moves or implied lives from movement',()=>{
 const day=20817
 const rows=measure(day,'casual','magic',layout(S.createGame(day,4,4)),true)
 assert.ok(rows.every(r=>!r.move&&!r.moveSaved&&!r.moveBlocked))
})
