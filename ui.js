const foeStories={
 goblin:'The first thing he stole was the scarf. The second was the knife. The third was the bell from the watchtower.',
 elite_goblin:'Every goblin in the wood owes him a favour. He keeps the list on the back of a stolen royal pardon.',
 wolf:'One wolf shows itself on the ridge. While the sentries watch it, the rest slip through the bracken below.',
 elite_wolf:'The pack falls silent. Two pale blue eyes open among the pines, and every head turns towards the gate.',
 guard:'The old road has been toll-free for a hundred years. Try telling that to the man in the red plume.',
 elite_guard:'Six kings have pressed their seal into his shield. He still marches under the colours of the first.',
 wisp:'A little light bobs just ahead, keeping pace with your lantern. Blow yours out and it comes closer.',
 elite_wisp:'The ferryman knows every star reflected in the water. Tonight three have slipped their places to follow him home.',
 bat:'The bell tower stirs at dusk. For a moment the whole roof seems to lift away on little wings.',
 elite_bat:'Once a month the shepherds find a pair of deep claw marks on the steeple. Each month they’re further apart.',
 ogre:'He came to the river looking for a stepping stone. The miller is still looking for his millstone.',
 elite_ogre:'He wears the iron of seven fallen gates. The smith has left room on his shoulders for an eighth.',
 golem:'Generations of shepherds carved their names into the stone. This morning it stood up.',
 elite_golem:'The oldest maps show a circle of stones around a golden star. The star has moved three miles since dawn.',
 berserker:'He sings an old crofting song as he climbs the pass. At the first sight of blood he picks up the tempo.',
 elite_berserker:'The pony knows every sheep track over the pass. So does the man in the saddle.'
}

async function startGame({
 storage=GameStorage,planRun=Daily.plan,
 previewApplication=location.protocol==='file:',
 challengeLabel=()=>'Daily challenge',
 briefingLabel,portraitControls,
 currentDay=()=>Daily.dayAt(Date.now()),
 clockText=()=>'Next challenge in '+new Date(86400000-Date.now()%86400000).toISOString().slice(11,19)
}={}){
const {icon,gold,createRenderer,landscape}=GameArt
let rules,types,units,enemies,towers,heroes,spells,skillPaths,breakSeconds
const {dist}=GameMap
const {stats,betweenWaves,healthScale}=Simulation
const $=s=>document.querySelector(s)
const pixel=(words,size,color='currentColor')=>{
 const font={A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',I:'1f04040404041f',L:'1010101010101f',N:'11191915131311',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',V:'11111111110a04',W:'1111111515150a',Y:'11110a04040404'}
 let path=''
 Array.from(words.toUpperCase()).forEach((k,i)=>{
  if(k===' ')return
  font[k].match(/../g).forEach((hex,y)=>{
   for(let x=0;x<5;x++)if(parseInt(hex,16)&(16>>x))path+='M'+(6*i+x)+' '+y+'h1v1h-1z'
  })
 })
 return '<svg aria-label="'+words+'" role="img" viewBox="0 0 '+(6*words.length-1)+' 7" width="'+size+'" fill="'+color+'"><path d="'+path+'"/></svg>'
}
$('.brand span').innerHTML=pixel('Daily',99,gold)+' '+pixel('Defence',140,'#fff6dc')
document.querySelectorAll('[data-art]').forEach(el=>el.innerHTML=icon(el.dataset.art))
const dialog=$('dialog'),map=$('#map'),dayNow=()=>Daily.dayAt(Date.now())
const draw=createRenderer(map)
const versionLabel=document.createTextNode('')
$('#version').prepend(versionLabel)
let application
const sound=battleSound()
const music=gameMusic()
const dateText=d=>new Date(d*86400000).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const {historyLog,saved}=storage.load()
const {copyText,openShare,shareScreen}=Sharing
let g,terrain,selection,hover,paused=false,speed=1,aim=null,storageOK=true
const journal=GameplayLog.create()
const currentState=()=>GameplayLog.snapshot(g,selection)
const log=(event,details)=>journal.record(event,currentState(),details)
const track=(name,details,execute)=>journal.action(g,selection,name,details,execute)
const profile=Achievements.fresh()
let tracker,resultView,awardDirty=false
function gameplayReport(){
 const context={version:$('#version').textContent,userAgent:navigator.userAgent,
  viewport:[window.innerWidth,window.innerHeight],devicePixelRatio:window.devicePixelRatio}
 if(application.releaseDetails)context.release={application:application.version,generator:g.generatorVersion,ruleset:g.rulesetVersion}
 return journal.report(context,currentState())
}
function copyLog(control){
 copyText(gameplayReport(),control)
}
function downloadLog(){
 const file=new Blob([gameplayReport()],{type:'application/json'})
 const link=document.createElement('a')
 link.download='daily-defence-log-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'
 link.href=URL.createObjectURL(file)
 try{link.click()}finally{setTimeout(()=>URL.revokeObjectURL(link.href),60000)}
}
const medals=achievementUI({
 tracker:()=>tracker,game:()=>g,save,copyLog,downloadLog,sound,music,
 active:()=>g.stage==='fight'||betweenWaves(g)
})
const settingsButton=()=>'<button class="link settingsLink" data-go="settings" aria-label="Settings" title="Settings">'+medals.gear+'</button>'
function saveProfile(){
 if(!tracker)return true
 const ok=storage.saveAwards(profile)
 awardDirty=false
 return ok
}
const price=n=>'<span class="price">'+icon('coin')+n+'</span>'
const button=(act,label,cls='',disabled=false)=>'<button data-action="'+act+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const typeText=i=>'<span class="'+types[i]+'">'+types[i][0].toUpperCase()+types[i].slice(1)+'</span>'
function save(resultSaved=true){
 const awardsSaved=!awardDirty||saveProfile()
 if(!storage.save(g)||!resultSaved||!awardsSaved){
  if(storageOK)log('save-failed')
  storageOK=false;$('#mode').textContent='Storage unavailable • session only'
 }
}
let loading=false,finishing=false
async function init(resume=false){
 if(loading)return false
 loading=true
 if(squadScreen.open)squadScreen.close()
 if(briefing.open)briefing.close()
 $('main').inert=$('header').inert=true
 if(g&&Daily.shouldReset(g,currentDay())&&await releaseChanged()){
  location.reload()
  return false
 }
 const day=currentDay()
 const plan=planRun(day,historyLog,saved,resume)
 try{
  await Releases.prepare(plan)
 }catch(error){
  const title=error instanceof Releases.UnsupportedVersionError?'Game update needed':'Challenge unavailable'
  dialog.innerHTML='<h2>'+title+'</h2><p>Your saved progress is safe. Reload to try again.</p><button>Reload</button>'
  dialog.querySelector('button').onclick=()=>location.reload()
  dialog.oncancel=e=>e.preventDefault()
  dialog.showModal()
  return false
 }
 $('main').inert=$('header').inert=false
 loading=false
 const {game,previous}=Daily.create(plan)
 g=game
 application=Releases.applicationForDay(day,previewApplication)
 GameArt.useEnemyArt(application.enemyArt)
 GameArt.useDefenderArt(application.defenderArt)
 GameArt.useTowerArt(application.towerArt)
 sound.reset(g,application.combatSounds)
 music.reset(g,application.music)
 versionLabel.data='v'+application.version+' · '
 $('#cup').hidden=$('#session').hidden=storage!==GameStorage
 resultView=null
 tracker=null
 if(storage===GameStorage){
  storage.mergeAwards(profile)
  tracker=Achievements.attach(g,historyLog,profile,()=>{
   awardDirty=true
   medals.update()
  },()=>{awardDirty=true})
  if(previous){
   tracker.run.events=previous.unlocks||[]
   tracker.run.read=tracker.run.events.length
  }
  medals.update()
  if(!saveProfile()){
   storageOK=false
   $('#mode').textContent='Storage unavailable • session only'
  }
 }
 ;({rules,types,units,enemies,towers,heroes,spells,skillPaths}=GameConfig.forGame(g))
 breakSeconds=rules.breakSeconds
 selection=hover=aim=null
 log('game-initialised',{resumeRequested:resume,restored:!!plan.checkpoint,
  showingPreviousResult:!!previous,version:$('#version').textContent})
 terrain=application.castleArt?CastleArt.board(g):landscape(g)
 $('#title').textContent=g.name
 $('#date').textContent=challengeLabel(g)+'  /  '+dateText(day)
 $('#sites').innerHTML=g.pads.map(([x,y],j)=>'<button aria-label="Site '+(j+1)+'" data-site="'+j+'" style="left:'+100*x/g.width+'%;top:'+100*y/g.height+'%"></button>').join('')
 render()
 if(previous)results(previous)
 else if(g.stage==='fight'||betweenWaves(g))pause()
 else if(Simulation.finished(g))results(Daily.result(g))
 else if(!g.squadReady)squad(true)
 return true
}
function streakPanel(records,result=false){
 const card=(label,art,s)=>'<div>'+icon(art)+'<div>'+label+'<strong>'+
  (result?s.previous+' → ':'')+s.current+'</strong><small>Best '+s.best+'</small></div></div>'
 return '<div class="streaks">'+card('Win streak','flame',records.wins)+card('Perfect streak','crest',records.perfect)+'</div>'
}
function updateStreaks(){
 const records=Daily.streaks(historyLog,dayNow())
 $('#winStreak').textContent=records.wins.current
 $('#perfectStreak').textContent=records.perfect.current
 $('#streak').setAttribute('aria-label','Win streak '+records.wins.current+', perfect defence streak '+records.perfect.current)
 $('#squadStreaks').innerHTML=g.practice?'<small>Practice · Streaks unchanged</small>':
  '<span>'+icon('flame')+'Win streak <strong>'+records.wins.current+'</strong></span>'+
  '<span>'+icon('crest')+'Perfect streak <strong>'+records.perfect.current+'</strong></span>'
}
function numbers(){
 $('#life').textContent=g.life
 $('#gold').textContent=g.gold
 // Kills can pay for an upgrade while the tower stays selected.
 const tower=g.buildings[selection]
 if(tower){
  const upgrade=$('#shop [data-action="upgrade"]')
  const cost=Actions.upgradeCost(g,tower)
  const disabled=Simulation.finished(g)||cost===undefined||g.gold<cost
  if(upgrade.disabled!==disabled){
   upgrade.disabled=disabled
   message(cost===undefined?'Max level':g.gold<cost?'Not enough gold':'Select an upgrade or sell')
  }
 }
 $('#wave').textContent=(g.wave+1)+' / '+g.queues.length
 spells.forEach(id=>{
  const el=$('#'+id)
  if(el)el.textContent=g.cool[id]>0?Math.ceil(g.cool[id])+'s':units[id][0]
 })
}
function updateBreak(){
 const active=betweenWaves(g)
 const notice=$('#modalTimer')
 notice.hidden=!active
 if(active){
  const left=g.remaining??breakSeconds
  const seconds=Math.ceil(left)
  const text='Wave '+(g.wave+1)+' in '+seconds+'s'
  if(notice.textContent!==text)notice.textContent=text
  const timer=$('#seconds')
  if(timer.textContent!==seconds+'s')timer.textContent=seconds+'s'
  document.documentElement.style.setProperty('--remaining',left/breakSeconds)
  document.body.classList.toggle('urgent',seconds<=5)
 }else document.body.classList.remove('urgent')
}
function render(){
 updateStreaks()
 if(storageOK)$('#mode').textContent=g.practice?'Practice • unranked':'Daily run • first result counts'
 const fight=g.stage==='fight'
 $('#incoming').innerHTML='<span>'+(fight?'Wave '+(g.wave+1):'Up next')+'</span>'+Object.entries(g.waves[g.wave]).map(([id,n])=>button('enemy '+id,icon(id)+'×'+n,'unit')).join('')
 $('#incoming').querySelectorAll('button').forEach(b=>b.title=enemies[b.dataset.action.split(' ')[1]][0]+' • view weaknesses')
 $('#pause').disabled=!fight&&!betweenWaves(g)
 $('#start').classList.toggle('counting',betweenWaves(g))
 if(betweenWaves(g))$('#start').innerHTML='▶ Send wave '+(g.wave+1)+' early <span id="seconds" role="timer"></span>'
 else $('#start').innerHTML=fight?'Wave '+(g.wave+1)+' in progress':g.stage==='build'?'▶ '+pixel('Start wave',146):'View results'
 updateBreak()
 $('#start').disabled=fight
 $('#skills span').textContent=g.points
 $('#skills').hidden=g.stage==='build'&&!g.wave
 $('#editSquad').hidden=!$('#skills').hidden
 const heroName=units[g.hero][0]
 $('#sites').querySelectorAll('button').forEach((site,j)=>{
  site.setAttribute('aria-label','Site '+(j+1)+(j===g.spot?' · Move '+heroName:''))
 })
 $('#abilities').innerHTML='<div class="heroStatus" title="Tap your hero on the map to move">'+icon(g.hero)+'<small>'+heroName+'<span>Selected</span></small></div>'+
  Actions.equipped(g).map(id=>button('ability '+id,icon(id)+'<small id="'+id+'">'+units[id][0]+'</small>',selection===id?'active':'')).join('')
 shop()
 const locked=Simulation.finished(g)
 for(const control of document.querySelectorAll('#sites button,#shop button,#skills,#abilities button')){
  control.disabled=locked
 }
 numbers()
}
function shop(){
 const j=typeof selection==='number'?selection:null,t=g.buildings[j]
 const close=button('cancel','✕','link')
 const label=title=>'<div class="labels"><b>'+title+'</b>'+(selection!==null?close:'')+'</div>'
 if(t){
  const s=stats(g,t.id,t.level),cost=Actions.upgradeCost(g,t)
  $('#shop').innerHTML=label(s.name+' • Lv '+t.level)+'<div class="details">'+typeText(s.type)+' • '+(s.count>1?s.count+' soldiers × ':'')+s.power+' damage every '+s.delay.toFixed(2)+'s<br>Range '+s.reach+'</div>'+
  button('upgrade',icon(t.id,cost===undefined?t.level:t.level+1)+'<div>Upgrade<small>'+
   (cost===undefined?'Max level':'Level '+(t.level+1))+'</small></div>'+
   (cost===undefined?'<span class="price"></span>':price(cost)),'card')+
  button('sell',icon('coins')+'<div>Sell<small>'+Actions.refund(g,t)+' gold</small></div>','card')
 }else{
  $('#shop').innerHTML=label('Towers')+towers.map(id=>{
   const s=stats(g,id)
   return button('tower '+id,icon(id)+'<div>'+s.name+'<small>'+typeText(s.type)+'</small></div>'+price(s.cost),'card '+(selection===id?'active':''))
  }).join('')
  $('#shop').querySelectorAll('.card').forEach((b,i)=>{
   const s=stats(g,towers[i]);b.title=(s.count>1?''+s.count+' soldiers ('+rules.soldiers.at(-1)+' at Lv '+rules.soldiers.length+') • Each deals ':'')+s.power+' damage every '+s.delay+'s • Range '+s.reach
  })
 }
 const hint=selection===null?'':t?'Select an upgrade or sell':j!==null?'Choose a tower to build':selection===g.hero?'Choose an empty site for your hero':towers.includes(selection)?'Choose a + site to build':'Tap the road to cast '+units[selection][0]
 message(hint)
}
function message(text){$('#hint').hidden=!text;$('#hint').textContent=text}
function select(s){
 const previous=selection
 selection=s
 if(previous!==s)log('selection',{previous})
 render()
}
function applyAction(outcome,next=null){
 if(!outcome.success)return message(outcome.reason)
 select(next)
 save()
}
function build(j,id){
 const outcome=track('build-tower',{site:j,id},()=>Actions.buildTower(g,j,id))
 if(outcome.success)sound.placed(g,j)
 applyAction(outcome)
}
function site(j,source){
 log('site-input',{site:j,...source})
 if(spells.includes(selection))return
 if(selection===g.hero&&!g.buildings[j])return applyAction(track('move-hero',{site:j},()=>Actions.moveHero(g,j)))
 if(j===g.spot)return select(g.hero)
 if(towers.includes(selection)&&!g.buildings[j])return build(j,selection)
 select(selection===j?null:j)
}
function show(title,html,withSettings=false){
 resultView=null
 $('#modal').innerHTML='<div class="row"><h2>'+title+'</h2><div class="tools">'+(withSettings?settingsButton():'')+button('close','✕','link')+'</div></div>'+html
 if(!dialog.open)dialog.showModal()
}
$('#modal').addEventListener('click',e=>{
 const route=e.target.closest('[data-go]')?.dataset.go
 if(route)medals.open(route,resultView)
})
function pause(){
 paused=true
 log('paused')
 show('Paused','<p>Your defence is on hold.</p>'+button('close',betweenWaves(g)?'Resume countdown':'Resume wave','primary')+
  (tracker?'<button class="secondary" data-go="session">Unlocked this run</button><button class="secondary" data-go="home">All achievements</button>':''),true)
}
dialog.onclose=()=>{if(paused)log('resumed');paused=false}
$('#pause').onclick=pause
$('#speed').onclick=()=>{$('#speed').textContent=(speed=3-speed)+'×';log('speed-changed',{speed})}
$('#start').onclick=()=>{
 if(g.stage!=='build')return results(Daily.result(g))
 applyAction(track('start-wave',{trigger:'manual'},()=>Actions.startWave(g)))
}
$('#help').onclick=()=>show('How to play',`
<p>Protect the blue keep through five waves. Each enemy that slips past costs one life. Ogres cost ${rules.ogreDamage===4?"four":rules.ogreDamage}.</p>
<p><b>1. Build</b><br>Choose a tower and tap a + site. Tap a built tower to upgrade or sell. Kills earn gold, and each cleared wave adds ${rules.waveGold} gold.</p>
<p>Take your time before wave one. After that, you have ${breakSeconds} seconds between waves, even at 2× speed. Menus stay on the clock. Pause to take a break or send the wave early when ready.</p>
<p><b>2. Counter enemies</b><br>Tap an enemy in the wave preview to see its weakness (+${Math.round((rules.weakness-1)*100)}% damage) and resistance (−${Math.round((1-rules.resistance)*100)}%). ${enemies.bat?"Bats fly over soldiers and take no melee damage, including Quake. ":""}Towers and heroes attack automatically. Garrison soldiers each hold one enemy for up to ${rules.holdSeconds} seconds. At level ${rules.soldiers.length}, a Garrison deploys ${rules.soldiers.at(-1)} soldiers.</p>
<p><b>3. Use your squad</b><br>Use Edit squad before wave one to change your picks. To move your hero, tap them on the map, then tap a free site. Select a spell during combat and tap the map. Spend skill points between waves or during battle.</p>
<p>Everyone gets the same map at midnight UTC. Only your first result counts. Keep all ${rules.lives} lives for a perfect defence.</p>`+button('close','Got it','primary'))
$('#stats').onclick=()=>{
 const {played,wins,perfect}=Daily.totals(historyLog)
 show('Daily record','<p>'+played+' played · '+wins+' wins · '+perfect+' perfect</p>'+streakPanel(Daily.streaks(historyLog,dayNow()))+
  '<small>Win on consecutive UTC days to build your win streak. Keep every life to extend your perfect streak. Only the first daily result counts.</small>'+
  (historyLog[g.day]?button('today','Daily result','primary'):''))
}
function skills(){
 const team=[g.hero,...Actions.equipped(g)]
 show('Skills · '+g.points+' available','<p>Earn a point after each wave. Each hero and spell has two paths with '+rules.maxRank+' ranks each.</p>'+
 team.map(id=>{
  const s=stats(g,id),r=g.ranks[id]||[0,0]
  const ranks=skillPaths.map((name,k)=>
   '<span>'+icon(name.toLowerCase())+name+' <strong>'+r[k]+'/'+rules.maxRank+'</strong></span>').join('')
  return button('train '+id,icon(id)+'<div>'+s.name+' · '+typeText(s.type)+
   '<small>'+s.power+' damage · '+s.delay.toFixed(2)+'s · '+(r[0]+r[1])+'/'+(skillPaths.length*rules.maxRank)+'</small>'+
   '<div class="skillRanks">'+ranks+'</div></div>','card')
 }).join(''))
}
function train(id){
 const r=g.ranks[id]||[0,0],s=stats(g,id)
 show(s.name,'<p>'+s.power+' '+types[s.type]+' damage · '+s.delay.toFixed(2)+'s cooldown · Range&nbsp;'+s.reach+'</p><b>'+g.points+' points left</b>'+
 skillPaths.map((name,k)=>button('rank '+id+' '+k,
  icon(name.toLowerCase())+'<div>'+name+'<small>'+(k?rules.hasteReduction*100+'% shorter cooldown':'+'+rules.powerBonus*100+'% base damage')+'</small></div><span class="rank">'+r[k]+'/'+rules.maxRank+'</span>',
  'card skill',!g.points||r[k]>=rules.maxRank)).join('')+button('skills','All skills','primary'))
}
const squadScreen=$('#squadScreen'),briefing=$('#briefing')
const biomes={highlands:'Highlands',marshlands:'Marshlands',woodland:'Woodland'}
function showBriefing(){
 const id=g.biome??'woodland',biome=biomes[id]
 briefing.dataset.biome=id
 $('#biomeArt').src=id==='highlands'?highlandsBriefing(g.family):id+'.png'
 const date=new Date(g.day*86400000).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})
 $('#biomeLabel').textContent=briefingLabel?briefingLabel(g):biome+' · '+date
 $('#battlefield').textContent=g.name
 const {story,line}=BattlefieldStories.describe(g)
 $('#biomeDescription').textContent=story
 $('#encounterLine').textContent=line
 $('#encounter').hidden=!g.encounterName
 $('#encounterTitle').textContent=g.encounterName||''
 $('#encounterArt').innerHTML=g.encounterName?icon(g.lead??g.queues[0][0]):''
 briefing.showModal()
}
briefing.oncancel=e=>{if(!g.squadReady)e.preventDefault()}
$('#chooseSquad').onclick=()=>{
 briefing.close()
 squadScreen.showModal()
}
$('#backToBriefing').onclick=()=>{
 squadScreen.close()
 showBriefing()
}
let pickedHero,pickedSpells
function squad(startWithBriefing=false){
 if(g.stage!=='build'||g.wave)return
 pickedHero=g.hero
 pickedSpells=[...(Actions.equipped(g))]
 $('#squadInstructions').textContent=rules.spellSlots===2?'One hero and two spells':'One hero and '+rules.spellSlots+' spell'+(rules.spellSlots===1?'':'s')
 const group=ids=>ids.map(id=>{
  const s=stats(g,id)
  const detail=s.power+' damage<span>'+(heroes.includes(id)?s.reach+' range':s.delay+'s cooldown')+'</span>'
  return '<button data-action="pick '+id+'">'+icon(id)+'<span>'+s.name+'</span>'+typeText(s.type)+'<small>'+detail+'</small></button>'
 }).join('')
 $('#heroChoices').innerHTML=group(heroes)
 $('#spellChoices').innerHTML=group(spells)
 updatePicks()
 if(startWithBriefing)showBriefing()
 else squadScreen.showModal()
}
function updatePicks(){
 for(const b of squadScreen.querySelectorAll('[data-action]')){
  const id=b.dataset.action.split(' ')[1]
  b.setAttribute('aria-pressed',id===pickedHero||pickedSpells.includes(id))
 }
 $('#ready').disabled=pickedSpells.length!==rules.spellSlots
 $('#squadHint').textContent=pickedSpells.length===rules.spellSlots?
  'Tap a selected spell to remove it, or pick another to replace '+units[pickedSpells[0]][0]+'.':
  'Select '+(rules.spellSlots-pickedSpells.length)+' more '+(pickedSpells.length?'spell':'spells')+'.'
}
squadScreen.oncancel=e=>{if(!g.squadReady)e.preventDefault()}
$('#ready').onclick=()=>{
 const outcome=track('select-squad',{hero:pickedHero,spells:[...pickedSpells]},()=>Actions.selectSquad(g,pickedHero,pickedSpells))
 if(!outcome.success)return
 squadScreen.close()
 applyAction(outcome)
}
function results(r){
 const blocks=Array.from({length:g.queues.length},(_,j)=>j<r.stars.length?r.stars[j]?'🟩':'🟨':j===r.stars.length?'🟥':'⬛').join('')
 const score='Daily Defence · '+dateText(r.day)+(r.practice?' (Practice)':'')+'\n'+blocks+'\n'+r.life+'/'+rules.lives+' lives · '+r.kills+' kills'
 show(r.life===rules.lives?'Perfect defence!':r.win?'Keep defended!':'Keep overrun', '<p>'+(r.practice?'Practice':'Daily result')+' · '+dateText(r.day)+'</p><h3>'+blocks+'</h3><p>'+r.stars.length+'/'+g.queues.length+' waves cleared · '+r.life+(r.life===1?' life':' lives')+' · '+r.kills+(r.kills===1?' kill':' kills')+'</p>'+
  (r.practice?'<small>Practice leaves both streaks unchanged.</small>':streakPanel(Daily.streaks(historyLog,r.day),true))+
  medals.summary(r)+button('share','Share your result','primary')+
  button('practice','Play again in practice','secondary'),true)
 resultView=r
 if(g.practice===r.practice||!g.squadReady)medals.read()
 const shareButton=$('[data-action="share"]')
 const shareIcon=$('#shareGame svg').cloneNode(true)
 shareIcon.setAttribute('fill','currentColor')
 shareButton.prepend(shareIcon)
 shareButton.onclick=()=>openShare(score,r.life===rules.lives)
}
function menu(action,id,k,source){
 log('menu-input',{action,id,k,...source})
 const t=g.buildings[selection]
 switch(action){
 case 'cancel':select(null);break
 case 'close':dialog.close();break
 case 'enemy':{
  const [name,hp,v,reward,weak,resist,immune,factor]=enemies[id]
  const defence=[immune!=null?'Immune to '+typeText(immune):'',resist!=null?'Resists '+typeText(resist)+(factor!=null?' (−'+Math.round((1-factor)*100)+'%)':''):''].filter(Boolean).join('<br>')
  const base=id.startsWith('elite_')&&enemies[id.slice(6)]
  const rider=enemies[rules.riders?.[id]]
  const bonus=rider?'Excess damage carries over to the rider.':base?'Elite · +'+Math.round(100*(hp/base[1]-1))+'% health'+(v>base[2]?' · +'+Math.round(100*(v/base[2]-1))+'% speed':''):''
  const rage=rules.berserkSpeed?.[rules.riders?.[id]??id]?'Runs faster at half health on foot.':''
  const health=Math.round(hp*healthScale(g))+(rider?' mount + '+Math.round(rider[1]*healthScale(g))+' rider':'')
  const traits='Weak against '+typeText(weak)+'<br>'+defence
  const notes=[immune===0?'Flies over Garrison soldiers.':'',bonus,rage].filter(Boolean).join('<br>')
  const speed=v>21?'Fast':v<16?'Slow':'Normal'
  if(g.rulesetVersion>=5&&foeStories[id]){
   show(name,'<div class="enemyDetail bestiary"><img class="portrait" alt="" src="portraits/'+id+'.png">'+
    '<p>'+traits+'</p>'+(notes?'<small>'+notes+'</small>':'')+'</div>'+
    '<p class="foeStory">'+foeStories[id]+'</p>'+
    '<div class="enemyStats foeStats"><span>'+icon('heart')+health+' health</span><span>'+icon('speed')+speed+'</span>'+
    '<span>'+icon('coin')+reward+' gold</span></div>')
   const image=$('#modal .portrait')
   const fallback=()=>{if(image.isConnected)image.outerHTML=icon(id)}
   image.onerror=fallback
   if(image.complete&&!image.naturalWidth)fallback()
   portraitControls?.($('#modal'),id,enemies,key=>menu('enemy',key))
  }else show(name,'<div class="enemyDetail">'+icon(id)+'<p>'+traits+(notes?'<br>'+notes:'')+'</p></div><p class="enemyStats">'+health+' health · '+speed+' · '+reward+' gold</p>')
  break}
 case 'tower':
  if(typeof selection==='number'&&!t)build(selection,id)
  else select(selection===id?null:id)
  break
 case 'sell':applyAction(track('sell-tower',{site:selection},()=>Actions.sellTower(g,selection)));break
 case 'upgrade':applyAction(track('upgrade-tower',{site:selection},()=>Actions.upgradeTower(g,selection)),selection);break
 case 'ability':{
  const ready=Actions.canCast(g,id)
  if(!ready.success)return message(ready.reason)
  select(selection===id?null:id);break
 }
 case 'skills':skills();break
 case 'train':train(id);break
 case 'rank':
  if(track('upgrade-skill',{id,path:+k},()=>Actions.upgradeSkill(g,id,+k)).success){save();render();train(id)}
  break
 case 'squad':squad();break
 case 'pick':
  if(heroes.includes(id))pickedHero=id
  else if(pickedSpells.includes(id))pickedSpells=pickedSpells.filter(s=>s!==id)
  else pickedSpells=[...pickedSpells,id].slice(-rules.spellSlots)
  updatePicks();break
 case 'practice':dialog.close();init().then(ready=>{if(ready)save()});break
 case 'today':results(historyLog[g.day]);break
 }
}
$('#skills').onclick=skills
bindInput(map,$('#field'),{
 site,menu,world:()=>g,
 fieldInput(p,source){log('field-input',{position:p.map(n=>Math.round(n*100)/100),...source})},
 escape(){if(g&&!loading&&!dialog.open&&!shareScreen.open&&!medals.active())select(null)},
 point(p){aim=p;hover=p?g.pads.findIndex(site=>dist(p,site)<16):null},
 cast(p){
  if(!spells.includes(selection))return false
  const target=terrain.siege?.castPoint(p)??p
  const first=g.fx?.length??0
  applyAction(track('cast-spell',{id:selection,position:target.map(n=>Math.round(n*100)/100)},()=>Actions.castSpell(g,selection,target)))
  terrain.siege?.rememberCast(p,first)
  return true
 }
})
function clock(){
 if(!finishing&&!dialog.open&&!shareScreen.open&&!medals.active()&&Daily.shouldReset(g,currentDay()))init()
 $('#clock').textContent=clockText()
}
function syncResults(){
 Object.assign(historyLog,storage.history())
 if(historyLog[g.day]&&!g.practice&&!Simulation.finished(g)){
  g.practice=true
  if(tracker){tracker.switchToPractice();medals.update()}
  render()
  message('Daily result recorded in another tab. This run is now practice.')
 }else updateStreaks()
 if(tracker){storage.mergeAwards(profile);tracker.refresh()}
}
if(!await init(true))return
window.addEventListener('click',music.unlock,true)
window.addEventListener('click',()=>{
 if(g.stage==='fight'||betweenWaves(g))sound.unlock()
})
window.addEventListener('storage',e=>{if(e.key==='ddResults'||e.key==='ddAchievements')syncResults()})
window.addEventListener('pageshow',syncResults)
window.addEventListener('error',e=>log('browser-error',{message:String(e.message||'Unknown error').slice(0,1000),line:e.lineno,column:e.colno}))
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)sound.pause(true)
 music.visibility()
 log('visibility',{hidden:document.hidden})
})
window.addEventListener('pagehide',()=>log('page-hidden'))
map.addEventListener('contextlost',()=>log('canvas-context-lost'))
map.addEventListener('contextrestored',()=>log('canvas-context-restored'))
const isPaused=()=>loading||paused||shareScreen.open||medals.active()
runGame({
 game:()=>g,speed:()=>speed,paused:isPaused,
 menuOpen:()=>dialog.open,closeMenu:()=>dialog.close(),
 draw(){
  music.update(g,isPaused()||dialog.open)
  sound.update(g,speed,document.hidden||isPaused()||dialog.open)
  draw(g,terrain,selection,Simulation.finished(g)?null:hover,aim,isPaused()||document.hidden)
 },
 clock,pause,save,render,updateBreak,numbers,
 waveStarted(){log('wave-started',{trigger:'countdown'})},
 async waveEnded(){
  log('wave-ended',{completedWave:g.stage==='build'?g.wave:g.wave+1})
  select(null)
  if(g.stage==='build'){
   save()
   message('Wave cleared! +'+rules.waveGold+' gold • +1 skill point')
  }
  else{
   const finished=g
   finishing=true
   let savedProfile=true
   const recorded=await storage.finish(finished,historyLog,tracker?()=>{
    storage.mergeAwards(profile)
    tracker.finish()
    savedProfile=saveProfile()
   }:undefined)
   tracker?.refresh()
   medals.update()
   finishing=false
   if(g!==finished)return
   save(recorded&&savedProfile)
   render()
   results(Daily.result(g))
  }
 }
})
}
