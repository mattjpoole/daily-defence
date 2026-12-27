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
 function create({day,generatorVersion,rulesetVersion,practice,checkpoint,previous,options}){
  const game=Simulation.createGame(day,generatorVersion,rulesetVersion,options)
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
  const record={day:g.day,generatorVersion:g.generatorVersion??1,rulesetVersion:g.rulesetVersion??1,win:g.stage==='won',life:g.life,maxLife:GameConfig.forGame(g).rules.lives,stars:[...g.stars],kills:g.kills,practice:g.practice}
  if(g.medals?.done){
   // Kills and waves are already recoverable from the original result fields.
   const {kills,waves,...counts}=g.medals.counts
   record.achievementCounts=counts
   record.unlocks=g.medals.events
  }
  return record
 }
 function record(history,g){
  if(!g.practice&&['won','lost'].includes(g.stage)&&!history[g.day])history[g.day]=result(g)
 }
 const perfect=r=>r.win&&r.life===(r.maxLife??10)
 function streaks(history,day){
  const wins={current:0,best:0,previous:0},flawless={current:0,best:0,previous:0}
  const days=Object.keys(history).map(Number).filter(d=>Number.isSafeInteger(d)&&d<=day&&!history[d]?.practice).sort((a,b)=>a-b)
  let last
  for(const d of days){
   const r=history[d]
   if(last!==d-1)wins.current=flawless.current=0
   if(d===day){
    wins.previous=wins.current
    flawless.previous=flawless.current
   }
   wins.current=r.win?wins.current+1:0
   flawless.current=perfect(r)?flawless.current+1:0
   wins.best=Math.max(wins.best,wins.current)
   flawless.best=Math.max(flawless.best,flawless.current)
   last=d
  }
  // Leave yesterday's streaks intact while today's challenge is still open.
  if(last<day-1)wins.current=flawless.current=0
  return {wins,perfect:flawless}
 }
 const streak=(history,day)=>streaks(history,day).wins.current
 function totals(history){
  // All results predating maxLife used ten lives. Reading stats needs no historical code.
  const all=Object.values(history).filter(r=>!r.practice)
  return {played:all.length,wins:all.filter(r=>r.win).length,perfect:all.filter(perfect).length}
 }
 function shouldReset(g,day){
  return day!==g.day&&((g.stage==='build'&&g.wave===0)||['won','lost'].includes(g.stage))
 }
 return {dayAt,plan,create,start,result,record,streak,streaks,totals,shouldReset}
})()
