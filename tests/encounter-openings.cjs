// Paired comparison, held to the same Mage and three physical sites per zone.
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {Simulation,GameConfig}=require('./engine.cjs').previewEngine()
const {geometry,plan,play,zones}=require('./causeway-placement.cjs')
const openings={
 GA:['fort','archer','spire'],GS:['fort','spire','archer'],
 AA:['archer','archer','spire'],SS:['spire','spire','archer'],AS:['archer','spire','fort']
}
const encounters=['control','flood','legion']
function compare(day){
 const g=Simulation.createGame(day,2,2,{family:'causeway'}),geo=geometry(g)
 const plans=zones.map(zone=>{
  const setup=plan(g,geo,zone)
  return {...setup,sites:setup.sites.slice(0,3),zone}
 })
 const runs=[]
 for(const encounter of encounters){
  const map=Simulation.createGame(day,2,2,{family:'causeway',encounter})
  const income=map.queues.map(q=>q.reduce((sum,id)=>sum+GameConfig.forGame(map).enemies[id][3],0))
  for(const setup of plans)for(const [pair,ids] of Object.entries(openings)){
   const waves=[]
   const life=play(day,setup,true,ids,encounter,waves)
   runs.push({encounter,zone:setup.zone,pair,life,waves,income})
  }
 }
 return {day,edge:g.entrances[0].edge,plans,runs}
}
function report(rows){
 const runs=rows.flatMap(r=>r.runs)
 for(const encounter of encounters){
  const stats={}
  for(const pair of Object.keys(openings)){
   const games=runs.filter(r=>r.encounter===encounter&&r.pair===pair)
   stats[pair]={wins:games.filter(r=>r.life>0).length,perfect:games.filter(r=>r.life===10).length,
    lives:(games.reduce((n,r)=>n+r.life,0)/games.length).toFixed(2),
    ...Object.fromEntries(zones.map(z=>[z,games.filter(r=>r.zone===z&&r.life===10).length]))}
  }
  console.log(encounter,rows.length,'seeds')
  console.table(stats)
 }
}
module.exports={openings,encounters}
if(require.main===module&&!isMainThread){
 for(const day of workerData)parentPort.postMessage(compare(day))
}else if(require.main===module){
 const count=Number(process.argv[2]??48),file=process.argv[3]
 assert.ok(Number.isSafeInteger(count)&&count>0)
 const rows=[],size=Math.min(count,6,require('node:os').availableParallelism())
 for(let i=0;i<size;i++){
  const days=[]
  for(let j=i;j<count;j+=size)days.push(20812+j)
  const worker=new Worker(__filename,{workerData:days})
  worker.on('message',row=>{
   rows.push(row)
   if(rows.length%6===0)console.log(rows.length,'seeds complete')
   if(rows.length===count){
    rows.sort((a,b)=>a.day-b.day)
    assert.equal(new Set(rows.map(r=>r.day)).size,count)
    if(file)require('node:fs').writeFileSync(file,JSON.stringify(rows))
    report(rows)
   }
  })
 }
}
