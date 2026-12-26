const {experimental}=require('./engine.cjs')
const {traceGame}=require('./trace.cjs')
const {previewEngine}=require('../engine.cjs')
const {geometry,plan,play,zones}=require('../causeway-placement.cjs')
const {openings,encounters}=require('../encounter-openings.cjs')
const baseline=previewEngine()
const presets={
 gold140:{rules:{startingGold:140}},gold125:{rules:{startingGold:125}},
 gold110:{rules:{startingGold:110}},gold100:{rules:{startingGold:100}},
 resistance:{rules:{weakness:1.75,resistance:.45}},
 wolves:{enemies:{wolf:{health:75}}},
 arcane:{units:{spire:{cost:85}}},
 garrison:{rules:{holdSeconds:2}},
 mage:{units:{mage:{power:22}}},
 meteor:{units:{meteor:{delay:28}}}
}
function validate(input){
 const defaults={first:20812,count:1,encounters,positions:zones,openings:Object.keys(openings),
  heroes:['mage'],casting:[true],spells:['slam','meteor'],variants:{gold100:presets.gold100}}
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Expected a study object')
 for(const key of Object.keys(input))if(!Object.hasOwn(defaults,key))throw Error('Unknown study option '+key)
 const spec={...defaults,...input}
 if(!Number.isSafeInteger(spec.first)||!Number.isSafeInteger(spec.count)||spec.count<1||
  !Number.isSafeInteger(spec.first+spec.count))throw Error('Invalid seed range')
 const config=baseline.GameConfig.get(2)
 for(const [key,values] of Object.entries({encounters:[...encounters,'seeded'],positions:zones,openings:Object.keys(openings),
  heroes:config.heroes,casting:[true,false],spells:config.spells})){
  const a=spec[key]
  if(!Array.isArray(a)||!a.length||a.some(v=>!values.includes(v))||new Set(a).size!==a.length)
   throw Error('Invalid '+key)
 }
 if(spec.spells.length!==2)throw Error('Choose two spells')
 if(spec.encounters.includes('seeded')&&spec.encounters.length!==1)throw Error('Use seeded encounters alone')
 if(!spec.variants||typeof spec.variants!=='object'||Array.isArray(spec.variants))throw Error('Invalid variants')
 if(Object.hasOwn(spec.variants,'baseline'))throw Error('baseline is reserved')
 for(const name of Object.keys(spec.variants)){
  if(!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(name))throw Error('Invalid variant name')
 }
 return spec
}
function study(input){
 const spec=validate(input)
 const runtimes=Object.entries({baseline:{},...spec.variants}).map(([name,settings])=>[name,experimental(settings)])
 function compare(day){
  const g=baseline.Simulation.createGame(day,2,2,{family:'causeway'})
  const geo=geometry(g),runs=[]
  for(const zone of spec.positions){
   const setup=plan(g,geo,zone)
   setup.sites=setup.sites.slice(0,3)
   const selected=spec.encounters[0]==='seeded'?[g.encounter]:spec.encounters
   for(const encounter of selected)for(const pair of spec.openings)
    for(const hero of spec.heroes)for(const casting of spec.casting){
     const ids=openings[pair]
     for(const [name,runtime] of runtimes){
      const config=runtime.GameConfig.get(2)
      const key={day,edge:g.entrances[0].edge,zone,encounter,pair,hero,casting,name,
       heroSite:setup.hero,sites:setup.sites}
      if(config.units[ids[0]][2]>config.rules.startingGold){
       runs.push({...key,unavailable:true})
       continue
      }
      const trace=traceGame(runtime,geo.length)
      const life=play(day,setup,casting,ids,encounter,null,{runtime,heroId:hero,picks:spec.spells,trace})
      const second=trace.purchases.filter(p=>p.level===1)[1]
      runs.push({...key,life,second:second?.time??null,waves:trace.waves,purchases:trace.purchases})
     }
    }
  }
  return runs
 }
 return {spec,compare}
}
// Compare a single fixed plan across days with the best result observed per day.
// Each seed and encounter combination counts once, even if several plans tie.
function summarize(runs){
 const rows=[]
 for(const [name,group] of Object.entries(Object.groupBy(runs,r=>r.name))){
  const live=group.filter(r=>!r.unavailable)
  const strategy=r=>[r.zone,r.pair,r.hero,r.casting].join('/')
  const plans=Object.groupBy(live,strategy)
  const best=Object.entries(plans).sort((a,b)=>perfect(b[1])-perfect(a[1]))[0]
  function perfect(a){return a.filter(r=>r.life===10).length}
  const days=a=>new Set(a.map(r=>r.day+'/'+r.encounter)).size
  const times=live.map(r=>r.second).filter(t=>t!==null)
  const mean=a=>a.length?+(a.reduce((s,v)=>s+v,0)/a.length).toFixed(2):null
  const fixed=best?perfect(best[1]):0
  const flawless=live.filter(r=>r.life===10)
  const possible=days(flawless)
  // Lock one choice across all dates while letting every other choice vary.
  // A tied perfect result qualifies for every matching plan, once per map.
  const coverage=field=>Object.fromEntries(Object.entries(Object.groupBy(live,r=>r[field]))
   .map(([k,items])=>[k,days(items.filter(r=>r.life===10))]))
  const pairs=coverage('pair'),positions=coverage('zone')
  const gap=counts=>possible-Math.max(0,...Object.values(counts))
  rows.push({name,games:live.length,unavailable:group.length-live.length,
   wins:live.filter(r=>r.life>0).length,perfect:perfect(live),lives:mean(live.map(r=>r.life)),
   second:mean(times),earlyPeak:mean(live.map(r=>100*Math.max(...r.waves.slice(0,3).map(w=>w.peak)))),
   maps:days(group),best:best?.[0]??null,fixed,possible,gain:possible-fixed,
   pairs,positions,openingGain:gap(pairs),positionGain:gap(positions)})
 }
 return rows
}
module.exports={study,summarize,presets,validate}
