const {read}=require('./biome-study.cjs')
const {days,validate}=require('./flood-audit.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const rows=read('flood-waves')
validate(rows)
const groups=(rs,key)=>Object.entries(Object.groupBy(rs,r=>r[key]))
const sum=(rs,key)=>rs.reduce((s,r)=>s+Number(r[key]),0)
const count=(rs,f)=>rs.filter(f).length
const out=[]
const p=s=>out.push(s,'')
function table(labels,body){
 out.push('| '+labels.join(' | ')+' |','| '+labels.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const row of body)out.push('| '+row.join(' | ')+' |')
 out.push('')
}
const batDays=new Set(rows.filter(r=>+r.bats).map(r=>r.day))
const active=rows.filter(r=>batDays.has(r.day))
const select=m=>active.filter(r=>r.mode===m)
const script=select('wolf').filter(r=>r.seed==='0')
const cues=script.filter(r=>+r.bats)
const policies={wolf:'Wolf forecast',preview:'Standard preview',sight:'First sight',warning:'Preview warning',single:'No extra rear priority',later:'Wait until wave two',combined:'Standard preview + warning',rear:'Standard preview + wave five only'}
const perfect=rs=>count(rs,r=>r.wave==='5'&&+r.life===10)
assert.equal(days.length,14)
assert.equal(batDays.size,5)
assert.equal(rows.length,5*4*(5*Object.keys(policies).length+9*2))
for(const mode in policies)assert.equal(select(mode).length,100)
p('# Flood Pack · is there time to counter Bats?')
p('The original 120-day v4 sample has 14 Flood Pack days. Five include Bats, four on Choke and one on Causeway. Each of the 20 trials per comparison below uses one of those five days and one of four matched execution seeds. Each is a first attempt. No extra scouting, gold, map changes or altered spawn timings.')
p('**The preview provides time for a counter on these five days.** Waiting until the enemy is visible often leaves too little cash for an immediate response. The cost of the Archer matters because Wolves can still break through. A single extra Archer priority early on does not reliably cover the rear in wave five.')
p('## Numbers and warning')
p('The [game UI](../../ui.js) shows enemy types and counts after squad selection. The opening build is untimed. Subsequent breaks allow 15 seconds, even at double speed. Spawn times below are game seconds from wave launch, measured in the engine. Players cannot see those times in advance. Earliest arrival is the earliest possible Bat arrival at the keep without damage or holds.')
table(['Day','Map','Bats W1–5','First preview','Gold before purchases','First spawn (s)','Earliest arrival (s)'],groups(script,'day').map(([day,rs])=>{
 const r=rs.find(x=>+x.bats)
 return [day,r.family,rs.map(x=>x.bats).join(' / '),r.wave,r.prepGold,r.first,r.earliestArrival]
}))
table(['Wave','Days with Bats','Total Bats','Dire Bats','First spawn range (s)','Wolf forecast escapes','Standard preview escapes','Sight escapes','Warning escapes'],groups(cues,'wave').map(([w,g])=>{
 const ts=g.map(r=>+r.first)
 return [w,g.length,sum(g,'bats'),sum(g,'elites'),Math.min(...ts)+'–'+Math.max(...ts),...['wolf','preview','sight','warning'].map(m=>sum(select(m).filter(r=>r.wave===w),'batLoss'))]
}))
p('The counts include elites once per day. Escape figures sum all four executions. There were '+sum(cues,'bats')+' Bats across '+cues.length+' distinct waves, or '+sum(cues,'bats')*4+' opportunities for a Bat to escape per policy.')
p('## Outcomes on the five affected days')
table(['Purchasing rule','Bat escapes','Wolf escapes','Other escapes','Wins / 20','Perfect / 20'],Object.entries(policies).map(([m,label])=>{
 const rs=select(m)
 return [label,sum(rs,'batLoss'),sum(rs,'wolfLoss'),sum(rs,'otherLoss'),count(rs,r=>r.wave==='5'&&+r.life>0),perfect(rs)]
}))
p('## Where the gold goes')
p('A new Archer or a level-one Archer upgrade costs 50 gold. The following counts cover all Bat waves over four executions. Gold is measured at the cue, before a response. A response is optional if coverage already meets the rule. A later purchase may still arrive too late to shoot.')
table(['Trigger','Cues','At least 50 gold','Purchases prioritised','Bought before launch','Bought during combat','Unfulfilled'],['warning','sight','combined'].map(m=>{
 const g=select(m).filter(r=>+r.bats)
 return [policies[m],g.length,count(g,r=>+r.noticeGold>=50),count(g,r=>r.priority),count(g,r=>r.bought==='0'),count(g,r=>+r.bought>0),count(g,r=>r.priority&&r.bought==='')]
}))
p('The timing policies share the same opening resources. Once they make different purchases, the resulting kills and gold also diverge. The comparison measures the full cost of waiting. It does not isolate an effect of spawn time alone.')
p('## Perfect defences by day')
table(['Day','Wolf forecast','Standard preview','First sight','Preview warning','Combined'],[...batDays].map(day=>[day,...['wolf','preview','sight','warning','combined'].map(m=>perfect(select(m).filter(r=>r.day===day))+'/4')]))
p('**20846 is the best follow-up for human playtesting.** It opens with two Bats and has only one in wave five. The combined policy had no leaks until wave five but an Alpha Wolf escaped in all four trials. On 20881, which has the most Bats, the warning policy achieved four perfect defences. Quantity alone is a poor explanation for the difference.')
p('## What was tested')
p('All runs use Knight, Meteor and Quake with the existing Adaptive execution settings. Knight, Quake and Garrisons cannot damage Bats. The Wolf forecast keeps the original signature weights throughout. Standard preview uses the current wave’s health mix for spending and training. These controls reproduce the [signature audit](signature.md) lives and escaping enemies in all 112 original trials across 14 days.')
p('First sight and preview warning use the same Wolf forecast with one targeted purchase priority per Bat wave. They differ in when the priority activates. First sight reacts when a Bat appears on the road, subject to normal delays, missed opportunities and affordability. Preview warning can act before launch. Neither knows the spawn order. Use the longest available Archer coverage for a first Archer, then upgrade one to level two on a subsequent warning. In waves four and five, favour covering the rear half if possible, adding a second Archer when needed. The reserved hero site stays free. Ordinary purchasing otherwise continues.')
p('The smaller response removes the extra rear priority. The delayed response ignores wave-one warnings. Combined adds the warning to ordinary preview planning. The final variant adds it only during wave five. These are optional lab interventions. They leave default player behaviour and the game unchanged.')
p('Run `node tests/lab/flood-audit.cjs` and `node tests/lab/flood-report.cjs` from the project root. [Per-wave timings, resources and escapes](flood-waves.csv).')
fs.writeFileSync('tests/lab/flood-audit.md',out.join('\n'))
