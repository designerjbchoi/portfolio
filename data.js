// size: the image in pixels. width: its share of the column. inset: white rows under the art (and any soft shadow), in image pixels,
// so a row of thumbnails lines up on the art itself and not on white space
const portfolioData = [
    { title: 'Healthfirst', type: 'UX/UI, Design System, Brand Campaigns', image: 'healthfirst.jpg', size: [900, 506], width: 99.81 },
    { title: 'Safey', type: 'Product Design, User Research', video: 'safey.mp4', poster: 'safey-poster.jpg', size: [1000, 562], width: 99.76, shift: '1.075%' },
    { title: 'Snow Joe', type: 'UX/UI, Email, Social Media', video: 'snow-joe.mp4', poster: 'snow-joe-poster.jpg', size: [1000, 588], width: 95.52 },
    { title: 'SitEat', type: 'Product Design, User Research', video: 'siteat.mp4', poster: 'siteat-poster.jpg', size: [1000, 722], width: 86.06 },
    { title: 'Louder Healing', type: 'Interactive Installation, User Testing', video: 'louder-healing.mp4', poster: 'louder-healing-poster.jpg', size: [1000, 566], width: 99.19 },
    { title: 'UBRI Connect by Ripple', type: 'Brand Identity, Event Design', image: 'ubri-connect.png', size: [900, 830], width: 78.57 },
    { title: 'National Mustard Museum', type: 'Brand Identity', image: 'national-mustard-museum.gif', size: [900, 857], width: 89.93, inset: 30 }, // a little lower than its art, which still clears the title when the pretzel reaches the bottom
    { title: 'Icons for PES', type: 'Icon Design, Motion Design', image: 'icons-for-pes.gif', size: [1180, 703], width: 100.82 },
    { title: 'Otl Aicher', type: 'Editorial Design', image: 'otl-aicher.gif', size: [1392, 1080], width: 82.09 },
    { title: 'Destiny', type: 'Typeface Design', image: 'destiny.gif', size: [720, 606], width: 89.80, inset: 2 },
    { title: 'Raging Bull', type: 'Packaging Design', image: 'raging-bull.jpg', size: [900, 609], width: 92.41, inset: 6 },
    { title: 'Gates of Eden', type: 'Book Cover Design', image: 'gates-of-eden.gif', size: [1200, 909], width: 96.78, inset: 25 },
    { title: 'Typography Zine', type: 'Typography, Editorial Design', image: 'typography-zine.jpg', size: [900, 596], width: 86.41 }
];
