// Briefing text is derived from the finished map. Never advance its random streams.
const BattlefieldStories=(()=>{
 const places={
  classic:[
   'The last timber wagon came in from the west without its driver.',
   'The foresters have barred their cottages and brought their families to the keep.',
   'Smoke rises beyond the western treeline. The timber crews have abandoned their saws.',
   'The miller found a torn banner caught beneath the timber bridge.',
   'The keeper of the western road has missed the changing of the guard.',
   'A rider came round the bend at full gallop, waving the red flag of the keep.',
   'The charcoal burners came down from the pines carrying everything they could save.',
   'A trail of scattered arrows leads out of the oaks and onto the timber road.'
  ],
  clearing:[
   'A scythe lies in the long grass. The haymakers have fled the clearing.',
   'The watchman saw a lantern go out across the glade.',
   'A cart stands empty where the western track opens onto the meadow.'
  ],
  edge:[
   'The boundary stones along the forest road have been pulled from the earth.',
   'The last patrol vanished where the road skirts the pines.',
   'The foresters have closed the trail that leads in from the outer road.'
  ],
  causeway:[
   'The waters have receded, uncovering the old stones of the causeway.',
   'The ferry lies on its side in the reeds. The causeway is the only way home.',
   'A watchman found the tollhouse empty on the {edge} approach to the causeway.',
   'The islanders have left their boats and taken shelter behind the keep walls.',
   'Cartloads of grain stand abandoned along the winding causeway.',
   'The last courier from the {edge} marshes brought a warning.',
   'A boat drifted out of the reeds with a single arrow lodged in its bow.',
   'The signal fires along the causeway have gone out, one by one.'
  ],
  longroad:[
   'The road out of the {edge} marshes stretches beyond sight of the keep.',
   'A string of empty wagons stands on the long road through the marsh.',
   'The watch has lost contact with the far end of the long road.',
   'The last shepherd off the {edge} road left his flock among the reeds.',
   'A messenger rode the length of the marsh without passing a single traveller.',
   'The toll collector ran all the way from the {edge} gate to warn the keep.',
   'The marsh patrol found a torn pack beside the last milestone.',
   'The road wardens have pulled back from the marsh to guard the crossing.'
  ],
  choke:[
   'The ferryman cut the last boat loose. Only the narrow road remains.',
   'The watch has lit a warning fire where the road narrows between the reeds.',
   'The last cart through the narrows brought wounded scouts from the {edge} marshes.',
   'Two sentries went to inspect the {edge} approach. Only one came back.',
   'The bridge keeper has sent the toll money to the keep for safekeeping.',
   'The villagers have driven their cattle through the narrows and barred the pens.',
   'A fisherman found a broken spear in the channel beside the narrow crossing.',
   'The wardens have taken down the signposts on the {edge} road.'
  ]
 }
 // Titles with a narrative theme supply a more specific opening. Keep the
 // threat and encounter draws independent so a repeated title can play differently.
 const themes={
  trees:[
   'The oldest trees on the timber road are whispering in a dead calm.',
   'The bark of the oldest tree bears a fresh warning cut deep into the wood.',
   'A lightning strike has split the great tree that marks the western road.'
  ],
  timber:[
   'The timber crews have left their axes buried in half-felled pines.',
   'A timber cart blocks the supply road. Its load has been rolled into the ditch.',
   'The woodsmen have hauled their last logs across the bridge and fled.'
  ],
  crown:[
   'The king’s outriders have returned from the forest without their horses.',
   'The royal hunting party is overdue. A rider has brought back the king’s saddle.',
   'The king’s foresters have opened the royal road to fleeing villagers.'
  ],
  birds:[
   'Every crow in the valley has gathered above the road to the keep.',
   'A black cloud of crows rises from the trees and settles on the ramparts.',
   'The crows have left their nests. They line the road like sentries.'
  ],
  mill:[
   'The mill wheel has stopped. The miller’s children are hiding beneath the bridge.',
   'The miller has sent his last sacks of flour up to the keep.',
   'The mill stands empty. A warning hangs from the great wheel.'
  ],
  reeds:[
   'The reeds stand perfectly still, even where the river runs fast.',
   'A trail of broken reeds leads from the water to the road.',
   'The reed cutters have left their bundles by the water and fled.'
  ],
  ferry:[
   'The ferryman’s boat drifted past the keep with nobody at the oars.',
   'The last boat came back across the marsh with its ropes cut.',
   'The ferry is missing. Travellers are crowding onto the road.'
  ],
  bells:[
   'The chapel sank years ago. Its bell has just sounded across the marsh.',
   'The old chapel bell has rung three times from the bottom of the marsh.',
   'The bell ringer swears he can hear a second bell under the water.'
  ],
  mist:[
   'Mist rolls in from the {edge} marshes, swallowing the road one yard at a time.',
   'The far bank has vanished into the fog. The mist is creeping closer.',
   'The patrol has tied ropes between the posts to find the road in the fog.'
  ],
  stones:[
   'The water has fallen, exposing the old paving stones of the causeway.',
   'The villagers have found fresh marks on the old causeway stones.',
   'The last stone on the causeway bears a warning scrawled in charcoal.'
  ],
  mile:[
   'Someone has turned the last milestone to point travellers away from the keep.',
   'The milestone at the far end of the road bears a fresh warning.',
   'The scouts found a riderless pony tethered to the last milestone.'
  ],
  toll:[
   'The toll collector fled the narrows, leaving the gate open and the pennies scattered.',
   'The toll keeper has sounded the alarm at the narrow gate.',
   'The last traveller through the toll gate paid with a bloodstained coin.'
  ],
  wagon:[
   'The last supply wagon lies on its side beyond the western bend, stripped of its cargo.',
   'A cart full of grain has lost a wheel on the forest road.',
   'The supply wagons are overdue. A scout found a broken axle among the pines.'
  ],
  thieves:[
   'The merchants reached the keep on foot, without purses, packs or boots.',
   'A merchant has offered a reward for the return of his stolen purse.',
   'The thieves have cut the straps of every pack in the caravan.'
  ],
  ambush:[
   'The foresters found a tripwire stretched across the path between two pines.',
   'An arrow struck the lead rider’s saddle as the patrol rounded the bend.',
   'The outriders spotted a rope snare hidden under the fallen leaves.'
  ],
  moon:[
   'A shaft of moonlight picks out the bridge beneath the trees.',
   'The moon hangs low above the wood, turning the river silver.',
   'A strip of moonlight runs along the timber road like a silver ribbon.'
  ],
  lights:[
   'The lamplighter is still at the keep, yet the forest path is already lit.',
   'A string of lights hangs above the road where no lamps were hung.',
   'The foresters counted every light in the wood twice. The totals never matched.'
  ],
  enchantment:[
   'A patrol spent an hour walking past the same oak before breaking the spell.',
   'The last rider left at dawn and returned a moment later with a grey beard.',
   'The forester marked his way with chalk. Every tree now bears his mark.'
  ],
  howl:[
   'A howl carries across the marsh. Even the watchdogs fall silent.',
   'A howl rolls over the marsh and the sentries reach for their bows.',
   'The gatekeeper has heard howling from three sides of the keep.'
  ],
  hunt:[
   'A stag bursts from the reeds and races straight through the open gates.',
   'A herd of deer breaks cover and plunges into the channel.',
   'A boar races past the gate, too frightened to turn on the sentries.'
  ],
  tracks:[
   'A trail of muddy pawprints crosses the road from the {edge} bank.',
   'The mud around the crossing is thick with the prints of great paws.',
   'The patrol found wolf tracks on both banks of the channel.'
  ],
  rust:[
   'A boy fishing by the crossing hauled up a shield thick with rust.',
   'A shield rim, red with rust, has washed up beside the road.',
   'The shallows run red with flakes of rust from a hundred shields.'
  ],
  army:[
   'The watch can hear an army marching beneath the flooded road.',
   'The old muster roll is rattling in its case above the gate.',
   'The watch can hear orders being shouted in a tongue lost for centuries.'
  ],
  banner:[
   'A ragged standard rises from the marsh, still bearing the old king’s colours.',
   'The sentries recognise a torn flag from a painting in the great hall.',
   'A standard thought lost in the marsh has been sighted above the reeds.'
  ],
  roots:[
   'Thorns have swallowed the forest path. Someone has cut a way through.',
   'A torn cloak hangs from a bramble beside the road.',
   'The patrol found a trail of trampled thorns leading to the bridge.'
  ],
  camp:[
   'The tents beside the timber road stand open. The watch fire is cold.',
   'The last patrol found the camp abandoned and supper still in the pot.',
   'Smoke rises from a ring of ashes beside the empty tents.'
  ],
  nets:[
   'The fishing nets are torn to ribbons. The boats have come back empty.',
   'A fisherman found a broken sword tangled in his nets.',
   'The fishing crews have hauled in their nets and taken shelter in the keep.'
  ],
  floodpost:[
   'The water has reached the top mark on the tide post.',
   'The flood gauge has vanished beneath the water. Only the road stays dry.',
   'The marsh is rising. The villagers are moving their stores to the keep.'
  ]
 }
 const signs={
  raiders:[
   'Someone has marked the road to the keep with a crooked crown.',
   'A scout spotted goblins dividing the spoils just beyond the bend.',
   'Small boot prints lead from the trees towards the keep.',
   'The raiders have already taken the outer storehouse.',
   'Strips of stolen cloth mark a trail to the gates.',
   'The goblins have found the road the supply carts use.'
  ],
  court:[
   'The watch has put out every lantern, yet each bend is plainly visible.',
   'A pale glow falls across the road from deep within the wood.',
   'The scouts followed a familiar voice and came back hours late.',
   'The oldest forester recognises the signs and refuses to go back.',
   'Someone beyond the trees is calling the sentries by name.',
   'The horses refuse to take another step towards the bridge.'
  ],
  flood:[
   'The pack has picked up the scent of the fleeing villagers.',
   'A scout counted a dozen wolves before losing sight of the pack.',
   'Fresh tracks run through the shallows towards the keep.',
   'The hounds at the gate have crept beneath the carts.',
   'The pack has driven the last deer out of the marsh.',
   'Something has scattered the herds along the road to the keep.'
  ],
  legion:[
   'The watch captain has ordered the old siege gates closed.',
   'The village elders recognise the colours of a long-dead army.',
   'An old war horn sounds the signal to advance.',
   'The armourer knows those shields. His grandfather made them.',
   'An ancient regiment has answered a summons from beneath the water.',
   'The sentries have heard their own marching song across the water.'
  ],
  mixed:[
   'A scout reports several warbands gathering for an assault on the keep.',
   'Tracks of every shape and size converge on the road to the gates.',
   'The patrol counted three different banners on the approach to the keep.',
   'An unlikely alliance is on the march, drawn by rumours of an empty garrison.',
   'Scouts disagree on who leads the advance. All agree on its destination.',
   'Rival bands have set aside their quarrels for a share of the treasury.',
   'The watch can make out several columns forming up in the distance.',
   'Word has spread that the keep holds the entire district’s winter stores.'
  ]
 }
 const lines={
  raiders:[
   'Shrill whistles echo between the trees, answered by the snarling of wolves.',
   'A goblin strikes a cooking pot. The trees erupt in cheers.',
   'A dozen green faces peer out from behind the same fallen oak.',
   'The first goblin carries a sack big enough for the crown jewels.',
   'A wolf strains at its leash. The goblin holding it digs in both heels.',
   'A crooked blade flashes between the pines, then another and another.',
   'Someone in the undergrowth is trying very hard to stifle a laugh.',
   'A lookout drops from the branches and waves the others forward.',
   'The thorns shake as a line of little helmets pushes through.',
   'The raiders have brought a ladder. Two goblins argue over which end goes up.'
  ],
  court:[
   'Pale lights gather beneath the ancient oaks. One by one, they begin to move.',
   'A procession of wisps winds silently between the trunks.',
   'Each light casts a shadow in a different direction.',
   'A wisp pauses at the roadside, as though waiting for a bow.',
   'A hundred tiny flames lean towards the keep against the wind.',
   'The lights pass through a curtain of cobwebs without breaking a thread.',
   'A bell chimes softly. The drifting lights fall into line.',
   'The nearest flame turns to face the watchtower.',
   'A crown of cold fire hangs for a moment above the path.',
   'Blue sparks drift between the branches, keeping time with unheard music.'
  ],
  flood:[
   'The reeds tremble long before the first howl reaches the keep.',
   'Fresh pawprints cover the mud. There are too many to count.',
   'A lone howl breaks the morning silence. Dozens answer.',
   'Something moves through the shallows, faster than the current.',
   'Wet grey backs rise and fall between the reeds.',
   'The pack leader lowers its head. The others break into a run.',
   'A line of ripples races the length of the bank.',
   'A wolf shakes the water from its coat and tests the air.',
   'The frogs fall silent as the first pair of eyes clears the water.',
   'Mud flies from the road as the pack rounds the bend.'
  ],
  legion:[
   'Rusted shields surface among the reeds. A moment later, they begin to move.',
   'Water pours from empty helmets as the column turns towards the keep.',
   'The sentries hear the steady knock of iron against iron.',
   'A gauntlet rises from the water and signals the advance.',
   'The front rank halts to dress its line. Every visor is sealed with mud.',
   'Reeds caught in the soldiers’ armour sway in perfect time.',
   'A drum beats beneath the water. The ranks step forward together.',
   'The old stones ring under the weight of a hundred iron boots.',
   'A sodden standard unfurls in the still air above the column.',
   'The soldiers march out of the marsh without stopping to draw breath.'
  ]
 }
 // Shuffle each group independently in blocks of UTC days. No player history
 // is needed, so practice, new devices and returning players agree.
 function pick(day,list,key){
  function shuffle(block){
   const random=GameMap.seed(Math.imul(block^key,0x9e3779b1))
   const items=list.slice()
   for(let i=items.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
   }
   return items
  }
  const block=Math.floor(day/list.length),index=day-block*list.length
  const items=shuffle(block)
  // Swap the first two entries if the last day of the previous block repeats.
  if(index<2&&items[0]===shuffle(block-1).at(-1))return items[1-index]
  return items[index]
 }
 const clues={
  goblin:['Small boot prints circle the empty supply carts.','A crooked crown has been scratched into the gate.'],
  wolf:['The dogs have fallen silent. A howl carries down the road.','Fresh paw prints follow the patrol’s tracks.'],
  guard:['Iron rings against iron beyond the bend.','A line of deep boot prints runs straight through the mud.'],
  wisp:['Cold lights drift against the wind.','The lanterns are out, but the road still glows.'],
  bat:['A flutter of wings blots out the stars.','Something stirs beneath the eaves at dusk.'],
  ogre:['Each distant footfall shakes loose a little mortar.','A handprint spans the width of the gatehouse door.']
 }
 function describe(g){
  if(g.generatorVersion===4){
   const place=pick(g.day,places[g.family],1).replace('{edge}',g.entrances[0].edge+'ern')
   const hint=pick(g.day,clues[g.lead??g.population[0]],2)
   return g.lead?{story:place,line:hint}:{story:place+' '+hint,line:''}
  }
  const family=g.family||'classic',edge=g.entrances[0].edge||'west'
  const threat=Object.hasOwn(signs,g.encounter)?g.encounter:'mixed'
  const opening=pick(g.day,themes[g.theme]??places[family],1)
  const place=opening.replace('{edge}',edge+'ern')
  return {story:place+' '+pick(g.day,signs[threat],2),
   line:lines[threat]?pick(g.day,lines[threat],3):''}
 }
 return {describe}
})()
