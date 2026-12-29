// Run from the repository root: node tests/lab/profiles.cjs 120 20815 [results.json]
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {Simulation:S,Actions:A,GameConfig,GameMap}=require('../engine.cjs')
const {run:reedwatch}=require('./reedwatch.cjs')
const {geometry}=require('../causeway-placement.cjs')
const {units,enemies,rules}=GameConfig.get(4)
const targets={
 casual:{win:[60,75],perfect:[5,10]},
 competent:{win:[85,95],perfect:[20,35]},
 adaptive:{win:[95,100],perfect:[40,60]},
 expert:{win:[100,100],perfect:[80,95]}
}
const plans={
 casual:['knight','meteor','volley','AFSAAFS'],
 competent:['mage','meteor','slam','ASFAFAS'],
 ballistic:['ranger','volley','meteor','AASAFAS'],
 magic:['mage','meteor','volley','SSAFSAS'],
 melee:['knight','slam','meteor','FASFFAS']
}
const towers={A:'archer',F:'fort',S:'spire'}
const trials=['adaptive','competent','ballistic','magic','melee','reedwatch']
const byBest=(values,score)=>values.reduce((a,b)=>score(b)>score(a)?b:a)

// Squad selection happens before the first preview. Only use the public encounter.
function squad(mode,encounter){
 if(mode!=='adaptive')return plans[mode]
 const style={swarm:'ballistic',court:'ballistic',raiders:'ballistic',legion:'magic',siege:'magic',flood:'melee'}
 return plans[style[encounter]??'competent']
}
// Query the real combat formula on a dummy target, including elite resistances.
const matchups=Object.fromEntries(Object.keys(units).map(id=>[id,Object.fromEntries(Object.keys(enemies).map(enemy=>{
 const m={id:enemy,hp:1000}
 S.hit({rulesetVersion:4},m,{type:units[id][1],power:100})
 return [enemy,(1000-m.hp)/100]
}))]))
function affinity(tower,preview){
 let value=0,weight=0
 for(const [id,count] of Object.entries(preview)){
  const hp=count*enemies[id][1]
  value+=hp*matchups[tower][id]
  weight+=hp
 }
 return value/weight
}
function play(day,mode,options={}){
 const g=S.createGame(day,4,4)
 const casual=mode==='casual',adaptive=mode==='adaptive'
 // Separate the initial commitment from later decisions. Defaults preserve
 // the published profiles so experiments can change one policy at a time.
 const {shopping=adaptive?'preview':'fixed',live=false,move=adaptive,aim=adaptive,
  squadMode=mode,reaction=1.5}=options
 assert.ok(['fixed','preview','afterOpening','afterLeak'].includes(shopping))
 assert.ok(Number.isFinite(reaction)&&reaction>0)
 assert.ok(!casual||(!live&&shopping==='fixed'),'Casual has its own limited purchase schedule')
 const [hero,first,second]=squad(squadMode,g.encounter)
 const order=squad(mode,g.encounter)[3]
 assert.ok(A.selectSquad(g,hero,[first,second]).success)
 g.fx=null
 const {road,length}=geometry(g)
 const sites=g.pads.map((_,j)=>j)
 const coverage={}
 for(const id of [hero,...Object.values(towers)]){
  const reach=S.stats(g,id).reach
  coverage[id]=sites.map(j=>road.filter(p=>p.d[j]<=reach).map(p=>p.s))
 }
 const free=()=>sites.filter(j=>!g.buildings[j]&&j!==g.spot)
 function location(id,available){
  if(casual)return byBest(available,j=>-GameMap.dist(g.pads[j],g.route[0]))
  return byBest(available,j=>coverage[id][j].reduce((n,s)=>n+1-.25*s/length,0))
 }
 const start=casual?g.spot:location(hero,sites)
 if(start!==g.spot)assert.ok(A.moveHero(g,start).success)
 const built=[],lives=[],casts=[],moves=[],orders=[],liveOrders=[],remainingGold=[]
 const responds=()=>shopping==='preview'||(shopping==='afterOpening'&&g.wave>0)||
  (shopping==='afterLeak'&&g.life<rules.lives)
 function buy(preview,during=false){
  const purchases=[],adaptBuild=responds()
  // Casual earns at most two tower upgrades, one each before waves 3 and 5.
  if(casual&&(g.wave===2||g.wave===4)){
   const j=built[g.wave===2?0:1]
   if(A.upgradeTower(g,j).success)purchases.push('upgrade '+j)
  }
  // Expand to four towers, upgrade the opening pair, then fill out the road.
  const upgrades=()=>built.filter(j=>g.buildings[j].level<3)
  while(true){
   const n=built.length
   const upgrade=!casual&&(n===7||n===4&&built.filter(j=>g.buildings[j].level===2).length<2)
   if(upgrade){
    const candidates=upgrades()
    if(!candidates.length)break
    const j=byBest(candidates,j=>{
     const {id,level}=g.buildings[j]
     return (adaptBuild?affinity(id,preview)*coverage[id][j].length:1)/level
    })
    if(!A.upgradeTower(g,j).success)break
    purchases.push('upgrade '+j)
   }else{
    const id=adaptBuild?byBest(Object.values(towers),id=>{
     const count=built.filter(j=>g.buildings[j].id===id).length
     const j=location(id,free())
     return affinity(id,preview)*Math.sqrt(coverage[id][j].length/units[id][4])/(1+.32*count)
    }):towers[order[n]]
    const j=location(id,free())
    if(!A.buildTower(g,j,id).success)break
    built.push(j)
    purchases.push(id+' '+j)
   }
   if(during||casual&&(g.wave||purchases.length===2))break
  }
  if(!during)orders.push(purchases)
  else if(purchases.length)liveOrders.push({wave:g.wave+1,time:g.time,life:g.life,order:purchases[0]})
 }
 function react(){
  const lead=g.mobs.find(m=>m.hp>0&&matchups[hero][m.id]>0)
  if(!lead||g.time-(moves.at(-1)?.time??-Infinity)<4)return
  const routes=coverage[hero]
  if(lead.progress<=(routes[g.spot].at(-1)??0))return
  const options=free().filter(j=>routes[j].some(s=>s>lead.progress))
  if(!options.length)return
  const j=byBest(options,j=>routes[j].filter(s=>s>lead.progress).length)
  assert.ok(A.moveHero(g,j).success)
  moves.push({time:g.time,site:j})
 }
 while(g.stage==='build'){
  const preview=g.waves[g.wave]
  buy(preview)
  if(g.points&&(!casual||g.wave===1))assert.ok(A.upgradeSkill(g,hero,g.wave<=2?0:1).success)
  assert.ok(A.startWave(g).success)
  let used=false,nextBuy=null
  while(g.stage==='fight'){
   S.step(g,casual?2:.75)
   assert.ok(g.time<1200)
   if(g.stage!=='fight')break
   if(live&&(shopping==='fixed'||responds())){
    nextBuy??=g.time+reaction
    if(g.time+1e-8>=nextBuy){
     buy(preview,true)
     nextBuy=g.time+reaction
    }
   }
   if(move)react()
   if(casual){
    if(!used&&g.mobs.length>=5&&A.castSpell(g,first,g.mobs[2].p).success){
     used=true
     casts.push(first)
    }
    continue
   }
   for(const spell of g.spells){
    if(!A.canCast(g,spell).success)continue
    const mobs=g.mobs.filter(m=>matchups[spell][m.id]>0)
    if(!mobs.length)continue
    const radius=S.stats(g,spell).reach
    const score=m=>mobs.reduce((n,t)=>n+(GameMap.dist(m.p,t.p)<=radius?
     (aim?matchups[spell][t.id]*(t.id.endsWith('ogre')?4:1):1):0),0)
    const target=byBest(mobs,score)
    if(score(target)<3)continue
    assert.ok(A.castSpell(g,spell,target.p).success)
    casts.push(spell)
    break
   }
  }
  lives.push(g.life)
  remainingGold.push(g.gold)
 }
 return {life:g.life,lives,hero,spells:g.spells,orders,moves,casts:casts.length,liveOrders,remainingGold}
}
function compare(day){
 const g=S.createGame(day,4,4)
 const results={}
 for(const mode of [...Object.keys(plans),'adaptive'])results[mode]=play(day,mode)
 const r=reedwatch(day,{generator:4,hero:'mage',aiming:'cluster'})
 results.reedwatch={life:r.life,lives:r.waves.map(w=>w.life)}
 // Practice can use completed scores. Never feed them into single-attempt play.
 const best=byBest(trials,k=>results[k].life)
 results.expert={life:results[best].life,lives:results[best].lives,plan:best}
 return {day,biome:g.biome,family:g.family,encounter:g.encounter,population:g.population,results}
}
function measure(rows,key){
 const wins=rows.filter(r=>r.results[key].life>0).length
 const perfect=rows.filter(r=>r.results[key].life===rules.lives).length
 const status=(n,[a,b])=>100*n<a*rows.length?'below':100*n>b*rows.length?'above':'within'
 const t=targets[key]
 return {wins,perfect,...(t?{winBand:status(wins,t.win),perfectBand:status(perfect,t.perfect)}:{})}
}
function summarize(rows){
 const keys=[...Object.keys(targets),'ballistic','magic','melee','reedwatch']
 const groups={all:rows,...Object.groupBy(rows,r=>r.biome),...Object.groupBy(rows,r=>r.encounter),
  ...Object.groupBy(rows,r=>r.population.includes('ogre')?'ogres':'noOgres')}
 return Object.fromEntries(Object.entries(groups).map(([name,group])=>[name,{days:group.length,
  ...Object.fromEntries(keys.map(k=>[k,measure(group,k)]))}]))
}
function adaptation(rows){
 const fixed=trials.filter(k=>k!=='adaptive')
 const best=byBest(fixed,k=>measure(rows,k).perfect)
 const perfect=(row,key)=>row.results[key].life===rules.lives
 const compareWith=key=>({
  gained:rows.filter(r=>perfect(r,'adaptive')&&!perfect(r,key)).length,
  lost:rows.filter(r=>!perfect(r,'adaptive')&&perfect(r,key)).length
 })
 const only=Object.fromEntries(trials.map(k=>[k,rows.filter(r=>perfect(r,k)&&trials.every(j=>j===k||!perfect(r,j))).map(r=>r.day)]))
 return {best,versusBest:compareWith(best),versusCompetent:compareWith('competent'),only,
  allPerfect:rows.filter(r=>trials.every(k=>perfect(r,k))).length,
  nonePerfect:rows.filter(r=>!perfect(r,'expert')).map(r=>r.day),
  allLost:rows.filter(r=>!r.results.expert.life).map(r=>r.day)}
}
module.exports={compare,play,squad,affinity,targets,trials,measure,summarize,adaptation}
if(!isMainThread&&workerData?.profiles)parentPort.postMessage(workerData.profiles.map(compare))
else if(require.main===module){
 const count=Number(process.argv[2]??120),first=Number(process.argv[3]??20815)
 assert.ok(Number.isSafeInteger(count)&&count>0&&Number.isSafeInteger(first))
 const days=Array.from({length:count},(_,i)=>first+i)
 const n=Math.min(count,6,require('node:os').availableParallelism())
 Promise.all(Array.from({length:n},(_,j)=>new Promise((resolve,reject)=>{
  const worker=new Worker(__filename,{workerData:{profiles:days.filter((_,i)=>i%n===j)}})
  worker.once('message',resolve).once('error',reject)
 }))).then(parts=>{
  const rows=parts.flat().sort((a,b)=>a.day-b.day)
  const summary=summarize(rows),switching=adaptation(rows)
  console.table(summary.all)
  console.log(switching)
  if(process.argv[4])require('node:fs').writeFileSync(process.argv[4],JSON.stringify({targets,summary,switching,rows},null,2)+'\n')
 })
}
