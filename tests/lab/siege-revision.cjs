const assert=require('node:assert/strict')
const {Simulation:S}=require('../engine.cjs')
const {layout}=require('./player.cjs')
const {play}=require('./intelligence.cjs')
const {save}=require('./practice.cjs')
const {read}=require('./biome-study.cjs')
const old=read('siege-runs').filter(r=>r.team==='siege'&&['siege','preview'].includes(r.forecast))
assert.equal(old.length,96)
const rows=old.map(r=>{
 const g=S.createGame(+r.day,4,4)
 const mode=r.forecast==='siege'?'encounter':'preview'
 const result=play(g,layout(g),mode,+r.seed*65537)
 return {...result,seed:r.seed,oldLife:r.life,oldSpells:r.spells}
})
save('tests/lab/siege-revision.csv',rows)
