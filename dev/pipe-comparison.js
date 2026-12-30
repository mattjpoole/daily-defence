// Playground only. Both sources share the Bagpipes mixer strip and score.
(()=>{
 const section=$('#pipes')
 $('.desk').before(section)
 const details={
  synth:'Synthesised chanter and drones.',
  sample:'Recorded Highland chanter and drones.',
  hybrid:'Recorded Highland chanter with synthesised drones.'
 }
 const {chanter,drone}=musicScore.voices
 const original=chanter.sample
 chanter.alternate=(ctx,key)=>original(ctx,key).buffer
 chanter.sample=score.wind([.106,.072,.081,.051,.048,.027,.036,.022,.012,.019,.008,.006],.009,.019).sample
 // During the first download keep already-scheduled bars on the same drone.
 // The recording combines bass and tenor, so it only needs one voice.
 drone.alternate=(ctx,key)=>typeof highlandDrones==='undefined'?drone.sample(ctx,key).buffer:
  key===38?score.recorded(ctx,key,highlandDrones).buffer:null
 let loading,requested
 const buttons=section.querySelectorAll('[data-pipes]')
 async function select(mode){
  requested=mode
  if(mode==='sample'&&typeof highlandDrones==='undefined'){
   $('#pipeDetail').textContent='Loading the recorded drones…'
   try{
    loading??=loadGameScript('highlands-pipes.js')
    await loading
   }catch{
    loading=null
    if(requested===mode)$('#pipeDetail').textContent='Could not load the drones. Select Sampled to retry.'
    return
   }
   if(requested!==mode)return
  }
  for(const button of buttons)button.setAttribute('aria-pressed',button.dataset.pipes===mode)
  $('#pipeDetail').textContent=details[mode]+' Choose Wave 3 or later, or solo Bagpipes to compare.'
  chanter.useAlternate=mode!=='synth'
  drone.useAlternate=mode==='sample'
  player?.selectVoice('chanter',chanter.useAlternate)
  player?.selectVoice('drone',drone.useAlternate)
 }
 for(const button of buttons)button.onclick=()=>select(button.dataset.pipes)
 select('hybrid')
})()
