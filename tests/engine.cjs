// Run the browser scripts in a VM. Simulators load the requested files synchronously.
const {readFileSync}=require('node:fs')
const {createContext,runInContext}=require('node:vm')
function engine(schedule,fixtures={},preview=false){
 const modules=[]
 const context=createContext({schedule})
 const run=(code,filename)=>runInContext(code,context,{filename})
 const script=file=>run(readFileSync(file,'utf8'),file)
 context.read=file=>{
  modules.push(file)
  if(fixtures[file])fixtures[file](context,run)
  else script(file)
 }
 script('js/releases.js')
 if(preview)script('dev/catalog.js')
 run('const Releases=createReleases({read},schedule)')
 for(const file of ['js/engine/maps.js','game.js','js/daily.js','js/storage.js','js/diagnostics.js'])script(file)
 script('js/achievements.js')
 script('js/stories.js')
 const api=run('({BattlefieldStories,Simulation,GameMap,GameConfig,Actions,Daily,GameStorage,GameplayLog,Achievements,Releases,createReleases,manifest,applicationVersion})')
 api.modules=modules
 api.loadArt=()=>{if(!api.art){script('art.js');api.art=run('GameArt')}return api.art}
 return api
}
module.exports=engine()
module.exports.engine=engine
module.exports.previewEngine=()=>engine(undefined,{},true)
