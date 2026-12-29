// Reedwatch 20888, natural encounter, local ruleset v3. All indices are zero-based.
// Purchases reference roles in order of construction, not absolute site IDs.
const assert=require('node:assert/strict')
const {Simulation:S,Actions:A,GameMap,GameConfig}=require('../engine.cjs').previewEngine()
// Coverage also applies to roads without a bridge or crossing.
const roadLength=g=>g.route.slice(1).reduce((n,p,i)=>n+GameMap.dist(p,g.route[i]),0)
const {cast}=require('../balance.cjs')
const roles=['archer','spire','fort','archer','fort','archer','spire','mage']
const original=[7,4,5,0,3,1,2,6]
// Successful actions in the player's log, in 60 Hz combat ticks since wave start.
// Each purchase is [wave, tick, role, new level]. Keep order if funds arrive late.
const purchases=[
 [1,0,0,1],[1,0,1,1],[1,2557,0,2],[2,1452,2,1],
 [3,0,3,1],[3,2766,4,1],[4,0,5,1],[4,0,6,1],[4,2447,1,2],
 [5,0,3,2],[5,0,2,2],[5,0,6,2],[5,1835,4,2],[5,2910,5,2],[5,4567,1,3]
]
const casts=[
 [3,1472,'meteor',[317.86,190.68]],[3,1767,'slam',[272.72,174.31]],
 [4,1191,'slam',[250.4,194.65]],[4,1442,'meteor',[195.83,186.71]],
 [5,552,'meteor',[72.82,234.33]],[5,916,'slam',[83.73,191.67]],
 [5,2402,'slam',[325.79,124.7]],[5,2573,'meteor',[318.35,88.49]],
 [5,3846,'slam',[76.79,70.14]],[5,4114,'meteor',[79.27,8.14]]
]
function coverage(g,hero='mage'){
 const length=roadLength(g)
 const samples=Array.from({length:400},(_,i)=>GameMap.position(g.route,(i+.5)*length/400))
 return [...roles.slice(0,7),hero].map(id=>g.pads.map(p=>{
  const reach=S.stats(g,id).reach
  const open=samples.map(q=>GameMap.dist(q,p)<=reach)
  const runs=open.filter((hit,i)=>hit&&!open[i-1]).length
  return {open,runs}
 }))
}
const reedwatch=S.createGame(20888,2,3,{family:'causeway'})
const reference=coverage(reedwatch).map((row,i)=>row[original[i]])
// On the four matching switchbacks, carry each click to the corresponding
// straight, preserving its fraction along that leg and distance off the road.
function transfer(route,p){
 assert.equal(route.length,reedwatch.route.length,'Use live aim for other route shapes')
 let best=Infinity,point
 for(let i=1;i<route.length;i++){
  const a=reedwatch.route[i-1],b=reedwatch.route[i],c=route[i-1],d=route[i]
  const axis=a[0]===b[0]?1:0
  const t=Math.min(1,Math.max(0,(p[axis]-a[axis])/(b[axis]-a[axis])))
  const offset=p.map((v,j)=>v-a[j]-t*(b[j]-a[j]))
  const distance=Math.hypot(...offset)
  if(distance>=best)continue
  best=distance
  point=c.map((v,j)=>{
   const leg=j===0?1:0
   const direction=Math.sign((route[leg+1][j]-route[leg][j])*(reedwatch.route[leg+1][j]-reedwatch.route[leg][j]))
   return Math.max(0,Math.min(j===0?400:260,v+t*(d[j]-v)+direction*offset[j]))
  })
 }
 return point
}
function assign(g,placement,hero='mage'){
 if(placement==='indices')return original.slice()
 const map=coverage(g,hero)
 // Match road coverage along normalised progress, preserving separate firing
 // opportunities and coverage near the exit. Give the opening pair extra weight.
 const costs=map.map((row,i)=>row.map(({open,runs})=>{
  // Some classic Woodland sites are beyond even Archer range in v3.
  // Keep the full build, assigning any unavoidable dead site as late as possible.
  if(!runs)return 10000+(i===5?0:1000)
  const target=reference[i]
  const difference=open.reduce((sum,v,j)=>sum+Number(v!==target.open[j]),0)
  const exit=target.open.at(-1)&&!open.at(-1)?60:0
  return (difference+30*Math.abs(runs-target.runs)+exit)*(i<2?2:1)
 }))
 let best=Infinity,answer
 function visit(path,used,cost){
  if(cost>=best)return
  const i=path.length
  if(i===roles.length){best=cost;answer=path;return}
  for(let j=0;j<g.pads.length;j++){
   if(used&(1<<j))continue
   if(placement==='stay'&&(j===g.heroStart)!==(i===7))continue
   visit([...path,j],used|(1<<j),cost+costs[i][j])
  }
 }
 visit([],0,0)
 assert.ok(answer,'No valid placement')
 return answer
}
function aim(g,id,predict){
 // Only use visible targets. Prefer clusters in waves 3–4 and Ogres in wave 5.
 const {rules,enemies}=GameConfig.forGame(g)
 const mobs=g.mobs.filter(m=>m.hp>0&&!(id==='slam'&&enemies[m.id][6]===0)).map(m=>{
  if(!predict||id!=='meteor')return m
  const travel=rules.meteorFlight*enemies[m.id][2]*(1+g.wave*rules.speedGrowth)
  return {id:m.id,p:GameMap.position(g.route,m.progress+travel)??m.p}
 })
 const radius=S.stats(g,id).reach
 let point,score=0
 for(const m of mobs){
  const hits=mobs.filter(other=>GameMap.dist(m.p,other.p)<=radius)
  const value=hits.length+hits.filter(other=>other.id==='ogre'||other.id==='elite_ogre').length*100
  if(value>score){point=m.p;score=value}
 }
 return point
}
function run(day,{placement='coverage',timing='recorded',aiming='live',generator=2,biome,family=generator===2?'causeway':undefined,encounter,ogreLimit,fortFirst=false,hero='mage'}={}){
 assert.ok(['coverage','indices','stay'].includes(placement))
 assert.ok(['recorded','affordable'].includes(timing))
 assert.ok(['live','lead','road','cluster'].includes(aiming)||(aiming==='original'&&day===20888&&family==='causeway'))
 const g=S.createGame(day,generator,generator===4?4:3,{biome,family,encounter,ogreLimit})
 g.fx=null
 const sites=assign(g,placement,hero)
 const length=roadLength(g)
 assert.ok(A.selectSquad(g,hero,['slam','meteor']).success)
 if(sites[7]!==g.spot)assert.ok(A.moveHero(g,sites[7]).success)
 const waves=[],orders=[],spells=[]
 let next=0
 while(g.stage==='build'){
  const wave=g.wave+1,start=Math.round(g.time*60)
  const queue=casts.filter(a=>a[0]===wave)
  let peak=0
  function buy(tick){
   while(next<purchases.length){
    const [w,t,role,level]=purchases[next]
    // Swap only the first three builds. Keep the Archer upgrade, target sites
    // and every subsequent purchase identical to the distributed plan.
    const i=fortFirst&&level===1&&role<3?[2,0,1][role]:role
    if(w>wave||(w===wave&&timing==='recorded'&&t>tick))break
    const site=sites[i]
    const result=level===1?A.buildTower(g,site,roles[i]):A.upgradeTower(g,site)
    if(!result.success)break
    assert.equal(g.buildings[site].level,level)
    orders.push({wave,tick,site,id:roles[i],level})
    next++
   }
  }
  buy(0)
  if(g.points)assert.ok(A.upgradeSkill(g,hero,wave<=3?0:1).success)
  assert.ok(A.startWave(g).success)
  while(g.stage==='fight'){
   const tick=Math.round(g.time*60)-start
   buy(tick)
   if(aiming==='cluster'){
    if(tick%2===0)cast(g,{cast:'cluster'},{Actions:A,Simulation:S})
   }else if(queue.length&&tick>=queue[0][1]){
    const [,,id,position]=queue[0]
    const p=aiming==='original'?position:aiming==='road'?transfer(g.route,position):aim(g,id,aiming==='lead')
    if(p&&A.castSpell(g,id,p).success){spells.push({wave,tick,id,p});queue.shift()}
   }
   S.step(g,1/60)
   for(const m of g.mobs)peak=Math.max(peak,m.progress/length)
   assert.ok(g.time<1200)
  }
  waves.push({life:g.life,kills:g.kills,peak:g.life<g.before?1:peak})
 }
 return {day,name:g.name,sites,life:g.life,kills:g.kills,gold:g.gold,time:+g.time.toFixed(2),waves,orders,spells}
}
module.exports={run,assign,towers:roles.slice(0,7)}
if(require.main===module){
 const days=process.argv.slice(2).map(Number)
 const rows=[]
 for(const day of days.length?days:[20888,20863,20872,20873]){
  const modes=['live','lead']
  if(S.createGame(day,2,3,{family:'causeway'}).route.length===reedwatch.route.length)modes.unshift('road')
  for(const aiming of modes)for(const timing of ['recorded','affordable']){
   const r=run(day,{timing,aiming})
   rows.push({day,aiming,timing,lives:r.waves.map(w=>w.life).join('/'),kills:r.kills,time:r.time})
  }
 }
 console.table(rows)
}
