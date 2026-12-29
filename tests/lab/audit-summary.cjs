const {readFileSync}=require('node:fs')
const assert=require('node:assert/strict')
const {runs}=JSON.parse(readFileSync(process.argv[2],'utf8'))
const sum=(rows,f)=>rows.reduce((n,row)=>n+f(row),0)
const pct=(n,d)=>d?(100*n/d).toFixed(1):'—'
const day=runs.filter(r=>r.v===3&&r.day===20816)
const normal=runs.filter(r=>!r.build.startsWith('swap'))
const pairs=(data,a,b)=>{
 const x=data.filter(r=>r.build===a)
 const y=data.filter(r=>r.build===b)
 const index=new Map(y.map(r=>[[r.day,r.hero,r.rotation].join(),r]))
 const points=[0,0,0]
 for(const r of x){
  const s=index.get([r.day,r.hero,r.rotation].join())
  assert.deepEqual(r.sites,s.sites)
  if(a==='swapA'){
   const same=p=>p.purchases.map(t=>[t.site,t.wave])
   assert.deepEqual(same(r).slice(0,s.purchases.length),same(s).slice(0,r.purchases.length))
  }
  points[1+Math.sign(s.life-r.life)]++
 }
 return points.join('/')
}
function outcomes(list){
 for(const [group,rows] of Object.entries(Object.groupBy(list,r=>r.build+' '+r.hero))){
  console.log(group,rows.length,rows.filter(r=>r.life>0).length,rows.filter(r=>r.life===10).length,(sum(rows,r=>r.life)/rows.length).toFixed(2))
 }
}
function efficiency(list){
 for(const id of ['archer','spire','fort','mage','ranger','meteor','slam']){
  const ts=list.map(r=>r.totals[id]).filter(Boolean)
  if(!ts.length)continue
  const n=k=>sum(ts,t=>t[k])
  const d=n('damage')
  console.log(id,'effective per run',(d/ts.length).toFixed(1),'per gold',n('spent')?(d/n('spent')).toFixed(2):'—','overkill',pct(n('waste'),n('waste')+d),'active',pct(n('active'),n('deployed')),'shots',n('shots'),'hits',n('hits'),'hold',(n('held')/ts.length).toFixed(1))
 }
}
for(const v of [3,4]){
 const list=normal.filter(r=>r.v===v)
 console.log('v'+v,'runs, wins, perfect, mean lives')
 outcomes(list)
 for(const [k,rows] of Object.entries({all:list,...Object.groupBy(list,r=>r.encounter)})){
  console.log(k,'archer/tie/arcane',pairs(rows,'archer','arcane'))
 }
 console.log('mixed only')
 efficiency(list.filter(r=>r.build==='mixed'))
 console.log('all')
 efficiency(list)
}
console.log('Silverleaf')
outcomes(day)
for(const r of day.filter(r=>r.rotation===0))console.log(r.hero,r.build,r.lives.join('/'),r.times.at(-1).toFixed(2),r.breaches)
for(const [k,rows] of Object.entries({Silverleaf:day,raiders:runs.filter(r=>r.v===3&&!r.rotation)})){
 console.log(k,'single swap archer/tie/arcane',pairs(rows,'swapA','swapS'))
 for(const build of ['swapA','swapS']){
  const matches=rows.filter(r=>r.build===build)
  console.log(build,'first tower average damage w1-2 / w3-5 / total Goblin damage',
   ...[[0,2,'damage'],[2,5,'damage'],[0,5,'goblin']].map(([a,b,key])=>
    (sum(matches,r=>sum(r.firstTower.slice(a,b),w=>w?.[key]??0))/matches.length).toFixed(1)))
 }
}
