const GameMap=(()=>{
 function seed(n){
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 }
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const {get,versionForDay,UnsupportedVersionError}=Releases.generators
 function daily(day,generatorVersion=versionForDay(day)){
  if(!Number.isSafeInteger(day))throw new RangeError('Expected a UTC day number')
  return {...get(generatorVersion)(day),generatorVersion}
 }
 function position(route,progress){
  for(let j=1;j<route.length;j++){
   const [x,y]=route[j-1],[a,b]=route[j],len=dist(route[j-1],route[j])
   if(progress<len)return [x+(a-x)*progress/len,y+(b-y)*progress/len]
   progress-=len
  }
  return null
 }
 return {dist,seed,daily,position,versionForDay,UnsupportedVersionError}
})()
