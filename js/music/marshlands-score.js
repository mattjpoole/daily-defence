musicScores.marshlands=(()=>{
// The Sunken Road · D minor, 4/4. The reeds leave room for echoes across
// the water. The pulse underneath moves from displaced steps to a march.
const musicParts=[
 ['Pizzicato','bass'],['Reeds','bassoon','flute'],['Strings','violin','cello'],
 ['Footsteps','drum','snare','gong'],['Short bows','bow'],['Horn','horn'],
 ['Finale','horn','violin','bow','snare','gong']
]
const musicStages=[
 ['Planning',0,1,.72,0,0,0,0],
 ['Wave 1',.85,.98,.78,0,0,0,0],
 ['Wave 2',.9,.96,.83,.6,0,0,0],
 ['Wave 3',.91,.86,.88,.74,.28,.37,0],
 ['Wave 4',.94,.85,.96,.94,.74,.72,0],
 ['Wave 5',1,.86,1,1,1,.75,1]
]
const stageDescriptions=[
 'Bassoon and low strings. A flute answers across the water.',
 'Plucked double bass marks the first steps.',
 'A muffled drumbeat emerges beneath the road.',
 'Short cello strokes answer the distant horn.',
 'The marching rhythm closes in.',
 'A gong, massed horns and rising violins signal the last stand.'
]
const musicScore=(()=>{
 const beat=60/92,bar=beat*4,unit=beat/2,bars=[]
 const scale=[50,52,53,55,57,58,60,62,64,65,67,69]
 // Root, fifth, upper strings and brass call. Keep the shared D sounding
 // over changes of bass, then lean on E flat before the final return.
 const chords={
  d:[38,45,57,65,62],b:[34,41,53,62,58],g:[31,38,58,62,55],
  a:[33,40,60,64,57],f:[41,48,57,60,53],c:[36,43,55,64,60],
  s:[33,40,57,62,57],n:[39,46,58,67,63]
 }
 // Eight eighth notes per cell. A dash extends the note, a dot rests.
 const phrases=[
  ['ddbg dcgs','....1-2- 3---21.. 6--5-31- 4-----.. ..5-3-21 2--4-7-- 6-54-3.. 2-----..'],
  ['dbfc ggad','1--35-.. 6---5-3- 5--37--- 4---2-.. ...46-54 1---4-3- 2-57-542 1-------'],
  ['fgbd cfga','3--5-78- 6---4-1- 3-16---5 5---3-.. ..245-7- 8--75-3- 4-61-4-- 5-----..'],
  ['dbgc dngs','..1-3-5- 6-53-1.. 4---6-54 2--47--- 5--31--- ....6-4- 1-46-541 2---5-..'],
  ['ggdb fcsa','4---1-.. ..46-54- 3---215- 6---3-.. 5-37-53- 4--2-47- 8---5-.. 7--52---'],
  ['dbgf gnsd','1-35-8-- 6---5-31 4--61-4- 5-37-53- 4---6-54 6-4---.. 5--2-5-- 1-----..']
 ]
 for(const [harmony,melody] of phrases){
  const cells=melody.split(' ')
  for(const [i,key] of [...harmony.replace(' ','')].entries()){
   const [root,fifth,inner,top,call]=chords[key],notes=[]
   function add(part,pitch,start,duration,level,finale=false){
    notes.push({part,pitch,time:start*unit,length:duration*unit,level,finale})
   }
   const text=cells[i]
   for(let j=0;j<8;j++){
    if(!Number(text[j]))continue
    let end=j+1
    while(text[end]==='-')end++
    add('bassoon',scale[Number(text[j])-1],j,end-j-.12,j%2 ? .205:.245)
   }
   if(i%2===1){
    add('flute',top+12,4.5,1.4,.093)
    add('flute',inner+12,6,1.9,.119)
   }
   add('cello',root<36?root+12:root,0,7.95,.33)
   add('cello',fifth+12,.12,7.83,.156)
   add('violin',inner,.21,7.79,.128)
   add('violin',top,i%2?0:3.5,i%2?7.9:4.5,.115)
   add('bass',root,0,3.6,.44)
   add('bass',fifth,3.5,1.6,.27)
   if(i!==7)add('bass',root,6,1.9,.32)
   add('drum',0,0,4,.56)
   add('drum',0,4,3.8,.45)
   add('snare',0,2,1.1,.105)
   add('snare',0,6,1.2,.152)
   if(i%4===3)add('drum',0,7,2.4,.34)
   if(i===2)add('gong',0,0,8,.095)
   for(const j of [0,1.5,3,4,5.5,7])
    add('bow',j%4===0?root+12:fifth,j,.88,j%4===0 ? .31:.21)
   if(i%4!==1){
    add('horn',call,0,i%2?3.6:6,.24)
    if(i%2)add('horn',fifth+12,4,3.8,.225)
   }
   if(i%4===0)add('gong',0,0,9,.27,true)
   for(const j of [0,3,4,6]){
    add('horn',j===3?call:fifth+12,j,j===0?2.6:j===3 ? .84:1.72,.23,true)
    add('bow',root+12,j+.5,.43,.23,true)
   }
   for(const [j,pitch] of [inner+12,top+12,inner+12,call+12].entries())
    add('violin',pitch,j*2,1.96,.22+j*.024,true)
   for(const j of (i%2?[1,2.5,3,5,6.5,7,7.5]:[1,3,5,7]))
    add('snare',0,j,.75,.119+j*.012,true)
   bars.push(notes)
  }
 }
 return {beat,bar,bars,divisions:8,room:.48}
})()
return {musicParts,musicStages,musicScore,stageDescriptions}
})()
