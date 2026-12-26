const MarshlandsV2=Object.freeze({
 id:'marshlands',
 families:[CausewayV2,LongRoadV2,ChokePointV2],
 encounterChance:.5,
 mixed:{id:'mixed',name:null,pools:[
  ['wolf','goblin'],['wolf','wisp','goblin'],['wolf','wisp','guard','goblin'],
  ['wolf','wisp','guard'],['wolf','wisp','guard']
 ]},
 encounters:[
  {id:'flood',name:'The Flood Pack',families:['causeway','longroad','choke'],weight:1,lead:'wolf',
   groups:[[3,5],[4,8],[5,9],[5,11],[6,12]],
   support:[['goblin'],['goblin','wisp'],['goblin','wisp','guard'],['guard','wisp'],['guard','wisp']]},
  {id:'legion',name:'The Drowned Legion',families:['causeway','longroad','choke'],weight:1,lead:'guard',
   groups:[[1,3],[2,4],[2,5],[3,6],[4,7]],
   support:[['goblin'],['goblin','wolf'],['wolf','wisp'],['wolf','wisp'],['wolf','wisp']]}
 ],
 name(rng,family){
  const prefix=rng.pick(['Blackwater','Lanternmere','Hollowfen','Reedwatch','Mossveil','Stillwater','Greyfen','Wispwood','Mirelight','Duskpool'])
  return prefix+' '+family.title
 }
})
