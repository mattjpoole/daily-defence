const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

for(const biome of ['woodland','marshlands'])test(biome+' plays offline, changes arrangement on one clock and loops',async t=>{
 const marsh=biome==='marshlands'
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const page=await browser.newPage({offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(10000)
 await page.goto(pathToFileURL(path.resolve(__dirname,'../dev/'+biome+'.html')).href)
 assert.equal(await page.locator('#beats i').count(),marsh?8:6)
 for(const width of [320,768,1280]){
  await page.setViewportSize({width,height:850})
  assert.equal(await page.evaluate(()=>document.body.scrollWidth),width)
 }
 const levels=await page.evaluate(async()=>{
  const rate=22050
  const offline=new OfflineAudioContext(2,Math.ceil(rate*bar*49),rate)
  const orchestra=musicPlayer(offline,score)
  for(let i=0;i<=48;i++){
   if(i%8===0)orchestra.stage(i%48/8,i*bar,0)
   orchestra.schedule(i,i*bar)
  }
  const rendered=await offline.startRendering()
  return [0,1].map(side=>{
   const samples=rendered.getChannelData(side)
   const energy=[]
   let peak=0
   for(let i=0;i<49;i++){
    const slice=samples.subarray(i*bar*rate,(i+1)*bar*rate)
    let sum=0
    for(const v of slice){peak=Math.max(peak,Math.abs(v));sum+=v*v}
    energy.push(sum/slice.length)
   }
   return {peak,floor:Math.min(...energy)}
  })
 })
 for(const {peak,floor} of levels)assert.ok(peak<1&&floor>.000001)
 await page.click('#play')
 await page.waitForFunction(()=>ctx.currentTime>.2)
 const audibleParts=()=>page.evaluate(()=>musicParts.filter((_,i)=>player.layers[i].level.value>0).map(([name])=>name))
 assert.deepEqual(await audibleParts(),marsh?['Reeds','Strings']:['Flute','Strings'])
 const start=await page.evaluate(()=>origin)
 await page.getByText('Wave 4',{exact:true}).click()
 await page.waitForFunction(()=>player.layers[5].level.value>.46)
 assert.equal(await page.evaluate(()=>player.layers.at(-1).level.value),0)
 await page.click('#fx')
 await page.click('[data-speed="2"]')
 await page.selectOption('#hero','mage')
 await page.getByText('Wave 5',{exact:true}).click()
 await page.waitForFunction(()=>player.layers.at(-1).level.value>.99)
 await page.waitForFunction(()=>{
  const data=new Float32Array(1024)
  player.layers.at(-1).meter.getFloatTimeDomainData(data)
  return data.some(v=>Math.abs(v)>.001)
 })
 assert.equal(await page.evaluate(()=>origin),start)
 await page.click('[data-id="meteor"]')
 await page.waitForFunction(()=>{
  const data=new Float32Array(1024)
  combat.meter.getFloatTimeDomainData(data)
  return data.some(v=>Math.abs(v)>.001)
 })
 await page.click('#rest')
 await page.waitForFunction(()=>player.layers[5].level.value<.2)
 assert.equal(await page.evaluate(()=>player.layers.at(-1).level.value),0)
 await page.click('[aria-label="Solo Horn"]')
 await page.waitForFunction(()=>player.layers[0].trim.value<.01&&player.layers[5].level.value>.99)
 await page.click('#reset')
 await page.click('#play')
 await page.waitForFunction(()=>ctx.state==='suspended')
 await page.check('#tour')
 await page.click('#rewind')
 await page.click('#play')
 await page.waitForFunction(()=>ctx.state==='running'&&phase===0)
 await page.waitForFunction(()=>phase===1,null,{timeout:32000})
 await page.waitForFunction(()=>player.layers[0].level.value>.84)
 assert.deepEqual(await audibleParts(),marsh?['Pizzicato','Reeds','Strings']:['Harp','Flute','Strings','Drums'])
 await page.getByText('Wave 2',{exact:true}).click()
 await page.waitForFunction(()=>player.layers[3].level.value>.48)
 assert.deepEqual(await audibleParts(),marsh?['Pizzicato','Reeds','Strings','Footsteps']:['Harp','Flute','Strings','Short bows','Drums'])
 assert.deepEqual(errors,[])
})
