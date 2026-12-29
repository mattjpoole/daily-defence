const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const {Simulation,GameMap,GameConfig,loadArt}=require('./tests/engine.cjs')
const {play}=require('./tests/balance.cjs')
const {options,factors}=require('./tests/mixed.cjs')
require('./tests/actions.cjs')
require('./tests/achievements.cjs')
require('./tests/daily.cjs')
require('./tests/generator.cjs')
require('./tests/marshlands.cjs')
require('./tests/stories.cjs')
require('./tests/lab/checks.cjs')
require('./tests/lab/profiles.test.cjs')
require('./tests/rulesets.cjs')
require('./tests/releases.cjs')
require('./tests/compatibility.cjs')
require('./tests/combat.cjs')
require('./tests/aerial.cjs')
require('./tests/progression.cjs')
require('./tests/version.cjs')
require('./tests/controller.cjs')
require('./tests/diagnostics.cjs')
const {createGame,launch,step,cast,stats,hit,tickBreak,advanceEffects,shoot}=Simulation
const {dist}=GameMap
const {rules:{breakSeconds}}=GameConfig.get(1)

test('a year of repeatable maps with separate sites clear of the road', () => {
  for (let day = 20811; day < 21176; day++) {
    const {pads, route, queues} = createGame(day)
    assert.deepEqual(route, createGame(day).route)
    assert.deepEqual(queues, createGame(day).queues)
    assert.notDeepEqual(route, createGame(day + 1).route)
    for (const [i, p] of pads.entries()) {
      const [x,y] = p
      for (const other of pads.slice(i+1)) assert.ok(dist(p,other) >= 30)
      for (let k=1; k<route.length; k++) {
        const [a,b] = route[k-1], [u,v] = route[k]
        const dx = Math.max(0, Math.min(a,u)-x, x-Math.max(a,u))
        const dy = Math.max(0, Math.min(b,v)-y, y-Math.max(b,v))
        assert.ok(Math.hypot(dx,dy) >= 26, 'road conflicts with site '+i+' on '+day)
      }
    }
  }
})

test('resistances, kill rewards, spell cooldowns and skill ranks', () => {
  const g = createGame(20811)
  const m = {id:'goblin', hp:100, p:[20,20]}
  hit(g,m,{type:1,power:10})
  assert.equal(m.hp,84)
  hit(g,m,{type:2,power:10})
  assert.equal(m.hp,78)
  launch(g)
  g.mobs.push(m)
  cast(g,'volley',m.p)
  cast(g,'volley',m.p)
  assert.equal(g.fx.length,1)
  assert.equal(g.kills,0)
  advanceEffects(g,.51)
  assert.equal(g.kills,1)
  assert.equal(g.gold,155)
  const base = stats(g,'volley')
  g.ranks.volley = [1,1]
  assert.ok(stats(g,'volley').power > base.power)
  assert.ok(stats(g,'volley').delay < base.delay)
})

for(const name of ['basic','archers','mixed']){
  test(name+' strategy completes a valid run',()=>{
    const g=play(20811,name)
    assert.equal(g.life>0,g.stage==='won')
    assert.equal(g.stars.length,g.stage==='won'?5:g.wave)
    assert.ok(g.gold>=0)
    if(name==='basic')assert.ok(g.buildings.every(t=>t.level===1))
    if(name==='archers')assert.ok(g.buildings.every(t=>t.id==='archer'))
    if(name==='mixed')assert.ok(g.buildings.some(t=>t.id==='fort'))
  })
}

test('mixed experiment reproduces the original player and observes progress without changing play',()=>{
  const metrics={}
  const day=Date.UTC(2026,11,25)/86400000
  const run=play(day,'mixed',options((1<<factors.length)-1),metrics)
  assert.equal(JSON.stringify(run),JSON.stringify(play(day,'mixed')))
  assert.ok(metrics.peak>0&&metrics.peak<100)
})

test('the mixed comparison grid covers every combination exactly once',()=>{
  const variants=Array.from({length:128},(_,mask)=>JSON.stringify(options(mask)))
  assert.equal(new Set(variants).size,128)
  assert.deepEqual(options(0),{hero:'knight',fort:false,train:false,upgrades:false,cast:'fixed',skip:['slam','meteor']})
})

test('v2 towers match the 60 Hz outcome on a day when v1 flipped victory',()=>{
 const day=Date.UTC(2026,11,25)/86400000
 const run=(rulesetVersion,hz)=>play(day,'towers',{},null,{generatorVersion:1,rulesetVersion,hz})
 const {rulesetVersion:original,...baseline}=run(1,60)
 assert.equal(original,1)
 assert.equal(baseline.stage,'lost')
 assert.equal(run(1,30).life,2)
 for(const hz of [30,60,120]){
  const {rulesetVersion,tickFraction,attacks,recovery,...game}=run(2,hz)
  assert.equal(rulesetVersion,2)
  assert.equal(tickFraction,0)
  assert.ok(Array.isArray(attacks)&&recovery>=0)
  assert.deepEqual(JSON.parse(JSON.stringify(game)),JSON.parse(JSON.stringify(baseline)))
 }
})

test('short runs, with a measurable benefit from active spell use', t => {
  const outcomes=require('node:crypto').createHash('sha256')
  let passiveLives
  for(const active of [false,true]){
    const runs = Array.from({length:20},(_,i)=>play(20800+i,active?'spells':'towers',{},null,{generatorVersion:1,rulesetVersion:1}))
    for(const g of runs)outcomes.update(JSON.stringify([g.stage,g.life,g.gold,g.kills,g.points,g.stars]))
    const wins = runs.filter(g=>g.stage==='won')
    const perfect = runs.filter(g=>g.life===10)
    t.diagnostic(JSON.stringify({active,wins:wins.length,perfect:perfect.length,averageLives:runs.reduce((n,g)=>n+g.life,0)/20}))
    for(const g of wins){
      assert.equal(g.points,4)
      assert.equal(g.stars.length,5)
    }
    const lives = runs.reduce((n,g)=>n+g.life,0)
    if(active){
      assert.ok(wins.length>=15)
      assert.ok(lives>passiveLives)
    }else passiveLives = lives
  }
  // Baseline from ea5c7ff. Review the affected days before accepting a balance change.
  assert.equal(outcomes.digest('hex'),'7fdcd1029576e3c21ee9f045e6ace176e6a6b1a0679db23d7edc603be1dfe478')
})

test('arrows only inflict damage on impact, including after reload', () => {
  let g=createGame(20811)
  g.buildings[0]={id:'archer',level:1}
  launch(g)
  for(let i=0;i<300&&!g.fx.length;i++)step(g,1/60)
  const arrow=g.fx.find(f=>f.kind==='arrow')
  assert.ok(arrow)
  assert.equal(g.mobs[0].hp,g.mobs[0].max)
  g=JSON.parse(JSON.stringify(g))
  for(let i=0;i<30&&!g.fx.some(f=>f.kind==='impact');i++)step(g,1/60)
  const m=g.mobs[0]
  assert.equal(m.hp,m.max-9*1.6)
  assert.equal(m.pending,0)
})

test('Garrison soldiers engage different enemies, release them, and return home', () => {
  let g=createGame(20811)
  g.buildings[0]={id:'fort',level:1}
  g.queues[0]=['guard','guard','guard','guard']
  launch(g)
  step(g,1/60)
  assert.equal(g.buildings[0].squad.length,2)
  g.buildings[0].level=3
  let peak=0,first,stopped
  for(let i=0;i<900;i++){
    step(g,1/60)
    const squad=g.buildings[0].squad
    assert.equal(squad.length,3)
    const assigned=squad.map(u=>u.target).filter(k=>k!=null)
    assert.equal(assigned.length,new Set(assigned).size)
    const fighting=squad.filter(u=>u.hold)
    peak=Math.max(peak,fighting.length)
    if(!first&&fighting.length){
      first=g.mobs.find(m=>m.key===fighting[0].target).key
      stopped=g.mobs.find(m=>m.key===first).progress
      g=JSON.parse(JSON.stringify(g))
    }
    if(fighting.some(u=>u.target===first))assert.equal(g.mobs.find(m=>m.key===first).progress,stopped)
  }
  assert.ok(peak>=2)
  assert.ok(g.mobs.find(m=>m.key===first).progress>stopped)
  for(const u of g.buildings[0].squad)assert.ok(dist(u.p,g.pads[0])<1)
})

test('only the breaks before waves 2–5 count down, including after saving', () => {
  let g=createGame(20811)
  tickBreak(g,90)
  assert.equal(g.stage,'build')
  launch(g)
  for(let wave=0;wave<5;wave++){
    g.mobs=[]
    g.next=g.queues[wave].length
    step(g,1/60)
    if(wave===4)break
    assert.equal(g.remaining,breakSeconds)
    tickBreak(g,4)
    g=JSON.parse(JSON.stringify(g))
    assert.equal(g.remaining,breakSeconds-4)
    if(wave%2===0){
      tickBreak(g,breakSeconds-4.1)
      assert.equal(g.stage,'build')
      tickBreak(g,.2)
    }else launch(g)
    assert.equal(g.stage,'fight')
    assert.equal(g.remaining,undefined)
    step(g,1/60)
    tickBreak(g,30)
    assert.equal(g.next,1)
  }
  tickBreak(g,30)
  assert.equal(g.stage,'won')
  assert.equal(g.remaining,undefined)
})

test('Meteor and Volley hit once at impact and check the area after flight', () => {
  for(const id of ['meteor','volley']){
    let g=createGame(20811)
    launch(g)
    const p=[100,100]
    const enemy=()=>({id:'guard',hp:500,p})
    g.mobs=[enemy(),enemy()]
    cast(g,id,p)
    advanceEffects(g,g.fx[0].flight-.01)
    assert.equal(g.mobs[0].hp,500)
    g.mobs[1].p=[200,200]
    g=JSON.parse(JSON.stringify(g))
    advanceEffects(g,.02)
    const after=g.mobs[0].hp
    assert.ok(after<500)
    assert.equal(g.mobs[1].hp,500)
    advanceEffects(g,.8)
    assert.equal(g.mobs[0].hp,after)
    assert.equal(g.fx.length,0)
  }
})

test('a fully hasted Knight lands one hit per swing, including after reloading', () => {
  let g=createGame(20811)
  g.ranks.knight=[0,2]
  launch(g)
  const [x,y]=g.pads[g.spot]
  const s=stats(g,'knight')
  g.mobs=[{id:'goblin',key:1,hp:100,p:[x-40,y]}]
  shoot(g,'knight',[x,y],g.mobs[0],s,1)
  assert.equal(g.heroFace,-1)
  assert.ok(g.fx[0].duration<=s.delay)
  advanceEffects(g,.12)
  assert.equal(g.mobs[0].hp,100)
  g=JSON.parse(JSON.stringify(g))
  advanceEffects(g,.03)
  assert.equal(g.mobs[0].hp,100-s.power)
  assert.equal(g.mobs[0].pending,0)
  advanceEffects(g,s.delay-.15)
  assert.equal(g.mobs[0].hp,100-s.power)
  assert.equal(g.fx.length,0)
})

test('Quake hits immediately, leaves impact locations and finishes before the wave clears', () => {
  let g=createGame(20811)
  launch(g)
  g.next=g.queues[0].length
  g.mobs=[{id:'goblin',hp:49,p:[100,100]},{id:'goblin',hp:49,p:[146,100]}]
  cast(g,'slam',[100,100])
  assert.equal(g.kills,1)
  assert.equal(g.mobs[1].hp,49)
  assert.equal(g.cool.slam,19)
  g.mobs.pop()
  g=JSON.parse(JSON.stringify(g))
  assert.deepEqual(g.fx[0].targets,[[100,100]])
  for(let i=0;i<30;i++)step(g,1/60)
  assert.equal(g.stage,'fight')
  for(let i=0;i<45;i++)step(g,1/60)
  assert.equal(g.stage,'build')
  assert.equal(g.fx.length,0)
})

test('enemies cross behind and then in front of towers and trees', () => {
  const paintScene=loadArt().paintScene
  const order=[]
  const item=(name,depth)=>({depth,paint:()=>order.push(name)})
  const trees=[item('pine',30),item('fir',50)]
  const tower=item('tower',20)
  const enemy=item('ogre',10)
  for(const [depth,expected] of [
    [10,'ogre tower pine fir'],
    [25,'tower ogre pine fir'],
    [35,'tower pine ogre fir'],
    [60,'tower pine fir ogre'],
    [10,'ogre tower pine fir']
  ]){
    order.length=0
    enemy.depth=depth
    paintScene(trees,[tower,enemy])
    assert.equal(order.join(' '),expected)
  }
})

test('365 daily layouts, names, enemy queues and terrain seeds match the original game',()=>{
  const hash=require('node:crypto').createHash('sha256')
  for(let day=20811;day<21176;day++){
    const {name,route,pads,waves,queues,random}=createGame(day,1)
    hash.update(JSON.stringify([name,route,pads,waves,queues,random()]))
  }
  assert.equal(hash.digest('hex'),'bfc79b6e60235a5c2abf0f727325f4b0cc6d81c7d2250cb6fb283db8ca708b38')
})

test('a saved wave from ea5c7ff still clears with the same rewards',()=>{
  const g=JSON.parse(readFileSync('tests/saved-wave.json','utf8'))
  for(let i=0;i<6000&&g.stage==='fight';i++)step(g,1/60)
  assert.deepEqual([g.stage,g.gold,g.life,g.kills,g.stars,g.remaining],['build',175,10,10,[true],15])
})

test('every game script is present and explicitly included in the Worker assets',()=>{
  const html=require('./scripts/version.cjs').productionHtml(readFileSync('index.html','utf8'))
  const paths=readFileSync('.assetsignore','utf8').split(/\r?\n/)
  const scripts=Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>m[1])
  assert.ok(scripts.includes('ui.js'))
  const {manifest,Releases}=require('./tests/engine.cjs')
  const lazy=new Set()
  for(const kind of ['generators','rulesets'])for(const {version,dependencies=[],browserDependencies=[]} of manifest[kind]){
    for(const path of [Releases[kind].file(version),...dependencies,...browserDependencies]){
      assert.ok(!scripts.includes(path),'Versioned scripts must load on demand')
      lazy.add(path)
    }
  }
  for(const file of [...scripts,...lazy]){
    assert.ok(paths.includes('!/'+file),file+' missing from .assetsignore')
    assert.ok(readFileSync(file,'utf8').length>0)
  }
})
