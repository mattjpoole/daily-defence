// Load the same classic scripts as index.html without a DOM or canvas.
const { readFileSync } = require('node:fs')
const { createContext,runInContext } = require('node:vm')
const { resolve } = require('node:path')
const sources=['js/engine/config.js','js/engine/maps.js','game.js','js/engine/actions.js']
function load(files,expression){
  const context=createContext({})
  for(const file of files){
    runInContext(readFileSync(file,'utf8'),context,{filename:resolve(file)})
  }
  return runInContext(expression,context)
}

module.exports=load([...sources,'js/daily.js','js/storage.js','js/diagnostics.js'],
  '({Simulation,GameMap,GameConfig,Actions,Daily,GameStorage,GameplayLog})')
module.exports.loadArt=()=>load([...sources,'art.js'],'GameArt')
