// Current Woodland Mixed scripts only. Change the information available to the
// player in this lab, never the daily generator, squad policy or combat rules.
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {Simulation:S}=require('../engine.cjs')
const {layout,attempt,squad}=require('./player.cjs')
const {plan,prefs}=require('./woodland-intel.cjs')
const {gameOn}=require('./geometry.cjs')
const {read}=require('./biome-study.cjs')
const {save}=require('./practice.cjs')
const modes=['fixed','neutral','buy','competent','hint','biome','focus','roadNeutral','roadPreview']
const fresh=day=>S.createGame(day,4,4,{biome:'woodland'})
function run(day){
 const g=fresh(day)
 assert.equal(g.encounter,'mixed')
 assert.equal(g.lead,undefined)
 const natural=+(S.createGame(day,4,4).biome==='woodland')
 const alt=S.createGame(day,4,4,{biome:'marshlands'})
 const maps=[layout(g),layout(alt)]
 const rows=[]
 for(const pref of prefs){
  const clue={biome:g.biome,lead:g.population[0]}
  const regular=plan(g,pref,'competent'),generic=plan(g,pref,'neutral')
  assert.deepEqual(regular,plan(g,pref,'preview'))
  assert.deepEqual(generic,plan(g,pref,'briefing'))
  const policies={fixed:plan(g,pref,'fixed'),neutral:generic,buy:{...regular,trainHero:true},
   competent:regular,hint:{team:squad(clue,'competent',pref)},biome:plan(g,pref,'targeted'),
   focus:{team:squad(clue,'adaptive',pref)},roadNeutral:{...generic,road:1},roadPreview:{...regular,road:1}}
  for(let seed=0;seed<4;seed++){
   const cache=new Map()
   for(const mode of modes){
    const policy=policies[mode],key=JSON.stringify(policy),reused=+cache.has(key)
    const {team,prior,fixed,trainHero,road=0}=policy
    if(!reused){
     const map=maps[road],base=road?alt:g
     let furthest=0,wave
     const audit={start(i){wave=i},before(){},progress(m){
      if(wave===4)furthest=Math.max(furthest,m.p?m.progress/map.length:1)
     }}
     const options={randomSeed:seed*65537,audit}
     if(mode!=='competent')options.intelligence={squad:team,prior,fixed}
     if(prior||trainHero)options.skills='hero'
     const a=attempt(gameOn(base,g),map,'competent',pref,0,[],options)
     assert.deepEqual([a.hero,...a.picks],team)
     const builds=a.actions.filter(x=>x[2]==='build')
     cache.set(key,{hero:a.hero,picks:a.picks.join('/'),life:a.life,
      order:builds.map(x=>x[3][0].toUpperCase()).join(''),
      skills:a.actions.filter(x=>x[2]==='skill').map(x=>x[3]).join('/'),
      firstLeak:a.waves.findIndex(w=>w.leaks.length)+1,leaks:a.waves.flatMap(w=>w.leaks).join('/'),
      reached5:+!!a.waves[4],late:+(furthest>=.8)})
    }
    rows.push({day,natural,family:road?alt.family:g.family,hint:g.population[0],pref,seed,mode,reused,...cache.get(key)})
   }
  }
 }
 return rows
}
function validate(rows){
 const ref=new Map()
 for(const r of read('practice-goblin-days'))if(r.biome==='woodland'&&r.encounter==='mixed'&&r.profile==='competent'&&prefs.includes(r.pref))
  ref.set([r.day,r.pref,0].join('/'),+r.first)
 for(const r of read('practice-goblin-repeat'))if(r.biome==='woodland'&&r.encounter==='mixed')
  ref.set([r.day,r.mode,r.seed].join('/'),+r.life)
 assert.equal(ref.size,288)
 const ids=new Set()
 for(const r of rows){
  const k=[r.day,r.pref,r.seed].join('/')
  ids.add(k+'/'+r.mode)
  if(+r.natural&&r.mode==='competent'){
   assert.equal(+r.life,ref.get(k))
   ref.delete(k)
  }
 }
 assert.equal(ref.size,0)
 assert.equal(ids.size,52*12*modes.length)
 assert.equal(ids.size,rows.length)
}
if(!isMainThread&&workerData?.mixedStudy){
 for(const day of workerData.mixedStudy)parentPort.postMessage(run(day))
}else if(require.main===module){
 const days=Array.from({length:120},(_,i)=>20815+i).filter(day=>fresh(day).encounter==='mixed')
 const n=Math.min(10,require('node:os').availableParallelism()),rows=[]
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{mixedStudy:days.filter((_,j)=>j%n===i)}})
  w.on('message',rs=>{
   rows.push(...rs)
   const done=rows.length/(12*modes.length)
   if(done%10===0)console.log(done,'maps')
  }).once('error',reject).once('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day)
  validate(rows)
  save('tests/lab/woodland-mixed-days.csv',rows)
  console.log(rows.filter(r=>!r.reused).length,'distinct attempts, 288 baseline results verified')
 })
}
module.exports={fresh,validate,modes,prefs}
