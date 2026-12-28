function audioPreference(key,id,title,initial){
 let volume=initial,muted=false
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(Number.isInteger(saved?.volume)&&saved.volume>=0&&saved.volume<=100)volume=saved.volume
  muted=saved?.muted===true
 }catch{}
 function controls(failed,changed){
  const sliderId=id.toLowerCase()+'Volume'
  const panel=document.createElement('div')
  panel.className='panel'
  if(failed||!window.AudioContext){
   panel.textContent=title+' unavailable in this browser.'
   return panel
  }
  panel.innerHTML='<div class="row"><b class="gold">'+title+'</b><label><input type="checkbox" id="mute'+id+'" aria-label="Mute '+title+'"> Mute</label></div>'+
   '<label class="soundVolume">Volume <input type="range" min="0" max="100" id="'+sliderId+'" aria-label="'+title+' volume"><output for="'+sliderId+'"></output></label>'
  const mute=panel.querySelector('input[type=checkbox]'),slider=panel.querySelector('input[type=range]')
  const level=panel.querySelector('output')
  mute.checked=muted
  slider.value=volume
  level.value=volume+'%'
  function change(){
   volume=Number(slider.value)
   muted=mute.checked
   level.value=volume+'%'
   changed()
   try{localStorage.setItem(key,JSON.stringify({volume,muted}))}catch{}
  }
  mute.onchange=change
  slider.oninput=()=>{mute.checked=false;change()}
  return panel
 }
 return {controls,get value(){return muted?0:volume/100}}
}

// Watch the same effect objects as the renderer. Never annotate the simulation
// or replay attacks already present in a checkpoint.
function battleSound(){
 const key='ddCombatSound'
 const sounds={arrow:'archer',slash:'fort',beam:'spire',meteor:'meteor',volley:'volley',slam:'slam'}
 let ctx,audio,seen,enabled=false,suspended=false,failed=false
 const preference=audioPreference(key,'Combat','Sound effects',combatMix.volume)
 function reset(game,available){
  enabled=!!available
  audio?.stop()
  seen=new WeakSet(game.fx||[])
 }
 function disable(){
  failed=true
  ctx?.close().catch(()=>{})
  audio=null
 }
 // Initialise only from a user gesture, including resuming a saved game.
 function unlock(){
  if(!enabled||!preference.value||failed||!window.AudioContext)return
  try{
   if(!audio){
    ctx=new AudioContext()
    audio=combatAudio(ctx)
    audio.master.value=preference.value
   }
   if(!suspended&&ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{disable()}
 }
 function pause(value){
  if(!audio||suspended===value)return
  suspended=value
  if(value)ctx.suspend().catch(()=>{})
  else ctx.resume().catch(()=>{})
 }
 function play(id,x,width,speed){
  if(!enabled||!audio||!preference.value||!id)return
  const pan=Math.max(-1,Math.min(1,2*x/width-1))*combatMix.width
  try{
   audio.play(id,combatDesign(id),{mix:true,speed,pan,variation:combatMix.variation})
  }catch{disable()}
 }
 function placed(game,site){
  unlock()
  play('place',game.pads[site][0],game.width,1)
 }
 function update(game,speed,paused){
  if(!enabled||failed)return
  pause(paused)
  if(paused)return
  for(const effect of game.fx||[]){
   if(seen.has(effect))continue
   seen.add(effect)
   // Ranger and Mage also draw an arrow or beam for the same attack.
   if(effect.hero)continue
   const id=effect.kind==='hero'?game.hero:sounds[effect.kind]
   if(id)play(id,effect.p[0],game.width,speed)
  }
 }
 function controls(){
  if(!enabled)return null
  return preference.controls(failed,()=>{
   if(audio)audio.master.setTargetAtTime(preference.value,ctx.currentTime,.01)
  })
 }
 return {reset,unlock,update,pause,controls,placed}
}
