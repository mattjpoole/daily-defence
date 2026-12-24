const {test}=require('node:test')
const assert=require('node:assert/strict')
const {Actions,Simulation}=require('./engine.cjs')

function rejected(g,act){
 const before=JSON.stringify(g)
 assert.equal(act().success,false)
 assert.equal(JSON.stringify(g),before)
}

for(const stage of ['won','lost']){
 test(stage+' games reject sales and other gameplay changes without altering the board',()=>{
  const g=Simulation.createGame(20811)
  Actions.buildTower(g,0,'archer')
  g.points=1
  g.stage=stage
  rejected(g,()=>Actions.sellTower(g,0))
  rejected(g,()=>Actions.upgradeTower(g,0))
  rejected(g,()=>Actions.buildTower(g,1,'fort'))
  rejected(g,()=>Actions.moveHero(g,1))
  rejected(g,()=>Actions.upgradeSkill(g,'knight',0))
 })
}

test('only an empty non-hero site accepts a tower',()=>{
 const g=Simulation.createGame(20811)
 rejected(g,()=>Actions.startWave(g))
 rejected(g,()=>Actions.buildTower(g,g.spot,'fort'))
 rejected(g,()=>Actions.buildTower(g,-1,'archer'))
 rejected(g,()=>Actions.buildTower(g,0,'mage'))
 assert.ok(Actions.buildTower(g,0,'fort').success)
 rejected(g,()=>Actions.buildTower(g,0,'archer'))
 rejected(g,()=>Actions.moveHero(g,0))
 assert.ok(Actions.moveHero(g,1).success)
 assert.equal(g.spot,1)
 assert.equal(g.gold,90)
})

test('tower costs, level cap and resale use the total invested, rounded down',()=>{
 const g=Simulation.createGame(20811)
 Actions.buildTower(g,0,'spire')
 assert.equal(g.gold,75)
 Actions.upgradeTower(g,0)
 assert.equal(g.gold,25)
 rejected(g,()=>Actions.upgradeTower(g,0))
 rejected(g,()=>Actions.buildTower(g,1,'archer'))
 g.gold=300
 assert.ok(Actions.upgradeTower(g,0).success)
 assert.equal(g.gold,200)
 assert.equal(g.buildings[0].level,3)
 rejected(g,()=>Actions.upgradeTower(g,0))
 assert.ok(Actions.sellTower(g,0).success)
 assert.equal(g.gold,368)
 rejected(g,()=>Actions.sellTower(g,0))
})

test('squad locks at launch and spells require selection and a ready cooldown',()=>{
 const g=Simulation.createGame(20811)
 rejected(g,()=>Actions.selectSquad(g,'mage',['slam','slam']))
 assert.ok(Actions.selectSquad(g,'ranger',['slam','meteor']).success)
 Actions.buildTower(g,0,'archer')
 rejected(g,()=>Actions.castSpell(g,'slam',[0,0]))
 assert.ok(Actions.startWave(g).success)
 rejected(g,()=>Actions.selectSquad(g,'knight',['volley','meteor']))
 rejected(g,()=>Actions.castSpell(g,'volley',[0,0]))
 assert.ok(Actions.castSpell(g,'slam',[0,0]).success)
 rejected(g,()=>Actions.castSpell(g,'slam',[0,0]))
})

test('skill points pay for two ranks per path on the equipped squad only',()=>{
 const g=Simulation.createGame(20811)
 rejected(g,()=>Actions.upgradeSkill(g,'knight',0))
 g.points=4
 rejected(g,()=>Actions.upgradeSkill(g,'ranger',0))
 rejected(g,()=>Actions.upgradeSkill(g,'knight',2))
 for(const path of [0,1]){
  for(let i=0;i<2;i++)assert.ok(Actions.upgradeSkill(g,'knight',path).success)
  rejected(g,()=>Actions.upgradeSkill(g,'knight',path))
 }
 assert.equal(g.points,0)
 const stats=Simulation.stats(g,'knight')
 assert.equal(stats.power,34)
 assert.equal(stats.delay,.7*.74**2)
})

test('a lethal ogre leak overrides the final wave win and awards no wave bonus',()=>{
 const g=Simulation.createGame(20811)
 g.wave=4
 g.life=4
 Simulation.launch(g)
 g.next=g.queues[4].length
 g.mobs=[{id:'ogre',hp:300,progress:5000,p:[380,90],flash:0}]
 Simulation.step(g,1/60)
 assert.deepEqual([g.stage,g.life,g.gold,g.points,g.stars.length],['lost',0,150,0,0])
})
