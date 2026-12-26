const LongRoadV2=(()=>{
 // Test the entire radius interval, including the v2 Archer's two upgrades.
 // Each straight intersects a disc in one interval. Two adjacent straights
 // must include their shared corner as soon as both are in reach.
 function singlePass(route,[x,y]){
  let first=0,distance=0,nearest=Infinity
  for(let i=1;i<route.length;i++){
   const [a,b]=route[i-1],[u,v]=route[i]
   const dx=Math.max(0,Math.min(a,u)-x,x-Math.max(a,u))
   const dy=Math.max(0,Math.min(b,v)-y,y-Math.max(b,v))
   const d=dx*dx+dy*dy
   nearest=Math.min(nearest,d)
   if(d>94*94)continue
   if(first){
    // Exclude even continuous hairpins around two corners.
    if(i!==first+1||(a-x)**2+(b-y)**2>Math.max(52*52,distance,d))return false
   }else{first=i;distance=d}
  }
  return nearest<=51*51
 }
 function road(field){
  const {vertical,across,point,offset}=CausewayV2.frame(field)
  const {int}=field.stream('longroad/layout')
  const side=v=>offset<across/2?across-v:v
  const start=field.entrances[0].position
  let path,index
  if(vertical){
   const a=int(60,73),b=int(187,200),x=side(int(46,68))
   const finish=across-side(int(40,68))
   path=[start,point(a,offset),point(a,x),point(b,x),point(b,finish)]
   index=2
  }else{
   const a=int(60,73),b=int(186,214),c=int(327,340)
   const x=side(int(38,58)),y=across-side(int(38,58)),z=side(int(40,63))
   path=[start,point(a,offset),point(a,x),point(b,x),point(b,y),point(c,y),point(c,z)]
   index=3
  }
  const p=path[index],q=path[index+1]
  const inset=(p,q)=>[p[0],p[1]+Math.sign(q[1]-p[1])*int(23,36)]
  const from=inset(p,q),to=inset(q,p)
  const channel={axis:1,low:Math.min(from[1],to[1]),high:Math.max(from[1],to[1]),centre:p[0]}
  return {routes:[path],keep:path.at(-1),channel,crossings:[{from,to}]}
 }
 function fillSinglePassSites(field,makeRoad,title){
  for(let n=0;n<32;n++){
   const stream=key=>field.stream(key+'/'+n)
   const layout=CausewayV2.generate({...field,stream},makeRoad,singlePass)
   if(layout)return layout
  }
  throw new Error('Insufficient '+title+' sites')
 }
 const generate=field=>fillSinglePassSites(field,road,'Long Road')
 function validate(map){
  CausewayV2.validate(map)
  for(const p of map.pads)if(!singlePass(map.routes[0],p))throw new Error('Invalid Long Road coverage')
 }
 return Object.freeze({id:'longroad',title:'Long Road',entryCounts:[1],generate,validate,fillSinglePassSites})
})()
