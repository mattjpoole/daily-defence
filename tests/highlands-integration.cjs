// Use isolated daily storage. The picker intentionally disables ranked features.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {candidate}=require('./candidate.cjs')
const path=require('node:path')
const {Simulation}=require('./engine.cjs')

test('v5 daily integration across all three biomes',async t=>{
 const root=candidate(t)
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const url='https://daily.test/'
 for(const day of [20818,20822,20819,20820,20849]){
  const g=Simulation.createGame(day,5,5)
  await t.test(g.biome+' '+g.encounter,async t=>{
   const page=await browser.newPage({viewport:{width:day%2?1296:375,height:760}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(20000)
   t.after(async()=>{await page.close();assert.deepEqual(errors,[])})
   await page.clock.setFixedTime(new Date(day*86400000+3600000))
   await page.route('https://daily.test/**',route=>{
    const file=new URL(route.request().url()).pathname
    return route.fulfill({path:path.join(root,file==='/'?'index.html':file)})
   })
   await page.goto(url)
   await page.waitForSelector('#chooseSquad')
   assert.match(await page.textContent('#version'),/^v0\.7\.0 /)
   assert.equal(await page.textContent('#battlefield'),g.name)
   await page.evaluate(()=>{
    const make=musicPlayer
    window.musicPlayer=(ctx,score)=>{
     const player=make(ctx,score)
     window.track={player,score}
     return player
    }
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.copied=s}}})
    // Fast-forward combat and breaks without touching the audio clock.
    const frame=Simulation.frame
    Simulation.frame=(game,dt,speed)=>frame(game,dt*50,speed)
   })
   await page.click('#chooseSquad')
   await page.click('#ready')
   await page.waitForFunction(biome=>{
    if(!window.track||track.score!==musicScores[biome])return false
    const data=new Float32Array(1024)
    track.player.layers[1].meter.getFloatTimeDomainData(data)
    return data.some(x=>Math.abs(x)>.0001)
   },g.biome)
   await page.click('#settings')
   await page.click('[data-go="copy-log"]')
   const log=await page.evaluate(()=>JSON.parse(window.copied))
   for(const key of ['biome','encounter','family','day','generatorVersion','rulesetVersion'])
    assert.equal(log.currentState[key],g[key])
   assert.equal(log.currentState.map,g.name)
   assert.equal(log.currentState.practice,false)
   await page.keyboard.press('Escape')
   await page.click('[data-action="tower spire"]')
   await page.locator('#sites button:enabled').first().click()
   await page.click('#start')
   await page.waitForFunction(()=>{
    document.querySelector('#start.counting')?.click()
    return !!document.querySelector('[data-action="practice"]')
   })
   const stored=()=>page.evaluate(day=>JSON.parse(localStorage.ddResults)[day],day)
   await page.waitForFunction(()=>!!localStorage.ddResults&&!!localStorage.ddAchievements)
   const r=await stored()
   assert.equal(r.practice,false)
   assert.deepEqual([r.generatorVersion,r.rulesetVersion],[5,5])
   assert.deepEqual(r.unlocks.slice(0,2).map(u=>u.id),[g.biome,g.encounter])
   const ranks=await page.evaluate(()=>JSON.parse(localStorage.ddAchievements).ranks)
   assert.equal(ranks[g.biome],1)
   assert.equal(ranks[g.encounter],1)
   assert.ok(r.kills>0)
   assert.equal(g.population.reduce((n,k)=>n+(r.achievementCounts[k]||0),0),r.kills)
   await page.click('[data-action="share"]')
   const share=await page.textContent('#sharePreview')
   assert.ok(share.includes(r.life+'/10 lives · '+r.kills+' kills'))
   assert.ok(share.endsWith('https://daily-defence.com'))
   assert.doesNotMatch(share,/Practice|127\.0\.0\.1|seed=/)
   await page.reload()
   await page.click('[data-action="practice"]')
   await page.waitForSelector('#chooseSquad')
   assert.equal(await page.textContent('#battlefield'),g.name)
   assert.deepEqual(await stored(),r)
  })
 }
})
