// The unweighted comparison encounter is available only in the local lab.
(()=>{
 // Preserve v1's enemy counts and variations, with a separate stream for queue order.
 function control(stream){
  const composition=stream('composition'),order=stream('spawn')
  const waves=[{goblin:10},{goblin:9,wolf:6},
   composition.pick([{goblin:6,wolf:6,guard:6},{wolf:7,wisp:7,guard:4}]),
   {wolf:9,guard:7,wisp:8},{guard:9,wisp:9,wolf:10,ogre:2}]
  const queues=waves.map((wave,i)=>{
   const queue=[]
   for(const id of Object.keys(wave)){
    if(i&&id!=='ogre')wave[id]+=composition.int(-1,1)
    for(let j=0;j<wave[id];j++)queue.splice(order.int(0,queue.length),0,id)
   }
   return queue
  })
  return {waves,queues,modifiers:[]}
 }

 MarshlandsV2.encounters.push({id:'control',name:'Original Causeway',families:['causeway','longroad','choke'],weight:0,generate:control})
})()
