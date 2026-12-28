// Classic script tags also work when index.html is opened directly from disk.
function loadGameScript(path){
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src=path
  script.onload=resolve
  script.onerror=()=>reject(new Error('Could not load '+path))
  document.head.append(script)
 })
}
const Releases=createReleases({load:loadGameScript})

// Recheck only when entering another UTC day. Offline tabs use their local schedule.
async function releaseChanged(){
 if(!['http:','https:'].includes(location.protocol)||!navigator.onLine)return false
 let worker
 try{
  worker=new Worker('js/releases.js?check='+Date.now())
  const fresh=await new Promise(resolve=>{
   const timeout=setTimeout(()=>resolve(null),4000)
   worker.onmessage=e=>{clearTimeout(timeout);resolve(e.data)}
   worker.onerror=e=>{e.preventDefault();clearTimeout(timeout);resolve(null)}
   worker.postMessage('check')
  })
  return !!fresh&&JSON.stringify(fresh.manifest)!==JSON.stringify(manifest)
 }catch{return false}
 finally{worker?.terminate()}
}
