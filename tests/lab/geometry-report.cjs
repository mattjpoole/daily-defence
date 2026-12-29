const {read}=require('./biome-study.cjs')
const {families,validate}=require('./geometry.cjs')
const rows=read('geometry-days')
validate(rows)
const names={classic:'Woodland',causeway:'Causeway',longroad:'Long Road',choke:'Choke'}
const groups=(rs,k)=>Object.entries(Object.groupBy(rs,r=>r[k]))
const avg=(rs,k)=>rs.reduce((s,r)=>s+Number(r[k]),0)/rs.length
const pct=(rs,k)=>(100*avg(rs,k)).toFixed(1)+'%'
const mean=(rs,k)=>avg(rs,k).toFixed(1)
const split=groups(rows,'family')
const reached=rows.filter(r=>+r.reached)
const out=[]
const para=s=>out.push(s,'')
function table(cols,body){
 out.push('| '+cols.join(' | ')+' |','| '+cols.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const r of body)out.push('| '+r.join(' | ')+' |')
 out.push('')
}
para('# Map geometry · 120 matched days')
para('Seeds 20815–20934. On each day the original v4 encounter, enemy queues, previews and timing play on all four road layouts. The Competent profile makes six first attempts per layout, one for each starting preference. All 720 original cases reproduce the [pressure audit](pressure.md). The [biome study](biome-study.md) used different subsets of days per Marshlands family and additional enemy mixes, so its rates answer a different question.')
para('## Results across 2,880 attempts')
para('Win and perfect cover the whole battle. Final fifth and leak count attempts reaching wave five where at least one enemy travelled 80% of the road or reached the castle, respectively. Road length uses game distance units. Travel is the average time in seconds for a wave-five enemy to walk the whole road at its actual speed without holds or damage. Each day has equal weight.')
table(['Layout','Length','Bends','Travel (s)','Win','Perfect','Reached W5','Final fifth','W5 leak'],
 split.map(([f,g])=>{
  const last=g.filter(r=>+r.reached)
  return [names[f],mean(g,'length'),mean(g,'bends'),mean(g,'travel'),pct(g,'win'),pct(g,'perfect'),last.length,pct(last,'late'),pct(last,'leak')]
 }))
para('## Site potential')
para('Each type is evaluated independently on all eight available sites, before reserving space for the hero. Mean and best measure road length within range of a single site. Repeat sites count pads covering at least two disjoint road stretches. Overlap and concentration measure the share of road covered by at least two or three sites respectively. Peak is the mean maximum number of simultaneous sites. These are geometric opportunities, including stretches where some enemies may be immune.')
for(const [tower,title] of [['archer','Archer'],['spire','Arcane'],['fort','Garrison']]){
 para('### '+title)
 table(['Layout','Mean','Best','Repeat sites','Overlap','Concentration','Peak','Uncovered'],
  split.map(([f,g])=>[names[f],...['mean','best','multi'].map(k=>mean(g,tower+'_'+k)),...['overlap','focus'].map(k=>pct(g,tower+'_'+k)),mean(g,tower+'_peak'),pct(g,tower+'_open')]))
}
para('## Towers actually built at the start of wave five')
para('Excludes the hero and spells. Front and back count the mean number of towers able to reach a road point in each half. Rear overlap measures the fraction of the second half covered by two or more towers. Gap is the mean longest continuous uncovered distance. Repeat counts towers covering separate stretches. Coverage uses the same 200 midpoint samples as placement and the unchanged ranges of ruleset v4.')
table(['Layout','Front','Back','Peak','Overlap','Rear overlap','Uncovered','Gap','Repeat'],
 groups(reached,'family').map(([f,g])=>[names[f],...['front','back','peak'].map(k=>mean(g,k)),...['overlap','rearOverlap','open'].map(k=>pct(g,k)),mean(g,'gap'),mean(g,'multi')]))
para('## Perfect defences by preference')
para('Each cell has 120 days. The profiles can switch heroes against immunity and adapt purchases. These are preferences, not locked squads.')
table(['Preference',...families.map(f=>names[f])],groups(rows,'pref').map(([p,g])=>[p,...families.map(f=>pct(g.filter(r=>r.family===f),'perfect'))]))
para('## Range of difficulty across days')
para('Each day counts once per layout. A split means that at least one preference defended perfectly and at least one did not. None means none of these six first attempts were perfect. This is not proof that a particular map is impossible.')
table(['Layout','All six perfect','Split','None perfect','All six won'],
 split.map(([f,g])=>{
  const days=groups(g,'day').map(([,rs])=>rs)
  const counts=days.map(rs=>rs.filter(r=>+r.perfect).length)
  return [names[f],counts.filter(n=>n===6).length,counts.filter(n=>n&&n<6).length,counts.filter(n=>!n).length,days.filter(rs=>rs.every(r=>+r.win)).length]
 }))
para('## Perfect defences by encounter')
table(['Encounter','Days',...families.map(f=>names[f])],groups(rows,'encounter').map(([k,g])=>[k,g.length/24,...families.map(f=>pct(g.filter(r=>r.family===f),'perfect'))]))
para('## Matched changes')
para('The same day and preference are compared in both directions. Gains are perfect only on the second layout, losses only on the first.')
table(['From','To','Gained','Lost','Both perfect','Neither'],[['choke','causeway'],['choke','longroad'],['longroad','causeway'],['classic','causeway'],['classic','choke']].map(([a,b])=>{
 const m=new Map(rows.filter(r=>r.family===a).map(r=>[r.day+r.pref,+r.perfect]))
 const n=[0,0,0,0]
 for(const r of rows.filter(r=>r.family===b))n[2*m.get(r.day+r.pref)+Number(r.perfect)]++
 return [names[a],names[b],n[1],n[2],n[3],n[0]]
}))
para('Switching layouts changes route, pad positions and player decisions together. Individual geometry measurements are explanatory clues. The experiment cannot isolate the independent effect of travel time, coverage or placement choices. These model results do not estimate human success rates.')
para('Run `node tests/lab/geometry.cjs` then `node tests/lab/geometry-report.cjs` from the repository root. [Per-attempt measurements](geometry-days.csv).')
require('node:fs').writeFileSync('tests/lab/geometry.md',out.join('\n'))
