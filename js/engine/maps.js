const GameMap=(()=>{
 function seed(n){
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 }
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 // Closest point on a finite road segment, including its endpoints.
 function project([x,y],[u,v],[px,py]){
  const dx=u-x,dy=v-y
  const t=Math.max(0,Math.min(1,((px-x)*dx+(py-y)*dy)/(dx*dx+dy*dy||1)))
  return [x+t*dx,y+t*dy]
 }
 const {get,versionForDay,UnsupportedVersionError}=Releases.generators
 function daily(day,generatorVersion=versionForDay(day),options){
  if(!Number.isSafeInteger(day))throw new RangeError('Expected a UTC day number')
  const challenge=get(generatorVersion)(day,options)
  // V1 saves, rules and strategy benchmarks use the primary road as "route".
  return {...challenge,route:challenge.routes[0],generatorVersion}
 }
 function position(route,progress){
  for(let j=1;j<route.length;j++){
   const [x,y]=route[j-1],[a,b]=route[j],len=dist(route[j-1],route[j])
   if(progress<len)return [x+(a-x)*progress/len,y+(b-y)*progress/len]
   progress-=len
  }
  return null
 }
 // Historical releases pin these implementations together, including rounding.
 const v1=Object.freeze({dist,seed,position})
 return {v1,...v1,project,daily,versionForDay,UnsupportedVersionError}
})()
