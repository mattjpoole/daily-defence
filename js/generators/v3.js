(()=>{
 // Keep v2 in charge of the daily biome, terrain, scenery and Marshlands encounters.
 const encounters=[
  {id:'raiders',name:'The Thornwood Raiders',families:['classic'],weight:1,lead:'goblin',
   groups:[[3,5],[4,7],[2,3],[2,4],[2,4]],
   escorts:[null,null,{guard:5,wolf:5},{guard:5,wolf:11},{guard:5,wolf:16}],
   support:[['wolf'],['wolf'],['wolf','guard'],['wolf','guard'],['wolf','guard']]},
  {id:'court',name:'The Lantern Court',families:['classic'],weight:1,lead:'wisp',
   groups:[[1,2],[2,3],[2,4],[3,5],[3,6]],
   support:[['goblin'],['goblin','guard'],['guard','wolf'],['guard','wolf'],['guard','wolf']]}
 ]
 function layoutOptions(options){
  if(!encounters.some(e=>e.id===options.encounter))return options
  if(options.biome&&options.biome!=='woodland')throw new RangeError('Unsupported encounter')
  return {...options,biome:'woodland',encounter:'mixed'}
 }
 function generate(day,options={}){
  const v2=Releases.generators.get(2)
  const map=v2(day,layoutOptions(options))
  const stream=v2.streams(day)
  if(map.biome==='woodland'){
   const mixed={id:'mixed',name:null,generate:()=>({waves:map.waves,queues:map.queues})}
   const biome={encounterChance:.5,mixed,encounters}
   Object.assign(map,EncountersV2.generate(biome,{id:map.family},stream,options.encounter))
  }
  return {...map,...BattlefieldNames.select(map,stream)}
 }
 generate.prepare=async(day,options={})=>{
  await Releases.generators.ensure(2)
  await Releases.generators.get(2).prepare(day,layoutOptions(options))
 }
 Releases.generators.register(3,generate)
})()
