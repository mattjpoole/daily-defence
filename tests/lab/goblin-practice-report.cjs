const {read}=require('./biome-study.cjs')
const {days}=require('./goblin-practice.cjs')
const {Simulation:S}=require('../engine.cjs')
const {profiles}=require('./player.cjs')
const assert=require('node:assert/strict')
const rs=read('goblin-practice-attempts'),sq=read('goblin-squads'),third=read('goblin-third-tower')
const out=[],p=s=>out.push(s,'')
function table(head,body){
 out.push('| '+head.join(' | ')+' |','| '+head.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const r of body)out.push('| '+r.join(' | ')+' |')
 out.push('')
}
const wins=g=>g.filter(r=>+r.life>0).length,perfect=g=>g.filter(r=>+r.life===10).length
const group=(g,f)=>Object.values(Object.groupBy(g,f))
function result(g){
 const runs=group(g,r=>[r.pref,r.block].join('/'))
 const best=runs.map(a=>{
  assert.ok(a.length===profiles[a[0].profile][0]||+a.at(-1).life===10)
  return {life:Math.max(...a.map(x=>+x.life))}
 })
 const f=g.filter(r=>r.attempt==1)
 return [f.length,wins(f),perfect(f),wins(best),perfect(best)]
}
p('# Three difficult days with 58 HP and speed 24')
p('All three maps have repeatable perfect defences. The main risk is Wildrose Clearing. Balanced and Reedwatch picked the same opening there, so treat their defeats as a repeated weakness in one plan. The original three preferences won all 24 first attempts on each day.')
p('Four profiles, six preferences, eight execution blocks per preference. The simulation stops on perfection, otherwise Casual has one attempt, Competent three, Adaptive five and Expert ten. Blocks start ten seed steps apart. Practice combines strategy changes with another chance to execute. All 72 comparisons against the previous grid matched lives and escaped enemies. The 16 extra squad trials per plan use fresh seeds with Competent execution. These are repeated simulations on three maps.')
for(const day of days){
 const g=S.createGame(day,4,4),a=rs.filter(r=>r.day==day),b=a.filter(r=>r.hp==58&&r.profile==='competent')
 p('## '+day+' · '+g.name+' · '+(g.encounterName||'Mixed'))
 table(['Profile','HP / speed','Runs','First win','First perfect','Best win','Best perfect'],group(a,r=>r.profile+'-'+r.hp).map(x=>[x[0].profile,x[0].hp+' / '+x[0].speed,...result(x)]))
 p('### Competent preferences at 58 / 24')
 table(['Preference','Runs','First win','First perfect','Best win','Best perfect'],group(b,r=>r.pref).map(x=>[x[0].pref,...result(x)]))
 p('### Squad trials with fresh execution seeds')
 table(['Hero','Spells','Tower preference','Wins /16','Perfect /16'],group(sq.filter(r=>r.day==day),r=>[r.hero,r.pref,r.spells].join('-')).map(x=>{
  assert.equal(x.length,16)
  return [x[0].hero,x[0].spells.replace('slam','quake'),x[0].pref,wins(x),perfect(x)]
 }))
 if(day===20899){
  p('### Changing the third tower')
  p('Mage, Volley and Quake. Start Archer then Arcane. Only the third purchase priority changes. A second Arcane tower rescued ordinary victories but rarely produced perfection. The Knight with Volley and Meteor on the Arcane-first plan was more reliable for perfection.')
  table(['Third purchase','Wins /16','Perfect /16'],group(third,r=>r.tower).map(x=>[{F:'Garrison',S:'Arcane',A:'Archer'}[x[0].tower],wins(x),perfect(x)]))
 }
}
p('## Reproduction')
p('Run the following scripts from the repository root. The trial uses private combat settings and the original v4 maps, waves and rewards.')
p(['```sh','node tests/lab/goblin-practice.cjs','node tests/lab/goblin-squads.cjs','node tests/lab/goblin-third-tower.cjs','node tests/lab/goblin-practice-report.cjs','```'].join('\n'))
p('[Practice histories](goblin-practice-attempts.csv) · [Squad trials](goblin-squads.csv) · [Third tower trials](goblin-third-tower.csv) · [Original comparison](goblin-grid.md)')
require('node:fs').writeFileSync('tests/lab/goblin-practice.md',out.join('\n'))
