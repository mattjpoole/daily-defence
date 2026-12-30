document.querySelector('header').insertAdjacentHTML('afterend',` <section class="transport">
  <button id="play" class="gold">▶ Play</button>
  <button id="rewind" aria-label="Restart from bar one" title="Restart from bar one">↺</button>
  <div id="beats" aria-hidden="true"></div>
  <span id="bar">Bar 01 / 48</span>
  <label class="master">Music <input type="range" id="music" value="44"><output for="music">44%</output></label>
 </section>
 <section>
  <div class="row"><h2>Battle progression</h2><label><input type="checkbox" id="tour" checked> Auto tour</label></div>
  <div id="stages"></div>
  <div class="row"><p id="guide" role="status">Press Play to hear each stage for eight bars.</p>
   <button id="rest" aria-pressed="false" disabled>Between waves</button>
  </div>
 </section>
 <div class="desk">
  <section>
   <div class="row"><h2>Orchestra</h2><button id="reset">Reset mix</button></div>
   <div id="layers"></div>
   <p>Solo brings a part forward even when its wave is quiet.</p>
  </section>
  <section id="battle">
   <div class="row"><h2>Combat</h2><label><input id="fx" type="checkbox"> Enable</label></div>
   <p>Hear the score against a busy defence. Automatic attacks start in Wave 1.</p>
   <label class="master">Effects <input id="effects" type="range" value="40"><output for="effects">40%</output></label>
   <label class="row">Hero <select id="hero"><option value="knight">Knight</option><option value="ranger">Ranger</option><option value="mage">Mage</option></select></label>
   <div class="row">Speed <div class="pair"><button aria-pressed="true" data-speed="1">1×</button><button aria-pressed="false" data-speed="2">2×</button></div></div>
   <b>CAST A SPELL</b>
   <div id="spells"><button data-id="meteor">Meteor</button><button data-id="volley">Volley</button><button data-id="slam">Quake</button></div>
   <p>Spells play on demand. Speed affects combat alone.</p>
  </section>
 </div>
`)
const $=selector=>document.querySelector(selector)
const score=musicScores[$('main').dataset.score]
const {musicScore,musicStages,musicParts,stageDescriptions}=score
const {bar,bars,divisions}=musicScore
let ctx,player,combat,playing=false,phase=0,rest=false,speed=1
let origin,nextBar,shown,clock,animation,solo=-1
const trims=[],meters=[],muted=new Set()
const lanes=[['archer',.48,-.76],['fort',.65,.48],['spire',1.15,-.24],['hero',0,.18],['archer',.48,.76],['fort',.65,-.54]]
const due=[]
function volume(){
 for(const id of ['music','effects']){
  const value=$('#'+id).value
  $('output[for="'+id+'"]').value=value+'%'
  const gain=id==='music'?player?.volume:combat?.master
  if(gain)gain.setTargetAtTime(value/100,ctx.currentTime,.025)
 }
}
$('#music').oninput=$('#effects').oninput=volume
function paintMix(){
 document.querySelectorAll('.layer').forEach((row,i)=>{
  const active=solo===i
  row.querySelector('.solo').setAttribute('aria-pressed',active)
  row.querySelector('.mute').setAttribute('aria-pressed',muted.has(i))
  row.querySelector('output').value=trims[i].value+'%'
  if(!player)return
  const layer=player.layers[i],time=ctx.currentTime
  const audible=solo<0?!muted.has(i):active
  layer.trim.setTargetAtTime(audible?trims[i].value/100:0,time,.024)
 })
}
function arrange(duration=bar){
 if(!player)return
 player.stage(phase,ctx.currentTime,duration,rest,solo)
}
function showStage(){
 document.querySelectorAll('#stages button').forEach((b,i)=>b.setAttribute('aria-pressed',i===phase))
 $('#rest').disabled=phase===0
 $('#rest').setAttribute('aria-pressed',rest)
 $('#guide').textContent=rest?'Between waves · rhythm and brass recede.':
  $('#tour').checked?(playing?(score.tourGuide?stageDescriptions[phase]:'Auto tour · the arrangement changes every eight bars.'):'Press Play to hear each stage for eight bars.'):
  stageDescriptions[phase]
}
function choose(i,manual=false){
 if(manual)$('#tour').checked=false
 phase=i
 rest=false
 arrange()
 showStage()
}
musicStages.forEach(([name],i)=>{
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>choose(i,true)
 $('#stages').append(b)
})
musicParts.forEach(([label],i)=>{
 const row=document.createElement('div')
 row.className='layer'
 row.innerHTML='<div>'+label+'<div class="track"><div></div></div></div>'+
  '<div class="strip"><input aria-label="'+label+' level" type="range" max="150" value="100"></div><output></output>'+
  '<button class="solo" aria-label="Solo '+label+'">Solo</button><button class="mute" aria-label="Mute '+label+'">Mute</button>'
 trims.push(row.querySelector('input'))
 meters.push(row.querySelector('.track div'))
 trims[i].oninput=paintMix
 row.querySelector('.solo').onclick=()=>{
  solo=solo===i?-1:i
  if(solo>=0)muted.delete(i)
  arrange(.12)
  paintMix()
 }
 row.querySelector('.mute').onclick=()=>{
  if(solo===i){solo=-1;arrange(.12)}
  if(muted.has(i))muted.delete(i)
  else muted.add(i)
  paintMix()
 }
 $('#layers').append(row)
})
$('#reset').onclick=()=>{
 muted.clear()
 solo=-1
 trims.forEach(input=>input.value=100)
 arrange(.15)
 paintMix()
}
$('#rest').onclick=()=>{
 $('#tour').checked=false
 rest=!rest
 arrange()
 showStage()
}
$('#tour').onchange=()=>{
 if($('#tour').checked)choose(Math.floor(Math.max(0,shown||0)%bars.length/8))
 else showStage()
}
function effect(id,pan){
 combat.play(id,combatDesign(id),{speed,pan:pan*combatMix.width,variation:combatMix.variation,mix:true})
}
function tick(){
 const now=ctx.currentTime
 const index=Math.max(0,Math.floor((now-origin)/bar))
 if(index!==shown){
  const change=Math.floor(index/8)!==Math.floor(shown/8)
  shown=index
  if(change&&$('#tour').checked)choose(Math.floor(index%bars.length/8))
 }
 nextBar=Math.max(nextBar,index)
 while(origin+nextBar*bar<now+.22){
  player.schedule(nextBar,origin+nextBar*bar)
  nextBar++
 }
 if(!$('#fx').checked||!phase||rest)return
 lanes.slice(0,phase>=4?6:4).forEach(([id,period,pan],i)=>{
  if(now<due[i])return
  if(id==='hero'){
   id=$('#hero').value
   period={knight:.7,ranger:.54,mage:.78}[id]
  }
  effect(id,pan)
  due[i]=now+period/speed
 })
}
const samples=new Float32Array(1024)
$('#beats').innerHTML='<i></i>'.repeat(divisions)
function draw(){
 const position=Math.max(0,(ctx.currentTime-origin)/bar)%bars.length
 $('#bar').textContent='Bar '+String(Math.floor(position)+1).padStart(2,'0')+' / '+bars.length
 document.querySelectorAll('#beats i').forEach((el,i)=>el.classList.toggle('on',Math.floor(position*divisions)%divisions===i))
 document.querySelectorAll('#stages button').forEach((b,i)=>{
  b.style.setProperty('--progress',i===phase&&$('#tour').checked?position%8*12.5+'%':'0%')
 })
 player.layers.forEach(({meter},i)=>{
  meter.getFloatTimeDomainData(samples)
  let sum=0
  for(const v of samples)sum+=v*v
  meters[i].style.transform='scaleX('+Math.min(1,Math.sqrt(sum/samples.length)*16)+')'
 })
 animation=requestAnimationFrame(draw)
}
function rewind(){
 if(!player)return
 player.stop()
 combat.stop()
 origin=ctx.currentTime+.08
 nextBar=shown=0
 lanes.forEach((_,i)=>due[i]=origin+i*.116)
 if($('#tour').checked)choose(0)
 arrange(0)
 if(playing)tick()
 else{draw();cancelAnimationFrame(animation)}
}
function pause(){
 playing=false
 clearInterval(clock)
 cancelAnimationFrame(animation)
 ctx.suspend()
 $('#play').textContent='▶ Resume'
}
function play(){
 if(!ctx){
  ctx=new AudioContext()
  player=musicPlayer(ctx,score)
  combat=combatAudio(ctx)
  volume()
  paintMix()
  rewind()
 }
 ctx.resume()
 playing=true
 $('#play').textContent='Ⅱ Pause'
 showStage()
 tick()
 clock=setInterval(tick,40)
 draw()
}
$('#play').onclick=()=>playing?pause():play()
$('#rewind').onclick=rewind
$('#fx').onchange=()=>{
 if(!$('#fx').checked)combat?.stop()
 else if(ctx)lanes.forEach((_,i)=>due[i]=ctx.currentTime+i*.116)
}
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{
 speed=+b.dataset.speed
 document.querySelectorAll('[data-speed]').forEach(el=>el.setAttribute('aria-pressed',el===b))
})
document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{
 if(!playing)play()
 effect(b.dataset.id,0)
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()})
paintMix()
showStage()
