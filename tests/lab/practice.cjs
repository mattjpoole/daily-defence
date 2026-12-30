// Run from the repository root. One worker owns a day's independent histories.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {writeFileSync}=require('node:fs')
const {practice,profiles,preferences}=require('./player.cjs')
function run(day,battlefield){
 const rows=[]
 for(const profile of Object.keys(profiles))for(const pref of Object.keys(preferences)){
  const {attempts,biome,encounter,family}=practice(day,profile,pref,{battlefield})
  const first=attempts[0],lives=attempts.map(a=>a.life)
  const best=Math.max(...lives)
  rows.push({day,biome,encounter,...(battlefield?{family}:{}),
   profile,pref,first:first.life,best,
   attempts:lives.length,perfectAt:best===10?lives.length:'',lives:lives.join('/'),
   heroes:attempts.map(a=>a.hero).join('/'),seed:first.rngSeed,
   casts:first.casts,moves:first.moves.length,gold:first.gold,sales:first.sales,
   loss:first.loss,interceptions:first.moves.reduce((n,m)=>n+m.intercepted.length,0),
   damageAfterMoves:Math.round(first.moves.reduce((n,m)=>n+m.damage,0)),
   skillRanks:Object.entries(first.ranks).map(([k,v])=>k+v.join('')).join('/'),
   allSales:attempts.reduce((n,a)=>n+a.sales,0)})
 }
 return rows
}
function save(file,rows){
 const keys=Object.keys(rows[0])
 writeFileSync(file,[keys,...rows.map(r=>keys.map(k=>r[k]))].map(a=>a.join(',')).join('\n')+'\n')
}
if(!isMainThread&&workerData?.practice){
 for(const day of workerData.practice)parentPort.postMessage(run(day,workerData.battlefield))
}else if(require.main===module){
 const {positionals,values:{v5,...overrides}}=require('node:util').parseArgs({
  allowPositionals:true,options:{v5:{type:'boolean'},biome:{type:'string'},family:{type:'string'},
   edge:{type:'string'},encounter:{type:'string'}}
 })
 if(!v5&&Object.keys(overrides).length)throw Error('Battlefield overrides require --v5')
 const count=Number(positionals[0]??120),first=Number(positionals[1]??20815)
 const file=positionals[2]??(v5?'practice-v5.csv':'tests/lab/practice-goblin-days.csv')
 const n=Math.min(count,10,require('node:os').availableParallelism())
 const days=Array.from({length:count},(_,i)=>first+i)
 const rows=[]
 Promise.all(Array.from({length:n},(_,j)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{practice:days.filter((_,i)=>i%n===j),battlefield:v5?overrides:undefined}})
  w.on('message',data=>{
   rows.push(...data)
   if(rows.length%240===0)console.log(rows.length/24,'days complete')
  }).once('error',reject).once('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day)
  save(file,rows)
  console.log(rows.length,'histories',rows.reduce((n,r)=>n+r.attempts,0),'battles')
 })
}
module.exports={run,save}
