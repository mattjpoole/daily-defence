// Keep the original storage keys and plain JSON save format.
const GameStorage=(()=>{
 const playtest=globalThis.location?.protocol==='file:'&&new URLSearchParams(location.search).get('playtest')==='2'
 const checkpointKey=playtest?'ddPlaytestV2':'ddGame'
 function read(key,fallback){
  try{return JSON.parse(localStorage[key])??fallback}
  catch{return fallback}
 }
 function history(){
  return read('ddResults',{})
 }
 function load(){
  return {historyLog:history(),saved:read(checkpointKey,null)}
 }
 // Checkpoints must never write a tab's old snapshot of the daily record.
 function save(game){
  try{
   localStorage[checkpointKey]=JSON.stringify(game)
   return true
  }catch{return false}
 }
 async function finish(game,historyLog){
  if(playtest||game.practice)return true
  function commit(){
   // Read inside the lock, even if the storage event hasn't arrived yet.
   const stored=JSON.parse(localStorage.ddResults??'{}')
   Object.assign(historyLog,stored)
   if(historyLog[game.day]){
    game.practice=true
    return true
   }
   Daily.record(historyLog,game)
   localStorage.ddResults=JSON.stringify(historyLog)
   return true
  }
  try{
   const locks=globalThis.navigator?.locks
   return locks?await locks.request('ddResults',commit):commit()
  }catch{
   Daily.record(historyLog,game)
   return false
  }
 }
 return {load,history,save,finish,playtest}
})()
