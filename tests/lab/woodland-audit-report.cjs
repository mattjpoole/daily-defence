const assert=require('node:assert/strict')
const {writeFileSync}=require('node:fs')
const {read,draw}=require('./biome-study.cjs')
const {split}=require('./biome-report.cjs')
const {prefs,validate}=require('./woodland-audit.cjs')
const {GameConfig}=require('../engine.cjs')
const {enemies}=GameConfig.get(4)
const rows=read('woodland-audit-days'),controls=read('woodland-spells-days')
validate(rows)
const out=[],p=s=>out.push(s,'')
function table(head,body){
 out.push('| '+head.join(' | ')+' |','| '+head.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const row of body)out.push('| '+row.join(' | ')+' |')
 out.push('')
}
const sum=(rs,f)=>rs.reduce((s,r)=>s+f(r),0),avg=(rs,f)=>sum(rs,f)/rs.length
const pct=n=>(100*n).toFixed(1)+'%',pp=n=>(n*100).toFixed(1)
const groups=(rs,k)=>Object.entries(Object.groupBy(rs,r=>r[k]))
const id=r=>r.day+'/'+r.seed
const perfect=r=>+r.life===10
function score(rs){
 const sets=Object.values(Object.groupBy(rs,id))
 const count=sets.map(g=>{
  assert.equal(new Set(g.map(r=>r.pref)).size,3)
  assert.equal(g.length,3)
  return g.filter(perfect).length
 })
 const rates=prefs.map(pref=>avg(rs.filter(r=>r.pref===pref),perfect))
 const best=Math.max(...rates),any=avg(count,n=>n>0),all=avg(count,n=>n===3)
 return {best,any,all,rates,gap:any-best,win:avg(rs,r=>+r.life>0),n:count.length,only:avg(count,n=>n===1)}
}
const heading=['Group','Days','Magic','Ballistic','Melee','Best single','Any','All three','Only one','Win']
function summary(name,rs){
 const s=score(rs)
 return [name,s.n/4,...[...s.rates,s.best,s.any,s.all,s.only,s.win].map(pct)]
}
const natural=rows.filter(r=>r.natural===r.terrain&&r.terrain===r.weights&&r.pool===r.terrain)
const wood=natural.filter(r=>r.terrain==='woodland')
const cells=Array.from({length:8},(_,i)=>rows.filter(r=>+r.cell===i))
const scores=cells.map(score)
const code=r=>[r.terrain,r.weights,r.pool].map(k=>k[0].toUpperCase()).join(' / ')
p('# Why Woodland allows so many perfect defences')
p('Roads and sites explain about 60% of the paired difference in all-three perfection. Woodland sites cover more road at every tower range, despite shorter roads. The remaining difference comes mainly from the encounter pool. Switching layouts alone also reduces the chance of any perfect defence, so a blanket increase in difficulty risks missing the accessibility target.')
p('Generator and ruleset v4, days 20815–20934. Each Competent preference has four independent first attempts per day, matched by execution seed across the three preferences. The same days recur across comparisons. A preference can change hero, spells, placements and purchases. Any is the best achievable with hindsight among these three attempts for each day and execution seed. Best single uses one preference for the whole group. Win includes all three preferences.')
p('## Actual rotation and agreed targets')
table(heading,[['Target','—','—','—','—','65–80%','95–100%','25–40%','—','—'],...groups(natural,'natural').map(([k,g])=>summary(k,g)),summary('Both biomes',natural)])
p('## Woodland in the actual rotation')
table(heading,['encounter','family'].flatMap(k=>groups(wood,k).map(([name,rs])=>summary(name,rs))))
p('## Isolating the three factors')
p('Each row uses all 120 seeds. The columns in the group label give road and sites, enemy affinity weights, then encounter pool. W means Woodland and M means Marshlands. The same wave builder applies throughout. When only terrain changes, the full spawn script stays fixed. Affinities affect species selection. The pool affects the encounters available for the daily draw, including their signature parties and timing.')
table(heading,cells.map(rs=>summary(code(rs[0]),rs)))
p('### Contributions to the difference from Woodland to Marshlands')
p('Percentage points averaged across all six orders of switching factors. This shares interactions across the three factors. These estimates describe this simulator sample.')
table(['Perfect defence metric','Road and sites','Enemy weights','Encounter pool','Total change'],[['Best single','best'],['Any','any'],['All three','all']].map(([label,k])=>{
 const v=scores.map(s=>s[k])
 return [label,...split(v).map(pp),pp(v[7]-v[0])]
}))
p('### Final-wave pressure')
p('Reach is the mean road length within range of one site, averaged over all eight sites. Enemy health is the mean combined wave-five health on reaching the wave. Ballistic weakness is the mean share of starting wave-five health weak to ballistic damage. Final fifth measures whether an enemy reached 80% of the road. Spell share uses damage dealt to enemies, capped at remaining health.')
const weak=new Map()
function ballistic(r){
 const k=[r.day,r.weights,r.pool].join('/')
 if(!weak.has(k)){
  const q=draw(+r.day,r.pool,r.weights).queues[4]
  weak.set(k,sum(q,id=>enemies[id][4]===1?enemies[id][1]:0)/sum(q,id=>enemies[id][1]))
 }
 return weak.get(k)
}
function pressure(label,rs){
 const active=rs.filter(r=>+r.hp)
 return [label,...['length','archer','spire','fort'].map(k=>avg(rs,r=>+r[k]).toFixed(1)),Math.round(avg(active,r=>+r.hp)),pct(avg(rs,ballistic)),pct(avg(active,r=>+r.late)),pct(sum(active,r=>+r.spell)/sum(active,r=>+r.damage))]
}
table(['Group','Road','Archer reach','Arcane reach','Garrison reach','Enemy health','Ballistic weakness','Final fifth','Spell share'],cells.map(rs=>pressure(code(rs[0]),rs)))
p('### Encounter and layout overlap')
p('All three preferences perfect with each encounter on Woodland roads and Woodland weights across 120 seeds. Families use different seeds, so compare their rates descriptively.')
table(heading,['encounter','family'].flatMap(k=>groups(cells[0],k).map(([name,rs])=>summary(name,rs))))
p('### Same Woodland waves on both sets of roads')
p('Each case pairs three preferences on one day and execution seed. Archer opening means all three placed an Archer among their first two towers. Swarm triggers an immunity response, so all three take Volley and Meteor and the Melee preference changes hero. On Raiders all three open with Archer support even though their starting heroes differ.')
table(['Encounter','Cases','All perfect on Woodland','All perfect on Marshlands','All open with Archer on Woodland','All take Volley'],groups(cells[0],'encounter').map(([name,rs])=>{
 const matched=Object.values(Object.groupBy(rs,id))
 const other=Object.values(Object.groupBy(cells[4].filter(r=>r.encounter===name),id))
 const all=(sets,f)=>sets.filter(g=>g.every(f)).length
 return [name,matched.length,all(matched,perfect),all(other,perfect),all(matched,r=>r.opening.includes('archer')),all(matched,r=>r.picks.includes('volley'))]
}))
p('### One spell withheld at a time')
p('Each spell is omitted only when equipped. The player retains the same squad and rules for spending and training. Later actions, including other casts, can change. The table includes only matching attempts, so the three rows have different samples. These are diagnostic trials, not recommended balance settings.')
const index=new Map(wood.map(r=>[id(r)+'/'+r.pref,r]))
assert.equal(controls.length,wood.length*2)
table(['Spell omitted','Attempts','Normal perfect','Without spell','Perfect lost','Perfect gained'],groups(controls,'withhold').map(([spell,rs])=>{
 const base=rs.map(r=>index.get(id(r)+'/'+r.pref))
 assert.ok(base.every(r=>r.picks.split('/').includes(spell)))
 return [spell,rs.length,base.filter(perfect).length,rs.filter(perfect).length,rs.filter((r,i)=>perfect(base[i])&&!perfect(r)).length,rs.filter((r,i)=>!perfect(base[i])&&perfect(r)).length]
}))
table(['Encounter with Volley equipped','Attempts','Normal perfect','Without Volley'],groups(controls.filter(r=>r.withhold==='volley'),'encounter').map(([name,rs])=>[name,rs.length,rs.filter(r=>perfect(index.get(id(r)+'/'+r.pref))).length,rs.filter(perfect).length]))
p('The next comparison should test Archer-first and Archer-delayed openings on identical Raider waves, holding heroes and spells constant. Check whether the same counter is rewarded in every squad before changing enemies or tower ranges.')
p('## Reproduction')
p('Run these scripts from the repository root. The experiment generated '+rows.filter(r=>+r.reused===0).length+' distinct battles for 11,520 factorial rows by reusing identical scripts on identical maps. All 1,440 natural results match the previous audit. The separate spell controls add 1,176 battles. No changes to game or player rules.')
p(['```sh','node tests/lab/woodland-audit.cjs','node tests/lab/woodland-spells.cjs','node tests/lab/woodland-audit-report.cjs','```'].join('\n'))
p('[Factorial data](woodland-audit-days.csv) · [Spell trials](woodland-spells-days.csv) · [Previous comparison](legion.md)')
writeFileSync('tests/lab/woodland-audit.md',out.join('\n'))
