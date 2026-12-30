// Pixel stamps use a 28 × 28 grid. Keep the outline solid
// at phone scale and leave the top two rows clear for the health bar.
const EnemyArt=(()=>{
 const ink='#201c32'
 const common={x:ink,w:'#fff6d8',y:'#ffd04d',o:'#de8532',r:'#c73340',R:'#ff6650',
  b:'#603239',l:'#a75a36',s:'#676580',t:'#b0b6cb',u:'#edf5ff'}
 const colours={
  golem:{m:'#49485c',g:'#788343',v:'#bad05d',d:'#393744',a:'#656278',h:'#bdb9ae',p:'#75fded',f:'#3cbdba'},
  berserker:{n:'#ffbe42',v:'#b5edca',d:'#512e34',a:'#975132',h:'#ffc586',p:'#247577',f:'#58b9aa'},
  bat:{d:'#292444',a:'#544480',h:'#a394ed',p:'#c24183',P:'#ff80ae'},
  goblin:{g:'#548130',G:'#95cb36',h:'#d2f568',d:'#305139',p:'#ed956b'},
  wolf:{x:'#101114',d:'#292b30',a:'#505258',f:'#878b91',h:'#c2c6c9',c:'#f9fbfc'},
  guard:{d:'#32364e',m:'#454966',v:'#ff7848',a:'#8a3847'},
  wisp:{d:'#42207b',p:'#7936c9',P:'#be62ff',h:'#efabff',c:'#80ffff',i:'#397bd4'},
  ogre:{d:'#702338',a:'#ae3037',f:'#e24a3b',h:'#ff8255',c:'#ffdb9c',m:'#39344b'}
 }
 const cache=new Map()
 function facing(route,progress){
  let direction='right'
  for(let j=1;j<route.length;j++){
   const dx=route[j][0]-route[j-1][0],dy=route[j][1]-route[j-1][1]
   if(!dx&&!dy)continue
   direction=Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')
   progress-=Math.hypot(dx,dy)
   if(progress<0)break
  }
  return direction
 }
 const eliteColours={
  golem:{m:'#323950',p:'#ffdf6d',f:'#ff8734',a:'#4c5677',h:'#c0d8da'},
  wolf:{h:'#cadff4',a:'#45516b',f:'#8295af',e:'#69faff'},
  guard:{t:'#d9eafb',s:'#7289a9',m:'#243456',a:'#253969',r:'#1f6f91',R:'#56dded'},
  bat:{h:'#ff927b',a:'#9e1637',p:'#d9133d',P:'#ff5246',d:'#251831'},
  wisp:{P:'#5479ef',p:'#3534b1',h:'#44dbff',c:'#fdffc5',d:'#21165d'},
  ogre:{f:'#c13939',a:'#912439',m:'#28233c',t:'#95a5c2'},
  goblin:{l:'#ffd04d',b:'#b75e24'}
 }
 function draw(id,frame=0,direction=id.endsWith('wolf')?'right':'down',hit=false,berserk=false){
  const key=[id,frame,direction,+hit,+berserk].join('/')
  if(cache.has(key))return cache.get(key)
  const elite=id.startsWith('elite_')
  if(elite)id=id.slice(6)
  const el=document.createElement('canvas')
  el.width=el.height=28
  const c=el.getContext('2d'),palette={...common,...colours[id]}
  if(elite)Object.assign(palette,eliteColours[id])
  const sideView=direction==='left'||direction==='right',back=direction==='up'
  if(direction==='left'){c.translate(28,0);c.scale(-1,1)}
  function stamp(x,y,rows){
   rows.split('/').forEach((line,j)=>{
    for(let i=0;i<line.length;i++){
     const colour=palette[line[i]]
     if(colour){c.fillStyle=colour;c.fillRect(x+i,y+j,1,1)}
    }
   })
  }
  const step=[-1,0,1,0][frame],lift=frame%2
  function boots(w){
   for(const side of [-1,1]){
    const x=12+side*(sideView?2*step+1:w)
    const rise=sideView?(frame===(side===1?1:3)?1:0):1+side*step
    const swing=!sideView&&frame===3?side:0
    stamp(x+swing,21-rise,'xxxx/xlbx/xbbxx/xbbbx/xxxxx')
   }
  }
  if(id==='golem'){
   // A planted foot carries the torso while the opposite fist swings forward.
   const sway=[-1,0,1,0][frame],y=9-lift
   const foot='..xxxx../.xhaamx./.xammdx./xhhhaamx/xaaammdx/xmdddddx/xxxxxxxx'
   for(const side of [-1,1]){
    const rise=frame===(side===1?1:3)?2:0
    stamp(10+side*(sideView?1+3*step:4),20-rise,foot)
   }
   function arm(x,y){
    stamp(x,y,'...xxx../..xhhax./.xhhaamx/xhaaaamx/xaaammmdx/xammdmdx/.xdddxx./..xpmx../.xxxxxx./xhhhaamx/xaaammdx/xamdmmdx/xmdmdddx/.xxxxxx')
    stamp(x+1,y+4,elite?'oyyo/..o':'ggv/.v')
    if(elite)stamp(x+1,y-2,'..xx/.xyox/xyyox/xoox')
   }
   if(sideView)arm(16+step*2,y+step)
   const cx=sideView?6:6+sway
   stamp(cx,y,[
    '..xxxxxxxxxxxx','xxtthhhaahhhaaxx','xhhaaaamxmaaaamx','xaaammdppdmmaamx',
    'xammmdpwwpdmmmdx','.xmdmpwffwpdmdx','.xmdmdpwwpdmddx',
    '..xammfppfmmmx','..xmmmdffddmdx','...xddmxxmddx','...xhaaamaamx','...xammmdmmdx','....xxxxxxxx'
   ].join('/'))
   if(back)stamp(cx+3,y+2,'haamxmaaaa/ammdxhammm/mmdxmaammd/dxhaaammxd/aaammxdham/mmmdxmaamm/mddxammmdm/dddmdddmdd')
   if(sideView)stamp(10,y+2,'haammaaamx/aaammmmaadx/ammdmmmaapx/mddammmmpwx/ddmaammmpfx/dmmammmdpx/mmmddmmfdx')
   const hx=sideView?11:8+sway,hy=3-lift
   stamp(hx,hy,[
    '...xxxxxxx','..xthhhhaax','.xhhaaamaamx','xhaamamaammdx','xaamdxmmxdmmx',
    'xamxxxxxxxmdx','xmdxxxxxxxdmx','.xmmapfpamdx','..xamdmdmdx','...xxxxxxx'
   ].join('/'))
   if(back)stamp(hx+1,hy+3,'haaaamxhaam/aammmxaaamm/ammxammmmdm/mmxammmmdmd/.dmmmdmmdd/..ddmdddd')
   else if(sideView)stamp(hx+1,hy+3,'haammmaaaamx/aammmdxmmmxx/ammmdxxxppwx/mmmdmxxffxxx/.mmdmmaaamx/..dmmdmdmx')
   else stamp(hx+2,hy+5,'xwppxppwx/.ff...ff')
   if(elite)stamp(hx+2,hy,'..xoyox../.xoywyox./..xoyox../...xox')
   else stamp(hx+2,hy+1,'.vggg/ggvg/.v')
   if(sideView)arm(4-3*step,y-1-step)
   else for(const side of [-1,1])arm(10+side*9,y-1+side*step)
  }
  if(id==='berserker'){
   const rage=berserk&&!elite
   if(rage)Object.assign(palette,{p:'#9e2138',f:'#ff5141',v:'#ffac32',o:'#ff481d',n:'#ff8524',h:'#ffb061'})
   const y=(elite?3:7)-lift
   const axe=(x,y)=>stamp(x,y,'...xx../.xxyxx./xuttyx/xtssyx/xsxxlx/xx.xlx/...xlx/...xhx/...xbx/....x')
   const shield=(x,y)=>stamp(x,y,'..xxxxx../.xoyyyox./xoypppyox/xypxoxpyx/xypywopyx/xypxoxpyx/xoypppyox/.xoyyyox./..xxxxx')
   const beard='..xxxxxxx./.xnnnoooox/xnowoooorbx/xooorrbbbdx/xrbhhhhhhbx/xrhhxxhxxhx/xbbhooohabx/.xrowwworx/.xrooooorx/..xrorrbx/...xbxbx'
   const hair='..xxxxxxx./.xnnnoooox/xnowoooorbx/xooooorrrbx/xroororrrbx/xrorrrbrbbx/xrrbrorbrbx/.xbrorrbbx/..xbrrbbx/...xbxbx'
   const profile='...xxxxxx/..xnnnooox/.xnowoooorx/xooorrrrbbx/xrrraahhhxx/.xrbhhbxwhx/xrrbahhxoohx/xrbxroooowx/xx..xrooorx/.....xrrrbx/......xbxx'
   if(elite){
    // Chestnut pony. Gather, extend and plant the hooves beneath a bobbing saddle.
    const h=13-lift
    if(sideView){
     const legs=[
      ['..xax/.xax/xax/xux/xxx','xax/xax/.xax/..xux/..xxx'],
      ['xax/xax/.xaux/..xxx','..xax/.xax/xux/xxx'],
      ['xax/.xax/..xax/...xux/...xxx','...xax/..xax/.xax/xux/xxx'],
      ['.xax/xax/xux/xxx','xax/.xax/..xux/..xxx']
     ][frame]
     for(let i=0;i<2;i++){
      stamp(6+i*10,21,legs[1-i])
      stamp(5+i*11,22,legs[i])
     }
     stamp(0,h+2+step,'...xxxx/..xddbx/.xddbx/.xdbx/xddx/xdx/xx')
     stamp(4,h,'..xxxxxxxxxxxxxxxx/.xllaaabbbbbaaallax/xlaaaayyyyyyaaaaabx/xaaaabpffpfpbaabbdx/xaaabbpfppfpbbabddx/xaabbboyyyyobbbddx/xabbbddddddddbbdx/.xbdxxxxxxxddbdx/.xxx.......xxxx')
     stamp(16,h-5+step,[
      '...xx..xx','...xax.xax','..xddxxlax','.xddballlwx',
      '.xdbalxxawx','xdbbayuxawx','xdbaayaaaawx','xbaaybyyaawx',
      'xbaabbbxyyyx','xaabbddxutxx','xabbddx.xtsx','xabbdx...xx'
     ].join('/'))
     stamp(12,h+3,'xsbx/xbbxx/xbllx/xoyox/.xxx')
    }else{
     for(const side of [-1,1]){
      stamp(12+4*side,19+side*step,'xxxx/xabx/xbbx/xdbx/xuwx/xxxx')
      stamp(12+(frame===3?3:2)*side,21-side*step-(frame===1?1:0),'xxxx/xabx/xdbx/xuwx/xxxx')
     }
     stamp(6,h,'...xxxxxxxxxx../..xllaaaaaaabx./.xlaaaabbaaaabx/xaabbbddddbaabdx/xabbbbaaaabbabdx/xabbbbaabbbbdbdx/.xbbbbddbbbbbdx/..xddxxxxxxddx')
     if(back)stamp(11+[0,1,0,-1][frame],h+3,'.xxxx/.xdbbx/xdddbx/xddbx/xdbbx/xddx/.xdx/..xx')
    }
   }else{
    for(const side of [-1,1]){
     const raised=frame===(side===1?1:3)
     stamp(11+side*(sideView?2+3*step:4),21-(raised?2:0),'xxxx/xlbx/xbbxx/xbbbx/xxxxx')
    }
   }
   if(sideView){
    axe(3-step,y+(rage||elite?0:3)+step)
    stamp(5,y+7,'...xxxxxxxxxx/..xvfffppfhahx/.xfppvvpfphaax/xppffpffpybbx/xxpffpppoyyox/.xvpfvpfpfdx/.xfppfppfpdx/.xpppfppppdx/..xxxxxxxxx')
    stamp(9+(rage?2:0),y,profile)
    shield(4-step*2,y+7+step)
   }else{
    stamp(6,y+7,'..xxxxxxxxxxxx../.xhhvffppffvhhx./xhhafppffppfahhx/xhaappvffvppaahx/xbbbyyyyyyyybbbx/.xxpfppffppfpxx./..xfvffppffvfx../.xppfppffppfppx./.xxxxxxxxxxxxxx')
    stamp(8,y,back?hair:beard)
    if(rage&&!back)stamp(11,y+5,'wR.Rw')
    axe(back?20:2,y+(rage?0:4)+step)
    shield(back?2:17,y+7-step)
    if(elite&&!back)stamp(frame===3?9:8,12-lift+step,[
     'xx........xx','xlx.xxxx.xlx','xalxdddbxlax','.xallwwaaax.',
     '.xuxawwaxux.','.xxxawwaxxx.','.xyaawwaayx.','..xyyyyyyx..',
     '..xutttttx..','..xtxttxtx..','...xssssx...','....xxxx'
    ].join('/'))
   }
  }
  if(id==='bat'){
   const wings=[
    '...xxxx/..xhhaax/.xhaappax/xhaPppppax/xapppxpppax/xpppx.xpppx/xppx...xppx/xpx.....xpx/xx.......xx',
    '...xxxxxxx/.xxhhhaaaax/xhaPPppppax/xPppppxpppx/xxpppx.xppx/..xpx...xxx/...x',
    '.......xxxx/.....xxhhax/...xxhaappx/..xhaPPpppx/.xhaPppxppx/xhapppx.xpx/xapppx...xx/xpppx/xppx/xpx/xx',
    '....xxxxxx/..xxhhaaaax/.xhaPPpppax/xhaPppxpppx/xapppx.xppx/xpppx...xxx/xpx/xx'
   ]
   for(let side=0;side<2;side++){
    c.save()
    if(side){c.translate(28,0);c.scale(-1,1)}
    stamp(0,[3,8,9,7][frame],wings[frame])
    if(elite)stamp(0,[3,8,9,7][frame],[
     '...xwx/..xwxx/..xx/...P/...Pp/....p/...px/..px/.px/xx',
     '...xwx/..xwx/..xx/..P/..pp/..px/.px/xx',
     '.......xwx/......xwx/.....xx/....P/....p/...p/..pp/..px/.px/px/x',
     '....xwx/...xwx/...xx/...P/...p/..pp/..px/.px/xx'
    ][frame])
    c.restore()
   }
   stamp(8,5-step,'xx........xx/xhx......xhx/xhaxxxxxxaax/xaphhhhhaapx/.xhaaaaaaax/.xaaddddaax/.xddddddddx/..xddddddx/..xaddddax/...xaaaax/....xxxx')
   if(sideView)stamp(12,10-step,'xyyxax/xyyxxx/..xrrx/..w..w')
   else if(!back)stamp(10,10-step,'xyy..yyx/xyy..yyx/..xrrx../..w..w..')
  }
  if(id==='goblin'){
   boots(3)
   if(sideView){
    stamp(1,14-lift+step,'.....xxxxxxx/..xxxRRRRrrx/xxRrrrrxxxxx/.xrrxxx/..xx')
    stamp(9,13-lift,'..xxxxxxxx/..xRRRrrrx/.xrrllbbxx/xgGgxlbbgx/xGGdxlbxgx/xggdxooyxx/.xxxbblbx/..xllbbbx/..xxxxxxx')
    stamp(18,13+step-lift,'.....xx/....xux/...xutx/..xutx/.xttx/xgxyox/xggox/.xxx')
    stamp(4,4-lift,[
     '.......xxxxxxxx','.....xxhhGGGGGgx','....xhhGGGGGGGGgx',
     'xxx.xhGGGGGGGGGGx','xGGxxGGGGGGggGGGx','.xphGGGGGGggxxxxx',
     '..xppggGGGgxyyyx','...xggggGggxyyxxx','....xxgdGGGddGhhGx',
     '......xddgggggGGgx','.......xgGGGwwxxx','........xggggggx','.........xxxxxx'
    ].join('/'))
   }else if(back){
    stamp(2,12+step-lift,'xx/xux/xutx/.xutx/..xttx/..xoyxx/...xogx/....xxx')
    stamp(6,13-lift,'..xxxxxxxxxx/.xrrRRRRRRrrx/xgGlbRRrrblGgx/xGGbxrrrxlbGGx/xggxbrrxllbxgx/.xxxrrxbblbxx/..xrrxbboobx/.xrrxllbbbbx/..xxxxxxxxxx')
    stamp(3,4-lift,[
     '.......xxxxxxx','.....xxhhGGGGGxx','....xhhGGGGGGGGgx',
     'xx..xhGGGGGGGGGGgx..xx','xGxxxGGGGGGGGGGGGxxxGx',
     '.xhGGGGGGGGGGGGGGGGhx','.xgggGGGGGGGGGGGggggx',
     '..xggggGGGGGGGGggggx','...xxdggggggggggdxx','.....xddggggggddx',
     '......xddddddddx','.......xxxxxxxx'
    ].join('/'))
   }else{
    // Loose red scarf, leather jerkin and a chipped knife.
    stamp(2,15-lift+step,'.....xxxxx/..xxxRRrrx/xxRrrrxxxx/.xrrxx/..xx')
    stamp(6,13-lift,'...xxxxxxxx/..xrrRRRRrrx/.xgxxxxrrxxx/xhGgxllxbxGgx/xGGdxbllyxdgx/.xdxxbbxbbxx/..xxxooyyox/...xlllbbbxx/...xxxxxxxx')
    stamp(17,16-lift+step,'xxxx/xGGxx/xgggx/.xxxx')
    stamp(20,12-lift+step,'....xx/...xux/..xutx/.xutx/xttx/.xxox/xyox/.xbx/..x')
    stamp(3,4-lift,[
     '.......xxxxxxx','.....xxhhGGGGGxx','....xhhGGGGGGGGgx',
     'xx..xhGGGGGGGGGGgx..xx','xGxxxGGGGGGGGGGGGxxxGx',
     '.xhpGGGggGGGGGggGGphx','.xgpggxxxxGGGxxxxgpgx',
     '..xggdxyyyxxxyyyxdgx','...xxdxyyxxGxxyyxxx',
     '.....xgddgGhGGddx','.....xgGwxgggxwGx','......xggwxxxwgx','.......xxxxxxxx'
    ].join('/'))
   }
  }
  if(id==='wolf'&&sideView){
   // Opposing paws stretch apart on the gallop, then tuck below the chest.
   const reach=[1,3,0,-2][frame]
   for(const side of [-1,1]){
    const base=side<0?8:17
    for(const near of [false,true]){
     const stride=side*reach*(near?1:-1)
     for(let k=0;k<5;k++){
      const x=base-2+Math.round(stride*k/4)
      stamp(x,17-lift+k,near?'xafx':'xadx')
     }
     const rise=frame===(near?3:1)?2:0
     stamp(base-2+stride,21-lift-rise,near?'xacx/.xcxx/.xccx/.xxxx':'xadx/.xdxx/.xxxx')
    }
   }
   stamp(0,13+step,'.....xxxxx/....xaafax/...xaafax/..xdfafx/.xdffax/.xffax/xhfax/xfax/xxx')
   stamp(4,9-lift,[
    '.........xxxxxx','....xxxxxddaffax','..xxaadddddddafx',
    '.xffaaadddddaafhx','xfffaaaddddaafffx','xfaafaaadaaffffhx',
    'xaafffaaaaaffhhcx','xaaffffffffffhhcx','xdaaffhhhhhcccchx',
    'xdaaaxxxxxxhchhx','.xafx......xhfx','..xx........xx'
   ].join('/'))
   stamp(12,4-lift,[
    '...xx....xx','...xax..xax','..xxdfxxfax','..xafaaaadx',
    '.xxfafhaffax','xafffaafhhax','.xafhfaxxxxx',
    'xxffhaaxccxxxx','xafhhfffxxffhhxx','xfhhchhfffhccxxx',
    '.xhccchhhcccccx','xxhccccxxxxxxx','xhhchhccxcxcx',
    '.xhhchhccxxx','..xhchhxx','...xhcx','....xx'
   ].join('/'))
  }
  if(id==='wolf'&&!sideView){
   for(const side of [-1,1]){
    const stride=[-1,-2,1,2][frame]
    stamp(12+side*4,17+side*stride,'xxxx/xfax/xfax/xhfx/xcchx/xcccx/xxxxx')
   }
   if(back){
    stamp(6,4-lift,[
     '..xx........xx','..xax......xax','..xafxxxxxxfax',
     '.xxafffaaaaffxx','xhhffaadddaaffhx','.xhhfaadddaafhx','xhhcchfaaafhchhx',
     '.xhhhfaaaafhhhx','..xhfaaaaaafhx','..xffaadddaffx',
     '..xhfaddddafhx','..xffaadddaffx','..xaffaaaaffax','..xaafffffaaax',
     '..xdafhhhhfadx','...xxxffffffxx','.....xxxxxx'
    ].join('/'))
    stamp(11+step,17-lift,'xxxxxx/xdaafx/xdaafx/.xafhx/.xfhx/.xfcx/..xx')
   }else{
    stamp(6,10-lift,'..xxxxxxxxxxxx/.xfffaaddaffffx/xhfffaaddaafffhx/xaafhhhhhhhhfaax/xafhhcccccchhfax/xafhhcccccchhfax/.xffhhcccchhffx/.xaffhcccchffax/..xxfhcchhffxx/...xxfhchhfxx/.....xxhhxx/.......xx')
    stamp(5,4-lift,[
     '..xx..........xx','..xax........xax','..xfax.xxxx.xafx','..xafxxffffxxfax',
     '.xxaaffaaaaffaaxx','xfffhhfaaddafhhffx','.xfaaxxfaafxxaafx',
     'xxhaxccxxxxccxahxx','xfhhfxxfhhfxxfhhfx','.xhchhhfcchfhhchx',
     'xxhchhcxxxxchhchxx','.xhhcccxxxxccchhx','..xhcccchhcccchx',
     '...xxhcxxxxchxx','.....xxccccxx','.......xxxx'
    ].join('/'))
   }
  }
  if(id==='guard'){
   boots(3)
   if(sideView){
    stamp(8,13-lift,'..xxxxxxxxxx/.xuuttttsttsx/xuttstsssssmx/xstmstststmmx/.xxmmstttstx/..xssmmsmmmx/..xooyyyooox/..xmtmssmmdx/..xxxxxxxxxx')
    stamp(19,7+step-lift,'...x/..xux/..xutx/..xutx/..xutx/..xutx/..xutx/..xutx/..xstx/.xyyyox/..xbxx/.xssx/..xx')
    stamp(4,2-lift,'...xxxxxxxx/.xxRRRRRRrrx/xRRrrxxxrrax/xrxxx...xrax/xx.......xx')
    stamp(7,6-lift,[
     '....xxxxxxx','..xxuttuuttxx','.xuuttttttutsx','xuttsssssttstx',
     'xtssmmsmsstssx','xoooooyyyyooyyyx','xsmmstttmxxxxxx',
     'xmmmststmxxvvx','xdddmsstmxxxxx','.xxdmmsmstsx','...xxdmmstsx','.....xxxxxx'
    ].join('/'))
    stamp(9+step,14-lift,'...xxxxxx/.xxoyyyyox/xoyaaraaaox/xyaryyyaaox/xyaaryaarox/xoaryyyaoox/.xoaryyaox/..xoaayox/...xooyx/....xxx')
   }else if(back){
    stamp(6,13-lift,'.xxxxxxxxxxxxxx/xuttttttttttttsx/xstsmrrrrramstsx/xmsxRRrrrraaxsmx/.xxRrrrrrraaaxx/..xrrrarrraax/..xrrarraraax/.xrrarrrraaaax/.xraarraaaraax/..xxxxxxxxxxx')
    stamp(2,6-step-lift,'..x/.xux/.xutx/.xutx/.xutx/.xutx/.xutx/.xutx/.xstx/xyyyyox/.xxoxx/..xbx/.xstx/.xssx/..xx')
    stamp(19,14+step-lift,'..xxxx/.xoyyox/xoyssox/xostsox/xosmmox/xosmmox/.xomox/.xoox/..xx')
    stamp(6,5-lift,'.....xxxxxx/...xxttuuttxx/..xttuuttuttsx/.xuttuuttuttssx/xuttsssttsssttsx/xtsssssttsssstsx/xooooooyyoooooox/xmsmmmmssmmmmmsx/xmdssssmmssssdmx/.xmmmmmmmmmmmmx/..xxxxxxxxxxxx')
    stamp(10,2-lift,'..xxxx/.xRRRRx/xRRRRrrx/xRrrrrrx/.xrrrax/.xraaax/..xaax/...xx')
   }else{
    stamp(7,13-lift,'..xxxxxxxxxxx/.xuttsttttsstx/xuttsttustsssx/xstsdstsmtmdsx/.xxmdmtstdmxx/..xssmmsmmmx/..xooyyyooox/..xmtmssmmdx/..xxxxxxxxxx')
    stamp(20,6+step-lift,'...x/..xux/..xutx/..xutx/..xutx/..xutx/..xutx/..xutx/..xutx/x.xstx/xyyyyox/.xxoxx/..xbx/.xstx/.xssx/..xx')
    stamp(7,2-lift,'..xxxxxxx/.xRRRRrrrx/xRrrxxrrax/xrxx..xrax/xx.....xx')
    stamp(7,6-lift,[
     '....xxxxxxx','..xxuttuttxx','.xuutttutttsx','xuttsssyssttmx',
     'xttssmmymmmmsx','xoooyyyyyyyyoox','xmsxxxxxxxxxxsx',
     'xmsxxvvvxvvvxsx','xdsxxxxxxxxxxmx','.xmtststststmx','..xmmsmsmsmmx','...xxxxxxxxx'
    ].join('/'))
    stamp(3,14+step-lift,'..xxxxxx/xxoyyyyox/xoyaaaraox/xyaaryaaox/xyaryyyaox/xoaryyyaox/.xoaryyox/.xoaayoox/..xoyoox/...xox/....x')
   }
  }
  if(id==='wisp'){
   const bob=[0,-1,0,1][frame]
   stamp(11+step*2,2,'..x/.xPx/.xPx/xPhPx/xPhpPx/xhPpx')
   stamp(4,6+bob,[
    '.......xpPhPpx...x','..x...xpPhhcpPx.xPx','..xPxxpPhhhhpPx.xPx',
    '..xpPpPhhwwhhPxxPpx','...xPPhwwwwhhhPPpx','.xxxphwwhhhwhhPpx',
    'xpPPhhhpdddddhhPpx','.xpPhhpddxxxddhPpx','..xppdxxccxxccxPpx',
    '..xpPdxxwcxxwcxPpx','.xPphhdxxxxxxdhpx','.xppPhhdddddhhPpx',
    'xpxxpPPhhhhhPPpx','....xppPPPPppdx','.....xdppppddx','......xxddxx'
   ].join('/'))
   stamp(10-step,21+bob,'...xppdx/..xPpxx/.xpx/..x')
   stamp(3,9+step*3,'P/hP/P')
   stamp(24,15-step*3,'P/Ph/P')
   if(back){
    stamp(8,11+bob,'PhhwwwwhhhPP/PhhwwwwwhhhP/hhwwwccwwhhP/hhwwccccwhhP/PhhwwccwwhhP/PPhhwwwwhhPp/ppPPhhhhPPpd/pdpPPPPppdd')
   }else if(sideView){
    stamp(8,11+bob,'hhwwwPhhhPP/hhwwhhhpdddx/hhhhphpdxxxx/PPhhhpdxxccx/PPhhhpdxxwcx/phhhppddxxxx/pPPhhhppdddx')
   }
  }
  if(id==='ogre'){
   boots(4)
   if(sideView){
    stamp(5,10-lift,'....xxxxxxxxxxxx/...xhhfffffaaffax/..xhhffaaaaaafffax/.xhfaaaammmxffaafx/.xfaaammsstmxaadax/xhffamxttssmxssstx/xfffaxmmmmsmmxmmmx/xaadaxfffffafxaaax/xxxxxxbbbbbyyxaffx/xtsssxbbbooyyxxxx/xsmmmxddaaaddx/xxxxxxdddddddx/xfffaxxxxxxxxx/xaaax/.xxx')
    stamp(6,3-lift,[
     '........xxxx..xx','xx....xxhfffx.xcx','xcxxxxhhhhhfaxcwx',
     'xwcxxhhfffffaacx','.xcwwxxaaaaffaxx','..xcccxfaaxxxxxx',
     '...xxxaaaxxyyyxx','...xaaffaaxyyxhhx','...xdaafffaaffffax',
     '....xdafaxxxxxxcx','....xdfacxbbbbcwx','.....xaffwxxxxwfx',
     '......xafcwwwwffx','.......xxxxxxxxx'
    ].join('/'))
    stamp(4+step,11-lift,'..xx..xx/.xutxxutx/xxssoossxx/xyommmssox/xommttmmox/.xxxxxxxx')
   }else if(back){
    stamp(3,11-lift,'...xxxxxxxxxxxxxxxxx/..xhhhffffaaaffffhhxx/.xafffaaxxfffaafffffax/xafffxaassxxaffffxaffax/xfffaxffammsxffaaxaffax/xaadaxaaaffmmxaffxaadax/xxxxxxffffffssxxaxxxxxx/xtsssxaaaaafffssaxssstx/xsmmmxooobbooooooxmmmsx/xxxxxxbbbxssxbbbbxxxxxx/xfffaxddaxssxadddxafffx/xaaaxxdadxxxxdadaxxaadx/.xxx..xxx....xxxx..xxx')
    stamp(4,3-lift,'xx......xxxx......xx/xcx..xxxfffaxxx..xcx/xwxxxhhhhhffffxxxwwx/xcwwxhhffffafffxwwcx/.xccxhaafffffaaxccx/..xxffaffffffaafxx/...xfaaaffffaaaax/...xafaaaaaaaafax/...xdaaaffffaaadx/....xdaaaaaaaadx/.....xxddddddxx/.......xxxxxx')
    stamp(16,12-step,'..xx..xx/.xutxxutx/xxssoossxx/xyommmssox/xommttmmox/.xxxxxxxx')
   }else{
    stamp(3,11-lift,'...xxxxxxxxxxxxxxxxx/..xhhhffffaaaffffhhxx/.xhfffaxxxffxxxfafffax/xhfffaxttsxaxfffxafffax/xfffaxssmxaaaxfffxaffax/xaadaxmmxahfffxffxaadax/xxxxxxmxaahhfffxaxxxxxx/xtsssxaaafffffaaaxssstx/xsmmmxoooyyyyyoooxmmmsx/xxxxxxbbbxyyyxbbbx/xfffaxaaaxxxxxaaaxafffx/xaaaxxdddxx.xxdddxaaadx/.xxx..xxxx...xxxx..xxx')
    stamp(4,3-lift,[
     'xx......xxxx.....xx','xcx..xxxfffaxxx.xcx','xwxxxhhhhhffffxxxwx',
     'xcwwxhhfffafffxwwcx','.xccxaaafffaaaxccx','..xxfxxxaffaxxxfxx',
     '...xaxyxxxxxyyxaax','...xaxyyxhhxyyxaax','...xfaaafffaaaaafx',
     '...xhwaxxxxxxxawhx','...xfwcxxbbxxcwffx','....xaccxxxxccfax','.....xaaffffffax','......xxxxxxxxx'
    ].join('/'))
    stamp(2,12+step,'..xx..xx/.xutxxutx/xxssoossxx/xyommmssox/xommttmmox/.xxxxxxxx')
   }
  }
  if(elite&&id==='bat'&&!back){
   stamp(sideView?13:10,11-step,'xRRxxRRx/.xxxxxx./.wwrrww./.wc..cw./.w....w')
  }
  if(elite&&id==='wolf'){
   if(sideView){
    stamp(8,5-lift,'....xxx/..xxucxx/xxucchhc/xhhchhf/..xhfff/.xuchha/xchhhff/.xhchfa/xchhhfa/.xhfha/..xha/...x')
    stamp(19,10-lift,'xxxx/xewex/.xxx')
   }else{
    for(const flip of [false,true]){
     c.save()
     if(flip){c.translate(28,0);c.scale(-1,1)}
     stamp(3,7-lift,'..xx/.xucxx/xuchhfx/.xhhfa/..xchf/.xuchf/xchhhf/.xhhfa/..xchh/..xhhf/...xhf/....xh')
     if(!back)stamp(9,10-lift,'xxxx/xwex/.xx')
     c.restore()
    }
    if(back)stamp(10,7-lift,'uchhchhu/.huchch/.hchhh/..uhh/..hch/...h')
   }
  }
  if(elite&&id==='goblin'){
   stamp(8+step,2,'..xxxxxxx/.xRRRRrrrx/xRrrxxrrrx/xrx...xrrx/xx....xrx')
   stamp(sideView?10:7,6-lift,'...xoyyyyyox../..xyywwyyyoox./.xyyooooooooyx/xooyyyyyyyyyox')
   stamp(sideView?10:8,17-lift,'xyyyooyyyx/xowywwyoyx/.xoyyyoox/..xoooyx')
  }
  if(elite&&id==='guard'){
   stamp(8,7-lift,'...xoyyox/..xyyttoyx/.xytsssstox/xoyyyooyyyox')
   const x=sideView?8+step:back?18:2
   stamp(x,13+(sideView?0:step)-lift,'...xxxxx../.xxywwwyxx/xyyyooyyyx/xwyoooyoox/xyoywwyoyx/xyoywwyoyx/xoyoyyoyox/.xyoyyoyx./.xoyyyox../..xoyoox../...xoxx.../....x')
  }
  if(elite&&id==='wisp'){
   const bob=[0,-1,0,1][frame]
   stamp(9,8+bob,'...hhhh.../.hhwwwwhh./hwwwwwwwwh/hwwwyywwwh/.hwwwwwwh.')
   for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3+frame*Math.PI/2
    stamp(12+Math.round(11*Math.cos(a)),12+bob+Math.round(9*Math.sin(a)),'.y./ywy/.y.')
   }
  }
  if(elite&&id==='ogre'){
   stamp(sideView?10:6,3-lift,'....xxxxxxxx..../..xxtttsstttxx../.xtssmmoyommsmx./xtssmmoywyommsmx/xoooyyyyyyyyooox')
   stamp(sideView?7:4,4-lift,'w.................w/cw...............wc/xcww...........wwcx/.xccy.........yccx/..xoo.........oox')
   stamp(sideView?7:4,15-lift,'xttssx........xttssx/xssmmxxyyyyooxxssmmx/xommoxtsmmsstxommox/.xxxyyosmmsoyyxxx/.....xoyyyyox')
   const handle=back?20:sideView?6+step:5
   stamp(handle-1,13+step,'xox/xlx/xbx/xlx/xbx/xox/xyx/xox/xxx')
   stamp(handle-5,9+step,'..xxxxxxxx/xxuuttsttux/xtsssoossux/xmssoyyosmx/xmmsoyyosmx/xommmoommox/xxoooyyooxx/..xxxxxxxx')
  }
  if(hit){
   c.globalCompositeOperation='source-atop'
   c.fillStyle='#fff3d973'
   c.fillRect(0,0,28,28)
  }
  cache.set(key,el)
  return el
 }
 return {draw,facing,has:id=>Object.hasOwn(colours,id.replace(/^elite_/,''))}
})()
