const EncountersV2=(()=>{
 // Design points approximate the burden of health and movement together.
 // Bounties are pinned to ruleset v2 for planning only. Combat awards the gold.
 const points={goblin:5,wolf:8,guard:12,wisp:10,ogre:48}
 const bounty={goblin:5,wolf:6,guard:9,wisp:8,ogre:25}
 // [minimum bounty, maximum bounty, maximum points]
 const budgets=[[46,54,70],[75,87,114],[112,130,171],[163,181,241],[242,264,382]]
 function build(profile,stream){
  const rng=key=>stream(profile.id+'/'+key)
  const pressure=rng('pressure').int(1,3)
  const waves=[],queues=[]
  for(const [i,[low,high,limit]] of budgets.entries()){
   const mix=rng('composition/'+i),order=rng('spawn/'+i)
   const {lead,support}=profile
   const mixPool=profile.pools?.[i]
   const ids=[]
   let gold=0,cost=0
   function add(id){
    ids.push(id)
    gold+=bounty[id]
    cost+=points[id]
   }
   if(i===4){add('ogre');add('ogre')}
   // Pay for guaranteed escorts before allocating the remaining bounty.
   for(const [id,count] of Object.entries(profile.escorts?.[i]??{})){
    for(let j=0;j<count;j++)add(id)
   }
   // Reserve a themed core, then spend the remaining budget on the escort.
   const target=i===pressure?high:mix.int(low,high)
   if(mixPool){
    for(const id of mixPool)add(id)
   }else{
    const share=i===pressure?85:mix.int(48,74)
    const core=Math.floor((target-gold)*share/100/bounty[lead])
    for(let j=0;j<core;j++)add(lead)
   }
   const candidates=mixPool??[lead,...support[i]]
   while(gold<target){
    const pool=candidates.filter(id=>gold+bounty[id]<=high&&cost+points[id]<=limit)
    if(!pool.length)break
    add(mix.pick(pool))
   }
   if(gold<low||gold>high||cost>limit)throw new Error('Invalid wave budget')
   const wave={}
   for(const id of ids)wave[id]=(wave[id]??0)+1
   // Keep the ruleset spawn cadence. Consecutive enemies form packs or columns.
   const remaining={...wave},queue=[]
   function take(id,count){
    for(let n=0;n<count&&remaining[id]>0;n++){queue.push(id);remaining[id]--}
   }
   if(mixPool){
    for(const id of ids)if(id!=='ogre')queue.splice(order.int(0,queue.length),0,id)
   }
   while(lead&&remaining[lead]){
    const group=profile.groups[i]
    take(lead,order.int(group[0],group[1]))
    const escort=support[i].filter(id=>remaining[id])
    if(escort.length)take(order.pick(escort),order.int(1,3))
   }
   while(queue.length<ids.length-(remaining.ogre??0)){
    take(order.pick(support[i].filter(id=>remaining[id])),1)
   }
   if(remaining.ogre){
    queue.splice(order.int(1,Math.floor(queue.length/2)),0,'ogre')
    queue.splice(order.int(Math.ceil(queue.length/2),queue.length),0,'ogre')
   }
   waves.push(wave)
   queues.push(queue)
  }
  return {waves,queues,modifiers:[]}
 }
 function generate(biome,family,stream,override){
  const compatible=biome.encounters.filter(e=>e.families.includes(family.id))
  let selected
  if(override==='mixed'||(!override&&stream('encounter/chance').random()>=biome.encounterChance))selected=biome.mixed
  else if(override)selected=compatible.find(e=>e.id===override)
  else{
   let roll=stream('encounter').int(1,compatible.reduce((n,e)=>n+e.weight,0))
   selected=compatible.find(e=>(roll-=e.weight)<=0)
  }
  if(!selected)throw new RangeError('Unsupported encounter')
  const data=selected.generate?selected.generate(stream):build(selected,stream)
  return {...data,encounter:selected.id,encounterName:selected.name}
 }
 return {generate}
})()
