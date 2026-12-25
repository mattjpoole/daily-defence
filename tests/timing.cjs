// Keep decisions at wave boundaries so only the combat update interval varies.
const {play}=require('./balance.cjs')
const first=Date.UTC(2026,11,25)/86400000
const rates=[30,60,120]
function compare(rulesetVersion){
 const rows=Array.from({length:30},(_,i)=>rates.map(hz=>
  play(first+i,'towers',{},null,{generatorVersion:1,rulesetVersion,hz}).life))
 const changed=rows.filter(row=>new Set(row).size>1).length
 const flipped=rows.filter(row=>row.includes(0)&&row.some(Boolean)).length
 const wins=rates.map((_,i)=>rows.filter(row=>row[i]>0).length)
 console.log({rulesetVersion,rates,wins,changed,flipped})
 return rows
}
const original=compare(1),candidate=compare(2)
const differences=candidate.filter((row,i)=>row.some(life=>life!==original[i][1]))
console.log('Days differing from v1 at 60 Hz:',differences.length)
