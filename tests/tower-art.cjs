const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

test('all nine shop, upgrade and map sprites use the new tower artwork',async t=>{
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const page=await browser.newPage({offline:true,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(6000)
 await page.clock.setFixedTime(new Date(20816*86400000))
 await page.goto(pathToFileURL(path.resolve('index.html')).href)
 await page.click('#chooseSquad')
 await page.click('#ready')
 // Fund every upgrade in this isolated browser session.
 await page.evaluate(()=>{
  const save=JSON.parse(localStorage.ddGame)
  save.gold=1200
  localStorage.ddGame=JSON.stringify(save)
 })
 await page.reload()
 await page.waitForSelector('[data-action="tower archer"]')
 await page.evaluate(()=>{
  const ctx=document.querySelector('#map').getContext('2d')
  const blit=ctx.drawImage.bind(ctx)
  window.drawn=new Set()
  ctx.drawImage=(image,...args)=>{
   if(image.width===38)window.drawn.add(image)
   blit(image,...args)
  }
 })
 const sprites=new Set()
 for(const [site,id] of ['archer','fort','spire'].entries()){
  for(let level=1;level<=3;level++){
   const action=level===1?'tower '+id:'upgrade'
   const card=page.locator('[data-action="'+action+'"]')
   const src=await card.locator('img').first().getAttribute('src')
   assert.equal(src,await page.evaluate(([id,level])=>TowerArt.draw(id,level).toDataURL(),[id,level]))
   sprites.add(src)
   await card.click()
   if(level===1){
    await page.click('[data-site="'+site+'"]')
    await page.click('[data-site="'+site+'"]')
   }
   await page.waitForFunction(([id,level])=>window.drawn.has(TowerArt.draw(id,level)),[id,level])
   assert.match(await page.textContent('#shop'),new RegExp('Lv '+level))
  }
  await page.click('[data-action="cancel"]')
 }
 assert.equal(sprites.size,9)
 assert.deepEqual(errors,[])
})
