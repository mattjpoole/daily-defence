// Optional real-browser checks. The production test command needs only Node.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {readFileSync}=require('node:fs')
const {applicationVersion}=require('./engine.cjs')
const saved=require('./saved-wave.json')
const url=pathToFileURL(path.join(__dirname,'../index.html')).href

test('filesystem game',async t=>{
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 async function open(t,storage={},width=375){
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
  await page.goto(url)
  const action=name=>page.click('[data-action="'+name+'"]')
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.ddGame))
  return {page,action,state}
 }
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
    readFileSync(file,'utf8')+'\nmanifest.generators.push({version:2,from:'+saved.day+'});manifest.rulesets.push({version:2,from:'+(saved.day+1)+'})'})
   if(file.endsWith('/v2.js')){
    const code=readFileSync(file.replace('/v2.js','/v1.js'),'utf8')
    const adapter=file.includes('generators')?
     'generators:{register:(_,generate)=>Releases.generators.register(2,generate)}':
     'rulesets:{register:(_,config)=>Releases.rulesets.register(2,{...config,rules:{...config.rules,startingGold:222}})}'
    return route.fulfill({contentType:'text/javascript',body:'((Releases)=>{'+code+'})({'+adapter+'})'})
   }
   if(file==='favicon.ico')return route.fulfill({status:204})
   return route.fulfill({path:file})
  })
  await page.goto('https://daily.test/')
  await page.locator('#ready').waitFor({timeout:5000})
  assert.deepEqual([...modules].sort(),['js/generators/v2.js','js/rulesets/v1.js'])
  await page.clock.setFixedTime(new Date((saved.day+1)*86400000))
  await page.waitForFunction(()=>document.querySelector('#gold').textContent==='222',null,{timeout:5000})
  await page.click('#ready',{timeout:5000})
  assert.deepEqual(modules.slice(2),['js/rulesets/v2.js'])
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
 await t.test('pre-refactor save opens paused with the original squad',async t=>{
  const {page,action,state}=await open(t,{ddGame:saved})
  await page.waitForSelector('#modal h2')
  assert.equal(await page.textContent('#modal h2'),'Paused')
  assert.equal(await page.textContent('#gold'),String(saved.gold))
  assert.equal(await page.locator('#abilities #slam').count(),1)
  await page.getByText('Resume wave',{exact:true}).click()
  await action('ability slam')
  await page.locator('#map').click({position:{x:10,y:10}})
  const resumed=await state()
  assert.equal(resumed.generatorVersion,1)
  assert.equal(resumed.rulesetVersion,1)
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
