// Design west to east, then reflect the road and its intended defensive positions together.
const HighlandsV5=(()=>{
 const {project,dist}=GameMap
 function distance(route,p){
  let nearest=Infinity
  for(let i=1;i<route.length;i++)nearest=Math.min(nearest,dist(p,project(route[i-1],route[i],p)))
  return nearest
 }
 function sketch(family,vertical,{int}){
  const start=(y,x)=>vertical?[int(23,x),-10]:[-10,y]
  if(family==='moor'){
   const a=[int(50,77),int(43,74)],b=[int(106,151),int(190,224)]
   const c=[int(211,252),int(32,60)],d=[int(292,309),int(153,183)]
   const route=[start(int(87,135),45),a,b,c,d,[365,d[1]]]
   // Reserve open ground around one of the two central stretches.
   const first=int(0,1),p=first?a:b,q=first?b:c
   const gap=p.map((v,i)=>(v+q[i])/2)
   if(int(0,1))return {route,gap,anchors:[a,a,b,b,c,c,d,d]}
   const centres=first?[a,c,d]:[a,b,d]
   const groups=int(0,1)?[3,2,3]:[2,3,3]
   return {route,gap,anchors:centres.flatMap((p,i)=>Array(groups[i]).fill(p))}
  }
  if(family==='glen'){
   const a=[int(57,80),int(57,80)],b=[int(96,120),int(202,226)]
   const c=[int(154,182),int(201,223)],d=[int(220,246),int(32,53)]
   const e=[int(276,297),int(40,63)],f=[int(286,312),int(143,180)]
   const route=[start(int(35,100),44),a,b,c,d,e,f,[365,f[1]]]
   const pass=(p,q)=>[p,q,...[.35,.65].map(t=>p.map((v,i)=>v+t*(q[i]-v)))]
   const anchors=[...pass(a,b),...pass(e,f)]
   if(int(0,2))anchors[int(0,1)?3:7]=int(0,1)?c:d
   return {route,anchors}
  }
  const x=int(224,256),y=int(72,104),end=int(153,183)
  const a=[x-35,int(26,43)],b=[x,int(62,76)],c=[x-32,int(100,115)]
  const d=[y+35,int(131,151)],e=[y,int(169,185)],f=[y+36,int(210,230)]
  const entry=vertical?[[int(24,54),-10],[int(54,75),int(44,68)]]:[[-10,int(40,77)]]
  const route=[...entry,a,b,c,d,e,f,[293,end],[365,end]]
  return {route,anchors:[b,e,[157,78],[176,174],[50,104],[285,117],[224,224],[104,36]]}
 }
 // Reject short roads and acute bends before searching for sites. The three
 // sketches keep non-adjacent stretches apart by construction.
 function readable(route){
  let length=0
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],c=route[i+1],span=dist(a,b)
   if(span<30)return false
   length+=span
   if(!c)continue
   const dot=(a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1])
   if(dot>Math.SQRT1_2*span*dist(b,c))return false
  }
  return length>=610&&length<=860
 }
 function sites(route,anchors,gap,flag,int,relocate){
  const pool=[],pads=[],[kx,ky]=route.at(-1)
  for(let x=24;x<=376;x+=9)for(let y=35;y<=239;y+=9){
   const p=[x+int(-2,2),y+int(-2,2)]
   if(dist(flag,p)<39||gap&&dist(gap,p)<100)continue
   if(Math.abs(p[0]-kx)<53&&p[1]>ky-86&&p[1]<ky+44)continue
   const d=distance(route,p)
   if(d>=30&&d<=50)pool.push(p)
  }
  for(const anchor of anchors){
   let best,score=Infinity
   for(const p of pool){
    const cost=dist(p,anchor)+int(0,28)
    if(cost<score&&pads.every(q=>dist(p,q)>=44)){best=p;score=cost}
   }
   if(!best||dist(best,anchor)>94)return null
   pads.push(best)
  }
  // Keep the other seven sites fixed. Move one ridge site outside its hairpin.
  if(relocate){
   const {index,target}=relocate
   let best,score=Infinity
   for(const p of pool){
    const cost=dist(p,target)
    if(cost<score&&dist(p,anchors[index])>=85&&pads.every((q,i)=>i===index||dist(p,q)>=44)){
     best=p
     score=cost
    }
   }
   if(!best)return null
   pads[index]=best
  }
  return pads
 }
 function generate(stream,family,edge){
  const vertical=edge==='north'||edge==='south'
  const orientation=stream('v5/orientation')
  const flipX=vertical?orientation.int(0,1):edge==='east'
  const flipY=vertical?edge==='south':orientation.int(0,1)
  const transform=([x,y])=>[flipX?400-x:x,flipY?260-y:y]
  for(let n=0;n<48;n++){
   const {route:raw,anchors,gap}=sketch(family,vertical,stream('v5/'+family+'/road/'+n))
   if(!readable(raw))continue
   const route=raw.map(transform),position=route[0],keep=route.at(-1)
   const flag=vertical?[position[0]+(flipX?-16:16),flipY?257:30]:[flipX?383:9,position[1]]
   let relocate
   if(family==='switchback'){
    const bend=stream('v5/switchback/ridge').int(0,1)
    const [x,y]=anchors[bend],side=bend?-1:1
    relocate={index:2+bend,target:transform([x+40*side,y-28*side])}
   }
   const pads=sites(route,anchors.map(transform),gap&&transform(gap),flag,stream('v5/sites/'+n).int,relocate)
   if(!pads)continue
   const map={width:400,height:260,biome:'highlands',family,routes:[route],route,keep,pads,
    entrances:[{position,flag,edge,routeIndex:0}],heroStart:stream('hero').int(0,7),
    terrain:{kind:'highlands',family},random:stream('scenery').random}
   validate(map)
   return map
  }
  throw Error('Insufficient Highlands sites for '+family)
 }
 function validate({routes,entrances,keep,pads,width,height}){
  const road=routes[0],inside=([x,y])=>x>=0&&x<=width&&y>=0&&y<=height
  if(routes.length!==1||entrances.length!==1||road.length<2||
   dist(road[0],entrances[0].position)!==0||dist(road.at(-1),keep)!==0||
   road.at(-2).every((v,i)=>v!==keep[i]))throw Error('Invalid Highlands approach')
  if(!road.slice(1).every(inside)||!readable(road))throw Error('Invalid Highlands bend')
  if(pads.length!==8||pads.some((p,i)=>{
   const d=distance(road,p)
   return !inside(p)||d<30||d>50||pads.slice(0,i).some(q=>dist(p,q)<44)
  }))throw Error('Invalid Highlands sites')
 }
 return {generate,validate,distance}
})()
