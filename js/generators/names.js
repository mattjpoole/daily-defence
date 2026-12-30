// Generator v3 names the finished battlefield using its own random streams.
const BattlefieldNames=(()=>{
 const roots={
  highlands:['Dunbrae','Kinloch','Greyfell','Strathmore','Blackcraig','Rowanburn','Cairnmore','Foxbrae',
   'Red Deer','Ben Alder','Dunmore','Ardwick','Glenroy','Falcon’s','Kingswell','Torran','White Hart','Dalmore'],
  woodland:['Pinewatch','Briarwood','Oakheart','Elderwood','Greenvale','Thornfield','Ravenswood',
   'Silverleaf','Ashenpine','Kingswood','Redoak','Fernwood','Foxglove','Oakenshade','Rowanwood',
   'Hazelwood','Hawthorn','Wildrose','Alderbrook','Birchwood','Stagwood','Copperleaf','Elmstead','Highpine'],
  marshlands:['Blackwater','Lanternmere','Hollowfen','Reedwatch','Mossveil','Stillwater','Greyfen',
   'Wispwood','Mirelight','Duskpool','Reedmere','Sedgewick','Egretfen','Farwater','Willowmere',
   'Saltreed','Heronmere','Mistfall','Rushwater','Siltbank','Lowfen','Otterwick','Greymere','Fenwick']
 }
 const endings={
  moor:['Moor','Heath','Moss','Commons'],
  glen:['Glen','Vale','Hollow','Burn'],
  switchback:['Pass','Ascent','Crags','Heights'],
  classic:['Trail','Path','Ride','Track'],
  clearing:['Clearing','Glade','Meadow','Green'],
  edge:['Edge','Verge','Boundary','Fringe'],
  causeway:['Causeway','Walk','Way','Isles'],
  longroad:['Long Road','Reach','Run','Mile'],
  choke:['Narrows','Pass','Gate','Gap']
 }
 // The theme also selects the story opening. Only offer titles appropriate
 // to this biome, layout or encounter, even when the player overrides a seed.
 const atmosphere={
  highlands:{
   trade:['The Drovers’ Road','The Old Wool Market','The Toll Stone','The King’s Mile'],
   frontier:['The Last Croft','The Border Watch','The Lone Beacon','The Broken Dyke']
  },
  moor:{heather:['The Purple Moor','The Heather Road','The Windward Stones']},
  glen:{valley:['The Sheltered Glen','The Valley of Gold','The Two Passes']},
  switchback:{ridge:['The Crooked Stair','The Eagle’s Perch','The High Traverse']},
  woodland:{
   trees:['The Whispering Pines','The Crooked Oak','The Hollow Tree','The Oldest Oak'],
   timber:['The Old Timber Road','The Forester’s Way','The Sawmill Trail'],
   crown:['The King’s Crossing','The Royal Hunt','The Crown Road'],
   birds:['The Rookery','The Raven Tree','A Murder of Crows'],
   mill:['The Silent Mill','The Miller’s Bridge','The Waterwheel'],
   roots:['The Tangled Path','The Bramble Way','The Thorn Hedge'],
   camp:['The Cold Camp','The Last Campfire','The Empty Tents']
  },
  marshlands:{
   reeds:['The Silent Reeds','The Weeping Marsh','The Reed Beds'],
   ferry:['The Last Ferry','The Empty Boat','Ferryman’s Rest'],
   bells:['The Sunken Bell','The Bell Marsh','The Lost Chapel'],
   mist:['The Grey Veil','The Sea of Mist','The Vanishing Road'],
   nets:['The Torn Nets','The Fisher’s Path','The Empty Creels'],
   floodpost:['The High Water Mark','The Rising Tide','The Tide Post']
  },
  causeway:{stones:['The Sunken Road','The Old Causeway','The Drowned Stones']},
  longroad:{mile:['The Last Milestone','The Long Walk','The Forgotten Road']},
  choke:{toll:['The Toll Gate','The Penny Pass','The Tollkeeper’s Gate']}
 }
 const encounters={
  awakening:{circle:['The Empty Circle','The Walking Stones','The Missing Cairn']},
  reivers:{raid:['The Stolen Herd','The Red Beacon','The Hoofbeat Trail']},
  raiders:{
   wagon:['The Broken Wagon','The Missing Cart','Wainwright’s Bend'],
   thieves:['Cutpurse Bend','The Thieves’ Road','Brigand’s Bridge'],
   ambush:['The Snare','The Hidden Bow','Outlaw’s Trail']
  },
  court:{
   moon:['Moonlit Crossing','The Silver Path','Moonrise Wood'],
   lights:['The Dancing Lights','Lantern’s End','Wispwood Hollow'],
   enchantment:['The Enchanted Grove','The Lost Hour','The Endless Trail']
  },
  flood:{
   howl:['Howling Marsh','The Midnight Chorus','Wolfcall Fen'],
   hunt:['The Hunting Ground','The Last Stag','Stag’s End'],
   tracks:['Fangmere Crossing','Wolfwater Trail','The Pawprint Path']
  },
  legion:{
   rust:['Rustwater Crossing','The Iron Road','The Rusted Shield'],
   army:['The Forgotten March','The Silent Regiment','The Drowned Road'],
   banner:['The Fallen Standard','The Tattered Flag','The Lost Colours']
  }
 }
 function select(map,stream){
  const {biome,family,encounter,terrain,routes}=map
  const named=encounters[encounter]
  const roll=stream('title/style').int(1,named?100:85)
  if(roll<=60){
   const suffixes=endings[family].slice()
   if(terrain.bridges?.length||terrain.crossings?.length)suffixes.push('Crossing','Bridge')
   if(routes[0].length>=7)suffixes.push('Bend')
   const root=stream('title/root').pick(roots[biome])
   return {name:root+' '+stream('title/ending').pick(suffixes),nameStyle:'geographical'}
  }
  const themed=roll>85
  const pool=themed?named:{...atmosphere[biome],...atmosphere[family]}
  if(!themed&&(family==='clearing'||family==='edge')){
   delete pool.mill
   pool.crown=['The Royal Hunt','The Crown Road']
  }
  const theme=stream('title/theme').pick(Object.keys(pool))
  return {name:stream('title/wording').pick(pool[theme]),theme,
   nameStyle:themed?'encounter':'atmospheric'}
 }
 return {select}
})()
