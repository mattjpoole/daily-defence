const assert=require('node:assert/strict')
const {writeFileSync}=require('node:fs')
const {profiles,preferences}=require('./player.cjs')
const {targets}=require('./profiles.cjs')
const {read}=require('./biome-study.cjs')
const {Simulation:S}=require('../engine.cjs')
const rows=read('practice-garrison-days'),extra=read('practice-garrison-repeat')
const days=Array.from({length:120},(_,i)=>21055+i)
const games=new Map(days.map(d=>[String(d),S.createGame(d,4,4)]))
const histories=new Set()
for(const r of rows){
 const g=games.get(r.day)
 assert.equal(g.biome,r.biome)
 assert.equal(g.encounter,r.encounter)
 assert.ok(preferences[r.pref])
 histories.add([r.day,r.profile,r.pref].join('/'))
 const lives=r.lives.split('/').map(Number)
 assert.ok(lives.every(n=>Number.isInteger(n)&&n>=0&&n<=10))
 assert.equal(lives[0],+r.first)
 assert.equal(Math.max(...lives),+r.best)
 assert.equal(lives.indexOf(10)+1,+r.perfectAt)
 assert.equal(lives.length,+r.attempts)
 assert.equal(lives.length,+r.perfectAt||profiles[r.profile][0])
 assert.ok(lives.length<=profiles[r.profile][0])
}
assert.equal(histories.size,120*24)
assert.equal(rows.length,histories.size)
const prefs=['magic','ballistic','melee']
const first=rows.filter(r=>r.profile==='competent'&&prefs.includes(r.pref)).map(r=>({...r,seed:'0',mode:r.pref,life:r.first}))
const trials=[...first,...extra]
const sets=Object.values(Object.groupBy(trials,r=>r.day+'/'+r.seed))
assert.equal(sets.length,480)
for(const set of sets){
 assert.deepEqual(set.map(r=>r.mode).sort(),[...prefs].sort())
 for(const r of set){
  assert.ok(['0','1','2','3'].includes(r.seed)&&+r.life>=0&&+r.life<=10)
  assert.equal(r.biome,games.get(r.day).biome)
  assert.equal(r.encounter,games.get(r.day).encounter)
 }
}
const count=(a,f)=>a.filter(f).length
const pct=(n,d)=>(100*n/d).toFixed(1)+'%'
const out=['# The Art of Defence · Fresh 120 days','',
 'Generator and ruleset v4, days 21055–21174. Woodland uses 25% Mixed. Each Garrison soldier can take a turn against an isolated enemy. These dates differ from the [matched Garrison experiment](garrison.md), so differences between reports cannot isolate the effect of that rule.','',
 rows.reduce((n,r)=>n+Number(r.attempts),0)+' practice battles across 2,880 histories plus '+extra.length+' additional first attempts. Each profile uses six equally weighted preferences on each map. Best retains the most lives within the attempt limit, stopping at perfection. These are simulated players. The [reference bands](simulator.md) have no agreed first or best attempt requirement.','']
function table(cols){out.push('| '+cols.join(' | ')+' |','|'+cols.map(()=>'---').join('|')+'|')}
function row(data){out.push('| '+data.join(' | ')+' |')}
function results(label,rs){
 const fields=['first','best'].flatMap(k=>[0,9].map(x=>{
  const n=count(rs,r=>+r[k]>x)
  return n+' ('+pct(n,rs.length)+')'
 }))
 row([label,rs.length,...fields])
}
table(['Profile','Attempts','Win target','Perfect target','First wins','First perfect','Best wins','Best perfect'])
for(const [p,[budget]] of Object.entries(profiles)){
 const rs=rows.filter(r=>r.profile===p)
 row([p,budget,targets[p].win.join('–')+'%',targets[p].perfect.join('–')+'%',...['first','best'].flatMap(k=>[0,9].map(x=>pct(count(rs,r=>+r[k]>x),rs.length)))])
}
out.push('','## Strategy diversity','','Competent, four matched execution seeds per date. Each starting preference can adapt during play. Any uses the best outcome in hindsight for that date and seed. All three requires perfection with all three preferences.','')
table(['Biome','Days','Magic','Ballistic','Melee','Best single','Any','All three'])
row(['Targets','—','—','—','—','65–80%','95–100%','25–40%'])
const perfect=r=>+r.life===10
for(const b of ['All','woodland','marshlands']){
 const a=sets.filter(s=>b==='All'||s[0].biome===b)
 const totals=prefs.map(m=>count(a,s=>s.some(r=>r.mode===m&&perfect(r))))
 row([b,a.length/4,...[...totals,Math.max(...totals),count(a,s=>s.some(perfect)),count(a,s=>s.every(perfect))].map(n=>pct(n,a.length))])
}
out.push('','## Variation by day','','Counts below use all six preferences per profile. A day with no recorded perfect defence could still have a solution.','')
table(['Profile','First wins with all six','First perfect with none','First perfect with all six','No perfect after practice'])
for(const p in profiles){
 const a=Object.values(Object.groupBy(rows.filter(r=>r.profile===p),r=>r.day))
 row([p,count(a,s=>s.every(r=>+r.first>0)),count(a,s=>!s.some(r=>+r.first===10)),count(a,s=>s.every(r=>+r.first===10)),count(a,s=>!s.some(r=>+r.best===10))])
}
const missed=days.filter(d=>!rows.some(r=>+r.day===d&&+r.best===10))
out.push('', 'Days with no perfect result across the 24 practice histories per day — '+(missed.join(', ')||'none')+'.')
for(const key of ['biome','encounter','pref']){
 out.push('','## Results by '+(key==='pref'?'preference':key),'')
 table(['Group','Histories','First wins','First perfect','Best wins','Best perfect'])
 for(const [v,group] of Object.entries(Object.groupBy(rows,r=>r[key])))for(const p in profiles)results(v+' · '+p,group.filter(r=>r.profile===p))
}
out.push('','[Practice histories](practice-garrison-days.csv) · [Additional executions](practice-garrison-repeat.csv) · [Run instructions](practice-notes.md)')
writeFileSync('tests/lab/practice-garrison.md',out.join('\n')+'\n')
