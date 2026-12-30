// The Last Beacon · original 48-bar air for the Highlands.
musicScores.highlands=(()=>{
 const musicParts=[
  ['Fiddle','violin'],['Low whistle','whistle'],['Strings','cello','harp'],
  ['March','bow','drum','snare'],['Bagpipes','chanter','drone'],['Horn','horn'],
  ['Finale','violin','horn','bow','drum','snare']
 ]
 const musicStages=[
  ['Planning',0,1,.68,0,0,0,0],
  ['Wave 1',.87,.95,.74,0,0,0,0],
  ['Wave 2',.91,.91,.82,.52,0,0,0],
  ['Wave 3',.76,.39,.88,.64,.8,.32,0],
  ['Wave 4',.91,.32,.94,.86,.88,.68,0],
  ['Wave 5',1,.24,1,1,.99,.93,1]
 ]
 const stageDescriptions=[
  'A low whistle carries across the hills above a quiet string drone.',
  'A lone fiddle answers the whistle.',
  'Short cello strokes and a distant drum mark the climb.',
  'The pipes take up the air. A horn answers from the ridge.',
  'The fiddle rises over the marching drums and brass.',
  'High strings, rolling snares and a full horn call surround the pipes.'
 ]

 // Render each wind pitch once. The low whistle has a breathy edge and late
 // vibrato. The chanter uses a much brighter reed with a steady air supply.
 function wind(harmonics,attack,release,breath=0){
  const cache=new Map()
  function sample(ctx,key){
   if(cache.has(key))return cache.get(key)
   const rate=22050,hz=440*2**((key-69)/12)
   const buffer=ctx.createBuffer(1,rate*2.5,rate),data=buffer.getChannelData(0)
   const table=new Float32Array(4096)
   harmonics.forEach((amp,j)=>{
    if(hz*(j+1)>8000)return
    for(let i=0;i<table.length;i++)table[i]+=amp*Math.sin(Math.PI*2*i*(j+1)/table.length+j*j*.73)
   })
   let phase=0,noise=0
   for(let i=0;i<data.length;i++){
    const t=i/rate,pulse=Math.sin(32*t)*Math.min(1,t*2.4)
    const drift=breath?-.009*Math.exp(-38*t)+.003*pulse:.0006*Math.sin(13*t)
    phase+=hz*(1+drift)*table.length/rate
    const hiss=Math.random()-.5
    noise+=.48*(hiss-noise)
    data[i]=table[Math.floor(phase)&4095]*(1+.035*pulse)+breath*noise*(1+3*Math.exp(-20*t))
   }
   const result={key,buffer}
   cache.set(key,result)
   return result
  }
  return {sample,attack,release}
 }
 // The game uses only the recorded chanter and synthesised drones.
 const recordings=new Map()
 function recorded(ctx,key,pcm){
  if(!recordings.has(key)){
   const bytes=Uint8Array.from(atob(pcm),ch=>ch.charCodeAt(0))
   const words=new Int16Array(bytes.buffer)
   const buffer=ctx.createBuffer(1,words.length,22050)
   const data=buffer.getChannelData(0)
   for(let i=0;i<words.length;i++)data[i]=words[i]/32768
   recordings.set(key,{key,buffer})
  }
  return recordings.get(key)
 }
 const voices={
  whistle:wind([.157,.046,.02,.009,.004],.048,.12,.023),
  chanter:{attack:.009,release:.019,sample:(ctx,key)=>recorded(ctx,key,highlandChanter[key])},
  drone:wind([.125,.076,.026,.04,.014,.021,.013,.008],.075,.12)
 }

 const beat=60/84,bar=3*beat,unit=beat/2
 // Bass, fifth, inner and upper voice. The open D ties the phrases together.
 const chords={
  D:[38,45,54,57],C:[36,43,52,55],G:[43,50,55,59],
  A:[45,52,55,60],B:[47,54,59,62],E:[40,47,55,59]
 }
 // Six eighths to the bar. Each pair of phrases hands the tune back and forth.
 const scale=[57,62,64,66,67,69,71,72,74,76]
 const phrases=[
  ['DDCGEDCD','..1-35 3--21- 2-0-2- 4---.. 6-54-2 3--5-3 2-0-2- 1-----','0----- 1---.. ..2-0- 1-4-6- 4----- 3---1- 0--2-- ..3-5-'],
  ['DGCDGBAD','..1-35 6--54- 2-4-7- 5---.. 4-64-2 3-1-3- 2--0-2 1-----','3---1- 4-2-1- 0---2- ..5-31 2--4-- 1---3- 0-2--- 3-2-1-'],
  ['BCGDGEAD','3-5-68 7---42 4--6-4 5---3- 1-4-68 6--42- 0-2-4- 3---..','1--3-- 2-4--- 6-4-2- 3---1- 4--2-- 4-2--- 2--4-- 5-31--'],
  ['DCGGDCAE','5--3-1 2-4-7- 6--48- 6---4- 5-3-15 7--42- 4-20-- 2---..','3---5- 4---2- 4-2-4- 1--2-- 3---1- 2-4--- 0---2- ..4-6-'],
  ['GBCEGACD','4-6-8- 8--65- 7-42-- 6---.. 8--64- 5-7-5- 4--2-0 1---35','6---4- 3-5-3- 2---4- ..2-46 4-6--- 2--4-- 0-2--- 3--1--'],
  ['DGCDGECD','8--5-3 4-6-8- 7-4-2- 5---31 4--6-4 2-46-2 4-20-2 1-----','5---3- 6---4- 4-2-0- 3--5-- 6---4- 4---2- 2-4-2- 3-21--']
 ]
 const bars=[]
 for(const [harmony,air,answer] of phrases){
  for(let i=0;i<8;i++){
   const [root,fifth,inner,top]=chords[harmony[i]]
   const notes=[]
   function add(part,pitch,start,len,level,finale=false){
    notes.push({part,pitch,time:start*unit,length:len*unit,level,finale})
   }
   const tune=air.split(' ')[i],reply=answer.split(' ')[i]
   function line(pattern,part,transpose,gain,finale=false){
    for(let j=0;j<6;j++){
     if(!Number.isInteger(+pattern[j]))continue
     let n=1
     while(pattern[j+n]==='-')n++
     const pitch=scale[pattern[j]]+transpose
     const cut=part==='chanter'&&(j===0||j===4&&n>1)
     if(cut)add(part,pitch===74?69:74,j,.095,gain*.78)
     const offset=cut?.095:0
     const gap=part==='chanter'?.018:part==='whistle'&&j+n===6?.26:.11
     add(part,pitch,j+offset,n-offset-gap,gain*(j===0?1:n===1?.77:.91),finale)
    }
   }
   line(tune,'whistle',0,.47)
   line(reply,'violin',0,.51)
   line(tune,'chanter',0,.41)
   add('drone',38,0,6,.23)
   add('drone',50,0,6,.16)
   add('cello',root,0,6,.39)
   add('cello',50,.04,5.95,.26)
   if(i%2===1)add('harp',top,4,3,.15)
   if(i%2===0)add('harp',inner,0,4,.18)
   add('bow',root,0,1.6,.45)
   add('bow',fifth,2,1.2,.25)
   add('bow',inner,4,1.15,.29)
   if(i%2)add('bow',fifth,5,.8,.22)
   add('drum',0,0,3.6,.66)
   if(i!==7)add('drum',0,4,1.8,.32)
   add('snare',0,2,1.4,.22)
   if(i%2)for(const j of [4,4.5,5])add('snare',0,j,.8,.1+(j-4)*.11)
   if(i%2===0)add('horn',inner,0,4,.44)
   else{
    add('horn',fifth,0,2,.34)
    add('horn',top,2,3.85,.47)
   }
   line(tune,'violin',12,.43,true)
   add('horn',root+12,0,5.9,.41,true)
   add('horn',top,0,2.8,.31,true)
   add('bow',top,1,1,.28,true)
   add('bow',fifth,3,1,.3,true)
   add('drum',0,2.95,2,.49,true)
   for(const j of (i%4===3?[3,3.5,4,4.5,5,5.5]:[0,3.5,4]))
    add('snare',0,j,.9,.13+.021*j,true)
   bars.push(notes)
  }
 }
 return {musicParts,musicStages,stageDescriptions,tourGuide:true,wind,recorded,
  musicScore:{beat,bar,bars,voices,divisions:6,room:.38}}
})()
