// ─────────────────────────────────────────────────────────────
//  All site copy and data lives here. Swap anything in this file
//  and the layout follows. Images live in public/img/. Any `ph` without `src`
//  falls back to a placeholder gradient.
// ─────────────────────────────────────────────────────────────

export type Tone = 'night' | 'dusk' | 'desert' | 'snow' | 'sea' | 'people' | 'red' | 'city'
/** an image: `src` is the picture, `tone` + `label` the placeholder used when there is no `src` */
export interface PhSpec { tone: Tone; label: string; src?: string }
export type StatementToken = string | { img: PhSpec } | { count: number; unit: string }
export interface Sky {
  id: string; name: string; country: string; coords: string
  bortle: number; sqm: number; alt: number; nights: number
  season: string; text: string; ph: PhSpec; seed: number
}
export interface Step { n: string; title: string; ph: PhSpec; text: string }
export interface Note { q: string; who: string; from: string; site: string; month: string; year: string }
export interface Departure { start: string; end: string; site: string; seats: number; price: string }

export const brand = {
  name: 'Umbra',
  mark: '◐',
  email: 'night@umbra.example',
  cta: 'Reserve a night',
}

export const nav = [
  { label: 'Why', href: '#why' },
  { label: 'Skies', href: '#skies' },
  { label: 'The week', href: '#week' },
  { label: 'Departures', href: '#departures' },
]

export const loader = {
  from: 9,
  to: 1,
  caption: 'Bortle class',
  line: 'Switching off the city',
}

export const hero = {
  titleTop: 'See the',
  titleBottom: 'whole sky',
  body: 'Field residencies in the last certified dark-sky reserves. Twelve guests, two astronomers, no streetlights for a hundred kilometres.',
  scrollHint: 'Scroll to explore',
}

export const why: { statement: StatementToken[]; scatterIntro: string; scatterBody: string; photos: PhSpec[] } = {
  // strings are words, {img} drops an inline picture, {count} rolls a number
  statement: [
    'Four in five people live under a sky too bright for the Milky Way.',
    { img: { tone: 'city', label: 'City glow', src: 'img/city-glow.webp' } },
    'So we drive until the map turns black,',
    { count: 1284, unit: 'km' },
    'past the last streetlight.',
  ],
  scatterIntro: 'Every guest gets a film camera with a single roll. ',
  scatterBody: 'Nobody shoots the stars on it. They shoot each other, in the red light, at three in the morning. These are some of those frames.',
  photos: [
    { tone: 'red', label: 'Red torch, tent', src: 'img/frame-red-torch.webp' },
    { tone: 'dusk', label: 'Last light, ridge', src: 'img/frame-ridge.webp' },
    { tone: 'people', label: 'Tea at 03:00', src: 'img/frame-tea.webp' },
    { tone: 'night', label: 'Tripods', src: 'img/frame-tripods.webp' },
    { tone: 'desert', label: 'Salt flat', src: 'img/frame-salt-flat.webp' },
    { tone: 'people', label: 'Blankets', src: 'img/frame-blankets.webp' },
    { tone: 'dusk', label: 'Van, blue hour', src: 'img/frame-van.webp' },
    { tone: 'red', label: 'Logbook', src: 'img/frame-logbook.webp' },
    { tone: 'night', label: 'Dome open', src: 'img/frame-dome.webp' },
    { tone: 'snow', label: 'Frost on lens', src: 'img/frame-frost.webp' },
  ],
}

export const skies: { title: [string, string]; list: Sky[] } = {
  title: ['Five skies', 'still dark'],
  list: [
    {
      id: 'atacama',
      name: 'Atacama',
      country: 'Chile',
      coords: '22.91° S · 68.20° W',
      bortle: 1, sqm: 22.0, alt: 2400, nights: 7,
      season: 'April — September',
      text: 'High desert, almost no water in the air. The Magellanic Clouds rise before midnight and the zodiacal light is bright enough to cast a glow on the sand.',
      ph: { tone: 'desert', label: 'Atacama plateau at night', src: 'img/sky-atacama.webp' },
      seed: 11,
    },
    {
      id: 'namibrand',
      name: 'NamibRand',
      country: 'Namibia',
      coords: '24.95° S · 16.00° E',
      bortle: 1, sqm: 22.0, alt: 1000, nights: 7,
      season: 'May — September',
      text: 'Red dunes and fairy circles under one of the darkest skies ever measured. Nights are silent enough to hear the sand cool.',
      ph: { tone: 'dusk', label: 'Dunes under star trails', src: 'img/sky-namibrand.webp' },
      seed: 23,
    },
    {
      id: 'aoraki',
      name: 'Aoraki Mackenzie',
      country: 'New Zealand',
      coords: '44.00° S · 170.48° E',
      bortle: 2, sqm: 21.7, alt: 710, nights: 6,
      season: 'May — August',
      text: 'Winter skies over glacial lakes. Southern aurora on the good nights, the galactic core overhead on all of them.',
      ph: { tone: 'snow', label: 'Lake and peaks at night', src: 'img/sky-aoraki.webp' },
      seed: 37,
    },
    {
      id: 'lapalma',
      name: 'La Palma',
      country: 'Canary Islands',
      coords: '28.76° N · 17.89° W',
      bortle: 2, sqm: 21.8, alt: 2396, nights: 5,
      season: 'June — September',
      text: 'Above the cloud sea, next to the island’s research telescopes. The island has protected its sky by law since 1988.',
      ph: { tone: 'sea', label: 'Domes above the cloud sea', src: 'img/sky-lapalma.webp' },
      seed: 41,
    },
    {
      id: 'jasper',
      name: 'Jasper',
      country: 'Canada',
      coords: '52.87° N · 118.08° W',
      bortle: 2, sqm: 21.6, alt: 1060, nights: 6,
      season: 'October — March',
      text: 'Long northern nights, frozen lakes and the best chance of aurora on the list. Bring the warm boots.',
      ph: { tone: 'night', label: 'Frozen lake, aurora', src: 'img/sky-jasper.webp' },
      seed: 53,
    },
  ],
}

export const week: { title: string; titleEm: string; steps: Step[] } = {
  title: 'From dusk to',
  titleEm: 'first light',
  steps: [
    { n: '01', title: 'Arrive at dusk', ph: { tone: 'dusk', label: 'Van on a dirt road at dusk', src: 'img/week-01.webp' }, text: 'We meet at the nearest airport and drive out while the sun is still up. You see the site once in daylight, then never again until the last morning.' },
    { n: '02', title: 'Twenty minutes of nothing', ph: { tone: 'red', label: 'An eye adjusting to the dark', src: 'img/week-02.webp' }, text: 'No screens, no torches. Your eyes need about twenty minutes to adapt to the dark. After that, the sky looks like a different sky.' },
    { n: '03', title: 'First light', ph: { tone: 'night', label: 'Dome open, telescope', src: 'img/week-03.webp' }, text: 'Night two, the dome opens. Our astronomers walk you through the 16-inch telescope until you can find things on your own.' },
    { n: '04', title: 'Learn to keep it', ph: { tone: 'people', label: 'Camera on a star tracker', src: 'img/week-04.webp' }, text: 'Long exposures, star trackers, stacking. You leave with your own photographs of the night, not ours.' },
    { n: '05', title: 'The long night', ph: { tone: 'desert', label: 'Star trails over the ridge at dawn', src: 'img/week-05.webp' }, text: 'The last night stays up until dawn. One exposure runs from sunset to sunrise. We print it and post it to you.' },
  ],
}

export const notes: { title: string; hint: string; caption: string; list: Note[] } = {
  title: 'In their own words',
  hint: 'Scroll, drag or use the arrow keys',
  caption: 'Every guest draws the sky they saw on the last night. These are some of those pages.',
  list: [
    { q: 'I cried at the Milky Way and nobody made it weird.', who: 'Inês', from: 'Lisbon', site: 'Atacama', month: 'Mar', year: '2026' },
    { q: 'I didn’t know the sky had texture. It looks like dust on velvet.', who: 'Tom', from: 'Leeds', site: 'La Palma', month: 'Aug', year: '2025' },
    { q: 'Twenty minutes in the dark felt like an hour. Then it felt like nothing at all.', who: 'Aiko', from: 'Osaka', site: 'NamibRand', month: 'May', year: '2026' },
    { q: 'My kids think I went to space. I’m not correcting them.', who: 'Marcus', from: 'Chicago', site: 'Jasper', month: 'Jan', year: '2026' },
    { q: 'I came for photographs and left with a notebook full of drawings.', who: 'Lena', from: 'Berlin', site: 'Aoraki Mackenzie', month: 'Jun', year: '2025' },
    { q: 'You hear the sand cool down. I still can’t explain that sound.', who: 'Kofi', from: 'Accra', site: 'NamibRand', month: 'Sep', year: '2025' },
    { q: 'The long exposure is on my wall now. It’s the whole week in one frame.', who: 'Sara', from: 'Madrid', site: 'Atacama', month: 'Jul', year: '2024' },
    { q: 'Saturn through the scope. I said a word I won’t repeat here.', who: 'Dev', from: 'Pune', site: 'La Palma', month: 'Jul', year: '2025' },
    { q: 'Twelve strangers in red light become friends fast.', who: 'Noor', from: 'Amman', site: 'Atacama', month: 'Apr', year: '2026' },
    { q: 'Coming home, the city sky looked like a ceiling.', who: 'Elliot', from: 'London', site: 'Jasper', month: 'Feb', year: '2025' },
    { q: 'I saw a meteor leave a trail you could watch fade.', who: 'Yara', from: 'São Paulo', site: 'Aoraki Mackenzie', month: 'Jun', year: '2026' },
    { q: 'Booked the next one before I unpacked.', who: 'Jonas', from: 'Oslo', site: 'NamibRand', month: 'Aug', year: '2024' },
  ],
}

export const departures: { title: string; titleEm: string; rows: Departure[]; capacity: number } = {
  title: 'Every departure',
  titleEm: 'sits on a new moon',
  rows: [
    { start: '2027-01-04', end: '2027-01-10', site: 'jasper', seats: 3, price: '€3,200' },
    { start: '2027-02-03', end: '2027-02-09', site: 'jasper', seats: 7, price: '€3,200' },
    { start: '2027-04-03', end: '2027-04-10', site: 'atacama', seats: 0, price: '€3,900' },
    { start: '2027-05-03', end: '2027-05-10', site: 'namibrand', seats: 5, price: '€4,100' },
    { start: '2027-06-01', end: '2027-06-07', site: 'aoraki', seats: 9, price: '€3,600' },
    { start: '2027-07-01', end: '2027-07-08', site: 'atacama', seats: 2, price: '€3,900' },
    { start: '2027-07-30', end: '2027-08-04', site: 'lapalma', seats: 10, price: '€2,800' },
    { start: '2027-08-29', end: '2027-09-05', site: 'namibrand', seats: 6, price: '€4,100' },
  ],
  capacity: 12,
}

export const closing: {
  word: string; phonetic: string; kind: string; definition: string
  title: string[]; clocks: { name: string; tz: string }[]; links: string[]
} = {
  word: 'umbra',
  phonetic: '/UM-bruh/',
  kind: 'noun',
  definition: 'The darkest part of a shadow, where the source of light is completely blocked.',
  title: ['Into the dark'],
  clocks: [
    { name: 'Atacama', tz: 'America/Santiago' },
    { name: 'NamibRand', tz: 'Africa/Windhoek' },
    { name: 'Aoraki', tz: 'Pacific/Auckland' },
    { name: 'La Palma', tz: 'Atlantic/Canary' },
  ],
  links: ['Photos', 'Journal', 'Press', 'Privacy'],
}
