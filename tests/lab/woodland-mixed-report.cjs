const {writeFileSync}=require('node:fs')
const {fresh,prefs,modes,validate}=require('./woodland-mixed.cjs')
const {read}=require('./biome-study.cjs')
const {Simulation:S,GameConfig}=require('../engine.cjs')
const {enemies}=GameConfig.get(4)
const rows=read('woodland-mixed-days')
validate(rows)
const natural=rows.filter(r=>+r.natural)
const names={fixed:'Fixed preference',neutral:'General preparation',buy:'Preview purchases',competent:'Standard Competent',hint:'Respond to hinted immunity',biome:'Biome squad',focus:'Prioritise hinted enemy',roadNeutral:'Marshlands roads, general',roadPreview:'Marshlands roads, preview'}
const key=r=>r.day+'/'+r.seed+'/'+r.pref
const index=new Map(rows.map(r=>[r.mode+'/'+key(r),r]))
const match=(r,mode)=>index.get(mode+'/'+key(r))
const by=(rs,fn)=>Object.values(Object.groupBy(rs,fn))
const sum=(rs,f)=>rs.reduce((s,r)=>s+Number(f(r)),0)
const perfect=r=>+r.life===10
const pct=(rs,f=perfect)=>(100*sum(rs,f)/rs.length).toFixed(1)+'%'
const out=[],p=s=>out.push(s,'')
function table(header,body){
 out.push('| '+header.join(' | ')+' |','| '+header.map((_,i)=>i?'---:':'---').join(' | ')+' |')
 for(const row of body)out.push('| '+row.join(' | ')+' |')
 out.push('')
}
function composition(g,w){
 const hp={},weak=[0,0,0]
 g.queues.forEach((q,i)=>{
  if(w!==undefined&&i!==w)return
  for(const id of q){
   const base=id.replace(/^elite_/,'')
   const n=Math.round(100*enemies[id][1]*S.healthScale({...g,wave:i}))
   hp[base]=(hp[base]||0)+n
   weak[enemies[id][4]]+=n
  }
 })
 const total=sum(weak,x=>x),top=Object.keys(hp).sort((a,b)=>hp[b]-hp[a])[0]
 return {top,share:hp[top]/total,hint:(hp[g.population[0]]||0)/total,dominant:weak.indexOf(Math.max(...weak)),ballistic:weak[1]/total,magic:weak[2]/total}
}
const info=new Map([...new Set(rows.map(r=>r.day))].map(d=>{
 const g=fresh(+d)
 return [d,{hint:g.population[0],first:composition(g,0),last:composition(g,4),all:composition(g),count:g.population.length,ogre:g.population.includes('ogre'),bats:g.population.includes('bat')}]
}))
function summary(rs,m){
 const sub=rs.filter(r=>r.mode===m)
 const sets=by(sub,r=>r.day+'/'+r.seed)
 const rates=prefs.map(k=>pct(sub.filter(r=>r.pref===k)))
 return [names[m],pct(sub,r=>r.life>0),pct(sub),...rates,pct(sets,g=>g.some(perfect)),pct(sets,g=>g.every(perfect)),pct(sub.filter(r=>+r.reached5),r=>+r.late)]
}
function diff(rs,a,b,label){
 const base=rs.filter(r=>r.mode===a)
 const gain=sum(base,r=>!perfect(r)&&perfect(match(r,b)))
 const loss=sum(base,r=>perfect(r)&&!perfect(match(r,b)))
 return [label||names[a]+' → '+names[b],base.length,gain,loss,((gain-loss)*100/base.length).toFixed(1),sum(base,r=>r.life==0&&match(r,b).life>0),sum(base,r=>r.life>0&&match(r,b).life==0)]
}
p('# Woodland Mixed · the value of intelligence')
p('General preparation achieved 271 perfect defences in 288 scheduled attempts. The standard player using previews achieved 266. Wildrose Clearing (20899) alone went from 8/12 to 2/12. Across the other 23 maps the preview gained one net perfect result. The wider 52-map comparison gained seven in 624 attempts.')
p('Every fixed, general and standard plan placed both Archer and Arcane within the first three builds. Together those two damage types countered about 81% of enemy health by weakness. These preferences test variations on a shared defence. A perfect result for all three does not imply that any tower mix would succeed.')
p('Map geometry also matters. Moving the same enemy scripts to Marshlands roads reduced general preparation from 88.1% to 77.6% perfect. The benefit from previews only grew from 1.1 to 2.2 percentage points. More pressure alone did little to increase the reward for reading the waves.')
p('Current v4 Goblins (58 HP, speed 24). The 120 seeds from 20815 to 20934 give 24 scheduled Woodland Mixed days. Playing the same 120 as Woodland yields 52 Mixed days including those 24. Each plan has three Competent preferences and four execution seeds per map. All 288 scheduled Competent outcomes matched the previous 120-day study.')
p('## What the player knows')
p('The story hints at the first species drawn. The standard simulator reads the named lead, which is absent on Mixed days. That makes briefing alone equivalent to general preparation, and briefing plus previews equivalent to previews alone. The two hint tests below explicitly use the species mentioned in the story, without reading future waves.')
p('Fixed keeps the usual squad and tower order. General preparation covers multiple damage types without day-specific information. Preview purchases adds wave information for towers only. Standard Competent also uses it for training. Respond to hinted immunity applies the usual Competent squad rule to the hint. Biome squad uses Adaptive squad selection from Woodland weights. Prioritise hinted enemy also treats the hint as a named threat. Both keep Competent spending, training and execution. The last two controls play the exact Woodland scripts on the corresponding Marshlands roads and sites.')
p('Magic, Ballistic and Melee are starting preferences. Any and All count perfect outcomes on each matched day and seed. Any is a hindsight ceiling within these choices. Final fifth measures wave-five attempts where an enemy reached 80% of the road. All plans can use the map and react to visible enemies.')
const deltaHead=['Comparison','Attempts','Perfect gained','Perfect lost','Net points','Wins gained','Wins lost']
for(const [label,rs] of [['24 scheduled days',natural],['52 Mixed days across all seeds',rows]]){
 p('## '+label)
 table(['Plan','Win','Perfect','Magic','Ballistic','Melee','Any','All','Final fifth'],modes.map(m=>summary(rs,m)))
 table(deltaHead,[['fixed','neutral'],['neutral','buy'],['buy','competent'],['neutral','competent'],['competent','hint'],['competent','biome'],['biome','focus'],['roadNeutral','roadPreview']].map(([a,b])=>diff(rs,a,b)))
 const data=[...new Set(rs.map(r=>r.day))].map(d=>info.get(d))
 const normal=rs.filter(r=>r.mode==='neutral')
 for(const r of rs.filter(r=>['fixed','neutral','competent'].includes(r.mode))){
  const opening=r.order.slice(0,3)
  if(!opening.includes('S')||!opening.includes('A'))throw Error('Review opening comparison')
 }
 const changed=f=>sum(normal,r=>f(r,match(r,'competent')))
 p('### Threat composition and player decisions')
 table(['Period','Hint has largest HP share','Single species over half HP','Mean hint HP share','Ballistic-weak HP','Magic-weak HP'],['first','last','all'].map(w=>[w,sum(data,d=>d[w].top===d.hint),sum(data,d=>d[w].share>.5),...['hint','ballistic','magic'].map(k=>pct(data,d=>d[w][k]))]))
 p('Elite health is grouped with the base species. Starting HP measures the workload. It does not capture speed, immunity or the four-life cost of an Ogre breach. '+sum(data,d=>d.first.top!==d.last.top)+' maps changed their largest species by health from wave one to five. On '+sum(data,d=>d.first.dominant!==d.last.dominant)+' maps the largest weakness by health changed.')
 p('Compared with general preparation, the preview changed the first two tower types or their order in '+changed((r,x)=>r.order.slice(0,2)!==x.order.slice(0,2))+' of '+normal.length+' attempts and the skill recipients in '+changed((r,x)=>r.skills!==x.skills)+'. The story immunity control changed the squad in '+sum(normal,r=>r.hero!==match(r,'hint').hero||r.picks!==match(r,'hint').picks)+' attempts.')
 table(deltaHead,[...prefs.map(k=>diff(rs.filter(r=>r.pref===k),'neutral','competent',k)),...['ogre','bats'].flatMap(k=>[true,false].map(v=>diff(rs.filter(r=>info.get(r.day)[k]===v),'neutral','competent',(v?'With ':'Without ')+k)))])
}
p('## Wildrose Clearing · 20899')
table(['Plan','Perfect /12','Magic /4','Ballistic /4','Melee /4'],modes.slice(0,7).map(m=>{
 const sub=natural.filter(r=>r.mode===m&&r.day==20899)
 return [names[m],sum(sub,perfect),...prefs.map(k=>sum(sub.filter(r=>r.pref===k),perfect))]
}))
p('The preview changed buying decisions before training. The purchases-only result here was 7/12. Allowing the normal skill rule reduced it to 2/12. Check skill allocation against changing enemy mixes on this day before drawing a broader conclusion about the preview.')
p('## Reproduction')
p('All comparisons use current combat settings and no retries. Same starting seed, with subsequent random draws potentially diverging as decisions change. Identical squad and purchasing policies were reused within a matched trial. '+sum(rows,r=>!+r.reused)+' distinct simulations produced '+rows.length+' rows. Run `node tests/lab/woodland-mixed.cjs` then `node tests/lab/woodland-mixed-report.cjs`. [Trial data](woodland-mixed-days.csv) · [Previous intelligence study](woodland-intel.md)')
writeFileSync('tests/lab/woodland-mixed.md',out.join('\n'))
