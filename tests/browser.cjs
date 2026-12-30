// Optional real-browser checks. The production test command needs only Node.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {readFileSync,mkdtempSync,rmSync}=require('node:fs')
const {build}=require('../scripts/version.cjs')
const {Releases}=require('./engine.cjs')
const saved=require('./saved-wave.json')
const url=pathToFileURL(path.join(__dirname,'../index.html')).href

test('filesystem game',async t=>{
 const published=mkdtempSync(path.join(require('node:os').tmpdir(),'daily-defence-browser-'))
 t.after(()=>rmSync(published,{recursive:true,force:true}))
 build(published,{})
 const asset=file=>path.join(published,file)
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 async function prepareDefence(page){
  await page.click('#chooseSquad')
  await page.click('#ready')
 }
 async function followPickerLink(page,selector='footer+a'){
  const link=page.locator(selector)
  const target=await link.evaluate(a=>a.href)
  await link.click()
  await page.waitForURL(target,{waitUntil:'domcontentloaded'})
 }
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
 await t.test('live trophies pause combat and retain the run and its read state after reload',async t=>{
  const {page,action,state}=await open(t,{},320,pathToFileURL(asset('index.html')).href)
  await page.clock.setFixedTime(new Date(20813*86400000))
  await page.reload()
  await prepareDefence(page)
  await page.click('#cup')
  await page.click('[data-go="group:5"]')
  assert.doesNotMatch(await page.innerText('#artboard'),/Flood Pack|Drowned Legion/)
  await page.keyboard.press('Escape')
  await action('tower archer')
  await page.locator('#sites button:enabled').first().click()
  assert.equal((await state()).medals.events.length,0)
  await page.click('#start')
  await page.click('#session.fresh')
  const before=await state()
  assert.equal(before.medals.read,2)
  assert.match(await page.innerText('#artboard'),/Discover The Flood Pack/)
  await page.click('[data-go="home"]')
  await page.click('[data-go="group:8"]')
  assert.doesNotMatch(await page.innerText('#artboard'),/One Trick Pony/)
  assert.match(await page.innerText('#artboard'),/one tower type/)
  await page.waitForTimeout(1100)
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  assert.equal((await state()).time,before.time)
  await page.reload()
  await page.waitForSelector('[data-go="session"]')
  await page.click('[data-go="session"]')
  assert.equal(await page.locator('.sessionList button').count(),2)
  await page.keyboard.press('Escape')
  assert.equal(await page.innerText('#modal h2'),'Paused')
  assert.equal(await page.locator('#session.fresh').count(),0)
  await page.getByText('Resume wave',{exact:true}).click()
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 })
 await t.test('achievement browsing freezes a running countdown and settings owns the gameplay log',async t=>{
  const ddGame={...saved,stage:'build',wave:1,remaining:15,stars:[true],points:1,mobs:[],fx:[],cool:{}}
  const {page,state}=await open(t,{ddGame})
  await page.getByText('Resume countdown',{exact:true}).click()
  await page.click('#cup')
  const time=await page.textContent('#seconds')
  await page.waitForTimeout(1150)
  assert.equal(await page.textContent('#seconds'),time)
  await page.keyboard.press('Escape')
  await page.waitForFunction(t=>document.querySelector('#seconds').textContent!==t,time)
  await page.click('#pause')
  assert.equal(await page.getByText('Copy gameplay log').count(),0)
  await page.click('#modal .settingsLink')
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}}))
  await page.click('[data-go="copy-log"]')
  const copied=JSON.parse(await page.evaluate(()=>window.copied))
  assert.equal(copied.context.version,await page.textContent('#version'))
  assert.deepEqual(copied.context.release,{application:'0.7.0',generator:1,ruleset:1})
  await page.evaluate(()=>{window.copied=null})
  const pending=page.waitForEvent('download')
  await page.getByRole('button',{name:'Download JSON'}).click()
  const download=await pending
  assert.match(download.suggestedFilename(),/^daily-defence-log-.*\.json$/)
  const report=JSON.parse(readFileSync(await download.path(),'utf8'))
  assert.deepEqual(report,{...copied,exportedAt:report.exportedAt})
  assert.equal(await page.evaluate(()=>window.copied),null)
  await page.keyboard.press('Escape')
  assert.equal(await page.innerText('#modal h2'),'Paused')
  assert.equal((await state()).medals.started,true)
 })
 await t.test('results keep three named cards and show every medal in larger sets',async t=>{
  const {page}=await open(t,{},320)
  const ids=['woodland','knight','played','wins','archer','fort','mage','ranger']
  for(const n of [3,4,5,8]){
   const unlocks=ids.slice(0,n).map(id=>({id,rank:1,wave:1}))
   await page.evaluate(r=>{localStorage.ddResults=JSON.stringify({[r.day]:r})},
    {day:saved.day,life:9,win:true,kills:80,stars:[false,true,true,true,true],unlocks})
   await page.reload()
   const cards=page.locator('.awards button')
   await cards.first().waitFor()
   assert.equal(await cards.count(),n)
   assert.equal(await page.locator('#modal [data-go="session"]').count(),0)
   if(n===3)assert.match(await cards.first().innerText(),/Into the Woods/)
   else{
    assert.equal(await cards.first().getAttribute('aria-label'),'Into the Woods')
    await cards.first().hover()
    assert.match(await cards.first().evaluate(b=>getComputedStyle(b,'::after').content),/Into the Woods/)
    assert.ok(await cards.evaluateAll(list=>list.every(b=>b.offsetWidth>=44)))
    assert.ok(await page.locator('.awards').evaluate(el=>el.scrollWidth<=el.clientWidth))
   }
   await cards.last().click()
   assert.ok(await page.isVisible('#artboard .detail'))
  }
 })
 await t.test('daily awards survive reopening results and practice starts with an empty list',async t=>{
  const ddGame={...saved,wave:4,life:4,before:4,stars:[true,false,true,true],next:saved.queues[4].length,mobs:[],fx:[],cool:{}}
  const {page,action,state}=await open(t,{},375,pathToFileURL(asset('index.html')).href)
  await page.evaluate(data=>{localStorage.ddGame=JSON.stringify(data)},ddGame)
  await page.reload()
  await page.getByText('Resume wave',{exact:true}).click()
  await page.waitForSelector('.awards button')
  const daily=await page.evaluate(()=>localStorage.ddResults)
  assert.equal((await state()).medals.done,true)
  await page.reload()
  await page.waitForSelector('.awards button')
  assert.equal((await state()).medals.done,true)
  await action('practice')
  await prepareDefence(page)
  assert.equal((await state()).medals.events.length,0)
  assert.equal(await page.evaluate(()=>localStorage.ddResults),daily)
 })
 await t.test('briefing, header and statistics distinguish current and best streaks',async t=>{
  const perfect={win:true,life:10}
  const ddResults={[saved.day-3]:perfect,[saved.day-2]:{win:true,life:7},[saved.day-1]:perfect}
  const {page}=await open(t,{ddResults},320)
  await page.waitForSelector('#chooseSquad')
  const numbers=selector=>page.locator(selector+' .streaks strong').allTextContents()
  assert.deepEqual(await page.locator('#squadStreaks strong').allTextContents(),['3','1'])
  await prepareDefence(page)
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
  await page.waitForSelector('#chooseSquad')
  assert.equal(await page.textContent('#winStreak'),'2')
  assert.equal(await page.textContent('#perfectStreak'),'0')
  assert.match(await page.textContent('#squadStreaks'),/unchanged/)
 })
 await t.test('local seed picker links UTC dates and versions and pins a separate save through midnight',async t=>{
  const {page}=await open(t)
  await page.click('#briefing a[href="playtest.html"]')
  const seed=page.locator('[name="seed"]')
  await seed.fill('20812')
  assert.equal(await page.inputValue('#dateInput'),'2026-12-25')
  await page.click('#next')
  assert.equal(await seed.inputValue(),'20813')
  await page.fill('#dateInput','2026-12-27')
  assert.equal(await seed.inputValue(),'20814')
  await page.selectOption('[name="generator"]','1')
  await page.selectOption('[name="playtest"]','1')
  await page.click('button.primary')
  await page.locator('#squadMap').filter({hasText:/Ruleset v1 playtest.*Seed 20814/}).waitFor()
  await prepareDefence(page)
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
  await followPickerLink(page)
  assert.equal(await seed.inputValue(),'20814')
  assert.equal(await page.inputValue('[name=generator]'),'1')
  assert.equal(await page.inputValue('[name=playtest]'),'1')
  await page.selectOption('[name=playtest]','2')
  await page.click('button.primary')
  await page.locator('#squadMap').filter({hasText:/Ruleset v2 playtest.*Seed 20814/}).waitFor()
 })
 await t.test('dev seed links load v4 directly from disk and loopback',async t=>{
  const server=require('node:http').createServer(require('../dev/serve.cjs').serve)
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const base='http://127.0.0.1:'+server.address().port+'/'
  const {page}=await open(t,{},375,new URL('playtest.html',url).href)
  const links=await page.locator('#freshTrials a').evaluateAll(as=>as.map(a=>[a.href,...a.textContent.split(' · ')]))
  assert.equal(links.length,5)
  for(const [link,seed,name] of links)for(const target of [link,base+'?seed='+seed]){
   await page.goto(target)
   await page.locator('#biomeLabel').filter({hasText:'Ruleset v4 playtest · Generator v4 · Seed '+seed}).waitFor()
   assert.equal(await page.textContent('#battlefield'),name)
   assert.match(await page.textContent('#version'),/^v0\.7\.0 /)
  }
  await page.reload()
  await page.locator('#biomeLabel').filter({hasText:'Seed 21111'}).waitFor()
  assert.equal(await page.evaluate(()=>localStorage.getItem('ddGame')),null)
 })
 await t.test('Marshlands loads on demand and keeps separate checkpoints for entrance overrides',async t=>{
  const {page}=await open(t)
  const scripts=()=>page.evaluate(()=>Array.from(document.scripts,s=>s.src).join(' '))
  assert.doesNotMatch(await scripts(),/generators\/v2|terrain\/marshlands/)
  await page.click('#briefing a[href="playtest.html"]')
  await page.fill('[name="seed"]','20812')
  assert.equal(await page.inputValue('[name="generator"]'),'3')
  assert.equal(await page.locator('[name="playtest"] option[value="1"]:disabled').count(),1)
  for(const [edge,encounter] of [['north','flood'],['east','flood'],['east','legion']]){
   await page.selectOption('[name="edge"]',edge)
   await page.selectOption('[name="encounter"]',encounter)
   await page.click('button.primary')
   await page.locator('#squadMap').filter({hasText:'Marshlands · '+edge+' entrance'}).waitFor()
   assert.match(await page.textContent('#squadMap'),encounter==='flood'?/The Flood Pack/:/The Drowned Legion/)
   assert.doesNotMatch(await scripts(),/generators\/v1/)
   assert.match(await scripts(),/terrain\/marshlands/)
   await prepareDefence(page)
   await page.waitForSelector('#start')
   await page.reload()
   await page.waitForSelector('#start')
   await followPickerLink(page)
   assert.equal(await page.inputValue('[name="edge"]'),edge)
   assert.equal(await page.inputValue('[name="encounter"]'),encounter)
   assert.equal(await page.inputValue('[name="seed"]'),'20812')
  }
  assert.ok(await page.evaluate(()=>!localStorage.ddGame&&!localStorage.ddResults))
  assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('ddPlaytest-'))
   .map(k=>{const g=JSON.parse(localStorage[k]);return g.entrances[0].edge+' '+g.encounter}).sort()),
   ['east flood','east legion','north flood'])
 })
 await t.test('aerial playtest restores a mobile wave preview with Bat immunity',async t=>{
  const checkpoint={day:20815,generatorVersion:4,rulesetVersion:4,wave:4,squadReady:true,remaining:15}
  const {page,action}=await open(t,{'ddPlaytest-4-4-20815-biomes-----encounters1':checkpoint},320,new URL('playtest.html',url).href)
  await page.click('a[href*="seed=20815"][href*="generator=4"]')
  await action('close')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await action('enemy bat')
  assert.match(await page.innerText('dialog'),/Weak against Ballistic\s+Immune to Melee/i)
  assert.equal(await page.getAttribute('.enemyDetail img','src'),await page.getAttribute('#incoming [data-action="enemy bat"] img','src'))
  await action('close')
  await action('enemy elite_wolf')
  assert.equal(await page.textContent('#modal h2'),'Alpha Wolf')
  assert.notEqual(await page.getAttribute('.enemyDetail img','src'),await page.getAttribute('#incoming [data-action="enemy wolf"] img','src'))
 })
 await t.test('Bat artwork opens directly over the briefing without changing the wave mix',async t=>{
  const {page,action}=await open(t,{},320,new URL('playtest.html',url).href)
  await page.click('a[href*="batPreview"]')
  await page.waitForSelector('.enemyDetail img')
  assert.equal(await page.textContent('#modal h2'),'Bat')
  assert.match(await page.textContent('#biomeLabel'),/Generator v3/)
  for(const width of [320,768]){
   await page.setViewportSize({width,height:568})
   assert.ok(await page.locator('#modal').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.getBoundingClientRect().bottom<=innerHeight))
  }
  await action('close')
  assert.ok(await page.isVisible('#briefing'))
 })
 await t.test('Woodland playtests offer both named encounters and the original waves',async t=>{
  const {page}=await open(t,{},375,new URL('playtest.html?seed=20812&generator=3&family=classic',url).href)
  for(const [id,title] of [['raiders','The Thornwood Raiders'],['court','The Lantern Court'],['mixed','']]){
   await page.selectOption('[name=encounter]',id)
   await page.click('button.primary')
   await page.waitForSelector('#chooseSquad')
   assert.equal(await page.textContent('#encounterTitle'),title)
   await followPickerLink(page,'#briefing a.devLink')
   assert.equal(await page.inputValue('[name=encounter]'),id)
  }
 })
 await t.test('Highlands shortcuts open the same Siege seed from disk and the development server',async t=>{
  const server=require('node:http').createServer(require('../dev/serve.cjs').serve)
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const {page}=await open(t,{},375,new URL('playtest.html',url).href)
  for(const base of [url,'http://127.0.0.1:'+server.address().port+'/']){
   for(const name of ['The Moor','The Glen','The Switchback']){
    await page.goto(new URL('playtest.html',base).href)
    await page.getByRole('link',{name,exact:true}).click()
    await page.waitForSelector('#chooseSquad')
    assert.ok((await page.textContent('#biomeLabel')).includes(name))
    assert.notEqual(await page.textContent('#battlefield'),name)
    assert.deepEqual(await page.locator('#biomeArt').evaluate(async img=>{
     await img.decode()
     return [img.naturalWidth,img.naturalHeight]
    }),[300,100])
    assert.equal(await page.textContent('#encounterTitle'),'The Siege Breakers')
    assert.match(await page.textContent('#biomeLabel'),/Seed 20818/)
   }
  }
 })
 await t.test('all v5 foes have distinct portraits, lore and three illustrated stats',async t=>{
  const start=new URL('?generator=5&playtest=5&family=glen&encounter=awakening&seed=20818&portrait=goblin',url)
  const {page}=await open(t,{},320,start.href)
  await page.setViewportSize({width:320,height:568})
  const picker=page.locator('.portraitTabs select')
  await picker.waitFor()
  const ids=await page.evaluate(()=>Object.keys(GameConfig.get(5).enemies))
  assert.equal(ids.length,16)
  const stories=new Set()
  for(const id of ids){
   await picker.selectOption(id)
   const img=page.locator('.bestiary .portrait')
   assert.equal(await img.getAttribute('src'),'portraits/'+id+'.png')
   await img.evaluate(i=>i.decode())
   assert.ok(readFileSync(asset('portraits/'+id+'.png')).length)
   stories.add(await page.innerText('.foeStory'))
   assert.equal(await page.locator('.foeStats img').count(),3)
   assert.match(await page.innerText('.foeStats'),/health\s+(Slow|Normal|Fast)\s+\d+ gold/)
   assert.ok(await page.locator('dialog:has(.bestiary)').evaluate(d=>d.scrollWidth<=d.clientWidth&&d.scrollHeight<=d.clientHeight),id)
  }
  assert.equal(stories.size,ids.length)
  await page.getByRole('button',{name:'Next enemy'}).click()
  await page.getByRole('button',{name:'Previous enemy'}).click()
  assert.equal(await picker.inputValue(),ids.at(-1))
 })
 await t.test('Highlands exclusive encounters show the correct lead, traits and combat sprites',async t=>{
  const {page,action}=await open(t,{},375,new URL('playtest.html',url).href)
  for(const [id,title,name,traits] of [
   ['golem','The Awakening','Stone Golem',/Immune to.*Resists/s],
   ['berserker','The Reivers','Highland Berserker',/half health/]
  ]){
   await page.goto(new URL('playtest.html',url).href)
   await page.locator('#highlandsTrials a').filter({hasText:title}).click()
   await page.waitForSelector('#chooseSquad')
   assert.equal(await page.textContent('#encounterTitle'),title)
   await prepareDefence(page)
   await action('enemy '+id)
   assert.equal(await page.textContent('#modal h2'),name)
   assert.match(await page.innerText('.enemyDetail'),traits)
   await page.locator('.bestiary .portrait').evaluate(img=>img.decode())
   assert.equal(await page.locator('.portraitTabs').count(),0)
   await action('close')
   await action('tower spire')
   await page.locator('#sites button:enabled').first().click()
   await page.click('#start')
   await page.waitForFunction(()=>document.querySelector('#start').disabled)
   assert.ok(await page.evaluate(id=>[id,'elite_'+id].every(key=>{
    const pixels=EnemyArt.draw(key).getContext('2d').getImageData(0,0,28,28).data
    return pixels.some((v,i)=>i%4===3&&v>0)
   }),id))
  }
 })
 await t.test('Highlands settings round-trip through the picker and isolate each preview save',async t=>{
  const {page}=await open(t,{ddGame:{day:20817}},375,new URL('playtest.html?generator=5&seed=20818&family=moor&encounter=reivers',url).href)
  assert.equal(await page.inputValue('[name=playtest]'),'5')
  assert.equal(await page.inputValue('[name=biome]'),'highlands')
  assert.ok(await page.locator('[name=encounter] option[value=swarm]').evaluate(option=>option.disabled))
  for(const family of ['moor','glen','switchback']){
   await page.selectOption('[name=family]',family)
   await page.click('button.primary')
   await page.waitForSelector('#chooseSquad')
   assert.match(await page.textContent('#biomeLabel'),/Highlands/)
   assert.equal(await page.textContent('#encounterTitle'),'The Reivers')
   await prepareDefence(page)
   await page.waitForSelector('#start')
   await page.reload()
   await page.waitForSelector('#start')
   await followPickerLink(page)
   assert.equal(await page.inputValue('[name=family]'),family)
   assert.equal(await page.inputValue('[name=encounter]'),'reivers')
  }
  const maps=await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('ddPlaytest-5-5-'))
   .map(k=>JSON.parse(localStorage[k])))
  assert.deepEqual(maps.map(g=>g.family).sort(),['glen','moor','switchback'])
  for(const g of maps)assert.deepEqual(g.queues,maps[0].queues)
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.ddGame)),{day:20817})
  await page.selectOption('[name=generator]','4')
  for(const name of ['family','encounter','biome'])assert.equal(await page.inputValue('[name='+name+']'),'')
 })
 await t.test('generator v2 keeps the original mixed Woodland waves',async t=>{
  const {page}=await open(t,{},375,new URL('playtest.html',url).href)
  await page.fill('[name=seed]','20812')
  await page.selectOption('[name=generator]','2')
  await page.selectOption('[name=playtest]','3')
  for(const family of ['longroad','choke','classic']){
   await page.selectOption('[name=family]',family)
   assert.equal(await page.isDisabled('[name=edge]'),family==='classic')
   assert.equal(await page.isDisabled('[name=encounter]'),family==='classic')
   await page.click('button.primary')
   await prepareDefence(page)
   await page.waitForSelector('#start')
   await page.reload()
   await page.waitForSelector('#start')
   await followPickerLink(page)
   assert.equal(await page.inputValue('[name=family]'),family)
  }
  const maps=await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('ddPlaytest-2-3-'))
   .map(k=>JSON.parse(localStorage[k])))
  assert.deepEqual(maps.map(g=>g.family).sort(),['choke','classic','longroad'])
  const marsh=maps.filter(m=>m.biome==='marshlands')
  assert.deepEqual(marsh[0].queues,marsh[1].queues)
  assert.equal(maps.find(m=>m.family==='classic').encounterName,null)
 })
 await t.test('a picker link restores every field and follows edits',async t=>{
  const {page}=await open(t,{},375,new URL('playtest.html?seed=20812&generator=2&playtest=3&biome=marshlands&family=choke&edge=north&encounter=legion',url).href)
  const fields=()=>page.evaluate(()=>Object.fromEntries(new FormData(document.querySelector('form'))))
  const setup={seed:'20812',generator:'2',playtest:'3',biome:'marshlands',family:'choke',edge:'north',encounter:'legion'}
  assert.deepEqual(await fields(),setup)
  await page.click('#next')
  await page.selectOption('[name=edge]','south')
  await followPickerLink(page,'#permalink')
  assert.deepEqual(await fields(),{...setup,seed:'20813',edge:'south'})
  assert.equal(await page.inputValue('#dateInput'),'2026-12-26')
 })
 await t.test('all five Choke Point links preserve their named v3 encounters with separate saves',async t=>{
  const {page}=await open(t,{},375,new URL('playtest.html',url).href)
  assert.equal(await page.inputValue('[name=playtest]'),'3')
  for(const [seed,encounter] of [['20817','flood'],['20825','flood'],['20912','flood'],['20853','legion'],['20892','legion']]){
   await page.getByRole('link',{name:seed}).click()
   await page.locator('#squadMap').filter({hasText:new RegExp('Ruleset v3 playtest.*Seed '+seed)}).waitFor()
   await prepareDefence(page)
   await page.waitForSelector('#start')
   assert.deepEqual(await page.evaluate(()=>{
    const g=JSON.parse(localStorage[Object.keys(localStorage).find(k=>k.startsWith('ddPlaytest-2-3-'+new URLSearchParams(location.search).get('seed')+'-'))])
    return [g.day,g.family,g.encounter,g.practice,GameConfig.forGame(g).rules.resistance,Simulation.stats(g,'archer',3).reach]
   }),[+seed,'choke',encounter,true,.4,82])
   await followPickerLink(page)
   assert.equal(await page.inputValue('[name=playtest]'),'3')
  }
  assert.ok(await page.evaluate(()=>!localStorage.ddGame&&!localStorage.ddResults))
 })
 await t.test('the local briefing links directly to the v2 playtest',async t=>{
  const {page}=await open(t)
  await page.getByRole('link',{name:'Start ruleset v2 playtest'}).click()
  await page.locator('#squadMap').filter({hasText:'Ruleset v2 playtest'}).waitFor()
  assert.equal(await page.locator('#playtestLink').count(),0)
  await prepareDefence(page)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.ddPlaytestV2).rulesetVersion),2)
 })
 await t.test('local v2 playtest bypasses pinned v1 results and keeps a separate checkpoint',async t=>{
  const ddResults={[saved.day]:{rulesetVersion:1,win:true,life:9,stars:[true,true,true,true,false]}}
  const {page,state}=await open(t,{ddGame:saved,ddResults},375,new URL('playtest-v2.html',url).href)
  await page.locator('#biomeLabel').filter({hasText:'Ruleset v2 playtest'}).waitFor()
  assert.equal(await page.textContent('#battlefield'),'Briarwood Hollow')
  await prepareDefence(page)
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
   await prepareDefence(page)
   assert.equal(await page.textContent('#version'),'v'+Releases.applicationForDay(saved.day,true).version+' · Local build')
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
  await prepareDefence(page)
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
 await t.test('practice shows the same battlefield story and encounter as the daily game',async t=>{
  const {page}=await open(t,{},320,pathToFileURL(asset('index.html')).href)
  await page.clock.setFixedTime(new Date(20816*86400000))
  await page.reload()
  await page.waitForSelector('#briefing[open]')
  await page.locator('#biomeArt').evaluate(img=>img.decode())
  const dailyCopy=await page.locator('#squadMap').innerText()
  await page.evaluate(()=>{
   localStorage.ddResults=JSON.stringify({20816:{day:20816,generatorVersion:3,rulesetVersion:3,
    life:8,kills:75,stars:[true,true,false,true,true],practice:false,win:true}})
  })
  await page.reload()
  await page.click('[data-action="practice"]')
  await page.waitForSelector('#briefing[open]')
  assert.equal(await page.locator('#squadMap').innerText(),dailyCopy)
 })
 for(const version of [4,5])await t.test('a year of v'+version+' stories fits small screens with the squad button fully visible',async t=>{
  const {page}=await open(t,{},320,pathToFileURL(asset('index.html')).href)
  await page.clock.setFixedTime(new Date(20818*86400000))
  await page.reload()
  await page.waitForSelector('#briefing[open]')
  await page.locator('#biomeArt').evaluate(img=>img.decode())
  const samples=await page.evaluate(async version=>{
   const data=[]
   for(let day=20818;day<21183;day++){
    await Releases.prepare({day,generatorVersion:version,rulesetVersion:version})
    const map=GameMap.daily(day,version)
    data.push({day,name:map.name,title:map.encounterName,...BattlefieldStories.describe({...map,day})})
   }
   return data
  },version)
  assert.equal(new Set(samples.map(s=>s.title)).size,version===5?9:7)
  for(const [width,height] of [[320,568],[360,640],[375,667],[390,844],[430,932],[768,768]]){
   await page.setViewportSize({width,height})
   const failures=await page.evaluate(samples=>{
    const el=id=>document.getElementById(id),dialog=el('briefing'),button=el('chooseSquad')
    const streaks=dialog.querySelectorAll('strong')
    if(streaks.length!==2)throw Error('Expected both daily streaks')
    for(const streak of streaks)streak.textContent='365'
    return samples.filter(({name,title,story,line})=>{
     el('battlefield').textContent=name
     el('biomeDescription').textContent=story
     el('encounter').hidden=!title
     el('encounterTitle').textContent=title||''
     el('encounterLine').textContent=line
     const rect=button.getBoundingClientRect()
     return dialog.scrollHeight>dialog.clientHeight||dialog.scrollWidth>dialog.clientWidth||
      rect.bottom>innerHeight||rect.top<0||rect.height<44||rect.right>innerWidth||rect.left<0
    }).map(s=>s.day)
   },samples)
   assert.deepEqual(failures,[],width+'x'+height+' overflow on '+failures.join(', '))
  }
 })
 await t.test('the published battlefield release loads all nine seeded families and resumes a ranked game',async t=>{
  const page=await browser.newPage({viewport:{width:375,height:780}})
  t.after(()=>page.close())
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(5000)
  await page.route('https://daily.test/**',route=>{
   const file=new URL(route.request().url()).pathname.slice(1)||'index.html'
   if(file==='favicon.ico')return route.fulfill({status:204})
   return route.fulfill({path:asset(file)})
  })
  for(const [day,family,encounter] of [[20813,'causeway','The Flood Pack'],[20814,'causeway',''],[20815,'causeway','The Flood Pack'],[20816,'classic','The Thornwood Raiders'],[20817,'choke','The Flood Pack'],[20818,'longroad','The Night Swarm'],[20819,'causeway','The Flood Pack'],[20820,'moor','The Reivers'],[20821,'switchback','The Siege Breakers'],[20822,'edge','The Thornwood Raiders'],[20823,'clearing','The Siege Breakers'],[20824,'choke','The Drowned Legion'],[20825,'clearing','The Lantern Court'],[20826,'glen',''],[20829,'classic','The Night Swarm']]){
   await page.clock.setFixedTime(new Date(day*86400000))
   await page.goto('https://daily.test/?seed=0&playtest=1')
   await page.waitForSelector('#chooseSquad')
   assert.equal(await page.locator('#scouting').count(),0)
   assert.equal(await page.textContent('#encounterTitle'),encounter)
   assert.equal(await page.isVisible('#encounterTitle'),!!encounter)
   const heading=await page.textContent('#battlefield')
   const biome=['classic','clearing','edge'].includes(family)?'woodland':['moor','glen','switchback'].includes(family)?'highlands':'marshlands'
   assert.ok((await page.innerText('#biomeLabel')).toLowerCase().includes(biome))
   await page.locator('#biomeArt').evaluate(img=>img.decode())
   if(biome==='highlands')assert.match(await page.getAttribute('#biomeArt','src'),/^data:image\/png/)
   else assert.equal(await page.getAttribute('#biomeArt','src'),biome+'.png')
   const story=await page.textContent('#biomeDescription')
   const line=await page.textContent('#encounterLine')
   assert.ok(story.trim()&&!story.includes('{'))
   assert.equal(!!line,!!encounter)
   assert.equal(await page.isVisible('#encounterLine'),!!encounter)
   await page.click('#chooseSquad')
   await page.click('#backToBriefing')
   assert.equal(await page.textContent('#biomeDescription'),story)
   assert.equal(await page.textContent('#encounterLine'),line)
   for(const screen of ['#briefing','#squadScreen']){
    if(screen==='#squadScreen')await page.click('#chooseSquad')
    await page.waitForSelector(screen+'[open]')
    for(const [width,height] of [[1536,695],[320,568],[375,667],[375,780]]){
     await page.setViewportSize({width,height})
     assert.ok(await page.locator(screen).evaluate(el=>
      el.scrollHeight<=el.clientHeight&&el.scrollWidth<=el.clientWidth&&
      el.querySelector('.primary').getBoundingClientRect().bottom<=innerHeight
     ),screen+' '+family+' at '+width+'x'+height)
    }
   }
   assert.equal(await page.locator('.devLink').count(),0)
   await page.click('#ready')
   await page.waitForSelector('#start')
   const g=await page.evaluate(()=>JSON.parse(localStorage.ddGame))
   assert.deepEqual([g.day,g.family,g.generatorVersion,g.rulesetVersion,g.practice],[day,family,day<20815?2:day<20818?3:5,day<20818?3:5,false])
   assert.equal(heading,g.name)
   await page.reload()
   await page.waitForSelector('#start')
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.ddGame).pads),g.pads)
  }
  assert.deepEqual(errors,[])
 })
 await t.test('the hosted game switches from Stillwater Causeway to Howling Marsh at midnight UTC without a manual reload',async t=>{
  const page=await browser.newPage({viewport:{width:375,height:667}})
  t.after(()=>page.close())
  page.setDefaultTimeout(6000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://daily.test/**',route=>{
   const file=new URL(route.request().url()).pathname.slice(1)||'index.html'
   if(file==='favicon.ico')return route.fulfill({status:204})
   if(file==='js/releases.js')return route.fulfill({contentType:'text/javascript',
    body:readFileSync(asset(file),'utf8')+'\nmanifest.applications.find(a=>a.version==="0.5.0").from=20815'})
   return route.fulfill({path:asset(file)})
  })
  await page.clock.setFixedTime(new Date('2026-12-27T23:59:59Z'))
  await page.goto('https://daily.test/')
  await page.waitForSelector('#chooseSquad')
  assert.equal(await page.textContent('#battlefield'),'Stillwater Causeway')
  assert.match(await page.textContent('#version'),/^v0[.]4[.]1 /)
  assert.equal(await page.locator('#settings:visible,#cup:visible,#session:visible').count(),3)
  await page.clock.setFixedTime(new Date('2026-12-28T00:00:00Z'))
  await page.locator('#battlefield').filter({hasText:'Howling Marsh'}).waitFor()
  assert.equal((await page.textContent('#version')).split(' · ')[0],'v0.5.0')
  assert.equal(await page.textContent('#encounterTitle'),'The Flood Pack')
  assert.ok(await page.isVisible('#encounterLine'))
  assert.equal(await page.locator('#settings:visible,#cup:visible,#session:visible').count(),3)
  await prepareDefence(page)
  await page.click('[data-action="tower archer"]')
  await page.click('[data-site="0"]')
  await page.click('#start')
  await page.waitForFunction(()=>JSON.parse(localStorage.ddGame).medals.events.length===2)
  const g=await page.evaluate(()=>JSON.parse(localStorage.ddGame))
  assert.deepEqual([g.day,g.generatorVersion,g.rulesetVersion],[20815,3,3])
  assert.deepEqual(g.medals.events.map(e=>e.id),['marshlands','flood'])
  assert.deepEqual(errors,[])
 })
 await t.test('the production schedule activates Sound & Spectacle on 29 December UTC',async t=>{
  const page=await browser.newPage({viewport:{width:375,height:667}})
  t.after(()=>page.close())
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(10000)
  await page.route('https://daily.test/**',route=>{
   const file=new URL(route.request().url()).pathname.slice(1)||'index.html'
   if(file==='favicon.ico')return route.fulfill({status:204})
   return route.fulfill({path:asset(file)})
  })
  await page.clock.setFixedTime(new Date('2026-12-28T23:59:59Z'))
  await page.goto('https://daily.test/')
  await page.waitForSelector('#chooseSquad')
  assert.equal(await page.textContent('#battlefield'),'Howling Marsh')
  assert.match(await page.textContent('#version'),/^v0[.]4[.]1 /)
  await page.clock.setFixedTime(new Date('2026-12-29T00:00:00Z'))
  await page.locator('#battlefield').filter({hasText:'Silverleaf Bend'}).waitFor()
  assert.match(await page.textContent('#version'),/^v0[.]5[.]0 /)
  await prepareDefence(page)
  await page.click('#settings')
  assert.equal(await page.inputValue('#musicVolume'),'30')
  assert.equal(await page.inputValue('#combatVolume'),'40')
  assert.deepEqual(errors,[])
 })
 for(const active of [false,true])await t.test('31 December UTC rollover '+(active?'keeps active v3 combat':'opens The Lost Chapel on v5'),async t=>{
  const page=await browser.newPage({viewport:{width:375,height:667}})
  t.after(()=>page.close())
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(10000)
  await page.route('https://daily.test/**',route=>{
   const file=new URL(route.request().url()).pathname.slice(1)||'index.html'
   if(file==='favicon.ico')return route.fulfill({status:204})
   return route.fulfill({path:asset(file)})
  })
  await page.clock.setFixedTime(new Date('2026-12-30T23:59:59Z'))
  await page.goto('https://daily.test/')
  await page.locator('#battlefield').filter({hasText:'The Silent Reeds'}).waitFor()
  assert.match(await page.textContent('#version'),/^v0[.]5[.]0 /)
  if(active){
   await prepareDefence(page)
   await page.click('[data-action="tower archer"]')
   await page.locator('#sites button:enabled').first().click()
   await page.click('#start')
  }
  await page.clock.setFixedTime(new Date('2026-12-31T00:00:00Z'))
  if(active){
   await page.waitForFunction(()=>JSON.parse(localStorage.ddGame).time>1)
   assert.match(await page.textContent('#version'),/^v0[.]5[.]0 /)
  }else{
   await page.locator('#battlefield').filter({hasText:'The Lost Chapel'}).waitFor()
   assert.match(await page.textContent('#version'),/^v0[.]7[.]0 /)
   assert.equal(await page.textContent('#encounterTitle'),'The Night Swarm')
   await prepareDefence(page)
  }
  const g=await page.evaluate(()=>JSON.parse(localStorage.ddGame))
  assert.deepEqual([g.day,g.generatorVersion,g.rulesetVersion,g.practice],active?[20817,3,3,false]:[20818,5,5,false])
  assert.deepEqual(errors,[])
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
    readFileSync(asset(file),'utf8')+'\nmanifest.generators[1]={version:2,from:'+saved.day+'};manifest.rulesets[1].from='+(saved.day+1)})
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
  await page.locator('#chooseSquad').waitFor({timeout:5000})
  assert.equal(await page.locator('#playtestLink').count(),0)
  assert.equal(await page.locator('.devLink').count(),0)
  assert.match(await page.textContent('#biomeLabel'),/Woodland/)
  assert.deepEqual([...modules].sort(),['js/generators/v2.js','js/rulesets/v1.js'])
  await page.clock.setFixedTime(new Date((saved.day+1)*86400000))
  await page.waitForFunction(()=>document.querySelector('#gold').textContent==='222',null,{timeout:5000})
  await prepareDefence(page)
  assert.deepEqual(modules.slice(2),['js/rulesets/v2.js'])
  assert.deepEqual(errors,[])
 })
 await t.test('filesystem rollover loads only the new local ruleset at the v2 cutoff',async t=>{
  const {page,state}=await open(t)
  await prepareDefence(page)
  await page.waitForLoadState('networkidle')
  const requests=[]
  page.on('request',r=>requests.push(r.url()))
  await page.clock.setFixedTime(new Date((saved.day+1)*86400000))
  await prepareDefence(page)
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
    body:readFileSync(asset(file),'utf8')+'\nmanifest.rulesets.splice(1);manifest.applications.find(a=>a.version==="0.5.0").from='+(saved.day+1)})
   return route.fulfill({path:asset(file)})
  })
  await page.goto('https://daily.test/')
  await prepareDefence(page)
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
   assert.match(await page.textContent('#version'),/^v0[.]4[.]1 /)
   assert.ok(!requests.some(file=>file.includes('?check=')))
  }else{
   await page.waitForSelector('#chooseSquad:visible')
   await prepareDefence(page)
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
  await page.click('#chooseSquad')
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
   if(!result)await prepareDefence(page)
   await page.click(result?'[data-action="share"]':'#shareGame')
   const message=await page.textContent('#sharePreview')
   await page.getByRole('button',{name:'Copy text'}).click()
   assert.equal(await page.evaluate(()=>window.shareCalls),0)
   assert.equal(await page.evaluate(()=>window.copied),message)
   await page.getByRole('button',{name:'Close sharing'}).click()
   assert.ok(await page.isHidden('#shareScreen'))
   assert.ok(await page.isVisible(result?'[data-action="share"]':'#shareGame'))
   assert.equal(await page.locator('[data-action="copy"]').count(),0)
  })
 }
 await t.test('cancelling native sharing on Android leaves the game picker usable',async t=>{
  const {page}=await open(t)
  await mockSharing(page,'Android')
  await prepareDefence(page)
  await page.click('#shareGame')
  assert.ok(await page.isVisible('#copyText'))
  await page.click('#shareMore')
  assert.equal(await page.evaluate(()=>window.shareCalls),1)
  await page.click('#copyLink')
  assert.equal(await page.evaluate(()=>window.copied),'https://daily-defence.com')
  await page.keyboard.press('Escape')
  assert.ok(await page.isHidden('#shareScreen'))
 })
 await t.test('invitation links encode the visible message without posting',async t=>{
  const {page}=await open(t)
  await prepareDefence(page)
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
  await action('share')
  await page.click('#copyText')
  const field=page.locator('#shareStatus textarea')
  const value=await field.inputValue()
  assert.ok(value.endsWith('🟩🟨🟥⬛⬛\n0/10 lives · 30 kills\n\nCan you beat my defence?\n\nhttps://daily-defence.com'))
  assert.equal(await field.evaluate(el=>el.selectionEnd-el.selectionStart),value.length)
 })
 await t.test('perfect results use the match invitation and keep the result behind sharing',async t=>{
  const result={day:saved.day,life:10,kills:90,stars:Array(5).fill(true),practice:false,win:true}
  const {page}=await open(t,{ddResults:{[saved.day]:result}})
  await page.click('[data-action="share"] svg')
  assert.match(await page.textContent('#sharePreview'),/Can you match my defence/)
  await page.keyboard.press('Escape')
  assert.equal(await page.textContent('#modal h2'),'Perfect defence!')
  assert.ok(await page.isVisible('[data-action="share"]'))
 })
 await t.test('squad, hero movement, spending, upgrades and refunds',async t=>{
  const {page,action,state}=await open(t)
  await page.click('#chooseSquad')
  await action('pick mage')
  await action('pick slam')
  await page.click('#backToBriefing')
  await page.click('#chooseSquad')
  assert.equal(await page.getAttribute('[data-action="pick mage"]','aria-pressed'),'true')
  assert.equal(await page.getAttribute('[data-action="pick slam"]','aria-pressed'),'true')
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
  assert.ok(await page.locator('[data-action="upgrade"]').isDisabled())
  assert.match(await page.textContent('#hint'),/Not enough gold/)
  assert.equal((await state()).gold,50)
  await action('sell')
  assert.equal((await state()).gold,125)
  await page.reload()
  assert.equal(await page.textContent('#gold'),'125')
 })
 await t.test('gold unlocks an upgrade during combat without reselecting the tower',async t=>{
  const {page}=await open(t,{ddGame:{...saved,gold:49,cool:{0:1.5}}})
  await page.getByText('Resume wave',{exact:true}).click()
  await page.click('[data-site="0"]')
  const upgrade=page.locator('[data-action="upgrade"]')
  assert.ok(await upgrade.isDisabled())
  assert.ok(await page.locator('[data-action="sell"]').isEnabled())
  await page.waitForSelector('[data-action="upgrade"]:enabled')
  assert.ok(Number(await page.textContent('#gold'))>=50)
 })
 for(const width of [320,1280])await t.test('rapid upgrades cannot sell the tower at '+width+'px',async t=>{
  const ddGame={...saved,stage:'build',gold:500,mobs:[],buildings:[]}
  const {page,action,state}=await open(t,{ddGame},width)
  const upgrade=page.locator('[data-action="upgrade"]'),sell=page.locator('[data-action="sell"]')
  for(const id of ['archer','fort','spire']){
   await action('tower '+id)
   await page.click('[data-site="0"]')
   await page.click('[data-site="0"]')
   await upgrade.scrollIntoViewIfNeeded()
   const box=await upgrade.boundingBox(),refund=await sell.boundingBox()
   await page.mouse.click(box.x+box.width/2,box.y+box.height/2,{clickCount:3})
   assert.equal((await state()).buildings[0].level,3)
   assert.ok(await upgrade.isDisabled())
   assert.match(await upgrade.innerText(),/Max level/)
   assert.deepEqual(await upgrade.boundingBox(),box)
   assert.deepEqual(await sell.boundingBox(),refund)
   assert.ok(await sell.locator('img').isVisible())
   await action('sell')
   assert.ok(!(await state()).buildings[0])
  }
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
   await prepareDefence(page)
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
  await prepareDefence(page)
  assert.equal((await state()).practice,true)
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.ddResults)),history)
 })
})
