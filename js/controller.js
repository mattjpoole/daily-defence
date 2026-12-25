// Countdown uses wall time. The selected ruleset advances combat.
function runGame(app){
 const {betweenWaves,tickBreak}=Simulation
 const {pause,save,render,updateBreak,numbers,draw}=app
 let last=0,combatTime=0,checkpoint=0
 function combat(g,now){
  // A frame timestamp can predate a click already handled in this frame.
  if(now<=combatTime)return
  const elapsed=(now-combatTime)/1000
  combatTime=now
  if(app.paused()||app.menuOpen()||g.stage!=='fight')return
  Simulation.frame(g,elapsed,app.speed())
  numbers()
  if(g.stage!=='fight')app.waveEnded()
  else if(now-checkpoint>1000){save();checkpoint=now}
 }
 // Settle elapsed time at the old speed before the click changes game state.
 window.addEventListener('click',event=>{
  const g=app.game()
  if(!Simulation.syncInput(g))return
  const fighting=g.stage==='fight'
  combat(g,event.timeStamp)
  if(fighting&&g.stage!=='fight'){
   // The old board's command has expired. Start the break at this instant.
   last=combatTime
   event.stopImmediatePropagation()
  }
 },true)
 function frame(now){
  const g=app.game()
  const elapsed=Math.max(0,now-last)/1000
  last=Math.max(last,now)
  if(g.stage==='fight')combat(g,now)
  else{
   combatTime=Math.max(combatTime,now)
   if(!app.paused()&&!document.hidden&&betweenWaves(g)){
    tickBreak(g,elapsed)
    if(g.stage==='fight'){
     app.waveStarted?.()
     app.closeMenu()
     render()
     save()
    }else{
     updateBreak()
     if(now-checkpoint>1000){save();checkpoint=now}
    }
   }
  }
  draw()
  requestAnimationFrame(frame)
 }
 function active(){return app.game().stage==='fight'||betweenWaves(app.game())}
 window.addEventListener('pagehide',()=>{if(active())save()})
 document.onvisibilitychange=()=>{
  if(document.hidden&&active()){
   save()
   if(!app.paused())pause()
  }
 }
 app.clock()
 setInterval(app.clock,1000)
 requestAnimationFrame(frame)
}
