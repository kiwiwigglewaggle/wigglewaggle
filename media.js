// ============================================================================
// WiggleWaggle media engine - warm narration, video moments, music & sfx
// ----------------------------------------------------------------------------
// Two modules live here:
//
//   WW_AUDIO - AudioManager + NarrationPlayer + SubtitleText
//     - plays MP3 voice clips from /audio/ with on-screen subtitles
//     - queues lines so they never talk over each other
//     - ducks the background music while Pip is speaking
//     - falls back to the browser's WARMEST available voice (sentence by
//       sentence, gentle rate/pitch, natural pauses) if an MP3 is missing
//     - voice / music / sfx / subtitles each have their own on-off switch
//       (see ParentControls in Parent Settings) and are remembered
//
//   WW_VIDEO - AdventureVideo / CutScenePlayer / AnimatedPlaceholder +
//              CountdownPrompt + AnimatedReward
//     - plays MP4 clips from /videos/ (muted autoplay, big play button if
//       the browser blocks it, replay + continue on the phone remote)
//     - if a video file is missing it shows a charming animated
//       placeholder instead - missing media NEVER crashes the game
//
// WHERE TO PUT FILES:
//   voice clips ... /audio/*.mp3            (paths set in adventures.js)
//   music loop .... /audio/music/wigglewagglevillage-loop.mp3
//   sound fx ...... /audio/sfx/*.mp3        (sparkle, pop, star-earned...)
//   videos ........ /videos/*.mp4           (paths set in adventures.js)
// ============================================================================

// ---------------------------------------------------------------------------
// AudioManager + NarrationPlayer
// ---------------------------------------------------------------------------
const WW_AUDIO = (() => {

  // Remembered settings (Parent Settings can flip these).
  const defaults = { voice: true, music: true, sfx: true, subtitles: true, voiceVolume: 1.0, musicVolume: 0.22 };
  let prefs = loadPrefs();

  function loadPrefs() {
    try {
      return Object.assign({}, defaults, JSON.parse(localStorage.getItem('wigglewaggle-audio')) || {});
    } catch (e) { return Object.assign({}, defaults); }
  }
  function savePrefs() {
    localStorage.setItem('wigglewaggle-audio', JSON.stringify(prefs));
  }

  // ---- Web Audio context (music box + synth effects) -----------------------
  // Created on the Start Adventure tap, so browsers allow it.
  let ctx = null;
  function ensureCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // ---- Background music (quiet, ducked while Pip speaks) -----------------
  // Tries the real loop first (/audio/music/wigglewagglevillage-loop.mp3);
  // if that file doesn't exist, a gentle built-in "music box" plays
  // instead: a soft pentatonic tune generated live, slightly different on
  // every pass so it never grates. Drop in a real MP3 any time to replace it.
  let music = null;
  let musicOk = false;
  let synth = null; // { gain, timer } while the music box is playing

  function startMusic() {
    if (music) return;
    // Try the real theme first, then the older loop name, then the
    // built-in tune. Drop a real file into audio/music/ any time.
    music = new Audio('/audio/music/wigglewaggle-adventure-loop.mp3');
    music.loop = true;
    music.volume = prefs.musicVolume;
    music.addEventListener('canplaythrough', () => { musicOk = true; syncMusic(); });
    music.addEventListener('error', () => {
      const legacy = new Audio('/audio/music/wigglewagglevillage-loop.mp3');
      legacy.loop = true;
      legacy.volume = prefs.musicVolume;
      legacy.addEventListener('canplaythrough', () => { music = legacy; musicOk = true; syncMusic(); });
      legacy.addEventListener('error', () => { musicOk = false; startMusicBox(); });
      legacy.play().catch(() => {});
    });
    music.play().catch(() => {});
  }

  // The built-in WiggleWaggle tune: a real composed 8-bar melody (think
  // marimba + soft bass + a tick of percussion), looping seamlessly. It's
  // meant to be hummable: "WIG-gle WAG-gle, off we go-o!"
  function startMusicBox() {
    if (synth || !prefs.music) return;
    const ac = ensureCtx();
    if (!ac) return;
    const gain = ac.createGain();
    gain.gain.value = prefs.musicVolume * 0.5;
    gain.connect(ac.destination);
    synth = { gain, timer: null };

    const BPM = 108;
    const BEAT = 60 / BPM;
    const BAR = BEAT * 4;
    // Note frequencies (C major)
    const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, E5: 659.25 };
    // The 8-bar melody: [note, startBeat, lengthBeats]. Two phrases:
    // "WIG-gle WAG-gle, off we go" / answer phrase ending home on C.
    const MELODY = [
      // Bar 1-2: the hook
      [N.C4, 0, 0.5], [N.E4, 0.5, 0.5], [N.G4, 1, 1], [N.G4, 2, 0.5], [N.A4, 2.5, 0.5], [N.G4, 3, 1],
      [N.E4, 4, 0.5], [N.G4, 4.5, 0.5], [N.A4, 5, 1], [N.G4, 6, 2],
      // Bar 3-4: answer
      [N.F4, 8, 0.5], [N.A4, 8.5, 0.5], [N.G4, 9, 1], [N.E4, 10, 0.5], [N.G4, 10.5, 0.5], [N.E4, 11, 1],
      [N.D4, 12, 0.5], [N.E4, 12.5, 0.5], [N.D4, 13, 1], [N.C4, 14, 2],
      // Bar 5-6: hook again, brighter
      [N.C4, 16, 0.5], [N.E4, 16.5, 0.5], [N.G4, 17, 1], [N.G4, 18, 0.5], [N.A4, 18.5, 0.5], [N.G4, 19, 1],
      [N.E4, 20, 0.5], [N.G4, 20.5, 0.5], [N.C5, 21, 1], [N.A4, 22, 2],
      // Bar 7-8: big friendly ending
      [N.F4, 24, 0.5], [N.A4, 24.5, 0.5], [N.C5, 25, 1], [N.B4, 26, 0.5], [N.A4, 26.5, 0.5], [N.G4, 27, 1],
      [N.E4, 28, 0.5], [N.D4, 28.5, 0.5], [N.C4, 29, 2.5]
    ];
    const BASS = [N.C4, N.C4, N.F4, N.G4, N.C4, N.A4, N.F4, N.G4]; // per bar (played an octave down)
    const LOOP = 8 * BAR;

    function pluck(freq, at, vol, dur, type) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type || 'triangle';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vol, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, at + dur);
      o.connect(g); g.connect(gain);
      o.start(at); o.stop(at + dur + 0.05);
    }

    function schedule(t0) {
      MELODY.forEach(([f, beat, len]) => pluck(f * 2, t0 + beat * BEAT, 0.15, Math.max(len * BEAT * 0.95, 0.25)));
      BASS.forEach((f, bar) => {
        pluck(f / 2, t0 + bar * BAR, 0.09, BEAT * 1.6, 'sine');
        pluck(f / 2, t0 + bar * BAR + 2 * BEAT, 0.07, BEAT * 1.4, 'sine');
        // a soft percussion tick on the off-beats
        pluck(2093, t0 + bar * BAR + BEAT, 0.018, 0.06, 'square');
        pluck(2093, t0 + bar * BAR + 3 * BEAT, 0.018, 0.06, 'square');
      });
    }

    let next = ac.currentTime + 0.1;
    schedule(next);
    synth.timer = setInterval(() => {
      if (!synth) return;
      next += LOOP;
      schedule(next);
    }, LOOP * 1000);
  }

  // The reward jingle: tries /audio/music/reward-jingle.mp3, falls back to
  // a bright little built-in "ta-da!" arpeggio.
  function jingle() {
    if (!prefs.sfx && !prefs.music) return;
    const a = new Audio('/audio/music/reward-jingle.mp3');
    a.volume = 0.55;
    a.addEventListener('error', () => synthJingle());
    a.play().catch(() => synthJingle());
  }
  function synthJingle() {
    const ac = ensureCtx();
    if (!ac) return;
    const t = ac.currentTime;
    [[523.25, 0], [659.25, 0.12], [783.99, 0.24], [1046.5, 0.38]].forEach(([f, dt], i) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      const at = t + dt;
      const dur = i === 3 ? 0.9 : 0.3;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.14, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, at + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(at); o.stop(at + dur + 0.05);
    });
  }

  function stopMusicBox() {
    if (!synth) return;
    clearInterval(synth.timer);
    try { synth.gain.disconnect(); } catch (e) {}
    synth = null;
  }

  function syncMusic() {
    if (synth) {
      if (!prefs.music) { stopMusicBox(); return; }
      // duck the music box while Pip talks
      synth.gain.gain.value = (speakingNow ? 0.35 : 1) * prefs.musicVolume * 0.5;
    }
    if (!music || !musicOk) return;
    if (!prefs.music) { music.pause(); return; }
    music.volume = speakingNow ? prefs.musicVolume * 0.35 : prefs.musicVolume;
    if (music.paused) music.play().catch(() => {});
  }

  // ---- Sound effects ------------------------------------------------------
  // Tries the real file (/audio/sfx/<name>.mp3) and falls back to a tiny
  // synthesized effect, so the game always has gentle feedback sounds.
  function sfx(name) {
    if (!prefs.sfx) return;
    const a = new Audio('/audio/sfx/' + name + '.mp3');
    a.volume = 0.6;
    a.addEventListener('error', () => synthSfx(name));
    a.play().catch(() => synthSfx(name));
  }

  function synthSfx(name) {
    const ac = ensureCtx();
    if (!ac) return;
    const t = ac.currentTime;
    function tone(freq, at, dur, vol, type, glideTo) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, at);
      if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, at + dur);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vol, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, at + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(at); o.stop(at + dur + 0.05);
    }
    if (name === 'pop' || name === 'button-click') {
      tone(520, t, 0.09, 0.12, 'triangle', 300);
    } else if (name === 'sparkle' || name === 'gate-open') {
      [880, 1174.66, 1567.98].forEach((f, i) => tone(f, t + i * 0.08, 0.35, 0.08, 'sine'));
    } else if (name === 'star-earned') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.11, 0.5, 0.1, 'triangle'));
    } else if (name === 'bubbles') {
      for (let i = 0; i < 5; i++) tone(400 + Math.random() * 500, t + i * 0.09, 0.16, 0.06, 'sine', 900 + Math.random() * 600);
    } else if (name === 'sheep-baa') {
      tone(220, t, 0.35, 0.08, 'sawtooth', 180);
      tone(330, t + 0.05, 0.28, 0.04, 'sine', 260);
    } else {
      tone(440, t, 0.12, 0.08, 'triangle');
    }
  }

  // ---- SubtitleText -------------------------------------------------------
  // If the current scene has a story bubble (#story-prompt-text) we use it;
  // otherwise a floating subtitle bar appears while the line plays.
  function showSubtitle(text) {
    if (!prefs.subtitles) return;
    const inScene = document.getElementById('story-prompt-text');
    if (inScene) { inScene.textContent = text.replace(/\n/g, ' '); return; }
    let bar = document.getElementById('ww-subtitle-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'ww-subtitle-bar';
      bar.className = 'subtitle-bar';
      document.body.appendChild(bar);
    }
    bar.textContent = text.replace(/\n/g, ' ');
    bar.style.display = 'block';
  }
  function hideSubtitle() {
    const bar = document.getElementById('ww-subtitle-bar');
    if (bar) bar.style.display = 'none';
  }

  // ---- The warm TTS fallback ----------------------------------------------
  // Used only when a line has no MP3 (or the MP3 is missing). Speaks
  // sentence by sentence with gentle pauses - never word-by-word, never
  // starting a new line before the old one finished.
  let chosenVoice = null;
  function pickVoice() {
    if (chosenVoice || !('speechSynthesis' in window)) return chosenVoice;
    const voices = window.speechSynthesis.getVoices() || [];
    // Warm storyteller preference: NZ/AU English first, then known gentle
    // female voices, then any English.
    const favourites = ['karen', 'catherine', 'moira', 'samantha', 'tessa', 'serena', 'fiona', 'martha', 'female'];
    chosenVoice =
      voices.find(v => /en[-_](NZ|AU)/i.test(v.lang) && favourites.some(f => v.name.toLowerCase().includes(f))) ||
      voices.find(v => /en[-_](NZ|AU)/i.test(v.lang)) ||
      voices.find(v => /^en/i.test(v.lang) && favourites.some(f => v.name.toLowerCase().includes(f))) ||
      voices.find(v => /^en/i.test(v.lang)) || null;
    return chosenVoice;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.addEventListener('voiceschanged', () => { chosenVoice = null; pickVoice(); });
  }

  // Every fallback-speech run carries a generation token. stopCurrent()
  // bumps the token, which kills any in-flight sentence chain dead -
  // without this, a cancelled utterance's onerror would "continue" the
  // OLD line's next sentence over the top of the NEW line (two voices
  // reading at once).
  let speechGen = 0;

  function speakSentences(text, onDone) {
    if (!('speechSynthesis' in window)) { onDone(); return; }
    const myGen = speechGen;
    const sentences = text.replace(/\n/g, ' ').match(/[^.!?]+[.!?]*/g) || [text];
    let i = 0;
    function next() {
      if (myGen !== speechGen) return; // superseded - stay silent
      if (i >= sentences.length) { onDone(); return; }
      const s = sentences[i++].trim();
      if (!s) { next(); return; }
      const u = new SpeechSynthesisUtterance(s);
      const v = pickVoice();
      if (v) u.voice = v;
      u.rate = 0.92;   // slower, storyteller pace
      u.pitch = 1.05;  // gentle, not squeaky
      u.volume = prefs.voiceVolume;
      u.onend = () => setTimeout(next, 320); // a natural breath between lines
      u.onerror = () => setTimeout(next, 100);
      window.speechSynthesis.speak(u);
    }
    next();
  }

  // ---- NarrationPlayer -----------------------------------------------------
  // narrate() is the one entry point. Lines queue; interrupt=true (the
  // default for scene changes) clears whatever was still waiting.
  let queue = [];
  let speakingNow = false;
  let currentClip = null;
  let lastLine = null;

  // opts.onDone fires when this line finishes playing (clip ended, TTS
  // finished, or the watchdog gave up) - the world uses it to auto-advance
  // scenes the moment Pip stops talking. Interrupted lines never fire it.
  function narrate(text, audioPath, opts) {
    opts = opts || {};
    lastLine = { text, audioPath, onDone: opts.onDone || null };
    if (opts.interrupt !== false) {
      queue = [];
      stopCurrent();
    }
    queue.push({ text, audioPath, onDone: opts.onDone || null });
    pump();
  }

  function stopCurrent() {
    speechGen += 1; // silence any in-flight sentence chain for good
    if (currentClip) { currentClip.pause(); currentClip = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    speakingNow = false;
    hideSubtitle();
    syncMusic();
  }

  function pump() {
    if (speakingNow || !queue.length) return;
    const line = queue.shift();
    speakingNow = true;
    syncMusic(); // duck the music
    showSubtitle(line.text);

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      clearTimeout(watchdog);
      speakingNow = false;
      currentClip = null;
      hideSubtitle();
      syncMusic();
      if (line.onDone) { try { line.onDone(); } catch (e) {} }
      setTimeout(pump, 260); // natural pause before the next queued line
    };
    // Safety net: some browsers/devices never fire speech events, and we
    // must never leave the narration queue stuck.
    const watchdog = setTimeout(() => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (currentClip) currentClip.pause();
      done();
    }, 5000 + line.text.length * 90);

    if (!prefs.voice) { setTimeout(done, 400); return; }

    if (line.audioPath) {
      const clip = new Audio(line.audioPath);
      currentClip = clip;
      clip.volume = prefs.voiceVolume;
      // A missing file fires BOTH the error event and the rejected play()
      // promise - this guard makes sure only ONE fallback voice starts.
      let fellBack = false;
      const fallBack = (why) => {
        if (fellBack || finished) return;
        fellBack = true;
        if (why) console.warn('[WiggleWaggle] ' + why + ': ' + line.audioPath +
          ' - using fallback speech. See voice-script.js for the line to record.');
        currentClip = null;
        speakSentences(line.text, done);
      };
      clip.addEventListener('ended', done);
      clip.addEventListener('error', () => fallBack('Missing narration audio'));
      clip.play().catch(() => fallBack(null));
    } else {
      speakSentences(line.text, done);
    }
  }

  function replay() {
    // Replays keep the line's onDone, so auto-advancing scenes still
    // advance after a "Hear Pip Again" (their guards stop double-fires).
    if (lastLine) narrate(lastLine.text, lastLine.audioPath, { onDone: lastLine.onDone });
  }

  // ---- ParentControls hooks ------------------------------------------------
  function toggle(key) {
    prefs[key] = !prefs[key];
    savePrefs();
    if (key === 'music' && prefs.music && !musicOk && !synth) startMusicBox();
    syncMusic();
    return prefs[key];
  }
  function nudgeVoiceVolume(delta) {
    prefs.voiceVolume = Math.max(0.2, Math.min(1, Math.round((prefs.voiceVolume + delta) * 10) / 10));
    savePrefs();
    return prefs.voiceVolume;
  }

  return { narrate, replay, stopCurrent, sfx, jingle, startMusic, toggle, nudgeVoiceVolume, prefs: () => prefs };
})();

window.WW_AUDIO = WW_AUDIO;

// ---------------------------------------------------------------------------
// WW_VIDEO - video moments, countdowns and reward animations
// ---------------------------------------------------------------------------
const WW_VIDEO = (() => {

  // ---- AdventureVideo / CutScenePlayer ------------------------------------
  // Plays a full-screen video moment with subtitle + phone-remote control.
  // opts: { src, title, emoji, art, line, audio, loop, actionButton,
  //         autoAdvance, onDone }
  // autoAdvance: the moment auto-continues when the video ends (or after
  // the placeholder's timer) - no Continue press needed; the remote only
  // gets an optional Skip. `actionButton` (brush-along routines) replaces
  // that: the looping video waits for the child's big Done press.
  function CutScenePlayer(opts) {
    const holder = `
      <div class="screen cutscene">
        <p class="eyebrow">${opts.emoji || '🎬'} ${opts.title || ''}</p>
        <div class="cutscene-stage" id="cutscene-stage"></div>
        ${opts.line ? `
        <div class="story-prompt" style="width:100%; max-width:760px;">
          <span class="story-prompt-pip">${artFor('pip', '🐶', 64)}</span>
          <div class="story-prompt-bubble"><p id="story-prompt-text"></p></div>
        </div>` : ''}
      </div>`;
    app.innerHTML = holder;

    const stage = document.getElementById('cutscene-stage');
    let usingVideo = false;

    if (opts.src) {
      const video = document.createElement('video');
      video.className = 'cutscene-video';
      video.src = opts.src;
      video.muted = true;             // muted autoplay is browser-friendly
      video.autoplay = true;
      video.playsInline = true;
      video.loop = !!opts.loop;
      video.addEventListener('error', () => showPlaceholder());   // missing file
      video.addEventListener('ended', () => { if (!opts.loop && opts.autoAdvance) finish(); });
      stage.appendChild(video);
      usingVideo = true;
      video.play().catch(() => {
        // Autoplay blocked: show a big play button on the TV; the phone
        // also gets a Play button. (Skip if the file turned out to be
        // missing - the placeholder has already taken over the stage.)
        if (!usingVideo || !stage.contains(video)) return;
        const big = document.createElement('button');
        big.className = 'cutscene-bigplay';
        big.textContent = '▶';
        big.addEventListener('click', () => { video.play(); big.remove(); });
        stage.appendChild(big);
      });
    } else {
      showPlaceholder();
    }

    // AnimatedPlaceholder - the charming stand-in when a video is missing.
    function showPlaceholder() {
      usingVideo = false;
      stage.innerHTML = `
        <div class="animated-placeholder">
          <span class="placeholder-float">${opts.art ? artFor(opts.art, opts.emoji, 130) : artFor('pip', '🐶', 130)}</span>
          <span class="placeholder-orbit o1">✨</span>
          <span class="placeholder-orbit o2">✨</span>
          <span class="placeholder-orbit o3">⭐</span>
        </div>`;
      if (!opts.loop && opts.autoAdvance) setTimeout(finish, 6500); // auto-advance
    }

    if (opts.line) WW_AUDIO.narrate(opts.line, opts.audio);

    function buttons() {
      const list = [];
      if (opts.actionButton) list.push({ id: 'cutscene-action', label: opts.actionButton, emoji: '🌟' });
      else if (opts.autoAdvance) list.push({ id: 'cutscene-continue', label: 'Skip', emoji: '⏭️' });
      else list.push({ id: 'cutscene-continue', label: 'Continue', emoji: '➡️' });
      list.push({ id: 'cutscene-replay', label: 'Watch Again', emoji: '🔁' });
      list.push({ id: 'replay-voice', label: 'Hear Pip Again', emoji: '🔊' });
      return list;
    }
    sendState('cutscene', buttons());

    let continued = false;
    function finish() {
      if (continued) return;
      continued = true;
      opts.onDone();
    }

    window.__wwHandleButton = (payload) => {
      if (payload.id === 'cutscene-continue' || payload.id === 'cutscene-action') {
        WW_AUDIO.sfx('pop');
        finish();
      } else if (payload.id === 'cutscene-replay') {
        const v = stage.querySelector('video');
        if (v) { v.currentTime = 0; v.play().catch(() => {}); }
        if (opts.line) WW_AUDIO.narrate(opts.line, opts.audio);
      }
    };
  }

  // ---- CountdownPrompt -----------------------------------------------------
  // "Ready? ... 3 ... 2 ... 1 ... WIGGLE!" then onGo(). The big word at the
  // end comes from the location's `countdownWord`.
  function CountdownPrompt(word, onGo) {
    const steps = ['Ready?', '3', '2', '1', word || 'GO!'];
    app.innerHTML = `
      <div class="screen">
        <div class="countdown-word" id="countdown-word"></div>
      </div>`;
    sendState('countdown', []);
    window.__wwHandleButton = null;
    let i = 0;
    function tick() {
      const el = document.getElementById('countdown-word');
      if (!el) return; // scene changed underneath us
      el.textContent = steps[i];
      el.classList.remove('countdown-pop');
      void el.offsetWidth;
      el.classList.add('countdown-pop');
      WW_AUDIO.sfx(i === steps.length - 1 ? 'sparkle' : 'pop');
      if (i === 0 || i === steps.length - 1) WW_AUDIO.narrate(steps[i], null, { interrupt: true });
      i += 1;
      if (i < steps.length) setTimeout(tick, 950);
      else setTimeout(onGo, 1400);
    }
    tick();
  }

  // ---- AnimatedReward ------------------------------------------------------
  // Full-screen reward effects: sparkle | bubbles | splash | dance.
  function AnimatedReward(effect) {
    if (typeof safeMode !== 'undefined' && safeMode) return;
    if (effect === 'sparkle' || !effect) { celebrate(true); WW_AUDIO.sfx('sparkle'); return; }

    const overlay = document.createElement('div');
    overlay.className = 'celebrate-overlay';

    if (effect === 'bubbles') {
      WW_AUDIO.sfx('bubbles');
      for (let i = 0; i < 22; i++) {
        const b = document.createElement('div');
        b.className = 'bubble-piece';
        const size = 14 + Math.random() * 40;
        b.style.width = b.style.height = size + 'px';
        b.style.left = (Math.random() * 100) + '%';
        b.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
        b.style.animationDelay = (Math.random() * 0.8) + 's';
        overlay.appendChild(b);
      }
    } else if (effect === 'splash') {
      WW_AUDIO.sfx('pop');
      for (let i = 0; i < 16; i++) {
        const s = document.createElement('div');
        s.className = 'splash-piece';
        s.style.left = (10 + Math.random() * 80) + '%';
        s.style.animationDuration = (0.8 + Math.random() * 0.7) + 's';
        s.style.animationDelay = (Math.random() * 0.4) + 's';
        overlay.appendChild(s);
      }
    } else if (effect === 'dance') {
      WW_AUDIO.sfx('sheep-baa');
      const row = document.createElement('div');
      row.className = 'dance-row';
      for (let i = 0; i < 4; i++) {
        const d = document.createElement('span');
        d.className = 'dance-critter';
        d.style.animationDelay = (i * 0.18) + 's';
        d.innerHTML = artFor('sheep', '🐑', 84);
        row.appendChild(d);
      }
      overlay.appendChild(row);
      celebrate();
    }

    document.body.appendChild(overlay);
    setTimeout(() => overlay.remove(), 3200);
  }

  return { CutScenePlayer, CountdownPrompt, AnimatedReward };
})();

window.WW_VIDEO = WW_VIDEO;
