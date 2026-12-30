// Instrument the pinned v2 source only inside a disposable simulator VM.
// Fail on a changed hook rather than silently returning incomplete measurements.
const {readFileSync}=require('node:fs')
const {engine}=require('../engine.cjs')
const path='js/rulesets/v2.js'
function instrument(source){
 function replace(anchor,text){
  if(source.split(anchor).length!==2)throw Error('Check v2 observation point: '+anchor)
  source=source.replace(anchor,()=>text)
 }
 replace('mob.hp-=amount',`observe.damage(mob,s,amount)
 mob.hp-=amount`)
 replace('m=g.mobs.find(m=>m.hp>(m.pending||0)&&!immune(m,s)&&!claimed.has(m.key)&&',
  `m=observe.garrison?observe.garrison.pick(g,j,u,m=>m.hp>(m.pending||0)&&!immune(m,s)&&!claimed.has(m.key)&&dist(base,m.p)<=s.reach,m=>m.hp>0&&dist(base,m.p)<=s.reach):
     g.mobs.find(m=>m.hp>(m.pending||0)&&!immune(m,s)&&!claimed.has(m.key)&&`)
 replace('m.fought.push(j)',`observe.garrison?.start(g,j,u,m)
    m.fought.push(j)`)
 replace('g.cool[id]=s.delay',`s.source=id
 observe.attack(g,s)
 g.cool[id]=s.delay`)
 replace('g.attacks.push({id,left:flight','g.attacks.push({id,source:id,left:flight')
 replace('g.attacks.push({target:m.key','g.attacks.push({source:s.source,target:m.key')
 replace('function shoot(g,id,p,m,s,level){',`function shoot(g,id,p,m,s,level){
 s.source=observe.unit(g,id,g.pads.indexOf(p),level)
 observe.attack(g,s)`)
 replace('held.add(m.key)',`held.add(m.key)
   s.source=observe.unit(g,'fort',j,tower.level)
   observe.hold(s.source,dt)`)
 replace('hit(g,m,s)\n    u.cool=s.delay',`observe.attack(g,s,squad.indexOf(u))
    hit(g,m,s)
    u.cool=s.delay`)
 replace('if(!m.p)g.life=',`observe.progress(m)
  if(!m.p)g.life=`)
 return source
}
const source=instrument(readFileSync(path,'utf8').replaceAll('\r',''))
function check(ok,key){if(!ok)throw RangeError('Invalid balance setting: '+key)}
function positive(x){return Number.isFinite(x)&&x>0}
function natural(x){return Number.isSafeInteger(x)&&x>=0}
function patch(target,changes,schema,prefix){
 check(changes&&typeof changes==='object'&&!Array.isArray(changes),prefix)
 for(const [key,value] of Object.entries(changes)){
  check(Object.hasOwn(schema,key),prefix+key)
  const [index,valid]=schema[key]
  check(valid(value),prefix+key)
  target[index]=structuredClone(value)
 }
}
function apply(config,changes){
 const {rules,units,enemies,towers}=config
 check(changes&&typeof changes==='object'&&!Array.isArray(changes),'configuration')
 for(const key of Object.keys(changes))check(['rules','units','enemies'].includes(key),key)
 const array=(n,valid)=>a=>Array.isArray(a)&&a.length===n&&a.every(valid)
 const ruleTypes={
  startingGold:natural,waveGold:natural,upgradeCosts:array(2,natural),
  powerBonus:x=>Number.isFinite(x)&&x>=0,hasteReduction:x=>Number.isFinite(x)&&x>=0&&x<1/rules.maxRank,
  weakness:positive,resistance:x=>Number.isFinite(x)&&x>=0&&x<=1,
  soldiers:array(3,x=>natural(x)&&x>0&&x<=20),ogreDamage:x=>natural(x)&&x>0,
  healthBonus:a=>a&&typeof a==='object'&&!Array.isArray(a)&&Object.entries(a).every(([k,v])=>/^[0-4]$/.test(k)&&Number.isFinite(v)&&v>=0)
 }
 for(const k of ['healthGrowth','speedGrowth','levelReach','levelPower','spawnReduction','soldierRest'])
  ruleTypes[k]=x=>Number.isFinite(x)&&x>=0
 for(const k of ['holdSeconds','soldierSpeed','spawnSeconds','meteorFlight','volleyFlight','arrowSpeed'])ruleTypes[k]=positive
 if(Object.hasOwn(changes,'rules'))patch(rules,changes.rules,Object.fromEntries(Object.entries(ruleTypes).map(([k,v])=>[k,[k,v]])),'rules.')
 check(rules.spawnSeconds>4*rules.spawnReduction,'spawn interval')
 check(rules.soldiers.every((v,i,a)=>!i||v>=a[i-1]),'soldiers must not decrease')
 for(const [group,table] of [['units',units],['enemies',enemies]]){
  if(!Object.hasOwn(changes,group))continue
  const items=changes[group]
  check(items&&typeof items==='object'&&!Array.isArray(items),group)
  for(const [id,change] of Object.entries(items)){
   check(Object.hasOwn(table,id),group+'.'+id)
   const type=x=>[0,1,2].includes(x)
   const fields=group==='units'?{power:[3,positive],reach:[4,positive],delay:[5,positive],
    ...(towers.includes(id)?{cost:[2,x=>natural(x)&&x>0]}:{})}:
    {health:[1,positive],speed:[2,positive],bounty:[3,natural],weakness:[4,type],resistance:[5,type]}
   patch(table[id],change,fields,group+'.'+id+'.')
   if(group==='enemies')check(table[id][4]!==table[id][5],id+' weakness and resistance')
  }
 }
 return config
}
function experimental(changes={},schedule){
 const observe={}
 const api=engine(schedule,{[path]:(context,run)=>{
  // Cache VM intrinsics in lexical bindings for the tight 60 Hz combat loop.
  run('const {Math,Set,Number,Object,Array}=globalThis',path)
  context.observe=observe
  context.configure=config=>apply(config,changes)
  run(`((Releases)=>{${source}
  })({rulesets:{register:(v,c)=>Releases.rulesets.register(v,configure(c))}})`,path)
 }},true)
 api.GameConfig.get(2)
 return {...api,observe}
}
module.exports={experimental}
