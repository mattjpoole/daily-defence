// Compare information and planning choices only. All arms execute as Competent.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S}=require('../engine.cjs')
const {attempt,layout,preferences,squad}=require('./player.cjs')
const {read}=require('./biome-study.cjs')
const {save}=require('./practice.cjs')
const prefs=['magic','ballistic','melee']
const modes=['fixed','neutral','briefing','preview','competent','targeted']
// Equal threat shares, no immune first entry. The blind plans always train the hero.
const prior={guard:1,ogre:1,bat:1,wolf:1,goblin:1,wisp:1}
function plan(g,pref,mode){
 const generic=squad({biome:g.biome},'competent',pref)
 const informed=squad(g,'competent',pref)
 if(mode==='fixed')return {team:preferences[pref].slice(0,3),fixed:true,prior}
 if(mode==='neutral')return {team:generic,prior}
 if(mode==='briefing')return {team:informed,prior}
 if(mode==='preview')return {team:generic}
 if(mode==='competent')return {team:informed}
 if(mode==='targeted')return {team:squad(g,'adaptive',pref)}
 throw Error(mode)
}
function run(day){
 const natural=S.createGame(day,4,4).biome
 const fresh=()=>S.createGame(day,4,4,{biome:'woodland'})
 const g=fresh(),map=layout(g),rows=[]
 for(const pref of prefs)for(let seed=0;seed<4;seed++){
  const cache=new Map()
  for(const mode of modes){
   const policy=plan(g,pref,mode),key=JSON.stringify(policy)
   const reused=+cache.has(key)
   if(!reused){
    const {team,prior,fixed}=policy
    const options={randomSeed:seed*65537}
    if(mode!=='competent')options.intelligence={squad:team,prior,fixed}
    if(prior)options.skills='hero'
    const a=attempt(fresh(),map,'competent',pref,0,[],options)
    assert.deepEqual([a.hero,...a.picks],team)
    const order=a.actions.filter(x=>x[2]==='build').map(x=>x[3][0].toUpperCase()).join('')
    if(fixed)assert.ok(preferences[pref][3].startsWith(order))
    cache.set(key,{hero:a.hero,picks:a.picks.join('/'),order,skills:Object.keys(a.ranks).join('/'),life:a.life,casts:a.casts})
   }
   rows.push({day,natural,family:g.family,encounter:g.encounter,pref,seed,mode,reused,...cache.get(key)})
  }
 }
 return rows
}
function validate(rows){
 const refs=new Map(read('woodland-audit-days').filter(r=>r.cell==='0').map(r=>[[r.day,r.pref,r.seed].join('/'),r]))
 assert.equal(refs.size,1440)
 const ids=new Set()
 for(const r of rows){
  const k=[r.day,r.pref,r.seed].join('/')
  ids.add(k+'/'+r.mode)
  assert.ok(modes.includes(r.mode))
  if(r.mode!=='competent')continue
  const prev=refs.get(k)
  for(const key of ['natural','family','encounter','hero','picks','life'])assert.equal(String(r[key]),prev[key])
  refs.delete(k)
 }
 assert.equal(refs.size,0)
 assert.equal(ids.size,1440*modes.length)
 assert.equal(rows.length,ids.size)
}
if(!isMainThread&&workerData?.woodlandIntel){
 for(const day of workerData.woodlandIntel)parentPort.postMessage(run(day))
}else if(require.main===module){
 const days=Array.from({length:120},(_,i)=>20815+i),rows=[]
 const n=Math.min(10,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{woodlandIntel:days.filter((_,j)=>j%n===i)}})
  w.on('message',data=>{
   rows.push(...data)
   if(rows.length%(72*10)===0)console.log(rows.length/72,'days')
  }).once('error',reject).once('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day)
  validate(rows)
  save('tests/lab/woodland-intel-days.csv',rows)
  console.log(rows.filter(r=>!r.reused).length,'distinct attempts, 1440 matched references')
 })
}
module.exports={prefs,modes,validate,plan}
