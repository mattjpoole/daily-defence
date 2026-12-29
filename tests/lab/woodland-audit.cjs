// Full factorial comparison using current v4 terrain and 4 paired execution seeds.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S,GameConfig}=require('../engine.cjs')
const {attempt,layout}=require('./player.cjs')
const {draw,read,geometry}=require('./biome-study.cjs')
const {save}=require('./practice.cjs')
const {enemies,spells}=GameConfig.get(4)
const prefs=['magic','ballistic','melee'],biomes=['woodland','marshlands']
function run(day){
 const natural=S.createGame(day,4,4),rows=[]
 const scripts=biomes.flatMap(weights=>biomes.map(pool=>draw(day,pool,weights)))
 for(const [i,terrain] of biomes.entries()){
  const fresh=()=>S.createGame(day,4,4,{biome:terrain})
  const base=fresh(),map=layout(base),cache=new Map()
  const {length,archer,spire,fort}=geometry(map)
  for(const [j,battle] of scripts.entries()){
   const cell=4*i+j,weights=biomes[j>>1],pool=biomes[j%2]
   if(terrain===pool&&terrain===weights){
    for(const k of Object.keys(battle))assert.deepEqual(structuredClone(base[k]),structuredClone(battle[k]))
    if(terrain===natural.biome)for(const k of ['route','pads','queues'])assert.deepEqual(base[k],natural[k])
   }
   const key=JSON.stringify(battle),reused=+cache.has(key)
   if(!reused){
    const results=[]
    for(let seed=0;seed<4;seed++)for(const pref of prefs){
     const g=Object.assign(fresh(),battle)
     let wave,furthest=0,hp=0,spell=0,damage=0
     const audit={start(w){
      wave=w
      if(w===4)hp=g.queues[4].reduce((s,id)=>s+enemies[id][1]*S.healthScale(g),0)
     },before(){},progress(m){
      if(wave===4)furthest=Math.max(furthest,m.p?m.progress/map.length:1)
     },onDamage(id,source,n,w){
      if(w!==4)return
      damage+=n
      if(spells.includes(source))spell+=n
     }}
     const a=attempt(g,map,'competent',pref,0,[],{randomSeed:seed*65537,audit})
     results.push({seed,pref,life:a.life,hero:a.hero,picks:a.picks.join('/'),opening:a.actions.filter(x=>x[2]==='build').slice(0,2).map(x=>x[3]).join('/'),
      firstLeak:1+a.waves.findIndex(w=>w.leaks.length),hp:Math.round(hp),late:+(furthest>=.8),spell:Math.round(spell),damage:Math.round(damage)})
    }
    cache.set(key,results)
   }
   for(const result of cache.get(key))rows.push({day,cell,natural:natural.biome,terrain,weights,pool,family:base.family,encounter:battle.encounter,reused,length,archer,spire,fort,...result})
  }
 }
 return rows
}
function validate(rows){
 const ref=[...read('magic-days').map(r=>({...r,seed:'0'})),...read('magic-repeat-days')].filter(r=>prefs.includes(r.mode))
 const refs=new Map(ref.map(r=>[[r.day,r.seed,r.mode].join('/'),r]))
 const ids=new Set()
 for(const r of rows){
  const k=[r.day,r.seed,r.pref].join('/')
  ids.add(k+'/'+r.cell)
  if(r.natural!==r.terrain||r.weights!==r.terrain||r.pool!==r.terrain)continue
  const prev=refs.get(k)
  assert.deepEqual([r.family,r.encounter,+r.life],[prev.family,prev.encounter,+prev.life])
  refs.delete(k)
 }
 assert.equal(refs.size,0)
 assert.equal(ids.size,120*8*12)
 assert.equal(rows.length,ids.size)
}
if(!isMainThread&&workerData?.woodlandAudit){
 for(const day of workerData.woodlandAudit)parentPort.postMessage(run(day))
}else if(require.main===module){
 const days=Array.from({length:120},(_,i)=>20815+i),rows=[]
 const n=Math.min(10,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{woodlandAudit:days.filter((_,j)=>j%n===i)}})
  w.on('message',data=>{
   rows.push(...data)
   if(rows.length%960===0)console.log(rows.length/96,'days')
  }).once('error',reject).once('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day||a.cell-b.cell)
  validate(rows)
  save('tests/lab/woodland-audit-days.csv',rows)
  console.log(rows.filter(r=>!r.reused).length,'distinct battles. 1440 baseline outcomes verified.')
 })
}
module.exports={validate,run,prefs}
