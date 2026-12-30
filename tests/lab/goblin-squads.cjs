// Fresh execution seeds, fixed hero and spell choices with ordinary Competent play.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {Simulation:S}=require('../engine.cjs')
const {days}=require('./goblin-practice.cjs')
const plans=[
 ['magic','mage','volley','slam'],
 ['magic','mage','volley','meteor'],
 ['ballistic','mage','volley','meteor'],
 ['magic','knight','volley','meteor'],
 ['magic','mage','meteor','slam']
]
if(!isMainThread){
 const {attempt,layout}=require('./goblin-trial.cjs').setup({hp:58,speed:24})
 const {day}=workerData,fresh=()=>S.createGame(day,4,4),map=layout(fresh()),rows=[]
 for(const [pref,...squad] of plans)for(let seed=100;seed<116;seed++){
  const a=attempt(fresh(),map,'competent',pref,0,[],{randomSeed:seed*65537,intelligence:{squad}})
  const builds=a.actions.filter(x=>x[2]==='build')
  rows.push({day,pref,hero:a.hero,spells:a.picks.join('/'),seed,life:a.life,
   order:builds.map(x=>x[3][0].toUpperCase()+x[4]).join('/'),skills:a.actions.filter(x=>x[2]==='skill').map(x=>x[3]).join('/'),
   leaks:a.waves.flatMap(w=>w.leaks.map(id=>(w.index+1)+'-'+id)).join('/')})
 }
 parentPort.postMessage(rows)
}else{
 Promise.all(days.map(day=>new Promise((resolve,reject)=>{
  const worker=new Worker(__filename,{workerData:{day}})
  worker.once('message',resolve).once('error',reject).once('exit',code=>code?reject(Error('exit '+code)):resolve())
 }))).then(groups=>require('./practice.cjs').save('tests/lab/goblin-squads.csv',groups.flat()))
}
