// Same daily v4 maps and execution seed in every arm. No retries or player memory.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S,GameConfig}=require('../engine.cjs')
const {attempt,layout}=require('./player.cjs')
const {play,fixed}=require('./intelligence.cjs')
const {save}=require('./practice.cjs')
const {read}=require('./biome-study.cjs')
const {units}=GameConfig.get(4)
function run(day){
 const fresh=()=>S.createGame(day,4,4)
 const g=fresh(),map=layout(g),rows=[]
 const base={day,biome:g.biome,family:g.family,encounter:g.encounter}
 function test(mode,pref,squad){
  const a=attempt(fresh(),map,'competent',pref,0,[],squad?{intelligence:{squad}}:{})
  const dmg={}
  for(const [key,n] of Object.entries(a.damage)){
   const id=key.replace(/\d+$/,'')
   dmg[id]=(dmg[id]||0)+n
  }
  const total=Object.values(dmg).reduce((a,b)=>a+b,0)
  const share=ids=>ids.reduce((sum,k)=>sum+(dmg[k]||0),0)/total
  const order=a.actions.filter(x=>x[2]==='build').map(x=>x[3][0]).join('')
  const magicShare=share(Object.keys(dmg).filter(k=>units[k][1]===2))
  rows.push({...base,mode,hero:a.hero,spells:a.picks.join('/'),order,life:a.life,gold:a.gold,casts:a.casts,
   magicShare,mageShare:share(['mage']),spireShare:share(['spire']),meteorShare:share(['meteor'])})
  return a
 }
 const m=test('magic','magic')
 for(const p of ['balanced','ballistic','melee'])test(p,p)
 for(const hero of ['ranger','knight'])test(hero+'Magic','magic',[hero,...m.picks])
 test('mageBallistic','ballistic',['mage',...m.picks])
 test('rangerBallistic','ballistic',['ranger',...m.picks])
 test('meteorMagic','magic',['mage','meteor','volley'])
 for(const mode of [...fixed,'adaptive']){
  const a=play(fresh(),map,mode)
  rows.push({...base,mode:mode==='adaptive'?mode:'fixed-'+mode,hero:a.hero,spells:a.spells,order:a.order,
   life:a.life,gold:a.gold,casts:a.casts,magicShare:a.magicShare,mageShare:'',spireShare:'',meteorShare:''})
 }
 return rows
}
if(!isMainThread)parentPort.postMessage(workerData.days.flatMap(run))
else if(require.main===module){
 const days=Array.from({length:120},(_,i)=>20815+i)
 const n=Math.min(10,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{days:days.filter((_,j)=>j%n===i)}})
  w.once('message',resolve).once('error',reject)
 }))).then(groups=>{
  const rows=groups.flat().sort((a,b)=>a.day-b.day)
  const prior=read('practice-woodland-days')
  assert.equal(rows.length,120*14)
  for(const r of rows.filter(r=>fixed.includes(r.mode)||r.mode==='adaptive')){
   const p=prior.find(p=>+p.day===r.day&&(r.mode==='adaptive'?p.profile==='adaptive'&&p.pref==='balanced':p.profile==='competent'&&p.pref===r.mode))
   assert.deepEqual([r.life,r.hero,r.gold,r.casts],[+p.first,p.heroes.split('/')[0],+p.gold,+p.casts])
  }
  save('tests/lab/magic-days.csv',rows)
  console.log(rows.length,'battles. 600 reference attempts matched.')
 })
}
