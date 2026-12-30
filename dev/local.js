// Local entry point. The Cloudflare build starts the daily game directly.
(()=>{
 if(!localCheckout)return startGame()
 const query=new URLSearchParams(location.search)
 // A bare seed opens the current development challenge in unranked mode.
 if(query.has('seed')&&!query.has('playtest')){
  if(!query.has('generator'))query.set('generator','4')
  query.set('playtest',query.get('generator')==='4'?'4':query.get('generator')==='1'?'2':'3')
 }
 const playtest=query.has('playtest')
 const preview=['2','3','4'].includes(query.get('generator'))
 const options=Object.fromEntries(['biome','family','edge','encounter'].map(k=>[k,query.get(k)||'']))
 const picker='<a class="devLink" href="playtest.html'+(playtest?'?'+query.toString():'')+'">Choose seed</a>'
 const quick='<a class="devLink" id="playtestLink" href="index.html?playtest=2">Start ruleset v2 playtest</a>'
 document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="dev/local.css">')
 document.querySelector('#squadStreaks').insertAdjacentHTML('afterend',(playtest?'':quick)+picker)
 document.querySelector('footer').insertAdjacentHTML('afterend',picker+(playtest?'<a class="devLink" href="index.html">Return to daily game</a>':''))
 if(!playtest)return startGame()
 document.body.classList.add('playtest')

 const seed=query.has('seed')?Number(query.get('seed')):null
 const generatorVersion=Number(query.get('generator')??1)
 const rulesetVersion=Number(query.get('playtest'))
 const batPreview=generatorVersion===3&&rulesetVersion===4&&query.has('batPreview')
 const key=seed===null&&generatorVersion===1&&rulesetVersion===2?'ddPlaytestV2':
  'ddPlaytest-'+[generatorVersion,rulesetVersion,seed??'today'].join('-')+
   (preview?'-biomes-'+Object.values(options).join('-'):'')+(generatorVersion===4?'-encounters1':'')
 const briefingLabel=g=>'Ruleset v'+g.rulesetVersion+' playtest · Generator v'+g.generatorVersion+' · Seed '+g.day+
  (preview?' · '+previewV2.biomes[g.biome].name+' · '+g.entrances[0].edge+' entrance':' · Woodland')
 const label=g=>briefingLabel(g)+(g.encounterName?' · '+g.encounterName:'')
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
  const restore=!batPreview&&resume&&saved?.day===day&&saved.generatorVersion===generatorVersion&&saved.rulesetVersion===rulesetVersion
  return {day,generatorVersion,rulesetVersion,options,practice:true,checkpoint:restore?saved:null}
 }
 async function open(){
  try{
   if(seed!==null&&(!query.get('seed')||!Number.isSafeInteger(seed)||Math.abs(seed)>100000000))throw new RangeError('Invalid seed')
   if(preview){
    const {biome,family,edge,encounter}=options
    const woodlandNamed=generatorVersion>=3&&Object.hasOwn(woodlandEncounters,encounter)
    const newWoodland=generatorVersion===4&&Object.hasOwn(woodlandV4,family)
    const selected=biome||(family==='classic'||newWoodland||woodlandNamed?'woodland':'marshlands')
    const shared=generatorVersion===4&&Object.hasOwn(sharedEncounters,encounter)
    const allowed=shared||(selected==='woodland'?encounter==='mixed'||woodlandNamed:
     Object.hasOwn(previewV2.encounters,encounter)&&!(generatorVersion===4&&encounter==='control'))
    if(!(generatorVersion===4||batPreview?[4]:[2,battlefieldRules.version]).includes(rulesetVersion)||(edge&&!previewV2.edges.includes(edge))||
     !Object.hasOwn(previewV2.biomes,selected)||
     (encounter&&!allowed)||
     (family&&!(selected==='woodland'&&newWoodland)&&!Object.hasOwn(previewV2.biomes[selected].families,family)))throw new RangeError('Invalid layout')
    if(selected==='woodland'){
     if(edge&&edge!=='west')throw new RangeError('Classic Woodland starts in the west')
    }
   }
   if(rulesetVersion>=battlefieldRules.version&&!preview)throw new RangeError('Choose generator v2')
   await Releases.prepare({generatorVersion,rulesetVersion})
  }catch{
   const dialog=document.querySelector('dialog')
   dialog.innerHTML='<h2>Playtest unavailable</h2><p>Check the seed and installed versions.</p>'+picker
   dialog.showModal()
   return
  }
  await startGame({storage,planRun,previewApplication:true,challengeLabel:label,briefingLabel,
   ...(seed===null?{}:{currentDay:()=>seed,clockText:()=>'Fixed seed '+seed})})
  if(batPreview&&document.querySelector('#briefing').open){
   const previewButton=document.createElement('button')
   previewButton.dataset.action='enemy bat'
   previewButton.textContent='Preview Bat'
   previewButton.className='secondary'
   document.querySelector('#chooseSquad').after(previewButton)
   previewButton.click()
  }
 }
 open()
})()
