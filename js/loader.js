// Classic script tags also work when index.html is opened directly from disk.
const Releases=createReleases({
 load:path=>new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src=path
  script.onload=resolve
  script.onerror=()=>reject(new Error('Could not load '+path))
  document.head.append(script)
 })
})
