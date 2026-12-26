// Optional real-browser checks. The production test command needs only Node.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {readFileSync,mkdtempSync,rmSync}=require('node:fs')
const {build}=require('../scripts/version.cjs')
const {applicationVersion}=require('./engine.cjs')
const saved=require('./saved-wave.json')
const url=pathToFileURL(path.join(__dirname,'../index.html')).href

test('filesystem game',async t=>{
 const published=mkdtempSync(path.join(require('node:os').tmpdir(),'daily-defence-browser-'))
 t.after(()=>rmSync(published,{recursive:true,force:true}))
 build(published,{})
 const asset=file=>path.join(published,file)
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 async function open(t,storage={},width=375,startURL=url){
  const context=await browser.newContext({viewport:{width,height:800}})
  const page=await context.newPage()
  context.setDefaultTimeout(5000)
  const errors=[]
  t.after(async()=>{
   await context.close()
   assert.deepEqual(errors,[])
  })
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(5000)
  await page.clock.setFixedTime(new Date(saved.day*86400000))
  await page.addInitScript(data=>{
   for(const [key,value] of Object.entries(data))localStorage.setItem(key,JSON.stringify(value))
  },storage)
  await page.goto(startURL)
  const action=name=>page.click('[data-action="'+name+'"]')
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.ddGame))
  return {page,action,state}
 }
 await t.test('squad, header and statistics distinguish current and best streaks',async t=>{
  const perfect={win:true,life:10}
  const ddResults={[saved.day-3]:perfect,[saved.day-2]:{win:true,life:7},[saved.day-1]:perfect}
  const {page}=await open(t,{ddResults},320)
  await page.waitForSelector('#ready')
  const numbers=selector=>page.locator(selector+' .streaks strong').allTextContents()
  assert.deepEqual(await numbers('#squadScreen'),['3','1'])
  await page.click('#ready')
  assert.equal(await page.textContent('#winStreak'),'3')
  assert.equal(await page.textContent('#perfectStreak'),'1')
  await page.click('#stats')
  assert.deepEqual(await numbers('#modal'),['3','1'])
  assert.deepEqual(await page.locator('#modal .streaks small').allTextContents(),['Best 3','Best 1'])
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 })
 await t.test('a leaky win shows both changes and a replay preserves the daily streaks',async t=>{
  const ddResults={[saved.day-1]:{win:true,life:10}}
  const ddGame={...saved,wave:4,life:8,before:8,stars:[true,false,true,true],
   next:saved.queues[4].length,mobs:[],fx:[],cool:{}}
  const {page,action}=await open(t,{ddGame,ddResults})
  await page.getByText('Resume wave',{exact:true}).click()
  await page.waitForSelector('[data-action="practice"]')
  assert.deepEqual(await page.locator('#modal .streaks strong').allTextContents(),['1 → 2','1 → 0'])
  assert.deepEqual(await page.locator('#modal .streaks small').allTextContents(),['Best 2','Best 1'])
  await action('practice')
  await page.waitForSelector('#ready')
  assert.equal(await page.textContent('#winStreak'),'2')
  assert.equal(await page.textContent('#perfectStreak'),'0')
  assert.match(await page.textContent('#squadStreaks'),/unchanged/)
 })
 await t.test('local seed picker links UTC dates and versions and pins a separate save through midnight',async t=>{
  const {page}=await open(t)
  await page.click('#squadScreen a[href="playtest.html"]')
  const seed=page.locator('[name="seed"]')
  await seed.fill('20812')
  assert.equal(await page.inputValue('#dateInput'),'2026-12-25')
  await page.click('#next')
  assert.equal(await seed.inputValue(),'20813')
  await page.fill('#dateInput','2026-12-27')
  assert.equal(await seed.inputValue(),'20814')
  await page.selectOption('[name="playtest"]','1')
  await page.click('button.primary')
  await page.locator('#squadMap').filter({hasText:/Ruleset v1 playtest.*Seed 20814/}).waitFor()
  await page.click('#ready')
  await page.clock.setFixedTime(new Date((saved.day+1)*86400000))
  await page.waitForTimeout(1150)
  assert.equal(await page.textContent('#clock'),'Fixed seed 20814')
  assert.ok(await page.isHidden('#squadScreen'))
  await page.reload()
  await page.waitForSelector('#start')
  assert.deepEqual(await page.evaluate(()=>{
   const game=JSON.parse(localStorage['ddPlaytest-1-1-20814'])
   return [game.day,game.rulesetVersion,game.practice,!!localStorage.ddGame,!!localStorage.ddResults]
  }),[20814,1,true,false,false])
  await page.click('footer+a')
  await seed.fill('20814')
  await page.click('button.primary')
  await page.locator('#squadMap').filter({hasText:/Ruleset v2 playtest.*Seed 20814/}).waitFor()
 })
 await t.test('the local squad screen links directly to the v2 playtest',async t=>{
  const {page}=await open(t)
  await page.getByRole('link',{name:'Start ruleset v2 playtest'}).click()
  await page.locator('#squadMap').filter({hasText:'Ruleset v2 playtest'}).waitFor()
  assert.equal(await page.locator('#playtestLink').count(),0)
  await page.click('#ready')
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.ddPlaytestV2).rulesetVersion),2)
 })
 await t.test('local v2 playtest bypasses pinned v1 results and keeps a separate checkpoint',async t=>{
  const ddResults={[saved.day]:{rulesetVersion:1,win:true,life:9,stars:[true,true,true,true,false]}}
  const {page,state}=await open(t,{ddGame:saved,ddResults},375,new URL('playtest-v2.html',url).href)
  await page.locator('#squadMap').filter({hasText:/Ruleset v2 playtest.*Briarwood Hollow/}).waitFor()
  await page.click('#ready')
  await page.click('#stats')
  assert.match(await page.textContent('#modal'),/1 played · 1 wins/)
  assert.ok(await page.isHidden('[data-action="today"]'))
  await page.keyboard.press('Escape')
  await page.click('[data-action="tower archer"]')
  await page.click('[data-site="0"]')
  await page.click('#start')
  await page.waitForFunction(()=>JSON.parse(localStorage.ddPlaytestV2).time>0)
  const game=await page.evaluate(()=>JSON.parse(localStorage.ddPlaytestV2))
  assert.deepEqual([game.day,game.generatorVersion,game.rulesetVersion,game.practice],[saved.day,1,2,true])
  assert.deepEqual(await state(),saved)
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.ddResults)),ddResults)
  await page.reload()
  await page.getByText('Resume wave',{exact:true}).waitFor()
  assert.match(await page.textContent('#date'),/Ruleset v2 playtest/)
 })
 for(const field of ['generatorVersion','rulesetVersion'])await t.test('an unsupported '+field+' leaves the save intact',async t=>{
  const ddGame={...saved,[field]:999}
  const {page,state}=await open(t,{ddGame})
  await page.getByText('Game update needed').waitFor()
  assert.deepEqual(await state(),ddGame)
 })
 for(const width of [320,768,1366]){
  await t.test('footer fits both local and deployed versions at '+width+'px',async t=>{
   const {page}=await open(t,{},width)
   await page.click('#ready')
   assert.equal(await page.textContent('#version'),'v'+applicationVersion+' · Local build')
   await page.locator('#version').evaluate(el=>el.textContent=el.textContent.replace('Local build','v2026.12.24.184512 · abcdef0'))
   const boxes=await page.locator('footer span').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()))
   for(const [i,a] of boxes.entries()){
    assert.ok(a.width>0&&a.height>0&&a.left>=0&&a.right<=width)
    for(const b of boxes.slice(i+1)){
     assert.ok(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top)
    }
   }
  })
 }
 await t.test('terrain supports a short road, an inland flag and no water',async t=>{
  const {page}=await open(t)
  await page.click('#ready')
  const result=await page.evaluate(()=>{
   const map=GameMap.daily(20811,1)
   const original=GameArt.landscape(map)
   const dry=GameArt.landscape({...map,random:GameMap.seed(7),width:320,height:210,pads:[],
    routes:[[[100,0],[100,130],[280,130]]],entrances:[{position:[100,0],flag:[100,50]}],
    keep:[280,130],terrain:{river:null,bridges:[]}})
   return [original.trees.length,map.random(),dry.width,dry.height]
  })
  assert.deepEqual(result,[240,0.985215243184939,432,284])
 })
 await t.test('a scheduled change at midnight fetches only the new ruleset',async t=>{
  const page=await browser.newPage()
  t.after(()=>page.close())
  const modules=[]
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.clock.setFixedTime(new Date(saved.day*86400000))
  // Serve a test-only schedule in memory, using the production loader and browser.
  await page.route('https://daily.test/**',route=>{
   const file=new URL(route.request().url()).pathname.slice(1)||'index.html'
   if(/^js\/(generators|rulesets)\//.test(file))modules.push(file)
   if(file==='js/releases.js')return route.fulfill({contentType:'text/javascript',body:
    readFileSync(asset(file),'utf8')+'\nmanifest.generators.push({version:2,from:'+saved.day+'});manifest.rulesets[1].from='+(saved.day+1)})
   if(file.endsWith('/v2.js')){
    const code=readFileSync(asset(file.replace('/v2.js','/v1.js')),'utf8')
    const adapter=file.includes('generators')?
     'generators:{register:(_,generate)=>Releases.generators.register(2,generate)}':
     'rulesets:{register:(_,config)=>Releases.rulesets.register(2,{...config,rules:{...config.rules,startingGold:222}})}'
    return route.fulfill({contentType:'text/javascript',body:'((Releases)=>{'+code+'})({'+adapter+'})'})
   }
   if(file==='favicon.ico')return route.fulfill({status:204})
   return route.fulfill({path:asset(file)})
  })
  await page.goto('https://daily.test/?playtest=2&seed=20814')
  await page.locator('#ready').waitFor({timeout:5000})
  assert.equal(await page.locator('#playtestLink').count(),0)
  assert.equal(await page.locator('.devLink').count(),0)
  assert.match(await page.textContent('#squadMap'),/Daily challenge/)
  assert.deepEqual([...modules].sort(),['js/generators/v2.js','js/rulesets/v1.js'])
  await page.clock.setFixedTime(new Date((saved.day+1)*86400000))
  await page.waitForFunction(()=>document.querySelector('#gold').textContent==='222',null,{timeout:5000})
  await page.click('#ready',{timeout:5000})
  assert.deepEqual(modules.slice(2),['js/rulesets/v2.js'])
  assert.deepEqual(errors,[])
 })
 await t.test('filesystem rollover loads only the new local ruleset at the v2 cutoff',async t=>{
  const {page,state}=await open(t)
  await page.click('#ready')
  const requests=[]
  page.on('request',r=>requests.push(r.url()))
  await page.clock.setFixedTime(new Date((saved.day+1)*86400000))
  await page.click('#ready')
  assert.equal((await state()).day,saved.day+1)
  assert.equal((await state()).rulesetVersion,2)
  assert.deepEqual(requests.filter(url=>!url.startsWith('data:')),[new URL('js/rulesets/v2.js',url).href])
 })
 for(const scenario of ['changed','offline','active'])await t.test('hosted UTC rollover with '+scenario+' tab',async t=>{
  const page=await browser.newPage()
  t.after(()=>page.close())
  page.setDefaultTimeout(7000)
  const requests=[],errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  let deployed=false
  await page.clock.setFixedTime(new Date(saved.day*86400000))
  await page.route('https://daily.test/**',route=>{
   const url=new URL(route.request().url()),file=url.pathname.slice(1)||'index.html'
   requests.push(file+url.search)
   if(file==='favicon.ico')return route.fulfill({status:204})
   if(file==='js/releases.js'&&!deployed)return route.fulfill({contentType:'text/javascript',
    body:readFileSync(asset(file),'utf8')+'\nmanifest.rulesets.pop()'})
   return route.fulfill({path:asset(file)})
  })
  await page.goto('https://daily.test/')
  await page.click('#ready')
  if(scenario==='active'){
   await page.click('[data-action="tower archer"]')
   await page.click('[data-site="0"]')
   await page.click('#start')
  }
  deployed=true
  if(scenario==='offline')await page.context().setOffline(true)
  await page.clock.setFixedTime(new Date((saved.day+1)*86400000))
  if(scenario==='active'){
   await page.waitForFunction(()=>JSON.parse(localStorage.ddGame).time>1)
   assert.equal((await page.evaluate(()=>JSON.parse(localStorage.ddGame))).day,saved.day)
   assert.ok(!requests.some(file=>file.includes('?check=')))
  }else{
   await page.waitForSelector('#ready:visible')
   await page.click('#ready')
   const game=await page.evaluate(()=>JSON.parse(localStorage.ddGame))
   assert.equal(game.day,saved.day+1)
   assert.equal(game.rulesetVersion,scenario==='changed'?2:1)
  }
  assert.equal(requests.filter(file=>file==='index.html').length,scenario==='changed'?2:1)
  assert.ok(requests.every(file=>!/^dev\/|playtest/i.test(file)))
  assert.deepEqual(errors,[])
 })
 await t.test('squad selection requires exactly two spells',async t=>{
  const {page,action}=await open(t)
  await action('pick meteor')
  assert.ok(await page.isDisabled('#ready'))
  await action('pick slam')
  assert.ok(await page.isEnabled('#ready'))
  await page.click('#ready')
  assert.equal(await page.locator('#abilities #meteor').count(),0)
  assert.equal(await page.locator('#abilities #slam').count(),1)
 })
 async function mockSharing(page,platform){
  await page.evaluate(platform=>{
   Object.defineProperties(navigator,{
    userAgentData:{value:platform?{platform}:undefined},
    platform:{value:platform||'Win32'},
    canShare:{value:()=>true},
    share:{value:async()=>{window.shareCalls++;throw new DOMException('Cancelled','AbortError')}},
    clipboard:{value:{writeText:async text=>{window.copied=text}}}
   })
   window.shareCalls=0
  },platform)
 }
 for(const result of [false,true]){
  await t.test('Windows copies the '+(result?'result':'invitation')+' without opening the system picker',async t=>{
   const score={day:saved.day,life:9,kills:70,stars:[true,true,true,false,true],practice:false,win:true}
   const {page}=await open(t,result?{ddResults:{[saved.day]:score}}:{})
   await mockSharing(page,result?'Windows':null)
   if(!result)await page.click('#ready')
   await page.click(result?'[data-action="share"]':'#shareGame')
   const message=await page.textContent('#sharePreview')
   await page.getByRole('button',{name:'Copy text'}).click()
   assert.equal(await page.evaluate(()=>window.shareCalls),0)
   assert.equal(await page.evaluate(()=>window.copied),message)
   await page.getByRole('button',{name:'Close sharing'}).click()
   assert.ok(await page.isHidden('#shareScreen'))
   assert.ok(await page.isVisible(result?'[data-action="copy"]':'#shareGame'))
  })
 }
 await t.test('cancelling native sharing on Android leaves the game picker usable',async t=>{
  const {page}=await open(t)
  await mockSharing(page,'Android')
  await page.click('#ready')
  await page.click('#shareGame')
  await page.click('#shareMore')
  assert.equal(await page.evaluate(()=>window.shareCalls),1)
  await page.click('#copyLink')
  assert.equal(await page.evaluate(()=>window.copied),'https://daily-defence.com')
  await page.keyboard.press('Escape')
  assert.ok(await page.isHidden('#shareScreen'))
 })
 await t.test('invitation links encode the visible message without posting',async t=>{
  const {page}=await open(t)
  await page.click('#ready')
  await page.click('#shareGame')
  const message=await page.textContent('#sharePreview')
  assert.match(message,/Can you defend the keep/)
  const link='https://daily-defence.com'
  const params=async id=>new URL(await page.getAttribute('#'+id,'href')).searchParams
  for(const id of ['whatsapp','twitter','bluesky'])assert.equal((await params(id)).get('text'),message)
  assert.equal((await params('email')).get('body'),message)
  assert.equal((await params('facebook')).get('u'),link)
  const telegram=await params('telegram')
  assert.equal(telegram.get('text')+'\n\n'+telegram.get('url'),message)
 })
 await t.test('copying a loss without clipboard access selects the score and link',async t=>{
  const result={day:saved.day,life:0,kills:30,stars:[true,false],practice:false,win:false}
  const {page,action}=await open(t,{ddResults:{[saved.day]:result}})
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await action('copy')
  const field=page.locator('#modal textarea')
  const value=await field.inputValue()
  assert.ok(value.endsWith('🟩🟨🟥⬛⬛\n0/10 lives · 30 kills\n\nhttps://daily-defence.com'))
  assert.equal(await field.evaluate(el=>el.selectionEnd-el.selectionStart),value.length)
 })
 await t.test('perfect results use the match invitation and keep the result behind sharing',async t=>{
  const result={day:saved.day,life:10,kills:90,stars:Array(5).fill(true),practice:false,win:true}
  const {page}=await open(t,{ddResults:{[saved.day]:result}})
  await page.click('[data-action="share"] svg')
  assert.match(await page.textContent('#sharePreview'),/Can you match my defence/)
  await page.keyboard.press('Escape')
  assert.equal(await page.textContent('#modal h2'),'Perfect defence!')
  assert.ok(await page.isVisible('[data-action="copy"]'))
 })
 await t.test('squad, hero movement, spending, upgrades and refunds',async t=>{
  const {page,action,state}=await open(t)
  await action('pick mage')
  await action('pick slam')
  await page.click('#ready')
  assert.equal(await page.locator('#abilities button').count(),2)
  assert.match(await page.locator('.heroStatus').textContent(),/Mage\s*Selected/)
  await page.getByRole('button',{name:/Move Mage/}).click()
  await page.click('[data-site="3"]')
  const squad=await state()
  assert.deepEqual([squad.hero,squad.spells,squad.spot],['mage',['volley','slam'],3])
  await page.click('#start')
  assert.match(await page.textContent('#hint'),/Build a tower/)
  await action('tower archer')
  await page.click('[data-site="0"]')
  await page.click('[data-site="0"]')
  await action('upgrade')
  await action('upgrade')
  assert.match(await page.textContent('#hint'),/Not enough gold/)
  assert.equal((await state()).gold,50)
  await action('sell')
  assert.equal((await state()).gold,125)
  await page.reload()
  assert.equal(await page.textContent('#gold'),'125')
 })
 for(const version of [1,2])await t.test('v'+version+' save opens paused with the original squad',async t=>{
  const ddGame=version===1?saved:{...saved,rulesetVersion:2,tickFraction:.5}
  const {page,action,state}=await open(t,{ddGame})
  await page.waitForSelector('#modal h2')
  assert.equal(await page.textContent('#modal h2'),'Paused')
  assert.equal(await page.textContent('#gold'),String(saved.gold))
  assert.equal(await page.locator('#abilities #slam').count(),1)
  await page.getByText('Resume wave',{exact:true}).click()
  await action('ability slam')
  await page.locator('#map').click({position:{x:10,y:10}})
  const resumed=await state()
  assert.equal(resumed.generatorVersion,1)
  assert.equal(resumed.rulesetVersion,version)
  const loaded=await page.evaluate(()=>Array.from(document.scripts,s=>s.src).filter(src=>src.includes('/rulesets/')).map(src=>src.split('/').pop()))
  assert.deepEqual(loaded,['v'+version+'.js'])
  if(version===2){
   const ticks=(resumed.time-saved.time)*60
   assert.ok(Math.abs(ticks-Math.round(ticks))<1e-8)
  }
  assert.ok(resumed.time>saved.time)
  assert.ok(resumed.cool.slam>0&&resumed.cool.slam<=19)
  await page.click('#pause')
 })
 await t.test('an inter-wave skill upgrade persists and appears in All skills',async t=>{
  const next={...saved,stage:'build',wave:1,remaining:15,stars:[true],points:1,mobs:[],fx:[],cool:{}}
  const {page,action,state}=await open(t,{ddGame:next})
  await page.getByText('Resume countdown',{exact:true}).click()
  await page.click('#skills')
  await action('train mage')
  await action('rank mage 1')
  await action('skills')
  assert.deepEqual(await page.locator('[data-action="train mage"] strong').allTextContents(),['0/2','1/2'])
  assert.equal((await state()).points,0)
 })
 for(const first of ['won','lost']){
  await t.test(first+' in one tab makes the other run practice',async t=>{
   const game={...saved,wave:4,life:4,before:4,stars:[true,false,true,true],
    next:saved.queues[4].length,mobs:[],fx:[],cool:{}}
   const {page}=await open(t,{ddGame:game})
   const other=await page.context().newPage()
   await other.clock.setFixedTime(new Date(saved.day*86400000))
   await other.goto(url)
   for(const tab of [page,other])assert.match(await tab.textContent('#mode'),/Daily run/)
   await page.evaluate(stage=>GameStorage.finish({...GameStorage.load().saved,stage},{}),first)
   await other.waitForFunction(()=>document.querySelector('#mode').textContent.includes('Practice'))
   await other.getByText('Resume wave',{exact:true}).click()
   await other.waitForSelector('[data-action="practice"]')
   assert.match(await other.textContent('#modal'),/Practice ·/)
   const history=await other.evaluate(()=>JSON.parse(localStorage.ddResults))
   assert.equal(history[saved.day].win,first==='won')
   assert.equal(Object.keys(history).length,1)
  })
 }
 await t.test('competing finishes commit only one ranked result',async t=>{
  const {page}=await open(t)
  const other=await page.context().newPage()
  await other.goto(url)
  const runs=await Promise.all([page,other].map((tab,i)=>tab.evaluate(async game=>{
   const history={}
   await GameStorage.finish(game,history)
   GameStorage.save(game,{})
   return {game,history}
  },{...saved,stage:i?'lost':'won',practice:false})))
  assert.equal(runs.filter(r=>!r.game.practice).length,1)
  assert.deepEqual(runs[0].history,runs[1].history)
  const history=await page.evaluate(()=>JSON.parse(localStorage.ddResults))
  assert.deepEqual(history,runs[0].history)
  assert.equal(history[saved.day].win,!runs[0].game.practice)
 })
 for(const stage of ['won','lost']){
  await t.test(stage+' locks the board after closing results and practice unlocks it',async t=>{
   const mobs=stage==='lost'?[{id:'ogre',hp:100,progress:5000,p:[381,90],flash:0}]:[]
   const game={...saved,wave:4,life:4,before:4,points:2,stars:[true,false,true,true],
    next:saved.queues[4].length,mobs,fx:[],cool:{}}
   const {page,action,state}=await open(t,{ddGame:game})
   await page.getByText('Resume wave',{exact:true}).click()
   await page.waitForSelector('[data-action="practice"]')
   assert.equal((await state()).stage,stage)
   await page.keyboard.press('Escape')
   for(const selector of ['[data-site="0"]','#shop button','#skills','#abilities button']){
    assert.ok(await page.locator(selector).first().isDisabled(),selector)
   }
   assert.equal(await page.locator('[data-action="sell"]').count(),0)
   await page.click('#start')
   await action('practice')
   await page.click('#ready')
   await action('tower archer')
   await page.click('[data-site="0"]')
   await page.click('[data-site="0"]')
   await action('sell')
   assert.equal((await state()).gold,137)
  })
 }
 await t.test('daily result, sharing and practice keep the original record',async t=>{
  const result={day:saved.day,life:8,kills:75,stars:[true,true,false,true,true],practice:false,win:true}
  const history={[saved.day]:result}
  const {page,action,state}=await open(t,{ddResults:history})
  await action('share')
  assert.match(await page.textContent('#sharePreview'),/🟩🟩🟨🟩🟩\n8\/10 lives · 75 kills/)
  await page.keyboard.press('Escape')
  await action('practice')
  await page.click('#ready')
  assert.equal((await state()).practice,true)
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.ddResults)),history)
 })
})
