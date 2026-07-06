// ============================================================================
// WiggleWaggle voice script - THE recording manifest
// ----------------------------------------------------------------------------
// Every line of narration in the game, in one place. Each entry is one
// audio clip the game will look for in audio/voice/.
//
// TO RECORD REAL VOICES: read each `text` aloud in the given `mood`
// (warm female storyteller, gentle preschool-TV pace) and save the
// recording at the `file` path (MP3, M4A or WAV all work - keep the file
// name, change the extension in this file if needed).
//
// TO REGENERATE PLACEHOLDER VOICES: run ./generate-voice-clips.sh - it
// reads THIS file and re-renders every line with the Mac's built-in
// "Karen" voice. Placeholders are smooth but still synthetic; real
// recordings drop straight in on top.
//
// If a file is missing the game shows subtitles, logs a console warning
// naming the missing file, and quietly falls back to browser speech.
// ============================================================================

const WW_VOICE_SCRIPT = [

  // ---- Pip in the valley --------------------------------------------------
  { id: 'pip-welcome',
    text: 'Welcome to WiggleWaggle Valley! I’m Wiggle, and this is Waggle - and that waggy puppy is Pip! It’s a very wiggly day and we need YOUR help. Ready for an adventure?',
    file: '/audio/voice/pip-welcome.m4a', mood: 'warm, excited welcome' },
  { id: 'where-should-we-go',
    text: 'A new Wiggle Star is shining bright! Where should we go next - left or right?',
    file: '/audio/voice/where-should-we-go.m4a', mood: 'curious, inviting' },
  { id: 'well-done',
    text: 'Well done! You’re a wonderful wiggler!',
    file: '/audio/voice/well-done.m4a', mood: 'proud, celebratory' },
  { id: 'try-again',
    text: 'Good try! Let’s have another go!',
    file: '/audio/voice/try-again.m4a', mood: 'gentle, encouraging - never disappointed' },
  { id: 'pip-cheer',
    text: 'Hooray hooray! Pip is doing a happy dance!',
    file: '/audio/voice/pip-cheer.m4a', mood: 'bouncy, delighted' },

  // ---- Location intros & rewards (texts mirror adventures.js) -------------
  { id: 'sparkle-gate-intro',
    text: 'Oh no, oh great - we’ve found the gate! It only opens if we wiggle straight!',
    file: '/audio/voice/sparkle-gate-intro.m4a', mood: 'playful surprise' },
  { id: 'sparkle-gate-success',
    text: 'The gate sparkles open - what a wiggle! Badge unlocked: Gate Wiggler! You earned a Wiggle Star!',
    file: '/audio/voice/sparkle-gate-success.m4a', mood: 'celebratory' },
  { id: 'toothbrush-cave-intro',
    text: 'Brushy brush, swish and shine, can you brush along in time?',
    file: '/audio/voice/toothbrush-cave-intro.m4a', mood: 'warm, playful, encouraging' },
  { id: 'toothbrush-cave-success',
    text: 'Sparkle smile! You did it! Badge unlocked: Toothbrush Star! You earned a Wiggle Star!',
    file: '/audio/voice/toothbrush-cave-success.m4a', mood: 'proud, sparkly' },
  { id: 'sheep-muddle-intro',
    text: 'One sheep, two sheep, over they go! Can you count them nice and slow?',
    file: '/audio/voice/sheep-muddle-intro.m4a', mood: 'sing-song counting rhythm' },
  { id: 'sheep-muddle-success',
    text: 'The sheep are dancing - every one is home! Badge unlocked: Sheep Counter! You earned a Wiggle Star!',
    file: '/audio/voice/sheep-muddle-success.m4a', mood: 'celebratory, giggly' },
  { id: 'gumboot-stomp-intro',
    text: 'Boots on feet, stomp stomp stomp! Can you march until we stop?',
    file: '/audio/voice/gumboot-stomp-intro.m4a', mood: 'marching rhythm, energetic' },
  { id: 'gumboot-stomp-success',
    text: 'SPLOOSH! What a marvellous muddy stomp! Badge unlocked: Gumboot Stomper! You earned a Wiggle Star!',
    file: '/audio/voice/gumboot-stomp-success.m4a', mood: 'gleeful' },
  { id: 'washy-hands-intro',
    text: 'Soap and bubbles, scrub scrub scrub, wash those hands with rub rub rub!',
    file: '/audio/voice/washy-hands-intro.m4a', mood: 'bubbly, rhythmic' },
  { id: 'washy-hands-success',
    text: 'Bubbles everywhere! Squeaky clean! Badge unlocked: Bubble Boss! You earned a Wiggle Star!',
    file: '/audio/voice/washy-hands-success.m4a', mood: 'delighted' },
  { id: 'shape-trail-intro',
    text: 'Round and pointy, big and small, can you find the shapes hidden through them all?',
    file: '/audio/voice/shape-trail-intro.m4a', mood: 'mysterious, playful' },
  { id: 'shape-trail-success',
    text: 'The shapes are bouncing with joy - you found them all! Badge unlocked: Shape Finder! You earned a Wiggle Star!',
    file: '/audio/voice/shape-trail-success.m4a', mood: 'celebratory' },
  { id: 'big-ride-intro',
    text: 'Bridge or tunnel, hill or slide, which way should we take the ride?',
    file: '/audio/voice/big-ride-intro.m4a', mood: 'adventurous choice' },
  { id: 'big-ride-success',
    text: 'What a ride! We crossed the whole valley! Badge unlocked: Big Rider! You earned a Wiggle Star!',
    file: '/audio/voice/big-ride-success.m4a', mood: 'windswept, thrilled' },
  { id: 'name-treasure-intro',
    text: 'Letters, letters, jump and shine, can we find the ones in your name this time?',
    file: '/audio/voice/name-treasure-intro.m4a', mood: 'treasure-hunt excitement' },
  { id: 'name-treasure-success',
    text: 'The letters fly into the treasure chest - your name did it! Badge unlocked: Name Hero! You earned a Wiggle Star!',
    file: '/audio/voice/name-treasure-success.m4a', mood: 'triumphant' },
  { id: 'tidy-up-trail-intro',
    text: 'Pick it, plonk it, pop it away, tidy one thing then we can play!',
    file: '/audio/voice/tidy-up-trail-intro.m4a', mood: 'cheerful helper energy' },
  { id: 'tidy-up-trail-success',
    text: 'The meadow sparkles - what a helper! Badge unlocked: Tidy Trail Helper! You earned a Wiggle Star!',
    file: '/audio/voice/tidy-up-trail-success.m4a', mood: 'warm, proud' },
  { id: 'explorer-time-intro',
    text: 'Look around, what can you see? Find something green and show it to me!',
    file: '/audio/voice/explorer-time-intro.m4a', mood: 'explorer wonder' },
  { id: 'explorer-time-success',
    text: 'Explorer missions complete - Pip is SO proud! Badge unlocked: Outside Explorer! You earned a Wiggle Star!',
    file: '/audio/voice/explorer-time-success.m4a', mood: 'proud' },

  // ---- Toothbrush Cave brush-along steps ----------------------------------
  { id: 'tb-step-wave',
    text: 'We’ve found the basin in Toothbrush Cave! Say hello, grab your brush!',
    file: '/audio/voice/tb-step-wave.m4a', mood: 'welcoming' },
  { id: 'tb-step-paste',
    text: 'Squeeze the toothpaste - just a tiny pea!',
    file: '/audio/voice/tb-step-paste.m4a', mood: 'instructive, fun' },
  { id: 'tb-step-left',
    text: 'Round and round on this side.',
    file: '/audio/voice/tb-step-left.m4a', mood: 'calm, rhythmic' },
  { id: 'tb-step-right',
    text: 'Now the other side.',
    file: '/audio/voice/tb-step-right.m4a', mood: 'calm, rhythmic' },
  { id: 'tb-step-top',
    text: 'Top teeth sparkle!',
    file: '/audio/voice/tb-step-top.m4a', mood: 'bright' },
  { id: 'tb-step-bottom',
    text: 'Bottom teeth shine!',
    file: '/audio/voice/tb-step-bottom.m4a', mood: 'bright' },
  { id: 'tb-step-rinse',
    text: 'Rinse, grin, sparkle time!',
    file: '/audio/voice/tb-step-rinse.m4a', mood: 'joyful finish' },

  // ---- Sheep Muddle -------------------------------------------------------
  { id: 'sheep-count-ask',
    text: 'How many sheep jumped over the fence? Press the number on your phone!',
    file: '/audio/voice/sheep-count-ask.m4a', mood: 'curious question, waits for answer' },
  { id: 'sheep-count-again',
    text: 'Let’s count them again, nice and slow!',
    file: '/audio/voice/sheep-count-again.m4a', mood: 'gentle, patient' },

  // ---- Shape Trail ----------------------------------------------------------
  { id: 'find-red-circle',    text: 'Can you find the red circle?',      file: '/audio/voice/find-red-circle.m4a',    mood: 'searching, playful' },
  { id: 'find-blue-square',   text: 'Can you find the blue square?',     file: '/audio/voice/find-blue-square.m4a',   mood: 'searching, playful' },
  { id: 'find-yellow-star',   text: 'Can you find the yellow star?',     file: '/audio/voice/find-yellow-star.m4a',   mood: 'searching, playful' },
  { id: 'find-green-triangle',text: 'Can you find the green triangle?',  file: '/audio/voice/find-green-triangle.m4a',mood: 'searching, playful' },
  { id: 'find-purple-rectangle', text: 'Can you find the purple rectangle?', file: '/audio/voice/find-purple-rectangle.m4a', mood: 'searching, playful' },
  { id: 'find-pink-heart',    text: 'Can you find the pink heart?',      file: '/audio/voice/find-pink-heart.m4a',    mood: 'searching, playful' },
  { id: 'shape-found',
    text: 'You found it! Into the shape basket it goes!',
    file: '/audio/voice/shape-found.m4a', mood: 'delighted' }
];

// Look a line up by id: WW_VOICE.line('tb-step-left') -> { text, file }
const WW_VOICE = {
  line(id) {
    return WW_VOICE_SCRIPT.find(l => l.id === id) || null;
  },
  say(id) {
    const l = this.line(id);
    if (l && window.WW_AUDIO) WW_AUDIO.narrate(l.text, l.file);
    return l;
  }
};

window.WW_VOICE_SCRIPT = WW_VOICE_SCRIPT;
window.WW_VOICE = WW_VOICE;
