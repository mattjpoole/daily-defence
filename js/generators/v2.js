(()=>{
 // Each label starts a fresh stream. Changing a cosmetic draw cannot shift a bend or spawn.
 function streams(day){
  return label=>{
   let h=2166136261
   for(const ch of 'v2/'+day+'/'+label)h=Math.imul(h^ch.charCodeAt(0),16777619)
   h=Math.imul(h^(h>>>16),0x7feb352d)
   h=Math.imul(h^(h>>>15),0x846ca68b)
   const random=GameMap.v1.seed(h^(h>>>16))
   const int=(min,max)=>min+Math.floor(random()*(max-min+1))
   return {random,int,pick:list=>list[int(0,list.length-1)]}
  }
 }
 // The original generator owns both Woodland layouts, reflections and scenery RNG.
 const classic=Object.freeze({id:'classic',entryCounts:[1],validate(){}})
 const woodland={id:'woodland',families:[classic]}
 const biomes=[MarshlandsV2,woodland]
 const edges=['north','east','south','west']
 function select(list,choice,rng){
  if(!list.length)throw new RangeError('No compatible layout')
  if(!choice)return rng.pick(list)
  const match=list.find(item=>item.id===choice)
  if(!match)throw new RangeError('Unsupported selection: '+choice)
  return match
 }
 function entrance({width,height},edge,rng){
  if(!edges.includes(edge))throw new RangeError('Unsupported edge: '+edge)
  const vertical=edge==='north'||edge==='south'
  const offset=rng.int(50,(vertical?width:height)-50)
  const position=vertical?[offset,edge==='north'?-10:height+10]:[edge==='west'?-10:width+10,offset]
  const flag=vertical?[offset+15,edge==='north'?30:height-3]:[edge==='west'?9:width-17,offset]
  return {edge,position,flag,routeIndex:0}
 }
 function validate(map,family){
  const {width,height,routes,entrances,keep,pads,heroStart}=map
  const inside=([x,y])=>x>=0&&x<=width&&y>=0&&y<=height
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1]
  if(!family.entryCounts.includes(entrances.length)||routes.length!==entrances.length)
   throw new RangeError('Unsupported entrance count')
  const seen=new Set()
  for(const entry of entrances){
   const path=routes[entry.routeIndex]
   if(!path||seen.has(entry.routeIndex)||path.length<2||!same(entry.position,path[0])||
    !same(path.at(-1),keep)||!inside(entry.flag))throw new Error('Invalid entrance or keep')
   seen.add(entry.routeIndex)
   for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    if(!inside(b)||same(a,b)||(a[0]!==b[0]&&a[1]!==b[1]))throw new Error('Invalid road')
   }
  }
  if(!pads[heroStart]||!pads.every(inside))throw new Error('Invalid tower or hero site')
  family.validate(map)
 }
 function biomeFor(day,options){
  if(options.biome)return options.biome
  if(options.family==='classic')return 'woodland'
  if(options.family||options.edge||(options.encounter&&options.encounter!=='mixed'))return 'marshlands'
  return streams(day)('biome').random()<.6?'marshlands':'woodland'
 }
 function generate(day,options={}){
  const stream=streams(day),bounds={width:400,height:260}
  const biome=select(biomes,biomeFor(day,options),stream('biome'))
  if(biome===woodland){
   if(options.encounter&&options.encounter!=='mixed')throw new RangeError('Unsupported encounter')
   if(options.edge&&options.edge!=='west')throw new RangeError('Classic Woodland starts in the west')
   const family=select(biome.families,options.family,stream('family'))
   const original=GameMap.daily(day,1),retry=stream('woodland/layout')
   let layout=original
   // Keep the day's original waves even if a daily site requires another Woodland layout.
   while(!options.family&&layout.pads.some(p=>CausewayV2.nearest(layout.route,p).distance>82))
    layout=GameMap.daily(retry.int(0,2932896),1)
   const entrances=layout.entrances.map((entry,routeIndex)=>({...entry,edge:'west',routeIndex}))
   const map={...layout,biome:biome.id,family:family.id,entrances,
    waves:original.waves,queues:original.queues,encounter:'mixed',encounterName:null}
   validate(map,family)
   return map
  }
  const edge=options.edge||stream('edge').pick(edges)
  const entrances=[entrance(bounds,edge,stream('entrance'))]
  const compatible=biome.families.filter(f=>f.entryCounts.includes(entrances.length))
  const family=select(compatible,options.family,stream('family'))
  const layout=family.generate({...bounds,entrances,stream})
  const map={...bounds,biome:biome.id,family:family.id,entrances,...layout,
   ...EncountersV2.generate(biome,family,stream,options.encounter),name:biome.name(stream('name'),family),random:stream('scenery').random}
  validate(map,family)
  return map
 }
 generate.prepare=async(day,options={})=>{
  if(biomeFor(day,options)==='woodland')await Releases.generators.ensure(1)
 }
 // Later catalogues can draw from the same named streams without advancing scenery.
 generate.streams=streams
 Releases.generators.register(2,generate)
})()
