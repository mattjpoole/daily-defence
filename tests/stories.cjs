const {test}=require('node:test')
const assert=require('node:assert/strict')
const {BattlefieldStories:{describe},GameMap,Simulation}=require('./engine.cjs')

test('v3 names follow the layout and only named encounters can lend their theme',()=>{
 const styles=new Set(),names=new Set()
 const eligible={
  raiders:['wagon','thieves','ambush'],court:['moon','lights','enchantment'],
  flood:['howl','hunt','tracks'],legion:['rust','army','banner']
 }
 for(let day=20814;day<21179;day++){
  const g=GameMap.daily(day,3)
  const replay=GameMap.daily(day,3)
  assert.deepEqual([g.name,g.nameStyle,g.theme],[replay.name,replay.nameStyle,replay.theme])
  assert.ok(g.name.length<=24&&g.name.trim()===g.name)
  assert.equal(!!g.theme,g.nameStyle!=='geographical')
  if(g.nameStyle==='encounter')assert.ok(eligible[g.encounter]?.includes(g.theme))
  if(g.name.endsWith(' Narrows'))assert.equal(g.family,'choke')
  if(g.name.endsWith(' Bridge'))assert.ok(g.terrain.bridges?.length||g.terrain.crossings?.length)
  if(g.name.endsWith(' Bend'))assert.ok(g.route.length>=7)
  styles.add(g.nameStyle)
  names.add(g.name)
 }
 assert.deepEqual(styles,new Set(['geographical','atmospheric','encounter']))
 assert.ok(names.size>200)
})

test('the same themes connect titles and stories across both biomes',()=>{
 for(const [day,title,clue] of [[20939,'The Broken Wagon',/cart|wagon/i],
  [21156,'Moonlit Crossing',/moon/i],[20815,'Howling Marsh',/howl/i],
  [20818,'The Drowned Road',/army|muster|orders/i]]){
  const g=Simulation.createGame(day,3,3)
  assert.equal(g.name,title)
  assert.match(describe(g).story,clue)
 }
})

test('briefing copy follows the entrance and encounter without consuming map randomness',()=>{
 for(const encounter of ['mixed','flood','legion','raiders','court']){
  const woodland=['raiders','court'].includes(encounter)
  const lines=new Set(),stories=new Set()
  let last
  for(let day=20814;day<20934;day++){
   const options={encounter,biome:woodland?'woodland':'marshlands'}
   const g=GameMap.daily(day,3,options)
   const copy=describe({...g,day})
   const {story,line}=copy
   assert.deepEqual(describe({...g,day,practice:true}),copy)
   assert.equal(g.random(),GameMap.daily(day,3,options).random())
   assert.doesNotMatch(story+line,/undefined|[{}]/)
   for(const [edge] of story.matchAll(/north(?=ern)|east(?=ern)|south(?=ern)|west(?=ern)/g))
    assert.equal(edge,g.entrances[0].edge)
   assert.equal(!!line,!!g.encounterName)
   if(line)assert.notEqual(line,last?.line)
   assert.notEqual(story,last?.story)
   last=copy
   lines.add(line)
   stories.add(story)
  }
  assert.ok(stories.size>=25)
  if(encounter!=='mixed')assert.ok(lines.size>=10)
 }
})
test('every named v4 and v5 encounter rotates ten lines in each eligible biome',()=>{
 const {Simulation:S,BattlefieldStories}=require('./engine.cjs').previewEngine()
 const encounters={
  woodland:['raiders','court','swarm','siege'],
  marshlands:['flood','legion','swarm','siege'],
  highlands:['awakening','reivers','siege']
 }
 for(const version of [4,5])for(const [biome,ids] of Object.entries(encounters)){
  if(version===4&&biome==='highlands')continue
  const map=encounter=>S.createGame(20819,version,version,{biome,encounter})
  assert.equal(BattlefieldStories.describe(map('mixed')).line,'')
  for(const encounter of ids){
   const g=map(encounter)
   assert.equal(g.encounter,encounter)
   let previous
   for(let start=20810;start<20850;start+=10){
    const lines=new Set()
    for(let day=start;day<start+10;day++){
     const {line}=BattlefieldStories.describe({...g,day})
     assert.ok(line&&line!==previous)
     assert.equal(BattlefieldStories.describe({...g,day,practice:true}).line,line)
     lines.add(line)
     previous=line
    }
    assert.equal(lines.size,10,biome+' '+encounter)
   }
  }
 }
})
test('the original Woodland game and local control need no named encounter copy',()=>{
 const legacy=Simulation.createGame(20811,1,1)
 const text=describe(legacy)
 assert.ok(text.story)
 assert.equal(text.line,'')
 assert.equal(describe({...legacy,encounter:'control',family:'causeway'}).line,'')
})
