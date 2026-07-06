// ============================================================================
// WiggleWaggle - Phone remote logic (public/remote.html loads this file)
// ----------------------------------------------------------------------------
// The remote never knows any game rules. It just:
//   1. lets the parent type in the room code shown on the TV
//   2. shows the Parent Setup form once, before the adventure begins
//   3. renders whatever buttons the TV says are currently relevant
//   4. sends button taps straight back to the TV
//
// All the "what does this button actually do" logic lives in play.js.
// ============================================================================

const socket = io();
const app = document.getElementById('app');

let joinedCode = null;
let currentState = null;

// ---------------------------------------------------------------------------
// Screen 1: enter the room code shown on the TV
// ---------------------------------------------------------------------------
function renderJoinScreen(errorMessage) {
  app.innerHTML = `
    <div class="screen">
      <div class="card">
        <p class="eyebrow">WiggleWaggle Remote</p>
        <h1 style="font-size:1.8rem; margin: 8px 0 18px;">Enter the code from the TV</h1>
        <input id="code-input" inputmode="numeric" maxlength="4" placeholder="0000"
          style="font-family:'Baloo 2', sans-serif; font-size:2.4rem; text-align:center; letter-spacing:0.2em;
                 width:100%; padding:14px; border-radius:16px; border:3px solid var(--line); margin-bottom:16px;">
        ${errorMessage ? `<p style="color:var(--coral); font-weight:800;">${errorMessage}</p>` : ''}
        <button id="join-button" class="big-button coral" style="width:100%;">
          <span class="emoji">🐾</span> Connect
        </button>
      </div>
    </div>
  `;
  const input = document.getElementById('code-input');
  input.focus();
  document.getElementById('join-button').addEventListener('click', () => {
    const code = input.value.trim();
    if (code.length === 4) {
      socket.emit('remote:join-room', { code });
    }
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('join-button').click();
  });
}

socket.on('remote:join-error', ({ message }) => {
  renderJoinScreen(message);
});

socket.on('remote:joined', ({ code, state }) => {
  joinedCode = code;
  if (state) {
    renderFromState(state);
  } else {
    renderParentSetup();
  }
});

socket.on('remote:tv-disconnected', () => {
  app.innerHTML = `
    <div class="screen"><div class="card">
      <p class="eyebrow">Disconnected</p>
      <h2>The TV screen closed.</h2>
      <p style="color:#8a7fae;">Reopen WiggleWaggle on the TV and reconnect with the new code.</p>
    </div></div>
  `;
});

// ---------------------------------------------------------------------------
// Screen 2: Parent Setup - collected once before the adventure begins.
// ---------------------------------------------------------------------------
function renderParentSetup() {
  app.innerHTML = `
    <div class="screen">
      <div class="card" style="text-align:left;">
        <p class="eyebrow" style="text-align:center;">Parent Setup</p>
        <h1 style="font-size:1.5rem; text-align:center; margin-bottom:16px;">Tell us about your child</h1>

        <label class="field-label">Child's first name</label>
        <input id="setup-name" type="text" maxlength="20" placeholder="e.g. Charli" class="field-input">

        <label class="field-label">Age range</label>
        <select id="setup-age" class="field-input">
          <option value="4-5">4-5 years</option>
          <option value="6-7">6-7 years</option>
          <option value="8">8 years</option>
        </select>

        <label class="field-label">Favourite animal</label>
        <select id="setup-animal" class="field-input">
          <option>Sheep</option><option>Dog</option><option>Pony</option>
          <option>Turtle</option><option>Duck</option><option>Cat</option>
        </select>

        <label class="field-label">Favourite vehicle</label>
        <select id="setup-vehicle" class="field-input">
          <option>Train</option><option>Monster Truck</option><option>Tractor</option>
          <option>Rocket</option><option>Pony</option><option>Giant Turtle</option>
        </select>

        <label class="field-label">Difficulty</label>
        <div style="display:flex; gap:10px; margin-bottom:12px;">
          <button type="button" class="big-button outline diff-btn" data-value="easy" style="flex:1; min-height:56px;">Easy</button>
          <button type="button" class="big-button outline diff-btn" data-value="medium" style="flex:1; min-height:56px;">Medium</button>
        </div>

        <label class="field-label">Sound</label>
        <div style="display:flex; gap:10px; margin-bottom:12px;">
          <button type="button" class="big-button outline sound-btn" data-value="on" style="flex:1; min-height:56px;">Sound On</button>
          <button type="button" class="big-button outline sound-btn" data-value="off" style="flex:1; min-height:56px;">Sound Off</button>
        </div>

        <label class="field-label">Indoor or outside today?</label>
        <div style="display:flex; gap:10px; margin-bottom:20px;">
          <button type="button" class="big-button outline where-btn" data-value="indoor" style="flex:1; min-height:56px;">Indoor</button>
          <button type="button" class="big-button outline where-btn" data-value="outside" style="flex:1; min-height:56px;">Outside</button>
        </div>

        <button id="setup-submit" class="big-button coral" style="width:100%;">
          <span class="emoji">🚀</span> Start the Adventure
        </button>
      </div>
    </div>
  `;

  let difficulty = 'easy', soundOn = 'on', where = 'outside';
  selectToggle('.diff-btn', (v) => difficulty = v);
  selectToggle('.sound-btn', (v) => soundOn = v);
  selectToggle('.where-btn', (v) => where = v);

  function selectToggle(selector, onPick) {
    const buttons = document.querySelectorAll(selector);
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.style.background = '#fff');
        btn.style.background = 'var(--sunshine)';
        onPick(btn.dataset.value);
      });
    });
    // default-highlight the first option
    if (buttons[0]) buttons[0].style.background = 'var(--sunshine)';
  }

  document.getElementById('setup-submit').addEventListener('click', () => {
    const name = document.getElementById('setup-name').value.trim() || 'Friend';
    const data = {
      name,
      ageRange: document.getElementById('setup-age').value,
      animal: document.getElementById('setup-animal').value,
      vehicle: document.getElementById('setup-vehicle').value,
      difficulty,
      soundOn: soundOn === 'on',
      indoorOutside: where
    };
    socket.emit('remote:parent-setup', data);
  });
}

// ---------------------------------------------------------------------------
// Screen 3: the live button panel, driven entirely by TV state updates.
// ---------------------------------------------------------------------------
socket.on('remote:state', renderFromState);

function renderFromState(state) {
  currentState = state;

  if (state.sceneId === 'parent-setup') {
    renderParentSetup();
    return;
  }

  // The living Valley world asks for the kid-controller layout: big
  // arrows, Wiggle, Jump and GO - instead of a scene-specific button list.
  if (state.layout === 'controller') {
    PhoneRemoteControls(state);
    return;
  }

  const buttons = (state.buttons || []).filter(b => b.id !== 'settings');
  // The Valley Map ('map', formerly 'home') lists quests in a single
  // column; everything else uses the compact 3-across grid.
  const isMenu = state.sceneId === 'home' || state.sceneId === 'map';

  app.innerHTML = `
    <div class="screen" style="justify-content:flex-start; padding-top:20px;">
      <p class="pill" style="margin-bottom:12px;">${state.childName ? '👋 ' + escapeHtml(state.childName) : 'WiggleWaggle'}</p>
      <div class="grid-buttons ${isMenu ? '' : 'cols-3'}" style="margin-bottom:18px;">
        ${buttons.map(b => `
          <button class="big-button ${b.disabled ? '' : ''}" data-id="${b.id}" ${b.disabled ? 'disabled' : ''}>
            <span class="emoji">${b.emoji || '🐾'}</span>
            <span>${escapeHtml(b.label)}</span>
          </button>
        `).join('')}
      </div>

      <div style="width:100%; border-top:2px dashed var(--line); padding-top:14px;">
        <p class="eyebrow" style="margin-bottom:8px;">Always here</p>
        <div class="grid-buttons cols-3">
          <button class="big-button sky" data-id="sound-on"><span class="emoji">🔊</span>Sound On</button>
          <button class="big-button sky" data-id="sound-off"><span class="emoji">🔇</span>Sound Off</button>
          <button class="big-button sky" data-id="repeat-instruction"><span class="emoji">🔁</span>Repeat</button>
          <button class="big-button outline" data-id="back"><span class="emoji">⬅️</span>Back</button>
          <button class="big-button outline" data-id="next"><span class="emoji">➡️</span>Next</button>
        </div>
      </div>

      <button id="grownup-settings" class="big-button outline" style="margin-top:18px; width:100%;">
        <span class="emoji">🔒</span> Hold for Parent Settings
      </button>

      <button class="big-button coral" data-id="stop-adventure" style="margin-top:12px; width:100%;">
        <span class="emoji">🛑</span> Stop Adventure
      </button>
    </div>
  `;

  buttons.forEach(b => {
    const el = app.querySelector(`[data-id="${cssEscape(b.id)}"]`);
    if (el && !b.disabled) {
      el.addEventListener('click', () => sendButton(b.id));
    }
  });

  app.querySelectorAll('[data-id="sound-on"], [data-id="sound-off"], [data-id="repeat-instruction"], [data-id="stop-adventure"], [data-id="back"], [data-id="next"]').forEach(el => {
    el.addEventListener('click', () => sendButton(el.dataset.id));
  });

  // Grown-up gate: the settings menu item itself lives inside the home menu
  // buttons list, but we ALSO offer a dedicated hold-3-seconds control here
  // so it's obvious and hard for a young child to trigger by accident.
  setupHoldToConfirm(document.getElementById('grownup-settings'), () => sendButton('settings'));
}

function sendButton(id) {
  socket.emit('remote:button', { id });
}

// ---------------------------------------------------------------------------
// PhoneRemoteControls - the kid-controller for exploring the Valley.
// Big arrows steer Pip; Wiggle/Jump make him react; GO visits a place.
// WHERE TO EDIT: labels/emoji below; sizes in style.css (.pad-arrows etc).
// ---------------------------------------------------------------------------
function PhoneRemoteControls(state) {
  app.innerHTML = `
    <div class="screen" style="justify-content:flex-start; padding-top:20px;">
      <p class="pill" style="margin-bottom:12px;">${state.childName ? '🐾 ' + escapeHtml(state.childName) + '’s controller' : 'WiggleWaggle'}</p>

      <div class="pad-cross">
        <button class="big-button sky pad-up" data-id="nav-up"><span class="emoji">⬆️</span>Up</button>
        <button class="big-button sky pad-left" data-id="nav-left"><span class="emoji">⬅️</span>Left</button>
        <button class="big-button coral pad-mid" data-id="choose"><span class="emoji">✅</span>GO!</button>
        <button class="big-button sky pad-right" data-id="nav-right"><span class="emoji">➡️</span>Right</button>
        <button class="big-button sky pad-down" data-id="nav-down"><span class="emoji">⬇️</span>Down</button>
      </div>

      <div class="pad-actions">
        <button class="big-button grass" data-id="wiggle"><span class="emoji">🐛</span>Wiggle!</button>
        <button class="big-button" data-id="jump"><span class="emoji">🦘</span>Jump!</button>
        <button class="big-button outline go-button" data-id="replay-voice"><span class="emoji">🔊</span>Hear Pip Again</button>
      </div>

      <div style="width:100%; border-top:2px dashed var(--line); padding-top:14px; margin-top:18px;">
        <p class="eyebrow" style="margin-bottom:8px;">Grown-ups</p>
        <div class="grid-buttons cols-3">
          <button class="big-button outline" data-id="sound-on"><span class="emoji">🔊</span>Sound On</button>
          <button class="big-button outline" data-id="sound-off"><span class="emoji">🔇</span>Sound Off</button>
          <button class="big-button outline" data-id="repeat-instruction"><span class="emoji">🔁</span>Repeat</button>
        </div>
      </div>

      <button id="grownup-settings" class="big-button outline" style="margin-top:14px; width:100%;">
        <span class="emoji">🔒</span> Hold for Parent Settings
      </button>

      <button class="big-button coral" data-id="stop-adventure" style="margin-top:12px; width:100%;">
        <span class="emoji">🛑</span> Stop Adventure
      </button>
    </div>
  `;

  app.querySelectorAll('[data-id]').forEach(el => {
    el.addEventListener('click', () => sendButton(el.dataset.id));
  });
  setupHoldToConfirm(document.getElementById('grownup-settings'), () => sendButton('settings'));
}

function setupHoldToConfirm(el, onConfirm) {
  if (!el) return;
  let timer = null;
  let progressEl = null;

  function start() {
    el.textContent = '';
    const label = document.createElement('span');
    label.textContent = 'Keep holding... 🔒';
    el.appendChild(label);
    timer = setTimeout(() => {
      onConfirm();
      resetLabel();
    }, 3000);
  }
  function cancel() {
    clearTimeout(timer);
    resetLabel();
  }
  function resetLabel() {
    el.innerHTML = '<span class="emoji">🔒</span> Hold for Parent Settings';
  }

  el.addEventListener('pointerdown', start);
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointerleave', cancel);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : str;
  return div.innerHTML;
}

function cssEscape(str) {
  return String(str).replace(/"/g, '\\"');
}

// Kick things off.
renderJoinScreen();
