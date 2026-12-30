const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {mkdtempSync,rmSync}=require('node:fs')
const {tmpdir}=require('node:os')
const path=require('node:path')
const {build}=require('../scripts/version.cjs')

test('wave breaks retain the cleared wave, results and practice return to planning',async()=>{
 const {readFileSync}=require('node:fs')
 const {runInNewContext}=require('node:vm')
 const stages=[],players=[],loads=[]
 const document={hidden:false}
 class Context{
  state='running'
  currentTime=0
  async suspend(){this.state='suspended'}
  async resume(){this.state='running'}
  async close(){this.state='closed'}
 }
 const music=runInNewContext(readFileSync('js/music/soundtrack.js','utf8')+'\ngameMusic()',{
  window:{AudioContext:Context},AudioContext:Context,document,
  audioPreference:()=>({value:.3}),setInterval:()=>1,clearInterval:()=>{},
  loadGameScript:async file=>loads.push(file),
  musicScores:{woodland:'woodland',marshlands:'marshlands'},
  musicPlayer(ctx,score){
   players.push({ctx,score})
   return {bar:2,volume:{setTargetAtTime(){}},schedule(){},stop(){},
    stage(index,time,duration,between){stages.push([index,between])}}
  }
 })
 const game={stage:'build',wave:0}
 music.reset(game,false)
 music.unlock()
 assert.equal(loads.length,0)
 music.reset(game,true)
 await new Promise(setImmediate)
 for(let i=0;i<5;i++){
  music.update({stage:'fight',wave:i},false)
  assert.deepEqual(stages.at(-1),[i+1,false])
  if(i<4){
   music.update({stage:'build',wave:i+1},false)
   assert.deepEqual(stages.at(-1),[i+1,true])
  }
 }
 music.update({stage:'won',wave:4},true)
 assert.deepEqual(stages.at(-1),[0,false])
 music.reset({...game,practice:true},true)
 assert.equal(players.length,1)
 document.hidden=true
 music.visibility()
 assert.equal(players[0].ctx.state,'suspended')
 document.hidden=false
 music.visibility()
 assert.equal(players[0].ctx.state,'running')
 music.reset({...game,biome:'marshlands'},true)
 await new Promise(setImmediate)
 assert.equal(players[0].ctx.state,'closed')
 assert.equal(players[1].score,'marshlands')
 assert.equal(loads.filter(file=>file.endsWith('woodland-samples.js')).length,1)
})

test('the built game adapts music independently of battle effects',async t=>{
 const root=mkdtempSync(path.join(tmpdir(),'dd-music-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 build(root,{})
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 for(const [day,biome] of [[20815,'marshlands'],[20816,'woodland']]){
  const page=await browser.newPage({offline:true,viewport:{width:320,height:568}})
  const errors=[],assets=[]
  page.setDefaultTimeout(12000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/-(samples|score)\.js$/.test(r.url()))assets.push(r.url())})
  await page.clock.setFixedTime(new Date(day*86400000))
  await page.goto(pathToFileURL(path.join(root,'index.html')).href)
  await page.waitForSelector('#chooseSquad')
  assert.equal(assets.length,0)
  await page.evaluate(()=>{
   const create=musicPlayer
   window.musicPlayer=(ctx,score)=>{
    const player=create(ctx,score)
    window.track={ctx,player,biome:Object.keys(musicScores).find(k=>musicScores[k]===score)}
    return player
   }
  })
  await page.click('#chooseSquad')
  await page.waitForFunction(()=>{
   if(!window.track)return false
   const a=new Float32Array(1024)
   track.player.layers[2].meter.getFloatTimeDomainData(a)
   return a.some(v=>Math.abs(v)>.0001)
  })
  assert.equal(await page.evaluate(()=>track.biome),biome)
  assert.equal(assets.length,biome==='woodland'?2:3)
  assert.equal(await page.evaluate(()=>track.player.layers[0].level.value),0)
  await page.click('#ready')
  await page.click('#settings')
  assert.equal(await page.inputValue('#musicVolume'),'30')
  assert.equal(await page.inputValue('#combatVolume'),'40')
  assert.ok(await page.locator('#artboard').evaluate(el=>el.scrollWidth<=el.clientWidth))
  await page.fill('#musicVolume','36')
  await page.check('#muteCombat')
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>track.player.volume.value>.35)
  await page.click('[data-action="tower archer"]')
  await page.click('[data-site="0"]')
  await page.click('#start')
  await page.click('#speed')
  await page.waitForFunction(()=>track.player.layers[0].level.value>.8)
  await page.click('#pause')
  await page.waitForFunction(()=>track.player.volume.value<.19)
  assert.equal(await page.evaluate(()=>track.ctx.state),'running')
  await page.click('#modal .settingsLink')
  await page.check('#muteMusic')
  await page.waitForFunction(()=>track.ctx.state==='suspended')
  await page.uncheck('#muteCombat')
  assets.length=0
  await page.reload()
  await page.click('#modal .settingsLink')
  assert.equal(assets.length,0)
  assert.equal(await page.inputValue('#musicVolume'),'36')
  assert.ok(await page.isChecked('#muteMusic'))
  assert.ok(!await page.isChecked('#muteCombat'))
  await page.uncheck('#muteMusic')
  await page.waitForFunction(()=>Object.keys(musicScores).length===1)
  await page.keyboard.press('Escape')
  await page.getByText('Resume wave',{exact:true}).click()
  assert.deepEqual(errors,[])
  await page.close()
 }
})

test('Highlands preview plays the hybrid score without downloading recorded drones',async t=>{
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const page=await browser.newPage({offline:true})
 const files=[],errors=[]
 page.on('request',r=>files.push(r.url().split('/').at(-1)))
 page.on('pageerror',e=>errors.push(e.message))
 const url=pathToFileURL(path.resolve('index.html'))
 url.search='generator=5&playtest=5&family=glen&encounter=awakening&seed=20819'
 await page.goto(url.href)
 await page.waitForSelector('#chooseSquad')
 assert.ok(!files.includes('highlands-samples.js'))
 await page.evaluate(()=>{
  const create=musicPlayer
  window.musicPlayer=(ctx,score)=>{
   const player=create(ctx,score)
   window.track={ctx,player,score}
   return player
  }
 })
 await page.click('#chooseSquad')
 await page.waitForFunction(()=>window.track?.ctx.currentTime>.3)
 assert.deepEqual(files.filter(f=>/-(samples|score)\.js$/.test(f)).sort(),
  ['highlands-samples.js','highlands-score.js','woodland-samples.js'])
 assert.ok(!files.includes('highlands-pipes.js'))
 assert.ok(await page.evaluate(()=>{
  const {ctx,score,player}=track
  const {chanter,drone}=score.musicScore.voices
  const bytes=Uint8Array.from(atob(highlandChanter[62]),ch=>ch.charCodeAt(0))
  const words=new Int16Array(bytes.buffer)
  const data=chanter.sample(ctx,62).buffer.getChannelData(0)
  return score===musicScores.highlands&&player.layers[4].level.value===0&&
   !chanter.alternate&&!drone.alternate&&words.every((v,i)=>data[i]===v/32768)
 }))
 assert.deepEqual(errors,[])
})
