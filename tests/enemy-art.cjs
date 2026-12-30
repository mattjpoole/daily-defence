const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

test('local Highlands sprite viewer loads its stylesheet at desktop and phone widths',async t=>{
 const server=require('node:http').createServer(require('../dev/serve.cjs').serve)
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const page=await browser.newPage()
 await page.goto('http://127.0.0.1:'+server.address().port+'/dev/enemies.html#highlands')
 await page.waitForFunction(()=>game?.biome==='highlands')
 for(const width of [1296,320]){
  await page.setViewportSize({width,height:695})
  assert.equal(await page.locator('.transport').evaluate(el=>getComputedStyle(el).display),'flex')
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
 }
})

test('Highlands combat keeps rider and Berserk states visible at both speeds with reduced motion',async t=>{
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const page=await browser.newPage({offline:true})
 const url=pathToFileURL(path.resolve('index.html'))
 url.search='seed=20818&generator=5&playtest=5&family=glen&encounter=reivers'
 await page.goto(url.href)
 await page.waitForSelector('#chooseSquad')
 for(const width of [375,1296]){
  await page.setViewportSize({width,height:695})
  for(const reducedMotion of ['reduce','no-preference']){
   await page.emulateMedia({reducedMotion})
   const runs=await page.evaluate(()=>{
    const canvas=document.createElement('canvas')
    document.body.append(canvas)
    canvas.style.width=Math.min(innerWidth-20,840)+'px'
    const render=GameArt.createRenderer(canvas)
    const g=Simulation.createGame(20818,5,5,{family:'glen',encounter:'reivers'})
    const terrain=CastleArt.board(g)
    const original=EnemyArt.draw
    const states=['golem','elite_golem','berserker','elite_berserker','elite_berserker','elite_berserker']
    const records=[]
    EnemyArt.draw=(id,frame,dir,hit,rage)=>{
     if(frame!==undefined)records.push([id,frame,!!rage])
     return original(id,frame,dir,hit,rage)
    }
    try{
     return [1,2].map(speed=>{
      records.length=0
      for(let tick=0;tick<18;tick++){
       g.mobs=states.map((id,key)=>({
        id,key,hp:10,max:20,dismounted:key>=4,berserk:key===5,
        progress:42+key*72+tick*speed
       }))
       render(g,terrain,null,null,null)
      }
      return [...new Set(records.map(([id,frame,rage])=>id+'/'+rage+'/'+frame))].sort()
     })
    }finally{
     EnemyArt.draw=original
     canvas.remove()
    }
   })
   const poses=reducedMotion==='reduce'?[0]:[0,1,2,3]
   const expected=['golem/false','elite_golem/false','berserker/false','elite_berserker/false','berserker/true']
   for(const run of runs)assert.deepEqual(run,expected.flatMap(id=>poses.map(frame=>id+'/'+frame)).sort())
  }
 }
})

test('all poses mirror, flash and share their silhouettes with the forecast',async t=>{
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const page=await browser.newPage({offline:true,viewport:{width:320,height:640}})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.setDefaultTimeout(10000)
 await page.goto(pathToFileURL(path.resolve('dev/enemies.html')).href)
 await page.waitForFunction(()=>game?.biome==='woodland')
 const poses=await page.evaluate(()=>{
  const pixels=el=>el.getContext('2d').getImageData(0,0,28,28).data
  return [...ids,'golem','elite_golem','berserker','elite_berserker'].map(id=>{
   const frames=new Set()
   for(let i=0;i<4;i++){
    for(const dir of ['right','down','left','up']){
     const pose=EnemyArt.draw(id,i,dir)
     frames.add(pose.toDataURL())
     const a=pixels(pose),h=pixels(EnemyArt.draw(id,i,dir,true))
     if(a.every((v,j)=>v===h[j]))throw Error(id+' missing hit tint')
     if(a.some((v,j)=>j%4===3&&v!==h[j]))throw Error(id+' changed shape on hit')
     if(id==='wolf'&&a.some((v,j)=>j%4===0&&Math.abs(v-a[j+2])>16))throw Error('Wolf coat colour')
    }
    const a=pixels(EnemyArt.draw(id,i,'right')),b=pixels(EnemyArt.draw(id,i,'left'))
    for(let j=0;j<a.length;j++){
     const x=Math.floor(j/4)%28
     if(a[j]!==b[j+(27-2*x)*4])throw Error(id+' mirror mismatch')
    }
   }
   return frames.size
  })
 })
 assert.deepEqual(poses,Array(9).fill(16))
 assert.equal(await page.locator('#elites canvas').count(),18)
 assert.ok(await page.evaluate(()=>pairs.filter(p=>p.id.startsWith('elite_')).every(({id})=>{
  for(const dir of ['left','right','up','down'])for(let i=0;i<4;i++){
   if(EnemyArt.draw(id,i,dir).toDataURL()===EnemyArt.draw(id.slice(6),i,dir).toDataURL())return false
  }
  return true
 })))
 assert.deepEqual(await page.evaluate(()=>{
  const route=[[0,0],[0,10],[10,10],[10,0],[0,0]]
  return [0,9.99,10,19.99,20,29.99,30].map(p=>EnemyArt.facing(route,p))
 }),['down','down','right','right','up','up','left'])
 assert.equal(await page.evaluate(()=>document.body.scrollWidth),320)
 await page.click('[data-day="20815"]')
 await page.waitForFunction(()=>game.biome==='marshlands')
 await page.click('[data-new="0"]')
 await page.click('[data-new="1"]')
 await page.click('[data-day="20818"]')
 await page.waitForFunction(()=>game.biome==='highlands'&&game.mobs.some(m=>m.berserk))
 assert.ok(await page.evaluate(()=>['left','right','down','up'].every(dir=>
  EnemyArt.draw('berserker',0,dir).toDataURL()!==EnemyArt.draw('berserker',0,dir,false,true).toDataURL())))
 await page.click('#flash')
 for(const dir of ['down','left','up','right']){
  await page.click('[data-dir="'+dir+'"]')
  assert.equal(await page.evaluate(()=>direction),dir)
 }
 await page.click('#step')
 await page.click('#step')
 assert.equal(await page.evaluate(()=>paused&&pose===1),true)
 await page.click('#phone')
 await page.click('#speed')
 await page.click('#pause')
 await page.clock.setFixedTime(new Date(20816*86400000))
 await page.goto(pathToFileURL(path.resolve('index.html')).href)
 await page.evaluate(()=>{localStorage.ddMusic='{"muted":true}'})
 await page.click('#chooseSquad')
 await page.click('#ready')
 await page.waitForSelector('#incoming button img')
 assert.ok(await page.evaluate(()=>Array.from(document.querySelectorAll('#incoming button')).every(b=>{
  const id=b.dataset.action.split(' ')[1]
  return b.querySelector('img').src===EnemyArt.draw(id).toDataURL()
 })))
 await page.click('[data-action="tower archer"]')
 await page.click('[data-site="0"]')
 await page.click('#start')
 await page.waitForFunction(()=>JSON.parse(localStorage.ddGame).mobs.length>0)
 assert.deepEqual(errors,[])
})
