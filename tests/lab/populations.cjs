// node tests/lab/populations.cjs [number of UTC days] [first seed] [optional Ogre cap per wave]
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {Simulation:S,Actions:A,GameMap}=require('../engine.cjs')
const {run}=require('./reedwatch.cjs')

function opening(g){
 const sites=g.pads.map((_,i)=>i).sort((a,b)=>GameMap.dist(g.pads[a],g.route[0])-GameMap.dist(g.pads[b],g.route[0]))
 const [fort,hero,spire]=sites
 assert.ok(A.selectSquad(g,'knight',['meteor','slam']).success)
 if(g.spot!==hero)assert.ok(A.moveHero(g,hero).success)
 assert.ok(A.buildTower(g,fort,'fort').success&&A.buildTower(g,spire,'spire').success)
 const lives=[]
 g.fx=null
 while(g.stage==='build'){
  A.startWave(g)
  while(g.stage==='fight')S.step(g,1)
  lives.push(g.life)
 }
 return lives
}
function compare(day,limit){
 const rows=[]
 for(const generator of limit?[4]:[3,4]){
  const g=S.createGame(day,generator,generator,{ogreLimit:limit})
  const ogres=g.queues.flat().filter(id=>id.endsWith('ogre')).length
  if(limit){
   const original=GameMap.daily(day,4)
   assert.deepEqual(g.population,original.population)
   assert.ok(g.queues.every(q=>q.filter(id=>id.endsWith('ogre')).length<=limit))
  }
  const data={day,generator,biome:g.biome,encounter:g.encounter,ogres:ogres?'Ogres':'No Ogres'}
  rows.push({...data,plan:'unchanged',lives:opening(g)})
  for(const hero of ['mage','knight','ranger']){
   const r=run(day,{generator,hero,aiming:'cluster',ogreLimit:limit})
   rows.push({...data,plan:hero,lives:r.waves.map(w=>w.life)})
  }
 }
 return rows
}
function report(rows){
 rows.sort((a,b)=>a.day-b.day)
 function summary(key,list){
  const wins=list.filter(r=>r.lives[4]>0).length
  const perfect=list.filter(r=>r.lives[4]===10).length
  const leaks=[0,1,2,3,4].map(i=>list.filter(r=>r.lives.findIndex(l=>l<10)===i).length)
  console.log([key,list.length,wins,perfect,...leaks].join('\t'))
 }
 console.log('group\truns\twins\tperfect\tfirst leak W1-W5')
 for(const v of new Set(rows.map(r=>r.generator))){
  const games=rows.filter(r=>r.generator===v)
  for(const plan of ['unchanged','mage','knight','ranger'])summary('v'+v+' '+plan,games.filter(r=>r.plan===plan))
  const active=games.filter(r=>r.plan!=='unchanged')
  for(const key of ['biome','encounter','ogres'])for(const value of new Set(active.map(r=>r[key])))
   summary('v'+v+' '+value,active.filter(r=>r[key]===value))
  const days=games.filter(r=>r.plan==='mage').map(r=>r.day)
  const best=days.map(day=>Math.max(...active.filter(r=>r.day===day).map(r=>r.lives[4]??0)))
  console.log('Any hero wins',best.filter(Boolean).length,'perfect',best.filter(n=>n===10).length,'all lost',days.filter((_,i)=>!best[i]).join(','))
 }
}
const limit=process.argv[4]===undefined?undefined:Number(process.argv[4])
if(limit!==undefined)assert.ok([1,2].includes(limit),'Choose a cap of one or two Ogres per wave')
if(!isMainThread)parentPort.postMessage(workerData.days.flatMap(day=>compare(day,workerData.limit)))
else{
 const n=Number(process.argv[2]??120),first=Number(process.argv[3]??20815)
 assert.ok(Number.isInteger(n)&&n>0&&Number.isSafeInteger(first))
 const days=Array.from({length:n},(_,i)=>first+i)
 const workers=Math.min(n,6,require('node:os').availableParallelism())
 Promise.all(Array.from({length:workers},(_,j)=>new Promise((resolve,reject)=>{
  const worker=new Worker(__filename,{workerData:{limit,days:days.filter((_,i)=>i%workers===j)}})
  worker.once('message',resolve).once('error',reject)
 }))).then(groups=>report(groups.flat()))
}
