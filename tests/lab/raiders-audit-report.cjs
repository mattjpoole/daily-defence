const assert=require('node:assert/strict')
const {writeFileSync}=require('node:fs')
const {read}=require('./biome-study.cjs')
const {plans,scenarios}=require('./raiders-audit.cjs')
const {Simulation:S,GameConfig}=require('../engine.cjs')
const {enemies}=GameConfig.get(4)
const rows=read('raiders-audit-days')
const games=Array.from({length:120},(_,i)=>S.createGame(20815+i,4,4,{biome:'woodland'}))
const raids=games.filter(g=>g.encounter==='raiders')
assert.equal(raids.length,18)
assert.equal(rows.length,plans.length*Object.keys(scenarios).length*72)
const out=[],p=s=>out.push(s,'')
function table(head,body){
 out.push('| '+head.join(' | ')+' |','| '+head.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const row of body)out.push('| '+row.join(' | ')+' |')
 out.push('')
}
const sum=(rs,f)=>rs.reduce((n,r)=>n+f(r),0)
const pct=(a,b)=>(100*a/b).toFixed(1)+'%'
const gob=id=>id.endsWith('goblin')
const hp=(g,w,f=()=>true)=>sum(g.queues[w].filter(f),id=>enemies[id][1])*S.healthScale({...g,wave:w})
const select=(s,k)=>rows.filter(r=>r.scenario===s&&r.pref===k)
const perfect=g=>g.filter(r=>+r.life===10).length
const won=g=>g.filter(r=>+r.life>0).length
const share=(g,k,d='gobHP')=>pct(sum(g,r=>+r[k]),sum(g,r=>+r[d]))
p('# The Thornwood Raiders · Woodland v4')
p('The three fixed preferences all carry counters. In 216 original attempts the only escape was a Wisp. Even the Magic preference dealt 54.7% of its damage to Goblins through Volley and Archers. A player can therefore counter the encounter without changing the plan.')
p('Magic resistance matters. With no ballistic damage, removing Goblin resistance raised perfect defences from 27 to 70 of 72. The magic-only plan went from zero wins to 72. Changing escort traits made little difference to the three standard plans, although it hurt the no-ballistic plan.')
p('Across the three fixed preferences, raising Goblin base health from 49 to 62 reduced perfect defences from 215 to 198 of 216. Raising speed alone from 18 to 30 reduced them to 135, including four defeats. Ballistic stayed perfect throughout both tests. These changes differ in size and do not rank the two factors per unit. A useful follow-up would compare smaller speed and HP changes against the same victory and strategy targets.')
p('Of the 120 seeds from 20815 to 20934 played as Woodland, 18 drew the Raiders. Four were Woodland in the natural rotation. Each plan has four execution seeds per day, giving 72 first attempts on 18 maps. No retries. The original three fixed plans reproduce all 216 lives and tower orders from the [intelligence audit](woodland-intel.md).')
p('## Who carries the threat?')
p('Goblins include Chieftains. Shares pool each wave across all 18 scripts. Health is measured at spawn, before any damage. Health shares do not capture speed, flight or lives lost per breach.')
table(['Wave','Goblins by count','Goblins by HP','Magic-resistant HP','Magic-weak HP','Mean HP','Days over half Goblin HP'],Array.from({length:5},(_,w)=>{
 const ids=raids.flatMap(g=>g.queues[w])
 const all=sum(raids,g=>hp(g,w))
 const fraction=f=>pct(sum(raids,g=>hp(g,w,f)),all)
 return [w+1,pct(ids.filter(gob).length,ids.length),fraction(gob),fraction(id=>enemies[id][5]===2),fraction(id=>enemies[id][4]===2),Math.round(all/18),raids.filter(g=>hp(g,w,gob)>hp(g,w)/2).length]
}))
p('## Final wave in context')
table(['Encounter','Days','Mean enemies','Mean HP','Mean spawn span (s)'],Object.entries(Object.groupBy(games,g=>g.encounter)).map(([id,gs])=>{
 const {spawnSeconds,spawnReduction}=GameConfig.get(4).rules
 const avg=f=>(sum(gs,f)/gs.length).toFixed(1)
 return [id,gs.length,avg(g=>g.queues[4].length),avg(g=>hp(g,4)),avg(g=>(g.queues[4].length-1)*g.intervals[4]*(spawnSeconds-4*spawnReduction))]
}))
p('## Where Goblin damage came from')
p('Damage excludes overkill. A is Archer, S is Arcane and F is Garrison. The first three rows are existing fixed preferences. All later rows use the Mage. Early swaps the second and third builds. No Archers substitutes Arcane towers for Archers. No Ballistic also replaces Volley with Quake. Pure uses only Arcane towers and Meteor, withholding the second spell. These are diagnostic extremes.')
table(['Plan','Tower order','Wins','Perfect','Magic','Archer','Volley','Ballistic in wave 5'],plans.map(k=>{
 const g=select('original',k)
 return [k,g.map(r=>r.built).sort((a,b)=>b.length-a.length)[0],won(g),perfect(g),share(g,'magic'),share(g,'archer'),share(g,'volley'),sum(g,r=>+r.gob5)?share(g,'ballistic5','gob5'):'—']
}))
p('## Isolated combat trials')
p('Each entry is perfect defences / wins out of 72. The simulator loads a private roster per trial, leaving the maps, actual spawn queues, intervals, bounty, skill policy, tower orders and starting execution seeds unchanged. Different kills and income timing can change later decisions.')
table(['Trial',...plans],Object.keys(scenarios).map(s=>[s,...plans.map(k=>{
 const g=select(s,k)
 return perfect(g)+'/'+won(g)
})]))
p('Neutral removes only Goblin magic resistance. Uniform gives escorts Goblin weakness and resistance while preserving health, speed, bounties, flight and immunity. HP trials use the base health of a Wolf (62) or Wisp (92) instead of 49, with Chieftains retaining double health. Speed 30 uses Wolf speed instead of 18. These are sensitivity checks, not proposed settings.')
p('Run `node tests/lab/raiders-audit.cjs` then `node tests/lab/raiders-audit-report.cjs` from the project root. [Battle data](raiders-audit-days.csv)')
writeFileSync('tests/lab/raiders-audit.md',out.join('\n'))
