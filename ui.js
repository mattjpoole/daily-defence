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
const dialog=$('dialog'),map=$('#map'),dayNow=()=>Math.floor(Date.now()/86400000)
const dateText=d=>new Date(d*86400000).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
let historyLog={},saved
try{historyLog=JSON.parse(localStorage.ddResults||'{}');saved=JSON.parse(localStorage.ddGame||'null')}catch{}
let g,terrain,selection,hover,paused=false,speed=1,practice=false,aim=null,storageOK=true
const price=n=>'<span class="price">'+icon('coin')+n+'</span>'
const button=(act,label,cls='',disabled=false)=>'<button data-action="'+act+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const typeText=i=>'<span class="'+types[i]+'">'+types[i][0].toUpperCase()+types[i].slice(1)+'</span>'
function save(){
 try{localStorage.ddGame=JSON.stringify(g);localStorage.ddResults=JSON.stringify(historyLog)}
 catch{storageOK=false;$('#mode').textContent='Storage unavailable • session only'}
}
function init(resume=false){
 const day=dayNow()
 g=createGame(day)
 terrain=landscape(g.route,g.pads,g.random)
 practice=!!historyLog[day]
 if(resume&&saved?.day===day&&(!practice||saved.practice))Object.assign(g,saved)
 g.practice=practice
 selection=hover=aim=null
 $('#title').textContent=g.name
 $('#date').textContent='Daily challenge  /  '+dateText(day)
 $('#sites').innerHTML=g.pads.map(([x,y],j)=>'<button aria-label="Site '+(j+1)+'" data-site="'+j+'" style="left:'+x/4+'%;top:'+y/2.6+'%"></button>').join('')
 render()
 if(resume&&practice&&!(saved?.day===day&&saved.practice))results(historyLog[day])
 else if(g.stage==='fight'||betweenWaves(g))pause()
 else if(['won','lost'].includes(g.stage))results(result())
 else if(!g.squadReady)squad()
}
function streak(){
 let i=dayNow(),n=0
 if(!historyLog[i]?.win)i--
 while(historyLog[i--]?.win)n++
 return n
}
function numbers(){
 $('#life').textContent=g.life
 $('#gold').textContent=g.gold
 $('#wave').textContent=(g.wave+1)+' / 5'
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
 $('#streak').innerHTML=icon('flame')+streak()
 $('#streak').title='Daily win streak'
 if(storageOK)$('#mode').textContent=practice?'Practice • unranked':'Daily run • first result counts'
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
 $('#abilities').innerHTML=[g.hero,...g.spells||spells.slice(0,2)].map(id=>button('ability '+id,icon(id)+'<small id="'+id+'">'+units[id][0]+'</small>',selection===id?'active':'')).join('')
 numbers()
 shop()
}
function shop(){
 const j=typeof selection==='number'?selection:null,t=g.buildings[j]
 const close=button('cancel','✕','link')
 const label=title=>'<div class="labels"><b>'+title+'</b>'+(selection!==null?close:'')+'</div>'
 if(t){
  const s=stats(g,t.id,t.level),cost=t.level*50
  $('#shop').innerHTML=label(s.name+' • Lv '+t.level)+'<div class="details">'+typeText(s.type)+' • '+(s.count>1?s.count+' soldiers × ':'')+s.power+' damage every '+s.delay.toFixed(2)+'s<br>Range '+s.reach+'</div>'+
  (t.level<3?button('upgrade',icon(t.id,t.level+1)+'<div>Upgrade<small>Level '+(t.level+1)+'</small></div>'+price(cost),'card'):'<b>Max level</b>')+
  button('sell','Sell for '+refund(t)+' gold','card')
 }else{
  $('#shop').innerHTML=label('Towers')+towers.map(id=>{
   const s=stats(g,id)
   return button('tower '+id,icon(id)+'<div>'+s.name+'<small>'+typeText(s.type)+'</small></div>'+price(s.cost),'card '+(selection===id?'active':''))
  }).join('')
  $('#shop').querySelectorAll('.card').forEach((b,i)=>{
   const s=stats(g,towers[i]);b.title=(s.count>1?'2 soldiers (3 at Lv 3) • Each deals ':'')+s.power+' damage every '+s.delay+'s • Range '+s.reach
  })
 }
 const hint=selection===null?'':t?'Select an upgrade or sell':j!==null?'Choose a tower to build':selection===g.hero?'Choose an empty site for your hero':towers.includes(selection)?'Choose a + site to build':'Tap the road to cast '+units[selection][0]
 message(hint)
}
function message(text){$('#hint').hidden=!text;$('#hint').textContent=text}
function refund(t){return Math.floor(.75*(units[t.id][2]+[0,0,50,150][t.level]))}
function select(s){selection=s;render()}
function build(j,id){
 const cost=units[id][2]
 if(g.gold<cost)return message('Need '+(cost-g.gold)+' more gold')
 g.gold-=cost;g.buildings[j]={id,level:1};select(null);save()
}
function site(j){
 if(spells.includes(selection))return
 if(selection===g.hero&&!g.buildings[j]){g.spot=j;select(null);save();return}
 if(j===g.spot)return select(g.hero)
 if(towers.includes(selection)&&!g.buildings[j])return build(j,selection)
 select(selection===j?null:j)
}
function show(title,html){
 $('#modal').innerHTML='<div class="row"><h2>'+title+'</h2>'+button('close','✕','link')+'</div>'+html
 if(!dialog.open)dialog.showModal()
}
function pause(){
 paused=true
 show('Paused','<p>Your defence is on hold.</p>'+button('close',betweenWaves(g)?'Resume countdown':'Resume wave','primary'))
}
dialog.onclose=()=>paused=false
$('#pause').onclick=pause
$('#speed').onclick=()=>{$('#speed').textContent=(speed=3-speed)+'×'}
$('#start').onclick=()=>{
 if(g.stage!=='build')return results(result())
 if(!g.wave&&!g.buildings.some(Boolean))return message('Build a tower on a + site first')
 selection=null;launch(g);save();render()
}
$('#help').onclick=()=>show('How to play',`
<p>Protect the blue keep through five waves. Each enemy that slips past costs one life. Ogres cost four.</p>
<p><b>1. Build</b><br>Choose a tower and tap a + site. Tap a built tower to upgrade or sell. Kills earn gold, and each cleared wave adds 25 gold.</p>
<p>Take your time before wave one. After that, you have ${breakSeconds} seconds between waves, even at 2× speed. Menus stay on the clock. Pause to take a break or send the wave early when ready.</p>
<p><b>2. Counter enemies</b><br>Tap an enemy in the wave preview to see its weakness (+60% damage) and resistance (−40%). Towers and heroes attack automatically. Garrison soldiers each hold one enemy for up to 3 seconds. Level 3 adds a third soldier.</p>
<p><b>3. Use your squad</b><br>Use Edit squad before wave one to change your picks. Tap your hero to move them to a free site. Select a spell during combat and tap the map. Spend skill points between waves or during battle.</p>
<p>Everyone gets the same map at midnight UTC. Only your first result counts. Keep all 10 lives for a perfect defence.</p>`+button('close','Got it','primary'))
$('#stats').onclick=()=>{
 const all=Object.values(historyLog)
 show('Daily record','<p>'+all.length+' played · '+all.filter(r=>r.win).length+' wins · '+all.filter(r=>r.life===10).length+' perfect</p><p>'+streak()+' day win streak</p><small>Saved in this browser. Practice runs are excluded.</small>'+(historyLog[g.day]?button('today','Daily result','primary'):''))
}
const skillPaths=['Power','Haste']
function skills(){
 const team=[g.hero,...g.spells||spells.slice(0,2)]
 show('Skills · '+g.points+' available','<p>Earn a point after each wave. Each hero and spell has two paths with two ranks each.</p>'+
 team.map(id=>{
  const s=stats(g,id),r=g.ranks[id]||[0,0]
  const ranks=skillPaths.map((name,k)=>
   '<span>'+icon(name.toLowerCase())+name+' <strong>'+r[k]+'/2</strong></span>').join('')
  return button('train '+id,icon(id)+'<div>'+s.name+' · '+typeText(s.type)+
   '<small>'+s.power+' damage · '+s.delay.toFixed(2)+'s · '+(r[0]+r[1])+'/4</small>'+
   '<div class="skillRanks">'+ranks+'</div></div>','card')
 }).join(''))
}
function train(id){
 const r=g.ranks[id]||[0,0],s=stats(g,id)
 show(s.name,'<p>'+s.power+' '+types[s.type]+' damage · '+s.delay.toFixed(2)+'s cooldown · Range&nbsp;'+s.reach+'</p><b>'+g.points+' points left</b>'+
 skillPaths.map((name,k)=>button('rank '+id+' '+k,
  icon(name.toLowerCase())+'<div>'+name+'<small>'+(k?'26% shorter cooldown':'+45% base damage')+'</small></div><span class="rank">'+r[k]+'/2</span>',
  'card skill',!g.points||r[k]>=2)).join('')+button('skills','All skills','primary'))
}
const squadScreen=$('#squadScreen')
let pickedHero,pickedSpells
function squad(){
 if(g.stage!=='build'||g.wave)return
 pickedHero=g.hero
 pickedSpells=[...(g.spells||spells.slice(0,2))]
 $('#squadMap').textContent=(practice?'Practice':'Daily challenge')+'  /  '+g.name
 const group=ids=>ids.map(id=>{
  const s=stats(g,id)
  const detail=s.power+' damage<span>'+(heroes.includes(id)?s.reach+' range':s.delay+'s cooldown')+'</span>'
  return '<button data-action="pick '+id+'">'+icon(id)+'<span>'+s.name+'</span>'+typeText(s.type)+'<small>'+detail+'</small></button>'
 }).join('')
 $('#heroChoices').innerHTML=group(heroes)
 $('#spellChoices').innerHTML=group(spells)
 updatePicks()
 squadScreen.showModal()
}
function updatePicks(){
 for(const b of squadScreen.querySelectorAll('[data-action]')){
  const id=b.dataset.action.split(' ')[1]
  b.setAttribute('aria-pressed',id===pickedHero||pickedSpells.includes(id))
 }
 $('#ready').disabled=pickedSpells.length!==2
 $('#squadHint').textContent=pickedSpells.length===2?
  'Tap a selected spell to remove it, or pick another to replace '+units[pickedSpells[0]][0]+'.':
  'Select '+(2-pickedSpells.length)+' more '+(pickedSpells.length?'spell':'spells')+'.'
}
squadScreen.oncancel=e=>{if(!g.squadReady)e.preventDefault()}
$('#ready').onclick=()=>{
 g.hero=pickedHero
 g.spells=pickedSpells
 g.squadReady=true
 squadScreen.close()
 select(null)
 save()
}
const gameURL='https://daily-defence.com',shareScreen=$('#shareScreen')
async function copyText(text,control){
 try{
  await navigator.clipboard.writeText(text)
  if(shareScreen.open)$('#shareStatus').textContent='Copied!'
  else control.textContent='Copied!'
 }catch{
  const field=document.createElement('textarea')
  field.readOnly=true
  field.value=text
  field.setAttribute('aria-label','Select and copy')
  if(shareScreen.open)$('#shareStatus').replaceChildren(field)
  else control.replaceWith(field)
  field.select()
 }
}
function openShare(score,perfect){
 const title=score?'Share your result':'Share Daily Defence'
 const text=score?score+'\n\nCan you '+(perfect?'match':'beat')+' my defence?':
  '🏰 Can you defend the keep?\n\nOne map. Five waves. A new tower defence challenge every day.'
 const message=text+'\n\n'+gameURL
 const url=encodeURIComponent(gameURL),body=encodeURIComponent(message)
 $('#shareTitle').textContent=title
 $('#sharePreview').textContent=message
 $('#whatsapp').href='https://wa.me/?text='+body
 $('#facebook').href='https://www.facebook.com/sharer/sharer.php?u='+url
 $('#twitter').href='https://twitter.com/intent/tweet?text='+body
 $('#bluesky').href='https://bsky.app/intent/compose?text='+body
 $('#telegram').href='https://t.me/share/url?url='+url+'&text='+encodeURIComponent(text)
 $('#email').href='mailto:?subject='+encodeURIComponent('Daily Defence · Can you defend the keep?')+'&body='+body
 $('#copyLink').onclick=e=>copyText(gameURL,e.currentTarget)
 const data={title:'Daily Defence',text,url:gameURL}
 const native=navigator.share&&(!navigator.canShare||navigator.canShare(data))
 $('#shareMore span').textContent=native?'More…':'Copy text'
 $('#shareMore').onclick=async e=>{
  if(!native)return copyText(message,e.currentTarget)
  try{await navigator.share(data)}catch(err){
   if(err.name!=='AbortError')$('#shareStatus').textContent='Sharing unavailable. Try Copy link.'
  }
 }
 $('#shareStatus').textContent='Facebook shares the link only.'
 shareScreen.showModal()
}
$('#shareGame').onclick=()=>openShare()
function result(){return {day:g.day,win:g.stage==='won',life:g.life,stars:g.stars,kills:g.kills,practice}}
function results(r){
 const blocks=Array.from({length:5},(_,j)=>j<r.stars.length?r.stars[j]?'🟩':'🟨':j===r.stars.length?'🟥':'⬛').join('')
 const score='Daily Defence · '+dateText(r.day)+(r.practice?' (Practice)':'')+'\n'+blocks+'\n'+r.life+'/10 lives · '+r.kills+' kills'
 show(r.life===10?'Perfect defence!':r.win?'Keep defended!':'Keep overrun', '<p>'+(r.practice?'Practice':'Daily result')+' · '+dateText(r.day)+'</p><h3>'+blocks+'</h3><p>'+r.stars.length+'/5 waves cleared · '+r.life+' lives · '+r.kills+' kills</p>'+
  button('share','Share your result','primary')+button('copy','Copy result','secondary')+button('practice','Play again in practice','secondary'))
 $('[data-action="share"]').onclick=()=>openShare(score,r.life===10)
 $('[data-action="copy"]').onclick=e=>copyText(score+'\n\n'+gameURL,e.currentTarget)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.site)return site(+b.dataset.site)
 if(!b.dataset.action)return
 const [action,id,k]=b.dataset.action.split(' ')
 const t=g.buildings[selection]
 switch(action){
 case 'cancel':select(null);break
 case 'close':dialog.close();break
 case 'enemy':{
  const [name,hp,v,reward,weak,resist]=enemies[id]
  show(name,'<p>Weak against '+typeText(weak)+'<br>Resists '+typeText(resist)+'</p><p>'+Math.round(hp*healthScale(g.wave))+' health · '+(v>21?'Fast':v<16?'Slow':'Normal')+' · '+reward+' gold</p>')
  break}
 case 'tower':
  if(typeof selection==='number'&&!t)build(selection,id)
  else select(selection===id?null:id)
  break
 case 'sell':g.gold+=refund(t);delete g.buildings[selection];select(null);save();break
 case 'upgrade':
  if(g.gold<t.level*50)return message('Not enough gold')
  g.gold-=50*t.level;t.level++;render();save();break
 case 'ability':
  if(id!==g.hero&&(g.stage!=='fight'||g.cool[id]>0))return message(g.stage==='fight'?'Spell recharging':'Spells are available during waves')
  select(selection===id?null:id);break
 case 'skills':skills();break
 case 'train':train(id);break
 case 'rank':g.ranks[id]??=[0,0];g.ranks[id][k]++;g.points--;save();render();train(id);break
 case 'squad':squad();break
 case 'pick':
  if(heroes.includes(id))pickedHero=id
  else if(pickedSpells.includes(id))pickedSpells=pickedSpells.filter(s=>s!==id)
  else pickedSpells=[...pickedSpells.slice(-1),id]
  updatePicks();break
 case 'practice':dialog.close();init();save();break
 case 'today':results(historyLog[g.day]);break
 }
})
$('#skills').onclick=skills
window.addEventListener('pagehide',()=>{if(g.stage==='fight'||betweenWaves(g))save()})
document.onkeydown=e=>{if(e.key==='Escape'&&!dialog.open&&!shareScreen.open)select(null)}
function coords(e){
 const r=map.getBoundingClientRect()
 return [(e.clientX-r.left)*400/r.width,(e.clientY-r.top)*260/r.height]
}
$('#field').onpointermove=e=>{aim=coords(e);hover=g.pads.findIndex(p=>dist(aim,p)<16)}
$('#field').onpointerleave=()=>aim=hover=null
$('#field').onclick=e=>{
 if(spells.includes(selection)){e.stopPropagation();cast(g,selection,coords(e));select(null);save()}
 else if(!e.target.closest('button'))select(null)
}
function ring(p,r,color){
 c.beginPath();c.arc(...p,r,0,Math.PI*2);c.fillStyle=color+'33';c.fill();c.strokeStyle=color;c.stroke()
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const spriteScale={tower:1,hero:1,enemy:.75}
// Keep the world at 400 × 260 units, independent of CSS size and browser zoom.
function resizeMap(){
 const cssWidth=map.getBoundingClientRect().width
 const width=Math.round(cssWidth*devicePixelRatio)
 if(!width)return
 const style=getComputedStyle(map)
 const iconScale=(kind,id)=>parseFloat(style.getPropertyValue('--'+kind+'-size'))*400/cssWidth/artwork(id).width
 spriteScale.tower=Math.min(1,iconScale('tower','archer'))
 spriteScale.hero=Math.min(1,iconScale('hero','knight'))
 spriteScale.enemy=Math.min(.75,iconScale('enemy','goblin'))
 if(map.width===width)return
 map.width=width
 map.height=Math.round(width*260/400)
}
new ResizeObserver(resizeMap).observe(map)
window.addEventListener('resize',resizeMap)
function draw(){
 c=map.getContext('2d')
 c.setTransform(map.width/400,0,0,map.height/260,0,0)
 c.imageSmoothingEnabled=false
 c.drawImage(terrain,0,0,400,260)
 for(const f of g.fx)if(f.kind==='slam')drawFaults(f,terrain,reducedMotion.matches)
 const j=typeof selection==='number'?selection:hover
 if(aim&&spells.includes(selection))ring(aim,stats(g,selection).reach,'#ffed99')
 else if(g.pads[j]){
  const t=g.buildings[j],id=j===g.spot?g.hero:t?.id||selection
  if(units[id])ring(g.pads[j],stats(g,id,t?.level).reach,'#fff7c6')
  ring(g.pads[j],12,'#ffe58b')
 }
 // Depth follows ground contact, never the animated head or health bar.
 const actors=g.pads.map(([x,y],i)=>({depth:y,paint(){
  terrain.drawPad(i)
  const t=g.buildings[i]
  if(t){
   oval(x,y,7,5,'#88765b')
   blit(artwork(t.id,t.level),x,y+4-16*spriteScale.tower,spriteScale.tower)
   for(let k=0;k<t.level;k++)box(x-5+k*4,y+6,3,3,gold)
  }else if(i===g.spot)drawHero(g,spriteScale.hero)
 }}))
 for(const m of g.mobs)actors.push({depth:m.p[1],paint(){
  const [x,y]=m.p
  const s=spriteScale.enemy*(m.id==='ogre'?1.3/.75:1),cy=y-4+Math.sin(m.progress*.52)
  oval(x,y+2,Math.round(9*s),3,'#36292369')
  blit(artwork(m.id),x,cy,s)
  const w=15*s
  box(x-w/2,cy-w,w,3*s,ink)
  box(x-w/2+s,cy-w+s,Math.ceil(13*m.hp/m.max)*s,s,m.flash>0?'white':red)
 }})
 g.buildings.forEach((tower,j)=>{
  for(const u of tower?.squad||[]){
   if(dist(u.p,g.pads[j])>2)actors.push({depth:u.p[1],paint:()=>drawSoldier(u,g.time,spriteScale.hero)})
  }
 })
 paintScene(terrain.trees,actors)
 for(const f of g.fx)drawAttack(f,g.mobs,spriteScale)
}
let last=0,checkpoint=0
function frame(now){
 const elapsed=(now-last)/1000
 let dt=Math.min(.15,elapsed)*speed;last=now
 if(!paused&&!shareScreen.open&&!document.hidden&&betweenWaves(g)){
  tickBreak(g,elapsed)
  if(g.stage==='fight'){
   if(dialog.open)dialog.close()
   render();save()
  }else{
   updateBreak()
   if(now-checkpoint>1000){save();checkpoint=now}
  }
 }else if(!paused&&!shareScreen.open&&!dialog.open&&g.stage==='fight'){
  while(dt>0&&g.stage==='fight'){step(g,Math.min(dt,1/60));dt-=1/60}
  numbers()
  if(g.stage!=='fight'){
   select(null)
   if(g.stage==='build')message('Wave cleared! +25 gold • +1 skill point')
   else{
    if(!practice)historyLog[g.day]=result()
    render();results(result())
   }
   save()
  }else if(now-checkpoint>1000){save();checkpoint=now}
 }
 draw();requestAnimationFrame(frame)
}
function clock(){
 if(dayNow()!==g.day&&!dialog.open&&!shareScreen.open&&(g.time===0||['won','lost'].includes(g.stage)))init()
 $('#clock').textContent='Next challenge in '+new Date(86400000-Date.now()%86400000).toISOString().slice(11,19)
}
document.onvisibilitychange=()=>{
 if(document.hidden&&(betweenWaves(g)||g.stage==='fight')&&!paused){save();if(!shareScreen.open)pause()}
}
init(true);clock();setInterval(clock,1000);requestAnimationFrame(frame)
