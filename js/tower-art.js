// The 38 px canvas and foot position match GameArt's existing tower icons.
const TowerArt=(()=>{
 const cache=new Map()
 const ink='#191c33',shadow='#424567',slate='#7888a9',stone='#bbcbe1',white='#f3fbff'
 const bark='#663239',wood='#ac5530',oak='#eb9140',pine='#ffd78a'
 const gold='#ffbe34',shine='#fff1a1',bronze='#bf6226'
 const plum='#442473',purple='#8244cb',iris='#c285ff',ice='#91fcff'
 const red='#d92e49',scarlet='#ff6654',wine='#851e3b'
 const green='#1a8653',leaf='#63d85c',mint='#d5ff93',fir='#125049'

 function draw(id,level,frame=0){
  if(id==='archer'&&level>1)frame=0
  const key=id+level+':'+frame
  if(cache.has(key))return cache.get(key)
  const el=document.createElement('canvas')
  el.width=el.height=38
  const ctx=el.getContext('2d')
  ctx.translate(19,0)
  const high=level===3,mid=level===2
  function r(x,y,w,h,col){
   ctx.fillStyle=col
   ctx.fillRect(x,y,w,h)
  }
  function band(x,y,w,c=stone,top=white,low=slate){
   r(x-w,y,w*2+1,5,ink)
   r(x-w+1,y+1,w*2-1,3,low)
   r(x-w+1,y+1,Math.ceil(w*1.4),2,c)
   r(x-w+1,y+1,w*2-2,1,top)
  }
  function masonry(x,y,w,end,magic=false){
   r(x-w,y,2*w+1,end-y,ink)
   r(x-w+1,y+1,2*w-1,end-y-2,magic?plum:shadow)
   for(let j=y+1;j<end-2;j+=4){
    for(let i=-w+1-((j-y-1)%8?3:0);i<w;i+=6){
     const start=Math.max(1-w,i),n=Math.min(w,i+5)-start
     if(n<=0)continue
     const lit=i<w-5
     r(x+start,j,n,3,magic?(lit?purple:plum):(lit?stone:slate))
     r(x+start,j,n,1,magic?(lit?iris:purple):(lit?white:stone))
    }
   }
  }
  function flag(x,y,len,colour,light,dark){
   r(x-1,y,3,13,ink);r(x,y,1,12,oak)
   r(x-1,y,3,3,gold);r(x-1,y,2,1,shine)
   for(let i=0;i<len;i++){
    const dy=Math.round(Math.sin(i*.55-frame*Math.PI/4))
    const h=7-(i>=len-3?1:0)
    r(x+i+1,y+2+dy,1,h,ink)
    if(i<len-1){
     r(x+i+1,y+3+dy,1,h-2,i>len/2?dark:colour)
     r(x+i+1,y+3+dy,1,1,i>len/2?colour:light)
    }
   }
  }
  function roof(x,y,w,crimson=false){
   const [dark,base,lit,edge]=crimson?[wine,red,scarlet,'#ffbf73']:[fir,green,leaf,mint]
   for(let j=0;j<w;j++){
    const span=j+1
    r(x-span,y+j,2*span+1,2,ink)
    r(x-j,y+j,2*j+1,1,j%3===2?dark:base)
    r(x-j,y+j,j,1,j%3===2?base:lit)
    r(x-j,y+j,1,1,edge)
   }
   r(x-w,y+w,2*w+1,2,ink);r(x-w+1,y+w,2*w-1,1,high?gold:dark)
   r(x-1,y-2,3,3,ink);r(x,y-2,1,2,shine);r(x-1,y,3,1,gold)
  }
  function shield(x,y,c,light,dark){
   for(let j=0;j<10;j++){
    const w=j<6?5:10-j
    r(x-w,y+j,w*2+1,1,ink)
    if(j&&w>1){
     r(x-w+1,y+j,w*2-1,1,gold)
     if(w>2&&j>1){
      r(x-w+2,y+j,w*2-3,1,dark)
      r(x-w+2,y+j,w-1,1,c)
     }
    }
   }
   r(x-2,y+2,1,2,light);r(x,y+2,1,6,white);r(x-2,y+4,5,1,white)
  }
  function timber(x,y,w,h){
   r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,wood)
   r(x+1,y+1,1,h-2,oak);r(x+1,y+2,1,1,pine)
  }
  function lookout(x,y){
   r(x-3,y+1,7,6,ink);r(x-2,y,5,1,ink)
   r(x-2,y+1,5,2,green);r(x-1,y+1,3,1,leaf)
   r(x-1,y+4,1,1,mint);r(x+1,y+4,1,1,mint)
   r(x-2,y+6,5,1,green)
  }
  function archer(){
   const y=high?14:mid?17:21,w=high?10:mid?8:6
   if(high){
    r(-11,22,23,14,ink)
    r(-9,23,19,10,bark)
   }
   const start=y+8,end=level===1?36:33
   for(const outline of [true,false])for(let j=start;j<end;j++){
    const x=Math.round((w-1)*(1-2*(j-start)/(end-start-1)))
    for(const i of [x,-x]){
     if(outline)r(i-2,j-1,5,3,ink)
     else r(i-1,j,3,1,i===x?oak:wood)
    }
   }
   for(const sign of [-1,1]){
    timber(sign*w-2,y,5,37-y)
    r(sign*w-2,31,5,2,ink);r(sign*w-1,31,3,1,gold)
   }
   if(level>1)band(0,32,w+3)
   if(high){
    for(const x of [-12,12]){
     timber(x-4,21,9,15)
     r(x-2,23,5,7,ink);r(x-1,24,2,4,gold)
     roof(x,14,5)
     band(x,32,5)
    }
   }
   const deck=y+5
   r(-w,y,2*w+1,6,bark)
   for(const x of [-w,w])timber(x-2,y-2,5,10)
   if(high){lookout(-4,y-2);lookout(4,y-2)}
   else lookout(0,y-2)
   if(level===1){
    flag(-7,9,7,green,leaf,fir)
   }else roof(0,high?3:8,high?10:8)
   band(0,deck,w+4,oak,pine,wood)
   for(let x=-w-2;x<=w+2;x+=4)r(x,deck+2,1,2,bark)
   if(high){
    shield(0,19,green,leaf,fir)
    r(-1,29,3,2,gold)
   }
   else if(mid){
    r(-2,22,5,6,ink);r(-1,23,3,4,green);r(0,23,1,3,mint)
   }
  }
  function battlements(x,y,w){
   band(x,y+4,w)
   for(const i of [x-w+2,x,x+w-2]){
    r(i-2,y,5,6,ink);r(i-1,y+1,3,5,stone)
    r(i-1,y+1,3,1,white);r(i+1,y+2,1,3,slate)
   }
  }
  function fort(){
   const y=high?10:mid?14:19,w=high?12:mid?10:8
   if(mid){
    flag(-9,4,8,red,scarlet,wine)
    flag(5,4,8,red,scarlet,wine)
   }else flag(-4,high?1:8,high?12:10,red,scarlet,wine)
   masonry(0,y+5,w,36)
   battlements(0,y,w+1)
   band(0,32,w+2)
   const door=high?25:mid?24:27
   r(-4,door,9,10,ink);r(-5,door+2,11,35-door,ink)
   r(-2,door-1,5,1,ink)
   for(let i=-3;i<4;i+=2){
    r(i,door+2,1,34-door,wood)
    r(i,door+2,1,2,oak)
   }
   r(-4,door+5,9,1,bark);r(0,door+1,1,35-door,ink)
   if(level>1)shield(0,door-10,red,scarlet,wine)
   if(mid){
    for(const x of [-9,9]){
     r(x-2,22,5,11,ink);r(x-1,23,3,9,red);r(x,24,1,4,gold)
    }
   }
   if(high)for(const x of [-11,11]){
    masonry(x,17,5,36)
    r(x-2,23,5,8,ink);r(x-1,24,2,5,gold);r(x-1,24,1,4,shine)
    band(x,32,5)
    band(x,17,6,stone,gold)
    roof(x,11,6,true)
   }
  }
  function gem(x,y,w,h){
   for(let j=-h;j<=h;j++){
    const span=Math.round(w*(1-Math.abs(j)/h))
    r(x-span-1,y+j,span*2+3,1,ink)
    r(x-span,y+j,span*2+1,1,j<0?iris:purple)
    if(span){
     r(x-span,y+j,span,1,j<0?'#ffeaff':iris)
     r(x+span,y+j,1,1,j<0?purple:plum)
    }
   }
   r(x,y-h+1,1,h,white)
   r(x-1,y,3,1,ice)
  }
  function spire(){
   const w=high?10:mid?8:6
   const y=high?18:mid?21:25
   const bob=[0,0,-1,-1,0,0,1,1][frame]
   masonry(0,y,w,36,true)
   for(const x of [-w,w]){
    r(x-1,y,3,36-y,ink);r(x,y,1,35-y,mid||high?gold:iris)
   }
   band(0,32,w+3,iris,mid||high?gold:white,plum)
   band(0,y-1,w+2,high?gold:iris,shine,high?bronze:purple)
   if(level>1){
    r(-3,y+4,7,8,ink);r(-1,y+5,3,6,purple)
    r(0,y+5,1,5,ice);r(-1,y+7,3,1,white)
   }else{
    r(-1,28,3,4,ink);r(0,29,1,2,ice)
   }
   if(high){
    // Halo behind the suspended stone.
    for(let j=0;j<64;j++){
     const a=j*Math.PI/32
     const x=Math.round(10*Math.cos(a)),v=12+Math.round(10*Math.sin(a))
     r(x-1,v-1,3,3,ink)
    }
    for(let j=0;j<64;j++){
     const a=j*Math.PI/32
     const x=Math.round(10*Math.cos(a)),v=12+Math.round(10*Math.sin(a))
     r(x,v,1,1,j%8<2?shine:gold)
    }
    for(const sign of [-1,1]){
     const x=sign*13
     band(x,30,4,iris,gold,plum)
     r(x-2,23,5,9,ink);r(x-1,24,3,7,purple);r(x-1,25,1,5,ice)
     const angle=frame*Math.PI/4
     gem(x+sign*Math.round(Math.cos(angle)),19+Math.round(3*sign*Math.sin(angle)),2,4)
    }
   }else if(mid){
    for(const outline of [true,false])for(let j=0;j<11;j++){
     const d=5+Math.round(5*Math.sin(j*.21))
     for(const x of [-d,d]){
      if(outline)r(x-2,20-j,5,3,ink)
      else{r(x-1,21-j,3,1,gold);r(x-1,21-j,1,1,shine)}
     }
    }
   }
   gem(0,(high?11:mid?13:17)+bob,high?6:mid?5:4,high?8:mid?7:5)
   if(high){
    const x=frame<4?-8:8
    r(x-2,5,5,1,ice);r(x,3,1,5,white)
   }
  }
  if(id==='archer')archer()
  else if(id==='fort')fort()
  else spire()
  cache.set(key,el)
  return el
 }
 return {draw}
})()
