// ============================================================================
// WiggleWaggle Valley - THE adventure content file
// ----------------------------------------------------------------------------
// EVERYTHING about the 10 locations lives here: names, places, rhymes,
// audio clip paths, video paths, challenge instructions, badges and the
// unlock order. Edit this file to change the adventure - nothing else
// needs to change.
//
//   - place names ......... `title` and `place`
//   - rhyming prompts ..... `introText` / `rewardText`
//   - voice clips ......... `introAudio` / `rewardAudio` (MP3s in /audio/voice/)
//   - videos .............. `introVideo` (MP4s in /videos/) - if the file
//                           doesn't exist yet, a cute animated placeholder
//                           plays instead, so missing media never crashes
//   - challenges .......... `challenge` (see the types list below)
//   - reward names ........ `badge` (name + emoji shown on the sticker)
//   - reward effect ....... `rewardEffect`: sparkle | bubbles | splash | dance
//   - unlock order ........ simply the order of this list (top = first)
//
// CHALLENGE TYPES:
//   'gem-wiggle' - pick a colour gem, then a Ready-3-2-1 wiggle countdown
//   'routine'    - watch/do along with the video, then press the big
//                  action button ("I brushed my teeth!")
//   'stomp'      - Ready-3-2-1 countdown, do the movement, press Done
//   'game'       - plays one of the built-in learning games (play.js);
//                  `game` says which: farm | shapes | ride | name-quest |
//                  outside. `movementPrompt` runs as a warm-up beat first.
// ============================================================================

const WW_ADVENTURES = {

  list: [
    {
      id: 'sparkle-gate',
      title: 'The Sparkle Gate', place: 'Home Hill',
      art: 'gate', emoji: '✨',
      introText: 'Oh no, oh great - we’ve found the gate!\nIt only opens if we wiggle straight!',
      introAudio: '/audio/voice/sparkle-gate-intro.m4a',
      introVideo: '/videos/gate-sparkle.mp4',
      challenge: {
        type: 'gem-wiggle',
        instruction: 'Pick a sparkle gem on the phone!',
        movementPrompt: 'Wiggle your arms to open the gate!',
        countdownWord: 'WIGGLE!'
      },
      rewardText: 'The gate sparkles open - what a wiggle!',
      rewardAudio: '/audio/voice/sparkle-gate-success.m4a',
      rewardEffect: 'sparkle',
      badge: { name: 'Gate Wiggler', emoji: '✨' }
    },
    {
      id: 'toothbrush-cave',
      title: 'The Toothbrush Cave', place: 'Bathroom Mountain',
      art: 'toothbrush', emoji: '🪥',
      introText: 'Brushy brush, swish and shine,\ncan you brush along in time?',
      introAudio: '/audio/voice/toothbrush-cave-intro.m4a',
      introVideo: '/videos/tooth-brushing.mp4',
      challenge: {
        // The full brush-along cartoon (ToothbrushingScene in scenes.js):
        // a child at the basin brushes in stages while the real child
        // copies. `stepSeconds` is how long each brushing stage lasts.
        type: 'scene', scene: 'toothbrushing',
        instruction: 'Brush along with the cartoon child!',
        movementPrompt: 'Move your toothbrush round and round.',
        actionButton: 'I brushed!',
        stepSeconds: 3.5
      },
      rewardText: 'Sparkle smile! You did it!',
      rewardAudio: '/audio/voice/toothbrush-cave-success.m4a',
      rewardEffect: 'sparkle',
      badge: { name: 'Toothbrush Star', emoji: '🪥' }
    },
    {
      id: 'sheep-muddle',
      title: 'The Great Sheep Muddle', place: 'Woolly Paddock',
      art: 'sheep', emoji: '🐑',
      introText: 'One sheep, two sheep, over they go!\nCan you count them nice and slow?',
      introAudio: '/audio/voice/sheep-muddle-intro.m4a',
      introVideo: '/videos/sheep-jump.mp4',
      challenge: {
        // The paddock mini-game (SheepMuddleScene in scenes.js): five
        // personality sheep jump the fence one by one, the child counts.
        type: 'scene', scene: 'sheep',
        instruction: 'Count the sheep as they jump the fence!',
        movementPrompt: 'Jump like a spring lamb - one, two, three!',
        sheepCount: 5
      },
      rewardText: 'The sheep are dancing - every one is home!',
      rewardAudio: '/audio/voice/sheep-muddle-success.m4a',
      rewardEffect: 'dance',
      badge: { name: 'Sheep Counter', emoji: '🐑' }
    },
    {
      id: 'gumboot-stomp',
      title: 'The Gumboot Stomp', place: 'Muddy Meadow',
      art: 'shoe', emoji: '🥾',
      introText: 'Boots on feet, stomp stomp stomp!\nCan you march until we stop?',
      introAudio: '/audio/voice/gumboot-stomp-intro.m4a',
      introVideo: '/videos/gumboots.mp4',
      challenge: {
        type: 'stomp',
        instruction: 'Stomp your feet FIVE big times!',
        movementPrompt: 'Stomp, stomp, stomp, stomp, STOMP!',
        countdownWord: 'STOMP!',
        actionButton: 'We stomped 5 times!'
      },
      rewardText: 'SPLOOSH! What a marvellous muddy stomp!',
      rewardAudio: '/audio/voice/gumboot-stomp-success.m4a',
      rewardEffect: 'splash',
      badge: { name: 'Gumboot Stomper', emoji: '🥾' }
    },
    {
      id: 'washy-hands',
      title: 'The Washy Hands Waterfall', place: 'Bubble Brook',
      art: 'soap', emoji: '🫧',
      introText: 'Soap and bubbles, scrub scrub scrub,\nwash those hands with rub rub rub!',
      introAudio: '/audio/voice/washy-hands-intro.m4a',
      introVideo: '/videos/wash-hands.mp4',
      challenge: {
        type: 'routine',
        instruction: 'Wash along with the video!',
        movementPrompt: 'Rub those bubbly hands together.',
        actionButton: 'My hands are clean!'
      },
      rewardText: 'Bubbles everywhere! Squeaky clean!',
      rewardAudio: '/audio/voice/washy-hands-success.m4a',
      rewardEffect: 'bubbles',
      badge: { name: 'Bubble Boss', emoji: '🫧' }
    },
    {
      id: 'shape-trail',
      title: 'The Shape Trail', place: 'Shapey Woods',
      art: 'shape:triangle:coral', emoji: '🔺',
      introText: 'Round and pointy, big and small,\ncan you find the shapes hidden through them all?',
      introAudio: '/audio/voice/shape-trail-intro.m4a',
      introVideo: '/videos/shape-trail.mp4',
      challenge: {
        // The woods mini-game (ShapeTrailScene in scenes.js): proper SVG
        // shapes hidden among the trees, each in its CORRECT colour.
        // Edit colours/labels here; `rounds` = how many shapes to find.
        type: 'scene', scene: 'shapes',
        instruction: 'Find the shape Pip asks for!',
        movementPrompt: 'Tiptoe-wiggle, quiet as a mouse!',
        rounds: 3,
        shapeSet: [
          { shape: 'circle',    color: '#E0533F', label: 'Red Circle',       voice: 'find-red-circle' },
          { shape: 'square',    color: '#4D9DE0', label: 'Blue Square',      voice: 'find-blue-square' },
          { shape: 'star',      color: '#FFC93C', label: 'Yellow Star',      voice: 'find-yellow-star' },
          { shape: 'triangle',  color: '#5CB85C', label: 'Green Triangle',   voice: 'find-green-triangle' },
          { shape: 'rectangle', color: '#9B7EDE', label: 'Purple Rectangle', voice: 'find-purple-rectangle' },
          { shape: 'heart',     color: '#F7A8C4', label: 'Pink Heart',       voice: 'find-pink-heart' }
        ]
      },
      rewardText: 'The shapes are bouncing with joy - you found them all!',
      rewardAudio: '/audio/voice/shape-trail-success.m4a',
      rewardEffect: 'sparkle',
      badge: { name: 'Shape Finder', emoji: '🔺' }
    },
    {
      id: 'big-ride',
      title: 'The Big Ride', place: 'The Crossing',
      art: 'train', emoji: '🚂',
      introText: 'Bridge or tunnel, hill or slide,\nwhich way should we take the ride?',
      introAudio: '/audio/voice/big-ride-intro.m4a',
      introVideo: '/videos/big-ride.mp4',
      challenge: {
        type: 'game', game: 'ride',
        movementPrompt: 'Stomp like a monster truck - STOMP STOMP STOMP!',
        countdownWord: 'STOMP!'
      },
      rewardText: 'What a ride! We crossed the whole valley!',
      rewardAudio: '/audio/voice/big-ride-success.m4a',
      rewardEffect: 'sparkle',
      badge: { name: 'Big Rider', emoji: '🚂' }
    },
    {
      id: 'name-treasure',
      title: 'The Name Treasure', place: 'Puddle Park',
      art: 'letters', emoji: '🔤',
      introText: 'Letters, letters, jump and shine,\ncan we find the ones in your name this time?',
      introAudio: '/audio/voice/name-treasure-intro.m4a',
      introVideo: '/videos/name-letters.mp4',
      challenge: {
        type: 'game', game: 'name-quest',
        movementPrompt: 'Wiggle your fingers like raindrops falling!',
        countdownWord: 'WIGGLE!'
      },
      rewardText: 'The letters fly into the treasure chest - your name did it!',
      rewardAudio: '/audio/voice/name-treasure-success.m4a',
      rewardEffect: 'sparkle',
      badge: { name: 'Name Hero', emoji: '🔤' }
    },
    {
      id: 'tidy-up-trail',
      title: 'The Tidy-Up Trail', place: 'Messy Meadow',
      art: 'backpack', emoji: '🧸',
      introText: 'Pick it, plonk it, pop it away,\ntidy one thing then we can play!',
      introAudio: '/audio/voice/tidy-up-trail-intro.m4a',
      introVideo: '/videos/tidy-up.mp4',
      challenge: {
        type: 'routine',
        instruction: 'Put one toy away, nice and neat!',
        movementPrompt: 'Pick it up... plonk it away!',
        actionButton: 'I tidied one thing!'
      },
      rewardText: 'The meadow sparkles - what a helper!',
      rewardAudio: '/audio/voice/tidy-up-trail-success.m4a',
      rewardEffect: 'sparkle',
      badge: { name: 'Tidy Trail Helper', emoji: '🧸' }
    },
    {
      id: 'explorer-time',
      title: 'Explorer Time', place: 'The Big Outside',
      art: 'tree', emoji: '🌳',
      introText: 'Look around, what can you see?\nFind something green and show it to me!',
      introAudio: '/audio/voice/explorer-time-intro.m4a',
      introVideo: '/videos/outside-mission.mp4',
      challenge: {
        type: 'game', game: 'outside',
        movementPrompt: 'March on the spot, lift those knees!',
        countdownWord: 'MARCH!'
      },
      rewardText: 'Explorer missions complete - Pip is SO proud!',
      rewardAudio: '/audio/voice/explorer-time-success.m4a',
      rewardEffect: 'sparkle',
      badge: { name: 'Outside Explorer', emoji: '🌳' }
    }
  ],

  // The learning games call questComplete() with their old internal ids;
  // this maps them back to the location that hosted them.
  legacyMap: {
    'farm': 'sheep-muddle',
    'shapes': 'shape-trail',
    'ride': 'big-ride',
    'name-quest': 'name-treasure',
    'outside': 'explorer-time',
    'wake-up': 'sparkle-gate'
  },

  byId(id) {
    return this.list.find(a => a.id === id) || this.list.find(a => a.id === this.legacyMap[id]) || null;
  }
};

window.WW_ADVENTURES = WW_ADVENTURES;
