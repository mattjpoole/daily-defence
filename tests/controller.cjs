const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {resolve}=require('node:path')
const {runInNewContext}=require('node:vm')
const {Simulation,Actions,Daily}=require('./engine.cjs')
const source=readFileSync('js/controller.js','utf8')

// Drive the real frame callback with a manual clock and no browser timers.
function setup(version=1){
 const game=Simulation.createGame(20811,1,version)
 game.wave=1
 game.remaining=15
 const doc={hidden:false}
 let frame,click,time=0
 const run=runInNewContext(source+'\nrunGame',{
  Simulation,document:doc,window:{addEventListener(name,fn){if(name==='click')click=fn}},setInterval(){},
  requestAnimationFrame:fn=>{frame=fn}
 },{filename:resolve('js/controller.js')})
 const state={game,paused:false,menu:false,saves:0,ends:0,speed:2,
  clickAt(timeStamp){click({timeStamp,stopImmediatePropagation(){state.stopped=true}})},
  advance(ms){time+=ms;frame(time)},
  hide(){doc.hidden=true;doc.onvisibilitychange()}
 }
 run({
  game:()=>game,speed:()=>state.speed,paused:()=>state.paused,menuOpen:()=>state.menu,
  closeMenu(){state.menu=false},pause(){state.paused=true},save(){state.saves++},
  waveEnded(){state.ends++},draw(){},render(){},updateBreak(){},clock(){},numbers(){}
 })
 return state
}

for(const version of [1,2])test('v'+version+' at double speed the countdown uses wall time and closes an open menu on launch',()=>{
 const s=setup(version)
 s.menu=true
 s.advance(14000)
 assert.equal(s.game.remaining,1)
 s.advance(1000)
 assert.equal(s.game.stage,'fight')
 assert.equal(s.menu,false)
 assert.equal(s.game.time,0)
 s.advance(100)
 assert.ok(Math.abs(s.game.time-.2)<1e-9)
})

test('v1 retains partial browser steps, the frame cap and frame-only updates',()=>{
 const s=setup()
 Simulation.launch(s.game)
 s.clickAt(3)
 assert.equal(s.game.time,0)
 s.advance(4)
 assert.equal(s.game.time,.008)
 s.advance(500)
 assert.ok(Math.abs(s.game.time-.308)<1e-9)
})

test('a click that finishes v2 combat cannot run a command on the next board',()=>{
 const s=setup(2)
 Simulation.launch(s.game)
 s.game.next=s.game.queues[1].length
 s.clickAt(25)
 assert.ok(s.stopped)
 s.advance(15)
 s.advance(20)
 assert.equal(s.game.remaining,14.99)
 assert.equal(s.ends,1)
})

test('v2 applies the same timed commands between frames as the simulator',()=>{
 const commands=[
  [317,g=>Actions.buildTower(g,1,'archer')],
  [1541,g=>Actions.moveHero(g,2)],
  [2999,g=>Actions.upgradeTower(g,1)],
  [4021,g=>Actions.castSpell(g,'meteor',[60,120])]
 ]
 function replay(hz,speed){
  const s=setup(2),g=s.game
  s.speed=speed
  Simulation.launch(g)
  let frame=1,last=0
  const snapshots=[]
  for(const [ms,act] of [...commands,[6000,null]]){
   if(hz){
    while(frame*1000/hz<ms/speed){s.advance(1000/hz);frame++}
    s.clickAt(ms/speed)
   }else Simulation.step(g,(ms-last)/1000)
   last=ms
   assert.equal(Math.round(g.time*60),Math.floor(ms*60/1000))
   if(act)assert.ok(act(g).success)
   const {tickFraction,...state}=g
   assert.ok(Math.abs(tickFraction-(ms*60%1000)/1000)<1e-9)
   snapshots.push(JSON.stringify(state))
  }
  return snapshots
 }
 const expected=replay(0,1)
 for(const hz of [30,60,120,144])for(const speed of [1,2])
  assert.deepEqual(replay(hz,speed),expected,hz+' Hz at '+speed+'x')
})

test('v2 changes speed between frames and resumes a saved partial tick',()=>{
 const s=setup(2)
 Simulation.launch(s.game)
 s.clickAt(12.5)
 s.speed=1
 s.advance(10) // stale frame timestamp
 s.advance(15)
 assert.equal(s.game.time,2/60)
 const saved=JSON.parse(JSON.stringify(s.game))
 const resumed=Daily.start(saved.day,{},saved,true).game
 Simulation.step(resumed,.75/60)
 assert.equal(resumed.time,3/60)
 assert.equal(resumed.tickFraction,0)
})

test('v2 discards surplus ticks on wave completion and freezes while paused',()=>{
 const s=setup(2)
 Simulation.launch(s.game)
 s.game.next=s.game.queues[1].length
 s.advance(209)
 assert.equal(s.game.tickFraction,0)
 assert.equal(s.game.remaining,15)
 assert.equal(s.ends,1)
 Simulation.launch(s.game)
 s.paused=true
 s.advance(5000)
 s.paused=false
 s.advance(4)
 assert.equal(s.game.time,1/60)
 assert.equal(s.game.next,0)
})

test('a pause freezes the countdown and never charges the elapsed pause time',()=>{
 const s=setup()
 s.paused=true
 s.advance(30000)
 assert.equal(s.game.remaining,15)
 s.paused=false
 s.advance(1000)
 assert.equal(s.game.remaining,14)
})

test('hiding the tab saves and pauses a running wave',()=>{
 const s=setup()
 Simulation.launch(s.game)
 s.hide()
 s.advance(5000)
 assert.equal(s.saves,1)
 assert.equal(s.paused,true)
 assert.equal(s.game.time,0)
})

test('a wave ending mid-frame pays rewards once and starts a fresh break',()=>{
 const s=setup()
 Simulation.launch(s.game)
 s.game.next=s.game.queues[1].length
 s.advance(100)
 assert.equal(s.game.remaining,15)
 s.advance(500)
 assert.equal(s.game.remaining,14.5)
 assert.deepEqual([s.ends,s.game.gold,s.game.points],[1,175,1])
})
