// Keep the original storage keys and plain JSON save format.
const GameStorage=(()=>{
 function read(key,fallback){
  try{return JSON.parse(localStorage[key])??fallback}
  catch{return fallback}
 }
 function load(){
  return {historyLog:read('ddResults',{}),saved:read('ddGame',null)}
 }
 function save(game,history){
  try{
   localStorage.ddGame=JSON.stringify(game)
   localStorage.ddResults=JSON.stringify(history)
   return true
  }catch{return false}
 }
 return {load,save}
})()
