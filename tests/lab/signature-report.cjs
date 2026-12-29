const {read}=require('./biome-study.cjs')
const {validate}=require('./signature-audit.cjs')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const waves=read('signature-waves'),runs=read('signature-runs')
validate(runs)
const names={raiders:'Thornwood Raiders',court:'Lantern Court',flood:'Flood Pack',legion:'Drowned Legion',swarm:'Night Swarm',siege:'Siege Breakers'}
const keys=Object.keys(names)
const sum=(rs,f)=>rs.reduce((n,r)=>n+f(r),0)
const count=(rs,f)=>rs.filter(f).length
const percent=(n,d)=>(100*n/d).toFixed(1)+'%'
const ratio=(rs,f)=>percent(sum(rs,r=>r[f+'Lead']/r[f]),rs.length)
const majority=(r,f)=>+r[f+'Lead']*2>+r[f]
const group=(rs,k)=>rs.filter(r=>r.encounter===k)
const whole=waves.filter(r=>+r.wave===0)
const others=whole.filter(r=>r.encounter!=='siege')
const rounds=waves.filter(r=>+r.wave>0&&r.encounter!=='siege')
assert.equal(whole.length,68)
assert.equal(rounds.length,280)
const out=[]
const para=t=>out.push(t,'')
function table(labels,body){
 out.push('| '+labels.join(' | ')+' |','| '+labels.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const row of body)out.push('| '+row.join(' | ')+' |')
 out.push('')
}
const select=(rs,team,forecast)=>rs.filter(r=>r.team===team&&r.forecast===forecast)
const success=(rs,f='perfect')=>sum(rs,r=>+r[f])
const key=r=>r.day+'/'+r.seed
function change(before,after,f='perfect'){
 const base=new Map(before.map(r=>[key(r),+r[f]]))
 assert.equal(base.size,after.length)
 return [count(after,r=>+r[f]>base.get(key(r))),count(after,r=>+r[f]<base.get(key(r)))]
}
const compare=rs=>change(select(rs,'signature','signature'),select(rs,'signature','preview'))
para('# Does the signature enemy dominate the encounter?')
para('All 120 original v4 days, seeds 20815–20934. The 52 mixed days have no named lead. The five non-Siege encounters account for 56 days and Siege Breakers for 12. Elites count with their base type. A majority means strictly more than half. Each day has equal weight, with health scaled for its wave.')
para('**Siege Breakers is the exception.** On the other 56 days the signature species accounted for most enemies and most health across the battle, including every wave from three onwards. The opening two waves are a less reliable guide to what follows. Treat the briefing as a reason to bring a counter, then check the preview for escorts that can bypass it.')
para('## Composition across all five waves')
table(['Encounter','Lead','Days','Mean headcount share','Mean HP share','Mean life cost share','Days with both count and HP majority'],keys.map(k=>{
 const rs=group(whole,k)
 return [names[k],rs[0].lead,rs.length,...['n','hp','lives'].map(f=>ratio(rs,f)),count(rs,r=>majority(r,'n')&&majority(r,'hp'))]
}))
para('Life cost is the potential damage to the keep if every enemy escaped. It counts four lives per Ogre, including a War Chief. None of these shares measures how difficult an individual enemy is to kill.')
para('## How the clue holds up wave by wave')
para('The [generator](../../js/generators/v4.js) gives the five non-Ogre leads a growing minimum share of the bounty budget in waves three through five. It caps Ogres separately. Budget shares are distinct from actual headcount and health.')
table(['Wave','Non-Siege waves','Count majority','HP majority','Both','Sole largest group by count'],[1,2,3,4,5].map(i=>{
 const rs=rounds.filter(r=>+r.wave===i)
 return [i,rs.length,count(rs,r=>majority(r,'n')),count(rs,r=>majority(r,'hp')),count(rs,r=>majority(r,'hp')&&majority(r,'n')),count(rs,r=>r.nTop===r.lead)]
}))
table(['Mean lead HP share','Wave 1','Wave 2','Wave 3','Wave 4','Wave 5'],keys.map(k=>[names[k],...[1,2,3,4,5].map(i=>ratio(group(waves,k).filter(r=>+r.wave===i),'hp'))]))
para('## Squad choice versus spending and training')
para('Each entry counts perfect defences across four paired timing and aim seeds per day. Each trial is a fresh Adaptive first attempt. The first term names the squad rule and the second the spending and training rule. Biome uses local affinities. Lead assigns 60% to the signature enemy and the remaining 40% by biome. Preview uses the current visible wave health after squad selection.')
const plans=[['biome','biome'],['signature','biome'],['signature','signature'],['signature','preview'],['biome','preview']]
table(['Encounter','Trials per plan','Biome / biome','Lead / biome','Lead / lead','Lead / preview','Biome / preview'],keys.map(k=>{
 const rs=group(runs,k)
 return [names[k],rs.length/10,...plans.map(([t,p])=>success(select(rs,t,p)))]
}))
para('### Matched changes with the lead squad held fixed')
para('Gains and losses compare preview-led spending and training against the 60% lead forecast. Repeated executions share the same maps. They are not independent samples of encounter design.')
table(['Encounter','Wins gained','Wins lost','Perfect gained','Perfect lost','Lead escapes under forecast','Escort escapes under forecast','Lead escapes with previews','Escort escapes with previews'],keys.map(k=>{
 const rs=group(runs,k),a=select(rs,'signature','signature'),b=select(rs,'signature','preview')
 return [names[k],...change(a,b,'win'),...change(a,b),...([a,b].flatMap(g=>['leadLeaks','escortLeaks'].map(f=>success(g,f))))]
}))
para('Flood Pack illustrates the risk of overlooking escorts. Of 62 escort escapes under the signature forecast, 61 were Bats, including 15 in wave two. Preview-led decisions reduced Bat escapes to 31. On Lantern Court the three extra imperfect runs with preview-led decisions were one Wolf escape on day 20896 and two Ogre escapes on day 20930. They came from only two maps.')
para('### Changing only the assumed lead weight')
table(['Lead squad','Trials','Biome','20% lead','40% lead','60% lead','Preview'],keys.map(k=>{
 const rs=group(runs,k)
 return [names[k],rs.length/10,...['biome','light','medium','signature','preview'].map(p=>success(select(rs,'signature',p)))]
}))
para('These are sensitivity checks. A strong result for one weight on a handful of maps is insufficient to set a universal percentage.')
para('## Do early exceptions explain the value of previews?')
const early=rounds.filter(r=>+r.wave<=2)
const missed=new Set(early.filter(r=>!majority(r,'hp')).map(r=>r.day))
table(['Non-Siege opening','Days','Forecast perfect','Preview perfect','Gained','Lost'],[true,false].map(m=>{
 const days=others.filter(r=>missed.has(r.day)===m).map(r=>r.day)
 const rs=runs.filter(r=>days.includes(r.day))
 return [m?'No HP majority in at least one opening wave':'HP majority in both opening waves',days.length,
  success(select(rs,'signature','signature')),success(select(rs,'signature','preview')),...compare(rs)]
}))
para('The comparison follows each day through the whole battle. It cannot attribute a change to the opening wave alone. Even a minority escort can require another counter.')
para('## Reproduce')
para('Run `node tests/lab/signature-audit.cjs` then `node tests/lab/signature-report.cjs`. The study uses '+count(runs,r=>!+r.reused)+' simulations for '+runs.length+' comparisons, reusing identical squads, forecasts and execution seeds within a day. All 480 [Siege Breakers](siege-audit.md) comparisons and 612 [intelligence audit](intelligence.md) controls reproduce. The existing player, game and generator code remain unchanged.')
para('[Wave data](signature-waves.csv) uses wave zero for each full day. [Run data](signature-runs.csv) records escape types and timing by wave.')
fs.writeFileSync('tests/lab/signature.md',out.join('\n'))
