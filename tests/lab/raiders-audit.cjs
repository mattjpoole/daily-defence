// Reuse the published 18 Woodland Raiders scripts. Only private worker combat tables vary.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S,GameConfig}=require('../engine.cjs')
const scenarios={original:{},neutral:{neutral:true},uniform:{uniform:true},
 hp62:{hp:62},hp62neutral:{hp:62,neutral:true},hp62uniform:{hp:62,uniform:true},
 hp92:{hp:92},speed30:{speed:30}}
const plans=['melee','ballistic','magic','early','noArchers','noBallistic','pure']
const {setup}=require('./goblin-trial.cjs')
function trial(name,days){
 const {attempt,layout,preferences}=setup({hp:49,speed:18,...scenarios[name]})
 const rows=[]
 for(const day of days){
  const fresh=()=>S.createGame(day,4,4,{biome:'woodland'})
  const g=fresh(),map=layout(g)
  assert.equal(g.encounter,'raiders')
  for(const pref of plans){
   const [hero,a,b,order]=preferences[pref]||['mage','meteor',pref==='noBallistic'?'slam':'volley',
    pref==='early'?'SASFSAS':pref==='pure'?'SSSSSSS':'SSSFSSS']
   preferences[pref]=[hero,a,b,order]
   for(let seed=0;seed<4;seed++){
    const data={gobHP:0,magic:0,ballistic:0,archer:0,volley:0,gob5:0,ballistic5:0}
    const progress=[0,0,0,0,0]
    let w
    const audit={start(i){w=i},before(){},progress(m){
     if(m.id.endsWith('goblin'))progress[w]=Math.max(progress[w],m.p?m.progress/map.length:1)
    },onDamage(id,source,n,i){
     if(!id.endsWith('goblin'))return
     const unit=source.replace(/\d+$/,''),type=GameConfig.get(4).units[unit][1]
     data.gobHP+=n
     if(type===2)data.magic+=n
     if(type===1)data.ballistic+=n
     if(unit==='archer')data.archer+=n
     if(unit==='volley')data.volley+=n
     if(i===4){
      data.gob5+=n
      if(type===1)data.ballistic5+=n
     }
    }}
    const x=attempt(fresh(),map,'competent',pref,0,[],{audit,randomSeed:seed*65537,skills:'hero',
     withhold:pref==='pure'?'volley':undefined,intelligence:{squad:[hero,a,b],fixed:true,prior:{guard:1}}})
    const built=x.actions.filter(a=>a[2]==='build').map(a=>a[3][0].toUpperCase()).join('')
    assert.ok(order.startsWith(built))
    if(pref==='pure')assert.ok(Math.abs(data.magic-data.gobHP)<.001)
    rows.push({day,seed,family:g.family,scenario:name,pref,built,life:x.life,firstLeak:x.waves.findIndex(v=>v.leaks.length)+1,
     leaks:x.waves.flatMap(v=>v.leaks).join('/'),reached5:+!!x.waves[4],furthest5:+progress[4].toFixed(4),
     ...Object.fromEntries(Object.entries(data).map(([k,v])=>[k,+v.toFixed(2)]))})
   }
  }
 }
 return rows
}
if(!isMainThread)parentPort.postMessage(trial(workerData.name,workerData.days))
else if(require.main===module){
 const ref=require('./biome-study.cjs').read('woodland-intel-days').filter(r=>r.encounter==='raiders'&&r.mode==='fixed')
 const days=[...new Set(ref.map(r=>+r.day))]
 assert.equal(days.length,18)
 Promise.all(Object.keys(scenarios).map(name=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{name,days}})
  w.once('message',rs=>{console.log(name,rs.length);resolve(rs)}).once('error',reject)
 }))).then(groups=>{
  const rows=groups.flat()
  assert.equal(rows.length,days.length*4*plans.length*Object.keys(scenarios).length)
  assert.equal(ref.length,216)
  for(const r of ref){
   const x=groups[0].find(x=>x.day===+r.day&&x.seed===+r.seed&&x.pref===r.pref)
   assert.deepEqual([x.life,x.built],[+r.life,r.order])
  }
  require('./practice.cjs').save('tests/lab/raiders-audit-days.csv',rows)
  console.log(rows.length,'battles, 216 original results and build orders matched')
 })
}
module.exports={plans,scenarios}
