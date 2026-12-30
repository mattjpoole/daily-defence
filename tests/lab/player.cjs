// One independent player on one day. Only the battle driver reads the active preview.
const assert=require('node:assert/strict')
const {experimental}=require('./engine.cjs')
const {Simulation:S,Actions:A,GameMap,GameConfig,Releases,observe}=experimental()
const {heroes,towers,spells,enemies,units,rules}=GameConfig.get(5)
const {weights,exclusive}=Releases.generators.get(5).balance
const affinities={...Releases.generators.get(4).balance.affinities,highlands:weights}
const baseHealth=id=>enemies[id][1]+(enemies[rules.riders[id]]?.[1]??0)
const remainingHP=m=>m.hp+(m.riderHp||0)
const {dist,seed,position}=GameMap
const profiles={
 casual:[1,2,5,.25,.20],competent:[3,1,2.5,.15,.10],
 adaptive:[5,.5,1.5,.10,.05],expert:[10,.3,1,.05,.02]
}
const preferences={
 balanced:['mage','meteor','slam','ASFAFAS'],
 melee:['knight','slam','meteor','FASFFAS'],
 ballistic:['ranger','volley','meteor','AASAFAS'],
 magic:['mage','meteor','volley','SSAFSAS'],
 reedwatch:['mage','meteor','slam','ASFAFAS'],
 stillwater:['mage','meteor','slam','SSFAFA']
}
const best=(xs,score)=>xs.reduce((a,b)=>score(b)>score(a)?b:a)
const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0)
const total=mix=>sum(Object.values(mix),x=>x)
const add=(obj,k,x=1)=>obj[k]=(obj[k]||0)+x
const smart=p=>p==='adaptive'||p==='expert'
const threat=(id)=>id.endsWith('ogre')?rules.ogreDamage:1
const ok=result=>assert.ok(result.success,result.reason)
observe.damage=()=>{}
const effect=Object.fromEntries(Object.keys(units).map(id=>[id,Object.fromEntries(Object.keys(enemies).map(key=>{
 const m={id:key,hp:1000}
 S.hit({rulesetVersion:5},m,{type:units[id][1],power:100})
 return [key,(1000-m.hp)/100]
}))]))
function value(id,mix){
 return sum(Object.keys(mix),k=>mix[k]*effect[id][k])/total(mix)
}
function forecast(weights,lead,legacySiege=false){
 const mix={...weights}
 if(lead&&(lead!=='ogre'||legacySiege))add(mix,lead,total(mix)*1.5)
 return mix
}
function priorWeights({biome,encounter}){
 const escorts=exclusive[encounter]?.escorts
 return escorts?Object.fromEntries(escorts.map(id=>[id,weights[id]])):affinities[biome]
}
function squad(game,profile,preference,memory=[],weights=priorWeights(game),legacySiege=false){
 const {lead}=game
 const [fav,a,b]=preferences[preference]
 if(profile==='casual')return [fav,a,b]
 if(profile==='competent'){
  const hero=lead&&!effect[fav][lead]?best(heroes,h=>effect[h][lead]):fav
  const viable=spells.filter(s=>!lead||effect[s][lead])
  return [hero,...(viable.length===2?viable:viable.filter(s=>units[s][1]!==units[hero][1]))]
 }
 const mix=forecast(weights,lead,legacySiege)
 if(memory.length){
  const observed={}
  for(const {preview,leaks} of memory){
   for(const [k,n] of Object.entries(preview))add(observed,k,n*baseHealth(k))
   for(const k of leaks)add(observed,k,4*baseHealth(k))
  }
  const scale=total(mix)*4/total(observed)
  for(const k in observed)add(mix,k,observed[k]*scale)
 }
 // A Siege briefing calls for sustained magic damage. Score the two spells
 // against likely opponents, including the ordinary biome weight for Ogres.
 const candidates=lead==='ogre'&&!legacySiege?heroes.filter(h=>effect[h][lead]>1):heroes
 const choices=candidates.flatMap(h=>spells.map(skip=>[h,...spells.filter(s=>s!==skip)]))
 return best(choices,([h,x,y])=>2*value(h,mix)+value(x,mix)+value(y,mix)
  +1e-6*(2*(h===fav)+[x,y].filter(s=>s===a||s===b).length))
}
function layout(g){
 const length=g.route.slice(1).reduce((n,p,i)=>n+dist(p,g.route[i]),0)
 const road=Array.from({length:200},(_,i)=>position(g.route,length*(i+.5)/200))
 const sites=g.pads.map((_,j)=>j)
 const coverage={}
 for(const id of [...heroes,...towers]){
  const r=S.stats(g,id).reach
  coverage[id]=g.pads.map(p=>road.flatMap((q,i)=>dist(p,q)<=r?[i]:[]))
 }
 return {length,coverage,sites}
}
function attempt(g,map,profile,pref,number,memory,options={}){
 observe.garrison=options.garrison
 const {sites,coverage:C,length}=map
 const {placement=profile,shopping=profile,casting=profile,skills=profile,
  movement=['static','reactive','anticipatory','adaptive'][Object.keys(profiles).indexOf(profile)],
  reserve=smart(profile)||pref==='stillwater',selection=profile,randomSeed=0}=options
 const expert=profile==='expert',adapt=smart(shopping)
 // Optional matched experiments. Defaults reproduce the published practice study.
 const onFunds=options.onFunds??(shopping!=='casual')
 const onePerBreak=options.onePerBreak??false
 const [,min,max,error,miss]=profiles[profile]
 const rngSeed=(Math.imul(g.day,2654435761)+number*65537+randomSeed)>>>0
 const random=seed(rngSeed)
 // Optional first-attempt lab controls. No changes to the standard profiles.
 const study=options.intelligence
 const purchaseStudy=options.purchaseStudy
 const feedback=study?.feedback??true
 const [hero,...picks]=study?.squad??squad(g,selection,pref,memory,undefined,options.legacySiege)
 ok(A.selectSquad(g,hero,picks))
 // Prefer the recorded player's relative road coverage among similar sites.
 const template=pref==='reedwatch'?require('./reedwatch.cjs').assign(g,'coverage',hero):null
 g.fx=null
 const order=preferences[pref][3].split('').map(c=>({A:'archer',F:'fort',S:'spire'})[c])
 const free=()=>sites.filter(j=>j!==g.spot&&!g.buildings[j])
 const built=[],waves=[],actions=[],moves=[]
 const report={rngSeed,hero,picks,waves,actions,moves,damage:{},attacks:{},missed:0,sales:0,loss:0,casts:0}
 let wave,prior,startTime,plan,home,alternate=true,lastMove=-Infinity,lastCast=-Infinity
 let mix,dominant,opening,elapsed,defence,skillSpell,omitted=false
 const log=(kind,...args)=>actions.push([wave.index,+elapsed.toFixed(2),kind,...args])
 const use=(j,id)=>C[id][j]
 const occupied=()=>[...built,g.spot]
 const at=j=>j===g.spot?hero:g.buildings[j].id
 const active=j=>use(j,at(j))
 const end=j=>(active(j).at(-1)??0)/200
 const pressure=()=>prior?.breach??prior?.leakTime
 const reserveSite=()=>best(free(),j=>sum(C[hero][j],i=>i>130?1+i/200:0)+(C[hero][j].at(-1)||0)/200)
 function placementScore(j,id){
  const r=use(j,id)
  if(!r.length)return -1
  if(id==='fort'&&options.rearFort)return r.filter(i=>i>=134).length*201+r.at(-1)
  if(placement==='casual')return -r[0]
  const early=r.filter(i=>i<67).length
  if(placement==='competent')return (opening?early*201:0)+r.length+
   (prior?.leaks.length?r.filter(i=>i>prior.line*200).length:0)
  const passes=r.filter((i,k)=>k&&i>r[k-1]+1).length
  const near=occupied().filter(k=>k!==j)
  let synergy=0,newRoad=0
  for(const i of r){
   if(!near.some(k=>active(k).includes(i)))newRoad++
   if(near.some(k=>(at(k)==='fort')!==(id==='fort')&&active(k).includes(i)))synergy++
  }
  let score=.30*r.length/60+.25*early/50+.20*Math.min(1,passes)+.15*synergy/r.length+.10*newRoad/r.length
  if(placement==='expert'&&prior){
   const key=id+j
   if(prior.attacks[key])score+=.1*Math.min(1,prior.damage[key]/500)+.05*Math.min(1,prior.attacks[key]/30)
   if(prior.leaks.length)score+=.15*r.filter(i=>i>prior.line*200).length/r.length
  }
  return score
 }
 function move(j){
  const from=g.spot
  if(g.stage==='fight')options.audit?.before(g,'move',actions.length)
  ok(A.moveHero(g,j))
  log('move',from,j)
  if(g.stage==='fight'){
   lastMove=g.time
   moves.push({wave:wave.index,time:elapsed,from,j,damage:0,intercepted:[]})
  }
 }
 // Accumulate completed damage only. Pending attacks and spawn order are private.
 observe.unit=(_,id,j)=>id+j
 observe.hold=()=>{}
 observe.attack=(_,s)=>{add(wave.attacks,s.source);add(report.attacks,s.source)}
 observe.damage=(m,s,amount)=>{
  const damage=Math.min(amount,remainingHP(m))
  options.audit?.onDamage?.(m.id,s.source,damage,wave.index)
  add(wave.damage,s.source,damage)
  add(report.damage,s.source,damage)
  const move=moves.at(-1)
  if(move?.wave===wave.index&&s.source===hero+move.j){
   move.damage+=damage
   if(m.progress>defence*length&&!move.intercepted.includes(m.key))move.intercepted.push(m.key)
  }
 }
 observe.progress=m=>{
  options.audit?.progress(m)
  if(!m.p){
   wave.leaks.push(m.id)
   wave.leakTime??=g.time-startTime
  }
 }
 function cost(p){return p.kind==='build'?units[p.id][2]:A.upgradeCost(g,g.buildings[p.j])}
 function benefit(id,j){
  const stats=S.stats(g,id)
  const dps=stats.power*stats.count/stats.delay
  const control=id==='fort'?1.20:1
  const n=built.filter(k=>k!==j&&at(k)===id).length
  return value(id,mix)*dps*control*Math.max(.01,placementScore(j,id))/(1+.18*n)
 }
 function choose(){
  const n=built.length
  const vacant=free(),keep=reserve&&vacant.length?(g.spot===home?reserveSite():home):null
  const available=vacant.filter(j=>j!==keep)
  const upgrade=built.filter(j=>g.buildings[j].level<3)
  const build=id=>({kind:'build',id,j:best(available,j=>placementScore(j,id)+
   (template?.[n]===j?(smart(placement)?.03:placement==='casual'?.01:3):0))})
  const improve=j=>({kind:'upgrade',id:at(j),j})
  // Optional lab comparison. The study can prioritise a legal transaction
  // but cannot bypass the normal budget, action or reaction checks.
  if(purchaseStudy){
   const priority=purchaseStudy.choose(available,built,g.buildings)
   if(priority)return priority
  }
  if(adapt){
   const choices=available.length?(study?.fixed?[build(order[n])]:towers.map(build)):[]
   if(n>=2)choices.push(...upgrade.map(improve))
   if(!choices.length)return
   return best(choices,p=>{
    const marginal=p.kind==='build'?1:rules.levelPower
    return marginal*benefit(p.id,p.j)/cost(p)*(p.id===order[n]?1.04:1)
   })
  }
  if(shopping==='casual'){
   if(n>=4&&(alternate||!available.length)&&upgrade.length)return improve(best(upgrade,j=>-g.buildings[j].level))
   if(available.length){
    const id=order[n]??'archer'
    return build(units[id][2]<=g.gold?id:'archer')
   }
   return
  }
  // A lab-only fixed order keeps the same Competent purchase and upgrade timing.
  const viable=study?.fixed?upgrade:upgrade.filter(j=>effect[at(j)][dominant])
  const second=viable.filter(j=>g.buildings[j].level===1)
  const pick=js=>improve(best(js,j=>active(j).length/g.buildings[j].level))
  if(n>=3&&built.filter(j=>g.buildings[j].level>=2).length<2&&second.length)return pick(second)
  if(available.length&&n<6){
   if(study?.fixed)return build(order[n])
   let id=order[n]
   if(!effect[id][dominant]||n===1&&id===at(built[0])||prior?.leaks.length&&n>=2){
    const choices=towers.filter(t=>n!==1||t!==at(built[0]))
    id=best(choices,t=>value(t,mix))
   }
   return build(id)
  }
  if(second.length)return pick(second)
  if(available.length)return build(study?.fixed?order[n]:best(towers,t=>value(t,mix)))
  if(viable.length)return pick(viable)
 }
 function buy(p){
  if(!p||cost(p)>g.gold)return false
  if(expert&&!p.reason&&memory[wave.index+1]?.leaks.length&&!prior?.leaks.length&&
    built.length>=3&&g.gold-cost(p)<50)return false
  if(p.kind==='build'){
   ok(A.buildTower(g,p.j,p.id))
   built.push(p.j)
   if(built.length>4)alternate=true
  }else{
   ok(A.upgradeTower(g,p.j))
   alternate=false
  }
  log(p.kind,p.id,p.j)
  purchaseStudy?.bought(p,elapsed)
  return true
 }
 function replacement(){
  if(study?.fixed||shopping==='casual'||free().length>Number(reserve))return
  const candidates=[]
  for(const j of built){
   const t=g.buildings[j],refund=A.refund(g,t)
   const lost=units[t.id][2]+sum(rules.upgradeCosts.slice(0,t.level-1),x=>x)-refund
   const old=benefit(t.id,j)*(1+rules.levelPower*(t.level-1))
   const weak=!effect[t.id][dominant]
   const shift=expert&&wave.index>1&&value(t.id,mix)<.65
   const poor=feedback&&adapt&&(report.damage[t.id+j]||0)<.4*total(report.damage)/Math.max(1,built.length)
   if(!weak&&!poor&&!shift)continue
   for(const id of towers){
    if(id===t.id||units[id][2]>g.gold+refund)continue
    const gain=benefit(id,j)-old*(1+lost/units[id][2])
    if(gain>0)candidates.push({kind:'build',id,j,gain,lost,reason:weak?'immune':shift?'shift':'low damage'})
   }
  }
  if(candidates.length){
   const p=best(candidates,x=>x.gain)
   if(plan&&benefit(plan.id,plan.j)*rules.levelPower>=p.gain)return
   return p
  }
 }
 function sell(p){
  ok(A.sellTower(g,p.j))
  log('sell',p.j,p.reason)
  report.loss+=p.lost
  report.sales++
  built.splice(built.indexOf(p.j),1)
  plan=p
 }

 function train(){
  const spell=best(picks,s=>value(s,mix))
  let id=hero,path=(wave.index-1)%2
  if(skills==='spell'||skills==='hybrid'&&wave.index>2)id=skillSpell??=spell
  if(skills==='casual'){
   id=options.favouriteSkill??hero
   path=wave.index>2?1:0
  }
  if(skills==='competent'&&effect[hero][dominant]<.5)id=spell
  if(smart(skills)){
   const gains=[]
   for(const key of [hero,...picks]){
    const stats=S.stats(g,key)
    const done=!feedback?0:key===hero?sum(sites,j=>report.damage[hero+j]||0):report.damage[key]||0
    const strength=value(key,mix)*(done+100)
    const finish=sum(Object.keys(mix),k=>{
     const hp=baseHealth(k)*S.healthScale(g),d=stats.power*effect[key][k]
     return d<hp&&1.45*d>=hp?mix[k]/total(mix):0
    })
    for(const rank of [0,1]){
     if(g.ranks[key]?.[rank]>=2)continue
     const extra=rank?.35+(expert&&prior?.leaks.length&&key!==hero?.15:0):.45/(1+.45*(g.ranks[key]?.[0]||0))+.25*finish
     gains.push({id:key,path:rank,score:strength*extra})
    }
   }
   const choice=best(gains,x=>x.score)
   id=choice.id
   path=choice.path
  }
  if(g.ranks[id]?.[path]>=2)path=1-path
  ok(A.upgradeSkill(g,id,path))
  log('skill',id,path)
 }
 function destination(){
  if(movement==='static'||g.time-lastMove<4)return
  const line=expert&&pressure()!=null&&elapsed>=pressure()-3?defence*.75:defence
  const lead=g.mobs.find(m=>effect[hero][m.id]&&m.progress/length>line)
  if(!lead)return
  const ahead=lead.progress/length
  const here=g.mobs.some(m=>effect[hero][m.id]&&dist(g.pads[g.spot],m.p)<=units[hero][4])
  if(here||end(g.spot)>ahead&&movement==='reactive')return
  const options=free().filter(j=>C[hero][j].at(-1)>200*ahead)
  if(!options.length)return
  if(movement==='reactive')return best(options,j=>C[hero][j].filter(i=>i>200*ahead).length)
  const score=j=>sum(g.mobs,m=>{
   const progress=m.progress/length
   const remaining=sum(built,k=>end(k)>progress?effect[at(k)][m.id]:0)
   const need=effect[hero][m.id]*remainingHP(m)*threat(m.id)/(1+remaining)
   return need*sum(C[hero][j],i=>i>200*progress?1/(1+i/200-progress):0)
  })
  const j=best(options,score)
  if(score(j)>score(g.spot)*1.15)return j
 }
 function target(secondary){
  const candidates=[]
  for(const id of picks){
   if(id===options.withhold)continue
   if(!A.canCast(g,id).success||casting==='casual'&&id!==picks[0]&&!secondary)continue
   const {reach,power,delay}=S.stats(g,id)
   const available=g.mobs.filter(m=>casting==='casual'||effect[id][m.id])
   for(const m of available){
    const group=available.filter(t=>dist(t.p,m.p)<=reach)
    const urgent=group.some(t=>t.progress>.82*length)
    if(group.length<3&&(casting==='casual'||!urgent&&!smart(casting)))continue
    let score=group.length
    if(casting==='competent')score+=.1*sum(group,t=>effect[id][t.id])/group.length
    if(smart(casting)){
     if(expert&&pressure()>elapsed+2&&pressure()<elapsed+delay&&!urgent)continue
     score=sum(group,t=>{
      const cover=sum(built,j=>end(j)>t.progress/length?effect[at(j)][t.id]*g.buildings[j].level:0)
      return Math.min(remainingHP(t),power*effect[id][t.id])*threat(t.id)/(1+.12*cover)
     })
     if(!urgent&&score<power*1.25)continue
    }
    candidates.push({id,score,p:m.p,reach})
   }
  }
  if(candidates.length)return best(candidates,x=>x.score)
 }
 function fight(){
  let pending,seen='',lastLife=g.life,affordable=false,warning=false
  const crossed=new Set(),queue=new Set()
  let secondary=false,castKey='',moveKey='',replacementDue=false
  const respond=()=>{if(!options.prepOnly){queue.add('buy');replacementDue=true}}
  while(g.stage==='fight'){
   S.step(g,.1)
   assert.ok(g.time<1200)
   elapsed=g.time-startTime
   if(g.stage!=='fight')break
   const lead=g.mobs[0]
   if(purchaseStudy?.notice(g.mobs,elapsed,g.gold)){
    plan=choose()
    affordable=false
   }
   const passed=g.mobs.filter(m=>m.progress>defence*length&&!crossed.has(m.key))
   for(const m of passed)crossed.add(m.key)
   if(passed.length){
    wave.breach??=elapsed
    if(adapt)respond()
   }
   if(expert&&!warning&&pressure()!=null&&elapsed>=pressure()-3){
    warning=true
    respond()
   }
   if(lastLife!==g.life){
    lastLife=g.life
    respond()
   }
   if(plan&&onFunds&&!options.prepOnly&&!affordable&&g.gold>=cost(plan)){
    affordable=true
    queue.add('buy')
   }
   const key=g.mobs.map(m=>m.key).join(',')
   if(key!==seen){
    seen=key
    if(feedback&&adapt&&g.mobs.some(m=>!wave.preview[m.id]))respond()
    if(casting==='casual')secondary=random()<.25
   }
   const move=destination()
   const mk=move==null?'':move+'-'+lead.key
   if(mk&&mk!==moveKey)queue.add('move')
   moveKey=mk
   const ready=picks.filter(id=>id!==options.withhold&&!g.cool[id]).join()
   const aim=casting!=='off'&&ready&&g.time-lastCast>=.65&&lead?target(secondary):null
   const ck=aim?[aim.id,key,ready,lead.progress>.82*length,crossed.size].join('/'):''
   if(ck&&ck!==castKey)queue.add('cast')
   castKey=ck
   if(!pending&&queue.size){
    const event=queue.values().next().value
    queue.delete(event)
    if(random()<miss){report.missed++;continue}
    pending={event,due:g.time+min+random()*(max-min)}
   }
   if(!pending||g.time<pending.due)continue
   const {event}=pending
   pending=null
   queue.delete(event)
   if(event==='move'&&move!=null){
    if(options.omitMove!==moves.length||omitted){
     moveHero(move)
     if(plan?.kind==='build'&&plan.j===move)plan=choose()
    }else omitted=true
   }
   if(event==='cast'&&aim){
    const angle=random()*2*Math.PI,r=Math.sqrt(random())*error*aim.reach
    const p=[aim.p[0]+r*Math.cos(angle),aim.p[1]+r*Math.sin(angle)]
    options.audit?.before(g,'cast',actions.length)
    ok(A.castSpell(g,aim.id,p))
    lastCast=g.time
    log('cast',aim.id,...p)
    report.casts++
   }
   if(event==='buy'){
    if(replacementDue&&!plan?.reason){
     if(feedback&&adapt&&lead){
      mix={...wave.weights}
      for(const m of g.mobs)add(mix,m.id,remainingHP(m))
     }
     plan=choose()
     const replace=replacement()
     replacementDue=false
     if(replace){
      sell(replace)
      queue.add('buy')
      continue
     }
    }
    const bought=buy(plan)
    if(bought)plan=choose()
    affordable=!bought
    if(bought&&plan&&cost(plan)<=g.gold&&onFunds)queue.add('buy')
   }
  }
 }
 const moveHero=move
 while(g.stage==='build'){
  const index=g.wave,preview=study?.prior?{}:{...g.waves[index]}
  prior=memory[index]
  elapsed=0
  opening=index===0
  mix=study?.prior?{...study.prior}:Object.fromEntries(Object.entries(preview).map(([id,n])=>[id,n*baseHealth(id)]))
  if(prior){
   for(const id of prior.leaks)add(mix,id,3*baseHealth(id))
   if(adapt)for(const future of memory.slice(index+1))
    for(const id of future.leaks)add(mix,id,baseHealth(id))
   if(expert&&memory[index+1]?.leaks.length)
    for(const id of memory[index+1].leaks)add(mix,id,baseHealth(id))
  }
  dominant=best(Object.keys(mix),id=>mix[id])
  wave={index,preview,weights:mix,leaks:[],attacks:{},damage:{}}
  waves.push(wave)
  if(opening){
   home=best(sites,j=>sum(C[hero][j],i=>i<67?1:.01)+(template?.[7]===j?1:0))
   if(home!==g.spot)move(home)
  }else if(movement!=='static'){
   const j=expert&&pressure()<8?best([...free(),g.spot],k=>C[hero][k].length):home
   if(free().includes(j))move(j)
  }
  if(g.points&&skills!=='off')train()
  purchaseStudy?.prepare(index,g.waves[index],g.gold)
  let budget=opening?Infinity:rules.breakSeconds-1
  plan=choose()
  const replace=replacement()
  if(replace){sell(replace);budget--}
  let count=0
  while(budget>=1&&buy(plan)){
   budget--
   count++
   if(built.length>=2)opening=false
   plan=choose()
   if(onePerBreak&&count>=(index?1:2))break
   if(!index&&built.length===2)break
  }
  defence=wave.line=Math.max(.33,...built.slice(0,2).map(end))
  wave.startGold=g.gold
  wave.canBuy=!!plan&&cost(plan)<=g.gold
  startTime=g.time
  ok(A.startWave(g))
  options.audit?.start(index,defence)
  fight()
  wave.life=g.life
  wave.gold=g.gold
 }
 return {...report,life:g.life,gold:g.gold,kills:g.kills,ranks:g.ranks}
}
function practice(day,profile,pref='balanced',options={},newGame=()=>options.battlefield
 ?S.createGame(day,5,5,options.battlefield):S.createGame(day,4,4)){
 const first=newGame(),map=layout(first)
 const attempts=[],memory=[]
 for(let i=0;i<profiles[profile][0];i++){
  const g=i?newGame():first
  const result=attempt(g,map,profile,pref,i,memory,options)
  attempts.push(result)
  for(const w of result.waves){
   const prev=memory[w.index]
   memory[w.index]={...w,leaks:[...new Set([...(prev?.leaks??[]),...w.leaks])],
    breach:w.breach??prev?.breach,leakTime:w.leakTime??prev?.leakTime}
  }
  if(result.life===rules.lives)break
 }
 return {day,biome:first.biome,encounter:first.encounter,profile,pref,options,attempts,
  ...(options.battlefield?{family:first.family}: {})}
}
module.exports={practice,profiles,preferences,squad,attempt,layout,forecast}
