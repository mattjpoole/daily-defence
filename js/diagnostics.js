// A bounded local diagnostic journal. No network calls and no per-frame writes.
const GameplayLog=(()=>{
 const key='ddGameplayLog',limit=500
 function snapshot(g,selection=null){
  if(!g)return null
  return {day:g.day,generatorVersion:g.generatorVersion??1,rulesetVersion:g.rulesetVersion??1,map:g.name,practice:!!g.practice,wave:g.wave+1,stage:g.stage,
   time:Math.round(g.time*100)/100,gold:g.gold,life:g.life,kills:g.kills,points:g.points,
   ...(g.encounter?{encounter:g.encounter,edge:g.entrances[0].edge,biome:g.biome,family:g.family}:{}),
   selection,hero:g.hero,heroSite:g.spot,
   towers:g.pads.map((_,site)=>{
    const t=g.buildings[site]
    return t?{id:t.id,level:t.level}:null
   })}
 }
 function create({read=()=>localStorage.getItem(key),write=value=>localStorage.setItem(key,value),
   emit=entry=>console.info('[Daily Defence]',entry),now=()=>new Date().toISOString(),capacity=limit}={}){
  let entries=[],dropped=0,persistent=true
  try{
   const saved=JSON.parse(read()||'null')
   if(Array.isArray(saved?.entries)){
    entries=saved.entries.slice(-capacity)
    dropped=(Number.isSafeInteger(saved.dropped)?saved.dropped:0)+saved.entries.length-entries.length
   }
  }catch{persistent=false}
  function record(event,state,details={}){
   const entry={at:now(),event,state,details}
   entries.push(entry)
   if(entries.length>capacity){entries.shift();dropped++}
   try{write(JSON.stringify({entries,dropped}));persistent=true}catch{persistent=false}
   try{emit(entry)}catch{} // Diagnostics must never interrupt gameplay.
   return entry
  }
  function action(g,selection,name,details,execute){
   const before=snapshot(g,selection)
   const outcome=execute()
   record('action',snapshot(g,selection),{name,...details,before,success:outcome.success,
    ...(outcome.success?{}:{reason:outcome.reason})})
   return outcome
  }
  function report(context,state){
   return JSON.stringify({format:'daily-defence-gameplay-log-v1',exportedAt:now(),context,
    retention:capacity,dropped,persistent,currentState:state,entries},null,2)
  }
  return {record,action,report}
 }
 return {create,snapshot}
})()
