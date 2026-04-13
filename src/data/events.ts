import type { HistoricalEvent } from '../types';

export const HISTORICAL_EVENTS: HistoricalEvent[] = [
  // ── Volcanic ──────────────────────────────────────────────────────────────
  {
    id: 'mt-st-helens-1980',
    name: 'Mt. St. Helens Eruption',
    shortName: 'St. Helens',
    date: '1980-05-18',
    category: 'volcanic',
    location: { lat: 46.1912, lon: -122.1944 },
    bbox: { north: 46.35, south: 46.05, east: -121.95, west: -122.45 },
    description:
      'The deadliest and most economically destructive volcanic event in US history. A magnitude 5.1 earthquake triggered the largest landslide ever recorded, exposing a magma chamber and causing a lateral blast that flattened 230 square miles of forest.',
    impact:
      '57 people killed, 200 homes destroyed, 47 bridges damaged. The summit dropped 1,314 ft and the north flank collapsed completely, releasing energy equivalent to 27,000 atomic bombs.',
  },
  {
    id: 'mt-pinatubo-1991',
    name: 'Mt. Pinatubo Eruption',
    shortName: 'Pinatubo',
    date: '1991-06-15',
    category: 'volcanic',
    location: { lat: 15.1429, lon: 120.3496 },
    bbox: { north: 15.35, south: 14.95, east: 120.55, west: 120.15 },
    description:
      'The second-largest volcanic eruption of the 20th century. Pinatubo ejected 10 km³ of material and sent a 35-km-high eruption column into the stratosphere, cooling global temperatures by 0.5°C for two years.',
    impact:
      '800+ people killed, 100,000 homes destroyed, global climate effects. Clark Air Base was buried under metres of ash, permanently closing the facility.',
  },
  {
    id: 'krakatoa-1883',
    name: 'Krakatoa Eruption',
    shortName: 'Krakatoa',
    date: '1883-08-27',
    category: 'volcanic',
    location: { lat: -6.102, lon: 105.423 },
    bbox: { north: -5.8, south: -6.4, east: 105.7, west: 105.1 },
    description:
      'One of the deadliest volcanic events in recorded history. The eruption destroyed most of the island of Krakatoa and generated tsunamis up to 30 metres tall. The sound was heard 4,800 km away in Australia.',
    impact:
      '36,000 people killed, primarily by tsunamis. The eruption caused a global temperature drop of 1.2°C and vivid red sunsets worldwide for years.',
  },

  // ── Hurricane / Tropical Storm ────────────────────────────────────────────
  {
    id: 'hurricane-katrina-2005',
    name: 'Hurricane Katrina',
    shortName: 'Katrina',
    date: '2005-08-29',
    category: 'hurricane',
    location: { lat: 29.9511, lon: -90.0715 },
    bbox: { north: 30.25, south: 29.6, east: -89.6, west: -90.4 },
    description:
      'The costliest natural disaster in US history at the time. Katrina made landfall as a Category 3 hurricane. Catastrophic levee failures flooded 80% of New Orleans, displacing over one million people in the Gulf Coast region.',
    impact:
      '1,833 people killed, $125 billion in damage. Much of New Orleans remained flooded for weeks. The disaster exposed critical failures in emergency preparedness and infrastructure.',
  },
  {
    id: 'hurricane-maria-2017',
    name: 'Hurricane Maria',
    shortName: 'Maria',
    date: '2017-09-20',
    category: 'hurricane',
    location: { lat: 18.2208, lon: -66.5901 },
    bbox: { north: 18.5, south: 17.9, east: -65.6, west: -67.3 },
    description:
      'A Category 4 hurricane that caused catastrophic damage to Puerto Rico, destroying most of the island\'s power grid and causing the longest blackout in US history. The storm made a direct hit on the island\'s entire territory.',
    impact:
      '2,975 estimated deaths, $91.6 billion in damage. Puerto Rico\'s power grid took 11 months to fully restore. An estimated 130,000 Puerto Ricans left for the US mainland.',
  },
  {
    id: 'hurricane-andrew-1992',
    name: 'Hurricane Andrew',
    shortName: 'Andrew',
    date: '1992-08-24',
    category: 'hurricane',
    location: { lat: 25.5516, lon: -80.4139 },
    bbox: { north: 25.9, south: 25.2, east: -80.1, west: -80.9 },
    description:
      'One of the most destructive Atlantic hurricanes. Andrew struck southern Florida as a Category 5 storm with winds of 165 mph, essentially destroying the city of Homestead and the nearby Homestead Air Force Base.',
    impact:
      '65 people killed, $27.3 billion in damage. Over 175,000 people left homeless. Prompted major reforms in building codes and emergency management in Florida.',
  },

  // ── Flood ─────────────────────────────────────────────────────────────────
  {
    id: 'missoula-floods',
    name: 'Missoula / Channeled Scablands Floods',
    shortName: 'Missoula Floods',
    date: '~13000 BCE',
    category: 'flood',
    location: { lat: 47.5, lon: -119.0 },
    bbox: { north: 48.5, south: 46.5, east: -117.0, west: -121.0 },
    description:
      'A series of catastrophic glacial outburst floods that swept across eastern Washington at the end of the last Ice Age, when the ice dam holding Glacial Lake Missoula repeatedly broke. Flow rates exceeded all modern rivers combined.',
    impact:
      'Carved the Channeled Scablands — thousands of square miles of bare basalt, coulees, and dry waterfalls. Grand Coulee was carved in days. Permanent reshaping of an entire region\'s landscape.',
  },
  {
    id: 'great-mississippi-flood-1927',
    name: 'Great Mississippi Flood of 1927',
    shortName: 'Miss. Flood 1927',
    date: '1927-04-15',
    category: 'flood',
    location: { lat: 32.3668, lon: -90.2148 },
    bbox: { north: 35.0, south: 29.5, east: -88.5, west: -92.0 },
    description:
      'The most destructive river flood in American history. After months of heavy rain, the Mississippi River and its tributaries breached levees in 145 places and covered 27,000 square miles in water up to 30 feet deep.',
    impact:
      '246 people killed, 700,000 displaced — mostly Black sharecroppers in the Delta. The disaster led to the Flood Control Act of 1928 and a complete federal takeover of flood management.',
  },

  // ── Drought ───────────────────────────────────────────────────────────────
  {
    id: 'dust-bowl-1930s',
    name: 'Dust Bowl',
    shortName: 'Dust Bowl',
    date: '1930-01-01',
    category: 'drought',
    location: { lat: 36.5, lon: -100.5 },
    bbox: { north: 40.0, south: 33.0, east: -97.0, west: -105.0 },
    description:
      'A decade-long drought combined with decades of poor farming practices turned the Great Plains into a dust desert. Massive "black blizzards" — dust storms hundreds of miles wide — buried farms, livestock, and entire towns.',
    impact:
      '3.5 million people displaced (the "Okies"), millions of acres of farmland rendered barren. Triggered the largest internal migration in US history and inspired John Steinbeck\'s The Grapes of Wrath.',
  },

  // ── Earthquake ────────────────────────────────────────────────────────────
  {
    id: 'san-francisco-earthquake-1906',
    name: 'San Francisco Earthquake',
    shortName: 'SF Earthquake',
    date: '1906-04-18',
    category: 'earthquake',
    location: { lat: 37.7749, lon: -122.4194 },
    bbox: { north: 37.95, south: 37.6, east: -122.2, west: -122.65 },
    description:
      'A magnitude 7.9 earthquake ruptured 477 km of the San Andreas Fault and devastated San Francisco. The resulting fires burned for three days and destroyed 25,000 buildings.',
    impact:
      '3,000+ people killed, 225,000 left homeless — half the city\'s population. $8–10 billion in today\'s dollars. The event fundamentally shaped seismic building codes worldwide.',
  },
  {
    id: 'haiti-earthquake-2010',
    name: 'Haiti Earthquake',
    shortName: 'Haiti EQ',
    date: '2010-01-12',
    category: 'earthquake',
    location: { lat: 18.5432, lon: -72.3395 },
    bbox: { north: 18.75, south: 18.3, east: -72.0, west: -72.7 },
    description:
      'A magnitude 7.0 earthquake struck 25 km west of Port-au-Prince. The shallow fault rupture combined with the city\'s dense and poorly constructed buildings led to catastrophic structural collapse.',
    impact:
      'Estimated 100,000–300,000 people killed, 1.5 million displaced. The National Palace, Parliament, and Cathedral were destroyed. One of the worst humanitarian disasters in the Western Hemisphere.',
  },
  {
    id: 'tohoku-2011',
    name: 'Tōhoku Earthquake & Tsunami',
    shortName: 'Tōhoku',
    date: '2011-03-11',
    category: 'tsunami',
    location: { lat: 38.2975, lon: 142.3729 },
    bbox: { north: 40.0, south: 36.5, east: 144.0, west: 140.5 },
    description:
      'The most powerful earthquake ever recorded in Japan (Mw 9.1) generated a massive tsunami with waves up to 40.5 metres. The disaster triggered three nuclear meltdowns at Fukushima Daiichi.',
    impact:
      '15,899 killed, 2,527 missing, 6,157 injured. Entire coastal towns were obliterated. Fukushima nuclear exclusion zone remains partially closed. $360 billion in damage.',
  },

  // ── Glacial ───────────────────────────────────────────────────────────────
  {
    id: 'glacier-retreat-rainier',
    name: 'Mt. Rainier Glacier Retreat',
    shortName: 'Rainier Glaciers',
    date: '1900-01-01',
    category: 'glacial',
    location: { lat: 46.8523, lon: -121.7603 },
    bbox: { north: 47.0, south: 46.7, east: -121.5, west: -122.05 },
    description:
      'Mt. Rainier hosts 26 named glaciers — the largest glacial system in the contiguous US. Since 1900, the mountain\'s glaciers have lost roughly 25% of their area as global temperatures have risen, reshaping the summit and altering downstream hydrology.',
    impact:
      'Diminished summer streamflow for communities downstream. Increased lahar risk as permafrost thaws. A visible, measurable signal of long-term climate change in the Pacific Northwest.',
  },
  {
    id: 'greenland-ice-sheet',
    name: 'Greenland Ice Sheet Melt',
    shortName: 'Greenland',
    date: '1979-01-01',
    category: 'glacial',
    location: { lat: 72.0, lon: -40.0 },
    bbox: { north: 84.0, south: 60.0, east: -15.0, west: -65.0 },
    description:
      'Greenland\'s ice sheet holds enough water to raise global sea levels by 7.2 metres. Since satellite monitoring began in 1979, the sheet has lost an accelerating amount of mass, with record melt events occurring in 2012 and 2019.',
    impact:
      'Currently contributing ~0.8 mm/year to global sea level rise. Models suggest a tipping point beyond which full melt becomes inevitable. Threatens coastal cities worldwide on centennial timescales.',
  },

  // ── Wildfire ─────────────────────────────────────────────────────────────
  {
    id: 'camp-fire-2018',
    name: 'Camp Fire — Paradise, CA',
    shortName: 'Camp Fire',
    date: '2018-11-08',
    category: 'wildfire',
    location: { lat: 39.7596, lon: -121.6219 },
    bbox: { north: 39.95, south: 39.55, east: -121.35, west: -121.85 },
    description:
      'The deadliest and most destructive wildfire in California history. Driven by extreme winds and drought conditions, the Camp Fire reached the town of Paradise in under 90 minutes, giving residents little time to evacuate.',
    impact:
      '85 people killed, 18,804 structures destroyed, the entire town of Paradise (27,000 people) virtually wiped off the map. $16.5 billion in damages.',
  },
  {
    id: 'australian-bushfires-2019',
    name: 'Australian Black Summer Fires',
    shortName: 'Black Summer',
    date: '2019-09-01',
    category: 'wildfire',
    location: { lat: -33.8688, lon: 151.2093 },
    bbox: { north: -28.0, south: -38.0, east: 154.0, west: 147.0 },
    description:
      'An unprecedented bushfire season burned 18.6 million hectares across southeastern Australia — an area larger than Cambodia — fueled by record heat and drought. Smoke blanketed major cities for months.',
    impact:
      '33 people killed directly, an estimated 3 billion animals killed or displaced. $4.4 billion AUD in economic damage. A watershed moment in public understanding of climate-driven fire risk.',
  },

  // ── Blizzard ─────────────────────────────────────────────────────────────
  {
    id: 'blizzard-1978',
    name: 'Great Blizzard of 1978',
    shortName: 'Blizzard \'78',
    date: '1978-02-06',
    category: 'blizzard',
    location: { lat: 41.4993, lon: -81.6944 },
    bbox: { north: 42.5, south: 40.5, east: -80.5, west: -83.5 },
    description:
      'A catastrophic nor\'easter that paralyzed New England and the Great Lakes region. Winds up to 100 mph combined with 50+ inches of snow created drifts 15 feet tall, burying highways and stranding hundreds of motorists.',
    impact:
      '100+ people killed, thousands stranded on highways for days. Massachusetts declared a state of emergency and banned driving. Triggered massive investments in snow emergency planning.',
  },

  // ── Tornado ───────────────────────────────────────────────────────────────
  {
    id: 'joplin-tornado-2011',
    name: 'Joplin Tornado',
    shortName: 'Joplin EF5',
    date: '2011-05-22',
    category: 'tornado',
    location: { lat: 37.0842, lon: -94.5133 },
    bbox: { north: 37.2, south: 36.95, east: -94.35, west: -94.65 },
    description:
      'The deadliest single tornado in the US since 1947. This EF5 tornado was 1 mile wide at its peak and carved a 22-mile path through Joplin, Missouri, destroying entire neighborhoods in seconds.',
    impact:
      '158 people killed, 1,000+ injured, 7,500 homes and businesses destroyed. St. John\'s Regional Medical Center was devastated mid-operation. $2.8 billion in damage.',
  },
];

export const DEFAULT_EVENT_ID = 'mt-st-helens-1980';

export function getEventById(id: string): HistoricalEvent | undefined {
  return HISTORICAL_EVENTS.find((e) => e.id === id);
}

export const CATEGORY_LABELS: Record<string, string> = {
  volcanic: 'Volcanic',
  hurricane: 'Hurricane',
  flood: 'Flood',
  earthquake: 'Earthquake',
  drought: 'Drought',
  wildfire: 'Wildfire',
  glacial: 'Glacial',
  tornado: 'Tornado',
  tsunami: 'Tsunami',
  blizzard: 'Blizzard',
};

export const CATEGORY_COLORS: Record<string, string> = {
  volcanic: '#ff6b35',
  hurricane: '#4a9eff',
  flood: '#36b5ff',
  earthquake: '#e8b84b',
  drought: '#c4802a',
  wildfire: '#ff4444',
  glacial: '#a8d8f0',
  tornado: '#b085f5',
  tsunami: '#2dd4bf',
  blizzard: '#e2e8f0',
};
