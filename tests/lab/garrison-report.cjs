const assert=require('node:assert/strict')
const {writeFileSync}=require('node:fs')
const {read}=require('./biome-study.cjs')
const key=r=>[r.day,r.profile,r.pref].join('/')
const prior=new Map([...read('practice-goblin-days'),...read('mixed-rate-practice')].map(r=>[key(r)+'/'+r.encounter,r.first]))
const pairs=new Map()
for(const r of [...read('garrison-days'),...read('garrison-alone')]){
 const id=key(r)+'/'+r.placement
 if(!pairs.has(id))pairs.set(id,{})
 const p=pairs.get(id)
 assert(!p[r.mode])
 p[r.mode]=r
}
const all=[...pairs.values()]
const standard=all.filter(p=>p.current.placement==='normal')
assert.equal(standard.length,2880)
assert.equal(all.length,3360)
for(const p of standard)assert.equal(p.current.life,prior.get(key(p.current)+'/'+p.current.encounter),key(p.current))
const modes={current:'Current',alone:'Alone',backup:'Other targets first',front:'Front enemy first'}
const out=['# Garrison handovers on 120 days','',
 'V4, days 20815–20934. Each case uses the same map, waves, starting preference and random seed across all four rules. All 2,880 ordinary first attempts under the current rule match the previous results for this schedule. These are simulated first attempts. The six preferences per profile are equally weighted, so the rates do not estimate the player population.','',
 'Each duel still lasts up to three seconds. Soldiers walk into position and only one can claim a given enemy at once. Bats remain immune. Current allows one duel per Garrison per enemy. The alternatives allow each soldier one duel per enemy. Priority is checked when acquiring a target.','',
 '- **Alone** requires no other living enemy in range, including Bats or enemies already held.',
 '- **Other targets first** prioritises available enemies this Garrison has yet to fight, then allows a handover.',
 '- **Front enemy first** picks the furthest eligible enemy along the road even if a fresh target is available.','',
 'Better and worse count paired changes in remaining lives. Perfect gains and losses count crossings of the ten-life threshold. Ogre repeats include War Chiefs.','']
const count=(xs,f)=>xs.filter(f).length
const sum=(xs,f)=>xs.reduce((a,p)=>a+Number(f(p)),0)
const pct=(xs,f)=>(100*count(xs,f)/xs.length).toFixed(1)+'%'
function section(title,xs){
 out.push('## '+title+' ('+xs.length+' cases)','','| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |','|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
 for(const [m,label] of Object.entries(modes)){
  const life=p=>+p[m].life,base=p=>+p.current.life
  const fields=[label,pct(xs,p=>life(p)>0),pct(xs,p=>life(p)===10),count(xs,p=>life(p)>base(p)),count(xs,p=>life(p)<base(p)),count(xs,p=>life(p)===10&&base(p)<10),count(xs,p=>life(p)<10&&base(p)===10),...['repeats','ogres','third'].map(k=>sum(xs,p=>p[m][k]))]
  out.push('| '+fields.join(' | ')+' |')
 }
 out.push('')
}
section('All ordinary first attempts',standard)
for(const profile of ['casual','competent','adaptive','expert'])section(profile,standard.filter(p=>p.current.profile===profile))
for(const biome of ['woodland','marshlands'])section(biome,standard.filter(p=>p.current.biome===biome))
for(const pref of ['melee','magic','ballistic'])section('Competent '+pref,standard.filter(p=>p.current.profile==='competent'&&p.current.pref===pref))
out.push('# Placement comparison','','Separate Competent trials with fixed squad and tower order, hero skills and normal purchase timing. Rear placement prioritises Garrison coverage in the final third of the path, falling back to the latest reach. Other towers choose from the remaining sites. Compare rules within each placement.','')
for(const type of ['standard','rear']){
 const xs=all.filter(p=>p.current.placement===type)
 section(type+' placement',xs)
 out.push(count(xs,p=>+p.current.rear>0)+' current-rule cases built a Garrison reaching the final third.','')
 section(type+' placement with Ogres in Siege Breakers',xs.filter(p=>p.current.encounter==='siege'))
}
out.push('Run from the repository root with `node tests/lab/garrison.cjs`, `node tests/lab/garrison.cjs 120 alone`, then `node tests/lab/garrison-report.cjs`. See [matched trials](garrison-days.csv) and [Alone trials](garrison-alone.csv).')
writeFileSync('tests/lab/garrison.md',out.join('\n')+'\n')
