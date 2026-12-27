// Loaded only by the development checkout and the simulator's preview engine.
const previewV2={
 biomes:{marshlands:{name:'Marshlands',families:{causeway:'Causeway',longroad:'Long Road',choke:'Choke Point'}},
  woodland:{name:'Woodland',families:{classic:'Classic Woodland'}}},
 encounters:{mixed:'Mixed threats',flood:'The Flood Pack',legion:'The Drowned Legion',control:'Original Causeway'},
 edges:['north','east','south','west']
}
const woodlandEncounters={raiders:'The Thornwood Raiders',court:'The Lantern Court'}
const battlefieldRules=manifest.rulesets.find(entry=>entry.version===3)
if(typeof location==='undefined'||location.protocol==='file:')manifest.generators[1].dependencies.push('dev/control.js')
