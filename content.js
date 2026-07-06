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
  // The adventure story shell (see ADVENTURE-CONCEPT.md).
  // Every session is one "Adventure Day" in WiggleWaggle Valley with
  // Wiggle (girl), Waggle (boy) and Pip the sheepdog puppy. Each quest
  // below wraps one of the games with an intro and a star-award outro.
  // --------------------------------------------------------------------
  quests: {
    'wake-up': {
      name: 'The Sparkle Gate', zone: 'Home Hill',
      intro: 'The Sparkle Gate won’t open until we’re ready!\nTeeth and hair and shoes - then whoosh!',
      outro: 'The Sparkle Gate is open! What an explorer!'
    },
    'farm': {
      name: 'The Great Sheep Muddle', zone: 'Woolly Paddock',
      intro: 'Uh oh! The animals wiggled loose!\nCount them back before they hop the fence!',
      outro: 'Every animal is home! Woolly Paddock is happy again!'
    },
    'shapes': {
      name: 'The Shape Trail', zone: 'Shape Woods',
      intro: 'Shape clues mark the trail through the woods.\nFind the right one to unlock the old bridge!',
      outro: 'Click, clack - the old bridge is unlocked! On we go!'
    },
    'ride': {
      name: 'The Big Ride', zone: 'The Crossing',
      intro: 'Time to cross the valley!\nQuick - choose your ride!',
      outro: 'What a ride! We crossed the whole valley!'
    },
    'name-quest': {
      name: 'The Name Treasure', zone: 'Puddle Park',
      intro: 'Oh no, your name blew away in the wind!\nCollect every letter to open the treasure chest!',
      outro: 'The treasure chest is open! Your name did it!'
    },
    'outside': {
      name: 'Explorer Time', zone: 'The Big Outside',
      intro: 'Real explorer mission!\nGrab your grown-up - Pip’s already at the door!',
      outro: 'Explorer missions complete! Pip is SO proud!'
    }
  },

  // --------------------------------------------------------------------
  // The living Valley world (world.js). All the narration Pip uses while
  // the child explores the map. {name} and {place} get replaced.
  // Dora-style call-and-response + Seussy rhymes - edit freely!
  // --------------------------------------------------------------------
  world: {
    // Asked when the child is standing on the trail between places.
    whichWay: [
      'Which way should we wiggle, {name}?\nSay it LOUD - left or right? Then press the arrow!',
      'Hmm, hmm, which way to go?\nShout it out - then press to show!',
      'Pip’s nose is sniffing... adventure is near!\nLeft or right, {name}? Make it clear!'
    ],
    // Little cheers while Pip trots between places.
    encourage: [
      'Wiggle on, waggle on!',
      'Pitter-patter go Pip’s paws!',
      'Boing, boing, down the trail!',
      'Follow those paw prints!',
      'Almost there... keep going!'
    ],
    // Arriving at a place on the trail.
    foundPlace: 'We found {place}!\nPress the big GO button to visit!',
    // Trying to visit a place that isn't unlocked yet.
    locked: 'Not yet, not yet, the path says no!\nFinish the last stop, then go, go, GO!',
    // A completed place (star already earned) can be replayed.
    replay: '{place} again? Hooray, hooray!\nPress GO to play, play, play!',
    // Pip reacts when the child presses Wiggle/Jump out on the trail.
    wiggleReact: ['Wibble wobble, wiggle jiggle!', 'That wiggle made the flowers giggle!'],
    jumpReact: ['BOING! What a jump!', 'Higher than a happy hare!'],
    // After a star is earned and we're back in the valley.
    afterStar: 'A new Wiggle Star is shining bright!\nWhere to next, {name}? Left or right?'
  },

  // A movement moment before each place's game begins - the child moves
  // their whole body, then a grown-up (or the child) presses the button.
  // `action` is which controller button confirms it: 'wiggle' or 'jump'.
  moveBeats: {
    'wake-up':   { action: 'wiggle', line: 'Wiggle your arms like wobbly spaghetti,\nthen press the WIGGLE button - ready, steady!' },
    'farm':      { action: 'jump',   line: 'Jump like a spring lamb - one, two, three!\nThen press the JUMP button so Pip can see!' },
    'shapes':    { action: 'wiggle', line: 'Tiptoe-wiggle, quiet as a mouse,\nthen press WIGGLE to sneak past the tree-house!' },
    'ride':      { action: 'jump',   line: 'Stomp like a monster truck - STOMP STOMP STOMP!\nThen press the JUMP button with a great big WHOMP!' },
    'name-quest':{ action: 'wiggle', line: 'Wiggle your fingers like raindrops falling,\nthen press WIGGLE - the letters are calling!' },
    'outside':   { action: 'jump',   line: 'March on the spot, lift those knees!\nThen press JUMP - explorer, please!' }
  },

  // The Sparkle Gate's special opener: pick a gem, any gem - it's a
  // choice, not a test, so every colour is a happy answer.
  sparkleGems: {
    line: 'Oh no, oh great - we’ve found the Gate!\nPick a sparkle gem before it’s late!',
    gems: [
      { id: 'coral',    label: 'Red',    color: 'coral' },
      { id: 'sky',      label: 'Blue',   color: 'sky' },
      { id: 'sunshine', label: 'Yellow', color: 'sunshine' },
      { id: 'grass',    label: 'Green',  color: 'grass' }
    ],
    openLine: 'The {gem} gem goes gleam and glow -\nthe Sparkle Gate swings open... in we go!'
  },

  // The Big Ride: after choosing a vehicle, choose a silly way to go.
  // Every way is a happy choice; each has its own little line.
  rideWays: {
    line: 'Which way shall we ride? You choose, you say!\nOver, under, up or SPLOOSH - which way?',
    ways: [
      { id: 'bridge', label: 'Over the Bridge', emoji: '🌉', line: 'Clip-clop, clip-clop, over the bridge we bounce!' },
      { id: 'hill',   label: 'Up the Hill',     emoji: '⛰️', line: 'Up, up, up the hill - and WHEEE down the other side!' },
      { id: 'tunnel', label: 'Through the Tunnel', emoji: '🕳️', line: 'Into the tunnel - echo, echo, ECHO!' },
      { id: 'puddle', label: 'Through the Puddle', emoji: '💦', line: 'SPLOOSH! Right through the puddle - best way ever!' }
    ]
  },

  // The Great Sheep Muddle's opening sort round: the sheep rolled in
  // paint, and the child finds the right colour before the counting.
  sheepSort: {
    line: 'The sheep rolled in paint - oh what a muddle!\nFind the {color} sheep in the puddle!',
    colors: [
      { id: 'sky',      label: 'Blue',   hex: '#A8D8F7' },
      { id: 'coral',    label: 'Red',    hex: '#FFB3A6' },
      { id: 'sunshine', label: 'Yellow', hex: '#FFE29A' },
      { id: 'grass',    label: 'Green',  hex: '#C4EBA6' }
    ],
    winLine: 'That’s the one! What a colourful clue!'
  },

  // Spoken when the child first arrives in the Valley. {name} is replaced
  // with the child's name from Parent Setup.
  arrivalLines: [
    'Welcome to WiggleWaggle Valley, {name}!',
    'I’m Wiggle, and this is Waggle - and that waggy puppy is Pip!',
    'It’s a very wiggly day and we need YOUR help. Ready for an adventure?'
  ],

  // Spoken at the Sunset Meadow celebration when all six stars are earned.
  sunsetLines: [
    'You did it, {name}! Every single Wiggle Star!',
    'The whole valley is happy again. Time for the Sunset Dance Party!',
    'Wiggle, waggle, stomp and cheer - the best explorer of the year!'
  ],

  // --------------------------------------------------------------------
  // Game 1: WiggleWaggle Wake Up - morning routine, done in order.
  // --------------------------------------------------------------------
  // The optional `art` field names an SVG drawing in art.js (WW_ART). If a
  // step has no drawing yet, the TV simply shows the emoji instead.
  wakeUpSteps: [
    { id: 'brush-teeth',   label: 'Brush Teeth',   emoji: '🪥', art: 'toothbrush',
      rhyme: 'Brush, brush, shiny and bright,\nTeeth are ready, smiles feel right!' },
    { id: 'wash-face',     label: 'Wash Face',     emoji: '🧼', art: 'soap',
      rhyme: 'Splish splash, water on your face,\nNow you’re fresh for every place!' },
    { id: 'brush-hair',    label: 'Brush Hair',    emoji: '💇', art: 'hairbrush',
      rhyme: 'Swish and swirl, round and round,\nBouncy hair without a frown!' },
    { id: 'get-dressed',   label: 'Get Dressed',   emoji: '👕', art: 'tshirt',
      rhyme: 'Arms in sleeves, one two three,\nLook at you, so smart and free!' },
    { id: 'make-bed',      label: 'Make Bed',      emoji: '🛏️', art: 'bed',
      rhyme: 'Pull the blanket, pat it neat,\nMaking beds is such a treat!' },
    { id: 'eat-breakfast', label: 'Eat Breakfast', emoji: '🥣', art: 'bowl',
      rhyme: 'Yummy spoonfuls, warm and sweet,\nBreakfast power for busy feet!' },
    { id: 'drink-water',   label: 'Drink Water',   emoji: '🥤', art: 'water',
      rhyme: 'Glug, glug, glug, a big cool sip,\nWater power for your trip!' },
    { id: 'pack-bag',      label: 'Pack Bag',      emoji: '🎒', art: 'backpack',
      rhyme: 'Zip it, zip it, snug and tight,\nEverything is packed just right!' },
    { id: 'shoes-on',      label: 'Shoes On',      emoji: '👟', art: 'shoe',
      rhyme: 'Left shoe, right shoe, tap tap tap,\nReady now to skip and clap!' }
  ],

  // --------------------------------------------------------------------
  // Game 2: WiggleWaggle Farm Count - simple counting questions.
  // Each question needs: prompt rhyme, the emoji to repeat `count` times,
  // the correct count, and a couple of wrong choices to mix in.
  // --------------------------------------------------------------------
  // On Easy difficulty only questions with count <= 5 are used; the bigger
  // counts (6-8) appear on Medium. `art` names a drawing in art.js.
  farmQuestions: [
    { id: 'sheep', emoji: '🐑', art: 'sheep', count: 3, wrongChoices: [2, 4],
      rhyme: 'One little sheep gave a wiggle and leap,\nTwo more followed - how many sheep?' },
    { id: 'eggs', emoji: '🥚', art: 'egg', count: 4, wrongChoices: [3, 5],
      rhyme: 'Snug in the nest, warm in a row,\nCount the eggs before they go!' },
    { id: 'ducks', emoji: '🦆', art: 'duck', count: 2, wrongChoices: [1, 3],
      rhyme: 'Quack, quack, down by the pond,\nHow many ducks are swimming beyond?' },
    { id: 'tractor-wheels', emoji: '🛞', art: 'wheel', count: 4, wrongChoices: [2, 3],
      rhyme: 'Round and round the tractor rolls,\nCount the wheels - reach your goals!' },
    { id: 'cows', emoji: '🐄', art: 'cow', count: 2, wrongChoices: [1, 3],
      rhyme: 'Moo, moo, out in the sun,\nCount the cows - it’s so much fun!' },
    { id: 'pigs', emoji: '🐷', art: 'pig', count: 3, wrongChoices: [2, 5],
      rhyme: 'Pink pigs rolling in mud with glee,\nHow many pigs can you see?' },
    { id: 'puppies', emoji: '🐶', art: 'puppy', count: 3, wrongChoices: [2, 4],
      rhyme: 'Woof, woof, wagging tails so fast,\nHow many puppies running past?' },
    { id: 'flowers', emoji: '🌸', art: 'flower', count: 4, wrongChoices: [3, 5],
      rhyme: 'In the garden, bright and new,\nCount the flowers grown for you!' },
    { id: 'chickens', emoji: '🐔', art: 'chicken', count: 5, wrongChoices: [4, 6],
      rhyme: 'Cluck, cluck, scratching at the ground,\nHow many chickens strutting around?' },
    { id: 'apples', emoji: '🍎', art: 'apple', count: 6, wrongChoices: [5, 7],
      rhyme: 'High in the tree, shiny and red,\nCount the apples overhead!' },
    { id: 'carrots', emoji: '🥕', art: 'carrot', count: 7, wrongChoices: [6, 8],
      rhyme: 'Crunchy carrots in a row,\nCount them all before they grow!' },
    { id: 'butterflies', emoji: '🦋', art: 'butterfly', count: 8, wrongChoices: [7, 9],
      rhyme: 'Flutter, flutter, wings so bright,\nCount the butterflies in flight!' }
  ],

  // --------------------------------------------------------------------
  // Game 3: WiggleWaggle Shape Hunt - find the named shape among a mix.
  // `shapes` lists every shape shown on screen; `answer` is the correct one.
  // --------------------------------------------------------------------
  // `shapes` are shown on Easy; on Medium the `extraShapes` decoys join in
  // too, so there's more to look through. Rounds visit WiggleWaggle's silly
  // worlds: Pink Pigs & Polka-Dot Pancakes, Blue Boots & Bouncy Fruit...
  shapeHuntRounds: [
    { id: 'circle-cake', answer: 'circle',
      shapes: ['circle', 'square', 'triangle'], extraShapes: ['star', 'heart'],
      rhyme: 'Can you find the circle cake?\nNot the square one by the lake!' },
    { id: 'square-pancake', answer: 'square',
      shapes: ['square', 'star', 'circle'], extraShapes: ['triangle', 'heart'],
      rhyme: 'Pink pigs flip a polka-dot treat,\nFind the square one, ready to eat!' },
    { id: 'triangle-tree', answer: 'triangle',
      shapes: ['triangle', 'circle', 'star'], extraShapes: ['square', 'diamond'],
      rhyme: 'Triangle trees stand tall and neat,\nSpot the triangle at your feet!' },
    { id: 'star-jelly', answer: 'star',
      shapes: ['star', 'square', 'triangle'], extraShapes: ['circle', 'heart'],
      rhyme: 'Jiggly jelly wobbles and glows,\nFind the star before it goes!' },
    { id: 'star-pancake', answer: 'star',
      shapes: ['star', 'circle', 'square'], extraShapes: ['heart', 'diamond'],
      rhyme: 'Pink pigs flip pancakes into the air,\nFind the star-shaped one up there!' },
    { id: 'heart-fruit', answer: 'heart',
      shapes: ['heart', 'circle', 'star'], extraShapes: ['square', 'diamond'],
      rhyme: 'Bouncy fruit goes boing, boing, boing,\nFind the heart one - happy hunting!' },
    { id: 'circle-boot', answer: 'circle',
      shapes: ['circle', 'star', 'heart'], extraShapes: ['square', 'triangle'],
      rhyme: 'Blue boots splash in puddles round,\nFind the circle on the ground!' },
    { id: 'diamond-kite', answer: 'diamond',
      shapes: ['diamond', 'triangle', 'square'], extraShapes: ['star', 'circle'],
      rhyme: 'Up where breezy winds blow by,\nSpot the diamond kite so high!' }
  ],

  // Colours used to paint each shape instance so the game also touches on
  // colour recognition, not just shape recognition.
  shapeColors: ['coral', 'sky', 'sunshine', 'grass', 'pink'],

  // --------------------------------------------------------------------
  // Game 4: WiggleWaggle Ride - pick a vehicle, then a tiny challenge.
  // --------------------------------------------------------------------
  vehicles: [
    { id: 'train', label: 'Train', emoji: '🚂', art: 'train',
      challenge: 'The train needs 4 tickets. Can you count them?', count: 4, itemEmoji: '🎫', itemArt: 'ticket' },
    { id: 'monster-truck', label: 'Monster Truck', emoji: '🚙', art: 'monster-truck',
      challenge: 'The monster truck has 4 big wheels. Can you find all 4?', count: 4, itemEmoji: '🛞', itemArt: 'wheel' },
    { id: 'tractor', label: 'Tractor', emoji: '🚜', art: 'tractor',
      challenge: 'Can you find the green paddock?', count: null, colorTarget: 'grass' },
    { id: 'pony', label: 'Pony', emoji: '🐴', art: 'pony',
      challenge: 'The pony hops over 3 little logs. Can you count them?', count: 3, itemEmoji: '🪵', itemArt: 'log' },
    { id: 'rocket', label: 'Rocket', emoji: '🚀', art: 'rocket',
      challenge: 'Can you count the stars?', count: 5, itemEmoji: '⭐', itemArt: 'star-item' },
    { id: 'turtle', label: 'Giant Turtle', emoji: '🐢', art: 'turtle',
      challenge: 'The turtle carries 2 friends. Can you count them?', count: 2, itemEmoji: '🐦', itemArt: 'bird' }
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
      { id: 'smell-nice', text: 'Take a big sniff, have a good smell,\nFind something lovely - can you tell?', indoorSafe: true },
      { id: 'find-blue', text: 'The sky is blue, and other things too,\nCan you find something blue near you?', indoorSafe: true },
      { id: 'find-feather', text: 'Light as air, it floats and weaves,\nCan you find a feather in the leaves?', indoorSafe: false },
      { id: 'two-flowers', text: 'One flower, two flowers, petals so bright,\nFind two flowers - what a sight!', indoorSafe: false },
      { id: 'find-shadow', text: 'Stand in the sun, then turn around,\nCan you find your shadow on the ground?', indoorSafe: false }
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
      { id: 'flap-bird', text: 'Flap your arms like a happy bird,\nFly around without a word!', indoorSafe: true },
      { id: 'hop-bunny', text: 'Hop like a bunny, springy and quick,\nCan you do ten? That’s the trick!', indoorSafe: true },
      { id: 'sway-tree', text: 'Sway like a tree in a gentle breeze,\nWiggle your branches, bend your knees!', indoorSafe: true },
      { id: 'march-band', text: 'March like a band, knees up high,\nSwing your arms and wave to the sky!', indoorSafe: true },
      { id: 'slither-snake', text: 'Slither like a snake, smooth and low,\nWiggle left and right as you go!', indoorSafe: true }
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
      { id: 'makes-a-sound', text: 'Shake it, tap it, give it a try,\nFind something noisy - hear it fly!', indoorSafe: true },
      { id: 'count-steps', text: 'Count your steps as you walk, one to ten,\nThen turn around and count again!', indoorSafe: true },
      { id: 'find-two-same', text: 'Find two things that match just right,\nSame-same twins - hold them tight!', indoorSafe: true },
      { id: 'starts-with-s', text: 'Sssss like a snake, look and see,\nFind something starting with S - whee!', indoorSafe: true },
      { id: 'count-backwards', text: 'Five, four, three, two, one - what fun!\nCount backwards like a rocket run!', indoorSafe: true }
    ],
    kindness: [
      { id: 'high-five', text: 'Give your grown-up a great big cheer,\nA high five now - bring it here!', indoorSafe: true },
      { id: 'kind-thing', text: 'Say one kind thing, soft and true,\nMake someone smile - it’s up to you!', indoorSafe: true },
      { id: 'deep-breaths', text: 'Three big breaths, slow and deep,\nIn... and out... calm you’ll keep.', indoorSafe: true },
      { id: 'listen-quietly', text: 'Shh, be still, for ten seconds true,\nWhat can you hear near you?', indoorSafe: true },
      { id: 'notice-hear', text: 'Close your eyes, open your ears,\nWhat sound is the very first one that appears?', indoorSafe: true },
      { id: 'notice-smell', text: 'Take a breath, nice and slow,\nWhat’s one smell that you now know?', indoorSafe: true },
      { id: 'notice-feel', text: 'Reach out gently, touch something near,\nWhat does it feel like? Whisper it here.', indoorSafe: true },
      { id: 'thank-grownup', text: 'Turn around with a great big grin,\nThank your grown-up for playing with him or her!', indoorSafe: true },
      { id: 'wave-hello', text: 'Wave a big hello, grin and glow,\nFriendly feelings, watch them grow!', indoorSafe: true },
      { id: 'gentle-hug', text: 'Open your arms up big and wide,\nGive a gentle hug with pride!', indoorSafe: true },
      { id: 'tidy-one-thing', text: 'Pick up one thing, put it away,\nHelping out just makes the day!', indoorSafe: true }
    ]
  },

  // Safety reminders shown (and read aloud) every time Outside mode starts.
  outsideSafetyReminders: [
    'Play with a grown-up.',
    'Stay away from roads, water, animals, machinery, gates, and driveways.',
    'Your grown-up chooses where it is safe to explore.'
  ]
};
