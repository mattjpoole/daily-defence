const {read}=require('./biome-study.cjs')
const {cohort}=require('./choke-practice.cjs')
const {profiles}=require('./player.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const rows=read('choke-practice')
const days=cohort()
const labels={mixed:'Mixed',flood:'Flood Pack',legion:'Drowned Legion',siege:'Siege Breakers'}
const players=['adaptive','expert']
const by=(rs,k)=>Object.entries(Object.groupBy(rs,r=>r[k]))
const count=(rs,f)=>rs.filter(f).length
const sum=(rs,f)=>rs.reduce((n,r)=>n+f(r),0)
const rate=(rs,f)=>count(rs,f)+' ('+(100*count(rs,f)/rs.length).toFixed(1)+'%)'
const perfect=k=>r=>+r[k]===10
const win=k=>r=>+r[k]>0
const group=(p,rs=rows)=>rs.filter(r=>r.profile===p)
const covered=(rs,k)=>count(by(rs,'day'),([,g])=>g.some(perfect(k)))
assert.equal(rows.length,228)
for(const rs of days)for(const ref of rs)for(const profile of players){
 const r=rows.find(x=>x.day===ref.day&&x.pref===ref.pref&&x.profile===profile)
 assert.equal(r.competent,ref.life)
 for(const [field,best,at] of [['lives','best','perfectAt'],['control','controlBest','controlAt']]){
  const ls=r[field].split('/').map(Number)
  assert.equal(ls[0],+r.first)
  assert.equal(Math.max(...ls),+r[best])
  assert.equal(ls.indexOf(10)+1,+r[at])
  assert.equal(ls.length,+r[at]||profiles[profile][0])
 }
}
const out=[]
const para=s=>out.push(s,'')
function table(head,body){
 out.push('| '+head.join(' | ')+' |','| '+head.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const r of body)out.push('| '+r.join(' | ')+' |')
 out.push('')
}
para('# Choke · practice on the 19 difficult days')
para('These are the 19 of 120 [geometry audit](geometry.md) days where none of the six Competent preferences achieved perfection on Choke. All 114 original Competent results reproduced on lives, gold, casts and moves. Each day retains the original enemy script on the same Choke map. Results describe this selected subset only.')
para('## First and best attempts')
para('Each profile has 114 independent histories, six per day. A day counts as covered if any starting preference kept all ten lives. No player borrows another preference’s results. Each retry starts fresh, retaining only observations from earlier attempts on that day. Stop at perfection or five attempts for Adaptive and ten for Expert.')
table(['Profile','First wins','Best wins','First perfect','Best perfect','Days first / best','Battles'],players.map(p=>{
 const rs=group(p)
 return [p,rate(rs,win('first')),rate(rs,win('best')),rate(rs,perfect('first')),rate(rs,perfect('best')),covered(rs,'first')+' / '+covered(rs,'best'),sum(rs,r=>+r.attempts)]
}))
para('## Practice versus repeated execution')
para('The control uses the same attempt seeds, reaction and targeting rules, and attempt limits, with no memory. The first attempt is shared. Decisions can change how later random draws are consumed. Comparing the two conditions estimates the benefit of the current learning rules. It cannot establish the value of human practice.')
table(['Profile','Perfect with memory','Perfect without memory','Only with','Only without','Neither','Perfect by attempt 5 with memory'],players.map(p=>{
 const rs=group(p)
 return [p,rate(rs,perfect('best')),rate(rs,perfect('controlBest')),count(rs,r=>+r.best===10&&+r.controlBest<10),count(rs,r=>+r.best<10&&+r.controlBest===10),count(rs,r=>+r.best<10&&+r.controlBest<10),rate(rs,r=>+r.perfectAt>0&&+r.perfectAt<=5)]
}))
para('## Days and remaining challenges')
para('First and best show how many of six starting preferences achieved a perfect defence. Lives shows the most lives kept by any one attempt. The last column counts perfect histories across both profiles in the memory-free control.')
table(['Day','Encounter','Adaptive first','Best','Lives','Expert first','Best','Lives','Control / 12'],by(rows,'day').map(([day,rs])=>[day,labels[rs[0].encounter],...players.flatMap(p=>{
 const g=group(p,rs)
 return [count(g,perfect('first')),count(g,perfect('best')),Math.max(...g.map(r=>+r.best))]
}),count(rs,perfect('controlBest'))]))
para('## First perfect defence by attempt')
table(['Profile',...Array.from({length:10},(_,i)=>i+1),'Never'],players.map(p=>[p,...Array.from({length:10},(_,i)=>i>=profiles[p][0]?'–':count(group(p),r=>+r.perfectAt===i+1)),count(group(p),r=>!+r.perfectAt)]))
para('## Perfect defences by encounter')
table(['Encounter','Days','Adaptive first','Adaptive best','Expert first','Expert best'],by(rows,'encounter').map(([k,rs])=>[labels[k],rs.length/12,...players.flatMap(p=>['first','best'].map(f=>rate(group(p,rs),perfect(f))))]))
para('Run `node tests/lab/choke-practice.cjs` and `node tests/lab/choke-report.cjs`. [Per-attempt lives and heroes](choke-practice.csv). Zero in perfectAt or controlAt means the attempt budget ran out without perfection.')
fs.writeFileSync('tests/lab/choke-practice.md',out.join('\n'))
