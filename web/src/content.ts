/* Every word, photograph and film on the site. Edit here; the layout follows. */
const img = (f: string) => `assets/img/${f}.jpg`;

/** Where enquiries go: the Effects Tech studio inbox. */
export const ENQUIRY_EMAIL = 'info@effectstech.in';

/* The opening: two rings, rendered in Blender and played as you scroll (src/sequence.ts, blender/rings.py).
   Each chapter of the wedding brings its own colour, its word behind the rings and its photographs around them.
   `at` is where the rings hold that chapter's pose, 0 to 1 through the render. */
export const CHAPTERS = [
  { at: 0.22, n: '01', word: 'Baraat', title: 'Through the *old city*', line: 'Drums in the streets of Valletta, and a family dancing the groom to his bride.', color: '#6e3510',
    photos: [img('still-baraat'), img('p32_026'), img('p39_031')] },
  { at: 0.44, n: '02', word: 'Pheras', title: 'Seven rounds *of fire*', line: 'Mandaps of white blooms by the sea, every grandparent in the front row.', color: '#561520',
    photos: [img('still-pheras'), img('p26_020'), img('p27_021')] },
  { at: 0.66, n: '03', word: 'Sangeet', title: 'Until the *last song*', line: 'Lehengas on the dance floor, and a ballroom that refuses to sleep.', color: '#0f342b',
    photos: [img('still-dance'), img('p41_033'), img('p43_035')] },
  { at: 0.82, n: '04', word: 'Malta', title: 'The island *as your venue*', line: 'Bastions, baroque salons and the Grand Harbour, filmed from the water and the air.', color: '#0c2436',
    photos: [img('p05_001'), img('p53_044'), img('p15_010')] },
] as const;

export const FILM = { src: 'assets/video/malta-wedding-film.mp4', poster: img('still-portrait'), previewFrom: 48 };

/* The archive's moving columns on the home page */
export const COLUMNS = [
  ['p34_028', 'p13_008', 'p53_044'],
  ['p46_038', 'p10_006', 'p15_010', 'p41_033'],
  ['p27_021', 'p50_041', 'p39_031'],
].map((c) => c.map(img));

/* Selected weddings. Couples' names are left out until the studio confirms what may be published;
   the descriptions are placeholder copy to be checked against the real weddings. */
export const STORIES = [
  {
    n: '01', title: 'The Grand Harbour wedding', place: 'Valletta', tags: ['Baraat', 'Sangeet on the bastions'],
    text: 'A baraat through the streets of the old city, a stage on the bastions and the Grand Harbour behind every frame. A family that danced from the first beat to the last.',
    src: img('p07_003'), alt: 'A floral stage lit at night on the bastions above the Grand Harbour',
  },
  {
    n: '02', title: 'Pheras by the sea', place: 'A seafront terrace', tags: ['Ceremony', 'Golden hour'],
    text: 'Seven rounds of the sacred fire as the sun set over the Mediterranean. White mandaps above the water, and every grandparent in the front row.',
    src: img('p27_021'), alt: 'White floral mandaps on a seafront pool terrace',
  },
  {
    n: '03', title: 'An evening at Palazzo Parisio', place: 'Naxxar', tags: ['Reception', 'Baroque salons'],
    text: 'Living statues, gilded mirrors and baroque salons lit for one night only. A reception designed like a film set, and filmed like one.',
    src: img('p46_038'), alt: 'Living statues in the gilded salon of Palazzo Parisio',
  },
  {
    n: '04', title: 'Under a full moon', place: 'The coast', tags: ['Mehendi', 'Night ceremony'],
    text: 'Two mandaps of white blooms, lit from within as the moon came up over the water. The quietest hour of the celebration, and the one the family remember most.',
    src: img('p26_020'), alt: 'Floral mandaps lit beneath a full moon',
  },
];

/* What the house does, in the order it happens. Each has a photograph that follows the pointer on the home page. */
export const SERVICES = [
  { title: 'Design & production', text: 'The mandap, the stage, the flowers, light and sound, designed and built by our own crews on our own equipment.', src: img('p26_020') },
  { title: 'Wedding films', text: 'A highlight film to watch on every anniversary, and the full story for the family who want every speech and every song.', src: img('p41_033') },
  { title: 'Photography', text: 'Candid moments and quiet portraits, edited by hand and bound into heirloom albums.', src: img('p34_028') },
  { title: 'From the air', text: 'The harbour, the bastions and the sea from above: the island as the setting it deserves to be.', src: img('p05_001') },
];

/* The numbers that count up on the home page */
export const NUMBERS = [
  { value: 18, suffix: '+', label: 'Years building the grandest nights in the room' },
  { value: 1000, suffix: '', label: 'Projects delivered by our own crews' },
  { value: 150, suffix: '', label: 'Names who return to us' },
];

/* The three collections from the Effects Tech brief. Inclusions are placeholders to confirm. */
export const COLLECTIONS = [
  { name: 'Silver', line: 'The wedding day, kept with quiet care.', items: ['Photography of the wedding day', 'An edited private gallery', 'A three-minute highlight film'] },
  { name: 'Gold', line: 'Every event of the celebration, filmed and photographed.', items: ['Two days of coverage', 'A senior photography and film team', 'Highlight film and full gallery', 'A printed album'] },
  { name: 'Platinum', line: 'Designed, produced and filmed by one house.', items: ['Every event, from the mehendi to the farewell', 'Mandap, stage, light and sound by our production team', 'Film, photography and drone', 'A documentary-length film and heirloom albums for both families'] },
];

/* The gallery: every photograph, with the filter it belongs to. */
export const GALLERY_FILTERS = ['All', 'Ceremony', 'Celebration', 'Portraits', 'Venues'] as const;
type Cat = Exclude<(typeof GALLERY_FILTERS)[number], 'All'>;
const g = (f: string, cat: Cat, alt: string) => ({ src: img(f), cat, alt });
export const GALLERY = [
  g('p27_021', 'Ceremony', 'White floral mandaps on a seafront pool terrace'),
  g('p34_028', 'Portraits', 'A couple beside a golden-lit baroque façade'),
  g('p07_003', 'Celebration', 'A floral stage on the bastions above the Grand Harbour'),
  g('p10_006', 'Ceremony', 'Guests line the aisle as the bride arrives'),
  g('p46_038', 'Celebration', 'Living statues in the gilded salon of Palazzo Parisio'),
  g('p05_001', 'Venues', 'Valletta and the Grand Harbour from the air'),
  g('p26_020', 'Ceremony', 'Floral mandaps lit beneath a full moon'),
  g('still-embrace', 'Portraits', 'The couple embrace under a floral arch'),
  g('p53_044', 'Venues', 'The harbour towns lighting up at dusk'),
  g('p41_033', 'Celebration', 'Guests in lehengas dancing under amber lights'),
  g('p13_008', 'Ceremony', 'Coral florals on a sunlit terrace'),
  g('p15_010', 'Venues', 'A seafront amphitheatre dressed in pink at sunset'),
  g('still-portrait', 'Portraits', 'The couple at night, the harbour lights behind them'),
  g('p50_041', 'Venues', 'Guests in the gilded baroque salon of Palazzo Parisio'),
  g('still-pheras', 'Ceremony', 'The pheras, surrounded by family'),
  g('p48_039', 'Celebration', 'A feathered masquerade mask among red roses'),
  g('p12_007', 'Venues', 'Dining tables on a terrace opposite the Three Cities'),
  g('p33_027', 'Portraits', 'Friends in festive dress pose at night'),
  g('p39_031', 'Celebration', 'A ceremonial cannon fires over the Grand Harbour'),
  g('p17_011', 'Ceremony', 'Tall magenta florals beneath palms'),
  g('p52_043', 'Venues', 'A candlelit vaulted hall in amber'),
  g('still-bride', 'Portraits', 'The bride laughing with her guests'),
  g('p43_035', 'Celebration', 'An orchestra plays to a candlelit ballroom'),
  g('p20_014', 'Venues', 'A garden inside the old fortifications'),
  g('still-baraat', 'Ceremony', 'The baraat through the old city'),
  g('p32_026', 'Celebration', 'Musicians in top hats play by the fortress'),
  g('p31_025', 'Portraits', 'A performer in white before a rose-lit limestone wall'),
  g('still-dance', 'Celebration', 'The dance floor at the sangeet'),
  g('p19_013', 'Venues', 'A reception on the lawns beneath the bastions'),
  g('still-guests', 'Celebration', 'Guests in white in a limestone garden'),
  g('p21_015', 'Venues', 'Topiary figures in a limestone garden'),
  g('still-aerial', 'Venues', 'A reception on the bastions, seen from above'),
];

/* About us: taken from effectstech.in/about (lightly proofread). */
export const ABOUT = {
  motto: 'Think events, think Effects Tech.',
  lead: 'We began by building the grandest nights in the room. Now we design, produce and film the most important one of your life, and keep it for good.',
  story: [
    'For more than eighteen years Effects Tech has been one of India’s leading event production houses: the stages, the lighting, the sound and the screens behind conferences, fashion shows, brand launches, live shows and celebrations of every size, run by our own crews on our own equipment.',
    'That is why our wedding films look the way they do. We know where the light will fall before the mandap goes up, where the camera should stand when the pheras begin, and how to stay out of the way while every moment happens. Now we bring that same eye to weddings in Malta, from the bastions of Valletta to the terraces of Gozo.',
  ],
  stats: [{ value: '18+', label: 'Years in event production' }, { value: '1,000', label: 'Projects delivered' }, { value: '150', label: 'Names who trust us' }],
  founder: [
    'Sarosh Patel started out twenty-five years ago in event production. As the projects grew, so did the work: a venue that changed at the last minute or a design that was not quite right meant his team had to find a creative answer on the spot, every time.',
    'Returning hosts began asking Effects Tech to design as well as build, and before long design was part of everything the company did. It is the same eye for a set, its light and its smallest details that Sarosh brings to every wedding we film.',
  ],
  steps: [
    { title: 'Tell us your date', text: 'Send us the date, the venues and what matters most to you, and we will reply personally.' },
    { title: 'Plan it together', text: 'One call to walk through every event, from the mehendi to the last dance, and the moments you cannot miss.' },
    { title: 'The wedding', text: 'One director for every event. Our team arrives early, works discreetly among your guests and stays until the music stops.' },
    { title: 'Your film and photographs', text: 'Edited by hand, bound into heirloom albums and delivered to keep for generations.' },
  ],
};

/* Social links in the footer. */
export const SOCIAL = [
  { name: 'Instagram', handle: '@effects_tech', url: 'https://www.instagram.com/effects_tech/' },
  { name: 'Facebook', handle: 'theeffectstech', url: 'https://www.facebook.com/theeffectstech' },
];
