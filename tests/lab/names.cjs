// node tests/lab/names.cjs [output.csv] [first UTC day] [number of days]
const fs=require('node:fs')
const assert=require('node:assert/strict')
const {GameMap,BattlefieldStories}=require('../engine.cjs')
const [file,first='20814',days='365']=process.argv.slice(2)
assert(Number.isSafeInteger(+first)&&Number.isSafeInteger(+days)&&+days>0)
const rows=Array.from({length:+days},(_,i)=>{
 const day=+first+i
 const g=GameMap.daily(day,3)
 // Before dynamic titles, v3 inherited v2's map name on every day.
 const original=GameMap.daily(day,2).name
 const {story,line}=BattlefieldStories.describe({...g,day})
 return {date:new Date(day*86400000).toISOString().slice(0,10),day,biome:g.biome,family:g.family,
  encounter:g.encounterName||'Mixed waves',original,name:g.name,style:g.nameStyle,theme:g.theme||'',story,line}
})
function summary(group,key='name'){
 const counts=new Map()
 for(const row of group)counts.set(row[key],(counts.get(row[key])||0)+1)
 const frequencies=[...counts.values()]
 return {days:group.length,distinct:counts.size,once:frequencies.filter(n=>n===1).length,
  mostUses:Math.max(...frequencies)}
}
console.table({original:summary(rows,'original'),current:summary(rows),
 ...Object.fromEntries(['geographical','atmospheric','encounter'].map(k=>[k,summary(rows.filter(r=>r.style===k))]))})
for(const key of ['original','name']){
 const last=new Map(),counts=new Map(),adjacent=[]
 let week=0
 for(const r of rows){
  const title=r[key],gap=r.day-last.get(title)
  if(gap===1)adjacent.push([r.date,title])
  if(gap<=7)week++
  last.set(title,r.day)
  counts.set(title,(counts.get(title)||0)+1)
 }
 console.log(key,{adjacent,week,most:[...counts].sort((a,b)=>b[1]-a[1]).slice(0,5)})
}
if(file){
 const csv=[Object.keys(rows[0]),...rows.map(Object.values)]
 fs.writeFileSync(file,'\uFEFF'+csv.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
}
