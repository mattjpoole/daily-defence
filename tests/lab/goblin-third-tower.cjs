const {Simulation:S}=require('../engine.cjs')
const {attempt,layout,preferences}=require('./goblin-trial.cjs').setup({hp:58,speed:24})
const assert=require('node:assert/strict')
const fresh=()=>S.createGame(20899,4,4)
const map=layout(fresh()),rows=[]
for(const tower of ['F','S','A']){
 const pref='trial'+tower
 preferences[pref]=['mage','meteor','slam','AS'+tower+'AFAS']
 for(let seed=100;seed<116;seed++){
  const a=attempt(fresh(),map,'competent',pref,0,[],{randomSeed:seed*65537})
  const order=a.actions.filter(x=>x[2]==='build').map(x=>x[3][0].toUpperCase()+x[4]).join('/')
  assert.equal(order.replace(/[^ASF]/g,'').slice(0,3),'AS'+tower)
  rows.push({tower,seed,life:a.life,order,leaks:a.waves.flatMap(w=>w.leaks.map(id=>(w.index+1)+'-'+id)).join('/')})
 }
}
for(const [id,g] of Object.entries(Object.groupBy(rows,x=>x.tower)))console.log(id,g.filter(x=>x.life>0).length,g.filter(x=>x.life===10).length,g[0].order)
require('./practice.cjs').save('tests/lab/goblin-third-tower.csv',rows)
