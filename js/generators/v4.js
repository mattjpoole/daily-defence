(()=>{
 // All biomes use the same population, budgeting and spawn rules.
 const mixedChance={woodland:.25,marshlands:.4}
 const affinities={
  woodland:{goblin:6,wolf:6,guard:3,wisp:1,ogre:1,bat:3},
  marshlands:{goblin:1,wolf:3,guard:6,wisp:6,ogre:3,bat:3}
 }
 const profiles={
  raiders:{name:'The Thornwood Raiders',biome:'woodland',lead:'goblin',group:5,spacing:[.85,.65,.42]},
  court:{name:'The Lantern Court',biome:'woodland',lead:'wisp',group:3,spacing:[.90,.70,.52]},
  flood:{name:'The Flood Pack',biome:'marshlands',lead:'wolf',group:7,spacing:[.90,.75,.60]},
  legion:{name:'The Drowned Legion',biome:'marshlands',lead:'guard',group:4,spacing:[.95,.85,.70]},
  swarm:{name:'The Night Swarm',lead:'bat',group:6,spacing:[.85,.70,.48]},
  siege:{name:'The Siege Breakers',lead:'ogre',group:1}
 }
 const points={goblin:5,wolf:8,guard:12,wisp:10,ogre:48,bat:8}
 // Minimum gold, maximum gold, threat cap, elite chance.
 const budgets=[[46,54,70,0],[75,87,114,0],[112,130,171,.05],[163,181,241,.10],[242,264,382,.15]]
 const species=id=>id.replace(/^elite_/,'')
 const cost=id=>Math.round(points[species(id)]*(id.startsWith('elite_')?1.5:1))
 function weighted(rng,ids,weight){
  let roll=rng.random()*ids.reduce((n,id)=>n+weight(id),0)
  return ids.find(id=>(roll-=weight(id))<0)
 }
 const woodlandFamilies=['classic','clearing','edge']
 function woodlandLayout(map,family,stream){
  if(family==='classic')return map
  const {int}=stream('woodland/'+family)
  let route,pads
  const terrain={bridges:[]}
  if(family==='clearing'){
   // Two approaches around an open glade. Keep the southern gap free.
   const a=int(72,86),b=int(270,292),top=int(50,59),start=int(163,187),end=int(186,212)
   route=[[-10,start],[a,start],[a,top],[b,top],[b,end],[370,end]]
   pads=[[a-38,start-39],[a+37,start+11],[a-38,top+24],[a+44,top+40],
    [int(192,214),top-30],[b-41,top+48],[b+44,top+36],[b-40,end-26]]
   terrain.glade={left:a+20,right:b-20,top:top+20,bottom:Math.max(start,end)+15}
  }else{
   // All sites sit inside the perimeter, including both outer turns.
   const top=int(55,70),right=int(354,370),bottom=int(212,228)
   route=[[-10,top],[right,top],[right,bottom],[54,bottom]]
   pads=[[int(43,57),top+40],[int(113,139),top+42],[int(215,242),top+40],
    [right-43,top+36],[right-43,bottom-62],[right-95,bottom-39],
    [int(180,200),bottom-39],[int(111,125),bottom-44]]
  }
  const entrances=[{position:route[0],edge:'west',flag:[10,route[0][1]],routeIndex:0}]
  return {...map,family,route,routes:[route],entrances,keep:route.at(-1),pads,terrain,random:stream('scenery').random}
 }
 function layout(options){
  const {encounter}=options
  if(encounter&&encounter!=='mixed'&&!Object.hasOwn(profiles,encounter))throw RangeError('Unsupported encounter')
  const home=profiles[encounter]?.biome
  if(home&&options.biome&&home!==options.biome)throw RangeError('Unsupported biome')
  const woodland=woodlandFamilies.includes(options.family)
  const biome=options.biome||home
  if(woodland&&biome&&biome!=='woodland')throw RangeError('Unsupported biome')
  // Let v2 apply its normal Woodland unreachable-site retry even on a forced Classic day.
  return {...options,biome:woodland?'woodland':biome,family:woodland?undefined:options.family,encounter:'mixed'}
 }
 function population(stream,weights,lead,size){
  const rng=stream('population'),ids=lead?[lead]:[]
  while(ids.length<size){
   const pool=Object.keys(weights).filter(id=>!ids.includes(id))
   ids.push(weighted(rng,pool,id=>weights[id]))
  }
  return ids
 }
 // Split the signature units into parties, with an elite heading each party
 // where possible. Escort units travel between parties, never as a final boss.
 function parties(queue,lead,group,rng){
  const elite=queue.filter(id=>id==='elite_'+lead)
  const ordinary=queue.filter(id=>id===lead)
  const escorts=queue.filter(id=>species(id)!==lead)
  const total=elite.length+ordinary.length
  const count=Math.min(total,Math.max(2,elite.length,Math.ceil(total/group)))
  const ordered=[]
  for(let j=0;j<count;j++){
   const remaining=count-j
   const size=Math.ceil((ordinary.length+elite.length)/remaining)
   if(j){
    const gap=Math.ceil(escorts.length/remaining)
    for(let i=0;i<gap;i++)ordered.push(...escorts.splice(rng.int(0,escorts.length-1),1))
   }
   ordered.push(elite.pop()??ordinary.pop())
   ordered.push(...ordinary.splice(0,size-1))
  }
  return ordered
 }
 function build(stream,ids,profile,enemies,ogreLimit,threatCost=cost){
  const {lead,group}=profile
  const waves=[],queues=[],intervals=[],unseen=new Set(ids)
  const pressure=stream('pressure').int(1,3)
  for(const [i,[low,high,limit,chance]] of budgets.entries()){
   const mix=stream('mix/'+i),elite=stream('elite/'+i),order=stream('order/'+i)
   const signature=lead&&lead!=='ogre'&&i>=2
   const allowOgre=signature?i===3:i>=(lead==='ogre'?1:2)
   const eligible=ids.filter(id=>id!=='ogre'||allowOgre)
   const target=i===pressure?high:mix.int(low,high)
   const cap=profile.caps?.[i]
   // When the lead is capped, escorts alone must be able to finish the wave.
   const fillers=cap||signature&&profile.escorts?eligible.filter(id=>id!==lead):eligible
   // Reserve enough threat for the cheapest legal finish at each bounty.
   // In particular a second Ogre can otherwise crowd out the entire escort.
   const reserve=Array(high+1).fill(0)
   for(let n=low-1;n>=0;n--){
    reserve[n]=Infinity
    for(const id of fillers){
     const next=n+enemies[id][3]
     if(next<=high)reserve[n]=Math.min(reserve[n],threatCost(id)+reserve[next])
    }
   }
   const queue=[]
   let gold=0,threat=0,ogres=0,leaders=0
   function fits(id){
    if(cap&&species(id)===lead&&leaders>=cap)return false
    const next=gold+enemies[id][3]
    return next<=high&&threat+threatCost(id)+reserve[next]<=limit
   }
   function add(id,promote=false){
    if(id==='ogre')ogres++
    const variant='elite_'+id
    const canPromote=id!=='ogre'||(lead==='ogre'&&i===4&&!queue.includes(variant))
    if((signature?promote:elite.random()<chance)&&canPromote&&fits(variant))id=variant
    if(cap&&species(id)===lead)leaders++
    queue.push(id)
    gold+=enemies[id][3]
    threat+=threatCost(id)
   }
   if(signature&&i===3&&ids.includes('ogre')){
    if(!fits('ogre'))return null
    add('ogre')
   }
   if(i===4)for(const id of unseen){
    if(!fits(id))return null
    add(id)
   }
   if(signature){
    // Spend a growing share on the named threat. The same budgets pay for
    // every promotion, with no extra enemies inserted after generation.
    const escortGold=gold
    const minimum=target*[.55,.65,.75][i-2]
    const champions=(profile.champions??[1,2,4])[i-2]
    for(let j=0;gold-escortGold<minimum&&fits(lead);j++)add(lead,j<champions)
   }else if(lead&&eligible.includes(lead)&&!queue.some(id=>species(id)===lead)&&fits(lead))add(lead)
   while(gold<target){
    // Keep enough escorts between Highlands parties after the lead allocation.
    const pool=(signature&&profile.escorts?fillers:eligible).filter(id=>(id!=='ogre'||(!signature&&ogres<ogreLimit))&&fits(id))
    if(!pool.length)break
    add(weighted(mix,pool,id=>!signature&&id===lead?(i===pressure?6:3):1))
   }
   if(gold<low)return null
   const wave={},ordered=signature?parties(queue,lead,group,order):[]
   for(const id of queue){
    wave[id]=(wave[id]??0)+1
    unseen.delete(species(id))
   }
   // Draw packs from the remaining queue without changing the wave budget.
   while(!signature&&queue.length){
    const id=species(order.pick(queue))
    const count=order.int(1,id===lead?group:2)
    for(let n=0;n<count;n++){
     const j=queue.findIndex(unit=>species(unit)===id)
     if(j<0)break
     ordered.push(queue.splice(j,1)[0])
    }
   }
   if(lead==='ogre'&&i>=2){
    const index=ordered.findIndex(id=>species(id)==='ogre')
    if(index>=0)ordered.splice(Math.floor(ordered.length*.65),0,...ordered.splice(index,1))
   }
   waves.push(wave)
   queues.push(ordered)
   const pace=signature?profile.spacing[i-2]:1
   intervals.push(stream('spacing/'+i).int(95,105)/100*pace)
  }
  return {waves,queues,intervals,population:ids}
 }
 function generate(day,options={}){
  const ogreLimit=options.ogreLimit??1
  if(![1,2].includes(ogreLimit))throw RangeError('Expected an Ogre limit of 1 or 2')
  const terrain=Releases.generators.get(2)
  const base=terrain(day,layout(options))
  const stream=terrain.streams(day)
  const map=base.biome==='woodland'
   ?woodlandLayout(base,options.family||stream('family').pick(woodlandFamilies),stream):base
  const compatible=Object.keys(profiles).filter(k=>!profiles[k].biome||profiles[k].biome===map.biome)
  const encounter=options.encounter||(stream('encounter/chance').random()<mixedChance[map.biome]?'mixed':stream('encounter').pick(compatible))
  const profile=profiles[encounter]??{}
  const size=weighted(stream('size'),[2,3,4,5],n=>[10,35,40,15][n-2])
  const {enemies}=Releases.rulesets.get(4)
  for(let attempt=0;attempt<64;attempt++){
   const draw=key=>stream('v4/'+encounter+'/'+attempt+'/'+key)
   const ids=population(draw,affinities[map.biome],profile.lead,size)
   const battle=build(draw,ids,profile,enemies,ogreLimit)
   if(!battle)continue
   Object.assign(map,battle,{encounter,encounterName:profile.name??null,lead:profile.lead})
   return {...map,...BattlefieldNames.select(map,stream)}
  }
  throw Error('No valid population for day '+day)
 }
 generate.prepare=async(day,options={})=>{
  await Promise.all([Releases.generators.ensure(2),Releases.rulesets.ensure(4)])
  await Releases.generators.get(2).prepare(day,layout(options))
 }
 generate.balance={affinities,budgets,profiles,cost}
 generate.waveTools={weighted,population,build}
 Releases.generators.register(4,generate)
})()
