/**
 * How well a Wikidata P31 class says what a place is. A place often has several classes:
 * "monastery" next to "heritage site", "cave" next to "natural monument". The card should
 * show the one that names the thing, not its protection status.
 *
 *   0  specific: monastery, fortress, cave, war memorial (anything not listed below)
 *   1  broad: true, but a more specific class says more (building, monument, natural monument)
 *   2  status: says the place is protected or notable, not what it is (heritage site, cultural property)
 *   3  wrong: a class that does not describe a place at all (a tree species, a historical era)
 */
const BROAD = new Set([
  'Q41176', // building
  'Q811979', // built structure
  'Q35112127', // historic building
  'Q5773747', // historic house
  'Q4989906', // monument
  'Q5003624', // memorial
  'Q44539', // temple
  'Q1370598', // structure of worship
  'Q24398318', // religious building
  'Q12910132', // religious object
  'Q486972', // human settlement
  'Q3257686', // locality
  'Q1497375', // architectural ensemble
  'Q1497364', // building complex
  'Q18247357', // group of structures or buildings
  'Q23790', // natural monument (a protection category in Serbia)
  'Q179049', // nature reserve
  'Q25457694', // outstanding natural landscape
  'Q25457693', // protected habitat of Serbia
]);

const STATUS = new Set([
  'Q358', // heritage site
  'Q2065736', // cultural property
  'Q1081138', // historic site
  'Q210272', // cultural heritage
  'Q811165', // architectural heritage monument
  'Q3370018', // Cultural Heritage of Serbia
  'Q3323432', // Immovable Cultural Heritage of Great Importance
  'Q3323436', // Immovable Cultural Heritage of Exceptional Importance
  'Q3323469', // Monument of Culture
  'Q3485476', // Archaeological Site (the protection category)
  'Q84015776', // historic landmark
  'Q12752038', // Memorial places
  'Q1354775', // memory space
  'Q5773555', // Historic Landmark of Exceptional Importance
  'Q473972', // protected area
  'Q386426', // natural heritage
  'Q21013138', // geoheritage
  'Q3152824', // cultural institution
  'Q4406616', // concrete object
  'Q618123', // geographical feature
  'Q28822032', // cadastral municipality of Serbia
]);

const WRONG = new Set([
  'Q12004', // Quercus (a genus, on oak trees)
  'Q157277', // Turkey oak (a species)
  'Q110766621', // Ficus elastica 'Robusta'
  'Q134267', // plant stem
  'Q623429', // Reconstruction Era
  'Q708676', // charitable organization (the body, not its building)
  'Q96888669', // academic publisher
  'Q144334', // printing press (the machine, on a printing house)
  'Q258313', // pantry (on wine cellars)
]);

export function typeRank(qid: string): 0 | 1 | 2 | 3 {
  if (WRONG.has(qid)) return 3;
  if (STATUS.has(qid)) return 2;
  if (BROAD.has(qid)) return 1;
  return 0;
}

/**
 * Serbian labels used in place of Wikidata's: for specific classes that have none there, so
 * the card can show them in Serbian instead of falling back to a vaguer class, and for a few
 * whose Serbian label says something else.
 */
export const SR_LABEL: Record<string, string> = {
  Q16560: 'палата', // palace (labelled "сарај", an Ottoman palace)
  Q443767: 'официрски дом', // wardroom (labelled "менза", a canteen)
  Q1785071: 'утврђење', // fort
  Q7452874: 'манастир', // Serbian Orthodox monastery
  Q34545040: 'црква', // Serbian Orthodox church
  Q89335587: 'ставропигијални манастир', // Stauropegic monastery
  Q1701174: 'рушевине манастира', // monastery ruins
  Q17485079: 'рушевине цркве', // church ruin
  Q64732764: 'пећинска црква', // cave church
  Q744296: 'дрвена црква', // wooden church
  Q56242215: 'католичка катедрала', // Catholic cathedral
  Q255595: 'костурница', // ossuary
  Q381885: 'гробница', // tomb
  Q203443: 'надгробни споменик', // tombstone
  Q17156398: 'камени крст', // stone cross
  Q16052426: 'кула од лобања', // skull tower
  Q123223970: 'римски натпис', // Ancient Roman inscription
  Q659396: 'споменик коњанику', // equestrian statue
  Q3476533: 'монументална скулптура', // monumental sculpture
  Q12327290: 'спомен-парк', // memorial park
  Q1541043: 'споменик незнаном јунаку', // tomb of the unknown soldier
  Q53536964: 'краљевски двор', // royal palace
  Q1365179: 'вила', // private mansion
  Q2312233: 'замак', // spur castle
  Q24699794: 'зграда музеја', // museum building
  Q4828724: 'музеј ваздухопловства', // aviation museum
  Q7138926: 'зграда скупштине', // parliament building
  Q11755880: 'стамбена зграда', // residential building
  Q14276458: 'лучни мост', // deck arch bridge
  Q11486300: 'некадашњи мост', // former bridge
  Q105731: 'преводница', // lock
  Q580499: 'капела', // oratory
  Q1195942: 'ватрогасни дом', // fire station
  Q55485: 'железничка станица', // dead-end railway station
  Q1406904: 'железничка станица', // inter-city rail station
  Q4663385: 'некадашња железничка станица', // former railway station
  Q18543139: 'главна железничка станица', // central station
  Q22808404: 'железничка станица', // station located on surface
  Q65227640: 'железничка станица', // staff halt
  Q35054: 'пошта', // post office
  Q718955: 'парно купатило', // steambath
  Q154250: 'механа', // tavern
  Q8719053: 'концертна дворана', // music venue
  Q1763828: 'вишенаменска дворана', // multi-purpose hall
  Q1378975: 'конгресни центар', // convention center
  Q967098: 'гимназија', // grammar school
  Q3277069: 'свиларница', // magnanery
  Q26791288: 'соколски дом', // Sokol house
  Q811534: 'знаменито стабло', // remarkable tree
  Q7338349: 'речни предео', // riverscape
  Q61760621: 'група споменика', // group of monuments
};
