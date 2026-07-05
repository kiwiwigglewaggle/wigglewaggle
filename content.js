// ============================================================================
// WiggleWaggle content library
// ----------------------------------------------------------------------------
// Every rhyme, question and mission the game can show lives in this one
// file, as plain arrays of plain objects. play.js reads from these arrays
// but never hard-codes game content itself.
//
// TO ADD MORE CONTENT: copy an existing object in the relevant list below,
// change its text/values, and give it a unique "id". That's it - nothing
// else in the code needs to change. See README.md section 8/9 for a
// walk-through.
// ============================================================================

const WW_CONTENT = {

  // --------------------------------------------------------------------
  // Game 1: WiggleWaggle Wake Up - morning routine, done in order.
  // --------------------------------------------------------------------
  wakeUpSteps: [
    { id: 'brush-teeth',   label: 'Brush Teeth',   emoji: '🪥',
      rhyme: 'Brush, brush, shiny and bright,\nTeeth are ready, smiles feel right!' },
    { id: 'brush-hair',    label: 'Brush Hair',    emoji: '💇',
      rhyme: 'Swish and swirl, round and round,\nBouncy hair without a frown!' },
    { id: 'get-dressed',   label: 'Get Dressed',   emoji: '👕',
      rhyme: 'Arms in sleeves, one two three,\nLook at you, so smart and free!' },
    { id: 'eat-breakfast', label: 'Eat Breakfast', emoji: '🥣',
      rhyme: 'Yummy spoonfuls, warm and sweet,\nBreakfast power for busy feet!' },
    { id: 'pack-bag',      label: 'Pack Bag',      emoji: '🎒',
      rhyme: 'Zip it, zip it, snug and tight,\nEverything is packed just right!' },
    { id: 'shoes-on',      label: 'Shoes On',      emoji: '👟',
      rhyme: 'Left shoe, right shoe, tap tap tap,\nReady now to skip and clap!' }
  ],

  // --------------------------------------------------------------------
  // Game 2: WiggleWaggle Farm Count - simple counting questions.
  // Each question needs: prompt rhyme, the emoji to repeat `count` times,
  // the correct count, and a couple of wrong choices to mix in.
  // --------------------------------------------------------------------
  farmQuestions: [
    { id: 'sheep', emoji: '🐑', count: 3, wrongChoices: [2, 4],
      rhyme: 'One little sheep gave a wiggle and leap,\nTwo more followed - how many sheep?' },
    { id: 'eggs', emoji: '🥚', count: 4, wrongChoices: [3, 5],
      rhyme: 'Snug in the nest, warm in a row,\nCount the eggs before they go!' },
    { id: 'ducks', emoji: '🦆', count: 2, wrongChoices: [1, 3],
      rhyme: 'Quack, quack, down by the pond,\nHow many ducks are swimming beyond?' },
    { id: 'tractor-wheels', emoji: '🛞', count: 4, wrongChoices: [2, 3],
      rhyme: 'Round and round the tractor rolls,\nCount the wheels - reach your goals!' }
  ],

  // --------------------------------------------------------------------
  // Game 3: WiggleWaggle Shape Hunt - find the named shape among a mix.
  // `shapes` lists every shape shown on screen; `answer` is the correct one.
  // --------------------------------------------------------------------
  shapeHuntRounds: [
    { id: 'circle-cake', answer: 'circle',
      shapes: ['circle', 'square', 'triangle'],
      rhyme: 'Can you find the circle cake?\nNot the square one by the lake!' },
    { id: 'square-pancake', answer: 'square',
      shapes: ['square', 'star', 'circle'],
      rhyme: 'Pink pigs flip a polka-dot treat,\nFind the square one, ready to eat!' },
    { id: 'triangle-tree', answer: 'triangle',
      shapes: ['triangle', 'circle', 'star'],
      rhyme: 'Triangle trees stand tall and neat,\nSpot the triangle at your feet!' },
    { id: 'star-jelly', answer: 'star',
      shapes: ['star', 'square', 'triangle'],
      rhyme: 'Jiggly jelly wobbles and glows,\nFind the star before it goes!' }
  ],

  // Colours used to paint each shape instance so the game also touches on
  // colour recognition, not just shape recognition.
  shapeColors: ['coral', 'sky', 'sunshine', 'grass'],

  // --------------------------------------------------------------------
  // Game 4: WiggleWaggle Ride - pick a vehicle, then a tiny challenge.
  // --------------------------------------------------------------------
  vehicles: [
    { id: 'train', label: 'Train', emoji: '🚂',
      challenge: 'The train needs 4 tickets. Can you count them?', count: 4, itemEmoji: '🎫' },
    { id: 'monster-truck', label: 'Monster Truck', emoji: '🚙',
      challenge: 'The monster truck has 4 big wheels. Can you find all 4?', count: 4, itemEmoji: '🛞' },
    { id: 'tractor', label: 'Tractor', emoji: '🚜',
      challenge: 'Can you find the green paddock?', count: null, colorTarget: 'grass' },
    { id: 'pony', label: 'Pony', emoji: '🐴',
      challenge: 'The pony hops over 3 little logs. Can you count them?', count: 3, itemEmoji: '🪵' },
    { id: 'rocket', label: 'Rocket', emoji: '🚀',
      challenge: 'Can you count the stars?', count: 5, itemEmoji: '⭐' },
    { id: 'turtle', label: 'Giant Turtle', emoji: '🐢',
      challenge: 'The turtle carries 2 friends. Can you count them?', count: 2, itemEmoji: '🐦' }
  ],

  // --------------------------------------------------------------------
  // Game 6: WiggleWaggle Outside - real-world missions with a grown-up.
  // `indoorSafe: true` means the mission also works for Indoor Mode.
  // --------------------------------------------------------------------
  outsideMissions: {
    finding: [
      { id: 'find-green', text: 'Look around, down low, up high,\nCan you find something green nearby?', indoorSafe: true },
      { id: 'smooth-stone', text: 'Search the ground with careful eyes,\nFind a smooth stone - what a prize!', indoorSafe: false },
      { id: 'big-leaf', text: 'Find a leaf as big as can be,\nBigger than your hand? Let’s see!', indoorSafe: false },
      { id: 'find-circle-shape', text: 'Somewhere near, a circle waits,\nCan you find one? Don’t be late!', indoorSafe: true },
      { id: 'find-tiny', text: 'Small and sneaky, hard to spy,\nFind something tiny - give it a try!', indoorSafe: true },
      { id: 'find-rough', text: 'Not smooth or soft, but bumpy instead,\nFind something rough - use your hands, not your head!', indoorSafe: true },
      { id: 'find-soft', text: 'Cosy, cuddly, gentle and light,\nFind something soft - snuggle it tight!', indoorSafe: true },
      { id: 'three-sticks', text: 'One, two, three, sticks in a row,\nCan you find three? Ready, set, go!', indoorSafe: false },
      { id: 'five-leaves', text: 'Falling and floating, red, brown and gold,\nCan you find five leaves to hold?', indoorSafe: false },
      { id: 'smell-nice', text: 'Take a big sniff, have a good smell,\nFind something lovely - can you tell?', indoorSafe: true }
    ],
    movement: [
      { id: 'jump-sheep', text: 'Jump like a sheep, one two three four five,\nHop hop hop - keep the wiggle alive!', indoorSafe: true },
      { id: 'stomp-truck', text: 'Stomp like a monster truck, big and loud,\nShow your grown-up - make them proud!', indoorSafe: true },
      { id: 'wiggle-worm', text: 'Wiggle like a worm down on the ground,\nCan you squiggle all around?', indoorSafe: true },
      { id: 'stretch-tree', text: 'Stretch up tall like a great big tree,\nArms out wide - as tall as can be!', indoorSafe: true },
      { id: 'tiptoe-mouse', text: 'Tiptoe soft like a tiny mouse,\nQuiet, quiet, all through the house!', indoorSafe: true },
      { id: 'gallop-pony', text: 'Gallop, gallop, like a happy pony,\nClip clop clip - fast then slow-ly!', indoorSafe: true },
      { id: 'spin-wheel', text: 'Spin around like a train wheel round,\nThen freeze still without a sound!', indoorSafe: true },
      { id: 'balance-foot', text: 'Balance still on just one foot,\nHold it steady, arms out, put!', indoorSafe: true },
      { id: 'crawl-turtle', text: 'Crawl real slow like a giant turtle,\nSteady steady, never a hurdle!', indoorSafe: true },
      { id: 'flap-bird', text: 'Flap your arms like a happy bird,\nFly around without a word!', indoorSafe: true }
    ],
    learning: [
      { id: 'letter-of-name', text: 'Find something that starts the very same way\nAs the first letter of your name today!', indoorSafe: true },
      { id: 'same-color-shirt', text: 'Look at your shirt, what colour so bright?\nFind something matching - out of sight!', indoorSafe: true },
      { id: 'count-4-rocks', text: 'One, two, three, four little rocks,\nCan you count them, ticking like clocks?', indoorSafe: false },
      { id: 'triangle-sticks', text: 'Three little sticks upon the ground,\nMake a triangle shape, all around!', indoorSafe: false },
      { id: 'big-and-small', text: 'Find something big and something small,\nBring them both - can you find them all?', indoorSafe: true },
      { id: 'starts-with-b', text: 'Look around for something new,\nStarting with the letter B - can you?', indoorSafe: true },
      { id: 'longer-than-foot', text: 'Find something longer than your foot,\nStretch it out - measure, it’s a hoot!', indoorSafe: true },
      { id: 'shorter-than-hand', text: 'Find something shorter than your hand,\nSmall and neat, isn’t that grand?', indoorSafe: true },
      { id: 'makes-a-sound', text: 'Shake it, tap it, give it a try,\nFind something noisy - hear it fly!', indoorSafe: true }
    ],
    kindness: [
      { id: 'high-five', text: 'Give your grown-up a great big cheer,\nA high five now - bring it here!', indoorSafe: true },
      { id: 'kind-thing', text: 'Say one kind thing, soft and true,\nMake someone smile - it’s up to you!', indoorSafe: true },
      { id: 'deep-breaths', text: 'Three big breaths, slow and deep,\nIn... and out... calm you’ll keep.', indoorSafe: true },
      { id: 'listen-quietly', text: 'Shh, be still, for ten seconds true,\nWhat can you hear near you?', indoorSafe: true },
      { id: 'notice-hear', text: 'Close your eyes, open your ears,\nWhat sound is the very first one that appears?', indoorSafe: true },
      { id: 'notice-smell', text: 'Take a breath, nice and slow,\nWhat’s one smell that you now know?', indoorSafe: true },
      { id: 'notice-feel', text: 'Reach out gently, touch something near,\nWhat does it feel like? Whisper it here.', indoorSafe: true },
      { id: 'thank-grownup', text: 'Turn around with a great big grin,\nThank your grown-up for playing with him or her!', indoorSafe: true }
    ]
  },

  // Safety reminders shown (and read aloud) every time Outside mode starts.
  outsideSafetyReminders: [
    'Play with a grown-up.',
    'Stay away from roads, water, animals, machinery, gates, and driveways.',
    'Your grown-up chooses where it is safe to explore.'
  ]
};
