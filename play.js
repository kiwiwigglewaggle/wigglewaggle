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

// ---------------------------------------------------------------------------
// Wiggle Stars - one per completed quest. Stored locally (like the profile)
// so a refreshed TV doesn't lose the day's adventure. "Play again" at the
// Sunset Meadow resets them for a fresh Adventure Day.
// ---------------------------------------------------------------------------
let stars = loadStars();

function loadStars() {
  try {
    return JSON.parse(localStorage.getItem('wigglewaggle-stars')) || {};
  } catch (e) {
    return {};
  }
}

function awardStar(questId) {
  stars[questId] = true;
  localStorage.setItem('wigglewaggle-stars', JSON.stringify(stars));
}

function resetStars() {
  stars = {};
  localStorage.removeItem('wigglewaggle-stars');
}

function starCount() {
  return QUESTS.filter(q => stars[q.id]).length;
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

// Speak a line aloud through the narration system (media.js): plays the
// MP3 clip if one is given and it exists, otherwise falls back to the
// warmest available browser voice, sentence by sentence with gentle
// pauses. Lines queue - they never talk over each other.
function speak(text, audioPath) {
  lastInstruction = text;
  if (!soundOn) return;
  if (window.WW_AUDIO) { WW_AUDIO.narrate(text, audioPath || null); return; }
  // Bare-bones fallback if media.js ever failed to load.
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text.replace(/\n/g, ' '));
  utter.rate = 0.92;
  utter.pitch = 1.05;
  window.speechSynthesis.speak(utter);
}

function repeatInstruction() {
  if (window.WW_AUDIO) { WW_AUDIO.replay(); return; }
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

// The difficulty the parent picked in Parent Setup ('easy' | 'medium').
// Easy keeps numbers small and offers fewer answer choices; Medium uses
// bigger numbers, more choices, and trickier distractors.
function difficultyLevel() {
  return (profile && profile.difficulty === 'medium') ? 'medium' : 'easy';
}

// An illustration from art.js, or the plain emoji if nothing is drawn yet -
// so brand-new content always renders something friendly.
function artFor(artId, emoji, size) {
  if (window.WW_ART && artId && WW_ART.has(artId)) return WW_ART.get(artId, size);
  return `<span style="font-size:${Math.round(size * 0.82)}px; line-height:1;">${emoji || '🐾'}</span>`;
}

// A brief, gentle confetti celebration for correct answers. `big` adds a
// bursting star for end-of-game moments. Skipped entirely in Safe Mode
// (and prefers-reduced-motion disables the CSS animations anyway).
function celebrate(big) {
  if (safeMode) return;
  const overlay = document.createElement('div');
  overlay.className = 'celebrate-overlay';
  const colors = ['#FF6F59', '#FFC93C', '#6EC3F4', '#7ED957', '#F7A8C4'];
  const pieces = big ? 26 : 14;
  for (let i = 0; i < pieces; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    p.style.left = (Math.random() * 100) + '%';
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = (0.9 + Math.random() * 0.9) + 's';
    p.style.animationDelay = (Math.random() * 0.25) + 's';
    p.style.setProperty('--spin', Math.round(360 + Math.random() * 720) + 'deg');
    if (Math.random() < 0.4) p.style.borderRadius = '50%';
    overlay.appendChild(p);
  }
  if (big && window.WW_ART) {
    const star = document.createElement('div');
    star.className = 'celebrate-star';
    star.innerHTML = WW_ART.shape('star', 'sunshine', 110);
    overlay.appendChild(star);
  }
  document.body.appendChild(overlay);
  setTimeout(() => overlay.remove(), 2300);
}

// Renders a row of countable critters/items that hop in one at a time
// (Farm Count, Ride challenges). Safe Mode shows them all at once, still.
function critterRow(containerId, artId, emoji, count, size) {
  const box = document.getElementById(containerId);
  if (!box) return;
  box.classList.add('critter-row');
  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    span.className = 'hop-in';
    span.style.animationDelay = (safeMode ? 0 : i * 0.4) + 's';
    span.innerHTML = artFor(artId, emoji, size || 60);
    box.appendChild(span);
  }
}

// ---------------------------------------------------------------------------
// Start overlay - browsers require a tap before audio can play.
// ---------------------------------------------------------------------------
// This is the AudioUnlockScreen: browsers only allow sound after a tap,
// so this one tap unlocks speech, voice clips AND starts the (optional)
// background music loop.
document.getElementById('start-adventure-sound').addEventListener('click', () => {
  if ('speechSynthesis' in window) {
    const warmup = new SpeechSynthesisUtterance(' ');
    warmup.volume = 0;
    window.speechSynthesis.speak(warmup);
  }
  if (window.WW_AUDIO) WW_AUDIO.startMusic();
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
    sceneArrival();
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
  if (payload.id === 'sound-off') {
    soundOn = false;
    if (window.WW_AUDIO) WW_AUDIO.stopCurrent();
    window.speechSynthesis && window.speechSynthesis.cancel();
    return;
  }
  if (payload.id === 'repeat-instruction' || payload.id === 'replay-voice') { repeatInstruction(); return; }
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
  sceneArrival();
});

// ---------------------------------------------------------------------------
// Arrival - Wiggle, Waggle and Pip welcome the child to the Valley.
// ---------------------------------------------------------------------------
function sceneArrival() {
  const name = profile ? profile.name : 'friend';
  const lines = (WW_CONTENT.arrivalLines || []).map(l => l.replace('{name}', name));
  app.innerHTML = `
    <div class="screen">
      <p class="eyebrow">WiggleWaggle Valley</p>
      <h1 style="font-size:2.2rem; margin: 6px 0 14px;">Welcome, ${escapeHtml(name)}!</h1>
      ${charactersRow(120, true)}
      <div class="card" style="margin-top:16px;">
        <p style="white-space:pre-line; font-size:1.2rem; font-weight:700;">${lines.join('\n')}</p>
      </div>
    </div>
  `;
  speak(lines.join(' '), '/audio/voice/pip-welcome.m4a');
  sendState('arrival', [{ id: 'lets-go', label: 'Let’s Go!', emoji: '🐾' }], { justStartedAdventure: true });

  window.__wwHandleButton = (payload) => {
    if (payload.id === 'lets-go') goToHome();
  };
}

// ---------------------------------------------------------------------------
// Home screen + main menu
// ---------------------------------------------------------------------------
// The adventure locations, in unlock order. THE data lives in
// adventures.js - this just mirrors it so stars/progress code can stay
// simple. Parent Settings is only reachable through the hold-3-seconds
// gate on the remote.
const QUESTS = (window.WW_ADVENTURES ? WW_ADVENTURES.list : []).map(a => ({
  id: a.id, emoji: a.emoji, art: a.art
}));

function questInfo(id) {
  const adv = window.WW_ADVENTURES && WW_ADVENTURES.byId(id);
  if (adv) return { name: adv.title, zone: adv.place, intro: adv.introText, outro: adv.rewardText };
  return (WW_CONTENT.quests && WW_CONTENT.quests[id]) || { name: id, zone: '', intro: '', outro: 'Hooray!' };
}

// Quest art ids can also be 'shape:<name>:<color>' to borrow a Shape Hunt
// shape as an icon.
function questArt(item, size) {
  if (item.art && item.art.indexOf('shape:') === 0 && window.WW_ART) {
    const bits = item.art.split(':');
    return WW_ART.shape(bits[1], bits[2], size);
  }
  return artFor(item.art, item.emoji, size);
}

// Wiggle & Waggle (and sometimes Pip) standing together - used on the
// arrival, intro and celebration screens.
function charactersRow(size, withPip) {
  const s = size || 110;
  return `
    <div style="display:flex; justify-content:center; align-items:flex-end; gap:4px;">
      <span class="art-pop">${artFor('wiggle', '👧', s)}</span>
      ${withPip ? `<span class="art-pop" style="animation-delay:0.3s;">${artFor('pip', '🐶', Math.round(s * 0.62))}</span>` : ''}
      <span class="art-pop" style="animation-delay:0.15s;">${artFor('waggle', '👦', s)}</span>
    </div>`;
}

// The adventure hub. The living Valley world (world.js) renders it; the
// simple list below survives only as a fallback if world.js ever fails
// to load, so the game never dead-ends.
function goToHome() {
  if (window.WW_WORLD) { WW_WORLD.render(); return; }
  const next = QUESTS.find(q => !stars[q.id]);

  app.innerHTML = `
    <div class="screen">
      <p class="eyebrow">WiggleWaggle Valley</p>
      <h1 style="font-size:2.1rem; margin-bottom: 8px;">The Adventure Map</h1>
      <div style="display:flex; justify-content:center; gap:6px; margin-bottom:10px;">
        ${QUESTS.map(q => `
          <span style="opacity:${stars[q.id] ? 1 : 0.22};">
            ${window.WW_ART ? WW_ART.shape('star', 'sunshine', 30) : '⭐'}
          </span>
        `).join('')}
      </div>
      <svg class="wiggly-trail" viewBox="0 0 400 28" style="max-width:420px;"><path d="M0 14 Q 50 0, 100 14 T 200 14 T 300 14 T 400 14" /></svg>
      <div id="valley-map" class="card" style="margin-top:14px;">
        ${QUESTS.map(q => {
          const info = questInfo(q.id);
          const isNext = next && next.id === q.id;
          return `
            <div style="display:flex; align-items:center; gap:14px; padding:7px 4px; border-bottom:1px solid var(--line); text-align:left; ${isNext ? 'background:var(--cream); border-radius:12px;' : ''}">
              ${questArt(q, 42)}
              <span style="flex:1;">
                <span style="font-weight:800; display:block;">${info.name}</span>
                <span style="font-size:0.8rem; color:#8a7fae;">${info.zone}</span>
              </span>
              ${stars[q.id]
                ? (window.WW_ART ? WW_ART.shape('star', 'sunshine', 26) : '⭐')
                : (isNext ? artFor('paw', '🐾', 24) : '')}
            </div>`;
        }).join('')}
      </div>
      <p style="margin-top:14px; color:#8a7fae;">${next ? 'Pip is waiting at the next stop - choose a quest on the phone!' : 'Every star is shining! Head to Sunset Meadow!'}</p>
    </div>
  `;

  if (next) {
    speak(`Where shall we go next${profile ? ', ' + profile.name : ''}? Pip is waiting at ${questInfo(next.id).name}!`);
    sendState('map', QUESTS.map(q => ({
      id: q.id,
      label: questInfo(q.id).name + (stars[q.id] ? ' ⭐' : ''),
      emoji: q.emoji
    })));
  } else {
    speak('Every star is shining! Time for Sunset Meadow!');
    sendState('map', [{ id: 'sunset', label: 'To Sunset Meadow!', emoji: '🌅' }]);
  }

  window.__wwHandleButton = (payload) => {
    if (payload.id === 'sunset') { sceneSunset(); return; }
    if (QUESTS.some(q => q.id === payload.id)) {
      sceneQuestIntro(payload.id);
    }
  };
}

function startScene(sceneId) {
  const scenes = {
    'wake-up': sceneWakeUp,
    'farm': sceneFarmSort,   // the sort round leads into the counting
    'shapes': sceneShapeHunt,
    'ride': sceneRide,
    'name-quest': sceneNameQuest,
    'outside': sceneOutside
  };
  if (scenes[sceneId]) scenes[sceneId]();
}

// Beat 1 of every quest: Wiggle & Waggle set the mission up, the child
// (via the grown-up's phone) taps "Let's Go!".
function sceneQuestIntro(questId) {
  const quest = QUESTS.find(q => q.id === questId);
  const info = questInfo(questId);
  app.innerHTML = `
    <div class="screen">
      <p class="eyebrow">${info.zone}</p>
      <h1 style="font-size:2rem; margin: 4px 0 12px;">${info.name}</h1>
      ${charactersRow(104, false)}
      <div class="card" style="margin-top:14px;">
        <div style="float:right; margin-left:8px;">${questArt(quest, 56)}</div>
        <p style="white-space:pre-line; font-size:1.25rem; font-weight:700; text-align:left;">${info.intro}</p>
      </div>
    </div>
  `;
  speak(info.intro);
  sendState('quest-intro', [
    { id: 'lets-go', label: 'Let’s Go!', emoji: '🐾' },
    { id: 'menu', label: 'Back to Map', emoji: '🗺️' }
  ]);

  window.__wwHandleButton = (payload) => {
    if (payload.id === 'lets-go') startScene(questId);
    else if (payload.id === 'menu') goToHome();
  };
}

// The reward beat of every adventure: AnimatedReward effect, a badge
// sticker (StickerReward), a Wiggle Star, warm narration - then back to
// the Valley, or on to Sunset Meadow when it was the last star.
function questComplete(questId, detailLine) {
  const adv = window.WW_ADVENTURES ? WW_ADVENTURES.byId(questId) : null;
  const starId = adv ? adv.id : questId;
  awardStar(starId);
  const info = questInfo(starId);
  const allDone = starCount() >= QUESTS.length;
  const badge = adv && adv.badge;

  app.innerHTML = `
    <div class="screen">
      <p class="eyebrow">${info.name}</p>
      <div class="art-pop" style="margin-bottom:4px;">${window.WW_ART ? WW_ART.shape('star', 'sunshine', 90) : '⭐'}</div>
      ${charactersRow(92, true)}
      <div class="card" style="margin-top:14px;">
        <h2 style="font-size:1.45rem;">${detailLine ? escapeHtml(detailLine) + ' ' : ''}${info.outro}</h2>
        ${badge ? `
          <div class="sticker-reward art-pop" style="animation-delay:0.3s;">
            <span class="sticker-art">${questArt(adv, 40)}</span>
            <span>Badge unlocked: <strong>${badge.name}</strong>!</span>
          </div>` : ''}
        <p style="margin-top:10px; font-weight:800; color:var(--coral);">You earned a Wiggle Star! ${starCount()} of ${QUESTS.length}</p>
      </div>
    </div>
  `;
  if (window.WW_VIDEO) WW_VIDEO.AnimatedReward(adv ? adv.rewardEffect : 'sparkle');
  else celebrate(true);
  if (window.WW_AUDIO) WW_AUDIO.jingle();
  speak(
    `${detailLine ? detailLine + ' ' : ''}${info.outro} ${badge ? 'Badge unlocked: ' + badge.name + '!' : ''} You earned a Wiggle Star!`,
    adv ? adv.rewardAudio : null
  );

  sendState('quest-complete', allDone
    ? [{ id: 'sunset', label: 'To Sunset Meadow!', emoji: '🌅' }]
    : [
        { id: 'menu', label: 'Back to the Valley', emoji: '🗺️' },
        { id: 'replay-voice', label: 'Hear Pip Again', emoji: '🔊' }
      ]);

  // The adventure flows on by itself: after the celebration the world
  // returns and Pip asks where to go next (the buttons still work sooner).
  let moved = false;
  const autoOn = () => {
    if (moved || currentSceneId !== 'quest-complete') return;
    moved = true;
    allDone ? sceneSunset() : goToHome();
  };
  setTimeout(autoOn, 7000);

  window.__wwHandleButton = (payload) => {
    if (payload.id === 'sunset') { moved = true; sceneSunset(); }
    else if (payload.id === 'menu') { moved = true; goToHome(); }
  };
}

// The end of an Adventure Day: the Sunset Dance Party in the meadow.
function sceneSunset() {
  const name = profile ? profile.name : 'friend';
  const lines = (WW_CONTENT.sunsetLines || []).map(l => l.replace('{name}', name));
  app.innerHTML = `
    <div class="screen">
      <p class="eyebrow">Sunset Meadow</p>
      <h1 style="font-size:2.1rem; margin: 4px 0 10px;">The Sunset Dance Party!</h1>
      <div style="display:flex; justify-content:center; gap:6px; margin-bottom:8px;">
        ${QUESTS.map((q, i) => `
          <span class="art-pop" style="animation-delay:${(i * 0.15).toFixed(2)}s;">
            ${window.WW_ART ? WW_ART.shape('star', 'sunshine', 34) : '⭐'}
          </span>
        `).join('')}
      </div>
      ${charactersRow(120, true)}
      <div class="card" style="margin-top:14px;">
        <p style="white-space:pre-line; font-size:1.2rem; font-weight:700;">${lines.join('\n')}</p>
      </div>
    </div>
  `;
  celebrate(true);
  speak(lines.join(' '));

  sendState('sunset', [
    { id: 'play-again', label: 'Play Again', emoji: '🔁' },
    { id: 'goodnight', label: 'Goodnight, Valley', emoji: '🌙' }
  ]);

  window.__wwHandleButton = (payload) => {
    if (payload.id === 'play-again') {
      resetStars();
      goToHome();
    } else if (payload.id === 'goodnight') {
      exitGame();
    }
  };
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
      questComplete('wake-up');
      return;
    }
    app.innerHTML = sceneShell('🌞', 'The Sparkle Gate', `
      <div class="art-pop">${artFor(current.art, current.emoji, 130)}</div>
      <p style="white-space:pre-line; font-size:1.3rem; font-weight:700;">${current.rhyme}</p>
      <div style="margin-top:14px; display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
        ${steps.map((s, i) => `<span class="pill" style="background:${done.includes(s.id) ? 'var(--grass)' : 'var(--cream)'};">${artFor(s.art, s.emoji, 24)}</span>`).join('')}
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
// Game 2: The Great Sheep Muddle
// Opens with a silly sort round - the sheep rolled in paint and the child
// finds the named colour - then flows into the counting questions.
// ---------------------------------------------------------------------------
function sceneFarmSort() {
  const sort = WW_CONTENT.sheepSort;
  const target = pick(sort.colors);
  const others = shuffle(sort.colors.filter(c => c.id !== target.id)).slice(0, 2);
  const shown = shuffle([target, ...others]);
  const line = sort.line.replace('{color}', target.label.toUpperCase());

  app.innerHTML = sceneShell('🐑', 'The Great Sheep Muddle', `
    <p style="white-space:pre-line; font-size:1.3rem; font-weight:700;">${line}</p>
    <div style="display:flex; justify-content:center; gap:18px; margin:14px 0;">
      ${shown.map((c, i) => `
        <span class="hop-in" style="animation-delay:${safeMode ? 0 : i * 0.35}s;">
          ${window.WW_ART ? WW_ART.tinted('sheep', c.hex, 84) : '🐑'}
        </span>`).join('')}
    </div>
  `);
  speak(line);
  sendState('farm-sort', shown.map(c => ({ id: 'wool-' + c.id, label: c.label, emoji: '🎨' })));

  window.__wwHandleButton = (payload) => {
    const m = /^wool-(\w+)$/.exec(payload.id);
    if (!m) return;
    if (m[1] === target.id) {
      celebrate();
      speak(sort.winLine);
      setTimeout(() => sceneFarmCount(), 1400);
    } else {
      speak('Good try! Look for the ' + target.label.toLowerCase() + ' sheep!');
    }
  };
}

function sceneFarmCount(questionPool) {
  // Easy sticks to small counts (5 or fewer) and offers 2 answer choices;
  // Medium uses every question and offers 4 choices.
  const diff = difficultyLevel();
  const usable = WW_CONTENT.farmQuestions.filter(q => diff === 'medium' || q.count <= 5);
  // 4 questions per quest run keeps it snappy; the shuffle means a
  // different mix of animals each Adventure Day.
  const pool = questionPool || shuffle(usable).slice(0, 4);
  const question = pool[0];
  const remaining = pool.slice(1);

  if (!question) {
    questComplete('farm');
    return;
  }

  let wrongs;
  if (diff === 'easy') {
    wrongs = [pick(question.wrongChoices)];
  } else {
    wrongs = question.wrongChoices.slice();
    const extra = question.count > 3 ? question.count - 2 : question.count + 2;
    if (extra >= 1 && extra !== question.count && wrongs.indexOf(extra) === -1) wrongs.push(extra);
  }
  const choices = shuffle([question.count, ...wrongs]);

  app.innerHTML = sceneShell('🐑', 'The Great Sheep Muddle', `
    <p style="white-space:pre-line; font-size:1.3rem; font-weight:700;">${question.rhyme}</p>
    <div id="farm-critters" style="margin:10px 0;"></div>
    <p style="color:#8a7fae;">Pick the right number on your phone remote!</p>
  `);
  speak(question.rhyme);

  // The critters hop in from the left one at a time (CSS animation with a
  // staggered delay - Safe Mode and reduced-motion show them instantly).
  critterRow('farm-critters', question.art, question.emoji, question.count, question.count > 6 ? 52 : 64);

  sendState('farm', choices.map(c => ({ id: 'choice-' + c, label: String(c), emoji: '🔢' })));

  window.__wwHandleButton = (payload) => {
    const match = /^choice-(\d+)$/.exec(payload.id);
    if (!match) return;
    const chosen = parseInt(match[1], 10);
    if (chosen === question.count) {
      celebrate();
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
  // 4 rounds per quest run - a different trail of clues each time.
  const pool = roundPool || shuffle(WW_CONTENT.shapeHuntRounds).slice(0, 4);
  const round = pool[0];
  const remaining = pool.slice(1);

  if (!round) {
    questComplete('shapes');
    return;
  }

  // Easy shows just the round's core shapes; Medium mixes in the decoy
  // shapes too, so there's more to hunt through.
  const diff = difficultyLevel();
  const shapeGlyphs = { circle: '●', square: '■', triangle: '▲', star: '★', heart: '♥', diamond: '◆' };
  const shownList = (diff === 'medium' && round.extraShapes)
    ? round.shapes.concat(round.extraShapes)
    : round.shapes;
  const shapesShown = shuffle(shownList);
  const colors = shuffle(WW_CONTENT.shapeColors);

  app.innerHTML = sceneShell('🔺', 'The Shape Trail', `
    <p style="white-space:pre-line; font-size:1.3rem; font-weight:700;">${round.rhyme}</p>
    <div style="display:flex; justify-content:center; align-items:center; gap:18px; flex-wrap:wrap; margin:18px 0;">
      ${shapesShown.map((shape, i) => `
        <span class="shape-wobble" style="animation-delay:${(i * 0.3).toFixed(1)}s;">
          ${window.WW_ART ? WW_ART.shape(shape, colors[i % colors.length], 84) : shapeGlyphs[shape]}
        </span>
      `).join('')}
    </div>
  `);
  speak(round.rhyme);

  // The remote's answer buttons match the shapes actually on screen, so
  // Easy gets 3 choices and Medium gets 5.
  sendState('shapes', shuffle(shownList).map(s => ({
    id: 'shape-' + s, label: s[0].toUpperCase() + s.slice(1), emoji: shapeGlyphs[s]
  })));

  window.__wwHandleButton = (payload) => {
    const match = /^shape-(\w+)$/.exec(payload.id);
    if (!match) return;
    if (match[1] === round.answer) {
      celebrate();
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
function sceneRide(ridesDone) {
  ridesDone = ridesDone || 0;
  app.innerHTML = sceneShell('🚂', 'The Big Ride', `
    <p style="font-size:1.2rem; font-weight:700;">${ridesDone === 0
      ? 'How should we cross the valley today?'
      : 'One more ride to reach the other side!'}</p>
    <div id="ride-garage"></div>
    <p style="color:#8a7fae;">Choose a vehicle on your phone remote!</p>
  `);
  speak(ridesDone === 0
    ? 'How should we cross the valley today? Choose a ride on your phone remote!'
    : 'One more ride to reach the other side! Choose again!');

  // A little garage line-up so the child can see the options on the TV too.
  const garage = document.getElementById('ride-garage');
  garage.classList.add('critter-row');
  WW_CONTENT.vehicles.forEach((v, i) => {
    const span = document.createElement('span');
    span.className = 'hop-in';
    span.style.animationDelay = (safeMode ? 0 : i * 0.25) + 's';
    span.innerHTML = artFor(v.art, v.emoji, 68);
    garage.appendChild(span);
  });

  sendState('ride', WW_CONTENT.vehicles.map(v => ({ id: v.id, label: v.label, emoji: v.emoji })));

  window.__wwHandleButton = (payload) => {
    const vehicle = WW_CONTENT.vehicles.find(v => v.id === payload.id);
    if (vehicle) sceneRideWay(vehicle, ridesDone);
  };
}

// The child chooses a silly way to go - bridge, hill, tunnel or puddle.
// Every answer is a happy one; it's a choice, not a test.
function sceneRideWay(vehicle, ridesDone) {
  const rw = WW_CONTENT.rideWays;
  app.innerHTML = sceneShell('🚂', vehicle.label, `
    <div class="art-pop">${artFor(vehicle.art, vehicle.emoji, 110)}</div>
    <p style="white-space:pre-line; font-size:1.3rem; font-weight:700;">${rw.line}</p>
    <div style="display:flex; justify-content:center; gap:16px; font-size:2.4rem; margin-top:8px;">
      ${rw.ways.map(w => `<span>${w.emoji}</span>`).join('')}
    </div>
  `);
  speak(rw.line);
  sendState('ride-way', rw.ways.map(w => ({ id: 'way-' + w.id, label: w.label, emoji: w.emoji })));

  window.__wwHandleButton = (payload) => {
    const m = /^way-(\w+)$/.exec(payload.id);
    if (!m) return;
    const way = rw.ways.find(w => w.id === m[1]);
    if (!way) return;
    celebrate();
    speak(way.line);
    setTimeout(() => rideChallenge(vehicle, ridesDone), 1700);
  };
}

function rideChallenge(vehicle, ridesDone) {
  const diff = difficultyLevel();

  app.innerHTML = sceneShell('🚂', vehicle.label, `
    <div id="ride-vehicle" class="art-pop">${artFor(vehicle.art, vehicle.emoji, 130)}</div>
    <p style="font-size:1.2rem; font-weight:700;">${vehicle.challenge}</p>
    <div id="ride-items" style="margin:10px 0;"></div>
  `);
  speak(vehicle.challenge);

  // On success the vehicle happily drives off the screen. Two rides gets
  // the child across the valley - and earns the quest's Wiggle Star.
  function rideSuccess(line) {
    celebrate();
    speak(line);
    const v = document.getElementById('ride-vehicle');
    if (v) v.classList.add('drive-away');
    sendState('ride', []);
    window.__wwHandleButton = null;
    // One full ride (vehicle + way + challenge) crosses the valley now
    // that the choose-your-way beat makes each ride a longer adventure.
    setTimeout(() => questComplete('ride'), 1600);
  }

  if (vehicle.count) {
    critterRow('ride-items', vehicle.itemArt, vehicle.itemEmoji, vehicle.count, 56);
    // Easy: 2 choices. Medium: 3.
    const wrong = diff === 'easy'
      ? [pick([vehicle.count + 1, Math.max(1, vehicle.count - 1)])]
      : [vehicle.count + 1, Math.max(1, vehicle.count - 1)];
    const choices = shuffle([vehicle.count, ...wrong]);
    sendState('ride', choices.map(c => ({ id: 'ride-choice-' + c, label: String(c), emoji: '🔢' })));
    window.__wwHandleButton = (payload) => {
      const m = /^ride-choice-(\d+)$/.exec(payload.id);
      if (!m) return;
      if (parseInt(m[1], 10) === vehicle.count) {
        rideSuccess('Hooray! All aboard!');
      } else {
        speak('Good try! Let’s count together.');
      }
    };
  } else if (vehicle.colorTarget) {
    const colorNames = { grass: 'green', sky: 'blue', sunshine: 'yellow', coral: 'coral' };
    // Easy: the answer + 1 other colour. Medium: all 4 colours.
    let colorKeys = Object.keys(colorNames);
    if (diff === 'easy') {
      colorKeys = [vehicle.colorTarget, pick(colorKeys.filter(c => c !== vehicle.colorTarget))];
    }
    const choices = shuffle(colorKeys);
    sendState('ride', choices.map(c => ({ id: 'ride-color-' + c, label: colorNames[c], emoji: '🎨' })));
    window.__wwHandleButton = (payload) => {
      const m = /^ride-color-(\w+)$/.exec(payload.id);
      if (!m) return;
      if (m[1] === vehicle.colorTarget) {
        rideSuccess('You found it! Off we go!');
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
    app.innerHTML = sceneShell('🔤', 'The Name Treasure', `<p>We need a name from Parent Setup first!</p>`);
    sendState('name-quest', [{ id: 'menu', label: 'Back to Menu', emoji: '🏠' }]);
    window.__wwHandleButton = (p) => { if (p.id === 'menu') goToHome(); };
    return;
  }
  const name = profile.name.toUpperCase();
  let found = [];

  // Letters that look a bit alike to early readers. Medium difficulty
  // deliberately picks from these; Easy deliberately avoids them.
  const LOOKALIKES = {
    A: 'HVK', B: 'PRD', C: 'GOQ', D: 'BOP', E: 'FL', F: 'ET', G: 'CQO',
    H: 'ANM', I: 'LJT', J: 'ILU', K: 'XHR', L: 'IJE', M: 'NWH', N: 'MHW',
    O: 'QCG', P: 'BRF', Q: 'OGC', R: 'BPK', S: 'ZC', T: 'IFL', U: 'VJY',
    V: 'UWY', W: 'MVN', X: 'KYZ', Y: 'VXT', Z: 'SNX'
  };

  function render() {
    const nextIndex = found.length;
    if (nextIndex >= name.length) {
      questComplete('name-quest', `You spelled ${name}!`);
      return;
    }
    const target = name[nextIndex];
    app.innerHTML = sceneShell('🔤', 'The Name Treasure', `
      <div style="font-size:2.2rem; letter-spacing:0.25em; font-weight:800; font-family:'Baloo 2', sans-serif;">
        ${name.split('').map((ch, i) =>
          i < nextIndex ? `<span style="color:var(--grass);">${ch}</span>` : '_'
        ).join(' ')}
      </div>
      <p style="margin-top:16px; font-size:1.3rem; font-weight:700;">Find the ${ordinal(nextIndex + 1)} letter: <span class="art-pop" style="color:var(--coral); font-size:1.6rem;">${target}</span></p>
    `);
    speak(`Find the ${ordinal(nextIndex + 1)} letter: ${target}`);

    // Easy: 2 choices, with a distractor that looks nothing like the
    // target. Medium: 4 choices, preferring tricky lookalike letters.
    const lookalikes = (LOOKALIKES[target] || '').split('').filter(l => l && l !== target);
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(l => l !== target);
    let distractors;
    if (difficultyLevel() === 'easy') {
      const easyPool = alphabet.filter(l => lookalikes.indexOf(l) === -1);
      distractors = shuffle(easyPool).slice(0, 1);
    } else {
      distractors = shuffle(lookalikes).slice(0, 3);
      const filler = shuffle(alphabet.filter(l => distractors.indexOf(l) === -1));
      while (distractors.length < 3 && filler.length) distractors.push(filler.pop());
    }
    const choices = shuffle([target, ...distractors]);
    sendState('name-quest', choices.map(c => ({ id: 'letter-' + c, label: c, emoji: '🔤' })));
  }

  window.__wwHandleButton = (payload) => {
    const m = /^letter-(\w)$/.exec(payload.id);
    if (!m) return;
    const targetLetter = name[found.length];
    if (m[1] === targetLetter) {
      found.push(targetLetter);
      celebrate();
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
  let missionsFound = 0; // three completed missions earn the Wiggle Star
  showSafetyThenMission(true);

  function allMissions() {
    const categories = WW_CONTENT.outsideMissions;
    let list = [].concat(categories.finding, categories.movement, categories.learning, categories.kindness);
    if (mode === 'indoor') list = list.filter(m => m.indoorSafe);
    return list;
  }

  function showSafetyThenMission(justEntered) {
    app.innerHTML = sceneShell('🌳', 'Explorer Time', `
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
    app.innerHTML = sceneShell('🌳', 'Explorer Time', `
      <p class="pill" style="margin-bottom:10px;">${mode === 'indoor' ? '🏠 Indoor Mission' : '🌤️ Outside Mission'}</p>
      <p style="white-space:pre-line; font-size:1.3rem; font-weight:700;">${mission.text}</p>
      <div style="margin-top:12px; display:flex; justify-content:center; gap:6px;">
        ${[0, 1, 2].map(i => `
          <span style="opacity:${i < missionsFound ? 1 : 0.22};">${artFor('paw', '🐾', 26)}</span>
        `).join('')}
      </div>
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
        missionsFound += 1;
        celebrate();
        socket.emit('tv:mission-complete');
        if (missionsFound >= 3) {
          speak('You found it - hooray, hooray! Adventure learning wins the day!');
          setTimeout(() => questComplete('outside'), 1600);
        } else {
          speak('You found it - hooray, hooray! ' + (3 - missionsFound) + ' more to go - lead the way!');
          setTimeout(nextMission, 1600);
        }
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
  // ParentControls: difficulty + safe mode + the audio mixer (voice,
  // music, sound effects and subtitles each switch separately; voice
  // volume nudges up/down independently of the music).
  const a = window.WW_AUDIO ? WW_AUDIO.prefs() : null;
  app.innerHTML = sceneShell('🔒', 'Parent Settings', `
    <p>Child profile: <strong>${profile ? escapeHtml(profile.name) : '(none yet)'}</strong></p>
    <p>Difficulty: <strong>${difficultyLevel() === 'medium' ? 'Medium' : 'Easy'}</strong></p>
    <p>Sound: <strong>${soundOn ? 'On' : 'Off'}</strong> &nbsp; Safe mode: <strong>${safeMode ? 'On' : 'Off'}</strong></p>
    ${a ? `<p>Voice: <strong>${a.voice ? 'On' : 'Off'}</strong> (volume ${Math.round(a.voiceVolume * 100)}%) &nbsp;
      Music: <strong>${a.music ? 'On' : 'Off'}</strong> &nbsp;
      Effects: <strong>${a.sfx ? 'On' : 'Off'}</strong> &nbsp;
      Subtitles: <strong>${a.subtitles ? 'On' : 'Off'}</strong></p>` : ''}
    <p style="margin-top:14px; color:#8a7fae;">Use the phone remote to change any of these, reset the profile, or exit.</p>
  `);
  sendState('settings', [
    { id: 'toggle-difficulty', label: `Difficulty: ${difficultyLevel() === 'medium' ? 'Medium' : 'Easy'}`, emoji: '🎚️' },
    { id: 'toggle-voice', label: 'Voice On/Off', emoji: '🗣️' },
    { id: 'voice-louder', label: 'Voice Louder', emoji: '🔊' },
    { id: 'voice-softer', label: 'Voice Softer', emoji: '🔉' },
    { id: 'toggle-music', label: 'Music On/Off', emoji: '🎵' },
    { id: 'toggle-sfx', label: 'Effects On/Off', emoji: '🔔' },
    { id: 'toggle-subtitles', label: 'Subtitles On/Off', emoji: '💬' },
    { id: 'toggle-safe-mode', label: 'Toggle Safe Mode', emoji: '🐢' },
    { id: 'reset-profile', label: 'Reset Child Profile', emoji: '🗑️' },
    { id: 'menu', label: 'Back to the Valley', emoji: '🗺️' },
    { id: 'exit-game', label: 'Exit Game', emoji: '🚪' }
  ]);

  window.__wwHandleButton = (payload) => {
    if (payload.id === 'toggle-difficulty') {
      if (profile) {
        profile.difficulty = difficultyLevel() === 'medium' ? 'easy' : 'medium';
        saveProfile(profile);
      }
      goToParentSettings();
    } else if (payload.id === 'toggle-voice' && window.WW_AUDIO) {
      WW_AUDIO.toggle('voice'); goToParentSettings();
    } else if (payload.id === 'toggle-music' && window.WW_AUDIO) {
      WW_AUDIO.toggle('music'); goToParentSettings();
    } else if (payload.id === 'toggle-sfx' && window.WW_AUDIO) {
      WW_AUDIO.toggle('sfx'); goToParentSettings();
    } else if (payload.id === 'toggle-subtitles' && window.WW_AUDIO) {
      WW_AUDIO.toggle('subtitles'); goToParentSettings();
    } else if (payload.id === 'voice-louder' && window.WW_AUDIO) {
      WW_AUDIO.nudgeVoiceVolume(0.2); goToParentSettings();
    } else if (payload.id === 'voice-softer' && window.WW_AUDIO) {
      WW_AUDIO.nudgeVoiceVolume(-0.2); goToParentSettings();
    } else if (payload.id === 'reset-profile') {
      clearProfile();
      resetStars(); // a new explorer starts a fresh Adventure Day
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

