// One paired first attempt per strategy per day. No learning between conditions.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {Simulation:S,Releases,GameConfig}=require('../engine.cjs')
const {attempt,layout,preferences,squad,forecast}=require('./player.cjs')
const {save}=require('./practice.cjs')
const {read}=require('./biome-study.cjs')
const {affinities}=Releases.generators.get(4).balance
const {units,rules}=GameConfig.get(4)
const fixed=['melee','ballistic','magic','balanced']
const modes=[...fixed,'neutral','biome','encounter','preview','adaptive','neutralSquad','biomeSquad','mageSquad','rangerSquad','knightSquad']
const sum=xs=>xs.reduce((n,x)=>n+x,0)
const pooled=Object.fromEntries(Object.keys(affinities.woodland).map(k=>[k,affinities.woodland[k]+affinities.marshlands[k]]))
function policy({biome,lead},mode,legacySiege=false){
 assert.ok(modes.includes(mode))
 if(mode==='adaptive')return {}
 const locked=fixed.includes(mode)
 const neutral=locked||mode==='neutral'||mode==='neutralSquad'
 const weights=neutral?pooled:affinities[biome]
 const signature=mode==='encounter'||mode==='preview'?lead:undefined
 const preset={mageSquad:'magic',rangerSquad:'ballistic',knightSquad:'melee'}[mode]
 const team=locked||preset?preferences[preset??mode].slice(0,3):
  squad({biome,lead:signature},'adaptive','balanced',[],weights,legacySiege)
 const feedback=mode.endsWith('Squad')
 const info={squad:team,fixed:locked,feedback}
 if(!feedback&&mode!=='preview'){
  info.prior=forecast(weights,signature,legacySiege)
 }
 return {intelligence:info}
}
function play(g,map,mode,randomSeed=0,legacySiege=false){
 const pref=fixed.includes(mode)?mode:'balanced'
 const result=attempt(g,map,'adaptive',pref,0,[],{...policy(g,mode,legacySiege),randomSeed,legacySiege})
 const {hero,picks,life,gold,actions,damage,casts,moves,ranks}=result
 const builds=actions.filter(a=>a[2]==='build')
 const spend={archer:0,fort:0,spire:0},levels={}
 for(const [,,kind,id,j] of actions){
  if(kind==='build'){
   levels[j]=1
   spend[id]+=units[id][2]
  }
  if(kind==='upgrade')spend[id]+=rules.upgradeCosts[levels[j]++-1]
 }
 const total=sum(Object.values(damage))
 const typeDamage=[0,0,0]
 for(const [src,n] of Object.entries(damage))typeDamage[units[src.replace(/\d+$/,'')][1]]+=n
 return {day:g.day,biome:g.biome,encounter:g.encounter,family:g.family,mode,hero,spells:picks.join('/'),
  life,win:+(life>0),perfect:+(life===rules.lives),gold,casts,moves:moves.length,
  order:builds.map(a=>a[3][0]).join(''),...spend,skills:Object.entries(ranks).map(([k,v])=>k+v.join('')).join('/'),
  meleeShare:typeDamage[0]/total,ballisticShare:typeDamage[1]/total,magicShare:typeDamage[2]/total}
}
function run(day,repeat=false){
 // Reproduce the published pre-revision intelligence audit.
 const g=S.createGame(day,4,4),map=layout(g)
 if(repeat)return [1,2,3].flatMap(seed=>['magic','encounter','preview','adaptive','mageSquad'].map(m=>
  ({seed,...play(S.createGame(day,4,4),map,m,seed*65537,true)})))
 return modes.map(m=>play(S.createGame(day,4,4),map,m,0,true))
}
function validate(rows){
 const published=read('practice-days').filter(r=>r.profile==='adaptive'&&r.pref==='balanced')
 assert.equal(published.length,120)
 const groups=Object.groupBy(rows,r=>r.day)
 assert.equal(Object.keys(groups).length,120)
 for(const prev of published){
  const rs=groups[prev.day]
  assert.deepEqual(rs.map(r=>r.mode),modes)
  const index=Object.fromEntries(rs.map(r=>[r.mode,r]))
  const a=index.adaptive
  assert.deepEqual([a.hero,+a.life,+a.casts,+a.moves,+a.gold],[prev.heroes.split('/')[0],+prev.first,+prev.casts,+prev.moves,+prev.gold])
  for(const k of ['preview','encounter'])assert.deepEqual([index[k].hero,index[k].spells],[a.hero,a.spells])
  if(a.encounter==='mixed')assert.deepEqual({...index.biome,mode:'encounter'},index.encounter)
  for(const m of fixed)assert.ok(preferences[m][3].toLowerCase().startsWith(index[m].order))
 }
}
if(!isMainThread&&workerData?.intelligence){
 for(const day of workerData.intelligence)parentPort.postMessage(run(day,workerData.repeat))
}else if(require.main===module){
 const repeat=process.argv.includes('--repeat')
 const days=Array.from({length:120},(_,i)=>20815+i)
 const rows=[],n=Math.min(10,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{intelligence:days.filter((_,j)=>j%n===i),repeat}})
  w.on('message',rs=>{
   rows.push(...rs)
   if(rows.length%(20*rs.length)===0)console.log(rows.length/rs.length,'days')
  }).on('error',reject).on('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day)
  if(repeat){
   assert.equal(rows.length,1800)
   save('tests/lab/intelligence-repeat.csv',rows)
   return
  }
  save('tests/lab/intelligence-days.csv',rows)
  validate(rows)
  console.log(rows.length,'first attempts verified')
 })
}
module.exports={policy,play,run,validate,fixed,modes}
