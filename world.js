// ============================================================================
// WiggleWaggle Valley - the living adventure world (TV screen)
// ----------------------------------------------------------------------------
// The playable world: Pip stands on a winding trail through ten magical
// places, the child steers him with the phone controller, and each place
// runs a little adventure pipeline:
//
//   arrive → rhyming intro (warm narration) → video moment → challenge
//   (with a Ready-3-2-1 movement countdown) → reward animation → badge
//   sticker + Wiggle Star → "Where should we go next?"
//
// Components in this file:
//   AdventureWorld / AdventureMap - the map scene: draw, move Pip, route taps
//   PipCharacter                  - Pip on the trail + his reactions
//   AdventureLocation             - one place: art, label, padlock or star
//   StoryPrompt                   - Pip's big speech bubble
//   RewardStars                   - progress stars along the top
//   ChallengeCard                 - shared card layout for challenge beats
//   StickerReward                 - the badge sticker screen after a win
//
// WHERE TO EDIT THINGS:
//   - places, rhymes, media paths, badges, unlock order → adventures.js
//   - trail shape on screen → TRAIL below (points in a 1000x560 viewBox)
//   - world narration (which-way, locked lines...) → `world` in content.js
//   - colours → style.css tokens / art.js palette
//   - character art → art.js  |  phone controls → remote.js
// ============================================================================

const WW_WORLD = (() => {

  // ------------------------------------------------------------------------
  // The trail: three switchbacks up the valley. Points with a `stop` index
  // host the location with that position in WW_ADVENTURES.list (so the
  // unlock order is edited in adventures.js, not here).
  // ------------------------------------------------------------------------
  const TRAIL = [
    { x: 60,  y: 500 },
    { x: 150, y: 465, stop: 0 },   // The Sparkle Gate
    { x: 250, y: 495 },
    { x: 345, y: 460, stop: 1 },   // The Toothbrush Cave
    { x: 445, y: 495 },
    { x: 540, y: 460, stop: 2 },   // The Great Sheep Muddle
    { x: 645, y: 490 },
    { x: 740, y: 455, stop: 3 },   // The Gumboot Stomp
    { x: 855, y: 480 },
    { x: 915, y: 395, stop: 4 },   // The Washy Hands Waterfall
    { x: 800, y: 360 },
    { x: 690, y: 375, stop: 5 },   // The Shape Trail
    { x: 575, y: 345 },
    { x: 460, y: 365, stop: 6 },   // The Big Ride
    { x: 345, y: 340 },
    { x: 230, y: 360, stop: 7 },   // The Name Treasure
    { x: 120, y: 330 },
    { x: 185, y: 255, stop: 8 },   // The Tidy-Up Trail
    { x: 330, y: 235 },
    { x: 470, y: 250, stop: 9 }    // Explorer Time
  ];

  function adventureAt(point) {
    return (point && point.stop !== undefined) ? WW_ADVENTURES.list[point.stop] : null;
  }

  const state = {
    pos: 0,
    lastStarCount: 0,
    moveCount: 0,
    busy: false   // true while a hotspot is auto-triggering (input paused)
  };

  function fill(text, place) {
    return text
      .replace('{name}', profile ? profile.name : 'friend')
      .replace('{place}', place || '');
  }

  function isUnlocked(adv) {
    const i = WW_ADVENTURES.list.indexOf(adv);
    return i <= 0 || !!stars[WW_ADVENTURES.list[i - 1].id];
  }

  function place(artHtml, cx, groundY, size) {
    return `<g transform="translate(${cx - size / 2}, ${groundY - size})">${artHtml}</g>`;
  }

  function advArt(adv, size) {
    if (adv.art && adv.art.indexOf('shape:') === 0 && window.WW_ART) {
      const bits = adv.art.split(':');
      return WW_ART.shape(bits[1], bits[2], size);
    }
    return artFor(adv.art, adv.emoji, size);
  }

  // ------------------------------------------------------------------------
  // RewardStars - one star per place, along the top.
  // ------------------------------------------------------------------------
  function RewardStars() {
    return `
      <div class="reward-stars">
        ${WW_ADVENTURES.list.map(a => `
          <span class="${stars[a.id] ? 'reward-star-on art-pop' : 'reward-star-off'}">
            ${window.WW_ART ? WW_ART.shape('star', 'sunshine', 28) : '⭐'}
          </span>
        `).join('')}
      </div>`;
  }

  // ------------------------------------------------------------------------
  // StoryPrompt - Pip's speech bubble (doubles as the subtitle line).
  // ------------------------------------------------------------------------
  function StoryPrompt() {
    return `
      <div class="story-prompt">
        <span class="story-prompt-pip">${artFor('pip', '🐶', 74)}</span>
        <div class="story-prompt-bubble"><p id="story-prompt-text"></p></div>
      </div>`;
  }

  function say(text, audioPath) {
    const el = document.getElementById('story-prompt-text');
    if (el) el.textContent = text.replace(/\n/g, ' ');
    WW_AUDIO.narrate(text, audioPath);
  }

  function sayQuiet(text) {
    const el = document.getElementById('story-prompt-text');
    if (el) el.textContent = text.replace(/\n/g, ' ');
  }

  // ------------------------------------------------------------------------
  // AdventureLocation - a place marker on the map.
  // ------------------------------------------------------------------------
  // Long titles wrap onto two lines so neighbouring places never collide.
  function labelLines(title) {
    if (title.length <= 14) return [title];
    const words = title.split(' ');
    const first = [];
    while (words.length && (first.join(' ') + ' ' + words[0]).trim().length <= Math.ceil(title.length / 2)) {
      first.push(words.shift());
    }
    if (!first.length) first.push(words.shift());
    return [first.join(' '), words.join(' ')];
  }

  function AdventureLocation(point) {
    const adv = adventureAt(point);
    const unlocked = isUnlocked(adv);
    const starred = !!stars[adv.id];
    const here = TRAIL[state.pos] === point;
    // The next place to visit gets a pulsing hotspot ring - the visible
    // "walk here and something will happen" zone.
    const isHotspot = unlocked && !starred;
    // Keep labels on screen near the edges of the world.
    const lx = Math.max(78, Math.min(922, point.x));
    const lines = labelLines(adv.title);
    return `
      <g class="world-location ${unlocked ? '' : 'world-locked'} ${here ? 'world-here' : ''}">
        ${isHotspot ? `<circle class="hotspot-ring" cx="${point.x}" cy="${point.y - 40}" r="44"/>` : ''}
        ${place(advArt(adv, 58), point.x, point.y - 14, 58)}
        <text x="${lx}" y="${point.y + 18}" text-anchor="middle" class="world-label">
          ${lines.map((l, i) => `<tspan x="${lx}" dy="${i === 0 ? 0 : 17}">${l}</tspan>`).join('')}
        </text>
        ${starred ? place(WW_ART.shape('star', 'sunshine', 26), point.x + 24, point.y - 52, 26) : ''}
        ${!unlocked ? `<text x="${point.x + 22}" y="${point.y - 52}" font-size="20">🔒</text>` : ''}
      </g>`;
  }

  // ------------------------------------------------------------------------
  // PipCharacter
  // ------------------------------------------------------------------------
  function PipCharacter() {
    const p = TRAIL[state.pos];
    return `
      <g id="pip-holder" class="pip-holder" style="transform: translate(${p.x - 27}px, ${p.y - 58}px);">
        <g class="pip-inner">${artFor('pip', '🐶', 54)}</g>
      </g>`;
  }

  function pipMoveTo(pos) {
    const holder = document.getElementById('pip-holder');
    const p = TRAIL[pos];
    if (!holder) return;
    holder.style.transform = `translate(${p.x - 27}px, ${p.y - 58}px)`;
    pipReact('pip-walking', 700);
  }

  function pipReact(className, ms) {
    const inner = document.querySelector('#pip-holder .pip-inner');
    if (!inner) return;
    inner.classList.remove('pip-walking', 'pip-wiggling', 'pip-jumping', 'pip-shaking');
    void inner.getBoundingClientRect();
    inner.classList.add(className);
    setTimeout(() => inner.classList.remove(className), ms || 700);
  }

  // ------------------------------------------------------------------------
  // Scenery - sky, sun, clouds, three hill bands, dotted trail, grass,
  // sparkles, butterflies. All CSS-animated; Safe Mode stills everything.
  // ------------------------------------------------------------------------
  function scenery() {
    const trailPath = TRAIL.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ');
    const grass = [90, 230, 380, 530, 680, 820, 940].map((x, i) => `
      <path class="world-grass" style="animation-delay:${i * 0.35}s" transform="translate(${x}, ${510 + (i % 2) * 10})"
        d="M0 0 Q-4 -14 -8 -18 M0 0 Q0 -16 2 -22 M0 0 Q6 -12 10 -16" />`).join('');
    const sparkles = [[130, 190], [520, 160], [860, 200], [700, 120], [300, 130]].map(([x, y], i) => `
      <path class="world-sparkle" style="animation-delay:${i * 0.8}s"
        d="M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z"/>`).join('');
    return `
      <rect x="0" y="0" width="1000" height="560" fill="#EAF6FF"/>
      <g transform="translate(895, 62)">${window.WW_ART ? WW_ART.get('sun', 92).replace('<svg', '<svg x="-46" y="-46"') : ''}</g>
      <g class="world-cloud" style="animation-duration: 56s;"><ellipse cx="150" cy="60" rx="52" ry="20" fill="#fff"/><ellipse cx="190" cy="48" rx="34" ry="16" fill="#fff"/></g>
      <g class="world-cloud" style="animation-duration: 74s; animation-delay: -30s;"><ellipse cx="420" cy="95" rx="44" ry="17" fill="#fff" opacity="0.9"/><ellipse cx="455" cy="84" rx="28" ry="13" fill="#fff" opacity="0.9"/></g>
      <g class="world-cloud" style="animation-duration: 90s; animation-delay: -60s;"><ellipse cx="40" cy="130" rx="38" ry="14" fill="#fff" opacity="0.75"/></g>
      <path d="M0 300 Q200 210 430 265 Q660 320 830 240 Q930 200 1000 240 L1000 560 L0 560 Z" fill="#C3E9A4"/>
      <path d="M0 400 Q170 310 380 370 Q600 430 780 350 Q900 305 1000 350 L1000 560 L0 560 Z" fill="#A9DE8B"/>
      <path d="M0 490 Q240 420 520 475 Q780 525 1000 460 L1000 560 L0 560 Z" fill="#7ED957"/>
      <path class="world-trail" d="${trailPath}"/>
      ${grass}
      <g fill="#FFC93C">${sparkles}</g>
      <g class="world-butterfly" style="animation-duration: 11s;"><g transform="translate(260, 170)">${window.WW_ART ? WW_ART.get('butterfly', 34) : ''}</g></g>
      <g class="world-butterfly" style="animation-duration: 14s; animation-delay: -6s;"><g transform="translate(640, 90)">${window.WW_ART ? WW_ART.get('butterfly', 26) : ''}</g></g>`;
  }

  // ------------------------------------------------------------------------
  // AdventureWorld / AdventureMap - render + input routing.
  // ------------------------------------------------------------------------
  function render() {
    const justStarred = starCount() > state.lastStarCount;
    state.lastStarCount = starCount();

    if (starCount() >= WW_ADVENTURES.list.length) { sceneSunset(); return; }

    app.innerHTML = `
      <div class="world-wrap">
        ${RewardStars()}
        <svg class="world-svg" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
          ${scenery()}
          ${TRAIL.filter(p => p.stop !== undefined).map(AdventureLocation).join('')}
          ${PipCharacter()}
        </svg>
        ${StoryPrompt()}
      </div>`;

    state.busy = false;
    const here = TRAIL[state.pos];
    const adv = adventureAt(here);
    // Re-rendering while standing on a hotspot never auto-triggers (that
    // would loop if a parent backs out); walking INTO one does - see move().
    if (adv) announceArrival(adv);
    else say(fill(justStarred ? WW_CONTENT.world.afterStar : pick(WW_CONTENT.world.whichWay)), justStarred ? '/audio/voice/where-should-we-go.m4a' : null);

    sendState('world', [], { layout: 'controller' });

    window.__wwHandleButton = (payload) => {
      if (state.busy) return; // a hotspot is triggering - hold that thought
      if (payload.id === 'nav-left' || payload.id === 'nav-down') move(-1);
      else if (payload.id === 'nav-right' || payload.id === 'nav-up') move(1);
      else if (payload.id === 'wiggle') { pipReact('pip-wiggling', 900); say(pick(WW_CONTENT.world.wiggleReact)); }
      else if (payload.id === 'jump') { pipReact('pip-jumping', 700); WW_AUDIO.sfx('pop'); say(pick(WW_CONTENT.world.jumpReact)); }
      else if (payload.id === 'choose') visitHere();
      else if (payload.id === 'menu') render();
    };
  }

  function move(dir) {
    const next = Math.max(0, Math.min(TRAIL.length - 1, state.pos + dir));
    if (next === state.pos) { pipReact('pip-shaking', 600); say('That’s the end of the trail - try the other way!'); return; }
    state.pos = next;
    state.moveCount += 1;
    pipMoveTo(next);
    const point = TRAIL[next];
    const adv = adventureAt(point);
    if (adv && isUnlocked(adv) && !stars[adv.id]) {
      // Pip stepped into a live hotspot - the adventure starts by itself.
      autoTrigger(adv, point);
    } else if (adv) {
      setTimeout(() => announceArrival(adv), 550);
    } else if (state.moveCount % 3 === 0) {
      say(pick(WW_CONTENT.world.encourage));
    } else {
      sayQuiet(pick(WW_CONTENT.world.encourage));
    }
  }

  // The hotspot moment: Pip pauses, the camera zooms in on the place, a
  // sparkle plays - then the adventure begins on its own. No play button.
  function autoTrigger(adv, point) {
    state.busy = true;
    WW_AUDIO.sfx('sparkle');
    sayQuiet(fill(WW_CONTENT.world.foundPlace, adv.title).split('\n')[0]);
    const svg = document.querySelector('.world-svg');
    if (svg) {
      svg.style.transformOrigin = `${(point.x / 1000 * 100).toFixed(1)}% ${(point.y / 560 * 100).toFixed(1)}%`;
      svg.classList.add('world-zoomed');
    }
    setTimeout(() => beginAdventure(adv), safeMode ? 200 : 1400);
  }

  function announceArrival(adv) {
    if (!isUnlocked(adv)) say(fill(WW_CONTENT.world.locked, adv.title));
    else if (stars[adv.id]) say(fill(WW_CONTENT.world.replay, adv.title));
    else say(fill(WW_CONTENT.world.foundPlace, adv.title));
    // make the place bounce a little to show it's selected
    const el = document.querySelector('.world-here');
    if (el) { el.classList.remove('world-here'); void el.getBoundingClientRect(); el.classList.add('world-here'); }
  }

  function visitHere() {
    const adv = adventureAt(TRAIL[state.pos]);
    if (!adv) { say(fill(pick(WW_CONTENT.world.whichWay))); return; }
    if (!isUnlocked(adv)) { pipReact('pip-shaking', 600); say(fill(WW_CONTENT.world.locked)); return; }
    WW_AUDIO.sfx('button-click');
    beginAdventure(adv);
  }

  // ------------------------------------------------------------------------
  // The location pipeline:
  //   intro card → video moment (CutScenePlayer) → challenge → reward
  // ------------------------------------------------------------------------
  function ChallengeCard(adv, bodyHtml) {
    return sceneShell(adv.emoji, adv.title, bodyHtml);
  }

  // Beat 1: the rhyming intro with warm narration. It flows onward all by
  // itself the moment Pip finishes talking - no play button. The remote
  // just offers Skip / hear-again / leave.
  function beginAdventure(adv) {
    app.innerHTML = `
      <div class="screen">
        <p class="eyebrow">${adv.place}</p>
        <h1 style="font-size:2rem; margin: 4px 0 12px;">${adv.title}</h1>
        ${charactersRow(104, false)}
        <div class="card" style="margin-top:14px;">
          <div style="float:right; margin-left:8px;">${advArt(adv, 56)}</div>
          <p style="white-space:pre-line; font-size:1.25rem; font-weight:700; text-align:left;">${adv.introText}</p>
        </div>
      </div>`;
    let advanced = false;
    const onward = () => {
      if (advanced) return;
      advanced = true;
      // Locations with a full illustrated scene go straight into it (the
      // scene IS the animation); everything else gets the video moment.
      if (adv.challenge.type === 'scene' && window.WW_SCENES && WW_SCENES[adv.challenge.scene]) {
        runChallenge(adv);
      } else {
        videoMoment(adv);
      }
    };
    WW_AUDIO.narrate(adv.introText, adv.introAudio, { onDone: () => setTimeout(onward, 500) });
    sendState('adventure-intro', [
      { id: 'lets-go', label: 'Skip', emoji: '⏭️' },
      { id: 'replay-voice', label: 'Hear Pip Again', emoji: '🔊' },
      { id: 'menu', label: 'Back to the Valley', emoji: '🗺️' }
    ]);
    window.__wwHandleButton = (payload) => {
      if (payload.id === 'lets-go') onward();
      else if (payload.id === 'menu') { advanced = true; render(); }
    };
  }

  // Beat 2: the little video moment (or its animated placeholder). It
  // starts automatically and rolls straight into the challenge when the
  // clip ends - routines are the exception: their looping video IS the
  // task, waiting for the child's big Done press.
  function videoMoment(adv) {
    const isRoutine = adv.challenge.type === 'routine';
    WW_VIDEO.CutScenePlayer({
      src: adv.introVideo,
      title: adv.title,
      emoji: adv.emoji,
      art: adv.art && adv.art.indexOf('shape:') === 0 ? null : adv.art,
      line: isRoutine ? adv.challenge.instruction + ' ' + adv.challenge.movementPrompt : null,
      loop: isRoutine,
      autoAdvance: !isRoutine,
      actionButton: isRoutine ? adv.challenge.actionButton : null,
      onDone: () => isRoutine ? finishAdventure(adv) : runChallenge(adv)
    });
  }

  // Beat 3: the challenge itself, by type.
  function runChallenge(adv) {
    const c = adv.challenge;
    if (c.type === 'scene' && window.WW_SCENES && WW_SCENES[c.scene]) {
      WW_SCENES[c.scene](adv, () => finishAdventure(adv));
    } else if (c.type === 'gem-wiggle') {
      gemPick(adv, () => WW_VIDEO.CountdownPrompt(c.countdownWord, () => finishAdventure(adv)));
    } else if (c.type === 'stomp') {
      WW_VIDEO.CountdownPrompt(c.countdownWord, () => stompCard(adv));
    } else if (c.type === 'game') {
      moveBeat(adv, () => startScene(c.game));
    } else {
      finishAdventure(adv);
    }
  }

  // The stomp/march card: the child moves for real, then Done.
  function stompCard(adv) {
    const c = adv.challenge;
    app.innerHTML = ChallengeCard(adv, `
      <div class="art-pop">${artFor('pip', '🐶', 110)}</div>
      <p style="white-space:pre-line; font-size:1.4rem; font-weight:800;">${c.instruction}</p>
      <div style="display:flex; justify-content:center; gap:8px; margin-top:10px;">
        ${[0, 1, 2, 3, 4].map(i => `<span class="hop-in" style="animation-delay:${i * 0.5}s;">${artFor('paw', '🐾', 34)}</span>`).join('')}
      </div>
    `);
    WW_AUDIO.narrate(c.movementPrompt);
    sendState('stomp', [
      { id: 'challenge-done', label: c.actionButton || 'Done!', emoji: '🌟' },
      { id: 'replay-voice', label: 'Hear Pip Again', emoji: '🔊' }
    ]);
    window.__wwHandleButton = (payload) => {
      if (payload.id === 'challenge-done') finishAdventure(adv);
    };
  }

  // The Sparkle Gate's gem pick - a choice, not a test: every colour wins.
  function gemPick(adv, thenFn) {
    const g = WW_CONTENT.sparkleGems;
    app.innerHTML = ChallengeCard(adv, `
      <div class="art-pop">${artFor('gate', '🚪', 120)}</div>
      <p style="white-space:pre-line; font-size:1.35rem; font-weight:700;">${g.line}</p>
      <div style="display:flex; justify-content:center; gap:14px; margin-top:10px;">
        ${g.gems.map((gem, i) => `
          <span class="shape-wobble" style="animation-delay:${i * 0.25}s;">
            ${window.WW_ART ? WW_ART.shape('diamond', gem.color, 66) : '💎'}
          </span>`).join('')}
      </div>
    `);
    WW_AUDIO.narrate(g.line);
    sendState('gem-pick', g.gems.map(gem => ({ id: 'gem-' + gem.id, label: gem.label, emoji: '💎' })));
    window.__wwHandleButton = (payload) => {
      const m = /^gem-(\w+)$/.exec(payload.id);
      if (!m) return;
      const gem = g.gems.find(x => x.id === m[1]);
      if (!gem) return;
      WW_AUDIO.sfx('sparkle');
      celebrate();
      const line = g.openLine.replace('{gem}', gem.label.toLowerCase());
      app.innerHTML = ChallengeCard(adv, `
        <div class="art-pop">${artFor('gate', '🚪', 130)}</div>
        <p style="white-space:pre-line; font-size:1.35rem; font-weight:700;">${line}</p>
      `);
      WW_AUDIO.narrate(line);
      sendState('gem-pick', []);
      setTimeout(thenFn, 2400);
    };
  }

  // The whole-body warm-up before a learning game.
  function moveBeat(adv, thenFn) {
    const c = adv.challenge;
    app.innerHTML = ChallengeCard(adv, `
      <div class="art-pop">${artFor('pip', '🐶', 110)}</div>
      <p style="white-space:pre-line; font-size:1.35rem; font-weight:700;">${c.movementPrompt}</p>
    `);
    WW_AUDIO.narrate(c.movementPrompt);
    sendState('move-beat', [
      { id: 'beat-done', label: c.countdownWord || 'Done!', emoji: '💪' },
      { id: 'replay-voice', label: 'Hear Pip Again', emoji: '🔊' },
      { id: 'menu', label: 'Back to the Valley', emoji: '🗺️' }
    ]);
    window.__wwHandleButton = (payload) => {
      if (payload.id === 'beat-done') {
        celebrate();
        WW_AUDIO.sfx('pop');
        setTimeout(thenFn, 900);
      } else if (payload.id === 'menu') render();
    };
  }

  // Beat 4: the reward - handled by questComplete in play.js (which shows
  // the AnimatedReward + StickerReward). Non-game challenges land here.
  function finishAdventure(adv) {
    questComplete(adv.id);
  }

  return { render, say, state, moveBeat, ChallengeCard };
})();

window.WW_WORLD = WW_WORLD;
