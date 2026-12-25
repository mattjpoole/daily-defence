const {test}=require('node:test')
const assert=require('node:assert/strict')
const {GameplayLog,Simulation,Actions}=require('./engine.cjs')

function setup(){
 let stored=null
 const printed=[]
 const options={read:()=>stored,write:value=>{stored=value},emit:entry=>printed.push(entry),now:()=> '2026-12-25T12:00:00.000Z'}
 return {options,printed,journal:GameplayLog.create(options)}
}

test('journal identifies a single sale, its refund and an unchanged rejected sale',()=>{
 const g=Simulation.createGame(20817)
 const {journal,printed}=setup()
 journal.action(g,null,'build-tower',{site:0,id:'archer'},()=>Actions.buildTower(g,0,'archer'))
 journal.action(g,null,'build-tower',{site:1,id:'fort'},()=>Actions.buildTower(g,1,'fort'))
 journal.action(g,0,'sell-tower',{site:0},()=>Actions.sellTower(g,0))
 journal.action(g,0,'sell-tower',{site:0},()=>Actions.sellTower(g,0))
 const report=JSON.parse(journal.report({version:'test'},GameplayLog.snapshot(g)))
 const [build,,sale,rejected]=report.entries
 assert.equal(build.details.before.gold,150)
 assert.equal(build.state.gold,100)
 assert.equal(sale.details.before.gold,40)
 assert.equal(sale.state.gold,77)
 assert.equal(sale.details.before.towers[0].id,'archer')
 assert.equal(sale.state.towers[0],null)
 assert.equal(sale.state.towers[1].id,'fort')
 assert.equal(rejected.details.success,false)
 assert.equal(rejected.details.reason,'Choose a tower')
 assert.deepEqual(rejected.details.before,rejected.state)
 assert.equal(printed.length,4)
 assert.equal(report.currentState.gold,77)
})

test('journal persists across reloads, bounds retention and reports omitted entries',()=>{
 const {options}=setup()
 const journal=GameplayLog.create({...options,capacity:3})
 for(let i=0;i<5;i++)journal.record('input',null,{i})
 const reloaded=GameplayLog.create({...options,capacity:3})
 reloaded.record('reloaded',null)
 const report=JSON.parse(reloaded.report({},null))
 assert.deepEqual(report.entries.map(e=>e.details.i??e.event),[3,4,'reloaded'])
 assert.equal(report.dropped,3)
 assert.equal(report.persistent,true)
})

test('journal remains usable when storage and console are unavailable',()=>{
 const fail=()=>{throw Error('Unavailable')}
 const journal=GameplayLog.create({read:fail,write:fail,emit:fail})
 const g=Simulation.createGame(20817)
 assert.ok(journal.action(g,null,'build-tower',{site:0},()=>Actions.buildTower(g,0,'archer')).success)
 const report=JSON.parse(journal.report({},GameplayLog.snapshot(g)))
 assert.equal(report.persistent,false)
 assert.equal(report.entries[0].state.gold,100)
})
