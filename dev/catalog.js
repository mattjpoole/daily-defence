// Loaded only by the development checkout and the simulator's preview engine.
const battlefieldRules=manifest.rulesets.find(entry=>entry.version===3)
const localCheckout=typeof location==='undefined'||location.protocol==='file:'||
 ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
if(localCheckout)manifest.generators[1].dependencies.push('dev/control.js')
