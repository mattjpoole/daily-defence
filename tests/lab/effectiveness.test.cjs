const {test}=require('node:test')
const assert=require('node:assert/strict')
const {fight,strength}=require('./effectiveness.cjs')
const engine=require('../engine.cjs')

test('audit measures actual damage, immunity and total investment',()=>{
 const rows=strength()
 const find=(id,enemy,level=1)=>rows.find(r=>r.id===id&&r.enemy===enemy&&r.level===level)
 assert.ok(Math.abs(find('archer','goblin').dps-30)<1e-8)
 assert.ok(Math.abs(find('spire','elite_wisp').hit-6.2)<1e-8)
 assert.equal(find('fort','bat').hit,0)
 assert.equal(find('spire','ogre',3).cost,225)
 assert.equal(find('archer','goblin',2).cost,100)
})
test('observation leaves gameplay unchanged and attributes all removed health on perfect runs',()=>{
 for(const [day,v] of [[20816,3],[20818,4]]){
  const obs=fight(day,v,'mixed','mage')
  const plain=fight(day,v,'mixed','mage',0,engine)
  for(const key of ['lives','times','purchases'])assert.deepEqual(obs[key],plain[key])
  const sources=Object.values(obs.totals)
  assert.equal(sources.reduce((n,t)=>n+t.spent,0),obs.purchases.reduce((n,t)=>n+t.cost,0))
  const dealt=sources.reduce((n,t)=>n+t.damage,0)
  assert.ok(Math.abs(dealt-sources.flatMap(t=>Object.values(t.byEnemy)).reduce((n,x)=>n+x,0))<1e-6)
  if(obs.life===10){
   const g=engine.Simulation.createGame(day,v,v)
   const {enemies,combat}=engine.GameConfig.get(v)
   const hp=g.queues.reduce((n,q,wave)=>n+combat.healthScale({wave})*q.reduce((s,id)=>s+enemies[id][1],0),0)
   assert.ok(Math.abs(hp-dealt)<1e-6)
  }
 }
})
test('Silverleaf Bend swap changes only the first tower and holds back the saving',()=>{
 const a=fight(20816,3,'swapA','mage'),s=fight(20816,3,'swapS','mage')
 assert.deepEqual(a.sites,s.sites)
 assert.equal(a.purchases[0].cost+25,s.purchases[0].cost)
 assert.deepEqual(a.purchases.slice(1).map(p=>[p.wave,p.site,p.cost]),s.purchases.slice(1).map(p=>[p.wave,p.site,p.cost]))
})
