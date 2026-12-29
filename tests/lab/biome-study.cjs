// Cross three v4 factors on the same day. All generator state here is local to
// this lab VM, separate from the player and from the browser.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {Simulation:S,Releases,GameConfig}=require('../engine.cjs').engine()
const {attempt,layout,preferences}=require('./player.cjs')
const {save}=require('./practice.cjs')
const biomes=['woodland','marshlands']
const {affinities}=Releases.generators.get(4).balance
const {enemies}=GameConfig.get(4)
const sum=ns=>ns.reduce((n,x)=>n+x,0)
const rounded=n=>+n.toFixed(3)
function draw(day,pool,weights){
 const saved=affinities[pool]
 try{
  affinities[pool]=affinities[weights]
  const {encounter,encounterName,lead,population,waves,queues,intervals}=S.createGame(day,4,4,{biome:pool})
  return {encounter,encounterName,lead,population,waves,queues,intervals}
 }finally{affinities[pool]=saved}
}
function geometry(map){
 const {length,coverage}=map
 const stats={length:rounded(length)}
 for(const unit of ['archer','spire','fort']){
  const spans=coverage[unit].map(samples=>length*samples.length/200)
  stats[unit]=rounded(sum(spans)/spans.length)
  stats[unit+'Best']=rounded(Math.max(...spans))
 }
 return stats
}
function play(g,map,pref){
 let last=false,late=false,furthest=0
 const audit={
  start(index){last=index===4},
  before(){},
  progress(m){
   if(!last)return
   const d=m.p?m.progress/map.length:1
   if(d>=.8)late=true
   furthest=Math.max(furthest,d)
  }
 }
 const a=attempt(g,map,'competent',pref,0,[],{audit})
 const wave=a.waves[4]
 const hp=[0,0,0]
 for(const [id,n] of Object.entries(g.waves[4])){
  const info=enemies[id]
  hp[info[4]]+=n*info[1]*S.healthScale({...g,wave:4})
 }
 return {hero:a.hero,life:a.life,gold:a.gold,casts:a.casts,moves:a.moves.length,
  reached:+!!wave,late:+late,furthest:rounded(furthest),leak:+!!wave?.leaks.length,
  perfect:+(a.life===10),hp:rounded(sum(hp)),ballisticWeak:rounded(hp[1]/sum(hp)),
  waveSize:g.queues[4].length,span:rounded((g.queues[4].length-1)*g.intervals[4]*
   (GameConfig.get(4).rules.spawnSeconds-4*GameConfig.get(4).rules.spawnReduction))}
}
function run(day){
 const original=S.createGame(day,4,4)
 const battles=biomes.flatMap(pool=>biomes.map(weights=>draw(day,pool,weights)))
 const pairing=battles[0].encounter+'-'+battles[3].encounter
 const rows=[]
 for(const [i,terrain] of biomes.entries()){
  const base=S.createGame(day,4,4,{biome:terrain})
  const map=layout(base),stats=geometry(map),cache=new Map()
  for(const [j,battle] of battles.entries()){
   const pool=biomes[j>>1],weights=biomes[j%2]
   if(pool===terrain&&weights===terrain){
    for(const k of Object.keys(battle))assert.deepEqual(battle[k],base[k])
    if(terrain===original.biome){
     assert.deepEqual(base.pads,original.pads)
     assert.deepEqual(base.route,original.route)
     assert.deepEqual(base.queues,original.queues)
    }
   }
   // The same encounter is often drawn in both pools. Cache only identical
   // briefings, previews, spawn order and timing on the same terrain.
   const key=JSON.stringify(battle)
   const reused=cache.has(key)
   if(!reused)cache.set(key,Object.keys(preferences).map(pref=>{
    const g=Object.assign(S.createGame(day,4,4,{biome:terrain}),battle)
    return {pref,...play(g,map,pref)}
   }))
   for(const result of cache.get(key))rows.push({day,natural:original.biome,pairing,
    cell:4*i+(j%2)*2+(j>>1),terrain,family:base.family,weights,pool,encounter:battle.encounter,
    reused:+reused,...stats,...result})
  }
 }
 return rows
}
function read(file){
 const [header,...lines]=fs.readFileSync('tests/lab/'+file+'.csv','utf8').trim().split(/\r?\n/)
 const keys=header.split(',')
 return lines.map(line=>Object.fromEntries(line.split(',').map((x,i)=>[keys[i],x])))
}
function validate(rows){
 const key=r=>[r.day,r.pref].join('/')
 const ref=new Map(read('pressure-waves').filter(r=>r.profile==='competent'&&+r.wave===5).map(r=>[key(r),r]))
 const ids=new Set()
 for(const r of rows){
  const id=key(r)+'/'+r.cell
  assert.ok(!ids.has(id)&&+r.day>=20815&&+r.day<=20934&&+r.cell>=0&&+r.cell<=7&&Object.hasOwn(preferences,r.pref))
  ids.add(id)
  if(r.terrain!==r.natural||r.pool!==r.natural||r.weights!==r.natural)continue
  const prev=ref.get(key(r))
  assert.deepEqual([r.encounter,+r.life,+r.gold,+r.late,+r.leak,+r.furthest],
   [prev.encounter,+prev.life,+prev.gold,+(prev.late>0),+(prev.leaks>0),+prev.furthest],id)
  ref.delete(key(r))
 }
 assert.equal(ids.size,5760)
 assert.equal(ref.size,0)
}
if(!isMainThread&&workerData?.biomeStudy){
 for(const day of workerData.biomeStudy)parentPort.postMessage(run(day))
}else if(require.main===module){
 const days=Array.from({length:120},(_,i)=>20815+i)
 const n=Math.min(10,require('node:os').availableParallelism())
 const rows=[]
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{biomeStudy:days.filter((_,j)=>j%n===i)}})
  w.on('message',rs=>{
   rows.push(...rs)
   if(rows.length%480===0)console.log(rows.length/48,'days')
  }).on('error',reject).on('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day||a.cell-b.cell)
  validate(rows)
  save('tests/lab/biome-days.csv',rows)
  console.log('Validated',rows.length,'cells including',rows.filter(r=>!r.reused).length,'distinct simulations')
 })
}
module.exports={draw,read,validate,run,geometry}
