// The 40 photos the site uses. tools/build_photos.py turns each original into
// img/<number>-<slug>-<width>.avif/.webp and records it in js/photo-meta.js.
// A photo with no entry there shows a tinted block with its caption instead.
// Prompts for every photo: docs/image-prompts.md (same numbers, same captions).
const LIST = [
  [1, 'the-long-room-today', 'The Long Room today, desk lamps on', '#4c4a45', '#151412'],
  [2, 'the-long-room-in-2014', 'The Long Room in 2014, empty warehouse floor', '#6a645a', '#26231f'],
  [3, 'reporter-at-a-long-table-of-box-files', 'Reporter at a long table of open box files, back to camera', '#56514a', '#121314'],
  [4, 'trainees-writing-at-a-long-table', 'Trainees writing in notebooks at a long table', '#5a5f5a', '#1a1c1a'],
  [5, 'desk-lamp-over-marked-up-proofs', 'Desk lamp over marked-up proofs', '#5a5247', '#17140f'],
  [6, 'window-over-the-city-at-3-am', 'Window over the city at 3 am', '#3c4652', '#0e1115'],
  [7, 'kettle-and-mugs-on-a-filing-cabinet', 'Kettle and mugs on a filing cabinet', '#5c5750', '#1a1917'],
  [8, 'studio-north-today', 'Studio North today, lights over the set', '#3a4048', '#0d0f12'],
  [9, 'studio-north-in-2014', 'Studio North in 2014, bare brick bay', '#5f5a52', '#201e1b'],
  [10, 'single-chair-lit-on-a-studio-set', 'Single chair lit on a dark studio set', '#33403f', '#101414'],
  [11, 'the-vault-today', 'The Vault today, one aisle of rolling shelves open', '#55524b', '#181715'],
  [12, 'the-vault-in-2014', 'The Vault in 2014, empty cellar', '#5a5650', '#1c1a18'],
  [13, 'archive-shelves-with-document-boxes', 'Archive shelves with grey document boxes', '#5b564c', '#1b1916'],
  [14, 'box-of-negatives-and-contact-sheets', 'Archive box of negatives and contact sheets', '#5a5348', '#1a1814'],
  [15, 'the-listening-room-today', 'The Listening Room today, mixing desk under a lamp', '#4a4540', '#12100e'],
  [16, 'the-listening-room-in-2014', 'The Listening Room in 2014, disused office', '#625c54', '#211f1c'],
  [17, 'headphones-on-a-hook-by-acoustic-panels', 'Headphones on a hook by acoustic panels', '#4a4642', '#141210'],
  [18, 'fishing-boats-in-a-cornish-harbour', 'Fishing boats in a Cornish harbour, winter light', '#506069', '#141b20'],
  [19, 'camera-operator-on-a-pier', 'Camera operator on a pier, back turned', '#4f5b62', '#12171a'],
  [20, 'fish-auction-hall-at-5-am', 'Fish auction hall at 5 am', '#5a666b', '#161b1e'],
  [21, 'harbour-wall-in-a-storm', 'Harbour wall in a storm', '#55626a', '#141a1e'],
  [22, 'church-hall-set-out-for-a-vote-count', 'Church hall set out for a vote count', '#6a6458', '#1f1d19'],
  [23, 'brick-warehouse-on-the-quay-at-dusk', 'Brick warehouse on the quay at dusk', '#7a6a5a', '#2a2420'],
  [24, 'green-door-on-harrowgate-quay', 'Green door on Harrowgate Quay', '#4d5a55', '#161a18'],
  [25, 'shuttered-newspaper-office-on-a-seafront', 'Shuttered newspaper office on a seafront', '#6a645a', '#1e1c19'],
  [26, 'printing-press-under-dust-sheets', 'Printing press under dust sheets', '#605c55', '#1c1b19'],
  [27, 'dredging-barge-on-grey-water', 'Dredging barge on grey water at Avonmouth', '#4a5862', '#121820'],
  [28, 'mould-on-a-bedroom-wall', 'Mould on a bedroom wall, window light', '#5c6460', '#1b1e1c'],
  [29, 'care-home-corridor-at-night', 'Care home corridor at night, exit sign lit', '#3e4a4f', '#0e1214'],
  [30, 'mudflats-at-low-tide-from-above', 'Severn mudflats at low tide from above', '#6b6a5c', '#22231e'],
  [31, 'filing-cabinets-one-drawer-open', 'Council filing cabinets, one drawer open', '#55524a', '#1a1916'],
  [32, 'lorry-cab-at-motorway-services-at-night', 'Lorry cab at motorway services, night', '#4b4f55', '#141518'],
  [33, 'woman-walking-a-snowy-road', 'Woman walking a snowy road, back to camera', '#6d7377', '#202426'],
  [34, 'highlighter-over-a-printed-transcript', 'Highlighter over a printed transcript', '#6a6656', '#201f1a'],
  [35, 'two-monitors-in-a-dark-room', 'Two monitors glowing in a dark room', '#3f4a55', '#0f1216'],
  [36, 'ink-tin-and-a-brayer-on-a-bench', 'Ink tin and a brayer on a bench', '#5b5650', '#1a1917'],
  [37, 'empty-courtroom-benches', 'Empty courtroom benches', '#5c544a', '#1b1815'],
  [38, 'kitchen-table-with-case-files', 'Kitchen table with case files', '#625a4f', '#1e1b17'],
  [39, 'snow-on-a-prison-wall', 'Snow on a prison wall', '#737679', '#222427'],
  [40, 'pub-back-room-with-laptops-open', 'Pub back room, laptops open', '#5e5246', '#1b1713'],
];

export const PHOTOS = LIST.map(([n, slug, label, a, b]) => ({ n, slug, label, a, b }));

// P(7) gives the array that ph() takes: [caption, top tint, bottom tint, photo number]
export const P = (n) => { const p = PHOTOS[n - 1]; return [p.label, p.a, p.b, n]; };
