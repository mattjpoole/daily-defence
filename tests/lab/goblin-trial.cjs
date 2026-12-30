// Load once per worker, before importing player.cjs. Only the combat VM uses this roster.
const {GameConfig,manifest}=require('../engine.cjs')
const {enemies}=GameConfig.get(4)
function setup({hp,speed,neutral,uniform}){
 const schedule=structuredClone(manifest)
 const config=schedule.rulesets.find(r=>r.version===4)
 // Copy the finished v4 roster, including elite stats, before varying a single trait.
 config.enemies=structuredClone(enemies)
 delete config.elites
 for(const [id,info] of Object.entries(config.enemies)){
  if(id.endsWith('goblin')){
   if(hp)info[1]=hp*(id==='goblin'?1:2)
   if(speed)info[2]=speed
   if(neutral)info[5]=null
  }else if(uniform){
   // Preserve individual HP, speed, bounty and flight. Match Goblin damage traits.
   info[4]=1
   info[5]=2
   info[7]=.4
  }
 }
 // Worker-local injection before loading the player. The daily game generator
 // above still uses the original roster, preventing any queue or timing redraw.
 const lab=require('./engine.cjs'),create=lab.experimental
 lab.experimental=()=>create({},schedule)
 try{
  return require('./player.cjs')
 }finally{
  lab.experimental=create
 }
}
module.exports={setup}
