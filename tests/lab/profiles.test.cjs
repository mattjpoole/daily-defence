const {test}=require('node:test')
const assert=require('node:assert/strict')
const {compare,play,squad,affinity,trials,measure,adaptation}=require('./profiles.cjs')

test('profile targets use inclusive boundaries and count perfect runs as wins',()=>{
 const results=(wins,perfect)=>Array.from({length:100},(_,i)=>({results:{casual:{life:i<perfect?10:i<wins?1:0}}}))
 assert.deepEqual(measure(results(60,10),'casual'),{wins:60,perfect:10,winBand:'within',perfectBand:'within'})
 assert.deepEqual(measure(results(76,4),'casual'),{wins:76,perfect:4,winBand:'above',perfectBand:'below'})
})
test('adaptive squad uses the encounter and purchase scores respect actual damage',()=>{
 assert.equal(squad('adaptive','mixed')[0],'mage')
 assert.equal(squad('adaptive','swarm')[0],'ranger')
 assert.equal(squad('adaptive','flood')[0],'knight')
 assert.equal(affinity('fort',{bat:5,elite_bat:1}),0)
 assert.equal(affinity('spire',{elite_wisp:1}),.2)
 assert.equal(affinity('archer',{bat:2}),1.6)
})
test('practice picks a completed attempt and single-attempt policies are repeatable',()=>{
 const {results}=compare(20815)
 assert.equal(results.expert.life,Math.max(...trials.map(k=>results[k].life)))
 assert.equal(results.expert.lives,results[results.expert.plan].lives)
 assert.deepEqual(play(20815,'adaptive'),results.adaptive)
 assert.ok(results.casual.orders[2].some(action=>action.startsWith('upgrade')))
 assert.ok(results.casual.casts<=5)
 assert.ok(results.adaptive.moves.every((m,i,a)=>!i||m.time-a[i-1].time>=4))
})
test('adaptation separates exclusive perfect days, ties and losses',()=>{
 const rows=[['adaptive'],['competent'],trials,[]].map((success,day)=>{
  const results=Object.fromEntries(trials.map(k=>[k,{life:success.includes(k)?10:0}]))
  results.expert={life:success.length?10:0}
  return {day,results}
 })
 const a=adaptation(rows)
 assert.deepEqual(a.versusCompetent,{gained:1,lost:1})
 assert.deepEqual(a.only.adaptive,[0])
 assert.equal(a.allPerfect,1)
 assert.deepEqual(a.allLost,[3])
})

test('Night Swarm recovery keeps the original squad and waits for the first leak',()=>{
 const fixed=play(20818,'melee')
 assert.deepEqual(fixed.lives,[10,10,9,6,0])
 assert.deepEqual(fixed.orders[0],['fort 6','archer 3'])
 assert.equal(fixed.hero,'knight')
 assert.deepEqual([...fixed.spells],['slam','meteor'])
 const response=play(20818,'melee',{shopping:'afterLeak',live:true})
 assert.deepEqual(response.orders.slice(0,3),fixed.orders.slice(0,3))
 assert.deepEqual(response.spells,fixed.spells)
 assert.equal(response.hero,fixed.hero)
 assert.ok(response.liveOrders.length>0)
 for(const [i,p] of response.liveOrders.entries()){
  assert.ok(p.wave>=3&&p.life<10)
  if(i)assert.ok(p.time-response.liveOrders[i-1].time>=1.5-1e-8)
 }
 const early=play(20818,'melee',{shopping:'afterOpening'})
 assert.deepEqual(early.orders[0],fixed.orders[0])
 assert.equal(early.liveOrders.length,0)
 assert.equal(early.moves.length,0)
})
