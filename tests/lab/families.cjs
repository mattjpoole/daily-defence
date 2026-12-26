const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const runtime=require('../engine.cjs').previewEngine()
const {Simulation:S}=runtime
const {geometry,plan,play}=require('../causeway-placement.cjs')
const {run}=require('./reedwatch.cjs')
const families=['causeway','longroad','choke','classic']

function compare(day){
 const rows=[]
 let queues
 for(const family of families){
  const g=S.createGame(day,2,3,{family})
  if(g.biome==='marshlands'){
   queues??=g.queues
   assert.deepEqual(g.queues,queues)
  }else assert.deepEqual(g.queues,runtime.GameMap.daily(day,1).queues)
  const geo=geometry(g),setup=plan(g,geo,'entrance')
  setup.sites=setup.sites.slice(0,3)
  const ga=play(day,setup,true,['fort','archer','spire'],g.encounter,null,{runtime,ruleset:3,family})
  const reed=run(day,{family})
  const common=run(day,{family,aiming:'cluster'})
  const distributed=run(day,{family,aiming:'cluster',fortFirst:true})
  assert.deepEqual(distributed.sites,common.sites)
  const reach=S.stats(g,'archer').reach
  const idle=g.pads.filter(([x,y])=>g.route.slice(1).every(([u,v],i)=>{
   const [a,b]=g.route[i]
   return Math.hypot(Math.max(0,Math.min(a,u)-x,x-Math.max(a,u)),Math.max(0,Math.min(b,v)-y,y-Math.max(b,v)))>reach
  })).length
  rows.push({day,family,name:g.name,edge:g.entrances[0].edge,encounter:g.encounter,length:geo.length,
   idle,ga,reed:reed.life,common:common.life,distributed:distributed.life,gaSites:[...setup.sites,setup.hero],reedSites:reed.sites})
 }
 return rows
}
if(!isMainThread){
 for(const day of workerData)parentPort.postMessage(compare(day))
}else if(require.main===module){
 const count=Number(process.argv[2]??120),file=process.argv[3],first=Number(process.argv[4]??20812)
 assert.ok(Number.isSafeInteger(count)&&count>0&&Number.isSafeInteger(first))
 const size=Math.min(count,6,require('node:os').availableParallelism()),rows=[]
 for(let i=0;i<size;i++){
  const days=[]
  for(let j=i;j<count;j+=size)days.push(first+j)
  const worker=new Worker(__filename,{workerData:days})
  worker.on('message',batch=>{
   rows.push(...batch)
   if(rows.length%60===0)console.log(rows.length/families.length,'seeds complete')
   if(rows.length===count*families.length){
    rows.sort((a,b)=>a.day-b.day||families.indexOf(a.family)-families.indexOf(b.family))
    if(file)require('node:fs').writeFileSync(file,JSON.stringify(rows))
    for(const family of families){
     const maps=rows.filter(r=>r.family===family)
     console.log(family,'avg length',maps.reduce((s,r)=>s+r.length,0)/count)
     for(const key of ['ga','reed','common','distributed']){
      const scores=maps.map(r=>r[key])
      console.log(key,{wins:scores.filter(n=>n>0).length,perfect:scores.filter(n=>n===10).length,
       lives:scores.reduce((a,b)=>a+b,0)/count})
     }
    }
   }
  })
 }
}
module.exports={compare}
