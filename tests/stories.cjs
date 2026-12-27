const {test}=require('node:test')
const assert=require('node:assert/strict')
const {BattlefieldStories:{describe},GameMap,Simulation}=require('./engine.cjs')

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
test('the original Woodland game and local control need no named encounter copy',()=>{
 const legacy=Simulation.createGame(20811,1,1)
 const text=describe(legacy)
 assert.ok(text.story)
 assert.equal(text.line,'')
 assert.equal(describe({...legacy,encounter:'control',family:'causeway'}).line,'')
})
