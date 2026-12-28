const combatMix={
 levels:{archer:1,fort:.92,spire:.77,meteor:.37,volley:.59,slam:.44,
  knight:.44,ranger:1,mage:.86,place:.47},
 variation:.68,width:.62,volume:40
}
function combatDesign(id){
 return {volume:combatMix.levels[id],pitch:0,length:id==='place' ? .55 : 1,texture:1,space:.24}
}

// Each attack is built from short resonances and moving bands of noise.
// The caller supplies game time, so this also works in an OfflineAudioContext.
function combatAudio(ctx,random=Math.random){
 const gain=(to,level=1)=>{
  const node=ctx.createGain()
  node.gain.value=level
  node.connect(to)
  return node
 }
 const compressor=ctx.createDynamicsCompressor()
 compressor.threshold.value=-15
 compressor.ratio.value=5
 compressor.knee.value=10
 compressor.attack.value=.003
 compressor.release.value=.18
 const meter=ctx.createAnalyser()
 meter.fftSize=1024
 const master=gain(meter,.4)
 meter.connect(ctx.destination)
 compressor.connect(master)
 const attacks=gain(compressor)
 const rate=ctx.sampleRate
 function noise(seconds,decay=0){
  const buffer=ctx.createBuffer(1,Math.ceil(rate*seconds),rate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(2*random()-1)*Math.exp(-decay*i/rate)
  return buffer
 }
 const air=noise(3)
 const room=ctx.createConvolver()
 room.buffer=noise(.68,10)
 room.connect(compressor)
 const last=new Map(),voices=new Set()
 let duckUntil=0
 function play(id,design,{pan=0,speed=1,variation=0,mix=false,at=ctx.currentTime,hold=false}={}){
  const gap={archer:.102,fort:.13,spire:.17}[id]
  if(mix&&gap&&at-(last.get(id)??-1)<gap)return false
  if(mix&&gap)last.set(id,at)
  const {pitch,length,texture,space,volume}=design
  const spread=()=>variation*(random()*2-1)
  const tune=2**((pitch+spread()*.85)/12)
  const duration=length*(1+spread()*.055)
  const out=ctx.createStereoPanner()
  out.pan.value=pan
  const bus=gain(out,volume*(1+.085*spread())*(mix&&gap ? .78 : 1))
  const spell=id==='meteor'||id==='volley'||id==='slam'
  const dry=gain(mix&&!spell?attacks:compressor)
  out.connect(dry)
  const send=gain(room,space*.65)
  out.connect(send)
  const voice={bus,sources:new Set()}
  voices.add(voice)
  function start(node,time,end){
   voice.sources.add(node)
   node.onended=()=>{
    voice.sources.delete(node)
    if(!voice.sources.size){
     voices.delete(voice)
     out.disconnect()
     send.disconnect()
     dry.disconnect()
    }
   }
   if(node.buffer)node.start(time,random()*.4)
   else node.start(time)
   if(end!==undefined)node.stop(end)
  }
  // A sustained beam has one gate for the whole sound. A short tap can
  // release partway through the attack without jumping to full volume.
  function beam(){
   const gate=gain(bus,0)
   const rise=.065,fall=.145*duration
   gate.gain.setValueAtTime(0,at)
   gate.gain.linearRampToValueAtTime(1,at+rise)
   function drift(param,hz,depth){
    const lfo=ctx.createOscillator()
    lfo.frequency.value=hz
    const amount=ctx.createGain()
    amount.gain.value=depth
    lfo.connect(amount)
    amount.connect(param)
    start(lfo,at)
   }
   // Slight detuning moves the body of the beam independently of the air.
   const mage=id==='mage'
   const tones=mage
    ? [[165,.019],[329.6,.026],[659,.018],[664,.013],[991,.008]]
    : [[123,.031],[247,.027],[250.4,.018],[493,.009]]
   for(const [hz,level] of tones){
    const tone=ctx.createOscillator()
    tone.frequency.value=hz*tune
    if(mage&&hz>600)drift(tone.detune,4.6,9)
    tone.connect(gain(gate,level))
    start(tone,at)
   }
   const bands=mage
    ? [[780,2.8,.15,1.6],[1640,4,.11,4.8],[3200,3,.045,6.1]]
    : [[480,1.6,.23,2.1],[1320,3,.12,3.7],[2900,2,.039,5.3]]
   for(const [hz,q,level,rate] of bands){
    const wind=ctx.createBufferSource()
    wind.buffer=air
    wind.loop=true
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass'
    filter.Q.value=q
    filter.frequency.value=hz*tune
    drift(filter.frequency,rate,hz*tune*.23)
    wind.connect(filter).connect(gain(gate,level*texture))
    start(wind,at)
   }
   function release(time){
    const level=Math.min(1,(time-at)/rise)
    if(time<at+rise){
     gate.gain.cancelScheduledValues(time)
     gate.gain.linearRampToValueAtTime(level,time)
    }else gate.gain.setValueAtTime(1,time)
    gate.gain.exponentialRampToValueAtTime(.0001,time+fall)
    gate.gain.linearRampToValueAtTime(0,time+fall+.005)
    for(const node of voice.sources)node.stop(time+fall+.005)
   }
   if(hold)return ()=>release(Math.max(at+.025,ctx.currentTime))
   release(at+.36/speed)
   return true
  }
  // Events use fixed offsets for contact. Only the tails stretch with length.
  function layer(offset,hz,finish,seconds,level,attack=.003,q=0,fixed=false){
   if(q&&!texture)return
   const t=at+offset,d=seconds*(fixed?1:duration)
   const peak=t+Math.min(d*.85,attack*(fixed?1:duration))
   const envelope=gain(bus,0)
   const amplitude=level*(q?texture:1)
   envelope.gain.setValueAtTime(0,t)
   envelope.gain.linearRampToValueAtTime(amplitude,peak)
   envelope.gain.exponentialRampToValueAtTime(amplitude*.005,t+d*.98)
   envelope.gain.linearRampToValueAtTime(0,t+d)
   let source,freq
   if(q){
    source=ctx.createBufferSource()
    source.buffer=air
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass'
    filter.Q.value=q
    source.connect(filter).connect(envelope)
    freq=filter.frequency
   }else{
    source=ctx.createOscillator()
    source.connect(envelope)
    freq=source.frequency
   }
   freq.setValueAtTime(hz*tune,t)
   freq.exponentialRampToValueAtTime(finish*tune,t+d*(fixed?1:.6))
   start(source,t,t+d)
  }
  function strike(t,f,power){
   layer(t,f*2.5,f,.22,.32*power)
   layer(t,1650,370,.11,.55*power,.001,.8)
   layer(t,410,170,.23,.58*power,.002,1.3)
  }
  const flight=(id==='meteor' ? .62 : .5)/speed
  if(mix&&spell){
   const duck=attacks.gain
   if(duck.cancelAndHoldAtTime)duck.cancelAndHoldAtTime(at)
   else{
    const level=duck.value
    duck.cancelScheduledValues(at)
    duck.setValueAtTime(level,at)
   }
   duck.linearRampToValueAtTime(.39,at+.025)
   duckUntil=Math.max(duckUntil,at+(id==='slam'?0:flight)+.32)
   duck.setValueAtTime(.39,duckUntil)
   duck.linearRampToValueAtTime(1,duckUntil+.48)
  }
  switch(id){
   case 'archer':
    // Bow limb, plucked string and the air passing the fletching.
    layer(0,270,146,.16,.19)
    layer(0,585,385,.23,.085)
    layer(.001,1210,820,.115,.045)
    layer(0,3200,1400,.075,.44,.001,1.25)
    layer(.012,1900,570,.26,.32,.028,1.8)
    break
   case 'fort':
    // Steel catches, then slides off the other blade. Keep the ring brief.
    layer(0,1320,610,.087,.72,.001,.85)
    layer(.002,5200,3100,.052,.38,.001,1.1)
    layer(.009,1640,6700,.158,.32,.029,2.1)
    layer(.034,4250,1850,.125,.26,.007,1.6)
    for(const [hz,level] of [[1867,.063],[2941,.046],[4537,.026],[5981,.017]])
     layer(.002,hz,hz*1.016,.17,level,.001)
    break
   case 'spire':
   case 'mage':
    return beam()
   case 'knight':{
    // Broad swing, then a weightier contact at the melee damage frame.
    const hit=.14/speed
    layer(0,420,1850,hit,.49,hit*.7,1.15,true)
    layer(hit,205,92,.21,.19,.002)
    layer(hit,1150,390,.135,.53,.001,.74)
    layer(hit,832,805,.28,.092,.002)
    layer(hit,2249,2210,.16,.049,.001)
    break
   }
   case 'ranger':
    // Heavy bow limbs recoil beneath the double snap and arrow rush.
    layer(0,195,88,.235,.21,.003)
    layer(0,520,185,.18,.48,.004,1.1)
    layer(0,3400,1550,.067,.39,.001,1)
    layer(0,543,328,.19,.139,.002)
    layer(.018,853,655,.14,.079,.001)
    layer(.022,1570,590,.28,.48,.029,3.4)
    layer(.041,1080,580,.205,.032,.016)
    break
   case 'place':
    // Soft timber settling into a socket.
    layer(0,230,125,.15,.18,.004)
    layer(0,715,290,.115,.39,.003,1.1)
    layer(.049,348,264,.104,.112,.002)
    layer(.049,1460,840,.067,.25,.001,1.6)
    break
   case 'meteor':
    layer(0,1750,240,flight,.68,flight*.82,2,true)
    layer(0,480,78,flight,.27,flight*.83,0,true)
    strike(flight,58,1.3)
    layer(flight,112,38,1.28,.52,.01)
    layer(flight,165,52,1.85,1.65,.023,.65)
    layer(flight,1250,215,1.38,1.1,.009,.7)
    for(let i=0;i<12;i++)layer(flight+.04+random()*.4,2200+random()*2700,680,.09,.2,.001,1)
    break
   case 'volley':
    for(let i=0;i<7;i++){
     const t=flight*i*.071
     layer(t,3200+random()*1600,620,flight-t,.25,(flight-t)*.55,2.4,true)
     strike(flight+i*.032+random()*.018,145+random()*100,.47)
    }
    break
   case 'slam':
    strike(0,67,1.15)
    layer(0,81,31,1.75,.54,.008)
    layer(0,136,63,2,1.9,.02,.88)
    for(let i=0;i<9;i++){
     const t=i*.067+random()*.022
     layer(t,450+random()*600,105,.24,.72-i*.045,.002,1.5)
     layer(t,118+random()*62,43,.43,.22-i*.014)
    }
    break
  }
  return true
 }
 function stop(){
  const now=ctx.currentTime
  for(const {bus,sources} of voices){
   bus.gain.setTargetAtTime(0,now,.005)
   for(const node of sources)node.stop(now+.03)
  }
  attacks.gain.cancelScheduledValues(now)
  attacks.gain.setValueAtTime(1,now)
  duckUntil=0
  last.clear()
 }
 return {play,stop,meter,master:master.gain}
}
