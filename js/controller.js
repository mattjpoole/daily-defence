// Countdown uses wall time. Only combat is accelerated and split into small steps.
function runGame(app){
 const {betweenWaves,tickBreak,step}=Simulation
 const {pause,save,render,updateBreak,numbers,draw}=app
 let last=0,checkpoint=0
 function frame(now){
  const g=app.game()
  const elapsed=(now-last)/1000
  last=now
  if(!app.paused()){
   if(!document.hidden&&betweenWaves(g)){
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
   }else if(!app.menuOpen()&&g.stage==='fight'){
    let dt=Math.min(.15,elapsed)*app.speed()
    while(dt>0&&g.stage==='fight'){step(g,Math.min(dt,1/60));dt-=1/60}
    numbers()
    if(g.stage!=='fight'){
     app.waveEnded()
     save()
    }else if(now-checkpoint>1000){save();checkpoint=now}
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
