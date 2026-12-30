const battlefieldRelease=20813 // 26 December 2026 UTC
const woodlandRelease=20815 // 28 December 2026, 00:00 UTC · Achievements & Discovery
const spectacleRelease=20816 // 29 December 2026, 00:00 UTC · Sound & Spectacle
// One UTC day activates the application, generator and ruleset together.
const defenceRelease=20818 // 31 December 2026, 00:00 UTC · The Art of Defence
const manifest={
 applications:[
  {version:'0.4.1',from:-Infinity},
  {version:'0.5.0',from:spectacleRelease,releaseDetails:true,combatSounds:true,music:true,enemyArt:true,defenderArt:true,castleArt:true,towerArt:true},
  {version:'0.6.0',from:defenceRelease,releaseDetails:true,combatSounds:true,music:true,enemyArt:true,defenderArt:true,castleArt:true,towerArt:true}
 ],
 generators:[{version:1,from:-Infinity},{version:2,from:battlefieldRelease,dependencies:[
  'js/generators/v2/causeway.js','js/generators/v2/long-road.js','js/generators/v2/choke.js',
  'js/generators/v2/encounters.js','js/generators/v2/marshlands.js'
 ],browserDependencies:['js/terrain/marshlands.js']},
  {version:3,from:woodlandRelease,dependencies:['js/generators/names.js']},
  {version:4,from:defenceRelease,dependencies:['js/generators/names.js']}],
 rulesets:[{version:1,from:-Infinity},{version:2,from:20812},
  {version:3,from:battlefieldRelease,base:2,rules:{resistance:.4,levelReach:0}},
  {version:4,from:defenceRelease,base:3,rules:{garrisonHandover:true},enemies:{
    goblin:['Goblin',58,24,5,1,2],
    bat:['Bat',62,30,6,1,null,0]
   },
   elites:{
    goblin:{name:'Goblin Chieftain',health:2},
    wolf:{name:'Alpha Wolf',health:1.6,speed:1.25},
    guard:{name:'Veteran Guard',health:2.3},
    wisp:{name:'Elder Wisp',health:1.6,resistance:.2},
    bat:{name:'Dire Bat',health:1.8,speed:1.2},
    ogre:{name:'Ogre War Chief',health:2}
   }}]
}

// A hosted tab can check a fresh copy in isolation without running new code
// against the current game or loading any generator or ruleset.
if(typeof DedicatedWorkerGlobalScope!=='undefined'){
 self.onmessage=()=>self.postMessage({manifest})
}

function createReleases({load,read},schedule=manifest){
 class UnsupportedVersionError extends RangeError {}
 function freeze(value){
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
   for(const child of Object.values(value))freeze(child)
   Object.freeze(value)
  }
  return value
 }
 function forDay(entries,day){
  if(!Number.isSafeInteger(day))throw new RangeError('Expected a UTC day number')
  return entries.findLast(entry=>entry.from!==null&&entry.from<=day)
 }
 const applications=schedule.applications??manifest.applications
 if(applications[0]?.from!==-Infinity)throw new Error('Expected an application baseline')
 const versions=new Set()
 for(const [i,{version,from}] of applications.entries()){
  if(!/^\d+\.\d+\.\d+$/.test(version)||versions.has(version))throw new Error('Invalid or duplicate application version')
  versions.add(version)
  const candidate=from===null&&i===applications.length-1
  if(i&&!candidate&&(!Number.isSafeInteger(from)||from<=applications[i-1].from))throw new Error('Application dates must increase')
 }
 function applicationForDay(day,preview=false){
  return preview?applications.at(-1):forDay(applications,day)
 }
 function registry(kind,entries){
  const files=new Map(),loaded=new Map(),pending=new Map(),definitions=new Map()
  if(entries[0]?.version!==1||entries[0].from!==-Infinity)throw new Error('Expected '+kind+' v1 as the baseline')
  for(const [i,{version,from}] of entries.entries()){
   if(!Number.isSafeInteger(version)||version<1)throw new Error('Invalid '+kind+' version')
   if(files.has(version))throw new Error('Duplicate '+kind+' version')
   const candidate=from===null&&i===entries.length-1
   if(i&&!candidate&&(!Number.isSafeInteger(from)||from<=entries[i-1].from))throw new Error(kind+' dates must increase')
   const {base,rules,enemies,elites,dependencies=[],browserDependencies=[]}=entries[i]
   if(base!==undefined&&(kind!=='ruleset'||!files.has(base)))throw new Error('Invalid ruleset base')
   const path=base===undefined?'js/'+kind+'s/v'+version+'.js':files.get(base).path
   files.set(version,{path,dependencies:read?dependencies:[...dependencies,...browserDependencies],base,rules,enemies,elites})
  }
  function versionForDay(day){
   return forDay(entries,day).version
  }
  function file(version){
   if(!files.has(version))throw new UnsupportedVersionError('Unsupported '+kind+' version: '+version)
   return files.get(version).path
  }
  function register(version,value){
   file(version)
   if(loaded.has(version))throw new Error('Duplicate '+kind+' registration')
   if(kind==='ruleset'){
    const config={...value,version}
    definitions.set(version,config)
    value={...config,combat:config.combat(config),actions:config.actions(config)}
   }
   loaded.set(version,freeze(value))
  }
  const dependenciesRead=new Set()
  function get(version){
   const path=file(version)
   // A balance-only revision can reuse an earlier version's factories.
   // Rebuild both closures so actions and combat share the new settings.
   const {base,rules,enemies,elites}=files.get(version)
   if(!loaded.has(version)&&base!==undefined){
    const original=get(base)
    const roster={...original.enemies,...enemies}
    for(const [id,elite] of Object.entries(elites??{})){
     const [,hp,speed,gold,...traits]=roster[id]
     const unit=[elite.name,Math.round(hp*elite.health),speed*(elite.speed??1),Math.round(gold*1.5),...traits]
     if(elite.resistance!=null)unit[7]=elite.resistance
     roster['elite_'+id]=unit
    }
    register(version,{...definitions.get(base),rules:{...original.rules,...rules},enemies:roster})
   }
   // The Node simulator can read synchronously. Browsers await ensure before play.
   if(!loaded.has(version)&&read){
    for(const dependency of files.get(version).dependencies){
     if(dependenciesRead.has(dependency))continue
     read(dependency)
     dependenciesRead.add(dependency)
    }
    read(path)
   }
   if(!loaded.has(version))throw new Error('Missing registration for '+path)
   return loaded.get(version)
  }
  const scripts=new Map()
  function script(path){
   if(!scripts.has(path))scripts.set(path,load(path).catch(error=>{scripts.delete(path);throw error}))
   return scripts.get(path)
  }
  async function ensure(version){
   if(loaded.has(version))return
   const path=file(version)
   if(!pending.has(version)){
    async function prepare(){
     const {base}=files.get(version)
     if(base!==undefined){
      await ensure(base)
      get(version)
      return
     }
     for(const dependency of files.get(version).dependencies)await script(dependency)
     await load(path)
     get(version)
    }
    pending.set(version,prepare().finally(()=>pending.delete(version)))
   }
   await pending.get(version)
  }
  return {versionForDay,file,register,get,ensure,UnsupportedVersionError}
 }
 freeze(schedule)
 const generators=registry('generator',schedule.generators)
 const rulesets=registry('ruleset',schedule.rulesets)
 rulesets.forGame=g=>rulesets.get(g.rulesetVersion??1)
 async function prepare({day,generatorVersion,rulesetVersion,options}){
  await Promise.all([generators.ensure(generatorVersion),rulesets.ensure(rulesetVersion)])
  if(day!==undefined)await generators.get(generatorVersion).prepare?.(day,options)
 }
 return {applicationForDay,generators,rulesets,prepare,UnsupportedVersionError}
}
