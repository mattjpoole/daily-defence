// The moor, valley and exposed mountain share a palette but differ in ground cover.
GameArt.registerTerrain('highlands',function({w,h,terrain,rand,box,oval,road,distance,pads,flags,cx,cy}){
 const moor=terrain.family==='moor',glen=terrain.family==='glen'
 const turf=moor?['#879b54','#95a65b','#819550','#a2aa60']:
  glen?['#789846','#8ca84c','#709140','#9aab50']:['#818951','#93995e','#737e4f','#9fa265']
 box(0,0,w,h,turf[0])
 for(let i=0;i<1250;i++){
  const x=rand(w),y=rand(h),r=4+rand(16)
  oval(x,y,r,2+rand(5),turf[rand(4)])
 }
 for(let i=0;i<3100;i++){
  const x=rand(w),y=rand(h)
  box(x,y,1+rand(4),1,i%2?'#b0ba69':'#667e41')
  if(i%8===0){
   box(x+1,y-2,1,3,'#65753d')
   box(x+3,y-3,1,3,glen?'#f2c367':'#cad07a')
  }
 }
 road(18,2,'#56633e');road(16,1,'#896344');road(14,0,'#c69356');road(12,0,'#e6ba78')
 function clear(x,y,r){
  return distance(x,y)>18+r&&pads.every(([a,b])=>Math.hypot(x-a,y-b)>21+r)&&
   flags.every(([a,b])=>Math.hypot(x-a,y-b+21)>19+r)&&
   (Math.abs(x-cx)>44+r||y<cy-78-r||y>cy+30+r)
 }
 for(let i=0;i<4000;i++){
  const x=rand(w),y=rand(h),d=distance(x,y)
  if(d<14)box(x,y,1+rand(4),1+rand(2),d>11?'#bb834d':i%2?'#f7ce87':'#d3a063')
 }
 // A fractured face with a sunlit top, shaded eastern side and grass on the ledge.
 function rock(x,y,r){
  const height=r+rand(r),lip=Math.ceil(r*.4)
  oval(x+2,y,r+3,3,'#53603e')
  for(let j=0;j<height;j++){
   const a=Math.floor(j/5),b=Math.floor(j/8),span=2*r-a-b
   box(x-r+a,y-j,span,1,'#41454c')
   if(j>1)box(x-r+a+1,y-j,span-3,1,j<height/3?'#5c6064':'#787b79')
   if(j>2)box(x-r+a+1,y-j,r-b,1,j<height/3?'#737575':'#989991')
   if(j>3&&j%5===0)box(x-r+a,y-j,r,1,'#605f60')
  }
  oval(x,y-height,r-1,lip,'#aaaba0')
  box(x-r+2,y-height,2*r-4,1,'#d5c9ac')
  if(r>7)oval(x-1,y-height-lip+1,r-3,2,'#9eab60')
 }
 // Fit the entire silhouette, including its shadow, into clear ground.
 // Cover the rectangle with small discs so a long ridge can hug a bend.
 const ridges=[]
 function outsideRidges(x,y,rx,ry){
  return ridges.every(q=>Math.abs(q.x-x)>=rx+q.rx||Math.abs(q.y-y)>=ry+q.ry)
 }
 function vacant(x,y,rx,ry){
  if(!outsideRidges(x,y,rx+5,ry+5))return false
  for(let u=x-rx;u<x+rx;u+=12)for(let v=y-ry;v<y+ry;v+=12){
   if(!clear(u+6,v+6,9))return false
  }
  return true
 }
 for(const rx of [66,54,42,36]){
  const ry=moor?Math.round(rx/12)*6:glen?rx-18:rx-12
  for(let i=0;i<200&&ridges.length<(moor?2:glen?3:5);i++){
   const x=rand(w),y=rand(h)
   if(x<rx*.55||x>w-rx*.55||y<ry||y>h-ry*.55)continue
   if(vacant(x,y,rx,ry))ridges.push({x,y,rx,ry})
  }
 }
 // Broken basalt walls. Each buttress has a tilted turf cap, a lit
 // western face and a cool shadow. Shorter ledges overlap the foot.
 function ridge({x,y,rx,ry}){
  const foot=y+ry-9,sign=rand(2)?1:-1,peak=sign*(.04+rand(24)/100)
  oval(x,foot,rx-2,8,'#505936')
  function buttress(mid,base,r,height){
   const tilt=rand(9)-4,split=rand(5)-2
   const top=base-height
   const taper=.44+rand(36)/100,lean=(rand(57)-28)/100
   const cap=Math.max(2,Math.floor(r*(1-taper)))
   const phase=rand(12)
   for(let j=0;j<=height;j++){
    const t=1-j/height
    const inset=Math.round(t*r*taper),centre=mid+Math.round(lean*r*t)
    const a=centre-r+inset+Math.floor((j+phase)%8/4),b=centre+r-inset
    const seam=Math.min(b-2,Math.max(a+1,centre+split+Math.round(t*r*.16)))
    const row=top+j
    box(a,row,b-a,1,'#343b43')
    if(j===height)continue
    const ledge=(j+phase)%13
    const dark=j>height*.78||ledge===0
    box(a+1,row,seam-a,1,dark?'#646470':'#989599')
    box(seam+1,row,b-seam-2,1,dark?'#444756':'#595b6b')
    box(a+1,row,Math.max(1,Math.floor((seam-a)*.32)),1,dark?'#838081':'#c2b8a0')
    if(ledge===1)box(a+2,row,Math.max(2,seam-a-3),1,'#b4a99a')
    if(seam-a>6&&j%17<12)box(seam-5+Math.floor(ledge/4),row,2,1,'#676873')
    if(b-seam>6&&j%13<8)box(seam+4,row,2,1,'#737282')
   }
   const summit=mid+Math.round(lean*r)
   for(let u=-cap;u<=cap;u++){
    const lip=top+Math.round(tilt*u/cap)-Math.abs(tilt)
    const depth=2+Math.floor((cap-Math.abs(u))*.36)
    box(summit+u,lip,1,top-lip+depth+2,'#666670')
    box(summit+u,lip,1,depth,cap>5?'#939b50':'#a9a49b')
    box(summit+u,lip,1,1,'#d3c685')
   }
  }
  const height=2*ry-20
  buttress(x+Math.round(peak*rx),foot-3,Math.floor(rx*.56),height)
  for(const side of [-sign,sign]){
   const slope=.48+rand(42)/100
   for(const offset of [.36,.66]){
    const r=Math.floor(rx*(offset===.36 ? .38 : .28))
    buttress(x+Math.round(offset*rx*side),foot-rand(4),r,Math.round(height*slope*(1.32-offset)))
   }
  }
  for(let i=0;i<4;i++){
   buttress(x+rand(rx)-rx/2,foot+rand(5),Math.floor(rx*.27),Math.round(height*(.18+rand(35)/100)))
  }
  for(let i=0;i<24;i++){
   const u=x+rand(2*rx-16)-rx+8,v=foot+rand(9)-4
   oval(u,v,3+rand(5),2,'#647541')
   if(i%2)rock(u,v,2+rand(4))
  }
 }
 for(const q of ridges)ridge(q)
 // Move a share of the scattered stones to the feet and flanks of crags.
 // Larger faces attract more stones. Keep the original spot if space is tight.
 const boulders=[]
 function cluster(stone,draw){
  const {r}=stone
  if(r>10||!ridges.length)return
  const q=ridges[draw(ridges.length)]
  if(draw(100)>=Math.min(85,20+q.rx*q.ry/50))return
  for(let i=0;i<12;i++){
   const gap=r+draw(21)
   const foot=draw(2)
   const x=foot?q.x+draw(2*q.rx)-q.rx:q.x+(draw(2)?1:-1)*(q.rx+gap)
   const y=foot?q.y+q.ry+gap:q.y+draw(q.ry+12)-12
   if(x<r||x>=w-r||y<r||y>=h-r)continue
   if(!clear(x,y,Math.ceil(r*1.55))||!outsideRidges(x,y,r,r))continue
   if(boulders.some(b=>b!==stone&&Math.hypot(b.x-x,b.y-b.r-y)<r+b.r))continue
   stone.x=x
   stone.y=y+r
   return
  }
 }
 for(let i=0;i<(moor?110:glen?240:440);i++){
  const x=rand(w),y=rand(h),r=4+rand(moor?6:10)
  if(!clear(x,y-r,Math.ceil(r*1.55))||!outsideRidges(x,y-r,r,r))continue
  if(glen&&y>63&&y<h-50&&x>55&&x<w-55&&i%4)continue
  boulders.push({x,y,r})
 }
 // A separate draw keeps the heather unchanged when placement needs retries.
 for(const stone of boulders){
  const random=GameMap.seed(Math.imul(stone.y*w+stone.x,2654435761))
  cluster(stone,n=>Math.floor(random()*n))
 }
 for(const {x,y,r} of boulders.sort((a,b)=>a.y-b.y))rock(x,y,r)
 for(let i=0;i<(moor?430:215);i++){
  const x=rand(w),y=rand(h)
  if(!clear(x,y,12)||!outsideRidges(x,y,12,12))continue
  const gold=glen?i%2:i%6===0
  for(let j=0;j<12;j++){
   const u=x+rand(18)-9,v=y+rand(10)-5
   oval(u,v,3,2,'#596638')
   box(u-2,v-2,4,2,gold?'#b77339':'#814f82')
   box(u-1,v-4,2,2,gold?'#f7c553':'#c67bc0')
   if(j%3===0)box(u,v-5,1,1,gold?'#fff2ac':'#ffc7da')
  }
 }
 // Search after the crags and stones are fixed. Leave crowded slopes bare.
 const plots=[]
 for(let i=0;i<400&&plots.length<(glen?3:2);i++){
  const x=23+rand(w-46),y=22+rand(h-44)
  if(!vacant(x-1,y,18,18)||plots.some(p=>Math.hypot(x-p.x,y-p.y)<76))continue
  if(boulders.some(b=>Math.hypot(b.x-x,b.y-b.r-y)<23+b.r*1.6))continue
  plots.push({x,y})
  if(plots.length===2){
   // Broken courses of stone around an overgrown market floor.
   for(let j=0;j<5;j++)for(let k=0;k<7;k++){
    const edge=!k||k===6||!j||j===4
    if(rand(10)<(edge?2:5))continue
    const a=x-17+k*5,b=y-6+j*4
    box(a,b,5,3,edge?'#484944':'#827f5b')
    box(a,b-(edge?rand(4):0),4,2,edge?'#b4aa88':'#989458')
   }
  }else{
   oval(x,y+10,18,4,'#515538')
   box(x-13,y,26,11,'#423b39')
   box(x-12,y,16,10,'#c9b890')
   box(x+4,y,9,10,'#867660')
   box(x-6,y+3,5,8,'#553b33')
   box(x-11,y+4,3,3,'#674335')
   box(x+7,y+3,3,4,'#ffcd70')
   box(x-9,y-11,4,9,'#565150')
   box(x-10,y-12,6,2,'#aa9c85')
   for(let j=8;j>=0;j--){
    box(x-16+j,y+1-j,32-2*j,2,'#4a3733')
    box(x-15+j,y-j,20-j,1,j%3?'#926044':'#b68959')
   }
   for(let j=0;j<3;j++)oval(x-7+j*3,y-14-2*j,2+j,1,'#d1c9a8')
  }
 }
})

// A 3:1 briefing vignette at the same pixel scale as the two older landscapes.
function highlandsBriefing(family){
 const canvas=document.createElement('canvas')
 canvas.width=300
 canvas.height=100
 const c=canvas.getContext('2d'),random=GameMap.seed(708)
 const rand=n=>Math.floor(random()*n)
 function rect(x,y,w,h,colour){
  c.fillStyle=colour
  c.fillRect(Math.round(x),Math.round(y),w,h)
 }
 const high=family==='switchback',moor=family==='moor'
 const sky=c.createLinearGradient(0,0,0,51)
 sky.addColorStop(0,'#51628b')
 sky.addColorStop(.56,'#ec9993')
 sky.addColorStop(1,'#ffda99')
 rect(0,0,300,70,sky)
 for(let i=0;i<65;i++)rect(rand(300),rand(35),4+rand(34),1,rand(2)?'#ffc49e70':'#76618866')
 for(let i=-11;i<=11;i++){
  const r=Math.round(Math.sqrt(128-i*i))
  rect(129-r,29+i,r*2,1,'#ffe5a0')
 }
 // Layers of folded rock, with scree and snow on the sunward faces.
 function horizon(points,shade,lit,snow){
  for(let j=1;j<points.length;j++){
   const [a,b]=points[j-1],[u,v]=points[j]
   for(let x=a;x<u;x++){
    const y=Math.round(b+(v-b)*(x-a)/(u-a))+rand(3)
    rect(x,y,1,100-y,shade)
    if((v>b)===(x<129)){
     const depth=rand(6)+Math.round(5+4*Math.sin(x*.4))
     rect(x,y,1,depth,lit)
     if(snow&&y<27)rect(x,y,1,1+rand(4),'#ffe1bf')
    }
   }
  }
 }
 horizon([[0,29],[33,13],[47,24],[65,17],[103,39],[136,43],[157,29],[164,31],[188,12],[202,23],[235,39],[300,16]],'#79618a','#c07e87',true)
 horizon([[0,high?9:33],[29,28],[63,46],[84,40],[128,57],[162,48],[188,36],[205,43],[258,23],[300,high?5:38]],'#514e72','#96667a',false)
 for(let i=0;i<75;i++)rect(rand(300),39+rand(23),rand(36),1,'#ffbf9233')
 for(let j=0;j<4;j++){
  const x=101+j*6,y=17+rand(6)
  rect(x,y,1,1,'#44385b');rect(x+1,y+1,1,1,'#44385b');rect(x+2,y,1,1,'#44385b')
 }
 horizon([[0,42],[59,55],[118,65],[158,62],[216,50],[246,49],[300,33]],'#343d50','#66566a',false)
 // The beacon keep.
 for(const [x,y,w] of [[203,35,7],[211,26,10],[222,33,8],[231,37,6]]){
  rect(x,y,w,53-y,'#24253f')
  rect(x,y,2,50-y,'#765369')
  for(let j=0;j<w;j+=3)rect(x+j,y-2,2,3,'#27263e')
  for(let j=y+3;j<48;j+=6)rect(x+3,j,1,2,rand(3)?'#ffbb63':'#121a34')
 }
 rect(215,13,1,12,'#252239')
 rect(216,13,10,4,'#b42e46');rect(225,15,6,3,'#e54c45')
 rect(201,44,37,7,'#28243c');rect(217,45,4,6,'#ffc265')
 for(let i=0;i<6;i++)rect(204+i*6,43,3,2,'#28243c')
 const bends=high?[219,187,205,136,191,100,150]:moor?[219,196,171,159,174,175,162]:[219,179,145,149,181,168,146]
 for(let y=51;y<100;y++){
  const t=(y-51)/8,j=Math.min(5,Math.floor(t)),f=t-j
  const x=bends[j]+(bends[j+1]-bends[j])*f
  const r=1+Math.floor(t*t*.6)
  for(let k=0;k<52;k++){
   const u=rand(300)
   if(y>69||u>208-y||u<y)rect(u,y,1+rand(6),1,rand(2)?'#61633f':'#89834b')
  }
  rect(x-r,y,2*r+3,1,'#a66750')
  rect(x-r+rand(3),y,2*r,1,'#edab64')
  rect(x+rand(r)-r,y,rand(r),1,'#ffd788')
 }
 for(const [x,y] of [[62,64],[87,67]]){
  rect(x,y,16,6,'#c18661');rect(x+4,y+1,3,5,'#342535');rect(x+10,y+2,2,2,'#ffe18f')
  rect(x+3,y-7,2,6,'#312d43')
  for(let j=0;j<6;j++)rect(x-2+j,y-j,20-2*j,1,'#32293c')
  for(let j=0;j<9;j++)rect(x+4+j,y-8-j,3+rand(5),1,'#dfbba877')
 }
 for(const side of [0,1]){
  for(let x=0;x<133;x++){
   const y=55+Math.round(x*.32)+rand(4)
   rect(side?299-x:x,y,1,102-y,'#252f3a')
   for(let j=y;j<100;j+=2+rand(3)){
    const ink=['#495446','#657238','#85517c','#ca719b','#e59c68','#423957']
    rect(side?299-x:x,j,1+rand(5),1,ink[rand(moor?6:4)])
   }
  }
 }
 for(const [x,y,w] of [[14,32,16],[38,47,10],[251,57,9],[270,40,18]]){
  for(let j=0;j<w;j++){
   const top=y+Math.abs(Math.floor((w*.6-j)*.5))+rand(2)
   rect(x+j,top,1,73+rand(6)-top,'#202339')
   if(j>w*.66)rect(x+j,top,1,12+rand(19),'#59405a')
   rect(x+j,top,1,rand(3)+1,'#9d6b70')
  }
 }
 return canvas.toDataURL()
}
