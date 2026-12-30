// Matched histories. Each execution block has ten seeds, enough for Expert retries.
const assert=require('node:assert/strict')
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads')
const {Simulation:S}=require('../engine.cjs')
const days=[20864,20899,20926]
const settings=[{hp:49,speed:18},{hp:58,speed:24}]
function run({day,hp,speed}){
 const {practice,attempt,layout,profiles,preferences}=require('./goblin-trial.cjs').setup({hp,speed})
 const fresh=()=>S.createGame(day,4,4)
 const base=fresh(),map=layout(base)
 const refs=require('./biome-study.cjs').read('goblin-grid-days').filter(r=>+r.day===day&&+r.hp===hp&&+r.speed===speed&&r.mode==='competent'&&+r.natural)
 assert.equal(refs.length,12)
 for(const r of refs){
  const a=attempt(fresh(),map,'competent',r.pref,0,[],{randomSeed:65537*r.seed})
  assert.equal(a.life,+r.life)
  assert.equal(a.waves.flatMap(w=>w.leaks).join('/'),r.leaks)
 }
 const rows=[]
 for(const profile in profiles)for(const pref in preferences)for(let block=0;block<8;block++){
  const {attempts}=practice(day,profile,pref,{randomSeed:65537*10*block},fresh)
  for(const [i,a] of attempts.entries()){
   const builds=a.actions.filter(x=>x[2]==='build')
   const skills=a.actions.filter(x=>x[2]==='skill').map(x=>x[3]).join('/')
   const order=builds.map(x=>x[3][0].toUpperCase()+x[4]).join('/')
   const leaks=a.waves.flatMap(w=>w.leaks.map(id=>(w.index+1)+'-'+id)).join('/')
   const casts=a.actions.filter(x=>x[2]==='cast'&&x[0]===4).map(x=>x[3]+'@'+x[1]).join('/')
   rows.push({day,hp,speed,profile,pref,block,attempt:i+1,life:a.life,hero:a.hero,spells:a.picks.join('/'),skills,order,leaks,casts})
  }
 }
 return rows
}
if(!isMainThread&&workerData?.follow)parentPort.postMessage(run(workerData.follow))
else if(require.main===module){
 Promise.all(days.flatMap(day=>settings.map(s=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{follow:{day,...s}}})
  w.on('message',rs=>{console.log(day,s.hp,rs.length);resolve(rs)}).once('error',reject).once('exit',code=>code?reject(Error('exit '+code)):resolve())
 })))).then(groups=>{
  const rows=groups.flat()
  assert.equal(rows.filter(r=>r.attempt===1).length,1152)
  require('./practice.cjs').save('tests/lab/goblin-practice-attempts.csv',rows)
  console.log(rows.length,'battles across 1152 histories; 72 prior results verified')
 })
}
module.exports={days,settings}
