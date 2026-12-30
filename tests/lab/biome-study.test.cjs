const test=require('node:test')
const assert=require('node:assert/strict')
const {draw}=require('./biome-study.cjs')
const {split}=require('./biome-report.cjs')
test('map, weights and encounter contributions include their share of interactions',()=>{
 const cells=Array.from({length:8},(_,i)=>5+3*(i>>2)+2*((i>>1)&1)+(i&1))
 assert.deepEqual(split(cells),[3,2,1])
 assert.deepEqual(split([0,0,0,0,0,0,6,6]),[3,3,0])
 assert.deepEqual(split([0,0,0,0,0,0,0,6]),[2,2,2])
})
test('affinity swaps leave draw state intact and shared encounters give identical scripts',()=>{
 const w='woodland',m='marshlands'
 const original=draw(20815,w,w)
 assert.equal(original.encounter,'raiders')
 assert.equal(draw(20815,w,m).encounter,'raiders')
 assert.equal(draw(20815,m,w).encounter,'flood')
 assert.deepEqual(draw(20815,w,w),original)
 for(const weights of [w,m]){
  assert.deepEqual(draw(20828,w,weights),draw(20828,m,weights))
  assert.deepEqual(draw(20818,w,weights),draw(20818,m,weights))
 }
})
