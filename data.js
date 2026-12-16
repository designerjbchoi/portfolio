// size: the image in pixels. width: its share of the column.
// white: [above, below], the white rows (and any soft shadow) above and below the art, in image pixels. Rows then line up
// and space out on the art itself, not on white space.
// start: for a clip whose poster is a frame from its middle, the second it starts at, so it never jumps from the poster
// to its first frame.
// shift: moves the card sideways by this share of its width, so the visible gaps on both sides of its art are equal
const portfolioData = [
    { title: 'Palet', type: 'Product Design, AI Product Development, UX/UI', video: 'palet.mp4?v=b8b96647', poster: 'palet.jpg?v=9ac2c2c7', start: 2, size: [1200, 676], width: 99.61 },
    { title: 'FaceMate', type: 'Product Design, UX/UI, Brand, Front-End', image: 'facemate.jpg?v=d1016772', size: [1200, 676], width: 100 },
    { title: 'Healthfirst', type: 'UX/UI, Design System, Brand Campaigns', image: 'healthfirst.jpg?v=bddd3e05', size: [900, 506], width: 99.81 },
    { title: 'Safey', type: 'Product Design, User Research', video: 'safey.mp4?v=550920e5', poster: 'safey-poster.jpg?v=e7791790', size: [1000, 562], width: 99.76, shift: '1.075%' },
    { title: 'Snow Joe', type: 'UX/UI, Email, Social Media', video: 'snow-joe.mp4?v=6add792a', poster: 'snow-joe-poster.jpg?v=5d330beb', size: [1000, 588], width: 95.52 },
    { title: 'SitEat', type: 'Product Design, User Research', video: 'siteat.mp4?v=490c96fe', poster: 'siteat-poster.jpg?v=00618ecf', size: [1000, 722], width: 86.06, white: [1, 0] },
    { title: 'Louder Healing', type: 'Interactive Installation, User Testing', video: 'louder-healing.mp4?v=1b8ca15d', poster: 'louder-healing-poster.jpg?v=e944d76a', size: [1000, 566], width: 99.19 },
    { title: 'UBRI Connect by Ripple', type: 'Brand Identity, Event Design', image: 'ubri-connect.png?v=54320410', size: [900, 830], width: 78.57 },
    { title: 'National Mustard Museum', type: 'Brand Identity', image: 'national-mustard-museum.gif?v=70fe6d7b', size: [900, 857], width: 89.93, white: [124, 30] }, // above: the top of the yellow square. below: set a little lower, still clear of the title when the pretzel reaches the bottom
    { title: 'Icons for PES', type: 'Icon Design, Motion Design', image: 'icons-for-pes.gif?v=46a1857e', size: [1180, 703], width: 100.82 },
    { title: 'Otl Aicher', type: 'Editorial Design', image: 'otl-aicher.gif?v=dce89668', size: [1392, 1080], width: 82.09 },
    { title: 'Destiny', type: 'Typeface Design', image: 'destiny.gif?v=01d43e68', size: [720, 606], width: 89.80, white: [0, 2] },
    { title: 'Raging Bull', type: 'Packaging Design', image: 'raging-bull.jpg?v=e73276f3', size: [900, 609], width: 92.41, white: [2, 6] },
    { title: 'Gates of Eden', type: 'Book Cover Design', image: 'gates-of-eden.gif?v=8c055813', size: [1200, 909], width: 96.78, white: [13, 25] },
    { title: 'Typography Zine', type: 'Typography, Editorial Design', image: 'typography-zine.jpg?v=806f6cff', size: [900, 596], width: 86.41 }
];
