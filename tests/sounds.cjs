const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {GameConfig}=require('./engine.cjs')

test('only new attacks play, with one sound per hero attack in an enabled release',()=>{
 const {runInNewContext}=require('node:vm')
 const {readFileSync}=require('node:fs')
 const heard=[]
 const sound=runInNewContext(readFileSync('js/battle-sound.js','utf8')+'\nbattleSound()',{
  window:{AudioContext:true},AudioContext:class{state='running'},
  combatMix:{volume:40,width:.62},combatDesign:()=>({}),
  combatAudio:()=>({master:{},play:id=>heard.push(id)})
 })
 const fx=(kind,hero=false)=>({kind,p:[20,10],hero})
 const game={width:100,fx:[fx('meteor')]}
 sound.reset(game,false)
 sound.unlock()
 game.fx.push(fx('arrow'))
 sound.update(game,1,false)
 assert.deepEqual(heard,[])
 sound.reset(game,true)
 sound.unlock()
 for(const hero of ['knight','ranger','mage']){
  game.hero=hero
  game.fx.push(fx('hero'),fx('impact'))
  if(hero!=='knight')game.fx.push(fx(hero==='mage'?'beam':'arrow',true))
  sound.update(game,1,false)
 }
 for(const kind of ['arrow','slash','beam','meteor','volley','slam'])game.fx.push(fx(kind))
 sound.update(game,1,false)
 sound.update(game,1,false)
 assert.deepEqual(heard,['knight','ranger','mage','archer','fort','spire','meteor','volley','slam'])
})

test('combat plays new attacks once, pauses audio and remembers sound settings',async t=>{
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const page=await browser.newPage({viewport:{width:375,height:800}})
 page.setDefaultTimeout(9000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.clock.setFixedTime(new Date(20811*86400000))
 await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 await page.evaluate(()=>{
  window.events=[]
  const create=combatAudio
  window.combatAudio=ctx=>{
   const engine=create(ctx),play=engine.play
   window.output=engine
   engine.play=(id,design,options)=>{
    events.push({id,...options})
    return play(id,design,options)
   }
   return engine
  }
 })
 await page.click('#chooseSquad')
 await page.click('#ready')
 await page.click('[data-action="tower archer"]')
 assert.deepEqual(await page.evaluate(()=>window.events),[])
 await page.click('[data-site="0"]')
 assert.deepEqual(await page.evaluate(()=>window.events.map(e=>e.id)),['place'])
 await page.click('[data-site="0"]')
 await page.click('[data-action="upgrade"]')
 assert.deepEqual(await page.evaluate(()=>window.events.map(e=>e.id)),['place'])
 await page.click('#start')
 await page.click('#speed')
 await page.click('#meteor')
 await page.locator('#map').click({position:{x:10,y:10}})
 await page.waitForFunction(()=>window.events.some(e=>e.id==='meteor'))
 await page.waitForFunction(()=>{
  const samples=new Float32Array(1024)
  output.meter.getFloatTimeDomainData(samples)
  return samples.some(v=>Math.abs(v)>.001)
 })
 await page.waitForFunction(()=>window.events.some(e=>e.id==='archer'))
 await page.click('#pause')
 await page.waitForFunction(()=>output.meter.context.state==='suspended')
 const shots=await page.evaluate(()=>window.events)
 assert.equal(shots.filter(e=>e.id==='meteor').length,1)
 assert.ok(shots.find(e=>e.id==='meteor').pan<0)
 assert.equal(shots.find(e=>e.id==='meteor').speed,2)
 await page.click('#modal .settingsLink')
 await page.fill('#combatVolume','28')
 await page.check('#muteCombat')
 await page.keyboard.press('Escape')
 await page.getByText('Resume wave',{exact:true}).click()
 await page.waitForFunction(()=>output.meter.context.state==='running'&&output.master.value<.001)
 await page.reload()
 await page.click('#modal .settingsLink')
 assert.equal(await page.inputValue('#combatVolume'),'28')
 assert.ok(await page.isChecked('#muteCombat'))
 assert.deepEqual(errors,[])
})

test('sound playground renders every combat effect and keeps mixes independent',async t=>{
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const page=await browser.newPage({viewport:{width:320,height:700}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(path.resolve(__dirname,'../dev/sounds.html')).href)
 const {towers,spells,heroes,units}=GameConfig.get(3)
 const expected=[...towers,...spells,...heroes]
 assert.deepEqual(await page.evaluate(()=>ids),[...expected,'place'])
 assert.deepEqual(await page.evaluate(()=>names),[...expected.map(id=>units[id][0]),'Tower placement'])
 assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 const levels=await page.evaluate(async()=>{
  const results=[]
  for(const bank of ['A','B'])for(const id of [...ids,'mix']){
   const ctx=new OfflineAudioContext(2,48000*4,48000)
   const audio=combatAudio(ctx,GameMap.seed(813))
   audio.master.value=1
   if(id==='mix'){
    for(let j=0;j<60;j++){
     const i=j%3
     audio.play(ids[i],settings[bank][i],{mix:true,at:j*.034,pan:i-1,speed:2})
    }
    for(let i=3;i<6;i++)audio.play(ids[i],settings[bank][i],{mix:true,at:(i-3)*.72,speed:2})
    for(let i=6;i<10;i++)audio.play(ids[i],settings[bank][i],{mix:true,at:(i-6)*.47,speed:2})
   }else audio.play(id,settings[bank][ids.indexOf(id)])
   const data=await ctx.startRendering()
   for(let ch=0;ch<2;ch++){
    const samples=data.getChannelData(ch)
    const peak=samples.reduce((p,x)=>Math.max(p,Math.abs(x)),0)
    results.push({bank,id,ch,peak})
   }
  }
  return results
 })
 for(const r of levels)assert.ok(r.peak>.01&&r.peak<1,JSON.stringify(r))
 assert.equal(await page.evaluate(()=>combatDesign('place').length),.55)
 for(const [key,label] of [['7','Knight'],['8','Ranger'],['9','Mage'],['0','Tower placement']]){
  await page.keyboard.press(key)
  assert.equal(await page.textContent('#title'),label)
 }
 await page.check('[aria-label="Include Mage in wave"]')
 assert.equal(await page.locator('#heroes input:checked').count(),1)
 assert.equal(await page.locator('#casts input:checked').count(),2)
 const beams=await page.evaluate(async()=>{
  const results=[]
  for(const id of ['spire','mage'])for(const seconds of [.03,.18,.36,3.5]){
   const ctx=new OfflineAudioContext(1,48000*4,48000)
   const audio=combatAudio(ctx,GameMap.seed(813))
   const hold=seconds===.03||seconds===3.5
   const release=audio.play(id,{...settings.A[ids.indexOf(id)],space:0},{hold,speed:seconds===.18?2:1})
   const pause=hold&&ctx.suspend(seconds)
   const rendering=ctx.startRendering()
   if(hold){
    await pause
    release()
    await ctx.resume()
   }
   const samples=(await rendering).getChannelData(0)
   function peak(start,end){
    return samples.subarray(Math.round(start*48000),Math.round(end*48000))
     .reduce((p,x)=>Math.max(p,Math.abs(x)),0)
   }
   results.push([seconds,peak(seconds-.02,seconds),peak(seconds+.19,4)])
  }
  return results
 })
 for(const [seconds,on,off] of beams){
  assert.ok(on>.001,'Beam should sustain for '+seconds)
  assert.ok(off<.0001,'Beam should fade after '+seconds)
 }
 await page.keyboard.press('9')
 await page.keyboard.down('h')
 assert.equal(await page.textContent('#status'),'Mage · Sustaining')
 assert.equal(await page.getAttribute('#beam','aria-pressed'),'true')
 await page.keyboard.up('h')
 assert.equal(await page.getAttribute('#beam','aria-pressed'),'false')
 await page.keyboard.press('6')
 assert.equal(await page.textContent('#title'),'Quake')
 await page.locator('#knobs input').first().fill('53')
 await page.click('[data-bank="B"]')
 assert.notEqual(await page.locator('#knobs input').first().inputValue(),'53')
 await page.click('[data-bank="A"]')
 await page.reload()
 await page.click('#sound5')
 assert.equal(await page.locator('#knobs input').first().inputValue(),'53')
 await page.click('#wave')
 await page.click('[data-speed="2"]')
 await page.waitForFunction(()=>speed===2&&timer&&samples.some(v=>Math.abs(v)>.001))
 await page.click('#mute')
 await page.waitForFunction(()=>audio.master.value<.001)
 await page.keyboard.press('Space')
 assert.equal(await page.textContent('#status'),'Stopped')
 assert.equal(await page.evaluate(()=>localStorage.getItem('ddGame')),null)
 assert.deepEqual(errors,[])
})
