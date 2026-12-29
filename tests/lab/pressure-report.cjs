// Run after pressure.cjs, from the repository root.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const {validate}=require('./pressure.cjs')
const [head,...lines]=fs.readFileSync('tests/lab/pressure-waves.csv','utf8').trim().split(/\r?\n/)
const keys=head.split(',')
const rows=lines.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[keys[i],i<5?v:+v])))
validate(rows)
const unique=new Set()
for(const r of rows){
 const id=[r.day,r.profile,r.pref,r.wave].join('/')
 assert.ok(!unique.has(id))
 unique.add(id)
 assert.ok(r.mean<=r.furthest&&r.furthest<=1&&r.crossHP<=r.crossMax+.001&&r.crossMax<=r.spawnHP+.001)
 assert.ok(r.leaks<=r.late&&r.leaks<=r.crossed&&r.crossed<=r.enemies&&r.late<=r.enemies)
 for(const k of ['cast','move'])assert.ok(r[k]||!r[k+'Saved'])
}
const sum=(rs,k)=>rs.reduce((n,r)=>n+r[k],0)
const count=(rs,f)=>rs.filter(f).length
const pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'–'
const rate=(rs,f)=>pct(count(rs,f),rs.length)
const average=(rs,k)=>pct(sum(rs,k),rs.length)
const groups=(rs,k)=>Object.entries(Object.groupBy(rs,r=>r[k]))
const byWave=rs=>groups(rs,'wave')
const section=key=>rows.filter(r=>r.profile===key)
const comp=section('competent')
const names={legion:'Drowned Legion',swarm:'Night Swarm',court:'Lantern Court',mixed:'Mixed',raiders:'Thornwood Raiders',siege:'Siege Breakers',flood:'Flood Pack'}
const out=[]
const para=text=>out.push(text,'')
function table(labels,body){
 out.push('| '+labels.join(' | ')+' |','| '+labels.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const row of body)out.push('| '+row.join(' | ')+' |')
 out.push('')
}
const saved=(rs,k)=>rate(rs,r=>r[k+'Saved']>0)
const cleanSave=(rs,k)=>count(rs,r=>r[k+'Saved']>0&&!r[k+'Blocked'])
const safe=r=>r.late>0&&!r.leaks
const near=r=>r.late>0
const leak=r=>r.leaks>0
const crossed=r=>r.crossed>0
function metrics(label,rs){
 return [label,rs.length,average(rs,'mean'),average(rs,'furthest'),rate(rs,near),rate(rs,leak),rate(rs,crossed),
  pct(sum(rs,'crossHP'),sum(rs,'crossMax')),saved(rs,'cast'),saved(rs,'move')]
}
function pressure(group,label){
 table([label,'Waves','Mean enemy','Furthest','Final fifth','Leak','Breakthrough','HP left','Spells helped','Moves helped'],group.map(([k,rs])=>metrics(k,rs)))
}
para('# Wave pressure · 120 matched days')
para('Seeds 20815–20934, generator and ruleset v4. All 2,880 first attempts match the [practice study](practice.md) on final lives, gold, casts and combat moves. '+rows.length.toLocaleString('en-US')+' waves reached and '+sum(rows,'enemies').toLocaleString('en-US')+' enemies observed. Each profile uses six equally weighted preferences on each day. Repeated preferences share the same map. Casual uses the revised break purchasing rule.')
para('## How to read the tables')
para('Mean enemy is the average fraction of road travelled per enemy, averaged across waves. Furthest averages the most advanced enemy in each wave. Final fifth counts waves where any enemy reached 80% of the road. Leak counts waves with at least one enemy reaching the castle. A defeated attempt contributes only waves reached and enemies observed through defeat.')
para('Breakthrough means an enemy crossed the simulator’s defence line, the later end of the first two towers’ coverage at wave start, at least one third along the road. HP left divides total health at first crossing by the combined maximum health of those crossing. The line can be close to the castle on winding roads. Use the fixed final fifth for comparisons across layouts.')
para('Spells helped and Moves helped are percentages of all waves in that row that ended with more lives than the corresponding replay without casts or without combat moves. These effects can overlap. See replay limitations below.')
para('## Progression by profile')
for(const [profile,rs] of groups(rows,'profile')){
 para('### '+profile[0].toUpperCase()+profile.slice(1))
 pressure(byWave(rs),'Wave')
}
para('## Competent · close calls and breakthroughs')
table(['Wave','Mean line','Enemy crossings / spawned','Mean HP per crossing','Waves reaching 80% without leak','Waves leaking','No leak but casts saved lives','No leak but moves saved lives'],
 byWave(comp).map(([w,rs])=>[w,average(rs,'line'),sum(rs,'crossed')+' / '+sum(rs,'enemies'),sum(rs,'crossed')?(sum(rs,'crossHP')/sum(rs,'crossed')).toFixed(1):'–',
 count(rs,safe),count(rs,leak),count(rs,r=>!r.leaks&&r.castSaved>0),count(rs,r=>!r.leaks&&r.moveSaved>0)]))
para('## Competent · progression by encounter')
para('Each wave column shows the percentage of runs entering the final fifth, with or without a leak. A day counts once in Days and six times per wave.')
const encounters=groups(comp,'encounter')
table(['Encounter','Days','W1','W2','W3','W4','W5','W5 leaks','W5 spells helped','W5 moves helped'],
 encounters.map(([k,rs])=>{
  const last=rs.filter(r=>r.wave===5)
  return [names[k],new Set(rs.map(r=>r.day)).size,...byWave(rs).map(([,g])=>rate(g,near)),rate(last,leak),saved(last,'cast'),saved(last,'move')]
 }))
para('## Competent · consistency across starting preferences')
para('Each map counts once. For each wave, count days when enemies reached the final fifth under none, some or all six preferences. The last three columns repeat that comparison for leaks. Days with an incomplete set of runs are excluded here.')
table(['Wave','Days','80% none','80% some','80% all','Leaks none','Leaks some','Leaks all'],
 byWave(comp).map(([w,rs])=>{
  const days=groups(rs,'day').map(([,g])=>g).filter(g=>g.length===6)
  return [w,days.length,...[near,leak].flatMap(f=>[count(days,d=>!d.some(f)),count(days,d=>d.some(f)&&!d.every(f)),count(days,d=>d.every(f))])]
 }))
para('## Competent · wave five by preference')
para('Preferences can lead to identical selections after responding to immunity or changing tower purchases. These are starting preferences, not fixed squads.')
pressure(groups(comp.filter(r=>r.wave===5),'pref'),'Preference')
para('## Competent · wave five leaks by encounter and preference')
const prefs=groups(comp,'pref').map(([p])=>p)
table(['Encounter',...prefs],encounters.map(([k,rs])=>[names[k],...prefs.map(p=>rate(rs.filter(r=>r.pref===p&&r.wave===5),leak))]))
para('## Competent · wave five by biome')
pressure(groups(comp.filter(r=>r.wave===5),'biome'),'Biome')
para('### Encounters present in both biomes')
para('The mixed-day gap persists after excluding named encounters. These are different maps and enemy draws. This comparison cannot separate road geometry, tower sites, population weights or enemy composition.')
table(['Encounter','Biome','Days','Final fifth','Leak','Mean spawned HP','Mean line'],
 encounters.filter(([,rs])=>groups(rs,'biome').length===2).flatMap(([k,rs])=>
  groups(rs.filter(r=>r.wave===5),'biome').map(([b,g])=>[names[k],b,g.length/6,rate(g,near),rate(g,leak),Math.round(sum(g,'spawnHP')/g.length),average(g,'line')])))
para('## Intervention replays')
para('Each replay forks the same combat state immediately before the first affected action in a wave. One replay omits all casts that wave, another omits combat moves while retaining the hero at the starting site. Other actions keep their original times and targets. No replacement decisions are made. A blocked action can occur if gold is no longer available or the hero occupies a planned tower site. Such actions are skipped. The clean column excludes helpful cases with any blocked input. Results apply to this recorded plan, not every possible defence. Life differences are capped by lives remaining at wave start.')
table(['Profile','Action','Replays','Helped','Clean helped','Unchanged','Hurt','Any blocked','Net lives'],
 groups(rows,'profile').flatMap(([p,rs])=>['cast','move'].map(k=>{
  const trials=rs.filter(r=>r[k])
  const delta=k+'Saved'
  return [p,k,trials.length,count(trials,r=>r[delta]>0),cleanSave(trials,k),count(trials,r=>!r[delta]),count(trials,r=>r[delta]<0),count(trials,r=>r[k+'Blocked']>0),sum(trials,delta)]
 })))
para('### Competent replays by wave')
para('In wave five, removing spells often delayed kills and made scheduled purchases unaffordable. Interpret the spell comparison as the combined effect of casting and subsequent spending. It does not isolate spell damage.')
table(['Wave','Action','Replays','Helped','Clean helped','Hurt','Blocked','Net lives'],
 byWave(comp).flatMap(([w,rs])=>['cast','move'].map(k=>[w,k,count(rs,r=>r[k]>0),count(rs,r=>r[k+'Saved']>0),cleanSave(rs,k),count(rs,r=>r[k+'Saved']<0),count(rs,r=>r[k+'Blocked']>0),sum(rs,k+'Saved')])))
para('## Reproduce')
para('Run `node tests/lab/pressure.cjs` and then `node tests/lab/pressure-report.cjs` from the repository root. The first day also checks replay fidelity with all actions retained. [Per-wave CSV](pressure-waves.csv) records progress fractions, crossing HP, actual losses, action counts, extra lives retained versus each replay and counts of skipped inputs.')
fs.writeFileSync('tests/lab/pressure.md',out.join('\n'))
