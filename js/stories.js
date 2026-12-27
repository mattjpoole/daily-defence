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
   'A banner lost in the last siege flies over the marsh again.',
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
 function describe(g){
  const family=g.family||'classic',edge=g.entrances[0].edge||'west'
  const threat=Object.hasOwn(signs,g.encounter)?g.encounter:'mixed'
  const place=pick(g.day,places[family],1).replace('{edge}',edge+'ern')
  return {story:place+' '+pick(g.day,signs[threat],2),
   line:lines[threat]?pick(g.day,lines[threat],3):''}
 }
 return {describe}
})()
