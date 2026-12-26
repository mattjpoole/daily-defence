// Local v3 comparison. Choose heroes before running any combat.
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const runtime=require('../engine.cjs').previewEngine()
const {Simulation:S,GameConfig}=runtime
const {geometry,plan,play}=require('../causeway-placement.cjs')
const reed=require('./reedwatch.cjs')
const families=['causeway','longroad','choke','classic']
const builds={original:['fort','archer','spire'],double:['fort','fort','spire'],
 arcane:['fort','spire','spire'],reedwatch:reed.towers}
function prepare(g,geo,build,hero){
 const ids=builds[build]
 if(build==='reedwatch'){
  const sites=reed.assign(g,'coverage',hero)
  return {sites:sites.slice(0,7),hero:sites[7]}
 }
 const setup=plan(g,geo,'entrance',hero,ids[1])
 return {sites:setup.sites.slice(0,3),hero:setup.hero}
}
// Approximate useful damage by attack rate times fraction of road in range.
// Ask the active ruleset for hit damage, including resistance and weakness.
function fire(g,road,id,site,enemy){
 const s=S.stats(g,id),target={id:enemy,hp:1000}
 S.hit(g,target,s)
 const fraction=road.filter(p=>p.d[site]<=s.reach).length/road.length
 return fraction*(1000-target.hp)*s.count/s.delay
}
function choose(g,geo,build){
 const {heroes,enemies}=GameConfig.forGame(g)
 const lead={flood:'wolf',legion:'guard'}[g.encounter]
 assert.ok(lead||g.encounter==='mixed')
 const plans={},scores={},threats=Object.keys(enemies)
 for(const hero of heroes){
  const setup=plans[hero]=prepare(g,geo,build,hero)
  let score=0
  for(const enemy of threats){
   // Half the weight goes to the signature threat, the rest to possible support.
   const weight=!lead ? 1/threats.length : enemy===lead ? .5 : .5/(threats.length-1)
   const towers=builds[build].reduce((sum,id,i)=>sum+fire(g,geo.road,id,setup.sites[i],enemy),0)
   const extra=fire(g,geo.road,hero,setup.hero,enemy)
   score+=weight*Math.log1p(extra/(1+towers))
  }
  scores[hero]=score
 }
 const strategy=heroes.reduce((a,b)=>scores[b]>scores[a]?b:a)
 return {plans,scores,fixed:'mage',encounterAware:lead==='wolf'?'knight':'mage',strategy}
}
function compare(day,family){
 const g=S.createGame(day,2,3,{family}),geo=geometry(g)
 return Object.entries(builds).map(([build,ids])=>{
  const {plans,scores,...choices}=choose(g,geo,build)
  const lives={}
  for(const [hero,setup] of Object.entries(plans)){
   if(build==='reedwatch'){
    const result=reed.run(day,{family,hero,aiming:'cluster'})
    assert.deepEqual(result.sites,[...setup.sites,setup.hero])
    lives[hero]=result.life
   }else lives[hero]=play(day,setup,true,ids,g.encounter,null,
    {runtime,ruleset:3,family,heroId:hero,buildFirst:build!=='original'})
  }
  return {day,family,encounter:g.encounter,build,...choices,lives,scores,plans}
 })
}
module.exports={choose,compare}
if(!isMainThread&&workerData?.heroJobs){
 for(const job of workerData.heroJobs)parentPort.postMessage(compare(...job))
}else if(require.main===module){
 const count=Number(process.argv[2]??120),file=process.argv[3],first=Number(process.argv[4]??20812)
 assert.ok(Number.isSafeInteger(count)&&count>0&&Number.isSafeInteger(first))
 const jobs=Array.from({length:count},(_,i)=>families.map(f=>[first+i,f])).flat()
 const n=Math.min(6,jobs.length,require('node:os').availableParallelism()),rows=[]
 for(let i=0;i<n;i++){
  const heroJobs=jobs.filter((_,j)=>j%n===i)
  new Worker(__filename,{workerData:{heroJobs}}).on('message',batch=>{
   rows.push(...batch)
   if(rows.length%160===0)console.log(rows.length*3,'battles complete')
   if(rows.length!==jobs.length*Object.keys(builds).length)return
   rows.sort((a,b)=>a.day-b.day||families.indexOf(a.family)-families.indexOf(b.family))
   if(file)require('node:fs').writeFileSync(file,JSON.stringify(rows))
   for(const key of ['fixed','encounterAware','strategy','knight','ranger']){
    const scores=rows.map(r=>r.lives[r[key]??key])
    console.log(key,scores.filter(v=>v>0).length,'wins',scores.filter(v=>v===10).length,'perfect')
   }
  })
 }
}
