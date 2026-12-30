const previewV2={
 biomes:{marshlands:{name:'Marshlands',families:{causeway:'Causeway',longroad:'Long Road',choke:'Choke Point'}},
  woodland:{name:'Woodland',families:{classic:'Classic Woodland'}}},
 encounters:{mixed:'Mixed threats',flood:'The Flood Pack',legion:'The Drowned Legion'},
 edges:['north','east','south','west']
}
const woodlandV4={clearing:'The Clearing',edge:'The Forest Edge'}
const woodlandEncounters={raiders:'The Thornwood Raiders',court:'The Lantern Court'}
const sharedEncounters={swarm:'The Night Swarm',siege:'The Siege Breakers'}
// The picker and simulator use the same compatibility checks, including direct URLs.
const highlandsV5={name:'Highlands',families:{moor:'The Moor',glen:'The Glen',switchback:'The Switchback'}}
const highlandEncounters={awakening:'The Awakening',reivers:'The Reivers'}
const catalogueV5={...previewV2.biomes,woodland:{name:'Woodland',families:{classic:'Classic Woodland',...woodlandV4}},highlands:highlandsV5}
function compatibleV5({biome,family,edge,encounter}){
 const allowed={
  woodland:['mixed','siege','swarm','raiders','court'],
  marshlands:['mixed','siege','swarm','flood','legion'],
  highlands:['mixed','siege','awakening','reivers']
 }
 return Object.keys(catalogueV5).filter(id=>
  (!biome||biome===id)&&(!family||Object.hasOwn(catalogueV5[id].families,family))&&
  (!edge||previewV2.edges.includes(edge)&&(id!=='woodland'||edge==='west'))&&
  (!encounter||allowed[id].includes(encounter)))
}
