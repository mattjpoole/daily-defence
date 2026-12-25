// Pass the clock and records in explicitly so a run can be replayed for any UTC day.
const Daily=(()=>{
 const dayAt=milliseconds=>Math.floor(milliseconds/86400000)
 function plan(day,history,saved,resume){
  const practice=!!history[day]
  const restore=resume&&saved?.day===day&&(!practice||saved.practice)
  // Unversioned saves and results predate the first generator change.
  const source=restore?saved:history[day]
  const generatorVersion=source?(source.generatorVersion??1):GameMap.versionForDay(day)
  const rulesetVersion=source?(source.rulesetVersion??1):GameConfig.versionForDay(day)
  return {day,generatorVersion,rulesetVersion,practice,checkpoint:restore?saved:null,
   previous:resume&&practice&&!restore?history[day]:null}
 }
 function create({day,generatorVersion,rulesetVersion,practice,checkpoint,previous}){
  const game=Simulation.createGame(day,generatorVersion,rulesetVersion)
  if(checkpoint){
   Object.assign(game,checkpoint,{generatorVersion,rulesetVersion})
   // JSON cannot preserve shared references. Older checkpoints only have route.
   if(!checkpoint.routes&&checkpoint.route)game.routes[0]=checkpoint.route
   game.route=game.routes[0]
  }
  game.practice=practice
  return {game,previous}
 }
 const start=(...args)=>create(plan(...args))
 function result(g){
  return {day:g.day,generatorVersion:g.generatorVersion??1,rulesetVersion:g.rulesetVersion??1,win:g.stage==='won',life:g.life,maxLife:GameConfig.forGame(g).rules.lives,stars:[...g.stars],kills:g.kills,practice:g.practice}
 }
 function record(history,g){
  if(!g.practice&&['won','lost'].includes(g.stage)&&!history[g.day])history[g.day]=result(g)
 }
 function streak(history,day){
  let i=day,n=0
  if(!history[i]?.win)i--
  while(history[i--]?.win)n++
  return n
 }
 function totals(history){
  // All results predating maxLife used ten lives. Reading stats needs no historical code.
  const all=Object.values(history)
  return {played:all.length,wins:all.filter(r=>r.win).length,perfect:all.filter(r=>r.life===(r.maxLife??10)).length}
 }
 function shouldReset(g,day){
  return day!==g.day&&((g.stage==='build'&&g.wave===0)||['won','lost'].includes(g.stage))
 }
 return {dayAt,plan,create,start,result,record,streak,totals,shouldReset}
})()
