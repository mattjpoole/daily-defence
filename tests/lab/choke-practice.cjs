// Recreate the difficult Choke subset from the matched geometry audit.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S}=require('../engine.cjs')
const {preferences,profiles,practice,attempt,layout}=require('./player.cjs')
const {read}=require('./biome-study.cjs')
const {gameOn,terrain}=require('./geometry.cjs')
const {save}=require('./practice.cjs')
function cohort(){
 const rows=read('geometry-days').filter(r=>r.family==='choke')
 const byDay=Object.groupBy(rows,r=>r.day)
 assert.equal(Object.keys(byDay).length,120)
 const days=Object.values(byDay).filter(rs=>{
  assert.deepEqual(rs.map(r=>r.pref).sort(),Object.keys(preferences).sort())
  return rs.every(r=>+r.life<10)
 })
 assert.equal(days.length,19)
 return days
}
function run(ref){
 const day=+ref[0].day,original=S.createGame(day,4,4),base=terrain(day,'choke')
 const fresh=()=>gameOn(base,original)
 const map=layout(base),rows=[]
 for(const r of ref){
  const pref=r.pref
  const check=attempt(fresh(),map,'competent',pref,0,[])
  assert.deepEqual([check.life,check.gold,check.casts,check.moves.length,original.encounter],
   [+r.life,+r.gold,+r.casts,+r.moves,r.encounter])
  for(const profile of ['adaptive','expert']){
   const {attempts}=practice(day,profile,pref,{legacySiege:true},fresh)
   const lives=attempts.map(a=>a.life)
   // Matched execution noise, but no past observations. First attempt is identical.
   const control=[lives[0]]
   for(let i=1;i<profiles[profile][0]&&control.at(-1)<10;i++){
    control.push(attempt(fresh(),map,profile,pref,i,[],{legacySiege:true}).life)
   }
   for(const trial of [lives,control]){
    assert.equal(trial.length,trial.includes(10)?trial.indexOf(10)+1:profiles[profile][0])
   }
   rows.push({day,encounter:r.encounter,profile,pref,competent:r.life,first:lives[0],
    best:Math.max(...lives),perfectAt:lives.indexOf(10)+1,attempts:lives.length,lives:lives.join('/'),
    heroes:attempts.map(a=>a.hero).join('/'),controlBest:Math.max(...control),
    controlAt:control.indexOf(10)+1,control:control.join('/')})
  }
 }
 return rows
}
if(!isMainThread&&workerData?.choke){
 for(const rs of workerData.choke)parentPort.postMessage(run(rs))
}else if(require.main===module){
 const days=cohort(),rows=[]
 const n=Math.min(10,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{choke:days.filter((_,j)=>j%n===i)}})
  w.on('message',rs=>{
   rows.push(...rs)
   console.log(rows.length/12,'days')
  }).on('error',reject).on('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day)
  assert.equal(rows.length,228)
  save('tests/lab/choke-practice.csv',rows)
 })
}
module.exports={run,cohort}
