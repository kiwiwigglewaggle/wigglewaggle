// ============================================================================
// WiggleWaggle - TV screen logic (public/play.html loads this file)
// ----------------------------------------------------------------------------
// This file is the "brain" of the game. It:
//   - asks the server for a room code and shows it
//   - listens for button presses relayed from the phone remote
//   - runs a simple scene state machine (one function per scene)
//   - speaks instructions aloud with the browser's built-in text-to-speech
//   - tells the server what buttons the remote should currently show
//
// Everything the child sees lives in the #app element. Each scene function
// is responsible for rendering itself into #app and telling the remote
// (via sendState) which buttons are relevant right now.
// ============================================================================

const socket = io();

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
const app = document.getElementById('app');
const startOverlay = document.getElementById('start-overlay');

let profile = loadProfile(); // { name, ageRange, animal, vehicle, difficulty, soundOn, indoorOutside }
let soundOn = true;
let safeMode = false;
let lastInstruction = '';
let currentSceneId = 'connect';

function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem('wigglewaggle-profile')) || null;
  } catch (e) {
    return null;
  }
}

function saveProfile(p) {
  profile = p;
  localStorage.setItem('wigglewaggle-profile', JSON.stringify(p));
}

function clearProfile() {
  profile = null;
  localStorage.removeItem('wigglewaggle-profile');
}

// Tell the phone remote what's on screen + which buttons make sense now.
function sendState(sceneId, buttons, extra) {
  currentSceneId = sceneId;
  socket.emit('tv:state', Object.assign({
    sceneId,
    buttons,
    childName: profile ? profile.name : null,
    safeMode
  }, extra || {}));
}

// Speak a line aloud (unless sound is off). Also remembered for "Repeat".
function speak(text) {
  lastInstruction = text;
  if (!soundOn) return;
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel(); // don't stack up sentences
  const utter = new SpeechSynthesisUtterance(text.replace(/\n/g, ' '));
  utter.rate = 0.95;
  utter.pitch = 1.15;
  window.speechSynthesis.speak(utter);
}

function repeatInstruction() {
  if (lastInstruction) speak(lastInstruction);
}

function pick(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function shuffle(array) {
  const copy = array.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ---------------------------------------------------------------------------
// Start overlay - browsers require a tap before audio can play.
// ---------------------------------------------------------------------------
document.getElementById('start-adventure-sound').addEventListener('click', () => {
  // A near-silent "warm up" utterance unlocks speech synthesis for later use.
  if ('speechSynthesis' in window) {
    const warmup = new SpeechSynthesisUtterance(' ');
    warmup.volume = 0;
    window.speechSynthesis.speak(warmup);
  }
  startOverlay.style.display = 'none';
  connectToServer();
});

// ---------------------------------------------------------------------------
// Connection: ask the server for a room code, show it, wait for a remote.
// ---------------------------------------------------------------------------
function connectToServer() {
  socket.emit('tv:create-room');
}

socket.on('tv:room-created', ({ code }) => {
  renderConnectScreen(code, false);
});

socket.on('tv:remote-connected', () => {
  if (profile) {
    goToHome(true);
  } else {
    renderWaitingForSetup();
  }
});

socket.on('tv:remote-disconnected', () => {
  // Gentle - the game keeps running, it just reminds the parent.
  const note = document.getElementById('remote-status');
  if (note) note.textContent = 'Phone remote disconnected. Reopen /remote and enter the room code again.';
});

// Every button press from the phone arrives here. A small set of buttons
// (sound, repeat, stop) work the same in every scene, so we handle those
// first; anything else is routed to whichever scene is currently active
// via `window.__wwHandleButton`.
socket.on('tv:remote-button', (payload) => {
  if (payload.id === 'sound-on') { soundOn = true; return; }
  if (payload.id === 'sound-off') { soundOn = false; window.speechSynthesis && window.speechSynthesis.cancel(); return; }
  if (payload.id === 'repeat-instruction') { repeatInstruction(); return; }
  if (payload.id === 'stop-adventure') { exitGame(); return; }
  if (payload.id === 'settings') { goToParentSettings(); return; }

  if (typeof window.__wwHandleButton === 'function') {
    window.__wwHandleButton(payload);
  }
});

function renderConnectScreen(code, remoteConnected) {
  app.innerHTML = `
    <div class="screen">
      <div class="card">
        <p class="eyebrow">WiggleWaggle</p>
        <h1 style="font-size:2rem; margin: 6px 0 18px;">Move. Play. Learn.</h1>
        <p style="font-size:1.1rem;">On your phone, open the remote and type this code:</p>
        <div class="room-code">${code}</div>
        <p id="remote-status" style="margin-top:22px; color:#8a7fae;">Waiting for the phone remote to connect${dots()}</p>
      </div>
    </div>
  `;
}

function dots() {
  return '<span class="pawprint-bounce">🐾</span>';
}

function renderWaitingForSetup() {
  app.innerHTML = `
    <div class="screen">
      <div class="card">
        <p class="eyebrow">Almost ready!</p>
        <h1 style="font-size:1.8rem;">Parent setup is happening on the phone ${dots()}</h1>
        <p style="margin-top:10px; color:#8a7fae;">Enter your child's name and a few preferences on the remote to begin.</p>
      </div>
    </div>
  `;
  sendState('parent-setup', []);
}

// Remote sends the completed parent setup form here.
socket.on('tv:parent-setup', (data) => {
  saveProfile(data);
  goToHome(true);
});

// ---------------------------------------------------------------------------
// Home screen + main menu
// ---------------------------------------------------------------------------
const MENU_ITEMS = [
  { id: 'wake-up',   label: 'WiggleWaggle Wake Up',   emoji: '🌞' },
  { id: 'farm',      label: 'WiggleWaggle Farm Count', emoji: '🐑' },
  { id: 'shapes',    label: 'WiggleWaggle Shape Hunt', emoji: '🔺' },
  { id: 'ride',      label: 'WiggleWaggle Ride',       emoji: '🚂' },
  { id: 'name-quest',label: 'WiggleWaggle Name Quest', emoji: '🔤' },
  { id: 'outside',   label: 'WiggleWaggle Outside',    emoji: '🌳' },
  { id: 'settings',  label: 'Parent Settings',         emoji: '🔒' }
];

function goToHome(justStartedAdventure) {
  app.innerHTML = `
    <div class="screen">
      <p class="eyebrow">Welcome to WiggleWaggle!</p>
      <h1 style="font-size:2.4rem; margin-bottom: 22px;">Move. Play. Learn.</h1>
      ${profile ? `<p style="font-size:1.3rem; margin-bottom: 18px;">Good morning, <strong>${escapeHtml(profile.name)}</strong>! Are you ready to WiggleWaggle?</p>` : ''}
      <svg class="wiggly-trail" viewBox="0 0 400 28" style="max-width:420px;"><path d="M0 14 Q 50 0, 100 14 T 200 14 T 300 14 T 400 14" /></svg>
      <div id="home-menu" class="card" style="margin-top:18px;">
        ${MENU_ITEMS.map(item => `
          <div style="display:flex; align-items:center; gap:14px; padding:10px 4px; border-bottom:1px solid var(--line); text-align:left;">
            <span style="font-size:1.6rem;">${item.emoji}</span>
            <span style="font-weight:800;">${item.label}</span>
          </div>
        `).join('')}
      </div>
      <p style="margin-top:16px; color:#8a7fae;">Choose a game on your phone remote!</p>
    </div>
  `;

  if (profile) speak(`Good morning, ${profile.name}! Are you ready to WiggleWaggle?`);
  sendState('home', MENU_ITEMS.map(m => ({ id: m.id, label: m.label, emoji: m.emoji })), { justStartedAdventure: !!justStartedAdventure });

  window.__wwHandleButton = (payload) => {
    if (MENU_ITEMS.some(m => m.id === payload.id) && payload.id !== 'settings') {
      startScene(payload.id);
    }
  };
}

function startScene(sceneId) {
  const scenes = {
    'wake-up': sceneWakeUp,
    'farm': sceneFarmCount,
    'shapes': sceneShapeHunt,
    'ride': sceneRide,
    'name-quest': sceneNameQuest,
    'outside': sceneOutside
  };
  if (scenes[sceneId]) scenes[sceneId]();
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// A small "back to menu" control embedded at the top of every scene.
function sceneShell(titleEmoji, title, bodyHtml) {
  return `
    <div class="screen">
      <p class="eyebrow">${titleEmoji} ${title}</p>
      <div class="card" style="margin-top: 10px;">
        ${bodyHtml}
      </div>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// Game 1: WiggleWaggle Wake Up
// ---------------------------------------------------------------------------
function sceneWakeUp() {
  const steps = WW_CONTENT.wakeUpSteps;
  let stepIndex = 0;
  let done = [];

  function render() {
    const current = steps[stepIndex];
    if (!current) {
      app.innerHTML = sceneShell('🌞', 'Wake Up', `
        <div style="font-size:3rem;">🎉</div>
        <h2>All done! Great start to the day, ${profile ? escapeHtml(profile.name) : 'friend'}!</h2>
      `);
      speak(`All done! Great start to the day, ${profile ? profile.name : 'friend'}!`);
      sendState('wake-up', [{ id: 'menu', label: 'Back to Menu', emoji: '🏠' }]);
      window.__wwHandleButton = (p) => { if (p.id === 'menu') goToHome(); };
      return;
    }
    app.innerHTML = sceneShell('🌞', 'Wake Up', `
      <div style="font-size:4rem;">${current.emoji}</div>
      <p style="white-space:pre-line; font-size:1.3rem; font-weight:700;">${current.rhyme}</p>
      <div style="margin-top:14px; display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
        ${steps.map((s, i) => `<span class="pill" style="background:${done.includes(s.id) ? 'var(--grass)' : 'var(--cream)'};">${s.emoji}</span>`).join('')}
      </div>
    `);
    speak(current.rhyme);
    sendState('wake-up', steps.map(s => ({
      id: s.id, label: s.label, emoji: s.emoji, disabled: done.includes(s.id)
    })));
  }

  window.__wwHandleButton = (payload) => {
    const step = steps[stepIndex];
    if (!step) return;
    if (payload.id === step.id) {
      done.push(step.id);
      stepIndex += 1;
      render();
    } else if (steps.some(s => s.id === payload.id)) {
      speak(`Let's do "${step.label}" first!`);
    }
  };

  render();
}

// ---------------------------------------------------------------------------
// Game 2: WiggleWaggle Farm Count
// ---------------------------------------------------------------------------
function sceneFarmCount(questionPool) {
  const pool = questionPool || shuffle(WW_CONTENT.farmQuestions);
  const question = pool[0];
  const remaining = pool.slice(1);

  if (!question) {
    app.innerHTML = sceneShell('🐑', 'Farm Count', `
      <div style="font-size:3rem;">🌟</div>
      <h2>Wonderful counting on the farm today!</h2>
    `);
    speak('Wonderful counting on the farm today!');
    sendState('farm', [{ id: 'menu', label: 'Back to Menu', emoji: '🏠' }]);
    window.__wwHandleButton = (p) => { if (p.id === 'menu') goToHome(); };
    return;
  }

  const choices = shuffle([question.count, ...question.wrongChoices]);

  app.innerHTML = sceneShell('🐑', 'Farm Count', `
    <p style="white-space:pre-line; font-size:1.3rem; font-weight:700;">${question.rhyme}</p>
    <div id="farm-critters" style="font-size:2.4rem; margin:16px 0; min-height:50px;"></div>
    <p style="color:#8a7fae;">Pick the right number on your phone remote!</p>
  `);
  speak(question.rhyme);

  // Animate the critters appearing one at a time (lightweight - just a
  // staggered fade/append, safe-mode skips the stagger).
  const critterBox = document.getElementById('farm-critters');
  const delay = safeMode ? 0 : 350;
  for (let i = 0; i < question.count; i++) {
    setTimeout(() => {
      if (critterBox) critterBox.textContent += question.emoji + ' ';
    }, i * delay);
  }

  sendState('farm', choices.map(c => ({ id: 'choice-' + c, label: String(c), emoji: '🔢' })));

  window.__wwHandleButton = (payload) => {
    const match = /^choice-(\d+)$/.exec(payload.id);
    if (!match) return;
    const chosen = parseInt(match[1], 10);
    if (chosen === question.count) {
      speak('Yes! Well counted!');
      setTimeout(() => sceneFarmCount(remaining), 1400);
    } else {
      speak("Good try! Let's count them together.");
      setTimeout(() => sceneFarmCount(pool), 1400); // same question again
    }
  };
}

// ---------------------------------------------------------------------------
// Game 3: WiggleWaggle Shape Hunt
// ---------------------------------------------------------------------------
function sceneShapeHunt(roundPool) {
  const pool = roundPool || shuffle(WW_CONTENT.shapeHuntRounds);
  const round = pool[0];
  const remaining = pool.slice(1);

  if (!round) {
    app.innerHTML = sceneShell('🔺', 'Shape Hunt', `
      <div style="font-size:3rem;">🎊</div>
      <h2>You found every shape - amazing!</h2>
    `);
    speak('You found every shape - amazing!');
    sendState('shapes', [{ id: 'menu', label: 'Back to Menu', emoji: '🏠' }]);
    window.__wwHandleButton = (p) => { if (p.id === 'menu') goToHome(); };
    return;
  }

  const shapeGlyphs = { circle: '●', square: '■', triangle: '▲', star: '★' };
  const shapesShown = shuffle(round.shapes);
  const colors = shuffle(WW_CONTENT.shapeColors);

  app.innerHTML = sceneShell('🔺', 'Shape Hunt', `
    <p style="white-space:pre-line; font-size:1.3rem; font-weight:700;">${round.rhyme}</p>
    <div style="display:flex; justify-content:center; gap:22px; font-size:3rem; margin:18px 0;">
      ${shapesShown.map((shape, i) => `<span style="color:var(--${colors[i % colors.length]});">${shapeGlyphs[shape]}</span>`).join('')}
    </div>
  `);
  speak(round.rhyme);

  sendState('shapes', ['circle', 'square', 'triangle', 'star'].map(s => ({
    id: 'shape-' + s, label: s[0].toUpperCase() + s.slice(1), emoji: shapeGlyphs[s]
  })));

  window.__wwHandleButton = (payload) => {
    const match = /^shape-(\w+)$/.exec(payload.id);
    if (!match) return;
    if (match[1] === round.answer) {
      speak('That’s it! Great finding!');
      setTimeout(() => sceneShapeHunt(remaining), 1400);
    } else {
      speak('Good try! Look again - can you find it?');
    }
  };
}

// ---------------------------------------------------------------------------
// Game 4: WiggleWaggle Ride
// ---------------------------------------------------------------------------
function sceneRide() {
  app.innerHTML = sceneShell('🚂', 'Ride', `
    <p style="font-size:1.2rem; font-weight:700;">How should we travel to the park today?</p>
    <p style="color:#8a7fae;">Choose a vehicle on your phone remote!</p>
  `);
  speak('How should we travel to the park today? Choose a vehicle on your phone remote!');
  sendState('ride', WW_CONTENT.vehicles.map(v => ({ id: v.id, label: v.label, emoji: v.emoji })));

  window.__wwHandleButton = (payload) => {
    const vehicle = WW_CONTENT.vehicles.find(v => v.id === payload.id);
    if (vehicle) rideChallenge(vehicle);
  };
}

function rideChallenge(vehicle) {
  app.innerHTML = sceneShell('🚂', vehicle.label, `
    <div style="font-size:4rem;">${vehicle.emoji}</div>
    <p style="font-size:1.2rem; font-weight:700;">${vehicle.challenge}</p>
    <div id="ride-items" style="font-size:2.2rem; margin:14px 0;"></div>
  `);
  speak(vehicle.challenge);

  if (vehicle.count) {
    document.getElementById('ride-items').textContent = (vehicle.itemEmoji + ' ').repeat(vehicle.count);
    const wrong = [vehicle.count + 1, Math.max(1, vehicle.count - 1)];
    const choices = shuffle([vehicle.count, ...wrong]);
    sendState('ride', choices.map(c => ({ id: 'ride-choice-' + c, label: String(c), emoji: '🔢' })));
    window.__wwHandleButton = (payload) => {
      const m = /^ride-choice-(\d+)$/.exec(payload.id);
      if (!m) return;
      if (parseInt(m[1], 10) === vehicle.count) {
        speak('Hooray! All aboard!');
        setTimeout(sceneRide, 1400);
      } else {
        speak('Good try! Let’s count together.');
      }
    };
  } else if (vehicle.colorTarget) {
    const colorNames = { grass: 'green', sky: 'blue', sunshine: 'yellow', coral: 'coral' };
    const choices = shuffle(Object.keys(colorNames));
    sendState('ride', choices.map(c => ({ id: 'ride-color-' + c, label: colorNames[c], emoji: '🎨' })));
    window.__wwHandleButton = (payload) => {
      const m = /^ride-color-(\w+)$/.exec(payload.id);
      if (!m) return;
      if (m[1] === vehicle.colorTarget) {
        speak('You found it! Off we go!');
        setTimeout(sceneRide, 1400);
      } else {
        speak('Not quite - look for the green paddock!');
      }
    };
  }
}

// ---------------------------------------------------------------------------
// Game 5: WiggleWaggle Name Quest
// ---------------------------------------------------------------------------
function sceneNameQuest() {
  if (!profile || !profile.name) {
    app.innerHTML = sceneShell('🔤', 'Name Quest', `<p>We need a name from Parent Setup first!</p>`);
    sendState('name-quest', [{ id: 'menu', label: 'Back to Menu', emoji: '🏠' }]);
    window.__wwHandleButton = (p) => { if (p.id === 'menu') goToHome(); };
    return;
  }
  const name = profile.name.toUpperCase();
  let found = [];

  function render() {
    const nextIndex = found.length;
    if (nextIndex >= name.length) {
      app.innerHTML = sceneShell('🔤', 'Name Quest', `
        <div style="font-size:2.4rem; letter-spacing:0.2em; font-weight:800; color:var(--coral);">${name}</div>
        <div style="font-size:3rem; margin-top:10px;">⭐🎉⭐</div>
        <h2>You spelled ${name}!</h2>
      `);
      speak(`You spelled ${name.split('').join(' ')}!`);
      sendState('name-quest', [{ id: 'menu', label: 'Back to Menu', emoji: '🏠' }]);
      window.__wwHandleButton = (p) => { if (p.id === 'menu') goToHome(); };
      return;
    }
    const target = name[nextIndex];
    app.innerHTML = sceneShell('🔤', 'Name Quest', `
      <div style="font-size:2rem; letter-spacing:0.25em; font-weight:800;">
        ${name.split('').map((ch, i) => i < nextIndex ? ch : '_').join(' ')}
      </div>
      <p style="margin-top:16px; font-size:1.3rem; font-weight:700;">Find the ${ordinal(nextIndex + 1)} letter: ${target}</p>
    `);
    speak(`Find the ${ordinal(nextIndex + 1)} letter: ${target}`);

    // Build 3 letter choices: the correct one + 2 random distractors.
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(l => l !== target);
    const distractors = shuffle(alphabet).slice(0, 2);
    const choices = shuffle([target, ...distractors]);
    sendState('name-quest', choices.map(c => ({ id: 'letter-' + c, label: c, emoji: '🔤' })));
  }

  window.__wwHandleButton = (payload) => {
    const m = /^letter-(\w)$/.exec(payload.id);
    if (!m) return;
    const targetLetter = name[found.length];
    if (m[1] === targetLetter) {
      found.push(targetLetter);
      speak('Yes! Great find!');
      setTimeout(render, 900);
    } else {
      speak('Good try! Look for the right letter.');
    }
  };

  render();

  function ordinal(n) {
    const words = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
    return words[n - 1] || (n + 'th');
  }
}

// ---------------------------------------------------------------------------
// Game 6: WiggleWaggle Outside - parent-led real world missions
// ---------------------------------------------------------------------------
function sceneOutside() {
  let mode = (profile && profile.indoorOutside === 'indoor') ? 'indoor' : 'outside';
  showSafetyThenMission(true);

  function allMissions() {
    const categories = WW_CONTENT.outsideMissions;
    let list = [].concat(categories.finding, categories.movement, categories.learning, categories.kindness);
    if (mode === 'indoor') list = list.filter(m => m.indoorSafe);
    return list;
  }

  function showSafetyThenMission(justEntered) {
    app.innerHTML = sceneShell('🌳', 'Outside', `
      <p class="pill" style="margin-bottom:10px;">${mode === 'indoor' ? '🏠 Indoor Mission Mode' : '🌤️ Outside Mission Mode'}</p>
      <p style="font-weight:800; color:var(--coral);">Play with a grown-up.</p>
      <p style="white-space:pre-line; color:#8a7fae; font-size:0.95rem;">${WW_CONTENT.outsideSafetyReminders.slice(1).join('\n')}</p>
    `);
    speak('Play with a grown-up. ' + WW_CONTENT.outsideSafetyReminders.slice(1).join(' '));
    sendState('outside', [
      { id: 'begin-mission', label: 'Start Mission', emoji: '🐾' }
    ], { justEntered });

    window.__wwHandleButton = (payload) => {
      if (payload.id === 'begin-mission' || payload.id === 'outside-mode' || payload.id === 'indoor-mode') {
        if (payload.id === 'outside-mode') mode = 'outside';
        if (payload.id === 'indoor-mode') mode = 'indoor';
        nextMission();
      }
    };
  }

  function nextMission() {
    const mission = pick(allMissions());
    app.innerHTML = sceneShell('🌳', 'Outside', `
      <p class="pill" style="margin-bottom:10px;">${mode === 'indoor' ? '🏠 Indoor Mission' : '🌤️ Outside Mission'}</p>
      <p style="white-space:pre-line; font-size:1.3rem; font-weight:700;">${mission.text}</p>
    `);
    speak(mission.text);

    sendState('outside', [
      { id: 'found-it', label: 'We Found It!', emoji: '✅' },
      { id: 'try-another', label: 'Try Another Mission', emoji: '🔁' },
      { id: 'skip-mission', label: 'Skip Mission', emoji: '⏭️' },
      { id: 'repeat', label: 'Repeat Instruction', emoji: '🔊' },
      { id: mode === 'indoor' ? 'outside-mode' : 'indoor-mode', label: mode === 'indoor' ? 'Outside Mode' : 'Indoor Mode', emoji: '🔄' }
    ]);

    window.__wwHandleButton = (payload) => {
      if (payload.id === 'found-it') {
        speak('You found it - hooray, hooray! Adventure learning wins the day!');
        socket.emit('tv:mission-complete');
        setTimeout(nextMission, 1600);
      } else if (payload.id === 'try-another' || payload.id === 'skip-mission') {
        nextMission();
      } else if (payload.id === 'repeat') {
        repeatInstruction();
      } else if (payload.id === 'outside-mode') {
        mode = 'outside';
        nextMission();
      } else if (payload.id === 'indoor-mode') {
        mode = 'indoor';
        nextMission();
      }
    };
  }
}

// ---------------------------------------------------------------------------
// Parent Settings (grown-up gated on the remote before this is reachable)
// ---------------------------------------------------------------------------
function goToParentSettings() {
  app.innerHTML = sceneShell('🔒', 'Parent Settings', `
    <p>Child profile: <strong>${profile ? escapeHtml(profile.name) : '(none yet)'}</strong></p>
    <p>Sound: <strong>${soundOn ? 'On' : 'Off'}</strong></p>
    <p>Safe mode (reduced animation): <strong>${safeMode ? 'On' : 'Off'}</strong></p>
    <p style="margin-top:14px; color:#8a7fae;">Use the phone remote to reset the profile, toggle sound, toggle safe mode, or exit.</p>
  `);
  sendState('settings', [
    { id: 'reset-profile', label: 'Reset Child Profile', emoji: '🗑️' },
    { id: 'toggle-safe-mode', label: 'Toggle Safe Mode', emoji: '🐢' },
    { id: 'menu', label: 'Back to Menu', emoji: '🏠' },
    { id: 'exit-game', label: 'Exit Game', emoji: '🚪' }
  ]);

  window.__wwHandleButton = (payload) => {
    if (payload.id === 'reset-profile') {
      clearProfile();
      renderWaitingForSetup();
    } else if (payload.id === 'toggle-safe-mode') {
      safeMode = !safeMode;
      document.body.classList.toggle('safe-mode', safeMode);
      goToParentSettings();
    } else if (payload.id === 'menu') {
      goToHome();
    } else if (payload.id === 'exit-game') {
      exitGame();
    }
  };
}

function exitGame() {
  window.speechSynthesis && window.speechSynthesis.cancel();
  app.innerHTML = sceneShell('👋', 'See you soon!', `
    <div style="font-size:3rem;">🐾</div>
    <p>Thanks for playing WiggleWaggle. Refresh this page to start again.</p>
  `);
  sendState('exited', []);
}

