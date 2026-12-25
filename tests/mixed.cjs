// Paired comparisons on identical days. Only the simulated player's decisions change.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {availableParallelism}=require('node:os')
const {play}=require('./balance.cjs')
const {GameConfig}=require('./engine.cjs')

const factors=['Mage','Garrison','Quake','Meteor','Power','Tower upgrades','Cluster aim']
const full=(1<<factors.length)-1
function options(mask){
 const [mage,fort,quake,meteor,power,upgrades,cluster]=factors.map((_,i)=>!!(mask&(1<<i)))
 return {
  hero:mage?'mage':'knight',fort,train:power,upgrades,cast:cluster?'cluster':'fixed',
  // Keep both slots and the original skill budget, even when a spell is withheld.
  skip:[...(quake?[]:['slam']),...(meteor?[]:['meteor'])]
 }
}
const extras={
 Ranger:{hero:'ranger'},'Volley for Quake':{spells:['volley','meteor']},
 'Volley for Meteor':{spells:['slam','volley']},'Six-enemy trigger and fixed aim':{cast:'group'},
 'Hero Power only':{train:'hero'},'Quake Power only':{train:'spell'},Haste:{train:'haste'},
 'No casting or training':{skip:['slam','meteor'],train:false}
}
function simulate(day){
 const run=opts=>{
  const metrics={}
  const g=play(day,'mixed',opts,metrics)
  return {life:g.life,perfect:g.life===GameConfig.forGame(g).rules.lives,peak:metrics.peak}
 }
 const grid=Array.from({length:full+1},(_,mask)=>run(options(mask)))
 const other=Object.fromEntries(Object.entries(extras).map(([label,opts])=>[label,run(opts)]))
 return {day,grid,other}
}

if(!isMainThread&&require.main===module){
 for(const day of workerData)parentPort.postMessage(simulate(day))
}

async function experiment(first,days){
 const rows=[]
 const size=Math.min(6,availableParallelism(),days)
 await Promise.all(Array.from({length:size},(_,i)=>new Promise((resolve,reject)=>{
  const batch=[]
  for(let j=i;j<days;j+=size)batch.push(first+j)
  const worker=new Worker(__filename,{workerData:batch})
  worker.on('message',row=>rows.push(row))
  worker.on('error',reject)
  worker.on('exit',code=>code?reject(Error('Simulator exited '+code)):resolve())
 })))
 if(rows.length!==days)throw Error('Incomplete simulation')
 return rows.sort((a,b)=>a.day-b.day)
}

if(isMainThread&&require.main===module){
 const [start='2026-12-25',count='30',file]=process.argv.slice(2)
 const first=Date.parse(start+'T00:00:00Z')/86400000,days=Number(count)
 if(!Number.isInteger(first)||!Number.isInteger(days)||days<1||days>366)throw Error('Expected YYYY-MM-DD and 1–366 days')
 experiment(first,days).then(rows=>{
  if(file)require('node:fs').writeFileSync(file,JSON.stringify({factors,rows}))
  report(rows)
 })
}

function report(rows){
 const summary={}
 function add(label,select){
  const results=rows.map(select)
  const mean=key=>(results.reduce((n,r)=>n+r[key],0)/results.length).toFixed(2)
  summary[label]={wins:results.filter(r=>r.life>0).length,perfect:results.filter(r=>r.perfect).length,
   lives:mean('life'),furthestPercent:mean('peak')}
 }
 add('Mixed',r=>r.grid[full])
 factors.forEach((label,i)=>add('Without '+label,r=>r.grid[full^(1<<i)]))
 for(const label of Object.keys(extras))add(label,r=>r.other[label])
 // Compare combinations already in the grid with Mage and Garrison held fixed.
 function without(label,...choices){
  const mask=choices.reduce((m,name)=>m&~(1<<factors.indexOf(name)),full)
  add(label,r=>r.grid[mask])
 }
 without('No casting','Quake','Meteor')
 without('No casting or tower upgrades','Quake','Meteor','Tower upgrades')
 without('No skills or tower upgrades','Power','Tower upgrades')
 without('No casting, skills or upgrades','Quake','Meteor','Power','Tower upgrades')
 console.table(summary)
 const effects={}
 factors.forEach((label,i)=>{
  const bit=1<<i
  let wins=0,perfect=0,lives=0,pairs=0
  for(const {grid} of rows)for(let mask=0;mask<=full;mask++){
   if(mask&bit)continue
   const a=grid[mask].life,b=grid[mask|bit].life
   pairs++
   wins+=(b>0)-(a>0)
   perfect+=grid[mask|bit].perfect-grid[mask].perfect
   lives+=b-a
  }
  effects[label]={pairs,winPoints:(100*wins/pairs).toFixed(1),perfectPoints:(100*perfect/pairs).toFixed(1),lives:(lives/pairs).toFixed(2)}
 })
 console.table(effects)
}
module.exports={options,factors,report}
