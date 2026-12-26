const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {readFileSync,writeFileSync}=require('node:fs')
const {study,summarize,presets,validate}=require('./study.cjs')
async function main(){
 const [input,file]=process.argv.slice(2)
 const spec=validate(input?JSON.parse(readFileSync(input,'utf8')):{})
 if(input&&file&&require('node:path').resolve(input)===require('node:path').resolve(file))throw Error('Use a separate results path')
 const runs=[],size=Math.min(spec.count,6,require('node:os').availableParallelism())
 const blocks=[]
 await Promise.all(Array.from({length:size},(_,i)=>new Promise((resolve,reject)=>{
  const worker=new Worker(__filename,{workerData:{spec,i,size}})
  worker.on('message',({index,batch})=>{
   blocks[index]=batch
   console.log('Seed',spec.first+index,'completed',batch.length,'plans')
  })
  worker.on('error',reject)
  worker.on('exit',code=>code?reject(Error('Worker exited '+code)):resolve())
 })))
 for(const batch of blocks)runs.push(...batch)
 const summary=summarize(runs)
 console.table(summary.map(({pairs,positions,...row})=>row))
 if(file){
  const data={format:'daily-defence-lab-v1',generator:2,ruleset:2,spec,summary,runs}
  writeFileSync(file,JSON.stringify(data))
  console.log('Saved',file)
 }
}
if(!isMainThread){
 const {spec,i,size}=workerData
 const {compare}=study(spec)
 for(let index=i;index<spec.count;index+=size)
  parentPort.postMessage({index,batch:compare(spec.first+index)})
}else if(process.argv[2]==='--presets')console.log(JSON.stringify(presets,null,2))
else main().catch(e=>{console.error(e.message);process.exitCode=1})
