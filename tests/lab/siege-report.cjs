const {days,inspect,validate}=require('./siege-audit.cjs')
const {read}=require('./biome-study.cjs')
const fs=require('node:fs')
const rows=read('siege-runs'),waves=days.flatMap(inspect)
validate(rows)
const sum=(rs,k)=>rs.reduce((n,r)=>n+Number(r[k]),0)
const mean=(rs,k)=>Math.round(sum(rs,k)/rs.length)
const pct=(n,d)=>(100*n/d).toFixed(1)+'%'
const slice=(t,f)=>rows.filter(r=>r.team===t&&r.forecast===f)
const out=[]
const p=s=>out.push(s,'')
function table(labels,body){
 out.push('| '+labels.join(' | ')+' |','| '+labels.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const row of body)out.push('| '+row.join(' | ')+' |')
 out.push('')
}
p('# Siege Breakers · reading the briefing')
p('The strongest explanation is that the simulator commits twice to the same counter. It selects an anti-Ogre squad, then keeps buying as though Ogres dominate each wave. The same squad performs well when purchases and training follow the preview.')
p('## What the player sees')
p('The [briefing](../../ui.js) shows the biome, map name and local story, The Siege Breakers title, Ogre artwork and one of ten [encounter lines](../../js/stories.js). The following lines appear on the sampled days.')
for(const line of new Set(waves.map(w=>w.line)))p('> '+line)
p('The lines leave the number of Ogres, their arrival times and their companions open. Squad selection happens before the first preview. Later previews show counts and types with enemy details on tap. The simulator gets the lead type directly. These runs cannot tell us how a person reads the text.')
p('## Actual wave composition')
p('Across all 12 original v4 Siege Breakers days in seeds 20815–20934, the [generator](../../js/generators/v4.js) limits Ogres to one per wave and excludes them from the opening. From wave three it places the Ogre about two thirds through the spawn order. Other named leads can form large parties. An Ogre costs four lives if it escapes.')
table(['Wave','Days with Ogre','War Chiefs','Total enemies','Ogre HP share','Ballistic-weak HP share'],[1,2,3,4,5].map(i=>{
 const rs=waves.filter(w=>w.wave===i)
 return [i,rs.filter(w=>w.ogres).length,sum(rs,'chief'),sum(rs,'n'),pct(sum(rs,'ogreHP'),sum(rs,'hp')),pct(sum(rs,'weak'),sum(rs,'hp'))]
}))
p('The HP columns pool scaled health within each wave, including elites. The average of the 12 per-day Ogre shares is 23%. HP alone does not capture life cost or how hard a single durable target is to kill.')
p('## Matched first attempts')
p('Each row uses the same 12 days with four execution seeds, totalling 48 attempts. The biome rule chooses Ranger with Meteor and Volley in Marshlands or Volley and Quake in Woodland. The encounter rule chooses Mage with Meteor and Quake. Columns for purchases show mean gold spent including upgrades. Escapes are enemy counts across the 48 attempts, ending at defeat.')
const labels={biome:'Biome alone',light:'20% lead',medium:'40% lead',siege:'60% lead',preview:'Wave preview'}
table(['Squad','Spending and training','Wins','Perfect','Ogres escaped','Escorts escaped','Archer','Garrison','Arcane'],
 ['biome','siege'].flatMap(t=>Object.entries(labels).map(([f,name])=>{
  const rs=slice(t,f)
  return [t==='biome'?'Ranger':'Mage',name,...['win','perfect','ogres','escorts'].map(k=>sum(rs,k)),...['archer','fort','spire'].map(k=>mean(rs,k))]
 })))
p('A lead percentage reserves that fraction of the forecast for Ogres and allocates the rest by biome, including its ordinary Ogre weight. The standard 60% rule therefore gives Ogres 62% in Woodland and about 65% in Marshlands. The 20% and 40% rows are diagnostic assumptions only. The preview uses current scaled health proportions for each type. All cases share Adaptive execution, purchasing events, movement, placement and casting. Combat feedback into spending and skills is disabled throughout, as in the original preview comparison.')
p('## Where lives went')
const leaks=slice('siege','siege').flatMap(r=>r.leaks.split('/').filter(Boolean).map(x=>x.slice(2).replace(/^elite_/,'')))
p('With the Mage and 60% lead forecast, '+leaks.filter(x=>x==='wisp').length+' Wisps and '+leaks.filter(x=>x==='bat').length+' Bats accounted for '+leaks.filter(x=>['wisp','bat'].includes(x)).length+' of '+leaks.length+' escapes. Wisps resist magic. Bats ignore melee. Both are weak to ballistic damage. All Ogre escapes with the preview-led Mage squad were War Chiefs.')
p('The original two defeats were on Long Road. Seed 20844 lost four lives in wave four and six in wave five to Bats and Wisps. Seed 20901 opened with two entirely Wisp waves and finished with 26 Wisps and one Ogre. The Ogre never leaked in either defeat. The earlier forced Choke experiment on 20844 used a different layout and policy.')
table(['Day','Layout','Ogre waves','Mage + 60% lives by wave','Mage + preview lives by wave'],days.map(day=>{
 const lives=f=>slice('siege',f).find(r=>+r.day===day&&+r.seed===0).lives
 const ws=waves.filter(w=>w.day===day)
 return [day,ws[0].family,ws.filter(w=>w.ogres).map(w=>w.wave).join(', '),lives('siege'),lives('preview')]
}))
p('## Recommendation')
p('Retain the encounter and current balance while testing whether players understand the distinction between a dangerous single enemy and a mass attack. A possible story hint is “Quick footsteps fill the silence between the heavy ones.” In future simulator work, test treating the lead as a reason to bring a counter and use the preview to decide how heavily to invest. There is no evidence for one universal replacement percentage.')
p('Run `node tests/lab/siege-audit.cjs` then `node tests/lab/siege-report.cjs`. The 480 trials reproduce 108 existing controls on lives, gold, casts, tower expenditure and squad. [Wave data](siege-waves.csv) · [Trial results](siege-runs.csv) · [Original intelligence audit](intelligence.md).')
fs.writeFileSync('tests/lab/siege-audit.md',out.join('\n'))
