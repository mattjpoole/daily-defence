const {test}=require('node:test')
const assert=require('node:assert/strict')
const {study,summarize}=require('./study.cjs')
const {experimental}=require('./engine.cjs')
const {traceGame}=require('./trace.cjs')
const {play,geometry}=require('../causeway-placement.cjs')
const {openings}=require('../encounter-openings.cjs')
const {previewEngine}=require('../engine.cjs')
const {run:reedwatch}=require('./reedwatch.cjs')
const {choose,compare:compareHeroes}=require('./heroes.cjs')
test('hero policies commit before combat without knowing the waves or results',()=>{
 const {Simulation:S}=previewEngine()
 for(const [encounter,counter] of [['legion','mage'],['flood','knight']]){
  const g=S.createGame(20817,2,3,{family:'choke',encounter})
  const geo=geometry(g)
  for(const key of ['waves','queues'])Object.defineProperty(g,key,{get(){throw Error('Hidden wave data')}})
  const result=choose(g,geo,'double')
  assert.equal(result.fixed,'mage')
  assert.equal(result.encounterAware,counter)
  assert.deepEqual(result,choose(g,geo,'double'))
  assert.equal(result.scores[result.strategy],Math.max(...Object.values(result.scores)))
  const spread=choose(g,geo,'reedwatch')
  assert.notEqual(spread.plans.knight.hero,spread.plans.ranger.hero)
  for(const {hero,sites} of Object.values(spread.plans))assert.equal(new Set([hero,...sites]).size,8)
  assert.deepEqual([g.gold,g.kills,g.time],[150,0,0])
 }
})
test('each opening plays all three heroes and preserves the matched Mage controls',()=>{
 const rows=compareHeroes(20817,'choke')
 assert.deepEqual(rows.map(r=>r.build),['original','double','arcane','reedwatch'])
 for(const row of rows){
  assert.deepEqual(Object.keys(row.lives).sort(),['knight','mage','ranger'])
  for(const n of Object.values(row.lives))assert.ok(Number.isInteger(n)&&n>=0&&n<=10)
 }
 assert.equal(rows[0].lives.mage,10)
 assert.equal(rows[3].lives.mage,5)
})
test('Reedwatch coverage assignment and road targeting reproduce the recorded perfect defence',()=>{
 const replay=reedwatch(20888,{aiming:'road'})
 assert.deepEqual(replay.sites,[7,4,5,0,3,1,2,6])
 assert.deepEqual([replay.life,replay.kills,replay.gold,replay.time],[10,78,60,280.42])
 assert.deepEqual(replay.waves.map(w=>w.kills),[7,17,33,53,78])
 assert.equal(replay.spells.length,10)
 assert.equal(replay.orders.length,15)
})
test('Reedwatch transfers the same purchase order to a different map without reusing site indices',()=>{
 const result=reedwatch(20873,{timing:'affordable',encounter:'legion'})
 assert.equal(new Set(result.sites).size,8)
 assert.notDeepEqual(result.sites,[7,4,5,0,3,1,2,6])
 assert.equal(result.life,10)
 assert.deepEqual(result.orders.filter(o=>o.level===1).map(o=>o.id),['archer','spire','fort','archer','fort','archer','spire'])
})

test('the distributed opening comparison keeps Reedwatch sites, upgrades and roster',()=>{
 const options={family:'longroad',aiming:'cluster'}
 const a=reedwatch(20824,options),b=reedwatch(20824,{...options,fortFirst:true})
 assert.deepEqual(a.sites,b.sites)
 const opening=r=>r.orders.slice(0,2).map(o=>o.id)
 assert.deepEqual(opening(a),['archer','spire'])
 assert.deepEqual(opening(b),['fort','archer'])
 const roster=r=>r.orders.map(o=>[o.site,o.id,o.level].join('/')).sort()
 assert.equal(a.orders.filter(o=>o.level===1).length,7)
 assert.deepEqual(roster(a),roster(b))
})
const small={positions:['entrance'],encounters:['flood'],openings:['GA'],variants:{}}

test('local overrides drive the combat and action factories without changing released v2',()=>{
 const runtime=experimental({rules:{startingGold:125,upgradeCosts:[20,60],soldiers:[1,2,2],resistance:.4},
  units:{fort:{cost:55},mage:{power:42},meteor:{reach:60,delay:29}},
  enemies:{wolf:{health:77,bounty:9,speed:25}}})
 const {Simulation:S,Actions:A}=runtime
 const g=S.createGame(20812,2,2,{encounter:'flood'})
 assert.equal(g.gold,125)
 assert.ok(A.buildTower(g,0,'fort').success)
 assert.equal(g.gold,70)
 assert.equal(S.stats(g,'fort').count,1)
 assert.ok(A.upgradeTower(g,0).success)
 assert.equal(g.gold,50)
 assert.equal(S.stats(g,'mage').power,42)
 assert.equal(S.stats(g,'meteor').reach,60)
 assert.equal(S.stats(g,'meteor').delay,29)
 const original=previewEngine().GameConfig.get(2)
 assert.equal(original.rules.startingGold,150)
 assert.equal(original.units.mage[3],26)
 assert.equal(original.enemies.wolf[1],62)
 assert.equal(runtime.GameConfig.get(2).enemies.wolf[1],77)
 assert.ok(Object.isFrozen(runtime.GameConfig.get(2).rules))
})

test('invalid lab settings fail before play',()=>{
 for(const change of [{rules:{startingGold:-1}},{rules:{spawnReduction:1}},{units:{mage:{cost:3}}},
  {units:{spire:{power:NaN}}},{rules:{soldiers:[2,1,1]}},{enemies:{guard:{resistance:2}}},
  {rules:{upgradeCosts:[1]}},{rules:{hasteReduction:.5}},{unknown:3}]){
  assert.throws(()=>experimental(change),/Invalid balance/)
 }
 assert.throws(()=>study({variants:{baseline:{}}}),/reserved/)
 assert.throws(()=>study({openings:['XX']}),/Invalid/)
})

test('instrumented baseline reproduces unmodified v2 and accounts for every wave',()=>{
 const {compare}=study({...small,encounters:['control','legion'],openings:['GA','SS']})
 for(const r of compare(20812)){
  const waves=[]
  const life=play(r.day,{hero:r.heroSite,sites:r.sites},true,openings[r.pair],r.encounter,waves)
  assert.equal(r.life,life)
  assert.deepEqual(r.waves.map(w=>w.life),waves)
  const api=previewEngine(),g=api.Simulation.createGame(r.day,2,2,{family:'causeway',encounter:r.encounter})
  const config=api.GameConfig.get(2)
  for(const [i,w] of r.waves.entries()){
   assert.equal(w.opening,i?r.waves[i-1].closing:150)
   assert.equal(w.spent,r.purchases.filter(p=>p.wave===i+1).reduce((n,p)=>n+p.cost,0))
   assert.equal(Object.values(w.sources).reduce((n,s)=>n+s.kills,0),w.kills)
   assert.ok(w.peak>0&&w.peak<=1)
   if(w.lost===0){
    const hp=g.queues[i].reduce((n,id)=>n+config.enemies[id][1],0)*api.Simulation.healthScale({...g,wave:i})
    const damage=Object.values(w.sources).reduce((n,s)=>n+s.damage,0)
    assert.ok(Math.abs(hp-damage)<1e-6)
    assert.equal(w.bounty,g.queues[i].reduce((n,id)=>n+config.enemies[id][3],0))
   }
  }
 }
})

test('cheap starts delay the second tower, unavailable openings are explicit and paired runs repeat',()=>{
 const {compare}=study({...small,variants:{low:{rules:{startingGold:100}},poor:{rules:{startingGold:50}}}})
 const rows=compare(20812)
 assert.deepEqual(compare(20812),rows)
 assert.equal(rows[0].second,0)
 assert.ok(rows[1].second>0)
 assert.ok(rows[2].unavailable)
 assert.equal(summarize(rows)[2].games,0)
 assert.ok(rows[0].waves.some(w=>Object.values(w.sources).some(s=>s.held>0)))
})

test('adaptation counts each seed and encounter once, even with tied perfect runs',()=>{
 const rows=[['GA',10,6,10],['SS',6,10,10]].flatMap(([pair,...scores])=>
  scores.map((life,day)=>({name:'baseline',day,encounter:'flood',pair,life,waves:[{peak:.4}],second:0})))
 const [r]=summarize(rows)
 assert.deepEqual([r.maps,r.fixed,r.possible,r.gain],[3,2,3,1])
 assert.deepEqual([r.openingGain,r.positionGain],[1,0])
})

test('switching sites can help independently of switching openings',()=>{
 const rows=[['entrance',10,7,5],['keep',9,10,8]].flatMap(([zone,...scores])=>
  scores.map((life,day)=>({name:'baseline',day,encounter:'legion',zone,pair:'GA',life,waves:[{peak:.3}],second:0})))
 const [r]=summarize(rows)
 assert.deepEqual([r.maps,r.possible,r.openingGain,r.positionGain],[3,2,0,1])
})

test('the seeded study uses exactly the natural encounter for each day',()=>{
 const spec={...small,encounters:['seeded']}
 const {compare}=study(spec)
 const g=previewEngine().GameMap.daily(20820,2)
 assert.deepEqual(compare(20820).map(r=>r.encounter),[g.encounter])
 assert.throws(()=>study({...spec,encounters:['flood','seeded']}),/seeded encounters alone/)
})

test('an arrow fired before an upgrade keeps its damage credit while cooldown crosses levels',()=>{
 const runtime=experimental(),trace=traceGame(runtime,100)
 const g=runtime.Simulation.createGame(20812,2,2)
 trace.begin(g)
 runtime.Actions.buildTower(g,0,'archer')
 trace.purchase(g,50)
 const arrow={source:'archer@0#1',delay:.48}
 runtime.observe.attack(g,arrow)
 g.time=.1
 runtime.Actions.upgradeTower(g,0)
 trace.purchase(g,50)
 runtime.observe.damage({hp:6},arrow,9)
 g.kills=1
 g.time=1
 g.stage='won'
 trace.end(g)
 const first=trace.waves[0].sources['archer@0#1'],second=trace.waves[0].sources['archer@0#2']
 assert.equal(first.active,.1)
 assert.equal(second.active,.38)
 assert.equal(first.damage,6)
 assert.equal(second.damage,0)
})

test('the runner applies altered spell, soldier, enemy and hero settings with and without casting',()=>{
 const variants={tuned:{rules:{holdSeconds:1,soldiers:[1,1,2]},units:{ranger:{power:14},volley:{delay:8}},
  enemies:{wolf:{health:95,bounty:8}}}}
 const {compare}=study({...small,heroes:['ranger'],spells:['volley','meteor'],casting:[true,false],variants})
 const runs=compare(20812)
 assert.equal(runs.length,4)
 for(const r of runs){
  assert.ok(r.waves.some(w=>w.sources['ranger@'+r.heroSite+'#1'].attacks))
  assert.equal(r.waves.some(w=>w.sources.volley),r.casting)
 }
 assert.notEqual(runs[0].waves[0].bounty,runs[1].waves[0].bounty)
})
