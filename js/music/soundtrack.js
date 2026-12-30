// Load the score and instrument banks independently of challenge preparation.
// Classic scripts let both the deployed game and file previews play offline
// once their assets are available.
function gameMusic(){
 const preference=audioPreference('ddMusic','Music','Music',30)
 const loaded=new Map()
 function load(file){
  if(!loaded.has(file))loaded.set(file,loadGameScript('js/music/'+file+'.js').catch(error=>{
   loaded.delete(file)
   throw error
  }))
  return loaded.get(file)
 }
 let biome,ctx,player,loading=false,failed=false,activated=false
 let phase=0,between=false,quiet=false,clock,next
 function stop(){
  clearInterval(clock)
  player?.stop()
  ctx?.close().catch(()=>{})
  ctx=player=null
  loading=false
 }
 function reset(game,enabled){
  const target=enabled?(['marshlands','highlands'].includes(game.biome)?game.biome:'woodland'):null
  if(biome!==target)stop()
  biome=target
  failed=false
  update(game,false)
  if(activated)unlock()
 }
 function volume(){
  if(player)player.volume.setTargetAtTime(preference.value*(quiet ? .48 : 1),ctx.currentTime,.08)
 }
 function update(game,paused){
  if(!biome)return
  const fighting=game.stage==='fight'
  const rest=game.stage==='build'&&game.wave>0
  const wave=fighting?game.wave+1:rest?game.wave:0
  if(wave!==phase||between!==rest){
   phase=wave
   between=rest
   if(player)player.stage(phase,ctx.currentTime,player.bar,between)
  }
  if(quiet!==paused){
   quiet=paused
   volume()
  }
 }
 // The audio clock runs at normal speed even when combat runs at 2×.
 function tick(){
  if(!player||ctx.state!=='running')return
  const now=ctx.currentTime
  if(next<now)next=now+.025
  if(next<now+.25){
   player.schedule(index++,next)
   next+=player.bar
  }
 }
 let index=0
 function visibility(){
  if(!ctx)return
  if(document.hidden||!preference.value)ctx.suspend().catch(()=>{})
  else ctx.resume().catch(()=>{})
 }
 function unlock(){
  activated=true
  if(!biome||failed||document.hidden||!preference.value||!window.AudioContext)return
  try{
   ctx??=new AudioContext()
   if(ctx.state!=='running')visibility()
   if(player||loading)return
   loading=true
   const owner=ctx
   const files=[load('woodland-samples'),load(biome+'-score')]
   if(biome!=='woodland')files.push(load(biome+'-samples'))
   Promise.all(files).then(()=>{
    if(ctx!==owner)return
    player=musicPlayer(ctx,musicScores[biome])
    player.stage(phase,ctx.currentTime,0,between)
    player.volume.value=0
    volume()
    index=0
    next=ctx.currentTime+.06
    tick()
    clock=setInterval(tick,80)
    loading=false
   }).catch(()=>{
    if(ctx===owner){failed=true;stop()}
   })
  }catch{failed=true;stop()}
 }
 function controls(){
  if(!biome)return null
  return preference.controls(failed,()=>{
   volume()
   if(preference.value)unlock()
   else visibility()
  })
 }
 return {reset,unlock,update,visibility,controls}
}
