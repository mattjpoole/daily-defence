// Matched first attempts only. Run from the repository root.
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {readFileSync}=require('node:fs')
const {Simulation:S}=require('../engine.cjs')
const {attempt,layout,preferences}=require('./player.cjs')
const {save}=require('./practice.cjs')
const experiments={
 casual:{base:{onePerBreak:true},breaks:{},funds:{onePerBreak:true,onFunds:true}},
 competent:{base:{},breaksOnly:{prepOnly:true},noSpells:{casting:'off'},
  noSkills:{skills:'off'},nearest:{placement:'casual'},favourites:{selection:'casual'}}
}
function run(day){
 const map=layout(S.createGame(day,4,4))
 const rows=[]
 for(const [profile,cases] of Object.entries(experiments)){
  for(const pref in preferences)for(const [variant,options] of Object.entries(cases)){
   const g=S.createGame(day,4,4)
   const a=attempt(g,map,profile,pref,0,[],options)
   const buys=a.actions.filter(x=>['build','upgrade'].includes(x[2]))
   const w=a.waves.at(-1)
   rows.push({day,encounter:g.encounter,pref,profile,variant,life:a.life,
    gold:a.gold,casts:a.casts,buys:buys.length,live:buys.filter(x=>x[1]>0).length,
    last:w.index+1,start:w.startGold,canBuy:+w.canBuy,leak:a.waves.find(x=>x.leaks.length)?.index+1||0,
    hero:a.hero,spells:a.picks.join('/'),spellDamage:Math.round(a.picks.reduce((n,id)=>n+(a.damage[id]||0),0)),
    damage:Math.round(Object.values(a.damage).reduce((n,x)=>n+x,0))})
  }
 }
 return rows
}
if(!isMainThread&&workerData?.audit){
 for(const day of workerData.audit)parentPort.postMessage(run(day))
}else if(require.main===module){
 const days=Array.from({length:120},(_,i)=>20815+i)
 const n=Math.min(10,require('node:os').availableParallelism())
 const rows=[]
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{audit:days.filter((_,j)=>j%n===i)}})
  w.on('message',data=>{
   rows.push(...data)
   if(rows.length%(data.length*10)===0)console.log(rows.length/data.length,'days')
  }).on('error',reject).on('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  const key=r=>[r.day,r.profile,r.pref].join('/')
  const [header,...lines]=readFileSync('tests/lab/practice-days.csv','utf8').trim().split(/\r?\n/)
  const old=new Map(lines.map(line=>{
   const r=Object.fromEntries(line.split(',').map((v,i)=>[header.split(',')[i],v]))
   return [key(r),r]
  }))
  rows.sort((a,b)=>a.day-b.day)
  assert.equal(rows.length,6480)
  for(const r of rows.filter(x=>x.variant===(x.profile==='casual'?'breaks':'base'))){
   const prev=old.get(key(r))
   assert.deepEqual([r.life,r.gold,r.casts],[+prev.first,+prev.gold,+prev.casts],key(r))
  }
  save('tests/lab/sensitivity-days.csv',rows)
 })
}
