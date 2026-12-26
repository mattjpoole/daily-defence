// Local entry point. The Cloudflare build starts the daily game directly.
(()=>{
 if(location.protocol!=='file:')return startGame()
 const query=new URLSearchParams(location.search)
 const playtest=query.has('playtest')
 const picker='<a class="devLink" href="playtest.html">Choose seed</a>'
 const quick='<a class="devLink" id="playtestLink" href="index.html?playtest=2">Start ruleset v2 playtest</a>'
 document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="dev/local.css">')
 document.querySelector('#squadStreaks').insertAdjacentHTML('afterend',(playtest?'':quick)+picker)
 document.querySelector('footer').insertAdjacentHTML('afterend',picker+(playtest?'<a class="devLink" href="index.html">Return to daily game</a>':''))
 if(!playtest)return startGame()
 document.body.classList.add('playtest')

 const seed=query.has('seed')?Number(query.get('seed')):null
 const generatorVersion=Number(query.get('generator')??1)
 const rulesetVersion=Number(query.get('playtest'))
 const key=seed===null&&generatorVersion===1&&rulesetVersion===2?'ddPlaytestV2':
  'ddPlaytest-'+[generatorVersion,rulesetVersion,seed??'today'].join('-')
 const label=g=>'Ruleset v'+g.rulesetVersion+' playtest · Generator v'+g.generatorVersion+' · Seed '+g.day
 // Statistics can still read the daily record. Only the separate checkpoint is writable.
 const storage={
  history:GameStorage.history,
  load(){
   let saved=null
   try{saved=JSON.parse(localStorage[key]??'null')}catch{}
   return {historyLog:GameStorage.history(),saved}
  },
  save(game){
   try{localStorage[key]=JSON.stringify(game);return true}catch{return false}
  },
  finish:async()=>true
 }
 function planRun(day,history,saved,resume){
  const restore=resume&&saved?.day===day&&saved.generatorVersion===generatorVersion&&saved.rulesetVersion===rulesetVersion
  return {day,generatorVersion,rulesetVersion,practice:true,checkpoint:restore?saved:null}
 }
 async function open(){
  try{
   if(seed!==null&&(!query.get('seed')||!Number.isSafeInteger(seed)||Math.abs(seed)>100000000))throw new RangeError('Invalid seed')
   await Releases.prepare({generatorVersion,rulesetVersion})
  }catch{
   const dialog=document.querySelector('dialog')
   dialog.innerHTML='<h2>Playtest unavailable</h2><p>Check the seed and installed versions.</p>'+picker
   dialog.showModal()
   return
  }
  return startGame({storage,planRun,challengeLabel:label,squadLabel:label,
   ...(seed===null?{}:{currentDay:()=>seed,clockText:()=>'Fixed seed '+seed})})
 }
 open()
})()
