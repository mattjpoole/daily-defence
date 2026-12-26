const CausewayV2=(()=>{
 const {abs,min,max,sqrt,sign,hypot}=Math
 const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
 // Work in distance inland (u) and distance along the entry edge (v).
 // North/south maps need wider switchbacks to make up for the shorter field.
 function frame({width,height,entrances}){
  if(entrances.length!==1)throw new RangeError('Causeway requires one entrance')
  const {edge,position}=entrances[0]
  const vertical=edge==='north'||edge==='south'
  const depth=vertical?height:width
  const across=vertical?width:height
  const inward=u=>edge==='east'||edge==='south'?depth-u:u
  const point=(u,v)=>vertical?[v,inward(u)]:[inward(u),v]
  return {vertical,depth,across,point,offset:position[vertical?0:1]}
 }
 function road(field){
  const {vertical,depth,across,point,offset}=frame(field)
  const {int}=field.stream('layout'),end=field.stream('keep')
  const low=offset>across/2
  const side=(near,n)=>near?n:across-n
  const finish=depth-end.int(32,38)
  const start=field.entrances[0].position
  let path,from,to
  if(vertical){
   const a=int(65,76),b=int(163,178)
   const x=side(low,int(40,88)),y=side(!low,int(42,88))
   const keep=side(low,end.int(87,158))
   path=[start,point(a,offset),point(a,x),point(b,x),point(b,y),point(finish,y),point(finish,keep)]
   from=point(a+int(10,16),x)
   to=point(b-int(10,16),x)
  }else{
   const a=int(51,74),b=int(130,161),c=int(238,270),d=int(315,335)
   const y1=side(low,int(36,57)),y2=side(!low,int(46,101)),y3=side(low,int(38,66))
   const keep=side(!low,end.int(48,104))
   path=[start,point(a,offset),point(a,y1),point(b,y1),point(b,y2),point(c,y2),
    point(c,y3),point(d,y3),point(d,keep),point(finish,keep)]
   from=point(b+int(10,16),y2)
   to=point(c-int(10,16),y2)
  }
  const axis=vertical?1:0
  const channel={axis,low:min(from[axis],to[axis]),high:max(from[axis],to[axis]),centre:from[1-axis]}
  return {routes:[path],keep:path.at(-1),channel,crossings:[{from,to}]}
 }

 // Closest point on an axis-aligned road and its distance from the entrance.
 function nearest(route,[x,y]){
  let distance=Infinity,progress=0,length=0
  for(let i=1;i<route.length;i++){
   const [a,b]=route[i-1],[u,v]=route[i]
   const dx=max(0,min(a,u)-x,x-max(a,u))
   const dy=max(0,min(b,v)-y,y-max(b,v))
   const d=dx*dx+dy*dy
   const span=abs(a-u)+abs(b-v)
   if(d<distance){
    distance=d
    progress=length+min(span,max(0,(x-a)*sign(u-a)+(y-b)*sign(v-b)))
   }
   length+=span
  }
  return {distance:sqrt(distance),progress,length}
 }
 function onBank(p,{axis,low,high,centre}){
  // Leave open water beside the crossing. Further along the channel, dry
  // islands can project into it from either shore.
  return p[axis]<=low-20||p[axis]>=high+20||abs(p[1-axis]-centre)>=72
 }
 function sites({width,height,entrances,stream},{routes,keep,channel,pads=[],goals},eligible){
  const rng=stream('sites'),pool=[]
  for(let x=24;x<=width-24;x+=10)for(let y=31;y<=height-21;y+=10){
   const p=[x+rng.int(-3,3),y+rng.int(-3,3)]
   if(!onBank(p,channel)||dist(p,keep)<44||entrances.some(e=>dist(p,e.flag)<36))continue
   const {distance,progress,length}=nearest(routes[0],p)
   if(distance>=28&&distance<=59&&(!eligible||eligible(routes[0],p)))pool.push({p,at:progress/length})
  }
  // Spread opportunities along the road. The open channel itself has no sites.
  for(const goal of goals??[.09,.87,.29,.69,.48,.18,.79,.57]){
   const target=goal+(rng.random()-.5)*.14
   let best,score=Infinity
   for(const {p,at} of pool){
    const cost=abs(at-target)+rng.random()*.09
    if(cost<score&&pads.every(q=>dist(q,p)>=43)){score=cost;best=p}
   }
   if(!best)return null
   pads.push(best)
  }
  return pads
 }
 function generate(field,makeRoad=road,eligible){
  const layout=makeRoad(field)
  const {routes,keep,channel,crossings}=layout
  const pads=sites(field,layout,eligible)
  if(!pads){
   if(eligible)return null
   throw new Error('Insufficient Causeway sites')
  }
  const {int}=field.stream('islands')
  const islands=[...pads,keep].map(p=>({p,rx:int(27,48),ry:int(26,42)}))
  for(const p of routes[0].slice(1,-1))islands.push({p,rx:int(28,60),ry:int(27,50)})
  const heroStart=field.stream('hero').pick([1,3,6])
  return {routes,keep,pads,heroStart,terrain:{kind:'marshlands',channel,crossings,islands}}
 }
 function validate({routes,pads,terrain,keep}){
  if(pads.length!==8)throw new Error('Causeway needs eight sites')
  for(const [i,p] of pads.entries()){
   if(!onBank(p,terrain.channel)||dist(p,keep)<44||pads.slice(0,i).some(q=>dist(p,q)<43)||
    routes.some(route=>nearest(route,p).distance<28))throw new Error('Invalid Causeway site')
  }
 }
 return Object.freeze({id:'causeway',title:'Causeway',entryCounts:[1],frame,nearest,generate,validate})
})()
