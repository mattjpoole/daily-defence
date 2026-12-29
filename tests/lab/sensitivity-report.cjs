// Read only completed first attempts. No report data enters player decisions.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {Simulation:S,GameConfig}=require('../engine.cjs')
const {enemies,rules}=GameConfig.get(4)
const [header,...data]=fs.readFileSync('tests/lab/sensitivity-days.csv','utf8').trim().split(/\r?\n/)
const fields=header.split(',')
const rows=data.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[fields[i],v!==''&&Number.isFinite(+v)?+v:v])))
const ids=new Set()
const key=r=>[r.day,r.profile,r.pref].join('/')
const base=new Map()
for(const r of rows){
 const id=key(r)+'/'+r.variant
 assert.ok(!ids.has(id)&&r.day>=20815&&r.day<=20934)
 ids.add(id)
 if(r.variant==='base')base.set(key(r),r)
 if(r.variant==='breaksOnly')assert.equal(r.live,0)
 if(r.variant==='noSpells')assert.equal(r.casts,0)
}
assert.equal(base.size,1440)
assert.equal(rows.length,6480)
const sum=(rs,f)=>rs.reduce((n,r)=>n+f(r),0)
const count=(rs,f)=>rs.filter(f).length
const avg=(rs,f)=>rs.length?(sum(rs,f)/rs.length).toFixed(1):'–'
const pct=(n,d)=>(100*n/d).toFixed(1)+'%'
const rate=(rs,f)=>pct(count(rs,f),rs.length)
const win=r=>r.life>0,perfect=r=>r.life===10
const diff=(rs,f)=>['gain','loss'].map(k=>count(rs,r=>f(r)===(k==='gain')&&f(r)!==f(base.get(key(r))))).join(' / ')
const out=[]
function table(headers,lines){
 out.push('| '+headers.join(' | ')+' |','| '+headers.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const line of lines)out.push('| '+line.join(' | ')+' |')
 out.push('')
}
const scenarios={
 casual:{base:'Original one-per-break cap',breaks:'Current (multiple purchases in breaks)',funds:'Original cap plus affordability trigger'},
 competent:{base:'Published',breaksOnly:'Buy only during preparation',noSpells:'No casting',noSkills:'No skill points',
 nearest:'Nearest entry sites',favourites:'Favourite squad'}
}
const choose=(profile,variant='base')=>rows.filter(r=>r.profile===profile&&r.variant===variant)
const groups=Object.keys(Object.groupBy(choose('competent'),r=>r.encounter))
const subset=(rs,k)=>rs.filter(r=>r.encounter===k)
out.push('# How much do the profile rules affect the results?','',
 'First attempts on the same 120 v4 days, seeds 20815–20934, with six equally weighted preferences per day. Each row compares 720 battles. The same map, preference and player seed are used within each pair. All 1,440 baseline lives, gold balances and cast counts match the [practice study](practice.md).','',
 'These are sensitivity tests of decisions encoded in the simulator. A changed decision can alter targeting, buying opportunities and which random draws are used later. Gains and losses compare the same day and preference. Six preferences on one day share the same battlefield.','',
 '## Casual purchasing','',
 'Gains and losses below are relative to the original one-purchase cap. Current Casual keeps buying during breaks while the intended action is affordable and preparation time remains. During combat it still reacts only to lost lives for purchases. The last variant retains the original cap and adds delayed combat purchases as funds become available. All retain the same two opening builds, placement, build priorities, skills, casting, hero movement and reaction settings.','')
table(['Policy','Win','Perfect','Wins gained / lost','Mean purchases','In combat','Gold at finish','Reached W5','Mean gold entering W5','Next purchase affordable at W5'],
 Object.entries(scenarios.casual).map(([v,label])=>{
  const rs=choose('casual',v),last=rs.filter(r=>r.last===5)
  return [label,rate(rs,win),rate(rs,perfect),diff(rs,win),avg(rs,r=>r.buys),avg(rs,r=>r.live),
   avg(rs,r=>r.gold),last.length,avg(last,r=>r.start),rate(last,r=>r.canBuy)]
 }))
out.push('Wave five figures use only battles reaching that wave. Gold at finish includes rewards earned during the final wave. The start figure is taken after purchases and before spawning.','',
 '## Competent decisions','',
 'Each row changes a single policy from the published model. Nearest sites uses Casual tower placement. Favourite squad uses the preferred hero and spells regardless of briefing, leaving tower and spell execution rules intact. Removing spells or skills entirely tests dependence on those tools. These extremes are diagnostic controls.','')
table(['Policy','Win','Perfect','Perfect gained / lost','Mean casts','Combat purchases','Mean lives'],
 Object.entries(scenarios.competent).map(([v,label])=>{
  const rs=choose('competent',v)
  return [label,rate(rs,win),rate(rs,perfect),diff(rs,perfect),avg(rs,r=>r.casts),avg(rs,r=>r.live),avg(rs,r=>r.life)]
 }))
out.push('## Competent first-attempt perfection by encounter','')
table(['Encounter','Days','Published','Prep buying only','No spells','No skills','Nearest sites','Favourite squad'],
 groups.map(k=>[k,subset(choose('competent'),k).length/6,...Object.keys(scenarios.competent).map(v=>rate(subset(choose('competent',v),k),perfect))]))
out.push('## How consistent are perfect defences across preferences?','',
 'Each day counts once. All six refers to starting preferences. The Competent profile may converge on the same squad and purchases from different starting preferences.','')
table(['Encounter','All six perfect','Some perfect','None perfect','All six perfect without spells'],
 groups.map(k=>{
  const days=v=>Object.values(Object.groupBy(subset(choose('competent',v),k),r=>r.day))
  const all=rs=>rs.every(perfect)
  return [k,count(days('base'),all),count(days('base'),rs=>rs.some(perfect)&&!all(rs)),
   count(days('base'),rs=>!rs.some(perfect)),count(days('noSpells'),all)]
 }))
out.push('## When did the first leak happen?','')
table(['Policy','Wave 1','Wave 2','Wave 3','Wave 4','Wave 5','Never'],
 [['casual','breaks'],['competent','base'],['competent','noSpells'],['competent','noSkills'],['competent','breaksOnly']]
 .map(([p,v])=>[p+' · '+scenarios[p][v],...[1,2,3,4,5,0].map(i=>count(choose(p,v),r=>r.leak===i))]))
out.push('## Threats and damage','',
 'Wave five is measured directly from each generated encounter once. The weakness columns weight each enemy by scaled maximum health, including elites. Spell damage is the share of actual health removed across the whole Competent baseline, excluding overkill.','')
const waves=[]
for(let day=20815;day<=20934;day++){
 const g=S.createGame(day,4,4)
 g.wave=4
 const hp=[0,0,0]
 for(const [id,n] of Object.entries(g.waves[4]))hp[enemies[id][4]]+=n*enemies[id][1]*S.healthScale(g)
 waves.push({encounter:g.encounter,hp,total:sum(hp,x=>x),span:(g.queues[4].length-1)*(rules.spawnSeconds-4*rules.spawnReduction)*g.intervals[4]})
}
table(['Encounter','Mean HP','Nominal spawn span (s)','Weak to melee','Weak to ballistic','Weak to magic','Spell damage'],
 groups.map(k=>{
  const ws=subset(waves,k),rs=subset(choose('competent'),k)
  return [k,avg(ws,r=>r.total),avg(ws,r=>r.span),...[0,1,2].map(i=>pct(sum(ws,r=>r.hp[i]),sum(ws,r=>r.total))),
   pct(sum(rs,r=>r.spellDamage),sum(rs,r=>r.damage))]
 }))
out.push('## Night Swarm by preference','')
table(['Preference','Days','Published perfect','No spells perfect','Favourite squad perfect','Favourite squad wins'],
 Object.entries(Object.groupBy(subset(choose('competent'),'swarm'),r=>r.pref)).map(([pref,rs])=>{
  const cohort=v=>subset(choose('competent',v),'swarm').filter(r=>r.pref===pref)
  return [pref,rs.length,count(rs,perfect),count(cohort('noSpells'),perfect),count(cohort('favourites'),perfect),count(cohort('favourites'),win)]
 }))
const [vh,...vl]=fs.readFileSync('tests/lab/volley-check.csv','utf8').trim().split(/\r?\n/)
const vr=vl.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[vh.split(',')[i],v])))
assert.equal(vr.length,choose('competent').filter(r=>['court','raiders','swarm'].includes(r.encounter)&&r.spells.includes('volley')).length)
for(const r of vr)assert.equal(base.get(key({...r,profile:'competent'})).life,+r.full)
out.push('## Withholding one spell','',
 'Only Competent squads already carrying Volley on the three ballistic-heavy encounters are included. Each keeps the same squad, with one spell left unused for the corresponding trial. Damage is the average actual damage over all five waves in the full baseline. Both, Volley only and Other only count perfect defences.','')
table(['Encounter','Pairs','Both','Volley only','Other only','Volley damage','Other spell damage','Archer damage'],
 Object.entries(Object.groupBy(vr,r=>r.encounter)).map(([k,rs])=>[k,rs.length,...['full','only','without'].map(field=>count(rs,r=>+r[field]===10)),
 ...['volleyDamage','otherDamage','archerDamage'].map(field=>avg(rs,r=>+r[field]))]))
out.push('Run `node tests/lab/sensitivity.cjs`, `node tests/lab/volley-check.cjs` and `node tests/lab/sensitivity-report.cjs` from the repository root. [All paired results](sensitivity-days.csv) and [single-spell comparisons](volley-check.csv).','')
fs.writeFileSync('tests/lab/sensitivity.md',out.join('\n'))
