// Keep the original storage keys and plain JSON save format.
const GameStorage=(()=>{
 function read(key,fallback){
  try{return JSON.parse(localStorage[key])??fallback}
  catch{return fallback}
 }
 function history(){
  return read('ddResults',{})
 }
 function load(){
  return {historyLog:history(),saved:read('ddGame',null)}
 }
 // Checkpoints must never write a tab's old snapshot of the daily record.
 function save(game){
  try{
   localStorage.ddGame=JSON.stringify(game)
   return true
  }catch{return false}
 }
 function mergeAwards(profile){
  const data=read('ddAchievements',null)
  if(data?.version!==1)return
  Object.assign(profile.seen,data.seen)
  for(const key of ['ranks','totals']){
   for(const [id,n] of Object.entries(data[key]||{}))profile[key][id]=Math.max(profile[key][id]||0,n)
  }
  for(const [day,ids] of Object.entries(data.replays||{})){
   profile.replays[day]=[...new Set([...(profile.replays[day]||[]),...ids])]
  }
  for(const [day,flags] of Object.entries(data.improvements||{})){
   Object.assign(profile.improvements[day]??={},flags)
  }
 }
 function saveAwards(profile){
  try{
   mergeAwards(profile)
   localStorage.ddAchievements=JSON.stringify(profile)
   return true
  }catch{return false}
 }
 async function finish(game,historyLog,award){
  if(game.practice&&!award)return true
  function commit(){
   // Read inside the lock, even if the storage event hasn't arrived yet.
   const stored=JSON.parse(localStorage.ddResults??'{}')
   Object.assign(historyLog,stored)
   if(historyLog[game.day])game.practice=true
   award?.()
   if(game.practice)return true
   Daily.record(historyLog,game)
   localStorage.ddResults=JSON.stringify(historyLog)
   return true
  }
  try{
   const locks=globalThis.navigator?.locks
   return locks?await locks.request('ddResults',commit):commit()
  }catch{
   award?.()
   Daily.record(historyLog,game)
   return false
  }
 }
 return {load,history,save,finish,mergeAwards,saveAwards}
})()
