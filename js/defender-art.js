// Defender coordinates are relative to the body centre, with feet at y=10.
// Paint the equipment separately so it can follow a target between poses.
const DefenderArt=(()=>{
 const ink='#1b1c35'
 const metal={x:ink,m:'#414769',s:'#7783a1',t:'#b2c6da',u:'#eefaff',w:'#fff9db',
  y:'#ffd455',o:'#cf8032',b:'#613638',l:'#ac5938',p:'#f7ae67',a:'#ffe0a0'}
 const cloth={
  knight:{d:'#172d76',c:'#225acc',v:'#3f98ff',h:'#9cefff'},
  ranger:{d:'#123e39',c:'#137454',v:'#39b660',h:'#adfa88'},
  mage:{d:'#462278',c:'#7335ad',v:'#b064ef',h:'#f2bbff'},
  soldier:{d:'#7c203e',c:'#c52d3e',v:'#fe6353',h:'#fff4ce'}
 }
 function facing(dx,dy){
  return Math.abs(dy)>Math.abs(dx)?(dy<0?'up':'down'):(dx<0?'left':'right')
 }
 function paint(ctx,id,direction,frame,attack,walking=false){
  const palette={...metal,...cloth[id]}
  const knight=id==='knight',soldier=id==='soldier',mage=id==='mage'
  const back=direction==='up',side=direction==='right'||direction==='left'
  const step=[0,1,0,-1][frame],rise=frame===1?1:0
  const t=attack?1-attack.left/attack.duration:0
  const recoil=Math.sin(Math.min(1,t*2)*Math.PI)
  const aim=attack&&!side&&attack.face<0?Math.sign(attack.aim)*Math.PI-attack.aim:attack?.aim??0
  function stamp(x,y,pattern){
   for(const row of pattern.split('/')){
    for(let i=0;i<row.length;i++){
     if(row[i]==='.')continue
     ctx.fillStyle=palette[row[i]]
     ctx.fillRect(x+i,y,1,1)
    }
    y++
   }
  }
  function weapon(){
   ctx.save()
   if(!attack||side||mage||(id==='ranger'&&!back)){
    // Join the weapon hand to the shoulder, including behind the cloak.
    stamp(5,-2,knight||soldier?
     '.xxxxx/xtttssx/xssmmmx/.xmmsssx/..xxttsx/...xxxxx':
     '.xxxxx/xvvcccx/xccdddcx/.xddcccx/..xxxxxx')
   }
   if(knight||soldier){
    const age=attack?attack.duration-attack.left:0
    const sweep=Math.max(0,Math.min(1,(age-(soldier?0:.065))/(soldier ? .14 : .15)))
    const angle=aim+Math.PI/2+(sweep-.5)*2.5
    const motion=attack?Math.min(1,soldier?1:age/.06,(1-t)*3):0
    ctx.translate(attack&&!side?3:11,back&&attack?-8:3)
    if(knight&&sweep>0&&sweep<1){
     for(let j=0;j<22;j++){
      const a=angle-j*.065
      ctx.fillStyle=j<9?'#ffffff':'#75dcffbb'
      ctx.fillRect(Math.round(Math.sin(a)*16),Math.round(-Math.cos(a)*16),3,3)
     }
    }
    ctx.rotate(angle*motion)
    stamp(-2,-18,'..x/.xux/xuhsx/xuhsx/xuhsx/xuhsx/xuhsx/xuhsx/xuhsx/xuhsx/xuhsx/xuhsx/xuhsx/xutsx/xxxxx')
    stamp(-4,-5,'x..xxx..x/xyywwwyyx/.xoyhyox/..xxxxx/...xbx/..xutx/..xssx/...xx/...xyx')
   }else if(mage){
    ctx.translate(12,2)
    ctx.rotate(recoil*.26)
    stamp(-1,-12,'xyx/xyx/xox/xyx/xox/xyx/xox/xyx/xox/xyx/xox/xyx/xox/xyx/xox/xyx/xox/xyx/xox/xxx')
    stamp(-4,-18,'....x/...xhx/..xhwhx/.xhwvhvx/.xhvvcvx/xyxvcvxyx/.xyxcxyx/..xyyyx/...xox')
    stamp(-2,-1,'xxxx/xapx/xppx/xxxx')
    if(attack)for(let i=0;i<8;i++){
     const angle=i*Math.PI/4+t*5
     stamp(Math.round(Math.cos(angle)*7),-14+Math.round(Math.sin(angle)*7),'hh/hw')
    }
   }else if(direction==='down'){
    // Facing the viewer, the bow stays upright. Only the string and
    // foreshortened arrow move towards the camera on release.
    const age=attack?t*attack.duration:0
    const draw=Math.min(1,age/.14)
    const release=Math.min(1,Math.max(0,(age-.14)/.05))
    const ready=Math.min(1,Math.max(0,(t-.55)/.45))
    const pull=Math.round(4+3*draw-7*release+4*ready)
    const grip=10-Math.round(2*draw*(1-ready))
    const hand=grip-3-pull
    for(let j=-10;j<=10;j++){
     const bend=Math.round(4*(j/10)**2)
     stamp(grip-3-Math.round(pull*(1-Math.abs(j)/10)),j+1,'t')
     stamp(grip-bend-1,j+1,Math.abs(j)>7?'xyox':Math.abs(j)<3?'xlbx':'xpyx')
    }
    stamp(grip-1,2,'xxxx/xapx/xlbx/xxxx')
    stamp(hand-1,0,'xxxx/xapx/xlbx/xxxx')
    if(!release||ready>.65){
     for(let x=hand+1;x<grip;x++)stamp(x,1,'w')
     stamp(grip-3,0,'xxxxx/xuuux/.xux/..x')
    }
   }else{
    ctx.translate(attack&&!side?1:9-recoil*2,back&&attack?-15:1)
    ctx.rotate(attack?aim:0)
    const pull=attack?Math.round(9*Math.min(1,t*1.4)):9
    for(let j=-11;j<=11;j++){
     const offset=4-Math.round(j*j*.055)
     stamp(-2-Math.round(pull*(1-Math.abs(j)/11)),j,'t')
     stamp(offset-1,j,Math.abs(j)>8?'xyox':Math.abs(j)<3?'xlbx':'xpyx')
    }
    if(pull>3){
     stamp(-pull-2,0,'wwwwwwwwwwwwwwww')
     stamp(10-pull,-2,'..x/..ux/..uux/..ux/..x')
    }
    stamp(-pull-3,-1,'xxxx/xapx/xlbx/xxxx')
   }
   ctx.restore()
  }
  ctx.save()
  if(direction==='left')ctx.scale(-1,1)
  if(back)weapon()
  if(!back&&!soldier){
   for(let j=0;j<13;j++){
    const edge=-7-Math.floor(j*.36)+Math.round(step*j/9)
    stamp(edge,j-3,j===12?'xxxxxx.xx':'xvcddcddx')
   }
  }
  for(const leg of [-1,1]){
   const x=-2+leg*(side?2:3)+(walking?leg*step*2:0)
   const y=5-(walking&&leg*step>0?2:0)
   stamp(x,y,knight||soldier?'xxxx/xsmx/xtsx/xssxx/xtttx/xxxxx':'xxxx/xlbx/xbbx/xllxx/xbbbx/xxxxx')
  }
  ctx.translate(0,rise+Math.round(recoil))
  stamp(-7,-4,'.xxxxxxxxxxxx./xuttccccccsttx/xtsxvyhhyvxsxx/xsmxcyyyycxsmx/.xxxcvyyvcxxx/..xcvccccdcx/..xccdcdddcx/..xoolyyloox/..xbbxyyxbbx/..xvvccccddx/..xccddcdddx/..xxxxxxxxxx')
  if(mage){
   stamp(-8,3,'..xyocddcccoyx/..xvcvcdcvccdx/.xvcvcddyvcccdx/.xcvccdyoyccddx/xhvvccddydddccdx/xyyyyyyoooyyyyox/xxxxxxxxxxxxxxxx')
   if(!back)stamp(-8,0,'..xxxx/.xhvvx/xvcycx/xcaxx/xppx/xxx')
  }
  if(back){
   stamp(-8,-4,'..xxxxxxxxxxxx/.xyvvvvhhvvvcox/.xhvvcvccvvcddx/.xvvcvccccvccdx/.xvcccyyyccvcdx/.xvccywywycccdx/.xcccoyyyooccdx/xvvccdyoyddcccdx/xvccccdydccdccdx/xvcdcccdccdccddx/xccdccdcdcddcddx/xccddccdcdddcdx/xyooyyooyooyyox/xxxxxxxxxxxxxxx')
  }
  if(knight){
   // Gold-trimmed great helm with a swept blue plume.
   stamp((side?-12:-9)+step,-19,'....xxxxxxxxxx/..xxhhvvvvvvccx/.xhvvccccccccdcx/xhvccxxxxxxdcddx/xvdcx......xyyox/xdxx.......xxxx')
   stamp(-8,-14,'....xxxxxxxx/...xuuuyytttx/..xuuuuyytttsx/.xuutttyytttssx/xuttsssyyssstssx/xyyyyyyyyyyyyyox')
   if(back)stamp(-8,-8,'xttssssyysssssmx/xssssssyyssssmmx/xmsmmmmssmmmmmmx/xmssssssssssssmx/.xmmssssssmmmmx/..xxxxxxxxxxxx')
   else if(side)stamp(-8,-8,'xttssttmxxxxxxxxx/xssmmtssxxxhhhhxx/xsmmmtssxxxxxxxxx/xmmsmsmststutstx/.xmmsmmststststx/..xxxxxmssssssx/.......xxxxxxx')
   else stamp(-8,-8,'xmsxxxxxxxxxxsmx/xstxhhhxxhhhxtsx/xmsxxxxxxxxxxsmx/.xtststuutststx/.xmssmsuussmsmx/..xmmmmttmmmmx/...xxxxxxxxxx')
  }else if(soldier){
   stamp(-8,-12,'.....xxxxxx/...xxttuuusxx/..xtuuuuttttsx/.xuutttssttssmx/.xttsssmsssmssx/xuuuuuuuuuttttsx/xssssssssssmmmmx')
   stamp(-7,-5,back?'xmtttttttssmmx/xssssssssssmmx/xmmmmmmmmmmmmx/.xxxxxxxxxxxx':side?
    'xmttssmmxxxxxxx/xmttssmmxxwwxxx/xmsmsmmxxxxxx/.xxxxxxccdddx/......xxxxxx':
    'xssxxxxxxxxssx/xmsxwwxxwwxsmx/xmmxxxxxxxxmmx/.xxvvcccccdxx/...xxxxxxxx')
   stamp(-3+step,-16,'.xxxxx/xvvcccx/xccddx/.xxox/..xxx')
  }else if(mage){
   stamp(-7,-10,back?'..xxxxxxxxxx/.xvvccccccddx/xvccccccccdddx/xcddccccccdddx/xcdcccccccdddx/xddcccccdddddx/.xddddddddddx/..xxxxxxxxxx':side?
    '..xxxxxxxxxx/.xvvccccccddx/xvccccccccxxxx/xcddccccdxxxxxx/xcdccccdxxhhxxx/xddcccdxxxxapx/.xddcdxtwwwwwx/..xxxxstuwuwtx/......xstuutx/.......xtwtx/........xxx':
    '..xxxxxxxxxx/.xvvccccccddx/xvccccccccccdx/xccxxxxxxxxccx/xcdxhhxxhhxdcx/xddxxxppxxxddx/.xtwwwaaawwwtx/..xtutwwtuttx/...xtuwwuttx/....xtwttx/.....xxxx')
   stamp(-10,-20,'...xxxxxxxx/....xhvccccxx/.....xhvcccvvx/......xvvcccvcx/.....xhvccyccddx/....xvvccwwwcdddx/...xhvvccccccdddx/...xoyyyyyyyyyyox/..xvvvcccyyyccdddx/xxhhvvvvvywyvvccddxx/xccccccccoyocccccddx/.xxxxxxxxxxxxxxxxxx')
  }else{
   stamp(-9,-15,'......xxxxxxxx/...xxxhhvvvvccx/..xhvvvcccccccdx/.xhvvcvvvvvvvccdx/xhvvcvhvhhhhvvccdx/xvvccvvcccccvcdddx')
   stamp(-9,-9,back?'xvcccccccccccccddx/xcvccvvccccccddcdx/xccvcccccccddccddx/xddcccccccddcddddx/.xddccccdddcddddx/..xddddddddddddx/....xxxxxxxxxx':side?
    'xvccccccccccxxxxxx/xcvccvvcccdxxxxxxx/xccvcccccdxxhhhxxx/xddcccccdxxxxxxpx/.xddcccdxvvvcccdx/..xddddxccccdddx/....xxxxxxxxxxx':
    'xvccccxxxxxxxxccdx/xcvccxxxxxxxxxxcdx/xcccdxxhhxxhhxxddx/xddcdxxxxxxxxxxddx/.xddxvvccvvvcccdx/..xdxccccccddddx/....xxxxxxxxxx')
   stamp(-13+step,-18,'xxxxx/xwyyyxx/.xoyyyyx/..xoyooxx/...xxxoyx/......xox/.......xx')
   stamp(-9,side?-1:-2,'..xxx/.xllbx/xllbbx/xbbbx/.xxx')
  }
  if(knight||soldier){
   const x=back?5:side?-7:-13
   if(soldier)stamp(x,-2,'.xxxxxxx/xyyyyyyox/xyvwwwcox/xyccwccox/xycwwwcox/.yccwcox/.xycccox/..xyyox/...xxx')
   else stamp(x,-2,'....xxx/..xxyyyxx/xxoyhwhyyxx/xyvvvwvccox/xyccvwvccox/xycwwwwwcox/xyccvwvccox/.yccvwvddo/.xyddwddox/..xydddox/...xyyox/....xox/.....x')
  }
  if(!back)weapon()
  ctx.restore()
 }
 return {paint,facing}
})()
