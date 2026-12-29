const {read,validate}=require('./biome-study.cjs')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length
const metric=(rows,k)=>mean(rows.map(r=>+r[k]))
const groups=(rows,k)=>Object.entries(Object.groupBy(rows,r=>r[k]))
const pct=n=>(100*n).toFixed(1)+'%'
const pp=n=>(n>=0?'+':'')+(100*n).toFixed(1)
const factors=[[4,'Map and sites'],[2,'Enemy affinities'],[1,'Encounter pool']]
// Average each factor's marginal effect over the six orders of substitution.
// A factor is first or last in two orders and follows each other factor in one.
function split(cells){
 const effects=factors.map(([bit])=>{
  const [x,y]=factors.map(([v])=>v).filter(v=>v!==bit)
  const delta=s=>cells[s+bit]-cells[s]
  return (2*delta(0)+delta(x)+delta(y)+2*delta(x+y))/6
 })
 assert.ok(Math.abs(effects.reduce((n,x)=>n+x,0)-(cells[7]-cells[0]))<1e-8)
 return effects
}
function report(rows){
 validate(rows)
 const out=[],para=s=>out.push(s,'')
 function table(head,body){
  out.push('| '+head.join(' | ')+' |','| '+head.map((_,i)=>i?'---:':'---').join(' | ')+' |')
  for(const row of body)out.push('| '+row.join(' | ')+' |')
  out.push('')
 }
 const cell=(rs,n)=>rs.filter(r=>+r.cell===n)
 const natural=rows.filter(r=>r.pool===r.natural&&r.terrain===r.natural&&r.weights===r.natural)
 const days=rs=>new Set(rs.map(r=>r.day)).size
 const metrics=(rs,k)=>Array.from({length:8},(_,i)=>metric(cell(rs,i),k))
 const missed=rows.filter(r=>!+r.reached).length
 const paired=(rs,k,label)=>{
  const v=metrics(rs,k)
  return [label,days(rs),pct(v[0]),pct(v[7]),pp(v[7]-v[0]),...split(v).map(pp)]
 }
 const comparison=['Group','Days','Woodland','Marshlands','Gap (pp)','Map','Affinity','Encounter']
 para('# Why does Woodland play differently?')
 para('The same 120 days (20815–20934), six starting preferences and Competent first attempts as the [wave pressure audit](pressure.md). Each seed is played on both maps with both sets of enemy weights and both encounter pools. The 5,760 combinations use '+rows.filter(r=>!+r.reused).length.toLocaleString('en-US')+' simulations after identical battles are reused. All 720 original outcomes match the audit on encounter, final lives, gold, furthest progress, final-fifth entry and wave-five leaks.')
 para('## Observed and paired results')
 para('The original comparison used different days for each biome. The paired comparison gives each biome all 120 days. A leak means at least one enemy reached the castle during wave five. Final fifth means at least one enemy reached 80% of the road. '+missed+' combinations ended before wave five. Such cases count as defeats and cannot register a wave-five leak.')
 const stats=rs=>[days(rs),rs.length,pct(metric(rs,'late')),pct(metric(rs,'leak')),pct(metric(rs,'perfect')),pct(mean(rs.map(r=>Number(+r.life>0))))]
 table(['Runs','Days','Attempts','Final fifth','Leak','Perfect','Win'],[
  ...groups(natural,'terrain').map(([k,g])=>['Original '+k,...stats(g)]),
  ...[0,7].map(i=>['Paired '+cell(rows,i)[0].terrain,...stats(cell(rows,i))])])
 para('## Separating the effects')
 para('Values after the two rates are percentage points from switching Woodland to Marshlands. Each contribution averages the change from switching one factor across all six possible orders. This shares interactions between factors and adds up to the paired gap before rounding. It describes the model on these seeds. It cannot assign a unique cause to interactions or predict real player rates.')
 const loss=rows.map(r=>({...r,imperfect:1-r.perfect}))
 table(comparison,[paired(rows,'leak','Wave five leak'),paired(rows,'late','Final fifth'),paired(loss,'imperfect','Lost perfection at any point')])
 para('### All eight combinations')
 const label=s=>s==='woodland'?'W':'M'
 table(['Map','Affinity','Pool','Final fifth','Leak','Perfect','Mean wave five HP','Ballistic-weak HP'],
  Array.from({length:8},(_,i)=>{
   const rs=cell(rows,i),r=rs[0]
   return [label(r.terrain),label(r.weights),label(r.pool),...['late','leak','perfect'].map(k=>pct(metric(rs,k))),
    Math.round(metric(rs,'hp')),pct(metric(rs,'ballisticWeak'))]
  }))
 para('### Switching just one factor')
 para('Each range shows the smallest and largest change in the overall wave-five leak rate when the other two factors are held at each of their four possible settings. Opposing changes can cancel in the average.')
 const v=metrics(rows,'leak')
 table(['Factor','Other two Woodland','Other two Marshlands','Minimum','Maximum'],factors.map(([bit,name])=>{
  const ds=v.flatMap((x,i)=>i&bit?[]:[v[i+bit]-x])
  return [name,pp(ds[0]),pp(ds.at(-1)),pp(Math.min(...ds)),pp(Math.max(...ds))]
 }))
 para('### Wave-five leaks by encounter pairing')
 para('Woodland encounter first. The same named draw applies under either pool on 87 days. Only 33 days switch encounter. Changing that draw includes the lead, elite mix, party spacing, encounter-specific random draws and any player response to the briefing.')
 table(comparison,groups(rows,'pairing').map(([k,rs])=>paired(rs,'leak',k)))
 para('### Wave-five leaks by starting preference')
 table(comparison,groups(rows,'pref').map(([k,rs])=>paired(rs,'leak',k)))
 para('## Terrain with identical waves')
 para('Compare each Marshlands family with the Woodland counterpart for exactly the same seeds, preferences, enemy queues and spawn timings. All affinity and encounter combinations have equal weight. Sites and tactics are selected again for the new road. The final columns show the mean best single site for each level-one tower, in road units sampled at 200 points. Coverage measures firing opportunity, not damage.')
 const subset=(families,rs)=>rs.filter(r=>families.has(r.day))
 const terrain=rows.filter(r=>+r.cell>=4)
 const land=rows.filter(r=>+r.cell<4)
 table(['Map','Days','Woodland leak','Map leak','Map gap (pp)','Road length','Archer','Arcane','Garrison'],
  [['Woodland',land],['Marshlands',terrain],...groups(terrain,'family')].map(([k,g])=>{
   const w=subset(new Set(g.map(r=>r.day)),land)
   return [k,days(g),pct(metric(w,'leak')),pct(metric(g,'leak')),pp(metric(g,'leak')-metric(w,'leak')),
    ...['length','archerBest','spireBest','fortBest'].map(key=>Math.round(metric(g,key)))]
  }))
 para('## Method and limits')
 para('Map changes the route, pads and starting site while preserving the full enemy script. Affinity changes the weights for drawing species with a fixed encounter, retaining the generator’s budgeting and promotion rules. The encounter pool changes which encounter the same day draws. Each hybrid is assembled in the lab only. Combat uses v4 without tuning. All six preferences share a day, so they are not six independent samples of terrain.')
 para('The player seed stays paired. Purchases, movement and spells can diverge as the battle unfolds. No practice memory is shared. The map effect includes the response of this particular placement policy. A comparison of terrain families is descriptive because different seeds draw the three Marshlands families.')
 para('Run `node tests/lab/biome-study.cjs` then `node tests/lab/biome-report.cjs` from the repository root. [Per-combination CSV](biome-days.csv).')
 fs.writeFileSync('tests/lab/biome-study.md',out.join('\n'))
}
if(require.main===module)report(read('biome-days'))
module.exports={split,report}
