const {readFileSync,writeFileSync}=require('node:fs')
const assert=require('node:assert/strict')
const {profiles,preferences}=require('./player.cjs')
const {targets}=require('./profiles.cjs')
const {Simulation:S}=require('../engine.cjs')
const {read}=require('./biome-study.cjs')
const [header,...data]=readFileSync('tests/lab/practice-woodland-days.csv','utf8').trim().split(/\r?\n/)
const keys=header.split(',')
const rows=data.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[keys[i],v])))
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
line('Generator 4 and ruleset 4, seeds 20815–20934. '+sum(rows,'attempts')+' battles across 2,880 independent histories. See [per-day results](practice-woodland-days.csv), [previous practice study](practice-current.md) and [implementation notes](practice-notes.md).\n')
line('Every profile plays all six preferences on each day. Overall rates weight preferences equally. Each profile has 720 histories on 120 maps. These are paired simulations, not 720 different days or an estimate of the actual player mix. A perfect defence is also a win. Best retains the most lives within the practice budget.\n')
table()
for(const p in profiles)results(p,rows.filter(r=>r.profile===p))
const prior=read('practice-current-days')
const families=new Map([...new Set(rows.map(r=>r.day))].map(d=>[d,S.createGame(+d,4,4).family]))
const family=r=>families.get(r.day)
const changes=new Set(['clearing','edge'])
for(const [i,r] of rows.entries()){
 const prev=prior[i]
 for(const key of ['day','biome','encounter','profile','pref','seed'])assert.equal(r[key],prev[key])
 if(!changes.has(family(r)))assert.deepEqual(r,prev)
}
line('\n## Woodland compared with the same days on Classic\n')
line('Families have equal selection weights. Each row compares the same dates before and after the change. All Marshlands and retained Classic histories matched the previous run in every field.\n')
line('| Layout | Days | Profile | First wins | First perfect | Best perfect |')
line('|---|---:|---|---:|---:|---:|')
for(const [id,label] of [['all','All Woodland'],['classic','Classic'],['clearing','The Clearing'],['edge','The Forest Edge']]){
 for(const p in profiles){
  const match=r=>r.profile===p&&r.biome==='woodland'&&(id==='all'||family(r)===id)
  const before=prior.filter(match),after=rows.filter(match)
  const compare=f=>[before,after].map(rs=>fmt(count(rs,f),rs.length)).join(' → ')
  line('| '+[label,after.length/6,p,compare(r=>r.first>0),compare(r=>r.first==10),compare(r=>r.best==10)].join(' | ')+' |')
 }
}
line('\n### Competent Woodland first attempts\n')
for(const [label,data] of [['Before',prior],['After',rows]]){
 const group=data.filter(r=>r.biome==='woodland'&&r.profile==='competent')
 const days=Object.values(Object.groupBy(group,r=>r.day))
 const magic=group.filter(r=>r.pref==='magic')
 line('- '+label+' — all six preferences perfect on '+count(days,d=>d.every(r=>r.first==10))+' of 49 days. Magic preference perfect on '+count(magic,r=>r.first==10)+' of 49 days.')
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
writeFileSync('tests/lab/practice-woodland.md',out.join('\n')+'\n')
