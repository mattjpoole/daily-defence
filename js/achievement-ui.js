function createAchievementBadge(art,cup){
const mystery='<svg width="57%" viewBox="0 0 14 16" fill="#aebcd5" aria-hidden="true"><path d="M3 1h8v2h2v5h-3v2H8v1H5V8h3V6h2V4H4v2H1V3h2zM5 13h3v3H5z"/></svg>'
// Combine the game's sprites with pixel badges for distinct medals within a family.
const motifs={
 moon:['....wwww.....','...www.......','..www........','..www........','..www........','..wwww.....w.','...wwwwwwww..','....wwwwww...','......ww.....'],
 keep:['.www.ww.wwww.','.www.ww.wwww.','.wwwwwwwwwww.','..bbbbbbbbb..','..wwwwwwwww..','..www...www..','..www...www..','..www...www..'],
 crown:['..y...y...y..','..yy.yyy.yy..','..yyyyyyyyy..','..oyyoyoyyo..','..ooooooooo..'],
 star:['......w......','.....wyw.....','.....wyw.....','..wwwyyywww..','...yyyyyyy...','....oyyyo....','...oyo.oyo...','...o.....o...'],
 peaks:['.....w.......','....www......','...wwwww.w...','...bwbbw.www.','..bbbbbbwww..','.bbbbbbbgbbb.','.mmmbbbggbbb.','mmmgggggggggg'],
 tree:['......m......','.....mmg.....','....mmmgg....','...mmmgggg...','....mmggg....','..mmmmggggg..','...mmmgggg...','.mmmmggggggg.','....gooog....','.....ooo.....'],
 reeds:['...o....y....','...o....o....','...o.m..o....','...m..g.m.m..','.m.m..ggmg...','..gm..gmg....','...ggmgm..m..','.bbbbbbbbbbb.','...ww...ww...','..bbbbbbbbb..'],
 calendar:['...w.....w...','.rrrrrrrrrrr.','.rrwrrrrrwrr.','.wwwwwwwwwww.','.wbbbbbbbbbw.','.wbbbyyybbbw.','.wbbbbybbbbw.','.wbbbbybbbbw.','.wwwwwwwwwww.'],
 skull:['....wwwww....','..wwwwwwwww..','..wwwwwwwww..','..w...w...w..','..w...w...w..','..wwwwwwwww..','....ww.ww....','....w.w.w....'],
 waves:['........bww..','......bbbw...','....bbbw.....','...bbbb......','..wbbbb..www.','.bbwwbbbwwwb.','.bbbbbbbbbbb.','..ww..ww..ww.'],
 book:['.oooo...oooo.','.owwwoyowwwo.','.owwwoyowwwo.','.obbwoyowbbo.','.owwwoyowwwo.','.obbwoyowbbo.','.owwwoyowwwo.','.oooooyooooo.','.....ooo.....']
}
function motif(key){
 const palette={w:'#fff4cd',m:'#9ce061',g:'#32865f',o:'#b56b36',y:'#ffd650',b:'#4db2ee',r:'#ff6b55'}
 let blocks=''
 motifs[key].forEach((line,y)=>[...line].forEach((c,x)=>{
  if(palette[c])blocks+='<rect x="'+x+'" y="'+(y+Math.floor((13-motifs[key].length)/2))+'" width="1" height="1" fill="'+palette[c]+'"/>'
 }))
 return '<svg aria-hidden="true" class="motif" viewBox="0 0 13 13" shape-rendering="crispEdges">'+blocks+'</svg>'
}
function badge(x){
 if(x.hidden)return mystery
 const special={woodland:'tree',marshlands:'reeds',highlands:'peaks',played:'calendar',kills:'skull',waves:'waves',practice:'book'}
 if(special[x.id])return motif(special[x.id])
 const sprite=x.icon==='cup'?cup:art(x.icon,x.cat===2&&x.id.endsWith('3')?3:1)
 const accent={knightPractice:'book',rangerPractice:'book',magePractice:'book',flood:'waves',legion:'waves',raiders:'tree',court:'crown',swarm:'moon',siege:'keep',awakening:'peaks',reivers:'peaks',towers:'crown',flawless:'star',improve:'crown',single:'star',combined:'star',noMagic:'skull',crowd:'star'}
 const mark=x.cat===0&&x.id.endsWith('W')?'crown':x.cat===0&&x.id.endsWith('P')?'star':accent[x.id]
 return sprite+(mark?'<div class="accent">'+motif(mark)+'</div>':'')
}
return badge
}

function achievementUI({tracker,game,active,copyLog,downloadLog,save,sound,music}){
const $=s=>document.querySelector(s), art=GameArt.icon, dlg=$('#artboard')
let stack=[],items=[],events=[],shownResult=null
const cup='<svg class="cup" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path fill="#d98720" d="M1 4h22v6h-2v2h-4v-2h3V6H4v4h3v2H3v-2H1zM10 13h4v6h4v3H6v-3h4z"/><path fill="#ffcb47" d="M5 2h14v8h-2v3h-2v2H9v-2H7v-3H5zM8 18h8v2H8z"/><path fill="#fff5bb" d="M5 2h14v2H5zM7 5h2v5H7zM10 15h2v3h-2z"/><path fill="#ab6220" d="M16 5h2v5h-2v3h-2v-3h2zM5 21h14v2H5z"/></svg>'
const categories=['Heroes','Spells','Fortifications','Enemy slaying','Biomes','Special encounters','Dedication','Practice','Tactical challenges']
const symbols=['knight','meteor','fort','goblin','sun','flag','crest','chart','power']
const colours=['#62708a','#e39c68','#c1dbef','#ffcd55','#80e4dc','#c39cff']
const ranks=['Locked','Bronze','Silver','Gold','Platinum','Legendary']
const numeral='– I II III IV V VI VII VIII IX X XI XII'.split(' ')
const fmt=n=>n.toLocaleString('en-GB')
const badge=createAchievementBadge(art,cup)
function medal(x){
 const tier=x.levels.length===1?3:x.rank>5?5:x.rank
 const tint=colours[x.rank?tier:0]
 return '<div class="medal '+(x.rank?'':'muted')+'" style="--rim:'+tint+';--inner:'+tint+'50">'+badge(x)+(x.rank&&x.levels.length>1?'<span>'+numeral[x.rank]+'</span>':'')+'</div>'
}
const progress=x=>'<div class="track"><div style="width:'+Math.min(100,x.value/x.goal*100)+'%"></div></div>'
const eligible=x=>x.cat===7?'Practice only':x.cat===8?'Daily or practice':'Daily challenges only'
function entry(x,showGoal=false){
 const live=x.goal&&x.levels.length>1&&!x.hidden
 return '<button class="entry" data-go="detail:'+x.id+'">'+medal(x)+'<div class="grow"><div class="row">'+x.name+(live?'<small>'+fmt(x.value)+' / '+fmt(x.goal)+'</small>':'')+'</div>'+(live?(showGoal===true?'<small>'+x.desc.split(',')[0]+'</small>':'')+progress(x):'<small>'+(x.rank?'Earned · ':'')+x.desc+'</small>')+'</div><span class="arrow">›</span></button>'
}
function home(){
 const count=items.filter(x=>x.rank).length
 const near=items.filter(x=>x.value&&x.goal&&!x.hidden&&x.levels.length>1).sort((a,b)=>b.value/b.goal-a.value/a.goal).slice(0,3)
 return '<div class="banner">'+cup+'<div><h2 id="heading">Achievements</h2><small>'+count+(count===1?' achievement':' achievements')+' earned</small></div></div><div class="inside">'+(near.length?'<b class="section">Within reach</b><div class="list">'+near.map(x=>entry(x,true)).join('')+'</div>':'')+'<b class="section" style="margin-top:18px">Collection</b><div class="grid">'+categories.map((c,i)=>{
 const list=items.filter(x=>x.cat===i)
 return '<button class="cat" data-go="group:'+i+'">'+art(symbols[i])+c+'<small>'+list.filter(x=>x.rank).length+' / '+list.length+'</small></button>'
 }).join('')+'</div></div>'
}
const back=()=>'<button class="link back" data-go="back">‹ '+(stack.length===1?'Back to results':stack.at(-2).startsWith('group')?categories[stack.at(-2).split(':')[1]]:stack.at(-2)==='session'?'This run':'Achievements')+'</button>'
function group(n){
 return '<div class="inside">'+back()+'<h2 id="heading">'+categories[n]+'</h2><p>'+eligible(items.find(x=>x.cat===n))+(n===8?' · Earn a medal to reveal its name.':'')+'</p><div class="list">'+items.filter(x=>x.cat===n).map(entry).join('')+'</div></div>'
}
function detail(id){
 const x=items.find(item=>item.id===id),single=x.levels.length===1,long=x.levels.length>5
 const rank=x.rank?(single?'Earned':long?'Tier '+numeral[x.rank]:ranks[x.rank]):x.secret?'Undiscovered':'Locked'
 const label=long?'Tier '+numeral[x.rank+1]:ranks[x.rank+1]
 return '<div class="inside">'+back()+'<div class="center detail">'+medal(x)+'<h2 id="heading">'+x.name+'</h2><b class="gold">'+rank+'</b><p>'+x.desc+'</p>'+
 (single?'':'<div class="panel">'+(x.goal?'<div class="row"><b>Next · '+label+'</b><strong>'+fmt(x.value)+' / '+fmt(x.goal)+'</strong></div>'+progress(x):'<b class="gold">All tiers earned</b>')+
 '<div class="ranks '+(long?'twelve':'')+'">'+x.levels.map((v,i)=>'<div class="'+(i===x.rank?'next':'')+'" style="'+(i<x.rank?'color:'+colours[Math.min(i+1,5)]:'')+'">'+(i<x.rank?'✓ ': '')+numeral[i+1]+'<small>'+fmt(v)+'</small></div>').join('')+'</div></div>')+
 '<small>'+eligible(x)+'</small>'+(events.some(e=>e.id===id)?'<div class="gold" style="margin-top:8px">Unlocked this run</div>':'')+'</div><button class="secondary" data-go="home">View collection</button></div>'
}
const gear='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 2h4l.6 3 2 .9 2.6-1.5 2 3.5-2.2 2v4l2.2 2-2 3.5-2.6-1.5-2 .9L14 22h-4l-.6-3-2-.9-2.6 1.5-2-3.5L5 14v-4L2.8 8l2-3.5L7.4 6l2-.9Z"/><circle cx="12" cy="12" r="3.4"/></svg>'

function known(event){return items.some(x=>x.id===event.id)}
function award(event){
 const x=items.find(x=>x.id===event.id)
 return {...x,rank:event.rank}
}
function session(){
 const list=events.filter(known).slice().reverse().map(e=>{
  const x=award(e)
  const tier=x.levels.length===1?'':(x.levels.length>5?'Tier '+numeral[x.rank]:ranks[x.rank])+' · '
  return '<button class="entry" data-go="detail:'+x.id+'">'+medal(x)+'<div class="grow"><div class="row">'+x.name+'<b>Wave '+Number(e.wave)+'</b></div><small>'+tier+x.desc+'</small></div><span class="arrow">›</span></button>'
 }).join('')
 const mode=shownResult||game()
 return '<div class="inside"><div class="sessionTitle">'+cup+'<h2 id="heading">Unlocked this run</h2></div><p>'+(mode.practice?'Practice':'Daily challenge')+' · '+game().name+'</p>'+
 (list?'<div class="list sessionList">'+list+'</div>':'<div class="panel center">No unlocks yet<small style="display:block;margin-top:6px">'+(mode.practice?'Practice and tactical achievements can be earned here.':'Your new medals will appear here.')+'</small></div>')+
 '<button class="primary" data-go="exit">'+(shownResult?'Back to results':active()?'Back to battle':'Close')+'</button><button class="secondary" data-go="home">View all achievements</button></div>'
}
function settings(){
 return '<div class="inside"><div class="sessionTitle">'+gear+'<h2 id="heading">Settings</h2></div><div class="panel"><b class="gold">Diagnostics</b><p>Copy or download the gameplay log to help explain a bug or unexpected result.</p><button class="secondary" data-go="copy-log">'+art('chart')+'Copy gameplay log</button><button class="secondary" data-go="download-log">Download JSON</button></div></div>'
}
function render(){
 const [view,id]=stack.at(-1).split(':')
 const content={home,session,settings,group:()=>group(+id),detail:()=>detail(id)}[view]()
 dlg.dataset.view=view
 dlg.innerHTML=(active()?'<div class="hold">Ⅱ &nbsp; Battle paused</div>':'')+
  '<button class="close" aria-label="Close" data-go="exit">✕</button>'+content
 if(view==='settings'){
  const diagnostics=dlg.querySelector('.panel')
  for(const controls of [music.controls(),sound.controls()]){
   if(controls)diagnostics.before(controls)
  }
 }
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
 $('#heading').tabIndex=-1
 $('#heading').focus({preventScroll:true})
}
function current(){
 return tracker()?.run.events||[]
}
function update(){
 const run=tracker()?.run
 const count=current().length,unread=Math.max(0,count-(run?.read||0))
 const button=$('#session')
 button.className=!count?'zero':unread?'fresh':''
 button.innerHTML=cup+'<span>'+count+'</span><span class="long">this run</span>'
 button.title=count+(count===1?' achievement':' achievements')+' unlocked this run'
 button.setAttribute('aria-label',button.title+'. View achievements.')
 $('#cup').innerHTML=cup+(unread?'<em>'+unread+'</em>':'')
}
function read(){
 const run=tracker()?.run
 if(run&&run.read!==run.events.length){
  run.read=run.events.length
  update()
  save()
 }
}
function summary(result){
 if(!tracker())return ''
 items=tracker().collection()
 const earned=(result.unlocks||[]).filter(known)
 if(!earned.length)return '<button class="secondary" data-go="home">'+cup+'Achievements</button>'
 const compact=earned.length>3
 return '<div class="row rewardTitle"><b class="gold">'+earned.length+' unlocked</b><button class="link gold" data-go="home">Collection ›</button></div>'+
 '<div class="awards'+(compact?' compact':'')+'" style="--count:'+earned.length+'">'+earned.map((e,i)=>{
  const x=award(e)
  const label=compact?' aria-label="'+x.name+'"':''
  return '<button data-go="detail:'+x.id+'"'+label+' style="--n:'+Math.min(i,5)+'">'+medal(x)+(compact?'':x.name)+'</button>'
 }).join('')+'</div>'
}
function open(route,result=null){
 shownResult=result
 items=tracker()?.collection()||[]
 events=result?result.unlocks||[]:current()
 if(route!=='settings'&&!result)read()
 stack=[route]
 render()
}
dlg.onclick=e=>{
 const control=e.target.closest('button')
 if(!control)return
 const route=control.dataset.go
 if(route==='exit')return dlg.close()
 if(route==='copy-log')return copyLog(control)
 if(route==='download-log')return downloadLog()
 if(route==='back'){
  stack.pop()
  if(!stack.length)return dlg.close()
 }else if(route==='home')stack=['home']
 else stack.push(route)
 render()
}
$('#settings').innerHTML=gear
$('#settings').onclick=()=>open('settings')
$('#cup').onclick=()=>open('home')
$('#session').onclick=()=>open('session')
return {open,update,summary,read,gear,active:()=>dlg.open}
}
