// Local experiment. Pair all three defences on the same natural map and queues.
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {Simulation,Actions,GameMap}=require('./engine.cjs').previewEngine()
const {cast}=require('./balance.cjs')
const {dist,position}=GameMap
const zones=['entrance','crossing','keep']

function geometry(g){
 // The original Woodland bridge lies on the straight between bends 4 and 5.
 const {from,to}=g.terrain.crossings?.[0]??{from:g.route[4],to:g.route[5]}
 let length=0,crossing
 for(let i=1;i<g.route.length;i++){
  const a=g.route[i-1],b=g.route[i],span=dist(a,b)
  if(dist(a,from)+dist(from,to)+dist(to,b)===span)crossing=length+dist(a,from)+dist(from,to)/2
  length+=span
 }
 assert.ok(crossing>0&&crossing<length)
 const road=[]
 for(let s=10;s<length;s+=2){
  const p=position(g.route,s)
  road.push({s,d:g.pads.map(q=>dist(q,p))})
 }
 return {road,length,crossing}
}

// Find the nearest stretch with overlapping fire, preferring substantial coverage
// over a single point of contact. Never use combat results to select the sites.
function plan(g,{road,length,crossing},zone,heroId='mage',partner='archer'){
 const target={entrance:10,crossing,keep:length}[zone]
 const reach=id=>Simulation.stats(g,id).reach
 const fort=reach('fort'),supportReach=reach(partner),heroReach=reach(heroId),spire=reach('spire')
 const sites=[...g.pads.keys()]
 let best
 for(const f of sites){
  const held=road.filter(p=>p.d[f]<=fort)
  if(!held.length)continue
  for(const a of sites){
   if(a===f)continue
   const overlap=held.filter(p=>p.d[a]<=supportReach)
   const focus=overlap.length?overlap:held
   const point=focus.reduce((x,y)=>Math.abs(x.s-target)<=Math.abs(y.s-target)?x:y)
   const shared=focus.filter(p=>Math.abs(p.s-point.s)<=60)
   const score=Math.abs(point.s-target)+point.d[f]+point.d[a]*.5-2*shared.length+(overlap.length?0:200)
   if(best&&score>=best.score)continue
   best={f,a,score,point,shared,paired:!!overlap.length}
  }
 }
 const {f,a,point,shared,paired}=best
 const remaining=sites.filter(i=>i!==f&&i!==a)
 function pick(radius){
  const cost=i=>point.d[i]-2*shared.filter(p=>p.d[i]<=radius).length
  remaining.sort((x,y)=>cost(x)-cost(y))
  return remaining.shift()
 }
 const hero=pick(heroReach)
 return {hero,sites:[f,a,pick(spire),pick(spire)],paired,
  support:shared.some(p=>p.d[hero]<=heroReach),at:point.s,offset:Math.abs(point.s-target)}
}

function play(day,{hero,sites},spells,ids=['fort','archer','spire','spire'],encounter='control',metrics,options={}){
 const {runtime={Simulation,Actions},heroId='mage',picks=['slam','meteor'],trace}=options
 const {Simulation:sim,Actions:commands}=runtime
 const g=sim.createGame(day,2,options.ruleset??2,{encounter,family:options.family??'causeway'})
 g.fx=null
 assert.ok(commands.selectSquad(g,heroId,picks).success)
 if(hero!==g.spot)assert.ok(commands.moveHero(g,hero).success)
 const builds=sites.map((i,j)=>()=>commands.buildTower(g,i,ids[j]))
 const upgrades=sites.map(i=>()=>commands.upgradeTower(g,i))
 const orders=sites.length===3&&!options.buildFirst?
  [...builds.slice(0,2),...upgrades.slice(0,2),builds[2],upgrades[2],...upgrades]:
  [...builds,...upgrades,...upgrades]
 let next=0,last=-1
 function spend(){
  if(last===g.gold)return
  while(next<orders.length){
   const before=g.gold
   if(!orders[next]().success)break
   trace?.purchase(g,before-g.gold)
   next++
  }
  last=g.gold
 }
 while(g.stage==='build'){
  trace?.begin(g)
  spend()
  assert.ok(next>=1,'Starting gold cannot buy the first tower')
  if(g.points)assert.ok(commands.upgradeSkill(g,heroId,g.wave<=2?0:1).success)
  assert.ok(commands.startWave(g).success)
  while(g.stage==='fight'){
   spend()
   if(spells)cast(g,{cast:'cluster'},runtime)
   sim.step(g,1/30)
   assert.ok(g.time<1200,'Simulation exceeded 1200 combat seconds')
  }
  trace?.end(g)
  if(metrics)metrics.push(g.life)
 }
 assert.ok(sim.finished(g))
 return g.life
}
function compare(day){
 const g=Simulation.createGame(day,2,2,{family:'causeway',encounter:'control'}),geo=geometry(g)
 const row={day,edge:g.entrances[0].edge,length:geo.length,crossingAt:geo.crossing}
 for(const zone of zones){
  const setup=plan(g,geo,zone)
  row[zone]={...setup,active:play(day,setup,true),passive:play(day,setup,false)}
 }
 return row
}
function report(rows){
 for(const mode of ['active','passive']){
  const stats={}
  for(const zone of zones){
   const lives=rows.map(r=>r[zone][mode])
   stats[zone]={wins:lives.filter(n=>n>0).length,perfect:lives.filter(n=>n===10).length,
    mean:(lives.reduce((a,b)=>a+b,0)/rows.length).toFixed(2),
    outright:rows.filter(r=>zones.every(z=>z===zone||r[zone][mode]>r[z][mode])).length}
  }
  console.log(mode,rows.length)
  console.table(stats)
 }
}
module.exports={geometry,plan,play,zones}
if(require.main===module&&!isMainThread){
 for(const day of workerData)parentPort.postMessage(compare(day))
}else if(require.main===module){
 const count=Number(process.argv[2]??365),file=process.argv[3]
 assert.ok(Number.isInteger(count)&&count>0)
 const rows=[],size=Math.min(count,6,require('node:os').availableParallelism())
 for(let i=0;i<size;i++){
  const days=[]
  for(let j=i;j<count;j+=size)days.push(20812+j)
  const worker=new Worker(__filename,{workerData:days})
  worker.on('message',row=>{
   rows.push(row)
   if(rows.length%30===0)console.log(rows.length,'seeds complete')
   if(rows.length===count){
    rows.sort((a,b)=>a.day-b.day)
    assert.equal(new Set(rows.map(r=>r.day)).size,count)
    if(file)require('node:fs').writeFileSync(file,JSON.stringify(rows))
    report(rows)
   }
  })
 }
}
