const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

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
  return ids.map(id=>{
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
 assert.deepEqual(poses,[16,16,16,16,16])
 assert.equal(await page.locator('#elites canvas').count(),12)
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
 await page.click('#flash')
 for(const dir of ['down','left','up','right']){
  await page.click('[data-dir="'+dir+'"]')
  assert.equal(await page.evaluate(()=>direction),dir)
 }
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
