// Fixed input traces on the three geometry study maps. Never applied to live games.
const assert=require('node:assert/strict')
const {gameOn,terrain}=require('./geometry.cjs')
const {attempt,layout}=require('./player.cjs')
const {Simulation:S,Actions:A}=require('../engine.cjs')
const api=require('./engine.cjs').experimental()
const days=[20844,20875,20893]
const fresh=day=>gameOn(terrain(day,'choke'),S.createGame(day,4,4))
function baseline(day){
 const g=fresh(day)
 const a=attempt(g,layout(g),'expert','balanced',0,[],{legacySiege:true})
 return {day,hero:a.hero,picks:a.picks,actions:a.actions}
}
function input(g,action,A){
 const [w,t,k,x,y,z]=action
 switch(k){
  case 'build':return A.buildTower(g,y,x)
  case 'upgrade':return A.upgradeTower(g,y)
  case 'sell':return A.sellTower(g,x)
  case 'move':assert.equal(g.spot,x);return A.moveHero(g,y)
  case 'skill':return A.upgradeSkill(g,x,y)
  case 'cast':return A.castSpell(g,x,[y,z])
  default:throw Error('Unknown action')
 }
}
function replay(plan,{ordinary=false,trace=false,until=5,from=null}={}){
 const {day,hero,picks,actions}=plan
 const sim=ordinary?S:api.Simulation,act=ordinary?A:api.Actions
 let g=from?{...from,...structuredClone({buildings:from.buildings,stars:from.stars,ranks:from.ranks,cool:from.cool,attacks:[],mobs:[]})}:fresh(day)
 const leaks=[],events=[],waves=[]
 let start=0
 if(!ordinary)Object.assign(api.observe,{
  unit:(_,id,j)=>id+j,attack(){},hold(){},
  damage(m,s,amount){
   if(trace&&g.wave===4&&m.id==='elite_ogre')events.push([+(g.time-start).toFixed(2),s.source,Math.round(m.hp-amount)])
  },
  progress(m){if(!m.p)leaks.push([g.wave+1,+(g.time-start).toFixed(2),m.id,Math.ceil(m.hp)])}
 })
 if(!from)assert.ok(act.selectSquad(g,hero,picks).success)
 g.fx=null
 for(let i=g.wave;i<until;i++){
  start=g.time
  let prev=0
  for(const action of actions.filter(x=>x[0]===i)){
   const t=action[1]
   assert.ok(t>=prev)
   if(t&&g.stage==='build')assert.ok(act.startWave(g).success)
   sim.step(g,t-prev)
   if(t&&g.stage!=='fight')return {invalid:action,reason:'wave over',leaks,events}
   prev=t
   const r=input(g,action,act)
   if(!r.success)return {invalid:action,reason:r.reason,leaks,events}
  }
  if(g.stage==='build')assert.ok(act.startWave(g).success)
  sim.step(g,300)
  assert.notEqual(g.stage,'fight')
  waves.push([g.life,g.kills,g.gold])
  if(!g.life)break
 }
 return {waves,leaks,events,g}
}
module.exports={fresh,days,baseline,replay}

// Preserve the exact Expert balanced prefix and all spell targets.
// Alternatives are chosen retrospectively, not by the player profile.
function solution(base){
 const {day}=base
 const actions=base.actions.filter(a=>a[0]<4||['cast','skill'].includes(a[2]))
 const purchases=base.actions.filter(a=>a[0]===4&&['build','upgrade'].includes(a[2]))
 if(day===20844){
  actions.push(...purchases.filter(a=>a[4]===6),
   [4,34,'sell',7],[4,35.7,'move',1,7],[4,48,'move',7,4])
 }else if(day===20875){
  actions.push([4,0,'build','archer',6],[4,0,'upgrade','archer',6],
   [4,13,'upgrade','fort',3],[4,26,'upgrade','fort',2])
 }else{
  assert.equal(day,20893)
  actions.push(...base.actions.filter(a=>a[0]===4&&['build','upgrade','move'].includes(a[2]))
   .map(a=>a[4]===5?[...a.slice(0,4),6]:a))
 }
 actions.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 return {...base,actions}
}
function verify(day){
 const base=baseline(day),plan=solution(base)
 const old=replay(base),ordinary=replay(plan,{ordinary:true})
 const traced=replay(plan,{trace:true})
 for(const r of [old,ordinary,traced])assert.equal(r.invalid,undefined,JSON.stringify(r.invalid))
 assert.deepEqual(traced.waves,ordinary.waves)
 assert.deepEqual(old.waves.slice(0,4),ordinary.waves.slice(0,4))
 assert.equal(ordinary.g.stage,'won')
 assert.equal(ordinary.g.life,10)
 assert.equal(ordinary.g.kills,ordinary.g.queues.flat().length)
 const from=replay(plan,{until:4}).g
 const timing=[]
 for(const shift of [-1,-.5,0,.5,1]){
  const actions=plan.actions.map(a=>{
   const [w,t,k,x,y]=a
   const adjust=day===20844?k==='move'&&y===7:
    day===20875?k==='upgrade'&&x==='fort'&&y===3:x==='fort'&&y===6
   return w===4&&adjust?[w,t+shift,...a.slice(2)]:a
  })
  actions.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  const r=replay({...plan,actions},{from})
  timing.push(r.invalid?'blocked':r.g.life)
 }
 return {...plan,oldLeaks:old.leaks,waves:ordinary.waves,timing}
}
module.exports.solution=solution
module.exports.verify=verify
if(require.main===module){
 const plans=days.map(verify)
 for(const p of plans)console.log(p.day,p.oldLeaks,p.waves.at(-1),p.timing)
 require('node:fs').writeFileSync('tests/lab/choke-solutions.json',JSON.stringify(plans,null,1)+'\n')
}
