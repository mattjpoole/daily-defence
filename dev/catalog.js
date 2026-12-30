// Loaded only by the development checkout and the simulator's preview engine.
const previewV2={
 biomes:{marshlands:{name:'Marshlands',families:{causeway:'Causeway',longroad:'Long Road',choke:'Choke Point'}},
  woodland:{name:'Woodland',families:{classic:'Classic Woodland'}}},
 encounters:{mixed:'Mixed threats',flood:'The Flood Pack',legion:'The Drowned Legion',control:'Original Causeway'},
 edges:['north','east','south','west']
}
const woodlandV4={clearing:'The Clearing',edge:'The Forest Edge'}
const woodlandEncounters={raiders:'The Thornwood Raiders',court:'The Lantern Court'}
const sharedEncounters={swarm:'The Night Swarm',siege:'The Siege Breakers'}
const battlefieldRules=manifest.rulesets.find(entry=>entry.version===3)
const localCheckout=typeof location==='undefined'||location.protocol==='file:'||
 ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
if(localCheckout)manifest.generators[1].dependencies.push('dev/control.js')
