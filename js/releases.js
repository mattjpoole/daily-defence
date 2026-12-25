// Append each release at its first UTC day. The two schedules are independent.
const applicationVersion='0.2.0'
const manifest={
 generators:[{version:1,from:-Infinity}],
 rulesets:[{version:1,from:-Infinity},{version:2,from:20812}] // 25 December 2026 UTC
}

// A hosted tab can check a fresh copy in isolation without running new code
// against the current game or loading any generator or ruleset.
if(typeof DedicatedWorkerGlobalScope!=='undefined'){
 self.onmessage=()=>self.postMessage({applicationVersion,manifest})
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
 function registry(kind,entries){
  const files=new Map(),loaded=new Map(),pending=new Map()
  if(entries[0]?.version!==1||entries[0].from!==-Infinity)throw new Error('Expected '+kind+' v1 as the baseline')
  for(const [i,{version,from}] of entries.entries()){
   if(!Number.isSafeInteger(version)||version<1)throw new Error('Invalid '+kind+' version')
   if(files.has(version))throw new Error('Duplicate '+kind+' version')
   const candidate=from===null&&i===entries.length-1
   if(i&&!candidate&&(!Number.isSafeInteger(from)||from<=entries[i-1].from))throw new Error(kind+' dates must increase')
   files.set(version,'js/'+kind+'s/v'+version+'.js')
  }
  function versionForDay(day){
   if(!Number.isSafeInteger(day))throw new RangeError('Expected a UTC day number')
   return entries.findLast(entry=>entry.from!==null&&entry.from<=day).version
  }
  function file(version){
   if(!files.has(version))throw new UnsupportedVersionError('Unsupported '+kind+' version: '+version)
   return files.get(version)
  }
  function register(version,value){
   file(version)
   if(loaded.has(version))throw new Error('Duplicate '+kind+' registration')
   if(kind==='ruleset'){
    const config={...value,version}
    value={...config,combat:config.combat(config),actions:config.actions(config)}
   }
   loaded.set(version,freeze(value))
  }
  function get(version){
   const path=file(version)
   // The Node simulator can read synchronously. Browsers await ensure before play.
   if(!loaded.has(version))read?.(path)
   if(!loaded.has(version))throw new Error('Missing registration for '+path)
   return loaded.get(version)
  }
  async function ensure(version){
   if(loaded.has(version))return
   const path=file(version)
   if(!pending.has(version)){
    pending.set(version,load(path).then(()=>get(version)).finally(()=>pending.delete(version)))
   }
   await pending.get(version)
  }
  return {versionForDay,file,register,get,ensure,UnsupportedVersionError}
 }
 freeze(schedule)
 const generators=registry('generator',schedule.generators)
 const rulesets=registry('ruleset',schedule.rulesets)
 rulesets.forGame=g=>rulesets.get(g.rulesetVersion??1)
 async function prepare({generatorVersion,rulesetVersion}){
  await Promise.all([generators.ensure(generatorVersion),rulesets.ensure(rulesetVersion)])
 }
 return {generators,rulesets,prepare,UnsupportedVersionError}
}
