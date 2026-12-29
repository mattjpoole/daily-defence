// Matched first attempts. Record tick-level progress, then replay interventions
// from the first affected input in a separate, unmodified combat ruleset.
const assert=require('node:assert/strict')
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const fs=require('node:fs')
const {attempt,layout,profiles,preferences}=require('./player.cjs')
const {save}=require('./practice.cjs')
const {Simulation:S,Actions:A,observe,GameConfig}=require('./engine.cjs').experimental()
const {rules}=GameConfig.get(4)
Object.assign(observe,{unit:(_,id,j)=>id+j,damage(){},attack(){},progress(){},hold(){}})
const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0)
const round=n=>+n.toFixed(3)
function snapshot(g){
 // Map, queue and config are read-only. Clone all mutable combat state.
 const {mobs,attacks,buildings,cool,ranks,stars}=g
 return {...g,...structuredClone({mobs,attacks,buildings,cool,ranks,stars})}
}
function replay(branch,actions,omit){
 const {g,offset}=branch
 let previous=actions[offset][1],blocked=0
 for(let i=offset;i<actions.length&&g.stage==='fight';i++){
  const [wave,t,kind,x,y,z]=actions[i]
  if(wave!==g.wave)break
  if(kind===omit)continue
  S.step(g,t-previous)
  if(g.stage!=='fight')break
  previous=t
  const result=kind==='cast'?A.castSpell(g,x,[y,z]):kind==='move'?A.moveHero(g,y):
   kind==='sell'?A.sellTower(g,x):kind==='upgrade'?A.upgradeTower(g,y):A.buildTower(g,y,x)
  if(!result.success)blocked++
 }
 S.step(g,300)
 assert.notEqual(g.stage,'fight')
 return {life:g.life,gold:g.gold,blocked}
}
function tracker(length){
 const waves=[]
 let w
 return {waves,
  start(index,line){
   w={line,units:[],branches:{}}
   waves[index]=w
  },
  before(g,kind,offset){
   w.branches[kind]??={g:snapshot(g),offset}
  },
  progress(m){
   const u=w.units[m.key-1]??={max:m.max,progress:0}
   u.progress=m.p?Math.min(1,m.progress/length):1
   if(u.progress>w.line&&u.hp===undefined)u.hp=m.hp
  }
 }
}
function measure(day,profile,pref,map,check=false){
 const g=S.createGame(day,4,4)
 const audit=tracker(map.length)
 const a=attempt(g,map,profile,pref,0,[],{audit,legacySiege:true})
 return a.waves.map((w,i)=>{
  const {line,units,branches}=audit.waves[i]
  const crossed=units.filter(u=>u.hp!==undefined)
  const acts=a.actions.filter(x=>x[0]===i)
  const before=i?a.waves[i-1].life:rules.lives
  assert.equal(units.length,g.stage==='lost'&&i===g.wave?g.next:sum(Object.values(w.preview),n=>n))
  const row={day,biome:g.biome,encounter:g.encounter,profile,pref,hero:a.hero,wave:i+1,
   enemies:units.length,mean:round(sum(units,u=>u.progress)/units.length),
   furthest:round(Math.max(...units.map(u=>u.progress))),late:units.filter(u=>u.progress>=.8).length,
   line:round(line),crossed:crossed.length,crossHP:round(sum(crossed,u=>u.hp)),
   crossMax:round(sum(crossed,u=>u.max)),spawnHP:round(sum(units,u=>u.max)),
   leaks:w.leaks.length,lost:before-w.life,life:w.life,gold:w.gold}
  for(const kind of ['cast','move']){
   const branch=branches[kind]
   const n=acts.filter(x=>x[1]>0&&x[2]===kind).length
   assert.equal(!!n,!!branch)
   row[kind]=n
   if(branch&&check){
    const full=replay({...branch,g:snapshot(branch.g)},a.actions,null)
    assert.deepEqual(full,{life:w.life,gold:w.gold,blocked:0})
   }
   const alt=branch?replay(branch,a.actions,kind):{life:w.life,blocked:0}
   row[kind+'Saved']=w.life-alt.life
   row[kind+'Blocked']=alt.blocked
  }
  return row
 })
}
function run(day){
 const map=layout(S.createGame(day,4,4))
 const rows=[]
 for(const p in profiles)for(const pref in preferences)rows.push(...measure(day,p,pref,map,day===20815))
 return rows
}
function validate(rows){
 const [head,...lines]=fs.readFileSync('tests/lab/practice-days.csv','utf8').trim().split(/\r?\n/)
 const groups=Object.groupBy(rows,r=>[r.day,r.profile,r.pref].join('/'))
 assert.equal(Object.keys(groups).length,2880)
 for(const line of lines){
  const r=Object.fromEntries(line.split(',').map((v,i)=>[head.split(',')[i],v]))
  const group=groups[[r.day,r.profile,r.pref].join('/')]
  const end=group.at(-1)
  assert.deepEqual([end.life,end.gold,sum(group,w=>w.cast),sum(group,w=>w.move)],
   [+r.first,+r.gold,+r.casts,+r.moves])
 }
}
if(!isMainThread&&workerData?.pressure){
 for(const d of workerData.pressure)parentPort.postMessage(run(d))
}else if(require.main===module){
 const n=Math.min(10,require('node:os').availableParallelism())
 const days=Array.from({length:120},(_,i)=>20815+i)
 const rows=[]
 let done=0
 Promise.all(Array.from({length:n},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{pressure:days.filter((_,j)=>j%n===i)}})
  w.on('message',data=>{
   rows.push(...data)
   if(++done%10===0)console.log(done,'days')
  }).on('error',reject).on('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(()=>{
  rows.sort((a,b)=>a.day-b.day)
  validate(rows)
  save('tests/lab/pressure-waves.csv',rows)
  console.log(rows.length,'waves verified')
 })
}
module.exports={measure,tracker,run,validate}
