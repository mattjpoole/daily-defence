const $=selector=>document.querySelector(selector)
const ids=['archer','fort','spire','meteor','volley','slam','knight','ranger','mage','place']
const names=['Archer','Garrison','Arcane','Meteor','Volley','Quake','Knight','Ranger','Mage','Tower placement']
const key='ddSoundPlayground1'
const fields=[
 ['volume','Level',0,130,100,'%'],['pitch','Pitch',-9,9,1,' st'],
 ['length','Decay',45,160,100,'%'],['texture','Texture',0,160,100,'%'],['space','Room',0,100,100,'%']
]
function preset(bank,i){
 const base=combatDesign(ids[i])
 return bank==='A'?base:{...base,pitch:[-3,-4,-5,-3,-2,-2,-3,-2,-4,-2][i],length:1.17,texture:.74,space:.49}
}
const settings={volume:combatMix.volume,variation:combatMix.variation,width:combatMix.width,bank:'A',enabled:[true,true,true,true,true,false]}
try{Object.assign(settings,JSON.parse(localStorage.getItem(key)))}catch{}
for(const bank of ['A','B'])settings[bank]=ids.map((_,i)=>settings[bank]?.[i]??preset(bank,i))
if(settings.enabled.length===6)settings.enabled.push(true,false,false)
function save(){
 try{localStorage.setItem(key,JSON.stringify(settings))}
 catch{$('#storage').textContent='Storage unavailable · Session only'}
}
let ctx,audio,selected=0,speed=1,muted=false,timer,frame
const bars=$('canvas'),pen=bars.getContext('2d'),samples=new Float32Array(1024)
function scope(){
 pen.clearRect(0,0,bars.width,bars.height)
 pen.strokeStyle='#26364d'
 pen.beginPath()
 for(let i=0;i<bars.width;i+=41){pen.moveTo(i,0);pen.lineTo(i,160)}
 pen.stroke()
 if(audio)audio.meter.getFloatTimeDomainData(samples)
 pen.beginPath()
 pen.strokeStyle='#89e6c5'
 pen.lineWidth=2
 samples.forEach((v,i)=>pen.lineTo(i*.8,80-v*190))
 pen.stroke()
 frame=ctx?.state==='running'&&!document.hidden?requestAnimationFrame(scope):null
}
scope()
function volume(){
 $('#volume').value=settings.volume
 $('.master output').textContent=settings.volume+'%'
 $('#mute').setAttribute('aria-pressed',muted)
 $('#mute').textContent=muted?'Unmute':'Mute'
 if(audio)audio.master.setTargetAtTime(muted?0:settings.volume/100,ctx.currentTime,.01)
}
function init(){
 if(!audio){
  ctx=new AudioContext()
  audio=combatAudio(ctx)
  volume()
 }
 if(ctx.state!=='running')ctx.resume().then(()=>{if(!frame)scope()})
 else if(!frame)scope()
}
const lights=[]
function play(i,pan=0,automatic=false){
 const limited=automatic&&(i<3||i>=6)
 if(!audio.play(ids[i],settings[settings.bank][i],{speed,variation:settings.variation,
  mix:!!timer&&(limited||i>=3),pan:pan*settings.width}))return
 const pad=$('#sound'+i)
 pad.classList.add('hit')
 clearTimeout(lights[i])
 lights[i]=setTimeout(()=>pad.classList.remove('hit'),isBeam(i)?360/speed:105)
 if(!limited)$('#status').textContent=(timer?'Wave · ':'')+names[i]+' · '+settings.bank
}
function control(parent,obj,[field,label,min,max,scale,suffix]){
 const wrap=document.createElement('label')
 wrap.className='control'
 wrap.innerHTML=label+'<input type="range" min="'+min+'" max="'+max+'"><output></output>'
 const input=wrap.querySelector('input')
 input.value=Math.round(obj[field]*scale)
 const update=()=>wrap.querySelector('output').textContent=input.value+suffix
 input.oninput=()=>{
  obj[field]=+input.value/scale
  update()
  save()
 }
 update()
 $(parent).append(wrap)
}
function isBeam(i){return ids[i]==='spire'||ids[i]==='mage'}
function select(i){
 releaseBeam()
 selected=i
 $('#beam').hidden=!isBeam(i)
 $('#title').textContent=names[i]
 ids.forEach((_,j)=>$('#sound'+j).classList.toggle('selected',j===i))
 document.querySelectorAll('[data-bank]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.bank===settings.bank))
 $('#copy').textContent=settings.bank==='A'?'Copy A → B':'Copy B → A'
 $('#reset').textContent='Reset '+settings.bank
 $('#knobs').replaceChildren()
 fields.forEach(field=>control('#knobs',settings[settings.bank][i],field))
}
function audition(i){
 init()
 select(i)
 play(i)
}
ids.forEach((id,i)=>{
 const row=document.createElement('div')
 row.className='pad'
 row.innerHTML='<button id="sound'+i+'">'+GameArt.icon(id==='place'?'crest':id)+names[i]+'<kbd>'+ ((i+1)%10)+'</kbd></button>'
 row.querySelector('button').onclick=()=>audition(i)
 if(id==='place')return $('#building').append(row)
 row.insertAdjacentHTML('beforeend','<label><input type="checkbox" aria-label="Include '+names[i]+' in wave"></label>')
 const check=row.querySelector('input')
 check.checked=settings.enabled[i]
 check.onchange=()=>{
  if(i>=6&&check.checked){
   document.querySelectorAll('#heroes input').forEach((el,j)=>{el.checked=settings.enabled[6+j]=el===check})
  }
  if(i>=3&&i<6&&check.checked&&settings.enabled.slice(3,6).filter(Boolean).length===2){
   check.checked=false
   $('#status').textContent='Untick a spell before adding another'
   return
  }
  settings.enabled[i]=check.checked
  save()
 }
 $(i<3?'#attacks':i<6?'#casts':'#heroes').append(row)
})
let endBeam
const beamButton=$('#beam')
function holdBeam(){
 if(endBeam)return
 init()
 if(!isBeam(selected))select(2)
 endBeam=audio.play(ids[selected],settings[settings.bank][selected],{hold:true,variation:settings.variation})
 beamButton.setAttribute('aria-pressed',true)
 $('#status').textContent=names[selected]+' · Sustaining'
}
function releaseBeam(){
 if(!endBeam)return
 endBeam()
 endBeam=null
 beamButton.setAttribute('aria-pressed',false)
 $('#status').textContent=timer?'Busy wave':'Released'
}
beamButton.onpointerdown=e=>{
 if(e.button!==0)return
 beamButton.setPointerCapture(e.pointerId)
 holdBeam()
}
beamButton.onlostpointercapture=beamButton.onpointercancel=beamButton.onpointerup=releaseBeam
window.addEventListener('blur',releaseBeam)
select(0)
control('#mix',settings,['variation','Variation',0,100,100,'%'])
control('#mix',settings,['width','Stereo',0,100,100,'%'])
$('#preview').onclick=()=>audition(selected)
$('#volume').oninput=e=>{settings.volume=+e.target.value;volume();save()}
$('#mute').onclick=()=>{muted=!muted;volume()}
volume()
document.querySelectorAll('[data-bank]').forEach(b=>b.onclick=()=>{
 settings.bank=b.dataset.bank
 save()
 if(timer)select(selected)
 else audition(selected)
})
$('#copy').onclick=()=>{
 const other=settings.bank==='A'?'B':'A'
 settings[other][selected]={...settings[settings.bank][selected]}
 $('#status').textContent=names[selected]+' copied to '+other
 save()
}
$('#reset').onclick=()=>{
 settings[settings.bank][selected]=preset(settings.bank,selected)
 save()
 audition(selected)
}
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{
 speed=+b.dataset.speed
 document.querySelectorAll('[data-speed]').forEach(el=>el.setAttribute('aria-pressed',el===b))
})
function stop(){
 releaseBeam()
 clearInterval(timer)
 timer=null
 audio?.stop()
 $('#wave').textContent='▶  Busy wave'
 $('#status').textContent='Stopped'
}
$('#stop').onclick=stop
$('#wave').onclick=()=>{
 if(timer)return stop()
 init()
 $('#wave').textContent='Ⅱ  End wave'
 $('#status').textContent='Busy wave'
 // Three bows, two pairs of soldiers and two beams with staggered targets.
 const lanes=[[0,-.86],[1,-.43],[2,.68],[0,.31],[1,-.36],[0,.88],[1,.15],[2,-.65],[1,.23]]
 const events=lanes.map(([id,pan],i)=>({id,pan,next:i*.107,period:[.48,.65,1.15][id]}))
 let previous=ctx.currentTime,elapsed=0,nextCast=2,spell=0,nextHero=.34
 timer=setInterval(()=>{
  const now=ctx.currentTime
  elapsed+=(now-previous)*speed
  previous=now
  for(const event of events){
   if(event.next>elapsed)continue
   if(settings.enabled[event.id])play(event.id,event.pan,true)
   event.next=elapsed+event.period
  }
  if(elapsed>=nextHero){
   const hero=settings.enabled.indexOf(true,6)
   if(hero>=6){
    play(hero,0,true)
    nextHero=elapsed+[.7,.54,.78][hero-6]
   }
  }
  if(elapsed>=nextCast){
   const spells=[3,4,5].filter(i=>settings.enabled[i])
   if(spells.length)play(spells[spell++%spells.length],Math.sin(elapsed)*.5,true)
   nextCast=elapsed+5
  }
 },20)
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
 if(e.code==='KeyH')holdBeam()
 else if(e.code==='Space'||e.key==='Escape'){e.preventDefault();stop()}
 else if(/^[0-9]$/.test(e.key))audition((+e.key+9)%10)
})
document.addEventListener('keyup',e=>{if(e.code==='KeyH')releaseBeam()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)stop()
 else if(!frame)scope()
})
