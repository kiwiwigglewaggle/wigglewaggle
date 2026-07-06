// ============================================================================
// WiggleWaggle illustration library
// ----------------------------------------------------------------------------
// Hand-built SVG illustrations in the WiggleWaggle house style: flat, warm,
// rounded shapes from the design-token palette (see style.css), soft plum
// details, friendly dot-eyes-and-smile faces. These replace the raw emoji
// characters the TV screen used to show.
//
// play.js asks for art with WW_ART.get('sheep', 96) and falls back to the
// emoji from content.js if an id has no drawing yet - so adding new content
// never breaks, it just shows an emoji until someone draws it.
//
// All drawings share a 100x100 viewBox so they scale cleanly to any size.
// ============================================================================

const WW_ART = (() => {

  // Palette. These hex values mirror the CSS custom properties in style.css
  // (SVG presentation attributes can't read var(--coral), so we repeat them
  // here) plus a few supporting tones for pigs, ponies, carrots, etc.
  const C = {
    cream:    '#FFF8EC',
    sunshine: '#FFC93C',
    sky:      '#6EC3F4',
    grass:    '#7ED957',
    coral:    '#FF6F59',
    plum:     '#4A3F6B',
    line:     '#EADFC8',
    white:    '#FFFFFF',
    pink:     '#F7A8C4',
    pinkDeep: '#EF8DB4',
    orange:   '#FF9F45',
    orangeDeep: '#E8862F',
    brown:    '#A9744F',
    brownLight: '#C68B59',
    grassDeep: '#5CB85C',
    skyPale:  '#DFF1FD',
    plumSoft: '#8A7FAE',
    // Character tones (Wiggle, Waggle & Pip - see ADVENTURE-CONCEPT.md)
    skin:     '#FFDFC4',
    blonde:   '#F6C556',
    blondeHi: '#FFD98A',
    navy:     '#3B4A6B',
    beige:    '#E8D5B5',
    beigeDeep:'#D6BE95',
    olive:    '#8FA653',
    oliveDeep:'#7C9147',
    hair:     '#8A5A3B',
    soot:     '#3A3A3A',
    bootRed:  '#E05252',
    eyeBlue:  '#4D9DE0',
    cheek:    '#FFB3A0'
  };

  // A friendly little face: two dot eyes and a smile.
  function face(cx, cy, spread, scale) {
    const s = scale || 1;
    return `
      <circle cx="${cx - spread}" cy="${cy}" r="${3 * s}" fill="${C.plum}"/>
      <circle cx="${cx + spread}" cy="${cy}" r="${3 * s}" fill="${C.plum}"/>
      <path d="M ${cx - 5 * s} ${cy + 7 * s} Q ${cx} ${cy + 12 * s} ${cx + 5 * s} ${cy + 7 * s}"
        stroke="${C.plum}" stroke-width="${2.5 * s}" fill="none" stroke-linecap="round"/>`;
  }

  // The soft ground shadow most critters/vehicles stand on.
  function shadow(cx, cy, rx) {
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="5" fill="${C.line}"/>`;
  }

  // ----------------------------------------------------------------------
  // Farm critters + countable things
  // ----------------------------------------------------------------------
  const lib = {

    sheep: `
      ${shadow(50, 84, 26)}
      <rect x="36" y="64" width="7" height="18" rx="3.5" fill="${C.plum}"/>
      <rect x="56" y="64" width="7" height="18" rx="3.5" fill="${C.plum}"/>
      <g fill="${C.white}" stroke="${C.line}" stroke-width="2">
        <circle cx="33" cy="54" r="13"/>
        <circle cx="48" cy="46" r="15"/>
        <circle cx="62" cy="54" r="13"/>
        <circle cx="48" cy="59" r="15"/>
      </g>
      <ellipse cx="61" cy="38" rx="6" ry="4" fill="${C.plum}" transform="rotate(-30 61 38)"/>
      <circle cx="71" cy="41" r="11" fill="${C.plum}"/>
      <circle cx="71" cy="30" r="6" fill="${C.white}"/>
      <circle cx="68" cy="40" r="2" fill="${C.white}"/>
      <circle cx="75" cy="40" r="2" fill="${C.white}"/>
      <path d="M68 46 Q71.5 49 75 46" stroke="${C.white}" stroke-width="2" fill="none" stroke-linecap="round"/>`,

    duck: `
      ${shadow(50, 82, 24)}
      <ellipse cx="45" cy="62" rx="23" ry="17" fill="${C.sunshine}"/>
      <ellipse cx="40" cy="63" rx="11" ry="8" fill="${C.orange}" opacity="0.55"/>
      <circle cx="66" cy="41" r="13" fill="${C.sunshine}"/>
      <ellipse cx="79" cy="44" rx="8" ry="4.5" fill="${C.orange}"/>
      <circle cx="64" cy="38" r="2.6" fill="${C.plum}"/>
      <path d="M22 62 Q26 56 30 62" stroke="${C.orange}" stroke-width="3" fill="none" stroke-linecap="round"/>`,

    egg: `
      ${shadow(50, 86, 20)}
      <path d="M50 18 Q70 34 70 58 Q70 80 50 80 Q30 80 30 58 Q30 34 50 18 Z"
        fill="${C.white}" stroke="${C.line}" stroke-width="3"/>
      <circle cx="43" cy="44" r="2.5" fill="${C.line}"/>
      <circle cx="56" cy="56" r="2.5" fill="${C.line}"/>
      <circle cx="47" cy="66" r="2.5" fill="${C.line}"/>`,

    wheel: `
      ${shadow(50, 86, 24)}
      <circle cx="50" cy="52" r="30" fill="${C.plum}"/>
      <circle cx="50" cy="52" r="19" fill="${C.plumSoft}"/>
      <circle cx="50" cy="52" r="9" fill="${C.cream}"/>
      <g fill="${C.cream}">
        <circle cx="50" cy="29" r="3"/><circle cx="50" cy="75" r="3"/>
        <circle cx="27" cy="52" r="3"/><circle cx="73" cy="52" r="3"/>
      </g>`,

    cow: `
      ${shadow(50, 86, 28)}
      <rect x="34" y="66" width="7" height="16" rx="3.5" fill="${C.plum}"/>
      <rect x="54" y="66" width="7" height="16" rx="3.5" fill="${C.plum}"/>
      <rect x="20" y="38" width="52" height="34" rx="15" fill="${C.white}" stroke="${C.line}" stroke-width="2"/>
      <circle cx="34" cy="50" r="8" fill="${C.plum}" opacity="0.85"/>
      <circle cx="52" cy="62" r="6" fill="${C.plum}" opacity="0.85"/>
      <ellipse cx="62" cy="30" rx="5" ry="3.5" fill="${C.pink}" transform="rotate(-25 62 30)"/>
      <ellipse cx="86" cy="30" rx="5" ry="3.5" fill="${C.pink}" transform="rotate(25 86 30)"/>
      <circle cx="74" cy="38" r="13" fill="${C.white}" stroke="${C.line}" stroke-width="2"/>
      <ellipse cx="74" cy="46" rx="9" ry="6" fill="${C.pink}"/>
      <circle cx="71" cy="46" r="1.6" fill="${C.plum}"/>
      <circle cx="77" cy="46" r="1.6" fill="${C.plum}"/>
      <circle cx="70" cy="36" r="2.4" fill="${C.plum}"/>
      <circle cx="78" cy="36" r="2.4" fill="${C.plum}"/>`,

    pig: `
      ${shadow(50, 86, 26)}
      <path d="M30 34 L38 42 L28 46 Z" fill="${C.pinkDeep}"/>
      <path d="M70 34 L62 42 L72 46 Z" fill="${C.pinkDeep}"/>
      <circle cx="50" cy="56" r="26" fill="${C.pink}"/>
      <circle cx="41" cy="48" r="3" fill="${C.plum}"/>
      <circle cx="59" cy="48" r="3" fill="${C.plum}"/>
      <ellipse cx="50" cy="60" rx="10" ry="7" fill="${C.pinkDeep}"/>
      <circle cx="46.5" cy="60" r="1.8" fill="${C.plum}"/>
      <circle cx="53.5" cy="60" r="1.8" fill="${C.plum}"/>
      <path d="M76 60 q6 -2 4 4 q-2 5 -7 2" stroke="${C.pinkDeep}" stroke-width="3" fill="none" stroke-linecap="round"/>`,

    chicken: `
      ${shadow(50, 86, 22)}
      <circle cx="42" cy="27" r="5" fill="${C.coral}"/>
      <circle cx="50" cy="24" r="5" fill="${C.coral}"/>
      <circle cx="58" cy="27" r="5" fill="${C.coral}"/>
      <ellipse cx="50" cy="56" rx="22" ry="24" fill="${C.white}" stroke="${C.line}" stroke-width="2"/>
      <ellipse cx="38" cy="60" rx="9" ry="12" fill="${C.line}" opacity="0.6"/>
      <path d="M66 44 L78 48 L66 52 Z" fill="${C.orange}"/>
      <ellipse cx="66" cy="56" rx="3.5" ry="5" fill="${C.coral}"/>
      <circle cx="58" cy="42" r="2.8" fill="${C.plum}"/>
      <path d="M44 80 L44 87 M40 87 L48 87" stroke="${C.orange}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M58 80 L58 87 M54 87 L62 87" stroke="${C.orange}" stroke-width="2.5" stroke-linecap="round"/>`,

    apple: `
      ${shadow(50, 88, 22)}
      <circle cx="50" cy="58" r="26" fill="${C.coral}"/>
      <ellipse cx="41" cy="49" rx="7" ry="10" fill="${C.white}" opacity="0.3" transform="rotate(-20 41 49)"/>
      <rect x="47.5" y="24" width="5" height="12" rx="2.5" fill="${C.brown}"/>
      <ellipse cx="61" cy="28" rx="9" ry="5" fill="${C.grass}" transform="rotate(-25 61 28)"/>`,

    carrot: `
      ${shadow(50, 90, 18)}
      <ellipse cx="38" cy="22" rx="11" ry="5" fill="${C.grass}" transform="rotate(-35 38 22)"/>
      <ellipse cx="50" cy="18" rx="11" ry="5" fill="${C.grassDeep}" transform="rotate(-90 50 18)"/>
      <ellipse cx="62" cy="22" rx="11" ry="5" fill="${C.grass}" transform="rotate(35 62 22)"/>
      <path d="M38 30 Q50 24 62 30 L54 82 Q50 88 46 82 Z" fill="${C.orange}"/>
      <path d="M42 44 L57 42 M44 56 L55 54 M46 68 L53 67"
        stroke="${C.orangeDeep}" stroke-width="2.5" stroke-linecap="round"/>`,

    flower: `
      <rect x="47.5" y="58" width="5" height="30" rx="2.5" fill="${C.grassDeep}"/>
      <ellipse cx="60" cy="78" rx="9" ry="4.5" fill="${C.grass}" transform="rotate(-25 60 78)"/>
      <g fill="${C.pink}">
        <ellipse cx="50" cy="24" rx="8" ry="12"/>
        <ellipse cx="70" cy="38" rx="8" ry="12" transform="rotate(72 70 38)"/>
        <ellipse cx="63" cy="60" rx="8" ry="12" transform="rotate(144 63 60)"/>
        <ellipse cx="37" cy="60" rx="8" ry="12" transform="rotate(-144 37 60)"/>
        <ellipse cx="30" cy="38" rx="8" ry="12" transform="rotate(-72 30 38)"/>
      </g>
      <circle cx="50" cy="42" r="11" fill="${C.sunshine}"/>
      ${face(50, 40, 4, 0.7)}`,

    butterfly: `
      <ellipse cx="34" cy="42" rx="16" ry="14" fill="${C.sky}"/>
      <ellipse cx="66" cy="42" rx="16" ry="14" fill="${C.sky}"/>
      <ellipse cx="38" cy="64" rx="12" ry="10" fill="${C.sunshine}"/>
      <ellipse cx="62" cy="64" rx="12" ry="10" fill="${C.sunshine}"/>
      <circle cx="34" cy="42" r="5" fill="${C.white}" opacity="0.6"/>
      <circle cx="66" cy="42" r="5" fill="${C.white}" opacity="0.6"/>
      <ellipse cx="50" cy="54" rx="5" ry="18" fill="${C.plum}"/>
      <path d="M46 34 Q42 24 36 22 M54 34 Q58 24 64 22"
        stroke="${C.plum}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,

    puppy: `
      ${shadow(50, 86, 24)}
      <ellipse cx="28" cy="44" rx="9" ry="15" fill="${C.brown}" transform="rotate(15 28 44)"/>
      <ellipse cx="72" cy="44" rx="9" ry="15" fill="${C.brown}" transform="rotate(-15 72 44)"/>
      <circle cx="50" cy="50" r="24" fill="${C.brownLight}"/>
      <circle cx="42" cy="44" r="3.2" fill="${C.plum}"/>
      <circle cx="58" cy="44" r="3.2" fill="${C.plum}"/>
      <ellipse cx="50" cy="58" rx="13" ry="10" fill="${C.white}"/>
      <ellipse cx="50" cy="54" rx="5" ry="4" fill="${C.plum}"/>
      <path d="M50 58 Q50 64 45 65 M50 58 Q50 64 55 65"
        stroke="${C.plum}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M47 66 Q50 72 53 66 Z" fill="${C.coral}"/>`,

    // --------------------------------------------------------------------
    // Vehicles (WiggleWaggle Ride)
    // --------------------------------------------------------------------
    train: `
      ${shadow(50, 88, 34)}
      <rect x="14" y="44" width="42" height="26" rx="6" fill="${C.coral}"/>
      <rect x="56" y="28" width="28" height="42" rx="6" fill="${C.sky}"/>
      <rect x="62" y="34" width="16" height="14" rx="4" fill="${C.white}"/>
      <rect x="20" y="30" width="9" height="16" rx="3" fill="${C.plum}"/>
      <circle cx="30" cy="20" r="6" fill="${C.line}"/>
      <circle cx="41" cy="14" r="4.5" fill="${C.line}" opacity="0.7"/>
      <rect x="12" y="66" width="76" height="5" rx="2.5" fill="${C.sunshine}"/>
      <circle cx="28" cy="78" r="8" fill="${C.plum}"/><circle cx="28" cy="78" r="3.5" fill="${C.cream}"/>
      <circle cx="50" cy="78" r="8" fill="${C.plum}"/><circle cx="50" cy="78" r="3.5" fill="${C.cream}"/>
      <circle cx="70" cy="78" r="8" fill="${C.plum}"/><circle cx="70" cy="78" r="3.5" fill="${C.cream}"/>`,

    'monster-truck': `
      ${shadow(50, 92, 36)}
      <rect x="24" y="26" width="40" height="20" rx="7" fill="${C.coral}"/>
      <rect x="32" y="30" width="18" height="12" rx="4" fill="${C.skyPale}"/>
      <rect x="14" y="42" width="72" height="22" rx="9" fill="${C.grass}"/>
      <circle cx="30" cy="72" r="17" fill="${C.plum}"/>
      <circle cx="30" cy="72" r="8" fill="${C.plumSoft}"/>
      <circle cx="30" cy="72" r="3.5" fill="${C.cream}"/>
      <circle cx="70" cy="72" r="17" fill="${C.plum}"/>
      <circle cx="70" cy="72" r="8" fill="${C.plumSoft}"/>
      <circle cx="70" cy="72" r="3.5" fill="${C.cream}"/>`,

    tractor: `
      ${shadow(50, 92, 34)}
      <rect x="60" y="24" width="7" height="18" rx="3.5" fill="${C.plum}"/>
      <rect x="22" y="40" width="48" height="24" rx="8" fill="${C.grass}"/>
      <rect x="46" y="26" width="22" height="24" rx="6" fill="${C.grassDeep}"/>
      <rect x="51" y="31" width="12" height="12" rx="3" fill="${C.skyPale}"/>
      <circle cx="32" cy="70" r="18" fill="${C.plum}"/>
      <circle cx="32" cy="70" r="9" fill="${C.plumSoft}"/>
      <circle cx="32" cy="70" r="4" fill="${C.cream}"/>
      <circle cx="72" cy="76" r="11" fill="${C.plum}"/>
      <circle cx="72" cy="76" r="4.5" fill="${C.cream}"/>`,

    pony: `
      ${shadow(50, 88, 28)}
      <rect x="34" y="62" width="7" height="22" rx="3.5" fill="${C.brown}"/>
      <rect x="56" y="62" width="7" height="22" rx="3.5" fill="${C.brown}"/>
      <ellipse cx="48" cy="56" rx="25" ry="16" fill="${C.brownLight}"/>
      <rect x="60" y="30" width="12" height="26" rx="6" fill="${C.brownLight}"/>
      <circle cx="70" cy="30" r="11" fill="${C.brownLight}"/>
      <ellipse cx="79" cy="34" rx="6" ry="4.5" fill="${C.pink}"/>
      <path d="M62 20 L65 28 M69 17 L70 26" stroke="${C.brownLight}" stroke-width="5" stroke-linecap="round"/>
      <path d="M58 30 Q52 34 54 48" stroke="${C.plum}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="70" cy="27" r="2.6" fill="${C.plum}"/>
      <path d="M24 52 Q14 56 18 66" stroke="${C.plum}" stroke-width="5" fill="none" stroke-linecap="round"/>`,

    rocket: `
      <path d="M50 8 Q68 30 68 56 Q68 72 50 72 Q32 72 32 56 Q32 30 50 8 Z" fill="${C.coral}"/>
      <circle cx="50" cy="40" r="10" fill="${C.skyPale}" stroke="${C.white}" stroke-width="3"/>
      <path d="M32 50 L18 70 L34 66 Z" fill="${C.sunshine}"/>
      <path d="M68 50 L82 70 L66 66 Z" fill="${C.sunshine}"/>
      <path d="M50 74 Q58 82 50 94 Q42 82 50 74 Z" fill="${C.orange}"/>
      <path d="M50 76 Q54 82 50 89 Q46 82 50 76 Z" fill="${C.sunshine}"/>`,

    turtle: `
      ${shadow(50, 84, 30)}
      <ellipse cx="24" cy="72" rx="6" ry="5" fill="${C.grass}"/>
      <ellipse cx="66" cy="74" rx="6" ry="5" fill="${C.grass}"/>
      <circle cx="80" cy="58" r="9" fill="${C.grass}"/>
      <circle cx="83" cy="56" r="2.4" fill="${C.plum}"/>
      <path d="M78 62 Q81 64 84 62" stroke="${C.plum}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M20 66 Q20 34 47 34 Q74 34 74 66 Z" fill="${C.grassDeep}"/>
      <circle cx="35" cy="52" r="6" fill="${C.grass}"/>
      <circle cx="52" cy="46" r="6" fill="${C.grass}"/>
      <circle cx="60" cy="58" r="6" fill="${C.grass}"/>
      <rect x="16" y="64" width="62" height="9" rx="4.5" fill="${C.sunshine}"/>`,

    // --------------------------------------------------------------------
    // Ride challenge items
    // --------------------------------------------------------------------
    ticket: `
      <rect x="16" y="34" width="68" height="34" rx="8" fill="${C.sunshine}" transform="rotate(-6 50 50)"/>
      <circle cx="18" cy="49" r="6" fill="${C.cream}" transform="rotate(-6 50 50)"/>
      <circle cx="82" cy="49" r="6" fill="${C.cream}" transform="rotate(-6 50 50)"/>
      <path d="M50 38 L53 45 L61 46 L55 51 L57 59 L50 55 L43 59 L45 51 L39 46 L47 45 Z"
        fill="${C.white}" transform="rotate(-6 50 50)"/>`,

    log: `
      ${shadow(50, 78, 28)}
      <rect x="18" y="44" width="58" height="22" rx="11" fill="${C.brown}"/>
      <path d="M30 50 L44 50 M36 58 L52 58" stroke="${C.brownLight}" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="76" cy="55" rx="8" ry="11" fill="${C.brownLight}"/>
      <ellipse cx="76" cy="55" rx="3.5" ry="5" fill="${C.brown}"/>`,

    'star-item': `
      <path d="M50 14 L60 37 L84 40 L66 57 L71 82 L50 69 L29 82 L34 57 L16 40 L40 37 Z"
        fill="${C.sunshine}" stroke="${C.sunshine}" stroke-width="8" stroke-linejoin="round"/>
      <circle cx="44" cy="46" r="2.6" fill="${C.plum}"/>
      <circle cx="56" cy="46" r="2.6" fill="${C.plum}"/>
      <path d="M45 54 Q50 59 55 54" stroke="${C.plum}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,

    bird: `
      ${shadow(50, 80, 18)}
      <ellipse cx="48" cy="54" rx="19" ry="16" fill="${C.sky}"/>
      <circle cx="62" cy="42" r="10" fill="${C.sky}"/>
      <path d="M70 40 L79 43 L70 46 Z" fill="${C.orange}"/>
      <circle cx="61" cy="40" r="2.4" fill="${C.plum}"/>
      <ellipse cx="42" cy="54" rx="9" ry="6" fill="${C.skyPale}" transform="rotate(-20 42 54)"/>
      <path d="M30 50 L20 44 L24 54 Z" fill="${C.sky}"/>
      <path d="M44 70 L44 76 M52 70 L52 76" stroke="${C.orange}" stroke-width="2.5" stroke-linecap="round"/>`,

    // --------------------------------------------------------------------
    // Wake Up routine icons
    // --------------------------------------------------------------------
    toothbrush: `
      <rect x="43" y="34" width="14" height="52" rx="7" fill="${C.coral}"/>
      <rect x="38" y="12" width="24" height="24" rx="6" fill="${C.white}" stroke="${C.line}" stroke-width="2.5"/>
      <path d="M43 18 L43 30 M50 18 L50 30 M57 18 L57 30" stroke="${C.skyPale}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M72 22 L76 26 M76 22 L72 26" stroke="${C.sunshine}" stroke-width="3" stroke-linecap="round"/>
      <path d="M26 34 L30 38 M30 34 L26 38" stroke="${C.sunshine}" stroke-width="3" stroke-linecap="round"/>`,

    hairbrush: `
      <rect x="36" y="14" width="28" height="40" rx="14" fill="${C.sky}"/>
      <g fill="${C.white}">
        <circle cx="44" cy="24" r="2.5"/><circle cx="52" cy="22" r="2.5"/><circle cx="58" cy="26" r="2.5"/>
        <circle cx="44" cy="34" r="2.5"/><circle cx="52" cy="32" r="2.5"/><circle cx="58" cy="36" r="2.5"/>
        <circle cx="45" cy="44" r="2.5"/><circle cx="53" cy="42" r="2.5"/>
      </g>
      <rect x="43" y="52" width="14" height="34" rx="7" fill="${C.plum}"/>`,

    tshirt: `
      <path d="M32 22 L44 14 Q50 22 56 14 L68 22 L80 36 L68 44 L68 80 Q50 86 32 80 L32 44 L20 36 Z"
        fill="${C.sky}"/>
      <path d="M50 48 C44 42 36 46 40 54 C43 59 50 63 50 63 C50 63 57 59 60 54 C64 46 56 42 50 48 Z"
        fill="${C.coral}"/>`,

    bowl: `
      ${shadow(50, 86, 28)}
      <path d="M32 18 Q30 26 34 30 Q38 34 36 40 M48 14 Q46 22 50 26 Q54 30 52 36"
        stroke="${C.line}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M74 30 L88 18 M74 30 Q80 26 84 30" stroke="${C.plumSoft}" stroke-width="4" stroke-linecap="round" fill="none"/>
      <ellipse cx="88" cy="16" rx="6" ry="4" fill="${C.plumSoft}" transform="rotate(40 88 16)"/>
      <path d="M22 48 Q22 80 50 80 Q78 80 78 48 Z" fill="${C.coral}"/>
      <ellipse cx="50" cy="48" rx="28" ry="7" fill="${C.sunshine}"/>
      <circle cx="40" cy="46" r="3" fill="${C.white}"/>
      <circle cx="52" cy="49" r="3" fill="${C.white}"/>
      <circle cx="62" cy="46" r="3" fill="${C.white}"/>`,

    backpack: `
      ${shadow(50, 84, 24)}
      <path d="M38 30 Q38 20 50 20 Q62 20 62 30" stroke="${C.plum}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="28" y="28" width="44" height="50" rx="15" fill="${C.grass}"/>
      <rect x="36" y="50" width="28" height="24" rx="9" fill="${C.grassDeep}"/>
      <rect x="44" y="46" width="12" height="8" rx="4" fill="${C.sunshine}"/>
      <path d="M34 34 Q30 50 34 66 M66 34 Q70 50 66 66" stroke="${C.grassDeep}" stroke-width="4" fill="none" stroke-linecap="round"/>`,

    shoe: `
      ${shadow(50, 84, 30)}
      <path d="M24 70 Q24 40 42 40 L50 40 Q74 44 78 70 Z" fill="${C.coral}"/>
      <path d="M40 46 L52 52 M40 54 L52 60 M40 62 L52 68" stroke="${C.white}" stroke-width="3" stroke-linecap="round"/>
      <path d="M62 54 Q72 58 76 68 L62 68 Z" fill="${C.white}"/>
      <rect x="20" y="68" width="62" height="11" rx="5.5" fill="${C.white}" stroke="${C.line}" stroke-width="2.5"/>`,

    soap: `
      <circle cx="34" cy="26" r="7" fill="${C.sky}" opacity="0.45"/>
      <circle cx="52" cy="16" r="5" fill="${C.sky}" opacity="0.45"/>
      <circle cx="66" cy="28" r="8" fill="${C.sky}" opacity="0.45"/>
      <circle cx="48" cy="34" r="4" fill="${C.sky}" opacity="0.45"/>
      <rect x="26" y="46" width="48" height="26" rx="13" fill="${C.pink}"/>
      <ellipse cx="50" cy="59" rx="14" ry="7" fill="${C.pinkDeep}" opacity="0.5"/>
      ${shadow(50, 80, 26)}`,

    bed: `
      <rect x="16" y="26" width="13" height="46" rx="6" fill="${C.brown}"/>
      <rect x="76" y="42" width="10" height="30" rx="5" fill="${C.brown}"/>
      <rect x="22" y="50" width="60" height="16" rx="7" fill="${C.white}" stroke="${C.line}" stroke-width="2.5"/>
      <rect x="27" y="42" width="20" height="11" rx="5.5" fill="${C.white}" stroke="${C.line}" stroke-width="2.5"/>
      <path d="M46 52 L82 52 L82 66 L46 66 Q42 59 46 52 Z" fill="${C.sky}"/>
      <path d="M52 58 L76 58" stroke="${C.skyPale}" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 24 L68 24 L60 32 L68 32" stroke="${C.plumSoft}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,

    water: `
      <path d="M32 24 L68 24 L63 82 L37 82 Z" fill="${C.skyPale}" stroke="${C.sky}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M35 46 L65 46 L63 82 L37 82 Z" fill="${C.sky}" opacity="0.75"/>
      <rect x="52" y="6" width="6" height="34" rx="3" fill="${C.coral}" transform="rotate(14 55 23)"/>
      <path d="M22 36 Q18 42 22 45 Q26 42 22 36 Z" fill="${C.sky}"/>`,

    // --------------------------------------------------------------------
    // The WiggleWaggle explorers. Toddler proportions: big head, small
    // round body, stubby limbs. Wiggle waves; Waggle holds his explorer
    // stick up; Pip is mid-wag. Flat-rounded storybook style.
    // --------------------------------------------------------------------
    wiggle: `
      ${shadow(50, 95, 20)}
      <circle cx="26" cy="30" r="9" fill="${C.blonde}"/>
      <circle cx="74" cy="30" r="9" fill="${C.blonde}"/>
      <circle cx="25" cy="23" r="5.5" fill="${C.blondeHi}"/>
      <circle cx="75" cy="23" r="5.5" fill="${C.blondeHi}"/>
      <path d="M62 60 Q72 56 74 46" stroke="${C.beige}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="74" cy="44" r="4.5" fill="${C.skin}"/>
      <path d="M38 60 Q31 65 30 71" stroke="${C.beige}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="30" cy="72" r="4" fill="${C.skin}"/>
      <rect x="41" y="74" width="8" height="14" rx="4" fill="${C.navy}"/>
      <rect x="51" y="74" width="8" height="14" rx="4" fill="${C.navy}"/>
      <ellipse cx="45" cy="91" rx="6" ry="3.5" fill="${C.hair}"/>
      <ellipse cx="55" cy="91" rx="6" ry="3.5" fill="${C.hair}"/>
      <rect x="36" y="52" width="28" height="26" rx="11" fill="${C.beige}"/>
      <path d="M44 53 L50 60 L56 53" stroke="${C.beigeDeep}" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="50" cy="65" r="1.6" fill="${C.beigeDeep}"/>
      <circle cx="50" cy="71" r="1.6" fill="${C.beigeDeep}"/>
      <circle cx="50" cy="33" r="19" fill="${C.skin}"/>
      <path d="M31 33 Q29 13 50 13 Q71 13 69 33 Q66 23 57 23 Q50 20 43 23 Q34 23 31 33 Z" fill="${C.blonde}"/>
      <circle cx="33" cy="28" r="3" fill="${C.sunshine}"/>
      <circle cx="67" cy="28" r="3" fill="${C.sunshine}"/>
      <ellipse cx="43" cy="34" rx="3.8" ry="4.6" fill="${C.white}"/>
      <ellipse cx="57" cy="34" rx="3.8" ry="4.6" fill="${C.white}"/>
      <circle cx="43.5" cy="34.5" r="2.7" fill="${C.eyeBlue}"/>
      <circle cx="57.5" cy="34.5" r="2.7" fill="${C.eyeBlue}"/>
      <circle cx="44.5" cy="33.3" r="1" fill="${C.white}"/>
      <circle cx="58.5" cy="33.3" r="1" fill="${C.white}"/>
      <circle cx="37" cy="41" r="3.4" fill="${C.cheek}" opacity="0.6"/>
      <circle cx="63" cy="41" r="3.4" fill="${C.cheek}" opacity="0.6"/>
      <path d="M45 44 Q50 49 55 44" stroke="${C.plum}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,

    waggle: `
      ${shadow(50, 95, 20)}
      <path d="M64 52 L84 28" stroke="${C.hair}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M76 37 L82 40" stroke="${C.hair}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M62 60 Q70 55 73 46" stroke="${C.olive}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="73" cy="44" r="4.5" fill="${C.skin}"/>
      <path d="M38 60 Q31 65 30 71" stroke="${C.olive}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="30" cy="72" r="4" fill="${C.skin}"/>
      <rect x="41" y="72" width="8" height="11" rx="4" fill="${C.oliveDeep}"/>
      <rect x="51" y="72" width="8" height="11" rx="4" fill="${C.oliveDeep}"/>
      <path d="M39 82 L49.5 82 L49.5 91 Q49.5 93 47 93 L38 93 Q36 93 36.5 90 Z" fill="${C.soot}"/>
      <path d="M51 82 L61 82 L63.5 90 Q64 93 62 93 L53 93 Q51 93 51 91 Z" fill="${C.soot}"/>
      <rect x="38" y="81" width="12" height="3" rx="1.5" fill="${C.bootRed}"/>
      <rect x="50.5" y="81" width="12" height="3" rx="1.5" fill="${C.bootRed}"/>
      <rect x="36" y="52" width="28" height="24" rx="11" fill="${C.olive}"/>
      <path d="M42 54 Q50 60 58 54" stroke="${C.oliveDeep}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect x="44" y="64" width="12" height="8" rx="3" fill="${C.oliveDeep}"/>
      <circle cx="50" cy="33" r="19" fill="${C.skin}"/>
      <path d="M31 32 Q30 15 42 14 Q46 9 52 12 Q58 8 61 15 Q70 17 69 32 Q64 22 56 24 Q50 19 44 25 Q35 24 31 32 Z" fill="${C.hair}"/>
      <ellipse cx="43" cy="34" rx="3.6" ry="4.4" fill="${C.white}"/>
      <ellipse cx="57" cy="34" rx="3.6" ry="4.4" fill="${C.white}"/>
      <circle cx="43.5" cy="34.5" r="2.6" fill="${C.plum}"/>
      <circle cx="57.5" cy="34.5" r="2.6" fill="${C.plum}"/>
      <circle cx="44.5" cy="33.3" r="1" fill="${C.white}"/>
      <circle cx="58.5" cy="33.3" r="1" fill="${C.white}"/>
      <circle cx="37" cy="41" r="3.4" fill="${C.cheek}" opacity="0.6"/>
      <circle cx="63" cy="41" r="3.4" fill="${C.cheek}" opacity="0.6"/>
      <path d="M44 43 Q50 50 56 43 Q50 46.5 44 43 Z" fill="${C.plum}"/>
      <path d="M47 46.5 Q50 48.5 53 46.5 Q50 50 47 46.5 Z" fill="${C.coral}"/>`,

    pip: `
      ${shadow(50, 88, 22)}
      <path d="M32 62 Q22 55 26 45" stroke="${C.soot}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="46" cy="70" rx="18" ry="13" fill="${C.white}" stroke="${C.line}" stroke-width="2"/>
      <circle cx="42" cy="66" r="6" fill="${C.soot}"/>
      <rect x="36" y="76" width="6" height="9" rx="3" fill="${C.white}" stroke="${C.line}" stroke-width="1.5"/>
      <rect x="50" y="76" width="6" height="9" rx="3" fill="${C.white}" stroke="${C.line}" stroke-width="1.5"/>
      <circle cx="62" cy="48" r="14" fill="${C.white}" stroke="${C.line}" stroke-width="2"/>
      <ellipse cx="52" cy="38" rx="5" ry="8" fill="${C.soot}" transform="rotate(20 52 38)"/>
      <ellipse cx="72" cy="38" rx="5" ry="8" fill="${C.white}" stroke="${C.line}" stroke-width="2" transform="rotate(-20 72 38)"/>
      <circle cx="68" cy="46" r="6" fill="${C.soot}"/>
      <circle cx="68.5" cy="46" r="2" fill="${C.white}"/>
      <circle cx="57" cy="46" r="2.4" fill="${C.plum}"/>
      <ellipse cx="62" cy="55" rx="7" ry="5.5" fill="${C.white}"/>
      <ellipse cx="62" cy="52" rx="3" ry="2.4" fill="${C.soot}"/>
      <path d="M62 55 Q62 58 59 58.5" stroke="${C.plum}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M64 58 Q66 62 63 63 Q61 62 62 59 Z" fill="${C.coral}"/>`,

    // --------------------------------------------------------------------
    // Menu / misc
    // --------------------------------------------------------------------
    sun: `
      <g stroke="${C.sunshine}" stroke-width="7" stroke-linecap="round">
        <path d="M50 8 L50 18"/><path d="M50 82 L50 92"/>
        <path d="M8 50 L18 50"/><path d="M82 50 L92 50"/>
        <path d="M21 21 L28 28"/><path d="M72 72 L79 79"/>
        <path d="M79 21 L72 28"/><path d="M28 72 L21 79"/>
      </g>
      <circle cx="50" cy="50" r="24" fill="${C.sunshine}"/>
      ${face(50, 47, 8, 1)}`,

    tree: `
      ${shadow(50, 90, 26)}
      <rect x="44" y="58" width="12" height="30" rx="6" fill="${C.brown}"/>
      <circle cx="50" cy="36" r="22" fill="${C.grass}"/>
      <circle cx="30" cy="46" r="15" fill="${C.grass}"/>
      <circle cx="70" cy="46" r="15" fill="${C.grassDeep}"/>
      <circle cx="40" cy="34" r="4" fill="${C.coral}"/>
      <circle cx="60" cy="40" r="4" fill="${C.coral}"/>
      <circle cx="30" cy="48" r="4" fill="${C.coral}"/>`,

    letters: `
      <rect x="40" y="20" width="40" height="40" rx="9" fill="${C.sky}" transform="rotate(8 60 40)"/>
      <text x="60" y="48" text-anchor="middle" font-family="'Baloo 2', sans-serif" font-weight="800"
        font-size="26" fill="${C.white}" transform="rotate(8 60 40)">B</text>
      <rect x="16" y="40" width="44" height="44" rx="10" fill="${C.sunshine}"/>
      <text x="38" y="73" text-anchor="middle" font-family="'Baloo 2', sans-serif" font-weight="800"
        font-size="30" fill="${C.plum}">A</text>`,

    paw: `
      <ellipse cx="50" cy="62" rx="18" ry="15" fill="${C.plum}"/>
      <circle cx="30" cy="42" r="8" fill="${C.plum}"/>
      <circle cx="50" cy="34" r="8" fill="${C.plum}"/>
      <circle cx="70" cy="42" r="8" fill="${C.plum}"/>`,

    gate: `
      ${shadow(50, 92, 34)}
      <rect x="14" y="34" width="10" height="54" rx="5" fill="${C.brown}"/>
      <rect x="76" y="34" width="10" height="54" rx="5" fill="${C.brown}"/>
      <path d="M14 40 Q50 8 86 40" stroke="${C.brown}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <rect x="28" y="48" width="8" height="40" rx="4" fill="${C.brownLight}"/>
      <rect x="46" y="48" width="8" height="40" rx="4" fill="${C.brownLight}"/>
      <rect x="64" y="48" width="8" height="40" rx="4" fill="${C.brownLight}"/>
      <rect x="24" y="56" width="52" height="7" rx="3.5" fill="${C.brown}"/>
      <rect x="24" y="74" width="52" height="7" rx="3.5" fill="${C.brown}"/>
      <path d="M50 18 L52.5 24 L59 24.5 L54 29 L55.5 35 L50 32 L44.5 35 L46 29 L41 24.5 L47.5 24 Z" fill="${C.sunshine}"/>
      <circle cx="30" cy="30" r="3" fill="${C.sunshine}"/>
      <circle cx="70" cy="30" r="3" fill="${C.sunshine}"/>`
  };

  // ----------------------------------------------------------------------
  // Shapes with faces (Shape Hunt). Colour comes from the palette above.
  // ----------------------------------------------------------------------
  const shapePaths = {
    circle:   { body: (c) => `<circle cx="50" cy="50" r="30" fill="${c}"/>`, face: [50, 48] },
    square:   { body: (c) => `<rect x="22" y="22" width="56" height="56" rx="12" fill="${c}"/>`, face: [50, 48] },
    triangle: { body: (c) => `<path d="M50 22 L80 74 L20 74 Z" fill="${c}" stroke="${c}" stroke-width="12" stroke-linejoin="round"/>`, face: [50, 58] },
    star:     { body: (c) => `<path d="M50 16 L59 38 L82 41 L65 57 L70 80 L50 68 L30 80 L35 57 L18 41 L41 38 Z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`, face: [50, 50] },
    heart:    { body: (c) => `<path d="M50 82 C 18 60 20 32 38 30 C 47 29 50 39 50 39 C 50 39 53 29 62 30 C 80 32 82 60 50 82 Z" fill="${c}"/>`, face: [50, 46] },
    diamond:  { body: (c) => `<path d="M50 18 L82 50 L50 82 L18 50 Z" fill="${c}" stroke="${c}" stroke-width="10" stroke-linejoin="round"/>`, face: [50, 48] },
    rectangle:{ body: (c) => `<rect x="14" y="30" width="72" height="40" rx="10" fill="${c}"/>`, face: [50, 48] }
  };

  const shapeColorHex = {
    coral: C.coral, sky: C.sky, sunshine: C.sunshine,
    grass: C.grass, pink: C.pink, plum: C.plumSoft
  };

  function wrap(inner, size) {
    const s = size || 96;
    return `<svg class="ww-art" viewBox="0 0 100 100" width="${s}" height="${s}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  }

  return {
    // Does a drawing exist for this id?
    has(id) { return Object.prototype.hasOwnProperty.call(lib, id); },

    // Get a drawing by id at a given pixel size.
    get(id, size) { return this.has(id) ? wrap(lib[id], size) : ''; },

    // Get a drawing with its white body repainted (used for the painted
    // sheep in the Sheep Muddle's sort round). Only recolours the main
    // white body group, not eyes/smiles.
    tinted(id, hex, size) {
      if (!this.has(id)) return '';
      return wrap(lib[id].replace('<g fill="' + C.white + '"', '<g fill="' + hex + '"'), size);
    },

    // Get a shape ('circle'|'square'|'triangle'|'star'|'heart'|'diamond'|
    // 'rectangle') with a friendly face. `colorKey` is a palette name OR
    // a raw hex like '#E0533F' - so the Shape Trail's exact colours in
    // adventures.js are used as-is.
    shape(name, colorKey, size) {
      const def = shapePaths[name];
      if (!def) return '';
      const hex = (colorKey && colorKey[0] === '#') ? colorKey : (shapeColorHex[colorKey] || C.coral);
      return wrap(def.body(hex) + face(def.face[0], def.face[1], 8, 1), size);
    },

    shapeNames: Object.keys(shapePaths)
  };
})();

// `const` doesn't attach to window on its own, and play.js feature-detects
// the library via window.WW_ART - so attach it explicitly.
window.WW_ART = WW_ART;
