const ChokePointV2=(()=>{
 function road(field){
  const {vertical,across,point,offset}=CausewayV2.frame(field)
  const {int}=field.stream('choke/layout')
  const far=v=>offset<across/2?across-v:v
  const a=int(141,149),b=vertical?int(205,214):int(251,268)
  const x=far(int(39,54)),y=across-far(int(40,61))
  const path=[field.entrances[0].position,point(a,offset),point(a,x),point(b,x),point(b,y)]
  if(!vertical){
   const c=int(344,355)
   path.push(point(c,y),point(c,far(int(85,128))))
  }
  const from=point(a+14,x),to=point(b-14,x),axis=vertical?1:0
  const channel={axis,low:Math.min(from[axis],to[axis]),high:Math.max(from[axis],to[axis]),centre:x}

  // Two pairs flank the straight before the turn. Keep the outer pair
  // clear of the entrance flag even when it sits inland on the north edge.
  const pads=[]
  for(const side of [-1,1]){
   const start=int(64,66)
   const bank=()=>offset+side*Math.min(int(28,35),(side<0?offset:across-offset)-22)
   pads.push(point(start,bank()),point(start+int(43,46),bank()))
  }
  return {routes:[path],keep:path.at(-1),channel,crossings:[{from,to}],pads,goals:[.91,.43,.75,.59]}
 }
 const generate=field=>LongRoadV2.fillSinglePassSites(field,road,'Choke Point')
 return Object.freeze({id:'choke',title:'Choke Point',entryCounts:[1],generate,validate:CausewayV2.validate})
})()
