const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {resolve}=require('node:path')
const {runInNewContext}=require('node:vm')
const {Simulation}=require('./engine.cjs')
const source=readFileSync('js/controller.js','utf8')

// Drive the real frame callback with a manual clock and no browser timers.
function setup(){
 const game=Simulation.createGame(20811)
 game.wave=1
 game.remaining=15
 const doc={hidden:false}
 let frame,time=0
 const run=runInNewContext(source+'\nrunGame',{
  Simulation,document:doc,window:{addEventListener(){}},setInterval(){},
  requestAnimationFrame:fn=>{frame=fn}
 },{filename:resolve('js/controller.js')})
 const state={game,paused:false,menu:false,saves:0,ends:0,
  advance(ms){time+=ms;frame(time)},
  hide(){doc.hidden=true;doc.onvisibilitychange()}
 }
 run({
  game:()=>game,speed:()=>2,paused:()=>state.paused,menuOpen:()=>state.menu,
  closeMenu(){state.menu=false},pause(){state.paused=true},save(){state.saves++},
  waveEnded(){state.ends++},draw(){},render(){},updateBreak(){},clock(){},numbers(){}
 })
 return state
}

test('at double speed the countdown uses wall time and closes an open menu on launch',()=>{
 const s=setup()
 s.menu=true
 s.advance(14000)
 assert.equal(s.game.remaining,1)
 s.advance(1000)
 assert.equal(s.game.stage,'fight')
 assert.equal(s.menu,false)
 s.advance(100)
 assert.ok(Math.abs(s.game.time-.2)<1e-9)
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
