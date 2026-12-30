// Compare frozen schedules on non-overlapping 365-day cohorts.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {score,gap,policies,ids}=require('./achievement-pacing.cjs')
const rows=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
const prefix=process.argv[3]||'validation'
const profiles=['Loyalist','Explorer','Strategist','Casual','Perfectionist']
const date=day=>new Date(day*86400000).toISOString().slice(0,10)
assert(rows.length>0&&rows.length%365===0)
rows.forEach((r,i)=>{
 assert.equal(r.day,rows[0].day+i)
 assert.deepEqual(Object.keys(r.runs),profiles)
 for(const runs of Object.values(r.runs))for(const run of runs){
  assert(run.career&&run.career.waves>=0&&run.career.waves<=5)
  assert.equal(run.life>0,run.career.waves===5)
 }
})
const {Achievements}=require('../engine.cjs')
const original=new Set(ids.map(id=>Achievements.definitions[id][1]))
const catalogue=fs.readFileSync('ACHIEVEMENTS.md','utf8').split(/\r?\n/).filter(s=>s.startsWith('- ')&&original.has(s.split('**')[1]))
assert.equal(catalogue.length,ids.length)
catalogue.forEach((s,i)=>{
 const levels=s.split(' · ')[1]?.replaceAll(',','').split(' / ').map(Number)??[1]
 assert.deepEqual(levels,policies.combined[ids[i]],s)
})
const results=[],calendar={},dailyCSV=['year,profile,day,date,daily_lives,practice_runs,unlocks,cumulative,awards']
const rewards=d=>d.filter(x=>x.events.length).length
function spellsWithoutRewards(d){
 const spans=[]
 let length=0
 for(const row of d){
  if(row.events.length){if(length)spans.push(length);length=0}
  else length++
 }
 if(length)spans.push(length)
 return spans
}
for(let offset=0;offset<rows.length;offset+=365){
 const history=rows.slice(offset,offset+365),year=1+offset/365
 for(const profile of profiles){
  const {daily,totals:t}=score(profile,policies.combined,history)
  const active=daily.filter(x=>x.played)
  assert.equal(active.length,profile==='Casual'?157:365)
  const baseline=score(profile,policies.participation,history).daily
  const old=baseline.filter(x=>x.played)
  const [calendarGap,from,to]=gap(daily)
  const [playedGap,start,end]=gap(active)
  const spans=spellsWithoutRewards(active)
  assert.equal(playedGap,Math.max(...spans))
  const fresh=[],series=calendar[year+'-'+profile]=[]
  daily.forEach(({events,total},i)=>{
   const r=history[i],runs=r.runs[profile]
   series.push([date(r.day),runs[0]?.life??null,Math.max(0,runs.length-1),events.length,total,events.join(' · ')])
   if(runs.length)fresh.push(score(profile,policies.combined,[{...r,runs:{[profile]:[runs[0]]}}]).daily[0].total)
   dailyCSV.push([year,profile,i+1,date(r.day),runs[0]?.life??'',Math.max(0,runs.length-1),events.length,total,'"'+events.join(' | ').replaceAll('"','""')+'"'].join(','))
  })
  fresh.sort((a,b)=>a-b)
  results.push({year,profile,first:date(history[0].day),last:date(history[364].day),
   plays:t.played,replays:t.practice||0,wins:t.wins,perfect:t.perfect||0,
   unlocks:daily.at(-1).total,rewardDays:rewards(daily),
   q1:rewards(daily.slice(0,91)),q2:rewards(daily.slice(91,182)),
   q3:rewards(daily.slice(182,273)),q4:rewards(daily.slice(273)),
   playedGap,start,end,calendarGap,from,to,longGaps:spans.filter(n=>n>14).length,
   excess:spans.reduce((n,s)=>n+Math.max(0,s-14),0),oldGap:gap(old)[0],oldRewards:rewards(old),
   freshMedian:fresh[Math.floor(fresh.length/2)],freshTarget:fresh.filter(n=>n>=3&&n<=5).length,
   goldRank5:daily.findIndex(x=>x.events.includes('Keep the Change 5'))+1})
 }
}
const table=[Object.keys(results[0]),...results.map(Object.values)]
fs.writeFileSync(prefix+'-summary.csv',table.map(row=>row.join(',')).join('\n')+'\n')
fs.writeFileSync(prefix+'-daily.csv',dailyCSV.join('\n')+'\n')
const encode=data=>JSON.stringify(data).replaceAll('<','\\u003c')
const html=fs.readFileSync(__dirname+'/achievement-validation.html','utf8')
 .replace('/*RESULTS*/[]',()=>encode(results)).replace('/*DAYS*/{}',()=>encode(calendar))
fs.writeFileSync(prefix+'.html',html)
console.log(table.map(row=>row.join(' ')).join('\n'))
