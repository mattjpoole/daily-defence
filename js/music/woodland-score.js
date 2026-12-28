musicScores.woodland=(()=>{
const musicParts=[
 ['Harp','harp'],['Flute','flute'],['Strings','violin','cello'],
 ['Short bows','bow'],['Drums','drum','snare','jingle'],['Horn','horn'],
 ['Finale','horn','violin','bow','drum','snare']
]
const musicStages=[
 ['Planning',0,.85,.64,0,0,0,0],
 ['Wave 1',.95,.9,.7,0,.18,0,0],
 ['Wave 2',.9,.86,.8,.49,.38,0,0],
 ['Wave 3',.83,.92,.85,.69,.55,.18,0],
 ['Wave 4',.78,.95,.93,.84,.76,.47,0],
 ['Wave 5',.58,.87,1,1,1,.88,1]
]
const stageDescriptions=['Flute and sustained strings.','The harp enters with a soft drum pulse.','Short bows join the rhythm.',
   'The horn enters behind the flute.','Stronger drums and brass build tension.','Horn calls, soaring violins and a driving drum roll.']
// Under the Rowan · an original D Dorian score. Each character is an eighth
// note in 6/8. A dash sustains the preceding note and a dot leaves space.
const musicScore=(()=>{
 const beat=60/76, bar=beat*2
 const scale='123456789abc'
 const pitches=[62,64,65,67,69,71,72,74,76,77,79,81]
 const chords={
  d:[38,45,50,53,57,62,65], g:[43,50,55,59,62,67,71],
  c:[36,43,48,52,55,60,64], a:[45,52,57,60,64,69,72],
  f:[41,48,53,57,60,65,69], e:[40,47,52,55,59,64,67],
  b:[47,50,55,59,62,67,71]
 }
 // Bass, woodwind and horn lines share a bar boundary, never a playback restart.
 const phrases=[
  ['ddcg fgca','...... ...135 4--32- 1--.24 5-37-- 6--54- 2---.. ...42-', '1----- ...3-- 2--4-- 4----- 3---5- 4----- 2---.. 5--7--'],
  ['dfcg dage','1--35- 7--.53 4-23-4 6---.. 5-31-- 2-57-- 6--.42 2---..','1---.. 3--5-- 4----- 4--2-- 1----- ...2-- 4----- 2--4--'],
  ['fgda fcge','...578 9--86- 8---75 7---.. 5-78-- 9-754- 6--5-4 2---..','3----- 4--6-- 5----- 2--5-- 3----- ...4-- 4--6-- 4---..'],
  ['dgca fbgd','3--.45 6--862 4-27-- 5--.75 3-57-- 6--54- 2--4-- 1-----','1--3-- 4----- 2----- 5--7-- 5----- 4--2-- 4----- 1---..'],
  ['dcgf dace','...... .245-7 6-4.24 5--.3- 1-35-8 7--.52 4---.. 2--4--','5----- 4--2-- 4--6-- 5----- 3--1-- 2----- 4----- ...2--'],
  ['fgda cgdd','5--.78 9-86-- 8-537- 5---.. 4-23-4 6--.42 1----- ......','3---5- 4----- 3--1-- 2----- 4--2-- 4--6-- 5--3-- 1-----']
 ]
 const bars=[]
 // Wave 5 follows the harmony at any entry point. The violin climbs above
 // the flute while the horn answers in short calls on the two strong beats.
 const calls={
  d:[62,69,74],g:[67,71,74],c:[60,67,72],a:[64,69,72],
  f:[65,69,72],e:[64,67,71],b:[62,67,71]
 }
 for(const [harmony,flute,horn] of phrases){
  const lead=flute.split(' '),answer=horn.split(' ')
  for(const [i,key] of [...harmony.replaceAll(' ','')].entries()){
   const n=bars.length,notes=[],chord=chords[key]
   function add(part,pitch,start,length,level,finale=false){
    notes.push({part,pitch,time:start*beat/3,length:length*beat/3,level,finale})
   }
   function line(text,part,octave,level){
    for(let j=0;j<6;j++){
     const degree=scale.indexOf(text[j])
     if(degree<0)continue
     let len=1
     while(text[j+len]==='-')len++
     add(part,pitches[degree]+octave,j,len-.08,level*(j%3===0?1:.85))
    }
   }
   line(lead[i],'flute',0,.21)
   line(answer[i],'horn',-12,.23)
   // Leave space at the end of a phrase for the harp's resonance.
   const picking=[[1,2,4,5,3,-1],[2,-1,3,4,6,5],[1,3,4,6,-1,4],[2,4,-1,5,3,-1]]
   picking[(n+Math.floor(n/16))%4].forEach((k,j)=>{
    if(k>=0)add('harp',chord[k],j+(j%3)*.018,5.4,[.35,.22,.2,.29,.19,.18][j])
   })
   add('cello',chord[0],0,6,.27)
   add('violin',chord[3]+12,.04,5.95,.18)
   add('violin',chord[4]+(chord[4]<60?12:0),.13,5.88,.13)
   for(const j of (i===7?[0,3]:n%3?[0,2,3,5]:[0,1,3,4,5]))
    add('bow',chord[j===0?0:j===3?2:1],j,.95,j%3===0?.37:.23)
   add('drum',0,0,4.5,.52)
   if(i!==7)add('drum',0,3,3,.29)
   add('snare',0,3,1.8,.16)
   if(i===3||i===7)for(const j of [4.5,5,5.5])add('snare',0,j,.8,.04+(j-4)*.06)
   for(const j of [1,2,4,5])add('jingle',0,j,.9,j%3===2?.081:.044)
   const [low,mid,high]=calls[key]
   function finale(part,pitch,start,length,level){
    add(part,pitch,start,length,level,true)
   }
   if(i%4===0||i===6){
    finale('horn',low,0,1.65,.31)
    finale('horn',low,2,.78,.23)
    finale('horn',mid,3,2.8,.29)
   }else if(i%4===1||i===7){
    finale('horn',high-12,0,4.6,.32)
   }
   if(i===7){
    finale('violin',high,0,5.85,.31)
   }else{
    const ascent=i%2===0
    finale('violin',ascent?mid:high,0,2.85,.28)
    finale('violin',ascent?high:mid,3,1.8,.32)
    finale('violin',ascent?mid:low+12,5,.9,.22)
   }
   // Offset the extra strokes from the main drums and short bows.
   for(const j of [1.5,2.5,4.5,5.5])
    finale('bow',chord[j<3?2:1],j,.46,j%3===1.5 ? .25 : .17)
   finale('drum',0,2.5,2.3,.48)
   finale('snare',0,0,1.5,.26)
   for(const j of (i%4===3?[3.5,4,4.5,5,5.5]:[2,4.5,5]))
    finale('snare',0,j,.68,.09+j*.022)
   bars.push(notes)
  }
 }
 return {beat,bar,bars,divisions:6,room:.3}
})()
return {musicParts,musicStages,musicScore,stageDescriptions}
})()
