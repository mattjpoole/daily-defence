// Pass the clock and records in explicitly so a run can be replayed for any UTC day.
const Daily=(()=>{
 const dayAt=milliseconds=>Math.floor(milliseconds/86400000)
 function start(day,history,saved,resume){
  const game=Simulation.createGame(day)
  const practice=!!history[day]
  const restore=resume&&saved?.day===day&&(!practice||saved.practice)
  if(restore)Object.assign(game,saved)
  game.practice=practice
  return {game,previous:resume&&practice&&!restore?history[day]:null}
 }
 function result(g){
  return {day:g.day,win:g.stage==='won',life:g.life,stars:[...g.stars],kills:g.kills,practice:g.practice}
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
  const all=Object.values(history)
  return {played:all.length,wins:all.filter(r=>r.win).length,perfect:all.filter(r=>r.life===GameConfig.rules.lives).length}
 }
 function shouldReset(g,day){
  return day!==g.day&&(g.time===0||['won','lost'].includes(g.stage))
 }
 return {dayAt,start,result,record,streak,totals,shouldReset}
})()
