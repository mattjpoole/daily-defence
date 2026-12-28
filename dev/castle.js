// Run the same arrivals on both versions of the road. Age zero is the
// instant the simulation would remove the enemy and deduct lives.
function siegePreview(game,terrain,proposed){
 const scene=document.createElement('canvas')
 scene.width=terrain.width
 scene.height=terrain.height
 scene.trees=terrain.trees
 scene.drawPad=terrain.drawPad
 const c=scene.getContext('2d')
 c.imageSmoothingEnabled=false
 const scale=scene.width/game.width
 const [x,y]=game.keep.map(n=>Math.round(n*scale))
 const length=game.route.slice(1).reduce((sum,p,i)=>sum+GameMap.dist(p,game.route[i]),0)
 const {rules,enemies}=GameConfig.forGame(game)
 return function render(time,ids,zoom){
  const last=time-ids.length+1
  c.drawImage(terrain,0,0)
  c.save()
  c.translate(x,y)
  if(proposed&&time>=-1.35&&last<1.25){
   CastleArt.alarm(c,time)
  }
  ids.forEach((id,i)=>{
   const age=time-i
   if(age>=(proposed ? .52:0))return
   const progress=length+Math.min(0,age)*enemies[id][2]
   const p=GameMap.position(game.route,progress)??game.keep
   const enter=proposed?Math.max(0,Math.min(1,1+age/1.25)):0
   const inside=Math.max(0,age/.52)
   const full=id==='ogre'?48:28
   const size=Math.round(full-(id==='ogre'?12:0)*enter**2)
   const dx=Math.round(p[0]*scale-x)
   const dy=Math.round(p[1]*scale-y+3-(proposed?8*enter**4:0)-inside*30)
   const facing=proposed&&age>-.19?'up':EnemyArt.facing(game.route,progress)
   const sprite=EnemyArt.draw(id,Math.floor(age*9)&3,facing)
   const paint=feet=>c.drawImage(sprite,dx-Math.round(size/2),feet-Math.round(size*.91),size,size)
   if(age>=0)CastleArt.enter(c,inside,paint)
   else paint(dy)
  })
  if(proposed&&time>=0&&last<1){
   const hit=Math.floor(time)
   CastleArt.loss(c,x,ids[hit]==='ogre'?rules.ogreDamage:1,time-hit)
  }
  c.restore()
  const w=zoom.canvas.width,h=zoom.canvas.height
  const left=Math.max(0,Math.min(x-(game.from==='right'?50:game.from==='left'?w-50:w/2),scene.width-w))
  const top=Math.max(0,Math.min(y-83,scene.height-h))
  zoom.drawImage(scene,left,top,w,h,0,0,w,h)
  return scene
 }
}
