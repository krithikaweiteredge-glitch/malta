/* Every word, photograph and film on the page. Edit here; the layout follows. */
const img = (f: string) => `assets/img/${f}.jpg`;

/** Where enquiries go: the Effects Tech studio inbox. */
export const ENQUIRY_EMAIL = 'info@effectstech.in';

export const FILM = { src: 'assets/video/malta-wedding-film.mp4', poster: img('still-portrait'), loopFrom: 32 };

export const MARQUEE = ['Valletta', 'Mdina', 'Gozo', 'The Grand Harbour', 'Golden hour', 'First dance', 'Palazzo Parisio', 'The bastions'];

/* Love stories: stacked cards. Couples' names are left out until the studio confirms what may be published;
   the descriptions are placeholder copy to be checked against the real weddings. */
export const STORIES = [
  {
    n: '01', title: 'The Grand Harbour wedding', place: 'Valletta', tags: ['Baraat', 'Bastions'],
    text: 'A baraat through the streets of the old city, the Grand Harbour behind every frame, and a family that danced from the first beat to the last.',
    src: img('still-baraat'), side: img('p07_003'),
  },
  {
    n: '02', title: 'Pheras by the sea', place: 'A seafront terrace', tags: ['Ceremony', 'Golden hour'],
    text: 'Seven rounds of the sacred fire as the sun set over the Mediterranean. A mandap of white blooms, and every grandparent in the front row.',
    src: img('still-pheras'), side: img('p27_021'),
  },
  {
    n: '03', title: 'Wonderland at Palazzo Parisio', place: 'Naxxar', tags: ['Reception', 'Baroque salons'],
    text: 'Living statues, gilded mirrors and baroque salons lit for one night only. A reception designed like a film set, and filmed like one.',
    src: img('p46_038'), side: img('p50_041'),
  },
  {
    n: '04', title: 'The last dance', place: 'After midnight', tags: ['Sangeet', 'Party'],
    text: 'When the speeches end and the music starts, we stop directing and simply keep the cameras rolling until the very last song.',
    src: img('still-dance'), side: img('p41_033'),
  },
];

/* The image trail: photographs left behind by the cursor. */
export const TRAIL = ['still-embrace', 'p34_028', 'still-bride', 'p26_020', 'still-portrait', 'p48_039', 'still-guests', 'p15_010', 'p33_027', 'still-pheras', 'p13_008', 'p39_031'].map(img);

/* The zoom gallery: the middle one fills the screen as the others fall away. */
export const ZOOM = [img('still-embrace'), img('p07_003'), img('p34_028'), img('still-bride'), img('p46_038'), img('p26_020'), img('still-music')];

/* The three collections from the Effects Tech brief. Inclusions are placeholders to confirm. */
export const COLLECTIONS = [
  { name: 'Silver', line: 'The wedding day, kept with quiet care.', items: ['Photography of the wedding day', 'An edited online gallery', 'A three-minute highlight film'], src: img('still-portrait') },
  { name: 'Gold', line: 'Every event of the celebration, filmed and photographed.', items: ['Two days of coverage', 'Photography and film team', 'Highlight film and full gallery', 'A printed album'], src: img('still-embrace') },
  { name: 'Platinum', line: 'Designed, produced and filmed by one house.', items: ['Every event, from the mehendi to the farewell', 'Mandap, stage, light and sound by our production team', 'A senior film and photography team with drone', 'A documentary-length film and heirloom albums for both families'], src: img('still-aerial') },
];

/* The gallery: every photograph, with the filter it belongs to. */
export const GALLERY_FILTERS = ['All', 'Ceremony', 'Celebration', 'Portraits', 'Venues'] as const;
type Cat = Exclude<(typeof GALLERY_FILTERS)[number], 'All'>;
const g = (f: string, cat: Cat, alt: string) => ({ src: img(f), cat, alt });
export const GALLERY = [
  g('still-embrace', 'Portraits', 'The couple embrace under a floral arch'),
  g('p10_006', 'Ceremony', 'Guests line the aisle as the bride arrives'),
  g('p07_003', 'Celebration', 'A floral stage on the bastions above the Grand Harbour'),
  g('p34_028', 'Portraits', 'A couple beside a golden-lit baroque façade'),
  g('still-pheras', 'Ceremony', 'The pheras, surrounded by family'),
  g('p46_038', 'Celebration', 'Living statues in the gilded salon of Palazzo Parisio'),
  g('p05_001', 'Venues', 'Valletta and the Grand Harbour from the air'),
  g('still-bride', 'Portraits', 'The bride laughing with her guests'),
  g('p26_020', 'Ceremony', 'Floral mandaps lit beneath a full moon'),
  g('p41_033', 'Celebration', 'Guests in lehengas dancing under amber lights'),
  g('p15_010', 'Venues', 'A seafront amphitheatre dressed in pink at sunset'),
  g('still-portrait', 'Portraits', 'The couple at night, the harbour lights behind them'),
  g('p27_021', 'Ceremony', 'White floral mandaps on a seafront pool terrace'),
  g('p48_039', 'Celebration', 'A feathered masquerade mask among red roses'),
  g('p50_041', 'Venues', 'Guests in the gilded baroque salon of Palazzo Parisio'),
  g('still-baraat', 'Ceremony', 'The baraat through the old city'),
  g('p33_027', 'Portraits', 'Friends in festive dress pose at night'),
  g('p39_031', 'Celebration', 'A ceremonial cannon fires over the Grand Harbour'),
  g('p12_007', 'Venues', 'Dining tables on a terrace opposite the Three Cities'),
  g('p13_008', 'Ceremony', 'Coral florals on a sunlit terrace'),
  g('still-dance', 'Celebration', 'The dance floor at the sangeet'),
  g('p52_043', 'Venues', 'A candlelit vaulted hall in amber'),
  g('p31_025', 'Portraits', 'A performer in white before a rose-lit limestone wall'),
  g('p43_035', 'Celebration', 'An orchestra plays to a candlelit ballroom'),
  g('p53_044', 'Venues', 'The harbour towns lighting up at dusk'),
  g('p17_011', 'Ceremony', 'Tall magenta florals beneath palms'),
  g('still-guests', 'Celebration', 'Guests in white in a limestone garden'),
  g('p20_014', 'Venues', 'A garden inside the old fortifications'),
  g('p32_026', 'Celebration', 'Musicians in top hats play by the fortress'),
  g('p24_018', 'Celebration', 'A pink-lit lounge with chandeliers and velvet seating'),
  g('still-aerial', 'Venues', 'A reception on the bastions, seen from above'),
  g('p21_015', 'Venues', 'Topiary figures in a limestone garden'),
];

/* About us: taken from effectstech.in/about (lightly proofread). */
export const ABOUT = {
  motto: 'Think events, think Effects Tech.',
  lead: 'We began by building the grandest nights in the room. Now we design, produce and film the most important one of your life, and keep it for good.',
  story: [
    'For more than eighteen years Effects Tech has been one of India’s leading event production houses: the stages, the lighting, the sound and the screens behind conferences, fashion shows, brand launches, live shows and celebrations of every size, run by our own crews on our own equipment.',
    'That is why our wedding films look the way they do. We know where the light will fall before the mandap goes up, where the camera should stand when the pheras begin, and how to stay out of the way while every moment happens. Now we bring that same eye to weddings in Malta, from the bastions of Valletta to the terraces of Gozo.',
  ],
  stats: [{ value: '18+', label: 'years in event production' }, { value: '1,000', label: 'projects delivered' }, { value: '150', label: 'names who trust us' }],
  services: [
    { title: 'Wedding films', text: 'A highlight film to watch on every anniversary, and the full story for the family who want every speech and every song.' },
    { title: 'Photography', text: 'Candid moments and quiet portraits, edited by hand and delivered in a private online gallery.' },
    { title: 'Drone', text: 'The harbour, the bastions and the sea from above: the island as the setting it deserves to be.' },
    { title: 'Production', text: 'Stage, light, sound and screens from the team that has done it for eighteen years, so the day looks its best before we film it.' },
  ],
  founder: [
    'Sarosh Patel started out twenty-five years ago in event production. As the projects grew, so did the work: a venue that changed at the last minute or a design that was not quite right meant his team had to find a creative answer on the spot, every time.',
    'Returning clients began asking Effects Tech to design as well as build, and before long design was part of everything the company did. It is the same eye for a set, its light and its smallest details that Sarosh brings to every wedding we film.',
  ],
  steps: [
    { title: 'Tell us your date', text: 'Send us the date, the venues and what matters most to you, and we will reply personally.' },
    { title: 'Plan it together', text: 'One call to walk through every event, from the mehendi to the last dance, and the moments you cannot miss.' },
    { title: 'The wedding', text: 'One director for every event. Our team arrives early, works discreetly among your guests and stays until the music stops.' },
    { title: 'Your film and photographs', text: 'Edited by hand, bound into heirloom albums and delivered to keep for generations.' },
  ],
};

/* Social links in the footer. Add each address when the studio confirms it; without one the name shows as plain text. */
export const SOCIAL = [
  { name: 'Instagram', handle: '@effects_tech', url: 'https://www.instagram.com/effects_tech/' },
  { name: 'Facebook', handle: 'theeffectstech', url: 'https://www.facebook.com/theeffectstech' },
];

/* The gallery teaser on the home page, and the moving strip at the top of the gallery page. */
export const GALLERY_TEASER = ['p26_020', 'p46_038', 'p33_027', 'p13_008', 'p07_003', 'p39_031'].map(img);

/* The altar page: real wedding setups, filmed as one slow camera move. Each scene is a photograph the camera moves
   through; give it a `video` (a clip made from that photograph in Higgsfield, see HIGGSFIELD.md) and the clip plays
   instead. `from` and `to` are where the camera starts and ends: zoom, then x and y drift in percent.
   Copy is placeholder, written for the page. */
export const ALTAR = [
  { n: '01', title: 'The altar by the *sea*', line: 'White flowers, open sky and the Mediterranean behind your vows.', cam: 'Dolly in · 35mm',
    src: img('p27_021'), video: '', alt: 'White floral mandaps on a seafront terrace', from: [1.02, 0, 2], to: [1.22, 0, -1] },
  { n: '02', title: 'The *walk*', line: 'Under a canopy of real flowers, between everyone you love.', cam: 'Push in · handheld · 28mm',
    src: img('p10_006'), video: '', alt: 'Guests line the aisle beneath a canopy of flowers as the couple walk', from: [1.05, 1, 1], to: [1.3, -1, -2] },
  { n: '03', title: 'Every *stem*', line: 'Roses, carnations and calla lilies, chosen and set by hand for one evening.', cam: 'Slide left · macro · 85mm',
    src: img('p13_008'), video: '', alt: 'Coral and white flowers in tall glass vases on a sunlit terrace', from: [1.18, 4, 0], to: [1.26, -4, -1] },
  { n: '04', title: 'Under the *moon*', line: 'When night falls the pillars light up, and the celebration begins.', cam: 'Crane down · 24mm',
    src: img('p26_020'), video: '', alt: 'Floral mandaps lit beneath a full moon', from: [1.2, 0, -4], to: [1.04, 0, 2] },
];

/* A film made in Higgsfield to end the altar page (see HIGGSFIELD.md). Leave empty to show the wedding film. */
export const ALTAR_FILM = '';
