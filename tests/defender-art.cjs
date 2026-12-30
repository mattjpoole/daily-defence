const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {readFileSync}=require('node:fs')
const {runInNewContext}=require('node:vm')
const {Simulation,GameMap}=require('./engine.cjs')

test('Highlands road pixels, moving targets and spell impacts follow the same slopes',async t=>{
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const page=await browser.newPage({offline:true,viewport:{width:375,height:760}})
 const url=pathToFileURL(path.resolve('index.html'))
 url.search='seed=20818&generator=5&playtest=5&family=moor&encounter=mixed'
 await page.goto(url.href)
 await page.waitForSelector('#chooseSquad',{timeout:10000})
 const samples=await page.evaluate(()=>{
  const rows=[]
  for(const family of ['moor','glen','switchback'])for(const edge of ['west','east','north','south']){
   const g=Simulation.createGame(20818,5,5,{family,edge,encounter:'mixed'})
   const board=CastleArt.board(g),ctx=board.getContext('2d')
   const length=g.route.slice(1).reduce((sum,p,i)=>sum+GameMap.dist(p,g.route[i]),0)
   g.queues[0]=['goblin']
   g.pads[g.spot]=[-200,-200]
   Simulation.launch(g)
   let error=0,missed=0,checks=0
   for(let step=0;step<420&&g.life===10;step++){
    Simulation.step(g,.1)
    const shown=board.siege.update(false).mobs[0],mob=g.mobs[0]
    if(!mob||mob.progress<45||mob.progress>length-48)continue
    const [x,y]=shown.p
    const [r,green,b]=ctx.getImageData(Math.round(x*1.35),Math.round(y*1.35),1,1).data
    if(r<=green||green<=b)missed++
    const click=[x+2,y-3],target=board.siege.castPoint(click)
    g.fx=[{kind:'impact',p:mob.p}]
    const impact=board.siege.update(false).fx[0].p
    g.fx=[]
    error=Math.max(error,GameMap.dist(target,click),GameMap.dist(impact,mob.p),GameMap.dist(shown.p,mob.p))
    checks++
   }
   rows.push({family,edge,error,checks,missed,life:g.life})
  }
  return rows
 })
 for(const s of samples)assert.ok(s.error<.01&&s.checks>200&&s.missed===0&&s.life===9,JSON.stringify(s))
})

test('a year of castle previews keeps walls clear of roads and build sites',()=>{
 const layout=runInNewContext(readFileSync(path.resolve('js/castle-art.js'),'utf8')+';CastleArt.layout')
 const approaches=new Set()
 for(let day=20815;day<20815+365;day++){
  const game=Simulation.createGame(day)
  const original=JSON.stringify([game.route,game.keep])
  const preview=layout(game)
  approaches.add(preview.from)
  assert.equal(JSON.stringify([game.route,game.keep]),original)
  const [x,y]=preview.keep.map(n=>Math.round(n*1.35))
  assert.ok(x>=37&&x<=503&&y>=75&&y<=332,'castle bounds '+day)
  for(const [px,py] of game.pads){
   assert.ok(Math.abs(px*1.35-x)>=37||py*1.35<=y-39||py*1.35>=y+19,'pad '+day)
  }
  for(let i=1;i<preview.route.length;i++){
   const [a,b]=preview.route[i-1],[u,v]=preview.route[i]
   if(game.biome!=='highlands'||i===preview.route.length-1)assert.ok(a===u||b===v,'diagonal '+day)
   const l=Math.min(a,u),r=Math.max(a,u),t=Math.min(b,v),s=Math.max(b,v)
   assert.ok(r*1.35<=x-37||l*1.35>=x+37||s*1.35<=y-39||t*1.35>=y+19,'wall '+day)
   for(const [px,py] of game.pads){
    assert.ok(GameMap.dist([px,py],GameMap.project([a,b],[u,v],[px,py]))>=19,'road near pad '+day)
   }
  }
 }
 assert.equal(approaches.size,4)
})

test('defenders turn, attack and preserve legacy icons on both maps',async t=>{
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const page=await browser.newPage({offline:true,viewport:{width:360,height:760},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(10000)
 await page.goto(pathToFileURL(path.resolve('dev/defenders.html')).href)
 await page.waitForFunction(()=>game?.biome==='woodland')
 const results=await page.evaluate(()=>{
  const icon=GameArt.icon('knight')
  GameArt.useDefenderArt(false)
  const original=GameArt.icon('knight')
  GameArt.useDefenderArt(true)
  return {
   icons:icon!==original&&icon===GameArt.icon('knight'),
   directions:[[1,0],[0,1],[-1,0],[0,-1]].map(v=>DefenderArt.facing(...v)),
   fits:document.documentElement.scrollWidth<=innerWidth
  }
 })
 assert.deepEqual(results,{icons:true,directions:['right','down','left','up'],fits:true})
 const front=await page.evaluate(()=>{
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d')
  ctx.translate(32,32)
  function pose(left){
   ctx.clearRect(-32,-32,64,64)
   const shot=left==null?null:{duration:.46,left,aim:Math.PI/2,face:1}
   DefenderArt.paint(ctx,'ranger','down',0,shot)
   return canvas.toDataURL()
  }
  const idle=pose(null)
  return {start:pose(.46)===idle,draw:pose(.32)!==idle,end:pose(0)===idle}
 })
 assert.deepEqual(front,{start:true,draw:true,end:true})
 const poses=async()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
  resolve(cards.map(c=>c.canvas.toDataURL()))
 })))
 const idle=[]
 for(const dir of results.directions){
  await page.click('[data-dir="'+dir+'"]')
  idle.push(await poses())
  await page.click('#attack')
  const attack=await poses()
  attack.forEach((image,i)=>assert.notEqual(image,idle.at(-1)[i]))
  await page.click('#attack')
 }
 idle[0].forEach((_,i)=>assert.equal(new Set(idle.map(row=>row[i])).size,4))
 await page.click('[data-day="20815"]')
 await page.waitForFunction(()=>game.biome==='marshlands')
 await page.selectOption('#hero','mage')
 await page.click('#attack')
 await page.waitForFunction(()=>game.hero==='mage'&&game.fx.length)
 const map=()=>page.locator('#map').evaluate(el=>el.toDataURL())
 const proposal=await map()
 await page.click('[data-keep="0"]')
 await poses()
 assert.notEqual(proposal,await map())
 await page.selectOption('#assault','wolf,guard,goblin')
 const siege=await page.evaluate(()=>{
  const canvas=document.createElement('canvas')
  canvas.width=166
  canvas.height=144
  const shot=(time,group=raiders)=>{
   terrain[1](time,group,canvas.getContext('2d'))
   return canvas.toDataURL()
  }
  const clear=shot(4)
  return {
   count:raiders.length,
   entry:shot(.05,['ogre'])!==shot(.35,['ogre']),
   alarm:shot(2.1)!==clear,
   reset:shot(3.5)===clear,
   reduced:!playing
  }
 })
 assert.deepEqual(siege,{count:3,entry:true,alarm:true,reset:true,reduced:true})
 await page.click('[data-keep="1"]')
 for(const from of ['above','below','right','left']){
  await page.click('[data-from="'+from+'"]')
  await page.waitForFunction(dir=>CastleArt.layout(game).from===dir,from)
  await page.locator('#siege input').fill('0.12')
  await poses()
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 }
 assert.deepEqual(errors,[])
})

test('live waves breach the gate from all four directions and clear the alarm after combat',async t=>{
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const page=await browser.newPage({offline:true,reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(path.resolve('dev/defenders.html')).href)
 await page.waitForFunction(()=>game?.biome==='woodland')
 const results=await page.evaluate(async()=>{
  const samples=[]
  for(const day of [20816,20819,20856,20840]){
   await Releases.prepare({day,generatorVersion:GameMap.versionForDay(day),rulesetVersion:GameConfig.versionForDay(day)})
   const g=Simulation.createGame(day)
   const board=CastleArt.board(g)
   const [cx,cy]=CastleArt.layout(g).keep.map(v=>Math.round(v*1.35))
   const ground=board.getContext('2d')
   const redAt=y=>ground.getImageData(cx,cy+y,1,1).data[0]
   if(!(redAt(-3)<20&&redAt(8)>40&&redAt(8)<redAt(16)&&redAt(16)<redAt(22)))
    throw Error('Missing gate shadow on day '+day)
   const lit=document.createElement('canvas')
   lit.width=board.width
   lit.height=board.height
   const siege=lit.getContext('2d')
   siege.drawImage(board,0,0)
   siege.translate(cx,cy)
   CastleArt.alarm(siege,0)
   if(siege.getImageData(cx,cy+8,1,1).data[0]!==redAt(8))throw Error('Siege repainted road')
   const ctx=document.createElement('canvas').getContext('2d')
   ctx.canvas.width=540
   ctx.canvas.height=351
   ctx.scale(1.35,1.35)
   function alarm(){
    ctx.clearRect(0,0,400,260)
    board.siege.paint(ctx,false,.75)
    return ctx.getImageData(0,0,540,351).data.some(v=>v)
   }
   Simulation.launch(g)
   const life=g.life
   let warning=false,maxError=0
   for(let i=0;i<1200&&g.stage==='fight'&&g.life===life;i++){
    Simulation.step(g,.1)
    const shown=board.siege.update(false)
    if(g.life===life&&shown.mobs[0]?.eta<1.35){
     warning||=alarm()
     const point=board.siege.castPoint(shown.mobs[0].p)
     maxError=Math.max(maxError,GameMap.dist(point,g.mobs[0].p))
    }
   }
   samples.push([CastleArt.layout(g).from,warning,maxError<.01,life-g.life,alarm()])
   // Force one last ogre across the line on the last tick of a wave.
   g.next=g.queues[g.wave].length
   g.recovery=0
   g.attacks=[]
   const length=g.route.slice(1).reduce((n,p,i)=>n+GameMap.dist(p,g.route[i]),0)
   g.mobs=[{id:'ogre',hp:100,max:100,key:100,progress:length-.01,p:GameMap.position(g.route,length-.01),flash:0}]
   board.siege.update(false)
   const before=g.life
   Simulation.step(g,.1)
   board.siege.update(false)
   if(g.stage!=='build'||before-g.life!==4||!alarm())throw Error('Missing final breach')
   if(day===20840){
    for(let i=0;i<14;i++){
     await new Promise(resolve=>setTimeout(resolve,105))
     board.siege.update(false)
    }
    if(alarm())throw Error('Alarm remained active in break')
   }
  }
  return samples
 })
 assert.deepEqual(results,['left','right','above','below'].map(from=>[from,true,true,1,true]))
 assert.deepEqual(errors,[])
})
