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

test('unavailable storage allows session-only play',()=>{
 assert.equal(GameStorage.load().saved,null)
 assert.equal(GameStorage.save(saved,{}),false)
})
