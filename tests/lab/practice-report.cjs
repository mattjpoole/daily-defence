const {writeFileSync}=require('node:fs')
const assert=require('node:assert/strict')
const {profiles,preferences}=require('./player.cjs')
const {targets}=require('./profiles.cjs')
const {Simulation:S}=require('../engine.cjs')
const {read}=require('./biome-study.cjs')
const rows=read('practice-goblin-days')
const ids=new Set()
for(const r of rows){
 const id=[r.day,r.profile,r.pref].join('/')
 assert.ok(!ids.has(id)&&r.day>=20815&&r.day<=20934&&preferences[r.pref])
 ids.add(id)
 const lives=r.lives.split('/').map(Number)
 assert.equal(lives.length,+r.attempts)
 assert.equal(lives[0],+r.first)
 assert.equal(Math.max(...lives),+r.best)
 assert.equal(lives.indexOf(10)+1,+r.perfectAt)
 assert.equal(lives.indexOf(10)<0?profiles[r.profile][0]:lives.indexOf(10)+1,lives.length)
}
assert.equal(ids.size,120*24)
const count=(rs,f)=>rs.filter(f).length
const sum=(rs,k)=>rs.reduce((n,r)=>n+Number(r[k]),0)
const fmt=(n,d)=>n+' ('+(100*n/d).toFixed(1)+'%)'
const out=[]
const line=s=>out.push(s)
function results(label,rs){
 const fields=['first','best'].flatMap(k=>[0,9].map(x=>fmt(count(rs,r=>r[k]>x),rs.length)))
 line('| '+[label,rs.length,...fields,count(rs,r=>r.first<10&&r.best==10)].join(' | ')+' |')
}
function table(){
 line('| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |')
 line('|---|---:|---:|---:|---:|---:|---:|')
}
line('# The Art of Defence · Practice over 120 matched days\n')
line('Generator 4 and ruleset 4, seeds 20815–20934. '+sum(rows,'attempts')+' battles across 2,880 independent histories. See [per-day results](practice-goblin-days.csv), [previous practice study](practice-woodland.md) and [implementation notes](practice-notes.md).\n')
line('Every profile plays all six preferences on each day. Overall rates weight preferences equally. Each profile has 720 histories on 120 maps. These are paired simulations, not 720 different days or an estimate of the actual player mix. A perfect defence is also a win. Best retains the most lives within the practice budget.\n')
table()
for(const p in profiles)results(p,rows.filter(r=>r.profile===p))
const prior=read('practice-woodland-days')
const affected=new Set(rows.map(r=>r.day))
for(const day of affected)if(!S.createGame(+day,4,4).population.includes('goblin'))affected.delete(day)
assert.equal(affected.size,57)
for(const [i,r] of rows.entries()){
 const prev=prior[i]
 for(const key of ['day','biome','encounter','profile','pref','seed'])assert.equal(r[key],prev[key])
 if(!affected.has(r.day))assert.deepEqual(r,prev)
}
line('\n## Goblin change · 49 HP and 18 speed → 58 HP and 24 speed\n')
line('Chieftains retain double health. All 1,512 histories on the 63 days without Goblins matched the previous run in every recorded field. See the [parameter trials](goblin-grid.md) and [three-day follow-up](goblin-practice.md).\n')
line('| Profile | First wins | First perfect | Best wins | Best perfect |')
line('|---|---:|---:|---:|---:|')
for(const p in profiles){
 const compare=f=>[prior,rows].map(data=>{
  const rs=data.filter(r=>r.profile===p)
  return (100*count(rs,f)/rs.length).toFixed(1)+'%'
 }).join(' → ')
 line('| '+[p,compare(r=>r.first>0),compare(r=>r.first==10),compare(r=>r.best>0),compare(r=>r.best==10)].join(' | ')+' |')
}
line('\n## Strategy diversity\n')
line('Compare Magic, Ballistic and Melee starting preferences under Competent play. The first attempts above supply one execution per day. [Three additional executions](practice-goblin-repeat.csv) bring the sample to 480 matched cases across 120 days. Best single is the highest rate for one preference across the group. Any is an upper bound from choosing the best of the three in hindsight. All three counts cases where every preference was perfect.\n')
const prefs=['magic','ballistic','melee']
const first=rows.filter(r=>r.profile==='competent'&&prefs.includes(r.pref)).map(r=>({...r,mode:r.pref,life:r.first,seed:'0'}))
const after=[...first,...read('practice-goblin-repeat')]
const before=read('woodland-audit-days').filter(r=>r.terrain===r.natural&&r.pool===r.natural&&r.weights===r.natural)
 .map(r=>({...r,biome:r.terrain,mode:r.pref}))
const id=r=>[r.day,r.seed,r.mode].join('/')
const expected=new Map(before.map(r=>[id(r),r.life]))
for(const r of read('goblin-grid-days')){
 if(r.hp==='58'&&r.speed==='24'&&r.natural==='1'&&r.mode==='competent')expected.set(id({...r,mode:r.pref}),r.life)
}
assert.equal(after.length,1440)
assert.equal(expected.size,1440)
for(const r of after){
 assert.equal(r.life,expected.get(id(r)),id(r))
 expected.delete(id(r))
}
assert.equal(expected.size,0)
line('| Group | Cases | Magic | Ballistic | Melee | Best single | Any | All three |')
line('|---|---:|---:|---:|---:|---:|---:|---:|')
line('| Target | — | — | — | — | 65–80% | 95–100% | 25–40% |')
for(const b of ['All','woodland','marshlands'])for(const [label,data] of [['before',before],['after',after]]){
 const rs=data.filter(r=>b==='All'||r.biome===b)
 const sets=Object.values(Object.groupBy(rs,r=>r.day+'/'+r.seed))
 assert.ok(sets.every(g=>g.length===3))
 const perfect=r=>r.life==10
 const counts=prefs.map(m=>count(rs,r=>r.mode===m&&perfect(r)))
 const fields=[...counts,Math.max(...counts),count(sets,g=>g.some(perfect)),count(sets,g=>g.every(perfect))]
 line('| '+[b+' '+label,sets.length,...fields.map(n=>(100*n/sets.length).toFixed(1)+'%')].join(' | ')+' |')
}
line('\n## Practice and targets\n')
line('| Profile | Win target | Perfect target | First perfect on attempt 1 through 10 | Never perfect | Wins recovered |')
line('|---|---|---|---|---:|---:|')
for(const p in profiles){
 const rs=rows.filter(r=>r.profile===p)
 const distribution=Array.from({length:profiles[p][0]},(_,i)=>count(rs,r=>r.perfectAt==i+1))
 line('| '+[p,...['win','perfect'].map(k=>targets[p][k].join('–')+'%'),distribution.join(' / '),count(rs,r=>!r.perfectAt),count(rs,r=>r.first==0&&r.best>0)].join(' | ')+' |')
}
line('\nThe bands are reference points. First attempts measure accessibility. Best attempts combine strategy revisions with another chance to execute under different seeded delays and errors. A gain cannot be attributed solely to learning.\n')
line('## Matched differences\n')
line('| Compared profiles | First perfect gained | First perfect lost | Best perfect gained | Best perfect lost |')
line('|---|---:|---:|---:|---:|')
const names=Object.keys(profiles)
for(let i=1;i<names.length;i++){
 const a=rows.filter(r=>r.profile===names[i-1]),b=rows.filter(r=>r.profile===names[i])
 const diff=['first','best'].flatMap(k=>[true,false].map(win=>count(b,(r,j)=>{
  assert.equal(r.day+r.pref,a[j].day+a[j].pref)
  return (r[k]==10)===win&&(a[j][k]==10)!==win
 })))
 line('| '+[names[i]+' vs '+names[i-1],...diff].join(' | ')+' |')
}
line('\n## First-attempt behaviour\n')
line('| Profile | Mean casts | Mean combat moves | Interceptions | Mean damage after moves | Mean unspent gold | Sales | Gold lost to sales |')
line('|---|---:|---:|---:|---:|---:|---:|---:|')
for(const p in profiles){
 const rs=rows.filter(r=>r.profile===p)
 const avg=k=>(sum(rs,k)/rs.length).toFixed(2)
 line('| '+[p,avg('casts'),avg('moves'),sum(rs,'interceptions'),avg('damageAfterMoves'),avg('gold'),sum(rs,'sales'),sum(rs,'loss')].join(' | ')+' |')
}
for(const k of ['pref','biome','encounter']){
 line('\n## By '+(k==='pref'?'preference':k)+'\n')
 table()
 for(const [v,group] of Object.entries(Object.groupBy(rows,r=>r[k])))
  for(const p in profiles)results(v+' · '+p,group.filter(r=>r.profile===p))
}
writeFileSync('tests/lab/practice-goblin.md',out.join('\n')+'\n')
