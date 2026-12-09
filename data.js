// size: the image in pixels. width: its share of the column. white: [above, below], the white rows (and any soft shadow)
// above and below the art, in image pixels, so rows line up and space out on the art itself, not on white space.
// start: for a clip whose poster is a frame from its middle, the second it starts at, so it never jumps from the poster
// to its first frame
const portfolioData = [
    { title: 'Palet', type: 'Product Design, AI Product Development, UX/UI', video: 'palet.mp4', poster: 'palet.jpg', start: 2, size: [1200, 676], width: 99.61 },
    { title: 'Healthfirst', type: 'UX/UI, Design System, Brand Campaigns', image: 'healthfirst.jpg', size: [900, 506], width: 99.81 },
    { title: 'Safey', type: 'Product Design, User Research', video: 'safey.mp4', poster: 'safey-poster.jpg', size: [1000, 562], width: 99.76, shift: '1.075%' },
    { title: 'Snow Joe', type: 'UX/UI, Email, Social Media', video: 'snow-joe.mp4', poster: 'snow-joe-poster.jpg', size: [1000, 588], width: 95.52 },
    { title: 'SitEat', type: 'Product Design, User Research', video: 'siteat.mp4', poster: 'siteat-poster.jpg', size: [1000, 722], width: 86.06, white: [1, 0] },
    { title: 'Louder Healing', type: 'Interactive Installation, User Testing', video: 'louder-healing.mp4', poster: 'louder-healing-poster.jpg', size: [1000, 566], width: 99.19 },
    { title: 'UBRI Connect by Ripple', type: 'Brand Identity, Event Design', image: 'ubri-connect.png', size: [900, 830], width: 78.57 },
    { title: 'National Mustard Museum', type: 'Brand Identity', image: 'national-mustard-museum.gif', size: [900, 857], width: 89.93, white: [124, 30] }, // above: the top of the yellow square. below: set a little lower, still clear of the title when the pretzel reaches the bottom
    { title: 'Icons for PES', type: 'Icon Design, Motion Design', image: 'icons-for-pes.gif', size: [1180, 703], width: 100.82 },
    { title: 'Otl Aicher', type: 'Editorial Design', image: 'otl-aicher.gif', size: [1392, 1080], width: 82.09 },
    { title: 'Destiny', type: 'Typeface Design', image: 'destiny.gif', size: [720, 606], width: 89.80, white: [0, 2] },
    { title: 'Raging Bull', type: 'Packaging Design', image: 'raging-bull.jpg', size: [900, 609], width: 92.41, white: [2, 6] },
    { title: 'Gates of Eden', type: 'Book Cover Design', image: 'gates-of-eden.gif', size: [1200, 909], width: 96.78, white: [13, 25] },
    { title: 'Typography Zine', type: 'Typography, Editorial Design', image: 'typography-zine.jpg', size: [900, 596], width: 86.41 }
];
