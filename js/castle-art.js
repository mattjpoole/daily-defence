const CastleArt=(()=>{
// Build a display-only route in terrain pixels. The simulation keeps the
// generated route, endpoint and damage timing.
function castleLayout(game){
 const scale=1.35
 const grid=p=>p.map(v=>Math.round(v*scale))
 const world=p=>p.map(v=>v/scale)
 const route=game.route.map(grid)
 const [x,y]=route.pop(),[a,b]=route.at(-1)
 const from=x>a?'left':x<a?'right':y>b?'above':'below'
 const width=Math.round(game.width*scale),height=Math.round(game.height*scale)
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
 const pads=game.pads.map(grid)
 // Score the walls and roof separately. Keep the last bend
 // outside the battlements even on Woodland's shortest final stretches.
 function clearance(cx,cy){
  let penalty=0
  for(const [px,py] of pads){
   const dx=Math.abs(px-cx),dy=py-cy
   const gap=Math.min(Math.max(dx-37,-39-dy,dy-19),Math.max(dx-18,-75-dy,dy+39))
   penalty+=Math.max(0,15-gap)**2
   if(horizontal){
    const turn=cx+Math.sign(a-x)*lane
    const gapX=Math.max(0,Math.min(cx,turn)-px,px-Math.max(cx,turn))
    const gapY=Math.max(0,Math.min(b,cy+22)-py,py-Math.max(b,cy+22))
    const distance=Math.min(Math.hypot(gapX,dy-22),Math.hypot(px-turn,gapY))
    penalty+=Math.max(0,28-distance)**2
   }
  }
  return penalty
 }
 const horizontal=a!==x
 const lane=Math.abs(a-x)<54?44:54
 const xs=from==='above'?[x-54,x+54]:[clamp(x,40,width-40)]
 if(horizontal&&Math.abs(a-x)>135){
  for(let d=4;d<=80;d+=4)xs.push(x-d,x+d)
 }
 let gx,gy,best=Infinity
 for(const cx of xs){
  if(cx<40||cx>width-40)continue
  const base=clamp(y-22,79,height-37)
  for(let cy=base;cy<=Math.min(base+60,height-37);cy++){
   if(cy-base+Math.abs(cx-x)>=best)break
   const score=clearance(cx,cy)*10+cy-base+Math.abs(cx-x)
   if(score<best){best=score;gx=cx;gy=cy}
  }
 }
 const apron=gy+22
 if(from==='above')route.push([x,apron])
 else if(from!=='below'){
  const side=Math.sign(a-x)
  const turn=gx+side*lane
  if(Math.abs(a-gx)<lane+30&&route.at(-2)[0]===a){
   // Slide the existing corner instead of making a tiny switchback.
   const bend=Math.abs(a-gx)<lane?turn:a
   route.at(-2)[0]=bend
   route[route.length-1]=[bend,apron]
  }else if(b!==apron){
   if(turn!==a)route.push([turn,b])
   route.push([turn,apron])
  }
 }
 route.push([gx,apron])
 const keep=world([gx,gy])
 const terrain=game.terrain.islands?{...game.terrain,islands:[
  ...game.terrain.islands,{p:keep,rx:43,ry:34}
 ]}:game.terrain
 // Preserve exact coordinates on the unmodified portion of the road.
 const path=route.map(point=>point.map((v,axis)=>{
  const original=game.route.find(p=>Math.round(p[axis]*scale)===v)
  return original?original[axis]:v/scale
 }))
 return {...game,route:path,routes:[path],keep,terrain,from}
}
function castle(ctx,alarm=false){
 const ink='#212139',dark='#434266',grey='#8284a1',stone='#c2c8d6',light='#fff4d9'
 const blue=alarm?'#ac2035':'#2447ae',sky=alarm?'#fa5c36':'#4799ff',gold='#ffbf40'
 ctx.save()
 function rect(x,y,w,h,colour){
  ctx.fillStyle=colour
  ctx.fillRect(x,y,w,h)
 }
 function wall(x,y,w,h){
  rect(x,y,w,h,ink)
  rect(x+1,y+1,w-2,h-2,dark)
  for(let i=1;i<h-3;i+=5){
   for(let j=i%10===1?1:-3;j<w-2;j+=8){
    const start=Math.max(1,j),end=Math.min(w-1,j+7)
    rect(x+start,y+i,end-start,4,j>w-8?grey:stone)
    rect(x+start,y+i,end-start,1,j>w-8?stone:light)
   }
  }
  rect(x+1,y+h-3,w-2,2,grey)
 }
 function ledge(x,y,w){
  rect(x,y,w,5,ink);rect(x+1,y+1,w-2,3,grey)
  rect(x+1,y+1,w-4,2,light)
 }
 function window(x,y){
  rect(x-2,y,5,9,ink);rect(x-1,y-1,3,1,ink)
  rect(x-1,y+1,3,6,'#dc6733');rect(x-1,y+2,2,5,gold)
  rect(x,y+3,1,4,light);rect(x-3,y+8,7,1,dark)
 }
 // Leave the actual road visible through the arch. The flanking towers
 // cast short shadows over the verge on either side.
 ctx.save()
 ctx.beginPath()
 ctx.rect(-38,-76,77,100)
 ctx.rect(-14,-5,29,29)
 ctx.clip('evenodd')
 for(let i=0;i<6;i++){
  ctx.fillStyle='rgba(24,20,33,'+(.52-i*.09)+')'
  ctx.fillRect(-36+i,14+i,73-2*i,1)
 }
 wall(-26,-30,53,45)
 wall(-16,-42,33,23)
 for(const x of [-10,0,10])window(x,-38)
 rect(-1,-73,2,18,ink);rect(0,-72,1,16,gold)
 for(let i=0;i<11;i++){
  const w=20-Math.min(i,10-i)
  rect(1,i-72,w,1,ink)
  if(i&&i<10)rect(1,i-72,w-2,1,i<3?sky:blue)
 }
 rect(7,-70,2,7,gold);rect(5,-68,6,3,gold)
 rect(-2,-75,4,4,gold);rect(-1,-75,2,2,light)
 for(let i=0;i<19;i++){
  rect(-i,-60+i,i*2+1,2,ink)
  if(i>1){
   rect(2-i,-60+i,i-1,1,i%4===0?'#2447ae':'#4799ff')
   rect(1,-60+i,i-2,1,i%4===0?'#20296d':'#2447ae')
   rect(2-i,-60+i,1,1,'#a4daff')
  }
 }
 rect(-17,-42,35,1,gold)
 ledge(-21,-29,43)
 for(const x of [-27,27]){
  wall(x-9,-28,19,42)
  ledge(x-10,8,21)
  rect(x-10,-34,21,6,ink)
  rect(x-9,-33,19,5,grey)
  for(const j of [-7,0,7]){
   rect(x+j-3,-39,7,7,ink);rect(x+j-2,-38,5,6,stone);rect(x+j-2,-38,5,2,light)
  }
  ledge(x-10,-32,21)
  rect(x-6,-27,13,19,ink)
  for(let i=0;i<6;i++){
   rect(x-6+i,-8+i,13-2*i,1,ink)
   rect(x-5+i,-10+i,11-2*i,1,gold)
  }
  rect(x-5,-26,11,16,gold);rect(x-4,-26,9,16,blue)
  rect(x-4,-26,2,15,sky)
  rect(x-3,-21,7,2,light);rect(x-1,-24,3,10,light)
  rect(x-1,-1,3,7,ink)
 }
 // Stepped arch with a 29-pixel opening and a recessed portcullis.
 for(let i=0;i<=6;i++){
  const w=5+i*2
  rect(-w,-24+i*2,w*2+1,38-i*2,ink)
  rect(1-w,-23+i*2,w*2-1,36-i*2,light)
  rect(2-w,-22+i*2,w*2-3,34-i*2,grey)
 }
 for(let i=0;i<6;i++)rect(-4-i*2,-20+i*2,9+i*4,33-i*2,ink)
 rect(-14,-10,29,23,'#080811')
 ctx.restore()
 // The arch shades the edges first, leaving a widening strip of sunlit dirt.
 const shade=ctx.createLinearGradient(0,-5,0,20)
 shade.addColorStop(0,'#080811')
 shade.addColorStop(.28,'#090815f5')
 shade.addColorStop(.65,'#20132391')
 shade.addColorStop(1,'#22151c00')
 rect(-14,-5,29,25,shade)
 for(let i=0;i<6;i++){
  rect(-14+i,0,1,18-2*i,'#120f2080')
  rect(14-i,0,1,18-2*i,'#120f2080')
 }
 rect(-14,-11,29,2,grey)
 for(let j=-12;j<=12;j+=4){
  rect(j-1,-15,2,10,grey);rect(j-1,-13,1,7,stone);rect(j,-5,1,1,stone)
 }
 rect(-3,-26,7,7,ink);rect(-2,-25,5,6,gold);rect(-1,-24,3,3,light)
 for(const x of [-16,16])ledge(x,12,2)
 ctx.restore()
}

function beacon(c,cx,t){
 c.save()
 c.translate(0,-19)
 const flicker=Math.floor(t*9+cx)&3
 c.fillStyle='#ff8a2444'
 c.fillRect(cx-5,-30,11,12)
 c.fillStyle='#292038'
 c.fillRect(cx-4,-21,9,2)
 for(let i=-3;i<=3;i++){
  const h=9-2*Math.abs(i)+((flicker+i+4)%3)
  c.fillStyle='#ff5428'
  c.fillRect(cx+i,-21-h,1,h)
  c.fillStyle='#ffeb68'
  c.fillRect(cx+i,-20-Math.ceil(h*.65),1,Math.ceil(h*.65)-1)
 }
 c.fillStyle='#ffbb39'
 c.fillRect(cx+flicker-2,-33-flicker,1,2)
 c.restore()
}
function loss(c,x,amount,age,still=false){
 c.save()
 c.translate(x<52?28:-49,-58-(still?0:Math.round(10*age)))
 c.globalAlpha=Math.min(1,(1-age)*4)
 c.fillStyle='#35192c'
 c.fillRect(-2,-2,23,11)
 c.fillStyle='#fff3ce'
 c.fillRect(0,3,4,2)
 const rows=amount===1?['010','110','010','010','111']:['101','101','111','001','001']
 rows.forEach((row,j)=>[...row].forEach((bit,i)=>{if(+bit)c.fillRect(5+i*2,1+j,2,1)}))
 c.fillStyle='#ff5057'
 for(let i=0;i<7;i++)c.fillRect(13+i,i===3?1:0,1,7-Math.abs(i-3)-(i===3?1:0))
 c.restore()
}

function alarm(c,time){
 // Only the pennant and banners change colour during a siege.
 c.save()
 c.beginPath()
 c.rect(0,-73,23,13)
 for(const x of [-27,27])c.rect(x-6,-27,13,22)
 c.clip()
 castle(c,true)
 c.restore()
 beacon(c,-27,time)
 beacon(c,27,time)
}
function enter(c,inside,paint){
 c.save()
 c.beginPath()
 c.rect(-14,-10,29,30)
 c.clip()
 c.globalAlpha*=Math.max(0,1-inside*inside*1.8)
 paint(17-inside*30)
 c.globalAlpha=1
 c.fillStyle='#bbc4d2'
 for(let j=-12;j<=12;j+=4)c.fillRect(j-1,-10,2,6)
 c.restore()
}
// Match distance along corresponding road segments. Extra turns share the
// original final segment's travel time, including for restored games.
function roadMap(route,path){
 function distances(points){
  const d=[0]
  for(let i=1;i<points.length;i++)d.push(d[i-1]+GameMap.dist(points[i-1],points[i]))
  return d
 }
 const a=distances(route),b=distances(path)
 const last=a.length-1
 const end=b.at(-1)
 const stops=b.slice(0,last).concat(end)
 function convert(n,from,to){
  for(let i=1;i<from.length;i++){
   if(n<=from[i]&&from[i]>from[i-1]){
    const t=(n-from[i-1])/(from[i]-from[i-1])
    return to[i-1]+t*(to[i]-to[i-1])
   }
  }
  return to.at(-1)
 }
 const progress=n=>convert(n,a,stops)
 // Match point effects and pointer input to the same offset as the nearest
 // road pixel. Positions away from the road (including pads) stay fixed.
 function point(p,inverse=false){
  const points=inverse?path:route
  const lengths=inverse?b:a
  let gap=26,near,n
  for(let i=1;i<points.length;i++){
   const q=GameMap.project(points[i-1],points[i],p)
   const d=GameMap.dist(p,q)
   if(d<gap){gap=d;near=q;n=lengths[i-1]+GameMap.dist(points[i-1],q)}
  }
  if(!near)return p
  const target=inverse?route:path
  const at=GameMap.position(target,inverse?convert(n,stops,a):progress(n))??target.at(-1)
  return p.map((v,i)=>v+at[i]-near[i])
 }
 return {progress,point,length:a.at(-1)}
}
function board(game){
 const layout=castleLayout(game)
 const terrain=GameArt.landscape(layout,castle)
 const road=roadMap(game.route,layout.route)
 const {enemies,rules}=GameConfig.forGame(game)
 const scale=terrain.width/game.width
 const [x,y]=layout.keep.map(n=>Math.round(n*scale))
 const view=Object.create(game)
 view.route=layout.route
 let previous=game.mobs.slice(),life=game.life,time=game.time,now=performance.now()
 let arrivals=[]
 const fxPositions=new WeakMap()
 const patrols=new WeakMap()
 function castPoint(p){
  const [a,b]=road.point(p,true)
  return [Math.max(0,Math.min(game.width,a)),Math.max(0,Math.min(game.height,b))]
 }
 function effect(f){
  const out={...f}
  if(f.target!=null&&f.to){
   out.to=road.point(f.to)
   if(f.kind==='hero'){
    const dx=out.to[0]-f.p[0]
    out.face=Math.sign(dx)||1
    out.aim=Math.atan2(out.to[1]-f.p[1]+4,Math.abs(dx))
   }
  }
  if(f.kind==='impact'||f.kind==='slash')out.p=road.point(f.p)
  else if(fxPositions.has(f))out.p=fxPositions.get(f)
  if(f.targets)out.targets=f.targets.map(p=>road.point(p))
  return out
 }
 function rememberCast(p,first){
  for(const f of game.fx.slice(first))if(f.r)fxPositions.set(f,p)
 }
 function soldier(u,base){
  const i=game.mobs.findIndex(m=>m.key===u.target)
  const distance=GameMap.dist(u.p,base)
  if(i<0){
   // Retrace the displayed approach even after the target has gone.
   const last=patrols.get(u)
   if(!last||distance<.1){patrols.delete(u);return u}
   const t=Math.min(1,distance/last.distance)
   return {...u,p:base.map((v,k)=>v+(last.p[k]-v)*t)}
  }
  const mob=game.mobs[i],shown=view.mobs[i].p
  const gap=mob.id==='ogre'?16:12
  const t=Math.min(1,distance/Math.max(1,GameMap.dist(mob.p,base)-gap))
  const p=u.p.map((n,k)=>n+(shown[k]-mob.p[k])*t)
  patrols.set(u,{p,distance:Math.max(.1,distance)})
  return {...u,p}
 }
 function update(paused){
  const stamp=performance.now()
  // The final breach can outlive the wave. Continue it through the break.
  const dt=game.stage==='fight'?game.time-time:paused?0:Math.min(.1,(stamp-now)/1000)
  time=game.time
  now=stamp
  for(const hit of arrivals)hit.age+=dt
  arrivals=arrivals.filter(hit=>hit.age<1.25)
  // Both rulesets clear the position of a leaking mob. Killed mobs retain
  // their final position. Neither saves nor the simulation need cosmetic FX.
  if(game.life<life){
   for(const m of previous)if(!m.p&&m.hp>0){
    arrivals.push({id:m.dismounted?m.id.replace(/^elite_/,''):m.id,berserk:m.berserk,
     age:0,damage:m.id==='ogre'||m.id==='elite_ogre'?rules.ogreDamage:1})
   }
  }
  previous=game.mobs.slice()
  life=game.life
  view.mobs=game.mobs.map(m=>{
   const progress=road.progress(m.progress)
   const p=GameMap.position(layout.route,progress)??layout.route.at(-1)
   const eta=(road.length-m.progress)/((m.speed??enemies[m.id][2])*(1+rules.speedGrowth*game.wave))
   const approach=Math.max(0,1-eta/1.25)
   return {...m,progress,p,eta,approach}
  })
  view.fx=game.fx?.map(effect)
  view.buildings=game.buildings.map((tower,j)=>{
   if(!tower?.squad)return tower
   return {...tower,squad:tower.squad.map(u=>soldier(u,game.pads[j]))}
  })
  return view
 }
 function paint(c,still,enemyScale){
  if(!arrivals.length&&!view.mobs.some(m=>m.eta<=1.35))return
  c.save()
  c.scale(1/scale,1/scale)
  c.translate(x,y)
  alarm(c,still?0:time)
  for(const hit of arrivals){
   if(hit.age>=.52||still)continue
   const large=hit.id.endsWith('ogre')||hit.id.endsWith('golem')
   const eliteScale=hit.id==='elite_berserker'?1.35:hit.id.startsWith('elite_')?1.16:1
   const size=28*scale*enemyScale*(large?1.3:1)*eliteScale
   const sprite=EnemyArt.draw(hit.id,Math.floor(hit.age*9)&3,'up',false,hit.berserk)
   enter(c,hit.age/.52,feet=>c.drawImage(sprite,-size/2,feet-size*.91,size,size))
  }
  const last=arrivals.at(-1)
  if(last&&last.age<1)loss(c,x,last.damage,last.age,still)
  c.restore()
 }
 terrain.siege={update,paint,castPoint,rememberCast}
 return terrain
}
return {layout:castleLayout,castle,alarm,enter,loss,board}
})()
