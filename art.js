const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
let c
const ink='#242337', stone='#858899', light='#dedac8', gold='#ffca45', red='#ed4742', blue='#3884ed'
function box(x,y,w,h,color){
 c.fillStyle=color
 c.fillRect(Math.round(x),Math.round(y),w,h)
}
function oval(x,y,w,h,color){
 for(let j=-h;j<=h;j++){
  const r=Math.round(w*Math.sqrt(1-(j/(h+.25))**2))
  box(x-r,y+j,r*2+1,1,color)
 }
}
function seed(n){
 return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
}
function flag(x,y,color){
 box(x,y,2,14,ink);box(x,y,1,13,light)
 for(let j=0;j<7;j++)box(x+2,y+j,7+Math.abs(3-j),1,j===6?'#922f46':color)
 box(x-1,y-2,4,3,gold)
}
function turret(x,y,type,level=1){
 if(type!=='keep'&&level!==2){
  c.save()
  c.translate(x,y)
  if(level===1)outpost(type)
  else stronghold(type)
  c.restore()
  return
 }
 const magic=type==='spire', wood=type==='archer'
 const a=wood?'#9f5529':'#81859c', b=wood?'#f4ae56':'#ece3cc'
 box(x-7,y-14,15,15,ink);box(x-6,y-13,13,13,a);box(x-6,y-13,8,13,b)
 for(let j=0;j<3;j++){
  box(x-6,y-3-j*4,13,1,wood?'#743d22':'#686979')
  box(x-4+(j%2)*4,y-6-j*4,1,3,a)
 }
 box(x-8,y-2,17,4,ink);box(x-7,y-1,15,2,a);box(x-7,y-1,9,2,b)
 box(x-9,y-18,19,7,ink);box(x-8,y-17,17,5,a);box(x-8,y-17,11,4,b)
 if(type==='keep'||type==='fort'){
  for(let j=-9;j<8;j+=7){
   box(x+j,y-22,5,6,ink);box(x+j+1,y-21,3,5,b)
  }
  if(type==='fort'){flag(x-2,y-32,red);box(x-3,y-12,7,9,'#a92d32');box(x-2,y-12,4,7,red);box(x,y-10,1,4,gold);box(x-1,y-9,3,1,gold)}
 }else{
  box(x-6,y-24,13,7,ink);box(x-5,y-24,11,6,magic?'#53378f':'#643122')
  for(let i=-4;i<=4;i+=4)box(x+i,y-22,2,4,magic?'#8ceaff':'#ffcd68')
  for(let j=0;j<9;j++){
   box(x-j-1,y-32+j,3+2*j,1,ink)
   if(j>0){box(x-j+1,y-32+j,2*j-1,1,magic?'#703cc4':'#257551');box(x-j+1,y-32+j,j,1,magic?'#bc7aff':'#67ca74')}
  }
  box(x-1,y-33,3,3,gold)
  if(magic){oval(x,y-14,3,4,ink);oval(x,y-14,2,3,'#b158ff');box(x-1,y-16,2,3,'#f4d7ff')}
 }
}
function roof(x,y,w,magic=false){
 for(let j=0;j<=w;j++){
  box(x-j-1,y+j-w,2*j+3,1,ink)
  if(j){
   box(x-j+1,y+j-w,2*j-1,1,magic?'#6832ab':'#16614a')
   box(x-j+1,y+j-w,j,1,magic?'#ae65f5':'#54b75b')
   box(x-j+1,y+j-w,1,1,magic?'#e2baff':'#acdf68')
  }
 }
 box(x-w-1,y+1,w*2+3,1,ink)
}
function crystal(x,y,r){
 for(let j=-r-1;j<=r+1;j++){
  const w=Math.round(r*(1-Math.abs(j)/(r+1)))
  box(x-w-1,y+j,2*w+3,1,ink)
  box(x-w,y+j,2*w+1,1,j<0?'#db8bff':'#8036d5')
  box(x-w,y+j,w,1,j<0?'#fff1ff':'#c05dfd')
 }
 box(x,y-2,1,4,'#ffeaff')
}
function outpost(type){
 if(type==='archer'){
  // Open timber frame with crossed braces.
  for(let j=0;j<10;j++){
   box(-5+j,-10+j,2,1,'#663920')
   box(4-j,-10+j,2,1,'#663920')
  }
  for(const x of [-6,4]){
   box(x,-12,4,14,ink);box(x+1,-11,2,12,'#de9041')
  }
  box(-8,-17,17,9,ink);box(-7,-16,15,5,'#60311c')
  box(-7,-12,15,3,'#c17637');box(-7,-12,11,1,'#ffbf58')
  for(const x of [-6,0,6])box(x,-16,1,4,'#f3ae52')
  roof(0,-18,8)
  return
 }
 box(-7,-15,15,17,ink);box(-6,-14,13,15,stone);box(-6,-14,8,15,light)
 for(const y of [-4,-8,-12])box(-6,y,13,1,'#686979')
 box(-8,-2,17,4,ink);box(-7,-1,15,2,stone)
 box(-8,-17,17,5,ink);box(-7,-16,15,3,light)
 if(type==='fort'){
  for(const x of [-8,-2,4]){
   box(x,-20,5,5,ink);box(x+1,-19,3,4,light)
  }
  box(-3,-9,7,9,ink);box(-2,-8,5,8,'#754028')
  box(-2,-8,1,8,'#ba7440');box(0,-8,1,8,ink)
  box(-4,-27,1,11,ink);box(-3,-27,8,5,red);box(-3,-23,8,1,'#ab3030')
 }else{
  roof(0,-18,8,true)
  box(-2,-11,5,8,ink);box(-1,-10,3,6,'#9c54ea');box(-1,-10,1,5,'#eacaff')
  box(-1,-27,3,3,'#e5aaff')
 }
}
function stronghold(type){
 const wood=type==='archer',magic=type==='spire'
 const shade=wood?'#874521':magic?'#50377a':'#70738b'
 const face=wood?'#e59841':magic?'#aa86ce':light
 box(-11,-19,23,21,ink);box(-10,-18,21,19,shade);box(-10,-18,14,19,face)
 for(let j=-16;j<0;j+=4)box(-10,j,21,1,shade)
 box(-13,-3,27,5,ink);box(-12,-2,25,2,face);box(-12,0,25,1,shade)
 for(const side of [-1,1]){
  const x=side*10
  box(x-4,-16,9,16,ink);box(x-3,-15,7,14,shade);box(x-3,-15,4,14,face)
  box(x-1,-11,3,6,ink);box(x,-10,1,4,magic?'#7dfaff':'#ffae42')
  box(x-4,-4,9,2,ink);box(x-3,-4,7,1,gold)
  if(magic){
   crystal(x,-19,3)
   box(x-3,-15,7,2,gold)
  }else if(wood)roof(x,-16,4)
 }
 if(wood){
  box(-9,-24,19,13,ink);box(-8,-23,17,10,'#572d20')
  for(const x of [-7,-1,5]){
   box(x,-23,3,9,'#a15a25');box(x,-23,1,9,'#ffe397')
  }
  roof(0,-24,9)
  box(-10,-23,21,1,gold)
  box(-11,-16,23,5,ink);box(-10,-15,21,3,'#ae6126');box(-10,-15,21,1,gold)
  for(let j=0;j<6;j++){
   box(j-5,-10+j,2,2,'#633217');box(4-j,-10+j,2,2,'#633217')
  }
  box(-2,-15,5,7,ink);box(-1,-14,3,5,'#75d651')
 }else if(magic){
  box(-5,-14,11,11,ink);box(-4,-13,9,9,'#6229a1')
  crystal(0,-9,3)
  box(-8,-18,17,4,ink);box(-7,-17,15,2,gold)
  for(const side of [-1,1]){
   for(let j=0;j<8;j++){
    const x=side*(5+Math.floor(j/3))
    box(x-1,-18-j,3,1,ink);box(x,-18-j,1,1,gold)
   }
  }
  oval(0,-26,8,8,'#be65ff55')
  crystal(0,-26,6)
  box(-7,-29,5,1,'white');box(-5,-31,1,5,'white')
 }else{
  flag(-3,-32,red)
  box(-9,-20,19,7,ink);box(-8,-19,17,5,light)
  for(const x of [-9,-2,5]){
   box(x,-23,5,6,ink);box(x+1,-22,3,5,light)
  }
  box(-8,-15,17,1,gold)
  for(const x of [-10,10]){
   box(x-4,-19,9,6,ink);box(x-3,-18,7,4,light)
   for(const dx of [-4,1]){
    box(x+dx,-22,4,5,ink);box(x+dx+1,-21,2,5,light)
   }
   box(x-3,-14,7,1,gold)
   box(x-3,-13,6,8,'#9c2733');box(x-3,-13,4,7,red);box(x-1,-12,1,5,gold)
  }
  oval(0,-7,5,5,ink);box(-5,-7,11,8,ink)
  for(let x=-3;x<=3;x+=3)box(x,-8,1,8,'#bb7441')
  box(-4,-7,9,1,stone);box(-4,-4,9,1,stone)
  box(-2,-15,5,5,'#b52b35');box(-1,-14,3,3,gold)
 }
}
function sprite(type,x,y,level=1){
 c.save();c.translate(Math.round(x),Math.round(y))
 if(['archer','fort','spire'].includes(type)){
  c.scale(.75,.75);turret(0,16,type,level)
 }else if(type==='slam'){box(-2,-7,4,19,'#dd8752');box(-10,-9,20,9,stone);box(-9,-9,18,3,light);box(-2,-9,4,9,gold)}else if(type==='coin'){
  oval(0,0,11,11,ink);oval(0,0,10,10,'#db7716');oval(0,-1,10,9,gold);oval(0,-1,7,7,'#f69913');oval(0,0,6,6,'#ffbf21');box(-2,-5,4,10,'#fff589');box(-7,-7,5,2,'#fff9bf')
 }else if(type==='heart'){
  for(let j=0;j<18;j++){
   let w=Math.min(11,18-j+1,8+j)
   box(-w,j-8,2*w+1,1,'#982e48');box(-w,j-8,2*w-2,1,'#ff5054')
  }
  box(-2,-8,5,2,'#191f30');box(-1,-6,3,1,'#191f30');box(-8,-5,4,3,'#ffb69f')
 }else if(type==='flag'){c.scale(1.5,1.5);flag(-5,-6,blue)}
 else if(type==='sun'){
  for(let j=0;j<8;j++){box(-1,-13,3,4,gold);c.rotate(Math.PI/4)}
  oval(0,0,6,6,gold)
 }else if(type==='chart'){
  for(let j=0;j<3;j++)box(-10+j*8,[-1,-10,-5][j],5,[10,19,14][j],light)
 }else if(type==='crest'){
  for(const d of [-1,1]){
   c.save();c.scale(d,1)
   for(let j=0;j<22;j++)box(-12+j,j-12,3,3,j>17?'#b96732':light)
   for(let j=0;j<7;j++)box(5+j,10-j,2,2,gold)
   c.restore()
  }
  for(let j=0;j<21;j++){
   let w=Math.min(9,21-j)
   box(-w,j-10,2*w+1,1,j<2?'#fff199':gold)
   if(j>1&&w>2) {box(-w+2,j-10,2*w-3,1,'#22468e');box(-w+2,j-10,w-1,1,blue)}
  }
  box(-1,-6,3,12,'white');box(-4,-3,9,2,'white')
 }else if(type==='flame'||type==='meteor'){
  for(let j=0;j<3;j++){
   let r=9-j*3
   oval(0,4+j,r,r,[red,'#ff911c',gold][j])
   for(let k=0;k<r*2;k++)box(Math.floor(k*.35)-r+1,3+j-k,Math.max(1,r*2-k),1,[red,'#ff911c',gold][j])
  }
 }else if(type==='volley'){
  for(let j=-1;j<=1;j++){
   c.save();c.translate(j*7,-Math.abs(j)*4);c.rotate(.55)
   box(-1,-10,2,19,'#f6be62');box(-3,4,6,4,light);box(-1,8,2,3,'white');box(-2,-11,4,6,'#64ddac');c.restore()
  }
 }else{
  let hero=['knight','ranger','mage'].includes(type)
  let [a,b]=({knight:['#3474ee',light],ranger:['#1b895e','#6de49d'],mage:['#7c43b0','#d691ff'],goblin:['#618930','#a9dc4d'],wolf:['#954223','#ee8942'],guard:['#505269','#b0aebe'],wisp:['#7844b9','#d79aff'],ogre:['#972939','#eb5454']})[type]
  box(-6,1,13,8,ink);box(-5,2,11,5,a);box(-1,7,3,2,'#486031')
  if(type==='wolf'||type==='ogre'||type==='goblin'){
   for(let j=0;j<4;j++)box(-9+j,-9+j,19-j*2,2,type==='ogre'?gold:b)
  }
  box(-7,-7,15,9,ink);box(-5,-9,11,3,ink);box(-6,-6,13,7,a);box(-4,-8,9,5,b);box(-6,-6,12,3,b)
  box(-4,-3,10,4,ink);box(-2,-2,2,2,hero?'#91edff':gold);box(3,-2,2,2,hero?'#91edff':gold)
  if(hero||type==='guard'){
   box(-7,1,7,7,ink);box(-6,2,5,5,a);box(-4,2,1,5,gold)
   box(8,-7,3,12,ink);box(8,-6,2,9,b);box(6,2,7,2,gold)
   box(-1,-12,4,7,a);box(-4,-12,6,3,a)
  }
 }
 c.restore()
}
function icon(name,level=1){
 const el=canvas(28)
 const old=c;c=el.getContext('2d');sprite(name,14,14,level);c=old
 return '<i><img alt="" width="100%" style="image-rendering:pixelated" src="'+el.toDataURL()+'"></i>'
}
function tree(x,y,s){
 oval(x,y,s-1,3,'#396737')
 box(x-2,y-9,5,10,'#483321');box(x-1,y-8,2,8,'#a05d2a')
 for(let k=0;k<3;k++){
  let w=s-k*2
  for(let j=0;j<w+4;j++){
   const r=Math.round(j*w/(w+4)),h=y-5-s-k*5+j
   box(x-r,h,r*2+1,1,j>=w+2?'#1a4838':'#206043')
   if(j<w+1){box(x-r,h,r+2,1,k===2?'#57ab49':'#389449');box(x-r,h,2,1,k===2?'#a3d752':'#65b544')}
  }
 }
}
function landscape(route,pads,random){
 const el=canvas(400,260);c=el.getContext('2d')
 const rand=n=>Math.floor(random()*n)
 box(0,0,400,260,'#82bd4c')
 for(let j=0;j<1000;j++)oval(rand(400),rand(260),3+rand(10),2+rand(5),['#8bc451','#77b547','#85be49'][rand(3)])
 for(let j=0;j<2500;j++){
  let x=rand(400),y=rand(260)
  box(x,y,2,1,j%2?'#659e3e':'#a4d45c')
  if(j%5===0)box(x+2,y-2,1,3,'#639e38')
 }
 const river=y=>201+Math.round(5*Math.sin(y/24)+3*Math.cos(y/11))
 for(let y=0;y<260;y++){
  let x=river(y)
  ;['#56883a','#b59153','#256b93','#289fcd','#44c4da'].forEach((color,j)=>box(x-17+j*2,y,35-j*4,1,color))
  box(x-12+rand(18),y,rand(6)+2,1,y%5?'#62d8df':'#cbf9ee')
 }
 function road(r,dy,color){
  route.forEach(([x,y],j)=>{
   oval(x,y+dy,r,r,color)
   if(j){
    const [a,b]=route[j-1]
    if(a===x)box(x-r,Math.min(y,b)+dy,2*r+1,Math.abs(y-b),color)
    else box(Math.min(x,a),y+dy-r,Math.abs(x-a),2*r+1,color)
   }
  })
 }
 road(15,1,'#639638');road(13,1,'#ae743e');road(12,0,'#d99954');road(10,0,'#f1c277')
 function distance(x,y){
  let d=Infinity
  for(let j=1;j<route.length;j++){
   let [a,b]=route[j-1],[u,v]=route[j]
   d=Math.min(d,Math.hypot(Math.max(0,Math.min(a,u)-x,x-Math.max(a,u)),Math.max(0,Math.min(b,v)-y,y-Math.max(b,v))))
  }
  return d
 }
 let objects=[]
 for(let j=0;j<3800;j++){
  let x=rand(400),y=rand(260),d=distance(x,y)
  if(d<13){box(x,y,rand(3)+1,rand(2)+1,d>9?'#e4ac62':j%2?'#ffd78e':'#dfab61');continue}
  if(Math.abs(x-river(y))<18||d<19||pads.some(([a,b])=>Math.hypot(a-x,b-y)<19))continue
  if(y<26||y>239||x<24||x>378||j<75){
   if(!objects.some(([a,b])=>Math.abs(x-a)<12&&Math.abs(y-b)<10))objects.push([x,y])
  }else if(j%21===0){
   oval(x,y,4,2,'#598b36');oval(x,y-2,3,2,'#868478');box(x-2,y-4,4,2,'#cdc5a0')
  }else if(j%8===0){
   box(x,y,2,3,'#558331');box(x,y,2,2,j%3?'#ffea67':'#fff6d8');box(x+3,y-2,2,2,j%3?'#ffd64a':'#fc9293')
  }
 }
 objects.sort((a,b)=>a[1]-b[1]).forEach(([x,y])=>tree(x,y+8,8+rand(6)))
 let by=route[4][1],bx=river(by)
 box(bx-21,by-12,43,28,'#563423')
 for(let j=-20;j<21;j+=5){
  box(bx+j,by-11,4,25,'#bb7237');box(bx+j,by-10,3,22,'#e59c4d')
 }
 for(let dy of [-12,11]){
  box(bx-22,by+dy,45,3,'#753e20');box(bx-22,by+dy,45,1,'#facc75')
  for(let j=-20;j<=20;j+=20){box(bx+j-2,by+dy-3,5,7,'#593721');box(bx+j-1,by+dy-3,3,3,'#ffd57a')}
 }
 flag(12,route[0][1]-28,red)
 const cy=route.at(-1)[1]
 oval(380,cy+7,19,7,'#567537')
 c.save();c.translate(381,cy);c.scale(1.35,1.35);turret(0,-4,'keep');flag(-2,-39,blue);turret(-8,5,'keep');turret(7,5,'keep');oval(0,1,5,6,ink);box(-5,0,11,7,ink);c.restore()
 pads.forEach(([x,y])=>{
  oval(x,y+2,14,11,'#506735');oval(x,y,13,11,'#645849');oval(x,y-1,12,10,'#fff1c0');oval(x,y,11,9,'#c3ae88');oval(x,y-1,10,8,'#978563')
  box(x-5,y-2,11,3,'#fff6cf');box(x-1,y-6,3,11,'#fff6cf')
 })
 return el
}


function drawSoldier(u,time){
 const [x,y]=u.p
 const stride=u.moving?Math.sin(time*24):0
 const swing=u.hold?Math.max(0,(u.cool-.36)/.29):0
 oval(x,y+2,6,2,'#41292066')
 c.save()
 c.translate(Math.round(x),Math.round(y-Math.abs(stride)))
 c.scale(u.face,1)
 for(const side of [-1,1])box(side*2-1+stride*side*2,-2,3,3,ink)
 box(-4,-8,8,7,ink);box(-3,-7,6,5,'#ab342d');box(-2,-7,4,3,'#ff7151')
 box(-5,-13,11,7,ink);box(-4,-14,8,2,ink)
 box(-4,-12,9,3,'#8794ad');box(-3,-13,6,3,light)
 box(-3,-16,5,3,red);box(-5,-16,3,2,'#a72d34')
 box(0,-9,1,2,'white');box(3,-9,1,2,'white')
 box(-6,-7,6,7,ink);box(-5,-6,4,5,red);box(-4,-6,1,4,gold)
 c.translate(4,-5)
 c.rotate(u.hold?u.angle+Math.PI/2-.95+1.7*swing:-.4)
 box(-1,-9,3,10,ink);box(0,-9,1,8,'white');box(-2,-2,5,1,gold)
 c.restore()
}
function drawAttack(f){
 const [x,y]=f.p
 const t=1-f.left/f.duration
 if(f.kind==='arrow'){
  const dx=f.to[0]-x,dy=f.to[1]-5-y
  const arc=Math.min(17,Math.hypot(dx,dy)*.22)
  const ax=x+t*dx,ay=y+t*dy-4*arc*t*(1-t)
  oval(ax,y+t*dy+6,3,1,'#30232055')
  c.save()
  c.translate(Math.round(ax),Math.round(ay))
  c.rotate(Math.atan2(dy-4*arc*(1-2*t),dx))
  box(-11,-1,13,3,'#46251d');box(-10,0,10,1,'#ffce6c')
  for(let j=0;j<3;j++){
   box(-12+j,j-3,3,1,'#fff5cc');box(-12+j,3-j,3,1,'#fff5cc')
   box(-2+j,j-3,1,7-2*j,ink);box(-2+j,j-2,1,5-2*j,'#d6edff')
  }
  c.restore()
 }else if(f.kind==='beam'){
  const dx=f.to[0]-x,dy=f.to[1]-5-y,len=Math.hypot(dx,dy)
  c.save()
  c.translate(x,y);c.rotate(Math.atan2(dy,dx))
  c.globalAlpha=Math.min(1,3*(1-t))
  const glow=c.createLinearGradient(0,-7,0,7)
  glow.addColorStop(0,'#923bff00');glow.addColorStop(.5,'#c151ff');glow.addColorStop(1,'#923bff00')
  c.fillStyle=glow;c.fillRect(0,-7,len,14)
  for(let i=0;i<len;i++){
   const wave=Math.round(Math.sin(i*.37-t*17)*2)
   box(i,wave-1,1,3,'#ad48ff')
   box(i,-wave,1,1,'#ffcfff')
   box(i,-1,1,2,'#fff7ff')
  }
  for(let j=0;j<22;j++){
   const phase=(j*.618+t*1.25)%1
   box(len*phase,Math.sin(j*43+t*8)*(3+phase*6),j%2+1,2,j%3?'#e4a7ff':'white')
  }
  for(const end of [0,len]){
   oval(end,0,5,5,'#a03bfe99');oval(end,0,3,3,'#ffeaff')
   box(end-7,0,15,1,'white');box(end,-7,1,15,'white')
  }
  c.restore()
 }else if(f.kind==='slash'||f.kind==='impact'){
  c.save();c.translate(x,y-5);c.scale(f.dir||1,1)
  c.globalAlpha=1-t*t
  if(f.kind==='slash'){
   for(let i=0;i<15;i++){
    const a=-1.6+t*1.9-i*.095
    box(9*Math.cos(a)-4,9*Math.sin(a),2,2,i<8?'#fffbe3':'#ff972b')
   }
  }
  for(let i=0;i<7;i++){
   const r=2+t*(6+i%3*3)
   box(Math.cos(i*2.7)*r,Math.sin(i*2.7)*r,2,2,i%2?'white':'#ffca45')
  }
  c.restore()
 }else if(f.r)ring(f.p,f.r*(1-f.left),['#ff9056','#fff6c6','#d89aff'][f.type])
}
