// Run from repository root. All arms use the unmodified v4 battle and Competent policy.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S,GameConfig}=require('../engine.cjs')
const {attempt,layout}=require('./player.cjs')
const {read}=require('./biome-study.cjs')
const {save}=require('./practice.cjs')
const {units}=GameConfig.get(4)
const spells={MV:['meteor','volley'],VQ:['volley','slam'],MQ:['meteor','slam'],VM:['volley','meteor']}
function run(day){
 const fresh=()=>S.createGame(day,4,4)
 const g=fresh(),map=layout(g),rows=[]
 assert.equal(g.encounter,'legion')
 for(let seed=0;seed<4;seed++)for(const pref of ['melee','magic'])for(const hero of ['knight','mage'])for(const [pair,picks] of Object.entries(spells))for(const skills of pair==='MV'?['competent',hero==='knight'?'hero':'spell']:['competent']){
  const damage={total:0,guard:0,melee:0,magic:0,meteor:0,guardMelee:0,guardMagic:0,guardMeteor:0,guardArcane:0,guardHero:0}
  const audit={start(){},before(){},progress(){},onDamage(enemy,source,n){
   const id=source.replace(/\d+$/,''),type=units[id][1]
   damage.total+=n
   if(type===0)damage.melee+=n
   if(type===2)damage.magic+=n
   if(id==='meteor')damage.meteor+=n
   if(enemy==='guard'||enemy==='elite_guard'){
    damage.guard+=n
    if(type===0)damage.guardMelee+=n
    if(type===2)damage.guardMagic+=n
    if(id==='meteor')damage.guardMeteor+=n
    if(id==='spire')damage.guardArcane+=n
    if(id===hero)damage.guardHero+=n
   }
  }}
  const normal=skills==='competent'&&((pref==='melee'&&hero==='knight'&&pair==='MV')||(pref==='magic'&&hero==='mage'&&pair==='VQ'))
  const a=attempt(fresh(),map,'competent',pref,0,[],{randomSeed:seed*65537,audit,skills,
   intelligence:normal?undefined:{squad:[hero,...picks]}})
  assert.deepEqual([...a.picks],picks)
  assert.equal(a.hero,hero)
  const leaked=a.waves.flatMap(w=>w.leaks)
  rows.push({day,family:g.family,seed,pref,hero,pair,skills,ranks:Object.entries(a.ranks).map(([k,v])=>k+v.join('')).join('/'),life:a.life,normal:+normal,
   leaks:leaked.join('/'),meteorCasts:a.actions.filter(x=>x[2]==='cast'&&x[3]==='meteor').length,
   ...Object.fromEntries(Object.entries(damage).map(([k,v])=>[k,+v.toFixed(2)]))})
 }
 return rows
}
if(!isMainThread)parentPort.postMessage(run(workerData.day))
else{
 const ref=[...read('magic-days').map(r=>({...r,seed:'0'})),...read('magic-repeat-days')].filter(r=>r.encounter==='legion'&&['magic','melee'].includes(r.mode))
 const days=[...new Set(ref.map(r=>+r.day))]
 assert.equal(days.length,9)
 Promise.all(days.map(day=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{day}})
  w.once('message',resolve).once('error',reject)
 }))).then(groups=>{
  const rows=groups.flat()
  assert.equal(rows.length,720)
  assert.equal(ref.length,72)
  for(const r of rows.filter(x=>x.normal)){
   const prev=ref.find(x=>+x.day===r.day&&+x.seed===r.seed&&x.mode===r.pref)
   assert.equal(r.life,+prev.life)
  }
  save('tests/lab/legion-days.csv',rows)
  console.log(rows.length,'battles; 72 baseline attempts reproduced')
 })
}
