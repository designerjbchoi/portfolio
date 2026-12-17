// size: the image in pixels. width: its share of the column.
// white: [above, below], the white rows (and any soft shadow) above and below the art, in image pixels. Rows then line up
// and space out on the art itself, not on white space.
// start: for a clip whose poster is a frame from its middle, the second it starts at, so it never jumps from the poster
// to its first frame.
// shift: moves the card sideways by this share of its width, so the visible gaps on both sides of its art are equal
// air: extra space above the art when it opens a row of several cards, for art that reads closer than it is. A row takes
// the average of its cards' air. Wide pictures that fill the column get 7px, and the Mustard pretzel, which flies up
// to the top edge, gets 33px
const portfolioData = [
    { title: 'Palet', type: 'Product Design, AI Product Development, UX/UI', video: 'palet.mp4?v=d2e80397', poster: 'palet.jpg?v=eb9f2848', start: 2, size: [1052, 596], width: 100, air: 7 },
    { title: 'FaceMate', type: 'Product Design, UX/UI, Brand, Front-End', video: 'facemate.mp4?v=a8312581', poster: 'facemate.jpg?v=a115a2fc', size: [1052, 596], width: 100, air: 7 },
    { title: 'Healthfirst', type: 'UX/UI, Design System, Brand Campaigns', image: 'healthfirst.jpg?v=7faf82d1', size: [1052, 596], width: 100, air: 7 },
    { title: 'Safey', type: 'Product Design, User Research', video: 'safey.mp4?v=c41436a8', poster: 'safey-poster.jpg?v=62c96006', size: [1052, 596], width: 100, air: 7 },
    { title: 'Snow Joe', type: 'UX/UI, Email, Social Media', video: 'snow-joe.mp4?v=86c1e741', poster: 'snow-joe-poster.jpg?v=5cec9ceb', size: [1052, 596], width: 100, air: 7 },
    { title: 'Louder Healing', type: 'Interactive Installation, User Testing', video: 'louder-healing.mp4?v=569c4f72', poster: 'louder-healing-poster.jpg?v=043d179e', size: [1052, 596], width: 100, air: 7 },
    { title: 'National Mustard Museum', type: 'Brand Identity', image: 'national-mustard-museum.gif?v=71a0ef1a', size: [900, 857], width: 89.48, white: [0, 30], air: 33 }, // above: none, since the pretzel flies up to the top edge in most frames. below: set a little lower, still clear of the title when the pretzel reaches the bottom,
    { title: 'UBRI Connect by Ripple', type: 'Brand Identity, Event Design', image: 'ubri-connect.png?v=54320410', size: [900, 830], width: 82.11 },
    { title: 'Icons for PES', type: 'Icon Design, Motion Design', image: 'icons-for-pes.gif?v=46a1857e', size: [1180, 703], width: 100.82 },
    { title: 'Otl Aicher', type: 'Editorial Design', image: 'otl-aicher.gif?v=2dff06ce', size: [1392, 1080], width: 82.09 },
    { title: 'SitEat', type: 'Product Design, User Research', video: 'siteat.mp4?v=c5fa1182', poster: 'siteat-poster.jpg?v=dd814b58', size: [2000, 1444], width: 85.84, white: [2, 0] },
    { title: 'Raging Bull', type: 'Packaging Design', image: 'raging-bull.jpg?v=e73276f3', size: [900, 609], width: 97.03, white: [2, 6] },
];
