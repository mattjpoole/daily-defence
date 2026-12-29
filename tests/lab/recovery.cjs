// Compare the same opening, squad, positions, training and casting policy.
// Only the purchase policy changes. No strategy gets to see the sample filter.
const assert=require('node:assert/strict')
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads')
const {GameMap}=require('../engine.cjs')
const {play}=require('./profiles.cjs')
const policies={
 fixed:{},
 fixedLive:{live:true},
 leak:{shopping:'afterLeak'},
 leakLive:{shopping:'afterLeak',live:true},
 waveTwo:{shopping:'afterOpening'},
 waveTwoLive:{shopping:'afterOpening',live:true},
 preview:{shopping:'preview'},
 previewLive:{shopping:'preview',live:true}
}
function compare(day,mode='melee'){
 const results={}
 for(const [name,options] of Object.entries(policies)){
  const r=play(day,mode,options)
  results[name]=r
  assert.equal(r.hero,results.fixed.hero)
  assert.deepEqual(r.spells,results.fixed.spells)
  if(options.shopping!=='preview')assert.deepEqual(r.orders[0],results.fixed.orders[0])
 }
 const {fixed,leak,leakLive}=results
 const first=fixed.lives.findIndex(n=>n<10)
 const through=first<0?fixed.lives.length:first+1
 assert.deepEqual(leak.lives.slice(0,through),fixed.lives.slice(0,through))
 assert.deepEqual(leakLive.orders.slice(0,through),fixed.orders.slice(0,through))
 assert.ok(leakLive.liveOrders.every(p=>p.life<10))
 return {day,firstLeak:first+1,results}
}
function report(rows){
 const summary={}
 for(const key of Object.keys(policies)){
  const list=rows.map(r=>r.results[key])
  summary[key]={wins:list.filter(r=>r.life>0).length,perfect:list.filter(r=>r.life===10).length,
   meanLives:+(list.reduce((n,r)=>n+r.life,0)/rows.length).toFixed(2),
   midWaveBuyers:list.filter(r=>r.liveOrders.length).length}
 }
 console.table(summary)
 for(let wave=0;wave<=5;wave++){
  const group=rows.filter(r=>r.firstLeak===wave)
  if(group.length)console.log('First leak',wave,'days',group.length,'recovered at break',group.filter(r=>r.results.leak.life).length,'live',group.filter(r=>r.results.leakLive.life).length)
 }
 return summary
}
module.exports={compare,policies}
if(!isMainThread&&workerData?.recovery)parentPort.postMessage(workerData.recovery.map(day=>compare(day)))
else if(require.main===module){
 const days=Array.from({length:240},(_,i)=>20815+i).filter(day=>GameMap.daily(day,4).encounter==='swarm')
 const n=Math.min(days.length,6,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,j)=>new Promise((resolve,reject)=>{
  const worker=new Worker(__filename,{workerData:{recovery:days.filter((_,i)=>i%n===j)}})
  worker.once('message',resolve).once('error',reject)
 }))).then(parts=>{
  const rows=parts.flat().sort((a,b)=>a.day-b.day)
  const summary=report(rows)
  if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],JSON.stringify({policies,summary,rows},null,2)+'\n')
 })
}
