// ============================================================================
// WiggleWaggle scene components - the illustrated mini-adventures
// ----------------------------------------------------------------------------
// Proper cartoon scenes (SVG + CSS animation, no emoji art):
//
//   ToothbrushingScene - a cartoon child at the basin in Toothbrush Cave,
//                        brushing in stages the real child copies, with a
//                        progress bar and staged narration
//   SheepMuddleScene   - Woolly Paddock: five personality sheep jump the
//                        fence one by one while the child counts
//   ShapeTrailScene    - Shapey Woods: proper SVG shapes in their correct
//                        colours hidden among the trees
//
// Each scene is a function (adv, onDone): it renders into #app, drives the
// phone remote via sendState/__wwHandleButton, narrates through WW_VOICE,
// and calls onDone() when the child has finished.
//
// WHERE TO EDIT: timings/labels/colours come from the location's
// `challenge` in adventures.js; narration lines from voice-script.js;
// scenery colours in the stage classes in style.css.
// ============================================================================

const WW_SCENES = (() => {

  // Shared palette shorthands for inline SVG (mirrors art.js).
  const P = {
    plum: '#4A3F6B', white: '#FFFFFF', cream: '#FFF8EC', line: '#EADFC8',
    skin: '#FFDFC4', hair: '#8A5A3B', sky: '#6EC3F4', skyPale: '#DFF1FD',
    coral: '#FF6F59', sunshine: '#FFC93C', grass: '#7ED957', grassDeep: '#5CB85C',
    brown: '#A9744F', brownLight: '#C68B59', pink: '#F7A8C4', navy: '#3B4A6B',
    soot: '#3A3A3A', plumSoft: '#8A7FAE'
  };

  // Scene scaffold: stage + Pip caption bubble (which doubles as the
  // subtitle line, so narration text always appears here).
  function stage(adv, stageClass, svgInner, underStageHtml) {
    app.innerHTML = `
      <div class="screen scene-screen">
        <p class="eyebrow scene-eyebrow">${adv.place} — ${adv.title}</p>
        <div class="scene-stage ${stageClass}">
          <svg viewBox="0 0 700 420" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${svgInner}</svg>
        </div>
        ${underStageHtml || ''}
        <div class="story-prompt scene-caption">
          <span class="story-prompt-pip">${artFor('pip', '', 60)}</span>
          <div class="story-prompt-bubble"><p id="story-prompt-text"></p></div>
        </div>
      </div>`;
  }

  function sayLine(id) {
    const l = window.WW_VOICE ? WW_VOICE.line(id) : null;
    if (l) {
      const el = document.getElementById('story-prompt-text');
      if (el) el.textContent = l.text;
      WW_AUDIO.narrate(l.text, l.file);
    }
    return l;
  }

  // ==========================================================================
  // ToothbrushingScene
  // ==========================================================================
  function ToothbrushingScene(adv, onDone) {
    const stepMs = ((adv.challenge && adv.challenge.stepSeconds) || 3.5) * 1000;

    // The brushing routine, stage by stage. `pos` moves the brush;
    // `foam` is how many foam bubbles are visible by then (0-6).
    const STEPS = [
      { voice: 'tb-step-wave',   ms: 2800,   pose: 'wave',   foam: 0 },
      { voice: 'tb-step-paste',  ms: 2800,   pose: 'paste',  foam: 0 },
      { voice: 'tb-step-left',   ms: stepMs, pose: 'left',   foam: 2 },
      { voice: 'tb-step-right',  ms: stepMs, pose: 'right',  foam: 4 },
      { voice: 'tb-step-top',    ms: stepMs, pose: 'top',    foam: 5 },
      { voice: 'tb-step-bottom', ms: stepMs, pose: 'bottom', foam: 6 },
      { voice: 'tb-step-rinse',  ms: 3200,   pose: 'rinse',  foam: 0 }
    ];
    const totalMs = STEPS.reduce((a, s) => a + s.ms, 0);

    stage(adv, 'stage-bathroom', `
      <!-- cave mouth framing -->
      <path d="M0 0 L700 0 L700 70 Q560 20 350 26 Q140 20 0 70 Z" fill="${P.plum}" opacity="0.25"/>
      <path d="M0 0 L60 0 Q26 120 0 150 Z M700 0 L640 0 Q674 120 700 150 Z" fill="${P.plum}" opacity="0.3"/>
      <!-- mirror -->
      <rect x="320" y="52" width="170" height="128" rx="18" fill="${P.skyPale}" stroke="${P.brownLight}" stroke-width="7"/>
      <path d="M350 160 L440 70 M380 166 L470 76" stroke="${P.white}" stroke-width="9" opacity="0.55" stroke-linecap="round"/>
      <!-- tap + basin on pedestal -->
      <path d="M398 210 Q398 192 416 192 L426 192" stroke="${P.plumSoft}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <ellipse cx="405" cy="252" rx="88" ry="30" fill="${P.white}" stroke="${P.line}" stroke-width="3"/>
      <path d="M330 258 Q330 292 405 292 Q480 292 480 258" fill="${P.white}" stroke="${P.line}" stroke-width="3"/>
      <rect x="383" y="290" width="44" height="76" rx="10" fill="${P.skyPale}" stroke="${P.line}" stroke-width="3"/>
      <ellipse cx="405" cy="374" rx="60" ry="10" fill="${P.plum}" opacity="0.12"/>
      <!-- shelf: cup + toothpaste tube -->
      <rect x="508" y="216" width="120" height="10" rx="5" fill="${P.brownLight}"/>
      <path d="M528 214 L552 214 L548 182 L532 182 Z" fill="${P.sunshine}"/>
      <g id="tb-tube">
        <rect x="568" y="186" width="20" height="30" rx="5" fill="${P.grass}"/>
        <rect x="572" y="178" width="12" height="9" rx="3" fill="${P.plumSoft}"/>
      </g>
      <!-- the cartoon child, front-on at the basin -->
      <g id="tb-child">
        <ellipse cx="185" cy="392" rx="70" ry="10" fill="${P.plum}" opacity="0.12"/>
        <rect x="152" y="330" width="26" height="52" rx="12" fill="${P.navy}"/>
        <rect x="192" y="330" width="26" height="52" rx="12" fill="${P.navy}"/>
        <ellipse cx="163" cy="388" rx="20" ry="9" fill="${P.hair}"/>
        <ellipse cx="207" cy="388" rx="20" ry="9" fill="${P.hair}"/>
        <rect x="138" y="238" width="94" height="102" rx="34" fill="${P.sky}"/>
        <path d="M158 244 Q185 262 212 244" stroke="#57A8D8" stroke-width="6" fill="none" stroke-linecap="round"/>
        <!-- left arm resting on basin -->
        <path d="M146 268 Q108 292 116 322" stroke="${P.sky}" stroke-width="22" fill="none" stroke-linecap="round"/>
        <circle cx="117" cy="326" r="11" fill="${P.skin}"/>
        <!-- head -->
        <circle cx="185" cy="168" r="62" fill="${P.skin}"/>
        <path d="M124 160 Q120 96 185 94 Q250 96 246 160 Q232 120 200 122 Q185 112 168 124 Q136 122 124 160 Z" fill="${P.hair}"/>
        <ellipse cx="163" cy="162" rx="9" ry="11" fill="${P.white}"/>
        <ellipse cx="207" cy="162" rx="9" ry="11" fill="${P.white}"/>
        <circle cx="164.5" cy="163.5" r="6" fill="${P.plum}"/>
        <circle cx="208.5" cy="163.5" r="6" fill="${P.plum}"/>
        <circle cx="166.5" cy="161" r="2.2" fill="${P.white}"/>
        <circle cx="210.5" cy="161" r="2.2" fill="${P.white}"/>
        <circle cx="144" cy="186" r="9" fill="#FFB3A0" opacity="0.6"/>
        <circle cx="226" cy="186" r="9" fill="#FFB3A0" opacity="0.6"/>
        <!-- open smile with teeth -->
        <path d="M154 200 Q185 232 216 200 Q185 216 154 200 Z" fill="${P.plum}"/>
        <rect id="tb-teeth" x="163" y="199" width="44" height="11" rx="5" fill="${P.white}"/>
        <!-- foam bubbles (revealed step by step) -->
        <g id="tb-foam" fill="${P.white}" stroke="${P.skyPale}" stroke-width="1.5">
          <circle cx="146" cy="204" r="8" opacity="0"/>
          <circle cx="136" cy="192" r="6" opacity="0"/>
          <circle cx="224" cy="204" r="8" opacity="0"/>
          <circle cx="234" cy="192" r="6" opacity="0"/>
          <circle cx="160" cy="216" r="7" opacity="0"/>
          <circle cx="210" cy="216" r="7" opacity="0"/>
        </g>
        <!-- brushing arm + toothbrush -->
        <g id="tb-arm">
          <path id="tb-arm-path" d="M226 268 Q262 250 244 216" stroke="${P.sky}" stroke-width="22" fill="none" stroke-linecap="round"/>
          <circle cx="242" cy="212" r="12" fill="${P.skin}"/>
          <g id="tb-brush">
            <rect x="196" y="196" width="52" height="11" rx="5.5" fill="${P.coral}" transform="rotate(8 222 202)"/>
            <rect x="186" y="193" width="20" height="14" rx="4" fill="${P.white}" transform="rotate(8 196 200)"/>
            <rect id="tb-paste" x="188" y="190" width="16" height="6" rx="3" fill="${P.grass}" opacity="0"/>
          </g>
        </g>
      </g>
      <!-- Pip cheering beside the basin -->
      <g id="tb-pip" transform="translate(560, 258)"><g class="pip-inner idle-cheer">${artFor('pip', '', 110)}</g></g>
      <!-- end sparkles -->
      <g id="tb-sparkles" opacity="0">
        <path d="M180 120 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 Z" fill="${P.sunshine}"/>
        <path d="M250 150 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="${P.sunshine}"/>
        <path d="M120 140 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="${P.sunshine}"/>
      </g>
    `, `
      <div class="brush-progress"><span id="tb-progress"></span></div>
    `);

    sendState('scene-toothbrush', [
      { id: 'challenge-done', label: adv.challenge.actionButton || 'I brushed!', emoji: '🌟' },
      { id: 'replay-voice', label: 'Hear Pip Again', emoji: '🔊' }
    ]);

    let finished = false;
    const timers = [];
    function finish() {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      onDone();
    }
    window.__wwHandleButton = (payload) => {
      if (payload.id === 'challenge-done') finish();
    };

    // Drive the staged routine.
    const child = () => document.getElementById('tb-child');
    let elapsed = 0;
    STEPS.forEach((step, i) => {
      timers.push(setTimeout(() => {
        if (finished) return;
        sayLine(step.voice);
        const c = child();
        if (c) {
          c.className.baseVal = 'tb-pose-' + step.pose;
          // reveal foam up to this step's count
          document.querySelectorAll('#tb-foam circle').forEach((b, bi) => {
            b.setAttribute('opacity', bi < step.foam ? '0.95' : '0');
          });
          if (step.pose === 'paste') {
            const paste = document.getElementById('tb-paste');
            if (paste) paste.setAttribute('opacity', '1');
          }
          if (step.pose === 'rinse') {
            const spark = document.getElementById('tb-sparkles');
            if (spark) spark.setAttribute('opacity', '1');
            const pip = document.querySelector('#tb-pip .pip-inner');
            if (pip) pip.classList.add('pip-wiggling');
            WW_AUDIO.sfx('sparkle');
          }
        }
      }, safeMode ? 0 : elapsed));
      elapsed += step.ms;
    });

    // Progress bar + gentle auto-finish shortly after the rinse.
    const bar = document.getElementById('tb-progress');
    if (bar && !safeMode) {
      bar.style.transitionDuration = totalMs + 'ms';
      requestAnimationFrame(() => { bar.style.width = '100%'; });
    } else if (bar) {
      bar.style.width = '100%';
    }
    timers.push(setTimeout(finish, safeMode ? 2500 : totalMs + 1800));
  }

  // ==========================================================================
  // SheepMuddleScene
  // ==========================================================================
  function SheepMuddleScene(adv, onDone) {
    const total = (adv.challenge && adv.challenge.sheepCount) || 5;

    // Five personalities: big, tiny, sleepy, silly, rainbow-scarf.
    const decorations = [
      { scale: 1.2, extra: '' },
      { scale: 0.62, extra: '' },
      { scale: 0.95, extra: `<text x="78" y="18" font-size="16" fill="${P.plumSoft}" font-family="'Baloo 2',sans-serif" font-weight="800">z z</text>` },
      { scale: 0.95, extra: `<path d="M74 50 Q78 58 72 60 Q68 58 70 52 Z" fill="${P.coral}"/>` , tilt: 10 },
      { scale: 1.0, extra: `
          <rect x="56" y="48" width="22" height="5" rx="2.5" fill="${P.coral}"/>
          <rect x="56" y="53" width="22" height="5" rx="2.5" fill="${P.sunshine}"/>
          <rect x="56" y="58" width="22" height="5" rx="2.5" fill="${P.sky}"/>` }
    ];

    const sheepMarkup = Array.from({ length: total }).map((_, i) => {
      const d = decorations[i % decorations.length];
      const size = Math.round(86 * d.scale);
      return `
        <g transform="translate(${-150 + i * 6}, ${312 - size + 60})">
          <g class="sheep-jumper" id="sheep-${i}" style="animation-delay:${safeMode ? 0 : i * 2.1}s;">
            <g transform="rotate(${d.tilt || 0} 43 43)">
              ${window.WW_ART ? WW_ART.get('sheep', size) : ''}
              ${d.extra}
            </g>
          </g>
        </g>`;
    }).join('');

    stage(adv, 'stage-paddock', `
      <!-- sky friends -->
      <g class="world-cloud" style="animation-duration:60s;"><ellipse cx="140" cy="52" rx="46" ry="16" fill="${P.white}"/><ellipse cx="172" cy="42" rx="28" ry="12" fill="${P.white}"/></g>
      <g class="world-cloud" style="animation-duration:82s; animation-delay:-40s;"><ellipse cx="420" cy="80" rx="38" ry="13" fill="${P.white}" opacity="0.85"/></g>
      <!-- rolling hills -->
      <path d="M0 250 Q180 180 380 235 Q560 285 700 225 L700 420 L0 420 Z" fill="#A9DE8B"/>
      <path d="M0 330 Q220 270 470 322 Q600 348 700 318 L700 420 L0 420 Z" fill="${P.grass}"/>
      <!-- the fence the sheep jump -->
      <g stroke="${P.brown}" stroke-linecap="round">
        <rect x="322" y="238" width="12" height="86" rx="6" fill="${P.brown}" stroke="none"/>
        <rect x="386" y="238" width="12" height="86" rx="6" fill="${P.brown}" stroke="none"/>
        <rect x="296" y="252" width="128" height="10" rx="5" fill="${P.brownLight}" stroke="none"/>
        <rect x="296" y="284" width="128" height="10" rx="5" fill="${P.brownLight}" stroke="none"/>
      </g>
      <!-- grass tufts -->
      ${[80, 240, 480, 620].map((x, i) => `<path class="world-grass" style="animation-delay:${i * 0.4}s" transform="translate(${x}, 392)" d="M0 0 Q-4 -14 -8 -18 M0 0 Q0 -16 2 -22 M0 0 Q6 -12 10 -16"/>`).join('')}
      <!-- big counting number -->
      <text id="sheep-number" x="360" y="120" text-anchor="middle" font-size="84" font-family="'Baloo 2',sans-serif" font-weight="800" fill="${P.coral}" opacity="0"></text>
      ${sheepMarkup}
      <g transform="translate(608, 292)"><g class="pip-inner">${artFor('pip', '', 96)}</g></g>
    `);

    sendState('scene-sheep', [{ id: 'replay-voice', label: 'Hear Pip Again', emoji: '🔊' }]);
    window.__wwHandleButton = null;

    let finished = false;
    const timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, safeMode ? 0 : ms)); }

    // Numbers pop (with a baa) as each sheep lands.
    for (let i = 0; i < total; i++) {
      later(() => {
        const n = document.getElementById('sheep-number');
        if (!n) return;
        n.textContent = String(i + 1);
        n.setAttribute('opacity', '1');
        n.classList.remove('art-pop'); void n.getBoundingClientRect(); n.classList.add('art-pop');
        WW_AUDIO.sfx('sheep-baa');
      }, i * 2100 + 1500);
    }

    // Then Pip asks, and the phone offers three numbers.
    later(() => {
      if (finished) return;
      sayLine('sheep-count-ask');
      const options = shuffle([total, total - 1, total + 1]);
      sendState('scene-sheep', options.map(o => ({ id: 'count-' + o, label: String(o), emoji: '🔢' }))
        .concat([{ id: 'replay-voice', label: 'Hear Pip Again', emoji: '🔊' }]));
      window.__wwHandleButton = (payload) => {
        const m = /^count-(\d+)$/.exec(payload.id);
        if (!m) return;
        if (parseInt(m[1], 10) === total) {
          finished = true;
          celebrate();
          document.querySelectorAll('.sheep-jumper').forEach((s, i) => {
            s.classList.add('sheep-dancing');
            s.style.animationDelay = (i * 0.15) + 's';
          });
          setTimeout(onDone, 2200);
        } else {
          sayLine('sheep-count-again');
          // replay the numbers quickly as a re-count
          for (let i = 0; i < total; i++) {
            setTimeout(() => {
              const n = document.getElementById('sheep-number');
              if (!n) return;
              n.textContent = String(i + 1);
              n.classList.remove('art-pop'); void n.getBoundingClientRect(); n.classList.add('art-pop');
            }, 1800 + i * 700);
          }
        }
      };
    }, total * 2100 + 2200);

    // Safety: never strand the scene.
    timers.push(setTimeout(() => { if (!finished) { finished = true; onDone(); } }, 120000));
  }

  // ==========================================================================
  // ShapeTrailScene
  // ==========================================================================
  function ShapeTrailScene(adv, onDone) {
    const set = (adv.challenge && adv.challenge.shapeSet) || [];
    const roundsWanted = (adv.challenge && adv.challenge.rounds) || 3;
    const spots = [[110, 306], [250, 216], [396, 322], [532, 226], [622, 330]];
    const placed = shuffle(set).slice(0, spots.length);
    const targets = shuffle(placed).slice(0, Math.min(roundsWanted, placed.length));
    const glyphs = { circle: '●', square: '■', triangle: '▲', star: '★', rectangle: '▬', heart: '♥' };

    function tree(x, y, s) {
      return `
        <g transform="translate(${x}, ${y}) scale(${s})">
          <rect x="-9" y="-6" width="18" height="52" rx="8" fill="${P.brown}"/>
          <circle cx="0" cy="-40" r="38" fill="${P.grassDeep}"/>
          <circle cx="-30" cy="-20" r="26" fill="${P.grass}"/>
          <circle cx="30" cy="-20" r="26" fill="${P.grass}"/>
        </g>`;
    }

    stage(adv, 'stage-woods', `
      <!-- deep woods -->
      ${tree(90, 200, 1.1)} ${tree(300, 168, 0.85)} ${tree(520, 190, 1.15)} ${tree(660, 170, 0.7)}
      <path d="M0 340 Q200 300 420 336 Q580 360 700 330 L700 420 L0 420 Z" fill="${P.grass}"/>
      <!-- bushes, rocks and flowers -->
      <g fill="${P.grassDeep}"><ellipse cx="180" cy="330" rx="52" ry="26"/><ellipse cx="470" cy="342" rx="60" ry="28"/></g>
      <g fill="${P.plumSoft}" opacity="0.5"><ellipse cx="330" cy="352" rx="26" ry="14"/><ellipse cx="600" cy="356" rx="20" ry="11"/></g>
      ${[150, 420, 560].map((x, i) => `
        <g transform="translate(${x}, ${368 + (i % 2) * 8})">
          <rect x="-2" y="-14" width="4" height="16" rx="2" fill="${P.grassDeep}"/>
          <circle cx="0" cy="-18" r="6" fill="${i % 2 ? P.coral : P.pink}"/>
          <circle cx="0" cy="-18" r="2.4" fill="${P.sunshine}"/>
        </g>`).join('')}
      <!-- the hidden shapes (outer g = position, inner g = animation so
           the wobble never overrides the placement transform) -->
      ${placed.map((s, i) => `
        <g class="trail-shape" id="trail-shape-${s.shape}" transform="translate(${spots[i][0] - 33}, ${spots[i][1] - 66})">
          <g class="shape-wobble" style="animation-delay:${i * 0.3}s">
            ${window.WW_ART ? WW_ART.shape(s.shape, s.color, 66) : ''}
          </g>
        </g>`).join('')}
      <!-- shape basket -->
      <g transform="translate(52, 344)">
        <path d="M-34 0 L34 0 L26 34 Q0 40 -26 34 Z" fill="${P.brownLight}"/>
        <path d="M-30 8 L30 8 M-28 18 L28 18" stroke="${P.brown}" stroke-width="4" stroke-linecap="round"/>
        <path d="M-20 0 Q0 -22 20 0" stroke="${P.brown}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <text id="basket-count" x="0" y="60" text-anchor="middle" font-size="22" font-family="'Baloo 2',sans-serif" font-weight="800" fill="${P.plum}">0</text>
      </g>
      <g transform="translate(626, 300)"><g class="pip-inner">${artFor('pip', '', 88)}</g></g>
    `);

    let round = 0;
    let found = 0;
    let busyFly = false;

    function ask() {
      if (round >= targets.length) { setTimeout(onDone, 600); return; }
      const target = targets[round];
      sayLine(target.voice);
      sendState('scene-shapes', placed.map(s => ({
        id: 'find-' + s.shape, label: s.label, emoji: glyphs[s.shape] || '◆'
      })).concat([{ id: 'replay-voice', label: 'Hear Pip Again', emoji: '🔊' }]));

      window.__wwHandleButton = (payload) => {
        const m = /^find-(\w+)$/.exec(payload.id);
        if (!m || busyFly) return;
        const el = document.getElementById('trail-shape-' + m[1]);
        if (m[1] === target.shape) {
          busyFly = true;
          WW_AUDIO.sfx('sparkle');
          celebrate();
          if (el) {
            // bounce (inner), then fly into the basket (outer position)
            const inner = el.firstElementChild;
            if (inner) {
              inner.classList.remove('shape-wobble');
              inner.classList.add('shape-found-bounce');
            }
            setTimeout(() => {
              el.style.transition = 'transform 0.9s ease-in, opacity 0.9s';
              el.style.transform = 'translate(30px, 330px) scale(0.3)';
              el.style.opacity = '0';
            }, 500);
          }
          sayLine('shape-found');
          found += 1;
          setTimeout(() => {
            const bc = document.getElementById('basket-count');
            if (bc) bc.textContent = String(found);
            round += 1;
            busyFly = false;
            ask();
          }, 1700);
        } else {
          sayLine('try-again');
          if (el) { el.classList.add('pip-shaking'); setTimeout(() => el.classList.remove('pip-shaking'), 600); }
        }
      };
    }

    ask();
  }

  return {
    toothbrushing: ToothbrushingScene,
    sheep: SheepMuddleScene,
    shapes: ShapeTrailScene
  };
})();

window.WW_SCENES = WW_SCENES;
