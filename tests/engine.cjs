// Load the same classic scripts as index.html without a DOM or canvas.
const { readFileSync } = require('node:fs')
const { runInNewContext } = require('node:vm')
const sources=['js/engine/config.js','js/engine/maps.js','game.js','js/engine/actions.js']
function load(files,expression){
  return runInNewContext(files.map(f=>readFileSync(f,'utf8')).join(';\n')+';\n'+expression)
}

module.exports=load([...sources,'js/daily.js','js/storage.js'],
  '({Simulation,GameMap,GameConfig,Actions,Daily,GameStorage})')
module.exports.loadArt=()=>load([...sources,'art.js'],'GameArt')
