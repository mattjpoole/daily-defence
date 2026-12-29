const fs=require('node:fs')
const {fresh,replay}=require('./choke-solutions.cjs')
const plans=require('./choke-solutions.json')
const assert=require('node:assert/strict')
const names={mage:'Mage',knight:'Knight',meteor:'Meteor',slam:'Quake',archer:'Archer',fort:'Garrison',spire:'Arcane'}
const notes={
 20844:['Siege Breakers','The Ogre War Chief escaped with about 568 HP.','Keep Archer 7 at level one. Upgrade Arcane 6 twice. Sell Archer 7 at 34 seconds, move the Mage there at 35.7 and move again to site 4 at 48. This gives the Mage an extra firing position along the War Chief’s route.','First Mage move'],
 20875:['Flood Pack','Two Bats survived with about 10 and 60 HP.','Spend 100 gold before wave five to build and upgrade an Archer at 6. Delay Garrison upgrades until combat so the Archer can intercept Bats behind the melee line.','Garrison 3 upgrade'],
 20893:['Flood Pack','An Alpha Wolf survived with about 85 HP.','Move the planned Garrison build and upgrade from site 5 to 6. This places the hold further along the route. Keep every other action unchanged.','Garrison 6 build and upgrade']
}
function command([w,t,k,x,y,z]){
 if(k==='move')return 'Move hero '+x+' → '+y
 if(k==='cast')return names[x]+' at ('+Math.round(y)+', '+Math.round(z)+')'
 if(k==='skill')return names[x]+' · '+(y?'Haste':'Power')
 if(k==='sell')return 'Sell Archer at '+x
 return (k==='build'?'Build ':'Upgrade ')+names[x]+' at '+y
}
const out=['# Three perfect Choke defences','',
 'These are retrospective solutions to the [Choke practice study](choke-practice.md), played on forced Choke layouts with the original v4 waves. Selecting a seed alone can produce a different map. Each solution keeps the balanced Expert first attempt through wave four and all of its spell casts. Only wave-five spending or movement changes.','',
 'Site numbers start at zero. Times are game seconds since the wave began. Cast coordinates are rounded for display, measured from the top left. The [exact inputs](choke-solutions.json) retain full precision. All actions replayed through the ordinary engine with ten lives and every enemy killed.','']
for(const p of plans){
 const g=fresh(p.day)
 const result=replay(p,{ordinary:true})
 assert.deepEqual(result.waves,p.waves)
 assert.equal(result.g.life,10)
 const [title,leak,fix,probe]=notes[p.day]
 const svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 440 300" width="660" height="450">',
 '<rect x="-20" y="-20" width="440" height="300" fill="#102f36" rx="12"/>',
 '<polyline points="'+g.route.map(v=>v.join(',')).join(' ')+'" fill="none" stroke="#e7cc93" stroke-width="12" stroke-linejoin="round"/>',
 '<g font-family="system-ui,sans-serif" text-anchor="middle" font-size="13" font-weight="bold">']
 for(const [j,[x,y]] of g.pads.entries())svg.push('<circle cx="'+x+'" cy="'+y+'" r="12" fill="#265661" stroke="#a4dcd0"/><text x="'+x+'" y="'+(y+4.5)+'" fill="white">'+j+'</text>')
 for(const [label,[x,y],colour] of [['IN',g.route[0],'#f79377'],['K',g.keep,'#ffdc7c']])
  svg.push('<rect x="'+(x-10)+'" y="'+(y-10)+'" width="20" height="20" fill="'+colour+'" rx="3"/><text x="'+x+'" y="'+(y+4)+'" font-size="11" fill="#102f36">'+label+'</text>')
 svg.push('</g></svg>')
 const file='choke-'+p.day+'.svg'
 fs.writeFileSync('tests/lab/'+file,svg.join('\n')+'\n')
 out.push('## '+p.day+' · '+title,'','**'+[p.hero,...p.picks].map(id=>names[id]).join(' · ')+'**','',leak+' '+fix,'',
  '![Numbered tower sites with entrance IN and keep K]('+file+')','',
  '| Wave | Preparation | Combat | Kills to date | Gold left |','|---|---|---|---:|---:|')
 p.waves.forEach(([,kills,gold],i)=>{
  const list=p.actions.filter(a=>a[0]===i)
  out.push('| '+[i+1,list.filter(a=>!a[1]).map(command).join('<br>'),list.filter(a=>a[1]).map(a=>a[1]+'s · '+command(a)).join('<br>'),kills,gold].join(' | ')+' |')
 })
 out.push('','**Timing check** · '+probe+'. Lives remaining with only this input or pair shifted. Blocked means the purchase was unaffordable.','',
 '| 1s earlier | 0.5s earlier | Recorded | 0.5s later | 1s later |','|---:|---:|---:|---:|---:|','| '+p.timing.join(' | ')+' |','')
}
out.push('Reproduce from the repository root with `node tests/lab/choke-solutions.cjs` then `node tests/lab/choke-guide.cjs`. The timing checks hold every other input fixed. They do not measure typical human success.','')
fs.writeFileSync('tests/lab/choke-solutions.md',out.join('\n'))
