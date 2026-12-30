const GameArt=(()=>{
const {dist}=GameMap
const towers=['archer','fort','spire'],heroes=['knight','ranger','mage']
const {stats}=Simulation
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
function flag(x,y,color){
 box(x,y,2,14,ink);box(x,y,1,13,light)
 for(let j=0;j<7;j++)box(x+2,y+j,7+Math.abs(3-j),1,j===6?'#922f46':color)
 box(x-1,y-2,4,3,gold)
}
function drawTowerLevel(x,y,level){
 box(x-10,y+5,20,7,ink)
 for(let k=0;k<3;k++){
  const left=x-8+k*6
  box(left,y+6,4,5,k<level?gold:'#b8b6bd')
  if(k<level)box(left,y+6,4,1,'#fff5b5')
  else box(left+1,y+7,2,3,ink)
 }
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
function heroSprite(id,time,attack){
 const knight=id==='knight',mage=id==='mage'
 const tint=knight?'#3279f4':mage?'#a251dd':'#299a60'
 const shadow=knight?'#173885':mage?'#522481':'#165347'
 const trim=knight?'#96eaff':mage?'#efafff':'#a0f58b'
 const t=attack?1-attack.left/attack.duration:0
 const age=attack?attack.duration-attack.left:0
 const recoil=Math.sin(Math.min(1,t*2)*Math.PI)
 const sway=Math.round(Math.sin(time*5)*1.5)
 // Cape, boots, cuirass and belt.
 for(let j=0;j<14;j++){
  const x=-6-Math.floor(j*.45)+Math.round(sway*j/14)
  box(x-1,j-4,11,2,ink);box(x,j-4,9,1,shadow);box(x+1,j-4,3,1,tint)
 }
 for(const x of [-5,2]){
  box(x,5,5,6,ink);box(x+1,6,3,3,stone);box(x+1,9,4,1,light)
 }
 box(-6,-3,13,11,ink);box(-5,-2,11,7,tint);box(-4,0,4,4,shadow)
 box(-5,5,11,1,'#a86028');box(0,4,3,3,gold)
 box(-7,-3,15,3,gold);box(-6,-2,13,2,shadow)
 c.save()
 c.translate(0,Math.round(Math.sin(time*4)*.6+recoil))
 if(knight){
  // Swept plume and silver visor.
  box(-8,-16,11,4,ink);box(-11,-14,6,5,ink)
  box(-8,-15,10,3,tint);box(-10,-13,5,3,shadow)
  box(-7,-15,6,1,trim);box(-2,-14,5,4,gold)
  box(-7,-11,15,10,ink);box(-5,-13,11,3,ink)
  box(-6,-10,13,8,stone);box(-4,-12,9,5,'#b7cadf')
  box(-5,-10,10,2,'white');box(-2,-12,3,5,gold)
  box(-4,-7,12,5,ink);box(-2,-6,3,2,trim);box(4,-6,2,2,trim)
  box(1,-7,2,6,light);box(-4,-3,3,1,stone);box(4,-3,3,1,stone)
 }else{
  oval(0,-7,8,7,ink);oval(0,-7,7,6,shadow)
  oval(1,-6,6,5,tint);oval(2,-5,5,4,ink)
  box(-1,-6,2,2,trim);box(4,-6,2,2,trim)
  if(mage){
   for(let j=0;j<10;j++){
    const x=-5-Math.floor(j*.5)
    box(x,-18+j,j*2+3,1,ink);box(x+1,-18+j,j*2+1,1,tint)
    box(x+1,-18+j,j,1,shadow)
   }
   box(-10,-10,20,3,ink);box(-8,-10,16,1,gold)
   box(-1,-11,3,3,trim);box(-3,-3,9,2,light);box(0,-2,4,4,light)
  }else{
   box(-5,-12,9,2,trim);box(-2,-3,9,3,shadow);box(-2,-3,7,1,tint)
   for(let j=0;j<6;j++)box(-9+j,-16+j,3,2,j<3?'#fc8938':gold)
  }
 }
 c.restore()
 if(knight){
  for(let j=0;j<11;j++){
   const w=Math.min(5,11-j)
   box(-6-w,j,2*w+1,1,ink)
   box(-5-w,j,2*w-1,1,gold)
   if(w>2&&j>0)box(-4-w,j,2*w-3,1,shadow)
  }
  box(-7,2,2,6,trim);box(-9,4,6,1,trim)
  c.save();c.translate(7,3)
  const sweep=Math.min(1,Math.max(0,(age-.065)/.15))
  const angle=attack?attack.aim+Math.PI/2+(sweep-.5)*2.5:.25
  if(attack&&sweep>0&&sweep<1){
   for(let j=0;j<22;j++){
    const a=angle-j*.065
    box(Math.sin(a)*16,-Math.cos(a)*16,3,3,j<9?'white':'#75dcffbb')
   }
  }
  c.rotate(.25+(angle-.25)*Math.min(1,age/.06,(1-t)*3))
  box(-2,-17,5,16,ink);box(-1,-18,3,15,'#7cbaf4');box(-1,-16,1,13,'white')
  box(0,-19,1,15,'#e9ffff');box(-4,-4,9,2,gold);box(-1,-3,3,7,ink);box(-1,2,3,2,gold)
  box(-2,-2,5,4,stone);c.restore()
 }else if(mage){
  c.save();c.translate(8,3);c.rotate(.32+.16*recoil)
  box(-1,-14,3,22,ink);box(0,-13,1,20,gold)
  oval(0,-15,5,5,'#da72ff77');crystal(0,-15,3)
  if(attack)for(let j=0;j<8;j++){
   const a=j*Math.PI/4+t*5
   box(Math.cos(a)*8,-15+Math.sin(a)*8,2,2,trim)
  }
  c.restore()
  box(-7,1,5,5,shadow);box(-6,1,4,3,trim)
 }else{
  c.save();c.translate(8-recoil*2,1);c.rotate(attack?attack.aim:0)
  const pull=attack?Math.round(9*Math.min(1,t*1.4)):9
  for(let j=-10;j<=10;j++){
   const x=4-Math.round(j*j*.06)
   box(-1-Math.round(pull*(1-Math.abs(j)/10)),j,1,1,light)
   box(x-1,j,4,1,ink);box(x,j,2,1,gold)
  }
  if(pull>3){box(-pull,0,16,1,light);box(14-pull,-1,3,3,trim)}
  box(-pull-2,-1,4,4,'#c48353');c.restore()
 }
}
const heroFacings=new WeakMap()
function drawHero(g,scale,reduce){
 const base=g.pads[g.spot]
 const attack=g.fx?.findLast(f=>f.kind==='hero'&&dist(base,f.p)<1)
 const [x,y]=base
 let dx=0,dy=0
 if(attack?.type===0){
  const age=attack.duration-attack.left
  const lunge=Math.min(1,age/.13,attack.left/.18)
  const reach=Math.max(0,1-21*scale/dist(base,attack.to))*lunge
  dx=(attack.to[0]-x)*reach;dy=(attack.to[1]-y)*reach
 }
 c.save()
 oval(x,y+2,11,6,'#1e3868');oval(x,y+1,10,5,'#508ceb')
 oval(x+dx,y+dy+4,Math.round(9*scale),3,'#24233788')
 const face=attack?.face??g.heroFace??(x>200?-1:1)
 animatedSprite(x+dx,y+dy+4-10*scale,()=>{
  if(updatedDefenders){
   if(attack)heroFacings.set(g,{base,dir:DefenderArt.facing(attack.to[0]-x,attack.to[1]-y)})
   const last=heroFacings.get(g)
   DefenderArt.paint(c,g.hero,last?.base===base?last.dir:'down',reduce?0:Math.floor(g.time*4)&3,attack)
   return
  }
  c.scale(face,1)
  heroSprite(g.hero,g.time,attack)
 },scale)
 c.restore()
}
// Fill along whole pixel rows to keep diagonal edges sharp on small icons.
function polygon(color,...points){
 const ys=points.map(p=>p[1])
 for(let y=Math.min(...ys);y<Math.max(...ys);y++){
  const edges=[]
  points.forEach(([x1,y1],i)=>{
   const [x2,y2]=points[(i+1)%points.length]
   if(y>=Math.min(y1,y2)&&y<Math.max(y1,y2))
    edges.push(Math.round(x1+(y+.5-y1)*(x2-x1)/(y2-y1)))
  })
  edges.sort((a,b)=>a-b)
  for(let i=0;i<edges.length;i+=2)box(edges[i],y,edges[i+1]-edges[i],1,color)
 }
}
function quakeIcon(){
 // Two slabs splitting over a glowing fault.
 polygon('#ea4921',[-13,2],[-5,-4],[0,-2],[7,-5],[13,2],[5,10],[0,13],[-9,9])
 polygon('#ffd34a',[-8,2],[-3,-3],[-5,-10],[2,-5],[4,-13],[6,-7],[4,-2],[10,2],[1,11])
 polygon('#fff2a1',[-2,-5],[2,-2],[4,-6],[2,2],[5,3],[-1,10],[0,5],[-4,2])
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(0,side===1?-1:1)
  polygon('#56343b',[2,1],[13,-1],[12,7],[5,11],[3,6],[5,4])
  polygon('#ab5435',[6,3],[12,0],[11,6],[6,9],[7,5])
  polygon('#ff9131',[1,1],[6,2],[4,5],[6,10],[3,8],[2,5],[4,4])
  polygon('#c38b5d',[1,1],[4,-5],[10,-4],[13,0],[6,3])
  polygon('#ffda89',[1,1],[4,-5],[10,-4],[5,-3],[3,1],[6,3])
  polygon('#855146',[7,-4],[6,-1],[10,1],[8,-1],[10,-4])
  box(9,-9,3,3,'#ae603b');box(9,-9,3,1,'#ffdb80')
  box(6,-12,2,2,gold);box(12,-5,1,2,'#ffe795')
  c.restore()
 }
}
function volleyIcon(){
 for(const [x,y] of [[-13,9],[3,9],[-5,14]]){
  c.save();c.translate(x,y)
  polygon('#149f91',[0,0],[5,-17],[10,-23],[7,-12])
  polygon('#71ffd2',[1,-2],[6,-17],[9,-20])
  polygon('#f5af46',[2,-5],[7,-18],[8,-17],[4,-5])
  polygon('#27d496',[5,-13],[4,-18],[7,-22],[7,-17],[11,-20],[9,-15])
  polygon('#c4ffbd',[5,-14],[5,-18],[7,-21],[6,-16],[10,-19])
  polygon('#498ba8',[0,0],[0,-10],[4,-7],[9,-6])
  polygon('#ecffff',[0,0],[0,-10],[3,-7],[8,-6])
  polygon('#9ed9e8',[0,0],[3,-7],[8,-6])
  box(3,-9,3,2,gold)
  c.restore()
 }
}
function upgradeIcon(power){
 if(power){
  polygon('#bc2c39',[-6,2],[-6,-6],[-3,-3],[5,-12],[5,-9],[13,-13],[10,-3],[11,-5],[7,3],[6,0],[0,6])
  polygon('#ff7333',[-5,2],[-3,-1],[6,-8],[5,-4],[12,-12],[7,-1],[8,0],[0,5])
  polygon('#ffe471',[-4,1],[10,-10],[6,0],[0,5])
  for(let i=0;i<17;i++){
   box(-6+i,5-i,3,3,i<4?'#b55b35':'#95c4ee')
   box(-6+i,5-i,2,1,'white')
  }
  for(let i=0;i<11;i++)box(-9+i,i,3,2,gold)
  box(-5,4,3,3,red);box(-10,9,4,4,gold)
  box(-11,-6,2,4,gold);box(0,-12,2,2,red)
 }else{
  for(let j=0;j<3;j++)box(-13,1+j*4,8-j*2,2,'#4ec9ff')
  polygon('#265cbb',[-4,-8],[6,-8],[5,2],[12,5],[12,10],[-4,10])
  polygon('#42a9ed',[-1,-7],[5,-7],[4,3],[11,5],[12,8],[7,7],[-2,2])
  box(-4,9,16,2,gold);box(-4,-8,11,3,gold);box(-2,-1,7,2,'#ffc75e')
  for(let j=0;j<3;j++){
   const y=-12+4*j
   polygon('#82d8ff',[-13+j*2,y],[0,y+3],[0,y+10],[-9+j*2,y+6])
   polygon('#f1ffff',[-13+j*2,y],[0,y+3],[0,y+7],[-9+j*2,y+4])
  }
  oval(0,1,3,3,'#d98524');oval(0,0,2,2,gold);box(0,-1,1,2,'white')
 }
}
function sprite(type,x,y,level=1){
 c.save();c.translate(Math.round(x),Math.round(y))
 if(['archer','fort','spire'].includes(type)){
  turret(0,16,type,level)
 }else if(type==='slam')quakeIcon()
 else if(type==='power'||type==='haste')upgradeIcon(type==='power')
 else if(type==='speed'){
  // Winged boot, facing right like the movement preview.
  polygon(ink,[-5,-11],[7,-11],[6,1],[13,5],[13,11],[-8,11],[-8,5])
  polygon('#3563a5',[-4,-9],[5,-9],[4,2],[11,6],[11,8],[-6,8])
  polygon('#63cfff',[0,-8],[5,-8],[4,2],[11,6],[6,6],[0,2])
  box(-5,-11,12,3,gold);box(-6,8,18,2,gold)
  box(3,-2,3,2,'#fff6d8');box(4,1,3,2,'#fff6d8')
  for(let i=0;i<3;i++){
   const x=-13+i*2,y=-11+i*5
   polygon('#95c9ef',[x,y],[-2,y+3],[-2,y+8],[x+3,y+5])
   polygon('#fffbee',[x,y],[-2,y+3],[-2,y+5],[x+3,y+3])
  }
  oval(-2,3,3,3,'#b96921');oval(-2,2,2,2,gold);box(-3,1,2,2,'#fffaca')
 }else if(type==='coins'){
  for(const [x,y,count] of [[-4,6,4],[6,9,2]]){
   for(let j=0;j<count;j++){
    const top=y-4*j
    oval(x,top,7,4,ink)
    oval(x,top,6,3,'#b85b16')
    box(x-5,top-1,3,3,'#ffad21');box(x+2,top,2,3,'#eb8814')
    oval(x,top-2,6,2,gold)
    box(x-4,top-3,4,1,'#fff9bf')
    if(j===count-1)oval(x,top-2,3,1,'#e88b18')
   }
  }
 }else if(type==='coin'){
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
 }else if(type==='meteor'){
  // Three tapering trails behind a glowing, fractured rock.
  for(const [offset,length] of [[-6,13],[6,13],[0,18]]){
   for(let i=0;i<length;i++){
    const w=Math.ceil(4*(1-i/length))
    const x=-5+i+offset/2,y=4-i+offset/2
    box(x-w,y,2*w,2,red)
    if(w>1)box(x-w+1,y+1,2*w-2,2,'#ff8a1e')
    if(w>2)box(x,y+1,2,2,gold)
   }
  }
  oval(-4,4,9,9,'#ff7825');oval(-5,5,8,8,'#ffe36a')
  oval(-5,5,7,7,'#452938');oval(-6,4,5,5,'#855059')
  box(-9,1,4,2,'#d88a6a');box(-10,3,2,2,'#d88a6a')
  box(-4,-1,2,5,'#ff9e36');box(-6,3,4,2,gold)
  box(-7,5,2,3,'#ff7726');box(-3,5,4,2,'#ed5429')
  box(-10,8,3,2,'#572e38')
 }else if(type==='flame'){
  for(let j=0;j<3;j++){
   let r=9-j*3
   oval(0,4+j,r,r,[red,'#ff911c',gold][j])
   for(let k=0;k<r*2;k++)box(Math.floor(k*.35)-r+1,3+j-k,Math.max(1,r*2-k),1,[red,'#ff911c',gold][j])
  }
 }else if(type==='volley'){
  volleyIcon()
 }else if(['knight','ranger','mage'].includes(type)){
  c.translate(0,3)
  if(updatedDefenders)DefenderArt.paint(c,type,'down',0)
  else heroSprite(type,0)
 }else if(type==='soldier'){
  c.translate(0,8);drawInfantry({face:1},0,0)
 }else{
  let [a,b]=({goblin:['#618930','#a9dc4d'],wolf:['#954223','#ee8942'],guard:['#505269','#b0aebe'],wisp:['#7844b9','#d79aff'],ogre:['#972939','#eb5454']})[type]
  box(-6,1,13,8,ink);box(-5,2,11,5,a);box(-1,7,3,2,'#486031')
  if(type==='wolf'||type==='ogre'||type==='goblin'){
   for(let j=0;j<4;j++)box(-9+j,-9+j,19-j*2,2,type==='ogre'?gold:b)
  }
  box(-7,-7,15,9,ink);box(-5,-9,11,3,ink);box(-6,-6,13,7,a);box(-4,-8,9,5,b);box(-6,-6,12,3,b)
  box(-4,-3,10,4,ink);box(-2,-2,2,2,gold);box(3,-2,2,2,gold)
  if(type==='guard'){
   box(-7,1,7,7,ink);box(-6,2,5,5,a);box(-4,2,1,5,gold)
   box(8,-7,3,12,ink);box(8,-6,2,9,b);box(6,2,7,2,gold)
   box(-1,-12,4,7,a);box(-4,-12,6,3,a)
  }
 }
 c.restore()
}
// Use the same full-detail source for the loadout, shop and battlefield.
const spriteCache=new Map()
let updatedEnemies=false
let updatedDefenders=false
let updatedTowers=false
function useTowerArt(enabled){updatedTowers=!!enabled}
function useDefenderArt(enabled){updatedDefenders=!!enabled}
function useEnemyArt(enabled){updatedEnemies=!!enabled}
function artwork(name,level=1,frame=0){
 if(updatedTowers&&towers.includes(name))return TowerArt.draw(name,level,frame)
 if(updatedEnemies&&EnemyArt.has(name))return EnemyArt.draw(name)
 const key=name+':'+level+(updatedDefenders&&heroes.includes(name)?':new':'')
 if(!spriteCache.has(key)){
  const size=towers.includes(name)?38:heroes.includes(name)?34:28
  const el=canvas(size),old=c
  c=el.getContext('2d')
  sprite(name,size/2,size/2,level)
  c=old
  spriteCache.set(key,el)
 }
 return spriteCache.get(key)
}
function icon(name,level=1){
 const el=artwork(name,level)
 return '<i><img alt="" width="100%" style="image-rendering:pixelated" src="'+el.toDataURL()+'"></i>'
}
// Centre on a physical pixel so moving sprites keep the same sampling grid.
function blit(el,x,y,scale=1){
 const {a:density,d:vertical}=c.getTransform()
 const size=Math.round(el.width*scale*density)
 c.save()
 c.resetTransform()
 c.drawImage(el,Math.round(x*density-size/2),Math.round(y*vertical-size/2),size,size)
 c.restore()
}
let animationBuffer
function animatedSprite(x,y,paint,scale=1){
 // Extra samples preserve the edges of rotating swords and bows.
 animationBuffer??=canvas(128)
 const old=c
 c=animationBuffer.getContext('2d')
 c.clearRect(0,0,128,128)
 c.save();c.scale(2,2);c.translate(32,32)
 paint()
 c.restore()
 c=old
 blit(animationBuffer,x,y,.5*scale)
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
// Cache each tree size once, but keep individual trunk positions for depth sorting.
function scenery(w,h,paint){
 const old=c,el=canvas(w,h)
 c=el.getContext('2d')
 paint()
 c=old
 return el
}
function paintScene(trees,actors){
 // Merge the pre-sorted forest with this frame's units and build sites.
 let i=0
 for(const actor of actors.sort((a,b)=>a.depth-b.depth)){
  while(i<trees.length&&trees[i].depth<=actor.depth)trees[i++].paint()
  actor.paint()
 }
 while(i<trees.length)trees[i++].paint()
}
const terrainPainters=new Map()
function registerTerrain(kind,paint){terrainPainters.set(kind,paint)}
function woodland({w,h,scale,terrain,rand,road,distance,pads,flags,cx,cy,largeKeep}){
 box(0,0,w,h,'#82bd4c')
 for(let j=0;j<1800;j++)oval(rand(w),rand(h),3+rand(10),2+rand(5),['#8bc451','#77b547','#85be49'][rand(3)])
 for(let j=0;j<4200;j++){
  let x=rand(w),y=rand(h)
  box(x,y,2,1,j%2?'#659e3e':'#a4d45c')
  if(j%5===0)box(x+2,y-2,1,3,'#639e38')
 }
 const river=y=>{
  const {x,bends:[[a,b],[d,e]]}=terrain.river
  return Math.round(scale*(x+a*Math.sin(y/scale/b)+d*Math.cos(y/scale/e)))
 }
 if(terrain.river)for(let y=0;y<h;y++){
  let x=river(y)
  ;['#56883a','#b59153','#256b93','#289fcd','#44c4da'].forEach((color,j)=>box(x-20+j*2,y,41-j*4,1,color))
  box(x-15+rand(24),y,rand(6)+2,1,y%5?'#62d8df':'#cbf9ee')
 }
 road(17,1,'#639638');road(15,1,'#ae743e');road(14,0,'#d99954');road(12,0,'#f1c277')
 const objects=[]
 for(let j=0;j<6500;j++){
  let x=rand(w),y=rand(h),d=distance(x,y)
  if(d<15){
   const size=rand(3)+1,depth=rand(2)+1
   if(d>11||j%3)box(x,y,size,depth,d>11?'#e4ac62':j%2?'#facf85':'#e6b269')
   continue
  }
  if(flags.some(([a,b])=>Math.abs(x-a)<22&&Math.abs(y-b+24)<20))continue
  if(Math.abs(x-cx)<30&&Math.abs(y-cy+20)<32)continue
  if(largeKeep&&Math.abs(x-cx)<52&&y>cy-86&&y<cy+43)continue
  const glade=terrain.glade
  if(glade&&x>glade.left*scale&&x<glade.right*scale&&y>glade.top*scale&&y<glade.bottom*scale)continue
  if((terrain.river&&Math.abs(x-river(y))<21)||d<22||pads.some(([a,b])=>Math.hypot(a-x,b-y)<22))continue
  if(y<34||y>h-29||x<31||x>w-29||j<115){
   if(distance(x,y-10)<26||pads.some(([a,b])=>Math.hypot(a-x,b-y+10)<23))continue
   if(!objects.some(([a,b])=>Math.abs(x-a)<12&&Math.abs(y-b)<10))objects.push([x,y])
  }else if(j%21===0){
   oval(x,y,4,2,'#598b36');oval(x,y-2,3,2,'#868478');box(x-2,y-4,4,2,'#cdc5a0')
  }else if(j%8===0){
   box(x,y,2,3,'#558331');box(x,y,2,2,j%3?'#ffea67':'#fff6d8');box(x+3,y-2,2,2,j%3?'#ffd64a':'#fc9293')
  }
 }
 const trees=objects.sort((a,b)=>a[1]-b[1]).map(([x,y])=>({x,y:y+8,size:8+rand(6)}))
 const pines=new Map()
 const forest=trees.map(({x,y,size})=>{
  if(!pines.has(size))pines.set(size,scenery(29,34,()=>tree(14,29,size)))
  const image=pines.get(size)
  return {depth:y/scale,paint:()=>c.drawImage(image,(x-14)/scale,(y-29)/scale,29/scale,34/scale)}
 })
 function bridge(bx,by){
  box(bx-26,by-14,53,32,'#563423')
  for(let j=-25;j<26;j+=5){
   box(bx+j,by-13,4,29,'#bb7237');box(bx+j,by-12,3,26,'#e59c4d')
   box(bx+j+1,by-10+rand(12),1,3+rand(6),'#cf833b')
  }
  for(let dy of [-14,13]){
   box(bx-27,by+dy,55,3,'#753e20');box(bx-27,by+dy,55,1,'#facc75')
   for(let j=-25;j<=25;j+=25){box(bx+j-2,by+dy-3,5,7,'#593721');box(bx+j-1,by+dy-3,3,3,'#ffd57a')}
  }
 }
 for(const {y} of terrain.bridges){
  const row=Math.round(y*scale)
  bridge(river(row),row)
 }
 return forest
}
function landscape({width,height,routes,entrances,keep,pads:sites,terrain,random},paintKeep){
 // One terrain pixel is about the same size as a tower pixel on desktop.
 const scale=1.35,w=Math.round(width*scale),h=Math.round(height*scale)
 const grid=p=>p.map(n=>Math.round(n*scale))
 const roads=routes.map(route=>route.map(grid)),pads=sites.map(grid)
 // Let each biome paint its own road surface beneath the gate. This last
 // stretch belongs to the scenery only, beyond the combat endpoint.
 if(paintKeep)roads[0].push(grid(keep))
 const flags=entrances.map(entry=>grid(entry.flag))
 const el=canvas(w,h);c=el.getContext('2d')
 const rand=n=>Math.floor(random()*n)
 function road(r,dy,color){
  for(const route of roads)route.forEach(([x,y],j)=>{
   oval(x,y+dy,r,r,color)
   if(j){
    const [a,b]=route[j-1]
    if(a===x)box(x-r,Math.min(y,b)+dy,2*r+1,Math.abs(y-b),color)
    else if(b===y)box(Math.min(x,a),y+dy-r,Math.abs(x-a),2*r+1,color)
    else{
     // Fill the sloping strip one pixel row at a time. The endpoint
     // discs above round the joins without widening diagonal roads.
     const slope=(x-a)/(y-b),half=r*Math.hypot(1,slope)
     for(let row=Math.min(b,y)-r;row<=Math.max(b,y)+r;row++){
      const mid=a+(row-b)*slope
      const start=a-(row-b)/slope,end=x-(row-y)/slope
      const left=Math.ceil(Math.max(mid-half,Math.min(start,end)))
      const right=Math.floor(Math.min(mid+half,Math.max(start,end)))
      if(right>=left)box(left,row+dy,right-left+1,1,color)
     }
    }
   }
  })
 }
 function distance(x,y){
  let d=Infinity
  for(const route of roads)for(let j=1;j<route.length;j++){
   let [a,b]=route[j-1],[u,v]=route[j]
   if(a!==u&&b!==v){
    const p=[x,y]
    d=Math.min(d,dist(p,GameMap.project(route[j-1],route[j],p)))
    continue
   }
   d=Math.min(d,Math.hypot(Math.max(0,Math.min(a,u)-x,x-Math.max(a,u)),Math.max(0,Math.min(b,v)-y,y-Math.max(b,v))))
  }
  return d
 }
 const [cx,cy]=grid(keep)
 const paint=terrainPainters.get(terrain.kind)??woodland
 el.trees=paint({w,h,scale,grid,terrain,rand,box,oval,road,distance,pads,flags,cx,cy,largeKeep:!!paintKeep})??[]
 for(const [x,y] of flags)flag(x,y-31,red)
 if(!paintKeep)oval(cx,cy+8,22,8,'#567537')
 c.save();c.translate(cx,cy)
 if(paintKeep)paintKeep(c)
 else{
  turret(0,-4,'keep');flag(-2,-39,blue);turret(-8,5,'keep');turret(7,5,'keep')
  oval(0,1,5,6,ink);box(-5,0,11,7,ink)
 }
 c.restore()
 const pad=scenery(29,26,()=>{
  const x=14,y=12
  oval(x,y+2,14,11,'#506735');oval(x,y,13,11,'#645849');oval(x,y-1,12,10,'#fff1c0');oval(x,y,11,9,'#c3ae88');oval(x,y-1,10,8,'#978563')
  box(x-5,y-2,11,3,'#fff6cf');box(x-1,y-6,3,11,'#fff6cf')
 })
 el.drawPad=i=>c.drawImage(pad,(pads[i][0]-14)/scale,(pads[i][1]-12)/scale,29/scale,26/scale)
 return el
}


function drawSoldier(u,g,j,scale,reduce){
 const time=g.time
 const [x,y]=u.p
 if(updatedDefenders){
  const target=u.target==null?null:g.mobs.find(m=>m.key===u.target)
  const [tx,ty]=target?.p??g.pads[j]
  const dir=DefenderArt.facing(tx-x,ty-y)
  const frame=reduce?0:Math.floor(time*(u.moving?12:4))&3
  const attack=u.hold&&u.cool>.36?{duration:.29,left:u.cool-.36,aim:u.angle,face:u.face}:null
  oval(x,y+2,Math.round(6*scale),2,'#41292066')
  animatedSprite(x,y+2-6*scale,()=>DefenderArt.paint(c,'soldier',dir,frame,attack,u.moving),.6*scale)
  return
 }
 const stride=u.moving?Math.sin(time*24):0
 const swing=u.hold?Math.max(0,(u.cool-.36)/.29):0
 oval(x,y+2,Math.round(6*scale),2,'#41292066')
 animatedSprite(x,y-Math.abs(stride),()=>drawInfantry(u,stride,swing),scale)
}
function drawInfantry(u,stride,swing){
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
}
function drawMeteor(f,age){
 const [x,y]=f.p
 if(age<0){
  const t=1+age/f.flight
  const h=(y+24)*(1-t*t)
  const dx=(x>315?-1:1)*Math.max(60,y*.48)*(1-t)
  const ax=x+dx,ay=y-h
  oval(x,y,Math.round(4+10*t),Math.round(2+4*t),'#391c23aa')
  c.strokeStyle='#ffdf78';c.setLineDash([4,3])
  c.beginPath();c.arc(x,y,f.r,0,Math.PI*2);c.stroke();c.setLineDash([])
  const angle=Math.atan2(-2*t*(y+24),(x>315?-1:1)*Math.max(60,y*.48))
  c.translate(ax,ay);c.rotate(angle)
  for(let i=14;i>0;i--){
   const w=12-Math.floor(i*.75)
   oval(i*3,Math.round(Math.sin(i+t*28)*2),w,w,'#ff481fbb')
   oval(i*3,0,Math.max(1,w-3),Math.max(1,w-3),'#ffb32c')
  }
  for(let i=0;i<22;i++){
   const z=(i*.618+t*2)%1
   box(z*53,Math.sin(42*i)*(10+z*8),2,2,i%2?gold:'#ff6523')
  }
  c.rotate(Math.PI/4);c.scale(1.3,1.3)
  sprite('meteor',5,-5)
  return
 }
 const t=age/.75
 c.translate(x,y)
 const radius=f.r*(1-(1-t)**4)
 c.globalAlpha=(1-t)**2
 oval(0,0,Math.round(radius),Math.round(radius),'#ff6428aa')
 c.strokeStyle='#fff29e';c.lineWidth=3*(1-t)
 c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke()
 for(let i=0;i<17;i++){
  const a=i*2.4,d=radius*(.22+.05*(i%10))
  const px=Math.cos(a)*d,py=Math.sin(a)*d-18*t
  const size=Math.ceil((10+i%7)*(1-t))
  c.globalAlpha=Math.min(1,(1-t)*1.7)
  oval(px,py,size,size,t>.52?'#594448':'#e84521')
  oval(px,py-2,Math.max(1,size-2),Math.max(1,size-2),t>.43?'#917269':'#ff9b19')
  if(t<.38)oval(px,py,Math.ceil(size*.65),Math.ceil(size*.65),'#fff18a')
 }
 for(let i=0;i<40;i++){
  const a=i*2.4,d=t*(28+i%11*5)
  box(Math.cos(a)*d,Math.sin(a)*d-95*t*(1-t),2,2,i%3?'#fff596':'#ff691c')
 }
}
function drawVolley(f,age,mobs){
 const [x,y]=f.p
 function arrow(px,py,elapsed){
  if(elapsed<-.41||elapsed>.38)return
  const h=Math.max(0,-elapsed)*680
  c.save()
  c.globalAlpha=Math.min(1,(.38-elapsed)*5)
  if(h<40)oval(px,py,3,1,'#34253388')
  c.translate(Math.round(px+h*.24),Math.round(py-h))
  c.rotate(.235)
  if(h>0)box(0,-29,1,17,'#fff9cb99')
  box(-1,-15,3,14,ink);box(0,-14,1,12,'#ffca69')
  for(let i=0;i<3;i++){
   box(i-2,-16+i,5-2*i,2,i===0?'#35ae87':'#a6ffda')
   box(i-2,-3+i,5-2*i,1,ink)
  }
  box(0,-3,1,2,'#eafaff')
  c.restore()
 }
 // Stagger the surrounding shower. Arrows aimed at enemies land together.
 for(let i=0;i<42;i++){
  const a=i*2.4,d=f.r*Math.sqrt((i+.5)/42)
  arrow(x+Math.cos(a)*d,y+Math.sin(a)*d,age+.1-(i*17%42)*.0105)
 }
 const targets=f.targets??mobs.filter(m=>dist(m.p,f.p)<=f.r).map(m=>m.p)
 for(const [tx,ty] of targets)arrow(tx,ty-4,age)
}
// Rebuild identical fractures and particle paths on each frame, including after a save.
function drawFaults(f,terrain,still,{width,height}){
 const [x,y]=f.p,age=f.duration-f.left
 const random=GameMap.seed(1+Math.round(x)*261+Math.round(y))
 const strength=still?0:Math.max(0,1-age/.52)
 const dx=Math.round(4*strength*Math.sin(age*83))
 const dy=Math.round(3*strength*Math.cos(age*61))
 c.save()
 if(dx||dy){
  c.save()
  c.beginPath();c.arc(x,y,f.r+3,0,Math.PI*2);c.clip()
  c.drawImage(terrain,dx,dy,width,height)
  c.restore()
 }
 c.translate(x+dx,y+dy)
 c.globalAlpha=Math.min(1,f.left/.36)
 const extent=Math.min(1,age/.21)
 function fissure(a,b,angle,length,width,growth){
  c.beginPath();c.moveTo(a,b)
  for(let i=0;i<length;i++){
   if(i%5===0)angle+=(random()-.5)*.9
   a+=Math.cos(angle);b+=Math.sin(angle)
   if(i<length*growth)c.lineTo(Math.round(a),Math.round(b))
  }
  c.lineWidth=width+1.5;c.strokeStyle='#efbd78';c.stroke()
  c.lineWidth=width;c.strokeStyle='#39272b';c.stroke()
  return [a,b]
 }
 for(let i=0;i<9;i++){
  const angle=i*2*Math.PI/9+random()*.32
  // Generate full paths even while growing so the random sequence stays stable.
  const length=f.r*(.78+random()*.22)
  const forkAngle=angle+(i%2?1:-1)*(.6+random()*.6)
  const first=fissure(0,0,angle,length*.48,3,extent*2)
  fissure(...first,angle,length*.52,2,extent*2-1)
  fissure(...first,forkAngle,length*.36,1,extent*2-1)
 }
 oval(0,0,6,4,'#34222a')
 c.restore()
}
function drawDebris(f){
 const age=f.duration-f.left
 const random=GameMap.seed(921)
 const targets=f.targets||[]
 c.save()
 for(let i=0;i<42+targets.length*4;i++){
  const angle=i*2.4,cos=Math.cos(angle),sin=Math.sin(angle)
  const [x,y]=i<42?f.p:targets[(i-42)%targets.length]
  const r=i<42?random()*f.r*.83:6+random()*5
  const start=random()*.14
  const t=(age-start)/(.43+random()*.39)
  const spread=6+random()*16,height=10+random()*32
  const size=1+Math.floor(random()*4)
  if(t<0)continue
  const px=x+cos*(r+spread*Math.min(t,1)),py=y+sin*(r+spread*Math.min(t,1))
  if(t<1){
   const h=4*height*t*(1-t)
   c.globalAlpha=1
   oval(px,py,size,1,'#35232a66')
   c.save()
   c.translate(Math.round(px),Math.round(py-h));c.rotate(angle+t*6)
   box(-size,-size,2*size,2*size,'#392e34')
   box(1-size,1-size,2*size-1,2*size-2,i%2?'#986749':'#756057')
   box(1-size,-size,size+1,1,'#ffe3ab')
   c.restore()
  }
  // Dust at lift-off and a smaller puff when the rock lands.
  const dust=t<1?t:t-1
  if(dust<.45){
   c.globalAlpha=.6*(1-dust/.45)*Math.min(1,f.left/.18)
   const w=Math.round((t<1?5:3)+dust*6)
   oval(px,py-12*dust,w,Math.round(w*.7),'#ffdda1')
  }
 }
 c.restore()
}
function drawAttack(f,mobs,scales){
 let [x,y]=f.p
 // Scale launch points around the sprite's feet without changing flight time.
 if(f.base){
  const s=f.hero?scales.hero:scales.tower
  x=f.base[0]+(x-f.base[0])*s
  y=f.base[1]+4+(y-f.base[1]-4)*s
 }
 const t=1-f.left/f.duration
 if(f.kind==='slam')drawDebris(f)
 else if(f.flight){
  c.save()
  const age=f.duration-f.left-f.flight
  if(f.kind==='meteor')drawMeteor(f,age)
  else drawVolley(f,age,mobs)
  c.restore()
 }else if(f.kind==='arrow'){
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

function createRenderer(map,towerPreview){
let towerFrame=0
function ring(p,r,color){
 c.beginPath();c.arc(...p,r,0,Math.PI*2);c.fillStyle=color+'33';c.fill();c.strokeStyle=color;c.stroke()
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const spriteScale={tower:1,hero:1,enemy:.75}
let worldWidth,worldHeight
function resizeMap(){
 if(!worldWidth)return
 const cssWidth=map.getBoundingClientRect().width
 const width=Math.round(cssWidth*devicePixelRatio)
 if(!width)return
 const style=getComputedStyle(map)
 const iconScale=(kind,id)=>parseFloat(style.getPropertyValue('--'+kind+'-size'))*worldWidth/cssWidth/artwork(id).width
 spriteScale.tower=Math.min(1,iconScale('tower','archer'))
 spriteScale.hero=Math.min(1,iconScale('hero','knight'))
 spriteScale.enemy=Math.min(.75,iconScale('enemy','goblin'))
 const height=Math.round(width*worldHeight/worldWidth)
 if(map.width===width&&map.height===height)return
 map.width=width
 map.height=height
}
new ResizeObserver(resizeMap).observe(map)
window.addEventListener('resize',resizeMap)
function draw(g,terrain,selection,hover,aim,paused=false){
 if(updatedTowers&&!paused)towerFrame=Math.floor(performance.now()/170)&7
 if(terrain.siege)g=terrain.siege.update(paused)
 if(worldWidth!==g.width||worldHeight!==g.height){
  worldWidth=g.width
  worldHeight=g.height
  map.style.aspectRatio=worldWidth+'/'+worldHeight
  resizeMap()
 }
 const {units,spells}=GameConfig.forGame(g)
 c=map.getContext('2d')
 c.setTransform(map.width/worldWidth,0,0,map.height/worldHeight,0,0)
 c.imageSmoothingEnabled=false
 c.drawImage(terrain,0,0,worldWidth,worldHeight)
 terrain.siege?.paint(c,reducedMotion.matches,spriteScale.enemy)
 for(const f of g.fx??[])if(f.kind==='slam')drawFaults(f,terrain,reducedMotion.matches,g)
 const j=typeof selection==='number'?selection:hover
 if(aim&&spells.includes(selection))ring(aim,stats(g,selection).reach,'#ffed99')
 else if(g.pads[j]){
  const t=g.buildings[j],id=j===g.spot?g.hero:t?.id||selection
  if(units[id])ring(g.pads[j],stats(g,id,t?.level).reach,'#fff7c6')
  ring(g.pads[j],12,'#ffe58b')
 }
 // Depth follows ground contact, never the animated head or health bar.
 const actors=g.pads.map(([x,y],i)=>({depth:y,paint(){
  terrain.drawPad(i)
  const t=g.buildings[i]
  if(t){
   oval(x,y,7,5,'#88765b')
   const frame=reducedMotion.matches?0:(towerFrame+i*3)&7
   const sprite=towerPreview?.draw(t.id,t.level)??artwork(t.id,t.level,frame)
   blit(sprite,x,y+4-16*spriteScale.tower,spriteScale.tower)
   if(towerPreview?.markers??!updatedTowers)drawTowerLevel(x,y,t.level)
  }else if(i===g.spot)drawHero(g,spriteScale.hero,reducedMotion.matches)
 }}))
 for(const m of g.mobs)actors.push({depth:m.p[1],paint(){
  const [x,y]=m.p
  const approach=m.approach??0
  const species=m.id.replace(/^elite_/,'')
  const large=species==='ogre'||species==='golem'
  const size=large?1.3/.75*(1-.25*approach**2):1
  const eliteScale=species===m.id||m.dismounted?1:species==='berserker'?1.35:1.16
  const s=spriteScale.enemy*size*eliteScale
  const feet=y+3-7*approach**4
  const cy=updatedEnemies?feet-12*s:y-4+Math.sin(m.progress*.52)
  oval(x,feet-1,Math.round(9*s),3,'#36292369')
  if(updatedEnemies){
   const frame=reducedMotion.matches?0:enemyFrame(m,g.time,species)
   const facing=m.eta<.19?'up':EnemyArt.facing(g.route,m.progress)
   blit(EnemyArt.draw(m.dismounted?species:m.id,frame,facing,m.flash>0,m.berserk),x,cy,s)
  }else blit(artwork(m.id),x,cy,s)
  const w=15*s
  const top=cy-w-(updatedEnemies?s:0)
  box(x-w/2,top,w,3*s,ink)
  box(x-w/2+s,top+s,Math.ceil(13*m.hp/m.max)*s,s,m.flash>0?'white':red)
 }})
 g.buildings.forEach((tower,j)=>{
  for(const u of tower?.squad||[]){
   if(dist(u.p,g.pads[j])>2)actors.push({depth:u.p[1],paint:()=>drawSoldier(u,g,j,spriteScale.hero,reducedMotion.matches)})
  }
 })
 paintScene(terrain.trees,actors)
 for(const f of g.fx??[])drawAttack(f,g.mobs,spriteScale)
}

 return draw
}
function enemyFrame(m,time,id=m.id){
 if(id==='bat')return Math.floor(time*10+(m.key??0))&3
 if(id==='wisp')return Math.floor(time*6+(m.key??0))&3
 return Math.floor(m.progress/(id==='ogre'||id==='golem'||m.id==='elite_berserker'&&!m.dismounted?4:3))&3
}
return {createRenderer,landscape,registerTerrain,icon,gold,paintScene,useEnemyArt,useDefenderArt,useTowerArt}
})()
