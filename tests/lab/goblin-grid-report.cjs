const assert=require('node:assert/strict')
const {writeFileSync}=require('node:fs')
const {Simulation:S}=require('../engine.cjs')
const {read}=require('./biome-study.cjs')
const {grid,prefs,key,baseline,validate}=require('./goblin-grid.cjs')
const all=read('goblin-grid-days')
validate(all)
const ref=baseline()
const sum=(rs,f)=>rs.reduce((s,r)=>s+Number(f(r)),0)
const pct=(n,d)=>(100*n/d).toFixed(1)+'%'
const win=r=>+r.life>0,perfect=r=>+r.life===10
const rate=(rs,f)=>pct(sum(rs,f),rs.length)
const labels={mixed:'Mixed',raiders:'Thornwood Raiders',court:'Lantern Court',swarm:'Night Swarm',siege:'Siege Breakers',legion:'Drowned Legion',flood:'Flood Pack'}
const out=[],p=s=>out.push(s,'')
function table(head,body){
 out.push('| '+head.join(' | ')+' |','| '+head.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const row of body)out.push('| '+row.join(' | ')+' |')
 out.push('')
}
const fixed=r=>r.mode==='fixed',raid=r=>r.encounter==='raiders'
const unchanged=[]
for(let day=20815;day<=20934;day++){
 const g=S.createGame(day,4,4)
 if(g.queues.flat().some(id=>id.endsWith('goblin')))continue
 for(const pref of prefs)for(let seed=0;seed<4;seed++){
  const r={day,biome:g.biome,pref,seed,mode:'competent',encounter:g.encounter,natural:1}
  assert.ok(ref.has(key(r)))
  unchanged.push({...r,life:ref.get(key(r))})
 }
}
assert.equal(unchanged.length,63*12)
const groups=grid.map(({hp,speed})=>{
 const rs=all.filter(r=>+r.hp===hp&&+r.speed===speed)
 const scheduled=rs.filter(r=>!fixed(r)&&+r.natural)
 const other=scheduled.filter(r=>!raid(r))
 const full=scheduled.concat(unchanged)
 assert.equal(full.length,1440)
 assert.equal(new Set(full.map(key)).size,1440)
 return {name:hp+' / '+speed,full,scheduled,other,
  raiders:rs.filter(r=>raid(r)&&!fixed(r)),fixed:rs.filter(fixed)}
})
function metrics(rs){
 const trials=Object.values(Object.groupBy(rs,r=>r.day+'/'+r.seed))
 assert.ok(trials.every(g=>g.length===3))
 const best=Math.max(...prefs.map(k=>sum(rs,r=>r.pref===k&&perfect(r))))
 return [rate(rs,win),rate(rs,perfect),pct(best,trials.length),rate(trials,g=>g.some(perfect)),rate(trials,g=>g.every(perfect))]
}
function delta(rs){
 const change=f=>sum(rs,r=>f(ref.get(key(r)),+r.life))
 return [change((x,y)=>x===10&&y<10),change((x,y)=>x<10&&y===10),change((x,y)=>x>0&&y===0),change((x,y)=>x===0&&y>0)]
}
function encounter(rs,scope=false){
 return Object.entries(Object.groupBy(rs,r=>(scope?r.biome+' · ':'')+labels[r.encounter])).sort(([a],[b])=>a.localeCompare(b))
}
function comparison(title,select){
 p('## '+title)
 table(['HP / speed','Win','Perfect','Best single','Any','All three'],groups.map(g=>[g.name,...metrics(select(g))]))
}
p('# Thornwood Raiders and Goblin escorts · health and speed trials')
p('58 HP and speed 24 gave the largest gap between fixed and informed Raiders plans. All 216 informed attempts won, including 203 perfect defences. Fixed plans won 209 and perfected 138. All seven defeats were fixed Magic. Fixed Ballistic still perfected 71 of 72, while informed Magic perfected all 72. This rewards carrying the right counters but leaves a strong general solution.')
p('Outside Raiders, ordinary victories held at every setting. At 58 / 24, the largest losses of perfect defences were on Woodland Mixed and Woodland Siege Breakers. Six day and execution seed combinations had no perfect result among the three preferences. Each of their maps still had a perfect result on another execution seed.')
p('Seeds 20815–20934, generator and ruleset v4. Each day has four matched execution seeds per Competent preference (Magic, Ballistic, Melee). The 120 scheduled days include 57 with Goblins, of which four are Raiders. The separate 18-map Raiders sample adds the same 14 Woodland overrides as the previous investigation. Only the four natural Raiders count in the scheduled results.')
p('Best single is the highest perfect rate with one starting preference. Any and All three compare the three preferences for the same day and execution seed. Any is a hindsight upper bound among those choices. Our biome targets are 65–80% best single, 95–100% any and 25–40% all three. A signature counter can reasonably outperform the biome target within its own encounter.')
p('## Raiders across 18 maps')
p('Fixed plans keep their usual hero, spells, tower sequence and hero training. Informed plans react to the briefing and wave previews. Each preference has 72 attempts per setting. Columns for individual preferences count perfect defences. The final columns count ordinary victories, including perfect results.')
table(['HP / speed','Fixed Magic','Fixed Ballistic','Fixed Melee','Informed Magic','Informed Ballistic','Informed Melee','Fixed wins /216','Informed wins /216'],
 groups.map(g=>[g.name,...[g.fixed,g.raiders].flatMap(rs=>prefs.map(k=>sum(rs,r=>r.pref===k&&perfect(r)))),sum(g.fixed,win),sum(g.raiders,win)]))
table(['HP / speed','Fixed perfect','Informed perfect','Net gain (points)','Fixed all three','Informed all three','Informed any'],
 groups.map(g=>[g.name,rate(g.fixed,perfect),rate(g.raiders,perfect),((sum(g.raiders,perfect)-sum(g.fixed,perfect))*100/216).toFixed(1),metrics(g.fixed)[4],metrics(g.raiders)[4],metrics(g.raiders)[3]]))
comparison('120 scheduled days',g=>g.full)
comparison('49 scheduled Woodland days',g=>g.full.filter(r=>r.biome==='woodland'))
comparison('71 scheduled Marshlands days',g=>g.full.filter(r=>r.biome==='marshlands'))
comparison('53 scheduled days with Goblins outside Raiders',g=>g.other)
p('### Changes on the 53 other days')
p('Each column counts individual transitions against 49 / 18 on identical starting seeds. Later combat events can differ. New defeats and lost perfect defences can overlap.')
table(['HP / speed','Perfect lost','Perfect gained','New defeats','Defeats recovered','Cases with no perfect /212'],groups.map(g=>[g.name,...delta(g.other),Object.values(Object.groupBy(g.other,r=>r.day+'/'+r.seed)).filter(rs=>!rs.some(perfect)).length]))
p('### Perfect defences by encounter on the 57 scheduled Goblin days')
p('Cells count perfect defences. A single day contributes 12 attempts, so treat one-day encounter samples as individual cases.')
const cells=encounter(groups[0].scheduled,true)
table(['Biome · encounter','Days','Attempts',...groups.map(g=>g.name)],cells.map(([k,rs])=>[k,rs.length/12,rs.length,...groups.map(g=>sum(encounter(g.scheduled,true).find(([name])=>name===k)[1],perfect))]))
p('### New defeats outside Raiders')
const defeats=groups.flatMap(g=>g.other.filter(r=>!win(r)&&ref.get(key(r))>0).map(r=>[g.name,r.day,r.family,labels[r.encounter],r.pref,r.seed,ref.get(key(r))]))
if(defeats.length)table(['HP / speed','Day','Layout','Encounter','Preference','Seed','Original lives'],defeats)
else p('No previously winning attempt became a defeat.')
p('### Where all three missed perfection outside Raiders at 58 / 24')
const high=groups.find(g=>g.name==='58 / 24').other
const misses=Object.values(Object.groupBy(high,r=>r.day+'/'+r.seed)).filter(rs=>!rs.some(perfect))
assert.ok(misses.every(rs=>high.some(r=>r.day===rs[0].day&&perfect(r))))
table(['Day','Biome','Encounter','Execution seed',...prefs.map(k=>k+' escapes')],misses.map(rs=>{
 const r=rs[0]
 return [r.day,r.biome,labels[r.encounter],r.seed,...prefs.map(k=>rs.find(x=>x.pref===k).leaks)]
}))
p('## Method')
p('All nine trials use the same maps, queues, spawn times, bounties, weaknesses and resistances. Only the private simulator roster changes. Chieftains keep double health and the same speed as Goblins. The 9,612 simulated battles include 1,068 baseline checks against the earlier studies. We reuse the original 756 results on the 63 days with no Goblins. Every replicate starts fresh. Four seeds are repeated executions of a map, not independent days.')
p('Run `node tests/lab/goblin-grid.cjs` then `node tests/lab/goblin-grid-report.cjs` from the project root. [Trial data](goblin-grid-days.csv) · [Original Raider audit](raiders-audit.md) · [Woodland intelligence](woodland-intel.md)')
writeFileSync('tests/lab/goblin-grid.md',out.join('\n'))
