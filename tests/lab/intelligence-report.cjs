const {read}=require('./biome-study.cjs')
const {validate,fixed,modes}=require('./intelligence.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {Simulation:S,GameConfig}=require('../engine.cjs')
const rows=read('intelligence-days')
validate(rows)
const runs=Object.groupBy(rows,r=>r.mode)
const labels={melee:'Fixed melee',ballistic:'Fixed ballistic',magic:'Fixed magic',balanced:'Fixed balanced',
 neutral:'Neutral forecast',biome:'Biome',encounter:'Encounter',preview:'Preview',adaptive:'Fully adaptive',
 neutralSquad:'Neutral squad',biomeSquad:'Biome squad',mageSquad:'Mage + Meteor + Volley',
 rangerSquad:'Ranger + Volley + Meteor',knightSquad:'Knight + Quake + Meteor'}
const main=modes.slice(0,9)
const count=(rs,f)=>rs.filter(f).length
const sum=(rs,k)=>rs.reduce((n,r)=>n+Number(r[k]),0)
const pct=(n,d)=>(100*n/d).toFixed(1)+'%'
const rate=(rs,k)=>sum(rs,k)+' ('+pct(sum(rs,k),rs.length)+')'
const out=[]
const para=s=>out.push(s,'')
function table(head,body){
 out.push('| '+head.join(' | ')+' |','| '+head.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const row of body)out.push('| '+row.join(' | ')+' |')
 out.push('')
}
const improved=(a,b,k)=>runs[b].filter((r,i)=>+r[k]>+runs[a][i][k])
const comparison=([a,b])=>[labels[a]+' → '+labels[b],...['win','perfect'].flatMap(k=>[improved(a,b,k).length,improved(b,a,k).length])]
const steps=[['neutral','biome'],['biome','encounter'],['encounter','preview'],['preview','adaptive']]
const header=['Change','Wins gained','Wins lost','Perfect gained','Perfect lost']
para('# Does intelligence help?')
para('Seeds 20815–20934, unchanged generator and ruleset v4. Each condition plays the identical 120 original days once without retries or shared memory. All 120 fully adaptive first attempts match the [practice study](practice.md) for the balanced preference on hero, lives, gold, casts and moves.')
para('## First attempts')
table(['Plan','Won','Perfect','Knight','Ranger','Mage','Archer spend','Garrison spend','Arcane spend'],
 main.map(k=>{
  const rs=runs[k],spend=['archer','fort','spire'],total=spend.reduce((n,f)=>n+sum(rs,f),0)
  return [labels[k],rate(rs,'win'),rate(rs,'perfect'),...['knight','ranger','mage'].map(h=>count(rs,r=>r.hero===h)),
   ...spend.map(f=>pct(sum(rs,f),total))]
 }))
para('Spending includes tower construction and upgrades. Fixed means the squad and intended order of tower types are predetermined. The four fixed plans are strategic alternatives. The neutral forecast is the comparison for adding intelligence with the same flexible purchasing algorithm.')
para('## Matched gains and losses')
table(header,[...steps,...fixed.map(k=>[k,'adaptive'])].map(comparison))
para('A gain or loss counts one day where the outcome switched. A win includes perfect defence. Only the 68 named days receive a signature clue. The 52 mixed days reproduce the biome result exactly.')
para('## Hold the squad fixed and allow full adaptation afterwards')
para('These controls change only the squad selected before the first preview. All later decisions have the same information and rules as full adaptation. Spell order is retained because it can break ties in targeting.')
table(['Squad rule','Wins','Perfect','Mean melee damage','Mean ballistic damage','Mean magic damage'],
 [...modes.slice(9),'adaptive'].map(k=>{
  const rs=runs[k]
  return [labels[k],rate(rs,'win'),rate(rs,'perfect'),...['melee','ballistic','magic'].map(t=>pct(sum(rs,t+'Share'),rs.length))]
 }))
table(header,[['magic','mageSquad'],['neutralSquad','biomeSquad'],['biomeSquad','adaptive'],['mageSquad','adaptive']].map(comparison))
para('## Perfect defences by encounter')
const encounterGroups=Object.entries(Object.groupBy(rows,r=>r.encounter))
const selected=['magic','neutral','biome','encounter','preview','adaptive','mageSquad']
table(['Encounter','Days',...selected.map(k=>labels[k])],encounterGroups.map(([e,rs])=>[e,rs.length/modes.length,
 ...selected.map(k=>sum(rs.filter(r=>r.mode===k),'perfect'))]))
para('## Siege Breakers · briefing versus actual threat')
const siege=runs.encounter.filter(r=>r.encounter==='siege')
const shares=siege.map(r=>{
 const g=S.createGame(+r.day,4,4)
 let ogre=0,total=0
 for(const [wave,preview] of g.waves.entries()){
  for(const [id,n] of Object.entries(preview)){
   const hp=GameConfig.get(4).enemies[id][1]*n*S.healthScale({...g,wave})
   if(id.endsWith('ogre'))ogre+=hp
   total+=hp
  }
 }
 return ogre/total
})
para('The simulator assigns 60% of its encounter forecast to the lead before adding biome weights. Ogres and War Chiefs actually account for '+pct(shares.reduce((a,b)=>a+b),shares.length)+' of total scaled HP on average on the 12 Siege Breakers days. They cost four lives per escape, so HP alone cannot determine the right priority. The 60% estimate is a simulator assumption, not a promise made by the story.')
table(['Plan','Mean Archer spend','Mean Garrison spend','Mean Arcane spend','Defeats','Perfect'],['biome','encounter','preview','adaptive'].map(k=>{
 const rs=runs[k].filter(r=>r.encounter==='siege')
 return [labels[k],...['archer','fort','spire'].map(t=>Math.round(sum(rs,t)/rs.length)),rs.filter(r=>!+r.win).map(r=>r.day).join(', ')||'None',sum(rs,'perfect')]
}))
para('## Alternative solutions')
const days=Object.entries(Object.groupBy(rows,r=>r.day)).map(([day,rs])=>({day,encounter:rs[0].encounter,plans:rs.filter(r=>+r.perfect).map(r=>r.mode)}))
const alternatives=days.filter(d=>!d.plans.includes('adaptive')&&d.plans.some(k=>fixed.includes(k)))
const unique=days.filter(d=>d.plans.includes('adaptive')&&!d.plans.some(k=>fixed.includes(k)))
para('On '+alternatives.length+' days at least one fixed approach achieved perfection where full adaptation missed it. Conversely, on '+unique.length+' days full adaptation was perfect while every fixed plan fell short. This comparison describes available routes. Picking the best plan after seeing results is not a playable strategy.')
table(['Day','Encounter','Perfect fixed alternatives'],alternatives.map(d=>[d.day,d.encounter,d.plans.filter(k=>fixed.includes(k)).join(', ')]))
para('## When extra information lost perfection')
table(['Change','Days on which the previous plan alone held all lives'],steps.map(([a,b])=>[labels[a]+' → '+labels[b],improved(b,a,'perfect').map(r=>r.day+' ('+r.encounter+')').join(', ')||'None']))
para('## Repeatability')
const extra=read('intelligence-repeat')
assert.equal(extra.length,1800)
const repeats=['magic','encounter','preview','adaptive','mageSquad']
const batches=[rows,...['1','2','3'].map(i=>extra.filter(r=>r.seed===i))]
para('Three further first attempts use different timing and targeting seeds on each map. No memory carries across runs. Each entry counts perfect defences out of 120. These are repeated executions of the same days.')
table(['Plan','Original','Repeat 1','Repeat 2','Repeat 3','Overall perfect','Overall wins'],repeats.map(k=>{
 const rs=batches.map(batch=>batch.filter(r=>r.mode===k))
 for(const group of rs)assert.deepEqual(group.map(r=>r.day),runs[k].map(r=>r.day))
 return [labels[k],...rs.map(g=>sum(g,'perfect')),rate(rs.flat(),'perfect'),rate(rs.flat(),'win')]
}))
para('## What was held constant')
para('Every player uses Adaptive placement, a spare site, movement, casting, purchase events, reaction times and aim errors. All can target visible enemies and respond to breakthroughs. The experiment varies information used for squad and investment planning. Different decisions can change later random draws, spending and targets. These results measure specific rules in the simulator, not human player rates.')
para('Fixed plans use the existing preferred squad and tower sequence, evaluating upgrades and skills with pooled weights. They cannot sell to change their composition. The neutral forecast uses the sum of both affinity tables and freely chooses towers. Biome substitutes the local table. Encounter assigns 60% to the signature threat plus 40% by biome. Preview retains the briefing squad and replaces the forecast for purchases and training with current visible wave health. Full adaptation adds observed damage for training and replacement, and live threat weighting on purchase reviews. No plan sees the first wave before committing a squad.')
para('A stage changing several tactical decisions measures their joint effect. Losing perfection on a day is a reason to inspect the decision, not proof the clue was inaccurate. The [three Choke solutions](choke-solutions.md) remain separate examples of creative play on forced layouts.')
para('Reproduce from the repository root with `node tests/lab/intelligence.cjs`, `node tests/lab/intelligence.cjs --repeat` and `node tests/lab/intelligence-report.cjs`. [Original runs](intelligence-days.csv) and [repeated executions](intelligence-repeat.csv).')
fs.writeFileSync('tests/lab/intelligence.md',out.join('\n'))
