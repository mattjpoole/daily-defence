// Hold the day's original encounter, queues and spacing fixed on all four roads.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S,GameConfig}=require('../engine.cjs')
const {preferences,layout,attempt}=require('./player.cjs')
const {save}=require('./practice.cjs')
const {read}=require('./biome-study.cjs')
const {enemies,rules}=GameConfig.get(4)
const families=['classic','causeway','longroad','choke']
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const round=x=>+x.toFixed(4)
function terrain(day,family){
 return S.createGame(day,4,4,{family})
}
function gameOn(base,original){
 const {waves,queues,intervals,population,lead,encounter,encounterName}=original
 return {...base,waves,queues,intervals,population,lead,encounter,encounterName,
  buildings:[],mobs:[],attacks:[],cool:{},ranks:{},stars:[],fx:null}
}
// Use the same 200 road midpoints as the player, including every bend.
// Each array lists the sample indices within a single site's attack range.
function coverageStats(rows,length){
 const counts=Array(200).fill(0)
 let multi=0
 for(const r of rows){
  if(r.some((v,i)=>i>0&&v>r[i-1]+1))multi++
  for(const i of r)counts[i]++
 }
 const unit=length/200
 let gap=0,longest=0
 for(const n of counts){
  gap=n?0:gap+1
  longest=Math.max(gap,longest)
 }
 const half=counts.slice(100)
 return {mean:round(sum(counts)*unit/rows.length),best:round(Math.max(...rows.map(r=>r.length))*unit),
  multi,peak:Math.max(...counts),overlap:counts.filter(x=>x>=2).length/200,
  focus:counts.filter(x=>x>=3).length/200,open:counts.filter(x=>!x).length/200,
  front:round(sum(counts.slice(0,100))/100),back:round(sum(half)/100),
  rearOverlap:half.filter(x=>x>=2).length/100,gap:round(longest*unit)}
}
function describe(g,map){
 const {length,coverage}=map
 const times=g.queues[4].map(id=>length/(enemies[id][2]*(1+4*rules.speedGrowth)))
 const stats={length:round(length),travel:round(sum(times)/times.length),bends:g.route.length-2}
 for(const id of ['archer','spire','fort']){
  for(const [k,v] of Object.entries(coverageStats(coverage[id],length)))stats[id+'_'+k]=v
 }
 return stats
}
function play(g,map,pref){
 let w5=false,late=false,furthest=0,start
 const audit={
  start(i){
   w5=i===4
   if(!w5)return
   const towers=g.buildings.flatMap((t,j)=>t?[map.coverage[t.id][j]]:[])
   start=coverageStats(towers,map.length)
  },
  before(){},
  progress(m){
   if(!w5)return
   const p=m.p?m.progress/map.length:1
   if(p>=.8)late=true
   furthest=Math.max(p,furthest)
  }
 }
 const a=attempt(g,map,'competent',pref,0,[],{audit})
 const wave=a.waves[4]
 return {pref,hero:a.hero,life:a.life,win:+(a.life>0),perfect:+(a.life===10),
  reached:+!!wave,late:+late,leak:+!!wave?.leaks.length,furthest:+furthest.toFixed(3),
  gold:a.gold,casts:a.casts,moves:a.moves.length,
  front:start?.front??'',back:start?.back??'',overlap:start?.overlap??'',multi:start?.multi??'',
  open:start?.open??'',gap:start?.gap??'',peak:start?.peak??'',rearOverlap:start?.rearOverlap??''}
}
function run(day){
 let original=S.createGame(day,4,4)
 if(original.biome==='woodland')original=gameOn(terrain(day,'classic'),original)
 const rows=[]
 for(const family of families){
  const base=terrain(day,family)
  if(family===original.family){
   assert.deepEqual(base.route,original.route)
   assert.deepEqual(base.pads,original.pads)
  }
  const map=layout(base)
  const info=describe(gameOn(base,original),map)
  for(const pref in preferences){
   const g=gameOn(base,original)
   rows.push({day,original:original.family,encounter:g.encounter,family,...info,...play(g,map,pref)})
  }
 }
 return rows
}
function validate(rows){
 const ref=new Map(read('pressure-waves').filter(x=>x.profile==='competent'&&+x.wave===5).map(r=>[r.day+'/'+r.pref,r]))
 const ids=new Set()
 for(const r of rows){
  const k=r.day+'/'+r.pref,id=k+'/'+r.family
  assert.ok(!ids.has(id)&&+r.day>=20815&&+r.day<=20934&&families.includes(r.family)&&Object.hasOwn(preferences,r.pref))
  ids.add(id)
  if(r.family!==r.original)continue
  const prev=ref.get(k)
  assert.deepEqual([r.encounter,+r.life,+r.gold,+r.late,+r.leak,+r.furthest],
   [prev.encounter,+prev.life,+prev.gold,+(prev.late>0),+(prev.leaks>0),+prev.furthest],id)
  ref.delete(k)
 }
 assert.equal(ids.size,2880)
 assert.equal(ref.size,0)
}
if(!isMainThread&&workerData?.geometryStudy){
 for(const day of workerData.geometryStudy)parentPort.postMessage(run(day))
}else if(require.main===module){
 const n=Math.min(10,require('node:os').availableParallelism())
 const days=Array.from({length:120},(_,i)=>20815+i)
 const rows=[]
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{geometryStudy:days.filter((_,j)=>j%n===i)}})
  w.on('message',rs=>{
   rows.push(...rs)
   if(rows.length%240===0)console.log(rows.length/24,'days')
  }).on('error',reject).on('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day)
  validate(rows)
  save('tests/lab/geometry-days.csv',rows)
  console.log(rows.length,'matched battles')
 })
}
module.exports={families,terrain,gameOn,coverageStats,describe,run,validate}
