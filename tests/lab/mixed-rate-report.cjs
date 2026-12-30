const assert=require('node:assert/strict')
const {writeFileSync}=require('node:fs')
const {days,rates,schedule,pool}=require('./mixed-rate.cjs')
const {prefs}=require('./woodland-intel.cjs')
const {profiles}=require('./player.cjs')
const {read}=require('./biome-study.cjs')
const {targets}=require('./profiles.cjs')
const plans=new Map(days.map(d=>[d,schedule(d)]))
const named=read('mixed-rate-trials'),replacements=read('mixed-rate-practice')
const prior=read('practice-goblin-days')
const study=read('woodland-mixed-days')
const id=r=>[r.day,r.pref,r.seed].join('/')
const number=rs=>rs.reduce((n,r)=>n+(+r.attempts),0)
const mixed=new Map()
for(const r of study.filter(x=>['neutral','fixed','competent'].includes(x.mode))){
 const k=id(r)
 if(!mixed.has(k))mixed.set(k,{day:r.day,seed:r.seed,pref:r.pref})
 mixed.get(k)[r.mode]=r.life
}
assert.equal(mixed.size,52*12)
const original=prior.filter(r=>r.profile==='competent'&&prefs.includes(r.pref)).map(r=>({...r,seed:0,competent:r.first}))
for(const r of read('practice-goblin-repeat'))original.push({...r,pref:r.mode,competent:r.life})
const base=new Map(original.map(r=>[id(r),r]))
const substitutes=new Map(replacements.map(r=>[[r.day,r.profile,r.pref].join('/'),r]))
assert.equal(base.size,1440)
assert.equal(substitutes.size,24*24)
assert.equal(new Set(named.map(id)).size,1440)
const scheduleAt=(r,rate)=>plans.get(+r.day).at(rate)
const isWood=r=>plans.get(+r.day).woodland
const replaced=(r,rate)=>isWood(r)&&scheduleAt(r,rate)!==scheduleAt(r,40)
function sample(rate){
 const forced=named.map(r=>{
  assert.equal(plans.get(+r.day).named,r.named)
  const curr=scheduleAt(r,rate)==='mixed'?mixed.get(id(r)):r
  for(const mode of ['fixed','neutral','competent'])assert.ok(+curr[mode]>=0&&+curr[mode]<=10)
  return curr
 })
 const woodland=forced.filter(isWood)
 const all=forced.map(r=>isWood(r)?r:base.get(id(r)))
 if(rate===40)for(const r of all)assert.equal(+r.competent,+base.get(id(r)).competent)
 const prof=prior.map(r=>replaced(r,rate)?substitutes.get([r.day,r.profile,r.pref].join('/')):r)
 const lookup=new Map(all.map(r=>[id(r),r]))
 for(const r of prof){
  if(isWood(r))assert.equal(r.encounter,scheduleAt(r,rate))
  if(r.profile==='competent'&&prefs.includes(r.pref))assert.equal(+r.first,+lookup.get(id({...r,seed:0})).competent)
 }
 return {rate,forced,woodland,all,prof}
}
const sets=rates.map(sample)
const count=(rs,f)=>rs.filter(f).length
const pct=(n,d)=>(100*n/d).toFixed(1)+'%'
const ratio=(rs,f)=>pct(count(rs,f),rs.length)
const group=(rs,f)=>Object.values(Object.groupBy(rs,f))
const perfect=r=>+r.competent===10
const pp=(n,d)=>(100*n/d).toFixed(1)
const out=[],p=s=>out.push(s,'')
function table(head,body){
 out.push('| '+head.join(' | ')+' |','| '+head.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const row of body)out.push('| '+row.join(' | ')+' |')
 out.push('')
}
function diversity(rs){
 const cases=group(rs,r=>r.day+'/'+r.seed)
 assert.ok(cases.every(g=>g.length===3))
 const scores=prefs.map(pref=>count(rs,r=>r.pref===pref&&perfect(r)))
 return [...scores.map(n=>pct(n,cases.length)),pct(Math.max(...scores),cases.length),ratio(cases,g=>g.some(perfect)),ratio(cases,g=>g.every(perfect)),ratio(rs,r=>+r.competent>0)]
}
function gain(rs){
 const gained=count(rs,r=>perfect(r)&&+r.neutral<10)
 const lost=count(rs,r=>!perfect(r)&&+r.neutral===10)
 return [ratio(rs,r=>+r.fixed===10),ratio(rs,r=>+r.neutral===10),ratio(rs,perfect),gained,lost,pp(gained-lost,rs.length)]
}
const labels={raiders:'Thornwood Raiders',swarm:'Night Swarm',court:'Lantern Court',siege:'Siege Breakers'}
p('# Mixed encounter frequency in Woodland')
p('At 25% Mixed, 13 of the 49 scheduled Woodland days stayed Mixed. The additional named encounters were six Lantern Courts, four Siege Breakers and one Thornwood Raiders. Compared with general preparation, using intelligence gained 15.6 percentage points in perfect defences, up from 11.6. All three preferences were perfect together in 68.9% of cases, still above the 25–40% target.')
p('The 25% and 20% settings differed on just one day. They produced identical strategy rates in this sample. Casual wins at 25% reached 60.3% overall but only 55.1% in Woodland. At 30%, they reached 63.1% overall and 61.9% in Woodland. Check a fresh set of dates before treating either threshold as a reliable cutoff.')
p('V4, 58 HP and speed 24, days 20815–20934. Only the probability threshold for Mixed changes in the lab. Each day keeps its biome, road and sites. When it switches to a named encounter, the existing seeded selection gives each eligible encounter equal weight. That encounter generates its own normal enemies and waves. No Marshlands day changes.')
for(const [scope,title] of [['woodland','49 scheduled Woodland days'],['forced','All 120 seeds played as Woodland'],['all','Full 120-day schedule']]){
 p('## '+title)
 if(scope!=='all'){
  table(['Mixed chance','Mixed days',...pool.map(id=>labels[id])],sets.map(s=>{
   const cases=group(s[scope],r=>r.day)
   return [s.rate+'%',...['mixed',...pool].map(e=>count(cases,g=>scheduleAt(g[0],s.rate)===e))]
  }))
 }
 p('Each day has four execution seeds and three Competent starting preferences. Best single takes one preference across all cases. Any is a hindsight ceiling for the three on the same day and seed. All three counts cases where all three were perfect. Win includes all preferences.')
 table(['Mixed chance','Magic','Ballistic','Melee','Best single','Any','All three','Win'],[['Targets','—','—','—','65–80%','95–100%','25–40%','—'],...sets.map(s=>[s.rate+'%',...diversity(s[scope])])])
 if(scope==='all')continue
 p('### Perfect defences with and without intelligence')
 p('Fixed keeps the preferred squad and purchase order. General preparation brings complementary damage types without using clues or waves. Informed uses the Competent response to immunity and wave previews for tower purchases and skills. Gains and losses compare informed with general preparation. On Mixed days the ordinary player uses previews but does not parse the story hint.')
 table(['Mixed chance','Fixed','General','Informed','Gained','Lost','Net points'],sets.map(s=>[s.rate+'%',...gain(s[scope])]))
 p('### Isolating which replacements matter')
 p('The same Mixed days compared with their named alternative. Changes below use perfect defence rates in percentage points. The final column measures how much the benefit of intelligence changed.')
 table(['Alternative','Days','Any change','All three change','General change','Informed change','Incentive change'],pool.map(e=>{
  const selected=r=>scheduleAt(r,40)==='mixed'&&scheduleAt(r,0)===e
  const a=sets[0][scope].filter(selected),b=sets.at(-1)[scope].filter(selected)
  const delta=k=>count(b,r=>+r[k]===10)-count(a,r=>+r[k]===10)
  const cases=rs=>group(rs,r=>r.day+'/'+r.seed)
  const difference=f=>pp(count(cases(b),f)-count(cases(a),f),a.length/3)
  return [labels[e],a.length/12,difference(g=>g.some(perfect)),difference(g=>g.every(perfect)),pp(delta('neutral'),a.length),pp(delta('competent'),a.length),pp(delta('competent')-delta('neutral'),a.length)]
 }))
}
 p('## Which dates change?')
 p('The highest tested Mixed setting that replaces each scheduled Woodland Mixed day. Numbers count perfect first attempts among the same 12 trials per day. A day switches only once as the threshold falls.')
 const alternatives=group(sets[0].woodland.filter(r=>scheduleAt(r,40)==='mixed'),r=>r.day)
 table(['Day','Replaced at','Alternative','General before → after','Informed before → after'],alternatives.map(a=>{
  const item=plans.get(+a[0].day)
  const b=sets.at(-1).woodland.filter(r=>r.day===a[0].day)
  const change=k=>[a,b].map(rs=>count(rs,r=>+r[k]===10)).join(' → ')
  return [item.day,rates.find(rate=>item.at(rate)!=='mixed')+'%',labels[item.named],change('neutral'),change('competent')]
 }))
p('## Practice on the actual schedule')
p('Six preferences per profile with the usual retry limits. A single execution history per preference and day is used for this comparison, separate from the four-seed strategy comparison.')
for(const [label,select] of [['All 120 days',()=>true],['Woodland only',r=>r.biome==='woodland']]){
 p('### '+label)
 for(const profile in profiles){
  const band=targets[profile]
  p('**'+profile+'** · First victory target '+band.win.join('–')+'%, perfect target '+band.perfect.join('–')+'%.')
  table(['Mixed chance','First wins','First perfect','Best wins','Best perfect'],sets.map(s=>{
   const rs=s.prof.filter(r=>select(r)&&r.profile===profile)
   return [s.rate+'%',...['first','best'].flatMap(k=>[ratio(rs,r=>+r[k]>0),ratio(rs,r=>+r[k]===10)])]
  }))
 }
}
p('## Reproduction')
p('Run `node tests/lab/mixed-rate.cjs` then `node tests/lab/mixed-rate-report.cjs` from the repository root. '+(3*named.length+number(replacements))+' fresh battles. Identical conditions reuse the [original Mixed audit](woodland-mixed.md) and [practice baseline](practice-goblin.md). The original 40% schedule reproduced all 1,440 strategy results, including 300 repeated named Woodland attempts. These are paired simulations on a single sample of dates. Repeated seeds do not represent additional maps.')
p('[Named encounter trials](mixed-rate-trials.csv) · [Replacement practice histories](mixed-rate-practice.csv)')
writeFileSync('tests/lab/mixed-rate.md',out.join('\n'))
