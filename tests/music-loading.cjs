// Both fixture days use the production schedule on a temporary local server.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createServer}=require('node:http')
const {mkdtempSync,readFileSync,rmSync,readdirSync}=require('node:fs')
const {tmpdir}=require('node:os')
const path=require('node:path')
const {gzipSync}=require('node:zlib')
const {chromium}=require('playwright')
const {build}=require('../scripts/version.cjs')

test('music starts on a slow connection without blocking play and reuses cached banks',async t=>{
 const root=mkdtempSync(path.join(tmpdir(),'dd-music-load-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 build(root,{})
 const files=new Map()
 const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png'}
 for(const file of readdirSync(root,{recursive:true})){
  const type=types[path.extname(file)]
  if(!type)continue
  const url='/'+file.split(path.sep).join('/')
  const data=readFileSync(path.join(root,file))
  files.set(url,{type,body:gzipSync(data)})
 }
 const musicAsset=url=>/-(samples|score)[.]js$/.test(url)
 let bytes=0
 // Chrome throttles reads after Node has queued the response. Keep the
 // socket open through the 75-second signal check while those bytes drain.
 const server=createServer({keepAliveTimeout:90000},(req,res)=>{
  const url=new URL(req.url,'http://localhost').pathname
  const asset=files.get(url==='/'?'/index.html':url)
  if(!asset){res.writeHead(404).end();return}
  if(musicAsset(url))bytes+=asset.body.length
  res.writeHead(200,{'Content-Type':asset.type,'Content-Encoding':'gzip',
   'Content-Length':asset.body.length,'Cache-Control':url.startsWith('/js/music/')?'public, max-age=3600':'no-store'})
  res.end(asset.body)
 })
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 for(const [day,biome] of [[21140,'woodland'],[21071,'marshlands']]){
  const context=await browser.newContext({viewport:{width:375,height:812}})
  for(const cold of [true,false]){
   const page=await context.newPage()
   const errors=[],requests=[]
   bytes=0
   page.on('request',r=>{if(musicAsset(r.url()))requests.push(r.url())})
   page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText))
   page.on('pageerror',error=>errors.push(error.message))
   await page.clock.setFixedTime(new Date(day*86400000))
   const network=await context.newCDPSession(page)
   await network.send('Network.enable')
   await network.send('Network.emulateNetworkConditions',{offline:false,latency:150,
    downloadThroughput:200000,uploadThroughput:93750})
   await page.goto('http://127.0.0.1:'+server.address().port+'/')
   await page.waitForSelector('#chooseSquad')
   assert.match(await page.textContent('#version'),/^v0\.6\.0 /)
   await page.evaluate(()=>{
    const make=musicPlayer
    window.musicPlayer=(ctx,score)=>{
     window.musicContext=ctx
     const player=make(ctx,score)
     window.playingBiome=Object.keys(musicScores).find(b=>musicScores[b]===score)
     const data=new Float32Array(1024)
     function listen(){
      if(player.layers.some(({meter})=>{
       meter.getFloatTimeDomainData(data)
       return data.some(v=>Math.abs(v)>.0001)
      }))window.firstSignal=performance.now()
      else requestAnimationFrame(listen)
     }
     listen()
     return player
    }
    document.addEventListener('click',()=>window.firstClick=performance.now(),{capture:true,once:true})
   })
   assert.equal(requests.length,0)
   await page.click('#chooseSquad')
   await page.click('#ready')
   await page.click('[data-action="tower archer"]')
   await page.click('#sites button:enabled')
   await page.click('#start')
   await page.waitForFunction(()=>JSON.parse(localStorage.ddGame).stage==='fight')
   const wave=await page.evaluate(()=>performance.now()-window.firstClick)
   try{
    await page.waitForFunction(()=>window.firstSignal,null,{timeout:75000})
   }catch(error){
    const state=await page.evaluate(()=>({visibility:document.visibilityState,
     audio:window.musicContext?.state,playing:window.playingBiome,
     loaded:performance.getEntriesByType('resource').filter(e=>e.name.includes('/music/')).map(e=>e.name)}))
    t.diagnostic(JSON.stringify({biome,cold,bytes,requests,errors,state}))
    throw error
   }
   const result=await page.evaluate(()=>({biome:window.playingBiome,signal:window.firstSignal-window.firstClick}))
   t.diagnostic([biome,cold?'cold':'warm',bytes+' bytes','wave '+Math.round(wave)+' ms',
    'music '+Math.round(result.signal)+' ms'].join(' | '))
   assert.equal(result.biome,biome)
   assert.equal(requests.length,biome==='woodland'?2:3)
   if(cold){
    assert.ok(bytes>1000000)
    assert.ok(wave<result.signal)
   }else assert.equal(bytes,0)
   assert.deepEqual(errors,[])
   await page.close()
   // Keep Chrome's HTTP cache but start the next visit without a checkpoint.
   if(cold)await context.addInitScript(()=>localStorage.clear())
  }
  await context.close()
 }
})
