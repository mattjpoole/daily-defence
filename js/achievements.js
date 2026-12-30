// Stable keys identify permanent ranks independently of the current thresholds.
const Achievements=(()=>{
 const definitions={
  knight: [0,"Knight School","Complete daily challenges with the Knight",[3,12,35,75,120],"knight"],
  ranger: [0,"Into the Wild","Complete daily challenges with the Ranger",[3,12,35,75,120],"ranger"],
  mage: [0,"You're a Wizard","Complete daily challenges with the Mage",[3,12,35,75,120],"mage"],
  knightW: [0,"Knight in Shining Armour","Win daily challenges with the Knight",[1,8,20,45,80],"knight"],
  rangerW: [0,"Deadeye","Win daily challenges with the Ranger",[1,8,20,45,80],"ranger"],
  mageW: [0,"Arcane Authority","Win daily challenges with the Mage",[1,8,20,45,80],"mage"],
  knightP: [0,"The Unbreakable","Perfect daily defences with the Knight",[1,4,12,24,40],"knight"],
  rangerP: [0,"Eagle Eye","Perfect daily defences with the Ranger",[1,4,12,24,40],"ranger"],
  mageP: [0,"Archmage","Perfect daily defences with the Mage",[1,4,12,24,40],"mage"],
  meteor: [1,"Forecast: Fireballs","Cast Meteor",[25,100,350,1250,2500],"meteor"],
  volley: [1,"It's Raining Arrows","Cast Volley",[25,100,350,1250,2500],"volley"],
  slam: [1,"Shake It Up","Cast Quake",[25,100,350,1250,2500],"slam"],
  archer: [2,"Bow Business","Build Archer towers",[8,30,95,275,400],"archer"],
  fort: [2,"Hold the Line","Build Garrisons",[8,30,95,275,400],"fort"],
  spire: [2,"Tower of Power","Build Arcane towers",[8,30,95,275,400],"spire"],
  archer3: [2,"Fully Fletched","Upgrade Archers to level 3",[5,20,85,185,325],"archer"],
  fort3: [2,"Fortress of Solitude","Upgrade Garrisons to level 3",[5,20,85,185,325],"fort"],
  spire3: [2,"Unlimited Power","Upgrade Arcane towers to level 3",[5,20,85,185,325],"spire"],
  goblin: [3,"Goblin Gobbler","Defeat Goblins",[75,300,2100,3500,5000],"goblin"],
  wolf: [3,"Bad Dog","Defeat Wolves",[90,450,2500,7500,10000],"wolf"],
  guard: [3,"Off Guard","Defeat Guards",[65,250,1500,4500,7750],"guard"],
  wisp: [3,"Wisp Whisperer","Defeat Wisps",[55,200,1000,3200,5000],"wisp"],
  ogre: [3,"It's All Ogre","Defeat Ogres",[5,20,85,220,450],"ogre"],
  bat: [3,"Going Batty","Defeat Bats",[50,200,1000,2750,4500],"bat"],
  golem: [3,"Rock Bottom","Defeat Stone Golems",[5,20,75,175,300],"golem"],
  berserker: [3,"Anger Management","Defeat Highland Berserkers",[25,100,750,1750,3000],"berserker"],
  woodland: [4,"Into the Woods","Discover Woodland",[1],"sun"],
  marshlands: [4,"Down in the Bog","Discover Marshlands",[1],"flag"],
  highlands: [4,"The High Road","Discover Highlands",[1],"peaks"],
  flood: [5,"Who's Afraid of the Big Bad Wolf?","Discover The Flood Pack",[1],"wolf"],
  legion: [5,"Something in the Water","Discover The Drowned Legion",[1],"guard"],
  raiders: [5,"A Thorn in Your Side","Discover The Thornwood Raiders",[1],"goblin"],
  court: [5,"Lights in the Trees","Discover The Lantern Court",[1],"wisp"],
  swarm: [5,"Bats in the Belfry","Discover The Night Swarm",[1],"bat"],
  siege: [5,"Knock, Knock!","Discover The Siege Breakers",[1],"ogre"],
  awakening: [5,"Leave No Stone Unturned","Discover The Awakening",[1],"golem"],
  reivers: [5,"Hide the Cattle!","Discover The Reivers",[1],"berserker"],
  played: [6,"Reporting for Duty","Complete daily challenges",[1,7,14,30,50,75,100,150,200,250,300,365],"flag"],
  wins: [6,"To the Victor","Win daily challenges",[1,10,55,125,225],"cup"],
  perfect: [6,"Not a Scratch","Perfect daily defences",[1,6,18,50,100],"heart"],
  streak: [6,"On a Roll","Consecutive daily victories",[3,7,14,30,100],"flame"],
  flawless: [6,"Untouchable","Consecutive perfect daily defences",[3,7,14,30,100],"crest"],
  kills: [6,"The Long Count","Defeat enemies of any type",[1000,5000,10000,20000,30000],"ogre"],
  gold: [6,"Keep the Change","Earn gold from kills and wave rewards, excluding starting gold and refunds",[10000,30000,100000,150000,232500],"coin"],
  waves: [6,"Wave Goodbye","Clear waves, including those before a defeat",[100,500,700,1100,1300],"flag"],
  towers: [6,"Raising the Stakes","Build towers of any type, excluding upgrades",[50,250,525,780,1050],"fort"],
  practice: [7,"Practitioner","Complete practice runs",[1,10,20,45,75,110,150,225,300,375,450,550],"chart"],
  knightPractice: [7,"Squire for Hire","Complete a practice run with the Knight",[1],"knight"],
  rangerPractice: [7,"Fletchling","Complete a practice run with the Ranger",[1],"ranger"],
  magePractice: [7,"Sorcerer's Apprentice","Complete a practice run with the Mage",[1],"mage"],
  comeback: [7,"Second Wind","Turn a daily defeat into a practice victory",[1,4,12,25,50],"haste"],
  improve: [7,"Practice Makes Perfect","Improve a non-perfect daily result to a perfect practice defence",[1,5,15,35,65],"crest"],
  single: [8,"One Trick Pony","Win using only one tower type",[1],"archer"],
  combined: [8,"Combined Arms","Win using three different tower types",[1],"fort"],
  noMagic: [8,"No Magic Required","Win without casting a spell",[1],"spire"],
  crowd: [8,"Crowd Control","Kill five enemies with one spell cast",[1],"meteor"],
  skills: [8,"Knowledge Is Power","Max both skill paths of one hero or spell",[1],"power"],
  speedRun: [8,"Speed Run","Send waves 2–5 early in a single run",[1],"haste"]
 }
 const keys=Object.keys(definitions)
 const perfect=r=>r.win&&r.life===(r.maxLife??10)
 const rankFor=(levels,value,earned=0)=>Math.max(earned,levels.filter(n=>value>=n).length)
 function fresh(){
  return {version:1,ranks:{},seen:{},totals:{},improvements:{},replays:{}}
 }
 function add(counts,key,n=1){counts[key]=(counts[key]||0)+n}
 // Historical results have reliable totals even when they lack individual unit counts.
 function baseline(history,day,profile){
  const totals={...profile.totals,...Daily.totals(history)}
  const streaks=Daily.streaks(history,day)
  totals.streak=streaks.wins.current
  totals.flawless=streaks.perfect.current
  for(const r of Object.values(history)){
   if(r.practice)continue
   add(totals,'kills',r.kills||0)
   add(totals,'waves',r.stars?.length||0)
   for(const {id,rank} of r.unlocks||[])profile.ranks[id]=Math.max(profile.ranks[id]||0,rank)
   for(const [id,n] of Object.entries(r.achievementCounts||{}))add(totals,id,n)
  }
  for(const id of keys){
   const value=id==='streak'?streaks.wins.best:id==='flawless'?streaks.perfect.best:totals[id]||0
   profile.ranks[id]=rankFor(definitions[id][3],value,profile.ranks[id])
  }
  return totals
 }
 function attach(g,history,profile,notify,discover){
  let base=baseline(history,g.day,profile)
  const started=g.wave>0||g.stage!=='build'
  const restored=!!g.medals
  const run=g.medals??={token:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),
   counts:{},events:[],read:0,started:false,legacy:started}
  const c=run.counts
  // Restoring a checkpoint must not award the same tier a second time.
  function floor(){
   for(const {id,rank} of run.events)profile.ranks[id]=Math.max(profile.ranks[id]||0,rank)
  }
  floor()
  function value(id){
   const tactical=definitions[id][0]===8
   const include=run.started&&!run.done&&(!g.practice||tactical)
   const total=(base[id]||0)+(include?(c[id]||0):0)
   return definitions[id][3].length===1?Math.min(1,total):total
  }
  function check(id,n){
   // New biomes and species can accrue counts before they have a medal.
   if(!run.started||run.done||!Object.hasOwn(definitions,id))return
   n??=value(id)
   const old=profile.ranks[id]||0
   const rank=rankFor(definitions[id][3],n,old)
   if(rank===old)return
   profile.ranks[id]=rank
   for(let i=old+1;i<=rank;i++){
    run.events.push({id,rank:i,wave:Math.min(g.wave+1,g.queues.length)})
   }
   notify?.()
  }
  function count(id,n=1){add(c,id,n);check(id)}
  function observe(event,id,bounty){
   if(event==='seen'||event==='kill')id=id.replace(/^elite_/,'')
   switch(event){
    case 'launch':
     if(run.started)return
     run.started=true
     count(g.biome||'woodland')
     if(definitions[g.encounter]?.[0]===5)count(g.encounter)
     for(const key of Object.keys(c))check(key)
     break
    case 'early':
     // A missed countdown breaks the sequence for the rest of this run.
     if((run.earlyWaves??0)!==g.wave-1)break
     run.earlyWaves=g.wave
     if(g.wave===g.queues.length-1)count('speedRun')
     break
    case 'seen':
     if(!profile.seen[id]){profile.seen[id]=true;discover?.()}
     break
    case 'kill':count(id);count('kills');count('gold',bounty);break
    case 'cast':count(id);break
    case 'impact':if(id>=5)count('crowd');break
    case 'clear':count('waves');count('gold',id);break
    case 'build':count(id);count('towers');break
    case 'upgrade':count(id+'3');break
    case 'skills':count('skills');break
   }
  }
  Object.defineProperty(g,'observe',{value:observe,configurable:true})
  if(!restored){
   for(const t of g.buildings)if(t){
    observe('build',t.id)
    if(t.level>=3)observe('upgrade',t.id)
   }
   if(started){
    c.kills=g.kills
    c.waves=g.stars.length
    for(const m of g.mobs)observe('seen',m.id)
    observe('launch')
   }
  }
  function refresh(){
   base=baseline(history,g.day,profile)
   floor()
  }
  function switchToPractice(){
   g.practice=true
   run.events=run.events.filter(e=>definitions[e.id]?.[0]===8)
   run.read=0
  }
  function finish(){
   if(run.done)return
   if(g.practice&&run.events.some(e=>definitions[e.id]?.[0]!==8))switchToPractice()
   refresh()
   const won=g.stage==='won',full=won&&g.life===GameConfig.forGame(g).rules.lives
   if(won){
    const {towers,spells}=GameConfig.forGame(g)
    const types=towers.filter(id=>c[id]).length
    if(!run.legacy&&types===1)count('single')
    if(types>=3)count('combined')
    if(!run.legacy&&!spells.some(id=>c[id]))count('noMagic')
   }
   if(g.practice){
    const prior=history[g.day],p=profile.totals,heroPractice=g.hero+'Practice'
    const ids=profile.replays[g.day]??=[]
    if(!ids.includes(run.token)){
     ids.push(run.token)
     add(p,'practice')
     p[heroPractice]=1
     const improved=profile.improvements[g.day]??={}
     if(prior&&!prior.win&&won&&!improved.comeback){add(p,'comeback');improved.comeback=true}
     if(prior&&!perfect(prior)&&full&&!improved.perfect){add(p,'improve');improved.perfect=true}
    }
    for(const key of ['practice',heroPractice,'comeback','improve'])check(key,p[key]||0)
   }else{
    count(g.hero)
    if(won)count(g.hero+'W')
    if(full)count(g.hero+'P')
    const past={...history,[g.day]:Daily.result(g)}
    const streaks=Daily.streaks(past,g.day)
    check('streak',streaks.wins.current)
    check('flawless',streaks.perfect.current)
    for(const [id,n] of Object.entries(Daily.totals(past)))check(id,n)
   }
   for(const key of keys)if(definitions[key][0]===8&&c[key])profile.totals[key]=1
   run.done=true
  }
  function collection(){
   return keys.map(id=>{
    const [cat,name,desc,levels,icon]=definitions[id]
    const rank=profile.ranks[id]||0
    const secret=!rank&&([4,5].includes(cat)||(cat===3&&!profile.seen[id]&&!value(id)))
    const hidden=secret||(!rank&&cat===8)
    return {id,cat,icon,rank,levels,value:value(id),goal:levels[rank],hidden,
     name:hidden?(secret?'Undiscovered':'Secret challenge'):name,
     desc:secret?'Keep exploring to reveal this achievement.':desc}
   })
  }
  return {finish,refresh,collection,run,switchToPractice}
 }
 return {definitions,fresh,attach,rankFor}
})()
