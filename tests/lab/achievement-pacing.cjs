// Replay achievement policies on identical battle logs without rerunning combat.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {Achievements}=require('../engine.cjs')
const keys={}
function group(ids,...levels){for(const id of ids.split(' '))keys[id]=levels}
group('knight ranger mage',3,10,50)
group('knightW rangerW mageW',1,5,25)
group('knightP rangerP mageP',1,5,10)
group('meteor volley slam archer fort spire',10,25,100,500)
group('archer3 fort3 spire3',3,10,50,100)
group('goblin wolf',50,100,500,2500)
group('guard wisp',25,50,250,1000)
group('ogre',5,10,50,100)
group('woodland marshlands flood legion raiders court swarm siege',1)
group('played wins',1,7,30,100,365)
group('perfect',1,5,25,100,365)
group('streak flawless',3,7,14,30,100)
group('practice',1,10,50,100)
group('knightPractice rangerPractice magePractice',1)
group('comeback improve',1,5,25)
const tactics='single combined noMagic crowd skills speedRun'
group(tactics,1)
const ids=Object.keys(keys)
ids.splice(ids.indexOf('practice'),0,'kills','gold','waves','towers')
// Keep the historical study tied to its original roster as the catalogue grows.
const names=ids.map(id=>Achievements.definitions[id][1])
function score(profile,levels,history){
 const totals={},earned=new Set(),daily=[]
 let streak=0,flawless=0
 for(const {runs,biome,encounter} of history){
  const [r,...replays]=runs[profile],events=[]
  function add(k,n=1){
   if(!n)return
   assert(levels[k],k)
   totals[k]=(totals[k]||0)+n
   levels[k].forEach((v,i)=>{
    if(totals[k]>=v&&!earned.has(k+i)){
     earned.add(k+i)
     events.push(names[ids.indexOf(k)]+(levels[k].length>1?' '+(i+1):''))
    }
   })
  }
  streak=r?.life>0?streak+1:0
  flawless=r?.life===10?flawless+1:0
  if(r){
   add('played');add(biome)
   if(encounter!=='mixed')add(encounter)
   add(r.hero)
   if(r.life){add('wins');add(r.hero+'W')}
   if(r.life===10){add('perfect');add(r.hero+'P')}
   for(const [k,n] of Object.entries({streak,flawless}))add(k,Math.max(0,n-(totals[k]||0)))
   for(const [k,n] of Object.entries(r.counts))add(k,n)
   if(levels.kills)for(const [k,n] of Object.entries(r.career))add(k,n)
   add('practice',replays.length)
   for(const p of replays)add(p.hero+'Practice')
   if(!r.life&&replays.some(p=>p.life))add('comeback')
   if(r.life<10&&replays.some(p=>p.life===10))add('improve')
   for(const p of replays)for(const k of tactics.split(' '))if(p.counts[k])add(k)
  }
  daily.push({events,played:!!r,total:earned.size})
 }
 return {daily,totals,missing:ids.filter(k=>!(earned.has(k+'0')))}
}
function gap(days){
 let max=0,start=0,n=0
 days.forEach(({events},i)=>{n=events.length?0:n+1;if(n>max){max=n;start=i-n+2}})
 return [max,start,start+max-1]
}
const old=structuredClone(keys)
for(const id of ids.slice(0,23))old[id][0]=1
// Trial extending the later ranks, with separate scales for common and rare actions.
const paced=structuredClone(keys)
function trial(list,...values){for(const id of list.split(' '))paced[id]=values}
trial('knight ranger mage',3,12,35,75,120)
trial('knightW rangerW mageW',1,8,20,45,80)
trial('knightP rangerP mageP',1,4,12,24,40)
trial('meteor volley slam',25,100,350,900,1800)
trial('archer fort spire',8,30,95,220,400)
trial('archer3 fort3 spire3',5,20,65,160,300)
trial('goblin',75,300,1200,3250,6500)
trial('wolf',90,450,1700,4800,8500)
trial('guard',65,250,950,3000,5800)
trial('wisp',55,200,800,2300,4600)
trial('ogre',5,20,85,220,450)
trial('played',1,7,45,150,365)
trial('wins',1,10,55,125,225)
trial('perfect',1,6,18,50,100)
trial('practice',1,12,40,125,250)
trial('comeback',1,4,12,25,50)
trial('improve',1,5,15,35,65)
const participation={...paced,
 played:[1,7,14,30,50,75,100,150,200,250,300,365],
 practice:[1,10,20,45,75,110,150,225,300,375,450,550]}
// Keep participation, Bronze and Silver unchanged. Stretch later ranks for
// frequently repeated actions. Compare both changes independently.
const later={...participation,
 goblin:[75,300,2100,3500,5000],wolf:[90,450,2500,7500,10000],
 guard:[65,250,1500,4500,7750],wisp:[55,200,1000,3200,5000],
 ogre:[5,20,85,220,450]}
for(const id of ['meteor','volley','slam'])later[id]=[25,100,350,1250,2500]
for(const id of ['archer','fort','spire']){
 later[id]=[8,30,95,275,400]
 later[id+'3']=[5,20,85,185,325]
}
const career={
 kills:[1000,5000,10000,20000,30000],gold:[10000,30000,100000,150000,232500],
 waves:[100,500,700,1100,1300],towers:[50,250,525,780,1050]}
const policies={original:old,raised:keys,paced,participation,later,
 cumulative:{...participation,...career},combined:{...later,...career}}
module.exports={score,gap,policies,ids}
if(require.main===module){
const rows=JSON.parse(fs.readFileSync(process.argv[2]||'achievement-runs.json'))
assert.equal(rows.length,365)
rows.forEach((r,i)=>assert.equal(r.day,20814+i))
const profiles=Object.keys(rows[0].runs)
const lines=['policy,profile,day,date,daily_lives,practice_runs,unlocks,cumulative,awards']
for(const [policy,levels] of Object.entries(policies)){
 console.log(policy,Object.values(levels).flat().length)
 for(const profile of profiles){
  const {daily:d,totals:t,missing}=score(profile,levels,rows)
  const days=d.filter(r=>r.events.length).length
  const months=Array(12).fill(0)
  d.forEach(({events,total},i)=>{
   const date=new Date(rows[i].day*86400000).toISOString().slice(0,10)
   const runs=rows[i].runs[profile]
   months[Math.floor(i*12/365)]+=events.length
   lines.push([policy,profile,i+1,date,runs[0]?.life??'',Math.max(0,runs.length-1),events.length,total,events.join(' | ')].join(','))
  })
  console.log(profile,[t.played,t.wins,t.perfect,t.practice||0].join('/'),
   [1,7,30,90,180,365].map(i=>d[i-1].total).join('/'),days,gap(d).join('/'),gap(d.filter(r=>r.played))[0],
   months.join(' '),missing.join(','), 'peak',Math.max(...d.map(r=>r.events.length)))
  const fresh=rows.filter(r=>r.runs[profile].length).map(r=>{
   const first={...r,runs:{[profile]:r.runs[profile].slice(0,1)}}
   return score(profile,levels,[first]).daily[0].total
  }).sort((a,b)=>a-b)
  console.log('fresh median',fresh[Math.floor(fresh.length/2)],'3-5',fresh.filter(n=>n>=3&&n<=5).length,
   'reward days per quarter', [0,91,182,273].map((v,i)=>d.slice(v,i===3?365:v+91).filter(x=>x.events.length).length).join('/'),
   'last half',d.slice(180).filter(x=>x.events.length).length)
 }
}
fs.writeFileSync(process.argv[3]||'achievement-days.csv',lines.join('\n')+'\n')
}
