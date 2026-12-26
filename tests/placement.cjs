// Paired v1 maps and v2 combat. Keep the final tower mix identical between openings.
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {availableParallelism}=require('node:os')
const {Simulation,Actions,GameConfig}=require('./engine.cjs')
const {cast}=require('./balance.cjs')

function run(day,leftOnly,spells,hero,opening,cap=3,move=true,picks=['slam','meteor']){
 const g=Simulation.createGame(day,1,2)
 g.fx=null
 assert.ok(Actions.selectSquad(g,hero,picks).success)
 if(move)assert.ok(Actions.moveHero(g,2).success)
 assert.equal(g.pads[g.spot][0]<g.width/2,move)
 // Site 1 is nearer the entrance. Swap the opening pair without changing purchase order.
 const fort=opening==='fort-first'?0:1
 const sites=[[fort,'fort'],[1-fort,opening==='spire'?'spire':'archer'],[6,'spire'],[3,opening==='spire'?'archer':'spire'],
  [7,'archer'],[4,'spire'],[5,'archer']]
 const allowed=Array.isArray(opening)?opening:sites.filter(([i])=>!leftOnly||g.pads[i][0]<g.width/2)
 assert.equal(allowed.length,leftOnly?4:7)
 // Fill the available sites, then buy level two everywhere before level three.
 const orders=allowed.map(([i,id])=>()=>Actions.buildTower(g,i,id))
 for(let level=2;level<=cap;level++)for(const [i] of allowed)orders.push(()=>Actions.upgradeTower(g,i))
 let next=0,lastGold=-1
 function spend(){
  if(lastGold===g.gold)return
  while(next<orders.length&&orders[next]().success)next++
  lastGold=g.gold
 }
 while(g.stage==='build'){
  spend()
  if(g.points)assert.ok(Actions.upgradeSkill(g,hero,g.wave<=2?0:1).success)
  assert.ok(Actions.startWave(g).success)
  while(g.stage==='fight'){
   spend()
   if(spells)cast(g,{cast:'cluster'})
   Simulation.step(g,1/30)
   assert.ok(g.time<350)
  }
 }
 assert.ok(Simulation.finished(g))
 if(g.wave===4)assert.deepEqual([...g.ranks[hero]],[2,2])
 const towers=g.buildings.filter(Boolean)
 return {life:g.life,perfect:g.life===GameConfig.forGame(g).rules.lives,
  towers:towers.length,upgrades:towers.reduce((sum,t)=>sum+t.level-1,0),
  maxed:next===orders.length,waves:g.stars.length}
}
const variants={left:[true,false],spread:[false,false],leftSpells:[true,true],spreadSpells:[false,true],
 spreadL2:[false,false,2],spreadL2Spells:[false,true,2]}
// Compare the same four sites with the same final inventory. Only the first three
// types change places. Neither hero position consumes a tower site in this grid.
function factors(day){
 const runs=[]
 for(const types of [['fort','archer','spire'],['fort','spire','archer'],['spire','archer','fort']]){
  const order=[[0,types[0]],[1,types[1]],[3,types[2]],[4,'spire']]
  for(const move of [true,false])for(const hero of ['mage','knight','ranger']){
   for(const picks of [['slam','meteor'],['slam','volley'],['meteor','volley']]){
    const {life}=run(day,true,true,hero,order,3,move,picks)
    runs.push({opening:types.slice(0,2).join('+'),side:move?'left':'right',hero,spells:picks.join('+'),life})
   }
  }
 }
 return {day,runs}
}
function compare(day,hero,opening){
 if(opening==='factors')return factors(day)
 const row={day}
 for(const [name,[left,spells,cap]] of Object.entries(variants)){
  row[name]=run(day,left,spells,hero,opening,cap)
 }
 return row
}
if(require.main===module&&!isMainThread){
 for(const day of workerData.days)parentPort.postMessage(compare(day,workerData.hero,workerData.opening))
}
async function benchmark(count,hero,opening){
 const first=Date.UTC(2026,11,25)/86400000
 const size=Math.min(6,availableParallelism(),count),rows=[]
 await Promise.all(Array.from({length:size},(_,i)=>new Promise((resolve,reject)=>{
  const days=[]
  for(let j=i;j<count;j+=size)days.push(first+j)
  const worker=new Worker(__filename,{workerData:{days,hero,opening}})
  worker.on('message',row=>rows.push(row))
  worker.on('error',reject)
  worker.on('exit',code=>code?reject(Error('Worker exited '+code)):resolve())
 })))
 assert.equal(new Set(rows.map(r=>r.day)).size,count)
 return rows.sort((a,b)=>a.day-b.day)
}
if(require.main===module&&isMainThread){
 const count=Number(process.argv[2]??365),hero=process.argv[3]??'mage',file=process.argv[4],opening=process.argv[5]??'spire'
 assert.ok(Number.isInteger(count)&&count>=1&&count<=365)
 assert.ok(['mage','knight','ranger'].includes(hero))
 assert.ok(['archer','fort-first','spire','factors'].includes(opening))
 benchmark(count,hero,opening).then(rows=>{
  if(file)require('node:fs').writeFileSync(file,JSON.stringify({hero,opening,rows}))
  if(opening==='factors')return reportFactors(rows)
  const summary={}
  for(const name of Object.keys(variants)){
   const runs=rows.map(row=>row[name])
   const mean=key=>(runs.reduce((n,r)=>n+r[key],0)/count).toFixed(2)
   summary[name]={wins:runs.filter(r=>r.life>0).length,perfect:runs.filter(r=>r.perfect).length,
    lives:mean('life'),towers:mean('towers'),upgrades:mean('upgrades'),maxed:runs.filter(r=>r.maxed).length}
  }
  console.table(summary)
 })
}

function reportFactors(rows){
 const runs=rows.flatMap(row=>row.runs)
 for(const field of ['side','opening','hero','spells']){
  const stats={}
  for(const [key,group] of Object.entries(Object.groupBy(runs,r=>r[field]))){
   stats[key]={games:group.length,wins:group.filter(r=>r.life>0).length,perfect:group.filter(r=>r.life===10).length,
    lives:(group.reduce((n,r)=>n+r.life,0)/group.length).toFixed(2)}
  }
  console.table(stats)
 }
}
