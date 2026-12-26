// Paint the banks once, leaving actors, flags, sites and the keep to GameArt.
GameArt.registerTerrain('marshlands',function({w,h,scale,grid,terrain,rand,box,oval,road,distance,pads,flags,cx,cy}){
 const {min,max,abs,sin,hypot}=Math
 const shore=new Float32Array(w*h).fill(-30)
 for(const {p,rx,ry} of terrain.islands){
  const [a,b]=grid(p),r=rx*scale,s=ry*scale
  for(let y=max(0,Math.floor(b-s-18));y<min(h,b+s+18);y++){
   for(let x=max(0,Math.floor(a-r-18));x<min(w,a+r+18);x++){
    const i=y*w+x
    shore[i]=max(shore[i],(1-hypot((x-a)/r,(y-b)/s))*min(r,s))
   }
  }
 }
 const {axis,low,high,centre}=terrain.channel
 const tones=['#195161','#216676','#2b8185','#53a798','#305847','#738744','#8eaa50','#759a49']
 for(let y=0;y<h;y++){
  let start=0,last
  for(let x=0;x<w;x++){
   const u=axis?y:x,v=axis?x:y
   const gap=max(low*scale-u,u-high*scale,abs(v-centre*scale)-48)
   const d=shore[y*w+x]=min(shore[y*w+x],gap)+3*sin(x*.17+y*.08)+2*sin(y*.41-x*.06)+rand(3)-1
   const tone=d<-20?0:d<-11?1:d<-4?2:d<0?3:d<4?4:d<7?5:d<10?6:7
   if(tone!==last){
    if(x)box(start,y,x-start,1,tones[last])
    start=x
    last=tone
   }
  }
  box(start,y,w-start,1,tones[last])
 }
 for(let j=0;j<3800;j++){
  const x=rand(w),y=rand(h),d=shore[y*w+x]
  if(d<0)box(x,y,2+rand(9),1,j%9?'#35898d':'#83cbb2')
  if(d>8)oval(x,y,1+rand(5),rand(3),j%2?'#89aa50':'#678d45')
 }
 road(19,3,'#183e40');road(17,1,'#765435');road(15,0,'#bb8549');road(12,0,'#eac17c')
 for(let j=0;j<4200;j++){
  const x=rand(w),y=rand(h),d=distance(x,y)
  if(d<14){
   box(x,y,rand(4)+1,rand(2)+1,d>10?'#ce9958':j%2?'#f6d28a':'#dfae68')
   continue
  }
  if(d<24||hypot(cx-x,cy-y)<40||[...pads,...flags].some(([a,b])=>hypot(a-x,b-y)<24))continue
  const bank=shore[y*w+x]
  if(bank<-6&&j%13===0){
   oval(x,y+2,5,3,'#144451');oval(x,y,5,3,'#78ad52')
   box(x-4,y-2,6,1,'#b0cf63');box(x+2,y,4,1,'#215963')
   if(j%3===0){
    box(x-2,y-3,5,3,'#e58097');box(x-1,y-5,3,3,'#ffe1d2');box(x,y-2,2,2,'#ffce48')
   }
  }else if(bank>-5&&bank<10&&j%3===0){
   for(let i=-3;i<=3;i+=2){
    const height=4+rand(9)
    box(x+i,y-height,2,height,'#294f37');box(x+i,y-height,1,height-2,'#b8cc60')
    if(height>9){box(x+i-1,y-height-4,3,5,'#693e28');box(x+i-1,y-height-4,2,2,'#eba948')}
   }
  }
 }
 // Small pollarded willows with hanging moss around the margins.
 const trees=[]
 for(let i=0;i<450;i++){
  const x=rand(w),y=rand(h)
  if(shore[y*w+x]<1||distance(x,y)<36||distance(x,y-23)<39||
   [...trees,...pads,...flags,[cx,cy]].some(([a,b])=>hypot(x-a,y-b)<42))continue
  trees.push([x,y])
 }
 for(const [x,y] of trees.sort((a,b)=>a[1]-b[1])){
  oval(x,y,15,5,'#375e40');box(x-4,y-22,8,23,'#503b30');box(x-2,y-18,3,17,'#996542')
  for(const [dx,dy] of [[-9,-16],[9,-18],[0,-24]]){
   oval(x+dx,y+dy,11,9,'#214c40')
   oval(x+dx,y+dy-3,10,7,'#387450')
   oval(x+dx-2,y+dy-6,7,4,'#76a44e')
   for(let i=-8;i<9;i+=4)box(x+dx+i,y+dy,2,5+rand(10),i%8?'#528b44':'#90ae49')
  }
 }
 for(const {from,to} of terrain.crossings){
  const [a,b]=grid(from),[u,v]=grid(to),length=abs(a-u)+abs(b-v)
  const rect=(x,y,width,height,color)=>axis?box(a+y,min(b,v)+x,height,width,color):box(min(a,u)+x,b+y,width,height,color)
  rect(-3,-17,length+6,36,'#492f28')
  for(let i=-2;i<length;i+=6){
   rect(i,-15,5,31,'#b66d3b');rect(i,-14,4,28,'#d69752')
   rect(i,-12,1,24,'#f7c879');rect(i+2,rand(16)-11,1,6,'#ba773c')
  }
  for(const side of [-16,14]){
   rect(-4,side,length+8,3,'#784127');rect(-4,side,length+8,1,'#f1b968')
   const n=Math.ceil(length/26)
   for(let j=0;j<=n;j++){
    const x=Math.round(j*length/n)
    rect(x-3,side-3,7,8,'#452e25');rect(x-2,side-2,5,5,'#e2a259');rect(x-1,side-1,3,2,'#ffdb88')
   }
  }
 }
})
