(()=>{
 const {seed}=GameMap.v1
 // V1 shares its random stream with scenery. Preserve the order of every draw.
 function generateV1(day){
  const random=seed(day*7919),pick=a=>a[Math.floor(random()*a.length)],shift=()=>Math.floor(random()*19)-9
  const a=63+shift(),b=150+shift(),d=252+shift(),e=334+shift()
  const y=133+shift(),top=68+shift(),low=195+shift(),high=71+shift(),end=151+shift()
  let route=[[-10,y],[a,y],[a,top],[b,top],[b,low],[d,low],[d,high],[e,high],[e,end],[381,end]]
  let pads=[[a-32,y-42],[a+34,top+33],[b-33,low-33],[a+1,low+13],[b,top-29],[d+34,low-32],[d+39,high+31],[e+12,low+10]]
  // A central crossing creates a second route with an extra bend below the bridge.
  if(seed(day*1327)()<.48){
   const mid=124+shift()
   route.splice(4,6,[b,mid],[d,mid],[d,low],[e,low],[e,high],[381,high])
   pads[2]=[b-34,mid+32]
   pads[3]=[b+4,mid+37]
   pads[5]=[d+34,low-34]
   pads[6]=[d+34,mid-25]
   pads[7]=[e+31,low-25]
  }
  if(random()<.5){
   for(const p of [...route,...pads])p[1]=260-p[1]
  }
  const name=pick(['Pinewatch','Briarwood','Oakheart','Elderwood','Greenvale','Thornfield'])+' '+pick(['Pass','Crossing','Bend','Hollow','Trail','Reach'])
  const waves=[
  {goblin:10},{goblin:9,wolf:6},{goblin:6,wolf:6,guard:6},
  {wolf:9,guard:7,wisp:8},{guard:9,wisp:9,wolf:10,ogre:2}]
  if(random()<.5)waves[2]={wolf:7,wisp:7,guard:4}
  const queues=waves.map((wave,i)=>{
   const q=[]
   for(const [id,n] of Object.entries(wave)){
    if(i&&id!=='ogre')wave[id]=n+pick([-1,0,1])
    for(let j=0;j<wave[id];j++)q.splice(Math.floor(random()*(q.length+1)),0,id)
   }
   return q
  })
  const river={x:201,bends:[[5,24],[3,11]]}
  const terrain={river,bridges:[{y:route[4][1]}]}
  const entrances=[{position:route[0],flag:[10,route[0][1]]}]
  return {name,width:400,height:260,routes:[route],entrances,keep:route.at(-1),
   pads,heroStart:5,terrain,waves,queues,modifiers:[],random}
 }
 Releases.generators.register(1,generateV1)
})()
