const {test}=require('node:test')
const assert=require('node:assert/strict')
const {Daily,GameStorage}=require('./engine.cjs')
const saved=require('./saved-wave.json')

test('midnight UTC refreshes idle or finished games and lets active waves finish',()=>{
 const day=saved.day
 const midnight=(day+1)*86400000
 assert.equal(Daily.dayAt(midnight-1),day)
 assert.equal(Daily.dayAt(midnight),day+1)
 assert.equal(Daily.shouldReset(saved,day+1),false)
 assert.equal(Daily.shouldReset({...saved,time:0,wave:0,stage:'fight'},day+1),false)
 assert.equal(Daily.shouldReset({...saved,wave:1,stage:'build',remaining:15},day+1),false)
 assert.ok(Daily.shouldReset({...saved,stage:'lost'},day+1))
 const {game}=Daily.start(day+1,{},saved,true)
 assert.equal(game.time,0)
 assert.equal(game.day,day+1)
 assert.ok(Daily.shouldReset(game,day+2))
})

test('practice and repeated completions never replace the first daily record',()=>{
 const history={}
 const {game}=Daily.start(100,history,null,false)
 game.stage='lost'
 game.life=0
 Daily.record(history,game)
 const {game:practice,previous}=Daily.start(100,history,game,true)
 assert.equal(previous.win,false)
 assert.equal(practice.practice,true)
 practice.stage='won'
 Daily.record(history,practice)
 Daily.record(history,{...practice,practice:false})
 assert.equal(history[100].win,false)
 assert.equal(Daily.start(100,history,practice,true).previous,null)
})

test('streaks include consecutive wins up to today or yesterday',()=>{
 const history={10:{win:true,life:10},11:{win:true,life:4},13:{win:true,life:7}}
 assert.equal(Daily.streak(history,11),2)
 assert.equal(Daily.streak(history,12),2)
 assert.equal(Daily.streak(history,13),1)
 assert.equal(Daily.streak(history,15),0)
 const {played,wins,perfect}=Daily.totals(history)
 assert.deepEqual([played,wins,perfect],[3,3,1])
})

test('ranked days track independent win and perfect streaks including legacy lives',()=>{
 const perfect={win:true,life:10},leak={win:true,life:8}
 const history={11:{win:true,life:7,maxLife:7},10:perfect,12:leak,13:perfect,14:{win:false,life:0},16:perfect}
 function check(day,expected){
  const {wins,perfect}=Daily.streaks(JSON.parse(JSON.stringify(history)),day)
  assert.deepEqual([wins.current,wins.best,perfect.current,perfect.best],expected)
 }
 check(9,[0,0,0,0])
 check(11,[2,2,2,2])
 check(12,[3,3,0,2])
 assert.equal(Daily.streaks(history,12).perfect.previous,2)
 check(13,[4,4,1,2])
 check(14,[0,4,0,2])
 check(17,[1,4,1,2])
 check(18,[0,4,0,2])
 history[18]=perfect
 check(18,[1,4,1,2])
 history[19]={...perfect,practice:true}
 check(19,[1,4,1,2])
 assert.equal(Daily.totals(history).played,7)
 Daily.record(history,{...perfect,day:14,stage:'won',practice:true})
 check(14,[0,4,0,2])
})

test('stale checkpoints and later finishes preserve the first result and earlier days',async()=>{
 const localStorage={ddResults:JSON.stringify({[saved.day-1]:{win:true}})}
 const source=require('node:fs').readFileSync('js/storage.js','utf8')
 const storage=require('node:vm').runInNewContext(source+'\nGameStorage',{Daily,localStorage})
 const stale=storage.load().historyLog
 const first={...saved,stage:'won',practice:false}
 assert.ok(await storage.finish(first,{}))
 const original=localStorage.ddResults
 assert.ok(storage.save(saved,stale))
 assert.equal(localStorage.ddResults,original)
 const second={...saved,stage:'lost',practice:false}
 assert.ok(await storage.finish(second,stale))
 assert.equal(second.practice,true)
 assert.equal(localStorage.ddResults,original)
 assert.equal(Daily.streak(storage.load().historyLog,saved.day),2)
})

test('unavailable storage allows session-only play',async()=>{
 assert.equal(GameStorage.load().saved,null)
 assert.equal(GameStorage.save(saved,{}),false)
 const history={}
 assert.equal(await GameStorage.finish({...saved,practice:false,stage:'won'},history),false)
 assert.equal(history[saved.day].win,true)
})
