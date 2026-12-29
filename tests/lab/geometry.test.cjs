const test=require('node:test')
const assert=require('node:assert/strict')
const {Simulation:S}=require('../engine.cjs')
const {layout}=require('./player.cjs')
const {families,terrain,gameOn,coverageStats,describe}=require('./geometry.cjs')
test('coverage distinguishes separate firing stretches, overlap and uncovered road',()=>{
 const result=coverageStats([[0,1,2,100,101],[1,2,3],[2,3]],400)
 assert.equal(result.multi,1)
 assert.equal(result.peak,3)
 assert.equal(result.overlap,3/200)
 assert.equal(result.focus,1/200)
 assert.equal(result.open,194/200)
 assert.equal(result.back,.02)
 assert.equal(result.front,.08)
 assert.equal(result.best,10)
 assert.equal(result.gap,196)
})
test('the original waves, preview and timing follow the day across all layouts',()=>{
 for(const day of [20815,20816,20818]){
  const original=S.createGame(day,4,4)
  for(const f of families){
   const base=terrain(day,f)
   const g=gameOn(base,original)
   assert.equal(g.family,f)
   for(const key of ['queues','waves','intervals','lead','encounter'])assert.deepEqual(g[key],original[key])
   const map=layout(g)
   const stats=describe(g,map)
   assert.ok(stats.length>0&&stats.travel>0)
   assert.ok(stats.archer_mean>stats.spire_mean&&stats.spire_mean>stats.fort_mean)
   g.buildings[0]={id:'fort',level:1}
   assert.equal(gameOn(base,original).buildings.length,0)
  }
 }
})
