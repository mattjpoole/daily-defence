const musicScores={}
function musicPlayer(ctx,{musicScore,musicParts,musicStages}){
 const {bar,bars}=musicScore
 const samples={}
 const bank=typeof marshSamples==='undefined'?woodlandSamples:{...woodlandSamples,...marshSamples}
 for(const part of new Set(musicParts.flatMap(([, ...parts])=>parts))){
  if(musicScore.voices?.[part])continue
  const notes=bank[part]
  samples[part]=Object.entries(notes).map(([key,pcm])=>{
   const raw=atob(pcm),bytes=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
   const words=new Int16Array(bytes.buffer)
   const buffer=ctx.createBuffer(1,words.length,22050)
   const data=buffer.getChannelData(0)
   for(let i=0;i<words.length;i++)data[i]=words[i]/32768
   return {key:Number(key),buffer}
  })
 }
 const master=ctx.createGain(),mix=ctx.createDynamicsCompressor()
 mix.threshold.value=-14
 mix.knee.value=8
 mix.ratio.value=4
 mix.connect(master).connect(ctx.destination)
 master.gain.value=.44
 const room=ctx.createConvolver()
 const impulse=ctx.createBuffer(2,Math.round(ctx.sampleRate*1.85),ctx.sampleRate)
 for(let side=0;side<2;side++){
  const data=impulse.getChannelData(side)
  for(let j=0;j<data.length;j++){
   const t=j/ctx.sampleRate
   if(t>.024)data[j]=(Math.random()*2-1)*Math.exp(-4*t)
  }
 }
 room.buffer=impulse
 const wet=ctx.createGain()
 wet.gain.value=musicScore.room
 room.connect(wet).connect(mix)
 const routes={},alternates={}
 // Keep gain automation advancing in Chrome when a part rests mid-fade.
 // This source shares the player's audio context and emits only zeroes.
 const silence=ctx.createConstantSource()
 silence.offset.value=0
 silence.start()
 const layers=musicParts.map(([name,...parts])=>{
  const level=ctx.createGain(),trim=ctx.createGain(),meter=ctx.createAnalyser()
  silence.connect(level)
  meter.fftSize=1024
  level.connect(trim).connect(meter)
  meter.connect(mix)
  meter.connect(room)
  const finale=name==='Finale'
  for(const part of parts){
   const pan=ctx.createStereoPanner()
   const position=({whistle:.13,chanter:-.09,drone:.14,bassoon:-.16,bass:.18,gong:-.28,harp:-.24,flute:.15,cello:.32,violin:-.22,bow:.14,horn:-.14,snare:.23,jingle:-.36})[part]||0
   pan.pan.value=finale?-position:position
   pan.connect(level)
   const key=finale?'finale-'+part:part
   const voice=musicScore.voices?.[part]
   if(!voice?.alternate){routes[key]=pan;continue}
   // Keep both timbres on the same clock so even a sustained note can crossfade.
   const primary=ctx.createGain(),alternate=ctx.createGain()
   primary.connect(pan)
   alternate.connect(pan)
   primary.gain.value=voice.useAlternate?0:1
   alternate.gain.value=1-primary.gain.value
   routes[key]=primary
   alternates[key]=alternate
  }
  return {level:level.gain,trim:trim.gain,meter,finale}
 })
 const voices=new Set()
 function note({part,pitch,time,length,level,finale},start){
  const voice=musicScore.voices?.[part]
  const sample=voice?voice.sample(ctx,pitch):samples[part].reduce((a,b)=>Math.abs(pitch-a.key)<=Math.abs(pitch-b.key)?a:b)
  const sustained=['violin','cello','flute','horn','bassoon'].includes(part)
  const when=start+time+(voice?0:Math.random()*.009)
  const rate=voice?1:2**((pitch-sample.key+(Math.random()-.5)*.045)/12)
  const release=voice?.release??(sustained ? .19:.09)
  const peak=level*(.95+Math.random()*.1)
  const attack=voice?Math.min(voice.attack,length*.32):sustained?Math.min(.086,length*.24):.002
  const key=finale?'finale-'+part:part
  function play(buffer,route){
   const source=ctx.createBufferSource(),env=ctx.createGain()
   source.buffer=buffer
   source.playbackRate.value=rate
   const end=when+Math.min(length+release,buffer.duration/rate-.002)
   env.gain.setValueAtTime(0,when)
   env.gain.linearRampToValueAtTime(peak,when+attack)
   env.gain.setValueAtTime(peak,Math.max(when+attack,end-release))
   env.gain.linearRampToValueAtTime(0,end)
   source.connect(env).connect(route)
   voices.add(source)
   source.onended=()=>voices.delete(source)
   source.start(when)
   source.stop(end)
  }
  play(sample.buffer,routes[key])
  if(alternates[key]){
   const recorded=voice.alternate(ctx,pitch)
   if(recorded)play(recorded,alternates[key])
  }
 }
 function selectVoice(part,alternate){
  const now=ctx.currentTime
  for(const [route,target] of [[routes[part],alternate?0:1],[alternates[part],alternate?1:0]]){
   const gain=route.gain
   if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(now)
   else{
    const current=gain.value
    gain.cancelScheduledValues(now)
    gain.setValueAtTime(current,now)
   }
   gain.linearRampToValueAtTime(target,now+.085)
  }
 }
 function schedule(index,time){
  for(const event of bars[index%bars.length])note(event,time)
 }
 function stage(index,time,duration,breakTime=false,solo=-1){
  layers.forEach(({level,finale},i)=>{
   const reduction=breakTime&&i>=3 ? (finale?0:.18):1
   const value=solo===i?1:musicStages[index][i+1]*reduction
   const current=level.value
   level.cancelScheduledValues(time)
   if(duration){
    level.setValueAtTime(current,time)
    level.linearRampToValueAtTime(value,time+(finale?Math.min(.24,duration):duration))
   }else level.setValueAtTime(value,time)
  })
 }
 function stop(){
  for(const source of voices)source.stop()
  voices.clear()
 }
 return {layers,stage,schedule,stop,selectVoice,volume:master.gain,bar}
}
