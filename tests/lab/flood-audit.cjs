// Original Flood Pack days, unchanged v4 enemies and timings. No practice memory.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S,GameConfig}=require('../engine.cjs')
const {layout,attempt}=require('./player.cjs')
const {policy}=require('./intelligence.cjs')
const {save}=require('./practice.cjs')
const {read}=require('./biome-study.cjs')
const {rules,enemies}=GameConfig.get(4)
const days=Array.from({length:120},(_,i)=>20815+i).filter(d=>S.createGame(d,4,4).encounter==='flood')
const bat=id=>id==='bat'||id==='elite_bat'
const modes=['wolf','preview','sight','warning','combined','rear','single','later']
const best=(xs,f)=>xs.reduce((x,y)=>f(y)>f(x)?y:x)
const round=t=>+t.toFixed(2)
function study(mode,map){
 const log=[]
 let w,active=false
 const coverage=map.coverage.archer
 return {log,
  prepare(i,preview,gold){
   w={wave:i+1,prepGold:gold,notice:'',noticeGold:'',priority:'',bought:'',site:''}
   log.push(w)
   active=false
   if(['warning','combined','rear','single','later'].includes(mode)&&Object.keys(preview).some(bat)
     &&(mode!=='rear'||i===4)&&(mode!=='later'||i>0)){
    active=true
    w.notice=0
    w.noticeGold=gold
   }
  },
  notice(mobs,t,gold){
   if(mode!=='sight'||w.notice!==''||!mobs.some(m=>m.hp>0&&bat(m.id)))return false
   active=true
   w.notice=round(t)
   w.noticeGold=gold
   return true
  },
  choose(available,built,buildings){
   if(!active)return
   const archers=built.filter(j=>buildings[j].id==='archer')
   const back=j=>coverage[j].filter(i=>i>=100).length
   const span=j=>coverage[j].length
   const later=w.wave>=4&&mode!=='single'
   const rank=j=>later?back(j)*201+span(j):span(j)
   const rear=archers.filter(j=>back(j)>0)
   const upgrades=(later&&rear.length?rear:archers).filter(j=>buildings[j].level===1)
   let j,kind
   if(available.length&&(!archers.length||later&&!rear.length&&available.some(k=>back(k)>0))){
    j=best(available,rank)
    kind='build'
   }else if(upgrades.length){
    j=best(upgrades,rank)
    kind='upgrade'
   }else return
   w.priority=kind
   w.site=j
   return {kind,id:'archer',j,priority:true}
  },
  bought(p,t){
   if(!p.priority)return
   active=false
   w.bought=round(t)
  }
 }
}
function trial(day,seed,mode){
 const g=S.createGame(day,4,4),map=layout(g),tracker=study(mode,map)
 const seen=[]
 let record,start
 const audit={
  before(){},
  start(i){
   start=g.time
   record={startArchers:g.buildings.filter(x=>x?.id==='archer').length,spawn:[],exits:[]}
   seen.push(record)
  },
  progress(m){
   if(!bat(m.id))return
   if(!record.spawn.some(x=>x.key===m.key)){
    const t=g.time-start
    const speed=enemies[m.id][2]*(1+rules.speedGrowth*g.wave)
    record.spawn.push({key:m.key,t,arrival:t+(Math.ceil(60*map.length/speed)-1)/60})
   }
   if(!m.p)record.exits.push(round(g.time-start))
  }
 }
 const base=['preview','combined','rear'].includes(mode)?'preview':'encounter'
 const a=attempt(g,map,'adaptive','balanced',0,[],{...policy(g,base),purchaseStudy:tracker,audit,randomSeed:seed*65537})
 assert.deepEqual([a.hero,...a.picks],['knight','meteor','slam'])
 return a.waves.map((w,i)=>{
  const r=seen[i],s=r.spawn
  const preview=g.waves[i]
  const bats=(preview.bat||0)+(preview.elite_bat||0)
  assert.equal(s.length,bats)
  assert.equal(r.exits.length,w.leaks.filter(bat).length)
  return {day,seed,mode,family:g.family,...tracker.log[i],startArchers:r.startArchers,bats,
   elites:preview.elite_bat||0,wolves:(preview.wolf||0)+(preview.elite_wolf||0),
   first:s.length?round(s[0].t):'',last:s.length?round(s.at(-1).t):'',
   earliestArrival:s.length?round(Math.min(...s.map(x=>x.arrival))):'',
   batLoss:r.exits.length,firstLoss:r.exits[0]??'',wolfLoss:w.leaks.filter(x=>x.endsWith('wolf')).length,
   otherLoss:w.leaks.filter(x=>!bat(x)&&!x.endsWith('wolf')).length,
   life:w.life,gold:w.gold,escapes:w.leaks.join('/')}
 })
}
function run(day){
 const rows=[]
 const g=S.createGame(day,4,4)
 const hasBats=g.waves.some(w=>Object.keys(w).some(bat))
 for(let seed=0;seed<4;seed++){
  for(const mode of hasBats?modes:['wolf','preview'])rows.push(...trial(day,seed,mode))
 }
 return rows
}
function validate(rows){
 const base=read('signature-runs').filter(r=>r.encounter==='flood'&&r.team==='signature'&&['signature','preview'].includes(r.forecast))
 assert.equal(base.length,112)
 for(const r of base){
  const group=rows.filter(x=>x.day==r.day&&x.seed==r.seed&&x.mode===(r.forecast==='preview'?'preview':'wolf'))
  assert.equal(group.at(-1).life,r.life)
  assert.equal(group.flatMap(w=>w.escapes?w.escapes.split('/').map(id=>w.wave+'-'+id):[]).join('/'),r.leaks)
 }
}
if(!isMainThread&&workerData?.floodStudy){
 for(const d of workerData.floodStudy)parentPort.postMessage(run(d))
}else if(require.main===module){
 const rows=[],n=Math.min(8,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{floodStudy:days.filter((_,j)=>j%n===i)}})
  w.on('message',rs=>rows.push(...rs)).on('error',reject).on('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day)
  save('tests/lab/flood-waves.csv',rows)
  validate(read('flood-waves'))
  console.log('Verified 112 baseline trials')
 })
}
module.exports={days,trial,study,validate,modes}
