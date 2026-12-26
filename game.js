// Each ruleset owns its balance, combat and player commands.
const GameConfig=Releases.rulesets
function dispatch(group,names){
 const api={}
 for(const name of names)api[name]=(g,...args)=>GameConfig.forGame(g)[group][name](g,...args)
 return api
}
const Simulation={
 createGame(day,generatorVersion,rulesetVersion=GameConfig.versionForDay(day),options){
  const map=GameMap.daily(day,generatorVersion,options)
  const {initial}=GameConfig.get(rulesetVersion).combat
  return {...map,day,rulesetVersion,...initial(map)}
 },
 syncInput:g=>GameConfig.forGame(g).combat.syncInput,
 ...dispatch('combat',['stats','finished','betweenWaves','tickBreak','launch','cast','healthScale','step','frame','hit','advanceEffects','shoot'])
}
const Actions=dispatch('actions',['equipped','upgradeCost','refund','selectSquad','moveHero','buildTower','upgradeTower','sellTower','upgradeSkill','startWave','canCast','castSpell'])
