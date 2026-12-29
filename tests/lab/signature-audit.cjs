// Read-only experiment using existing intelligence controls on all v4 named days.
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {Simulation:S,GameConfig}=require('../engine.cjs')
const {attempt,layout}=require('./player.cjs')
const {policy}=require('./intelligence.cjs')
const {read}=require('./biome-study.cjs')
const {save}=require('./practice.cjs')
const {enemies,rules}=GameConfig.get(4)
const species=id=>id.replace(/^elite_/,'')
const days=Array.from({length:120},(_,i)=>20815+i)
const sum=xs=>xs.reduce((n,x)=>n+x,0)
function inspect(g){
 const {day,encounter,lead,biome}=g
 assert.ok(lead)
 const composition=g.waves.map((w,i)=>Object.entries(w).map(([id,n])=>({
  id:species(id),n,hp:n*enemies[id][1]*S.healthScale({...g,wave:i}),lives:n*(species(id)==='ogre'?rules.ogreDamage:1)
 })))
 function tally(entries,wave){
  const row={day,encounter,biome,lead,wave}
  const groups=Object.groupBy(entries,e=>e.id)
  for(const k of ['n','hp','lives']){
   const byType=Object.entries(groups).map(([id,rs])=>[id,sum(rs.map(r=>r[k]))])
   const total=sum(byType.map(([,v])=>v))
   const value=byType.find(([id])=>id===lead)?.[1]??0
   const max=Math.max(...byType.map(([,v])=>v))
   row[k]=total
   row[k+'Lead']=value
   row[k+'Top']=byType.filter(([,v])=>Math.abs(max-v)<1e-7).map(([id])=>id).join('/')
  }
  return row
 }
 return [tally(composition.flat(),0),...composition.map((xs,i)=>tally(xs,i+1))]
}
function trial(g,map,intelligence,seed){
 const a=attempt(g,map,'adaptive','balanced',0,[],{intelligence,randomSeed:seed*65537})
 const leaks=a.waves.flatMap(w=>w.leaks)
 const leadLeaks=leaks.filter(id=>species(id)===g.lead).length
 return {hero:a.hero,spells:a.picks.join('/'),life:a.life,gold:a.gold,casts:a.casts,win:+(a.life>0),
  perfect:+(a.life===10),leadLeaks,escortLeaks:leaks.length-leadLeaks,
  leaks:a.waves.flatMap(w=>w.leaks.map(id=>(w.index+1)+'-'+id)).join('/')}
}
function run(day){
 const g=S.createGame(day,4,4)
 if(!g.lead)return []
 const map=layout(g)
 const bio=policy(g,'biome').intelligence,signature=policy(g,'encounter',true).intelligence
 const rows=[],cache=new Map()
 for(const [team,squad] of [['biome',bio.squad],['signature',signature.squad]]){
  for(const [forecast,weight] of [['biome',0],['light',.2],['medium',.4],['signature',.6],['preview',null]]){
   const prior={...bio.prior}
   prior[g.lead]+=sum(Object.values(prior))*weight/(1-weight)
   const intelligence={squad,feedback:false,...(weight===null?{}:{prior:weight===.6?signature.prior:prior})}
   for(let seed=0;seed<4;seed++){
    const key=JSON.stringify([intelligence,seed])
    const reused=+cache.has(key)
    if(!reused)cache.set(key,trial(S.createGame(day,4,4),map,intelligence,seed))
    rows.push({day,biome:g.biome,encounter:g.encounter,seed,team,forecast,reused,...cache.get(key)})
   }
  }
 }
 return rows
}
function validate(rows){
 const published=[...read('intelligence-days').map(r=>({...r,seed:0})),...read('intelligence-repeat')]
 const reference=new Map(published.map(r=>[[r.day,r.seed,r.mode].join('/'),r]))
 const siege=new Map(read('siege-runs').map(r=>[[r.day,r.seed,r.team,r.forecast].join('/').replaceAll('siege','signature'),r]))
 const seen=new Set()
 let checks=0
 for(const r of rows){
  const key=[r.day,r.seed,r.team,r.forecast].join('/')
  assert.ok(!seen.has(key))
  seen.add(key)
  const mode=r.team==='biome'&&r.forecast==='biome'&&!+r.seed?'biome':
   r.team==='signature'&&r.forecast==='signature'?'encounter':
   r.team==='signature'&&r.forecast==='preview'?'preview':null
  if(mode){
   const ref=reference.get([r.day,r.seed,mode].join('/'))
   for(const f of ['life','gold','casts','hero','spells','encounter'])assert.equal(String(r[f]),ref[f],key)
   checks++
  }
  if(r.encounter==='siege'){
   const ref=siege.get(key)
   for(const f of ['life','gold','casts','leaks'])assert.equal(String(r[f]),ref[f],key)
   siege.delete(key)
  }
 }
 assert.equal(checks,612)
 assert.equal(siege.size,0)
 assert.equal(rows.length,68*40)
}
if(!isMainThread&&workerData?.signatureStudy){
 for(const day of workerData.signatureStudy)parentPort.postMessage(run(day))
}else if(require.main===module){
 const games=days.map(day=>S.createGame(day,4,4)).filter(g=>g.lead)
 assert.equal(games.length,68)
 save('tests/lab/signature-waves.csv',games.flatMap(inspect))
 const n=Math.min(10,require('node:os').availableParallelism())
 const rows=[]
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{signatureStudy:games.filter((_,j)=>j%n===i).map(g=>g.day)}})
  w.on('message',rs=>{
   rows.push(...rs)
   if(rows.length%400===0)console.log(rows.length/40,'named days')
  }).on('error',reject).on('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day)
  validate(rows)
  save('tests/lab/signature-runs.csv',rows)
  console.log(rows.length,'comparisons',rows.filter(r=>!r.reused).length,'simulations')
 })
}
module.exports={inspect,validate,days}
