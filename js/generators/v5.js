// Preserve v4 geography and encounters in the two established biomes.
(()=>{
 const threat={golem:24,elite_golem:36,berserker:9,elite_berserker:14}
 const cost=id=>threat[id]??Releases.generators.get(4).balance.cost(id)
 const weights={goblin:2,wolf:6,guard:6,wisp:2,ogre:1,berserker:4}
 const exclusive={
  awakening:{lead:'golem',group:2,spacing:[1.1,1,.9],caps:[1,2,4,5,7],champions:[1,2,2],
   escorts:['wisp','wolf','goblin']},
  reivers:{lead:'berserker',group:4,spacing:[.9,.75,.6],escorts:['wolf','guard','goblin']}
 }
 function plan(day,options){
  const candidates=compatibleV5(options)
  if(!candidates.length)throw RangeError('Unsupported v5 battlefield')
  const stream=Releases.generators.get(2).streams(day)
  const biome=stream('v5/biome').pick(candidates)
  if(biome!=='highlands')return {...options,biome}
  const family=options.family||stream('v5/family').pick(Object.keys(highlandsV5.families))
  const roll=stream('v5/encounter').int(1,100)
  const encounter=options.encounter||(roll<=35?'mixed':roll<=70?'reivers':roll<=85?'siege':'awakening')
  const edge=options.edge||stream('edge').pick(previewV2.edges)
  return {biome,family,encounter,stream,edge}
 }
 function battle(stream,encounter){
  const {waveTools:{weighted,population,build},balance}=Releases.generators.get(4)
  const profile=exclusive[encounter]??balance.profiles[encounter]??{}
  const pool=profile.escorts?Object.fromEntries(profile.escorts.map(id=>[id,weights[id]])):weights
  const size=weighted(stream('size'),[2,3,4,5],n=>[10,35,40,15][n-2])
  // The two exclusive encounters have just three eligible escort species.
  const count=profile.escorts?Math.min(size,1+profile.escorts.length):size
  const {enemies}=Releases.rulesets.get(5)
  for(let attempt=0;attempt<64;attempt++){
   const draw=key=>stream('v5/'+encounter+'/'+attempt+'/'+key)
   const ids=population(draw,pool,profile.lead,count)
   const script=build(draw,ids,profile,enemies,1,cost)
   if(script)return {...script,lead:profile.lead,encounter,
    encounterName:highlandEncounters[encounter]??profile.name??null,modifiers:[]}
  }
  throw Error('No valid Highlands population for '+encounter)
 }
 function generate(day,options={}){
  const selection=plan(day,options)
  if(selection.biome!=='highlands')return Releases.generators.get(4)(day,selection)
  const {family,encounter,stream,edge}=selection
  const map={...HighlandsV5.generate(stream,family,edge),...battle(stream,encounter)}
  return {...map,...BattlefieldNames.select(map,key=>stream('v5/'+family+'/'+key))}
 }
 generate.prepare=async(day,options={})=>{
  await Promise.all([Releases.generators.ensure(2),Releases.generators.ensure(4),Releases.rulesets.ensure(5)])
  const selection=plan(day,options)
  if(selection.biome!=='highlands')await Releases.generators.get(4).prepare(day,selection)
 }
 generate.balance={cost,weights,exclusive,plan,battle}
 Releases.generators.register(5,generate)
})()
