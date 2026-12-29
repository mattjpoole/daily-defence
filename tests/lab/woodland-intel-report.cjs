const assert=require('node:assert/strict')
const fs=require('node:fs')
const {validate,prefs,modes}=require('./woodland-intel.cjs')
const {read}=require('./biome-study.cjs')
const main=read('woodland-intel-days'),planning=read('woodland-planning-days')
validate(main)
const rows=main.concat(planning)
const names={fixed:'Fixed preference',neutral:'General preparation',briefing:'Briefing only',preview:'Preview only',
 competent:'Competent',targeted:'Targeted squad',planning:'Targeted planning'}
const encounter={mixed:'Mixed',raiders:'Thornwood Raiders',swarm:'Night Swarm',court:'Lantern Court',siege:'Siege Breakers'}
const key=r=>[r.day,r.pref,r.seed].join('/')
const perfect=r=>+r.life===10,win=r=>+r.life>0
const group=(rs,k)=>Object.groupBy(rs,r=>r[k])
const pct=(n,d)=>(100*n/d).toFixed(1)+'%'
const rate=(rs,f=perfect)=>pct(rs.filter(f).length,rs.length)
const out=[],p=t=>out.push(t,'')
function table(head,body){
 out.push('| '+head.join(' | ')+' |','| '+head.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const row of body)out.push('| '+row.join(' | ')+' |')
 out.push('')
}
const byMode=group(rows,'mode')
for(const mode of [...modes,'planning']){
 const index=new Map(byMode[mode].map(r=>[key(r),r]))
 assert.equal(index.size,1440)
 assert.equal(byMode[mode].length,1440)
 for(const r of byMode.competent){
  const f=index.get(key(r))
  for(const k of ['family','natural','encounter'])assert.equal(r[k],f[k])
  if(mode==='planning'){
   const t=byMode.targeted.find(x=>key(x)===key(r))
   assert.equal(t.hero,f.hero)
   assert.equal(t.picks,f.picks)
  }
 }
}
const compare=(groups,a,b)=>{
 const before=new Map(groups[a].map(r=>[key(r),r]))
 let gained=0,lost=0,won=0,defeats=0
 for(const r of groups[b]){
  const prev=before.get(key(r))
  if(perfect(r)&&!perfect(prev))gained++
  if(!perfect(r)&&perfect(prev))lost++
  if(win(r)&&!win(prev))won++
  if(!win(r)&&win(prev))defeats++
 }
 const n=before.size
 return [names[a]+' → '+names[b],gained,lost,((gained-lost)*100/n).toFixed(1),won,defeats]
}
function results([mode,rs]){
 const byPref=group(rs,'pref')
 const cases=Object.values(Object.groupBy(rs,r=>r.day+'/'+r.seed))
 const best=Math.max(...prefs.map(k=>byPref[k].filter(perfect).length))
 return [names[mode],rate(rs,win),rate(rs),...prefs.map(k=>rate(byPref[k])),
  pct(best,cases.length),rate(cases,g=>g.some(perfect)),rate(cases,g=>g.every(perfect))]
}
p('# Does Woodland reward adaptation?')
p('Across all 120 seeds, using the briefing and wave previews raised perfect defences from 81.3% with general preparation to 90.7%. Night Swarm contributed 102 of the 135 net gains and all 29 extra victories. Outside that encounter the gain was 33 of 1,164 attempts, or 2.8 percentage points.')
p('The strongest fixed preference, Ballistic, achieved 439 of 480 perfect defences (91.5%). It brings the Ranger, Volley and Meteor and opens with two Archers. This exceeds the 65–80% target even without daily clues. The earlier fixed controls in the magic audit used Adaptive execution and different spending rules. Compare the matched plans within this study.')
p('Start with Thornwood Raiders. Fixed preferences were perfect in 215 of 216 attempts, and general preparation already achieved 216. Compare those waves with Lantern Court, where choosing a targeted squad raised perfection from 75.6% to 98.9% with the same purchase policy.')
p('Generator and ruleset v4, seeds 20815–20934. Each set of 120 days includes the 49 natural Woodland days. Four seeded first attempts per preference and day, with no practice memory. Identical maps, queues and initial execution seeds across plans. As decisions diverge the same random draws can govern different actions. All 1,440 Competent results matched the [previous audit](woodland-audit.md).')
p('## How the comparisons work')
p('- **Fixed preference** takes the usual hero, spells and tower order and trains the hero. No biome, encounter or wave information enters the plan.\n- **General preparation** also ignores those clues. It covers damage types with complementary spells and a second tower type. Purchases assume equal threat from each species, and skills go to the hero. This control separates a generally better plan from the value of intelligence.\n- **Briefing only** adds the Competent squad response. In Woodland only the Night Swarm triggers that change. **Preview only** uses the general squad with actual wave previews for purchases and training.\n- **Competent** combines briefing and preview. **Targeted squad** switches just squad selection to the Adaptive biome and encounter forecast. **Targeted planning** also applies Adaptive buying and skill decisions, including live feedback. Neither targeted plan receives hidden wave knowledge.')
p('All retain Competent tower placement, casting, movement, reaction and error rules. Even fixed players can see the road and target visible enemies. Comparisons with fixed include changes to general tactics. Compare general preparation with Competent to isolate the value of day-specific information.')
p('Win and perfect count every attempt. Best single takes the highest perfect rate among the three starting preferences for that group. Any and All compare the three outcomes for the same day and execution seed. Any is an upper bound with hindsight. In the targeted plans different preferences can converge on the same squad. The three targets are 65–80%, 95–100% and 25–40% respectively.')
for(const [title,set] of [['49 natural Woodland days',rows.filter(r=>r.natural==='woodland')],['All 120 seeds as Woodland',rows]]){
 const g=group(set,'mode')
 p('## '+title)
 p(g.competent.length+' first attempts per plan. The preference columns measure perfect defences.')
 table(['Plan','Win','Perfect','Magic','Ballistic','Melee','Best single','Any','All'],Object.entries(g).map(results))
 p('### Matched changes')
 table(['Change','Perfect gained','Perfect lost','Net points','Wins gained','Wins lost'],[
  ['fixed','neutral'],['fixed','competent'],['neutral','briefing'],['neutral','preview'],['neutral','competent'],['briefing','competent'],['preview','competent'],['competent','targeted'],['targeted','planning'],['competent','planning']
 ].map(([a,b])=>compare(g,a,b)))
 p('### Perfect defence by encounter')
 table(['Encounter','Days',...Object.values(names)],Object.entries(group(set,'encounter')).map(([id,rs])=>{
  const arms=group(rs,'mode')
  return [encounter[id],arms.competent.length/12,...Object.keys(names).map(m=>rate(arms[m]))]
 }))
 p('### Where information changed a perfect defence')
 table(['General preparation → Competent','Gained','Lost','Net points','Wins gained','Wins lost'],Object.entries(group(set,'encounter')).map(([id,rs])=>[encounter[id],...compare(group(rs,'mode'),'neutral','competent').slice(1)]))
}
p('## Reproduction')
p('The lab runs '+rows.filter(r=>+r.reused===0).length+' distinct battles and reuses identical policies within each day, preference and execution seed. Run the following from the repository root.')
p(['```sh','node tests/lab/woodland-intel.cjs','node tests/lab/woodland-planning.cjs','node tests/lab/woodland-intel-report.cjs','```'].join('\n'))
p('[Core trials](woodland-intel-days.csv) · [Additional planning control](woodland-planning-days.csv)')
fs.writeFileSync('tests/lab/woodland-intel.md',out.join('\n'))
