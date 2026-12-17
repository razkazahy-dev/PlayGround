// Procedural SVG illustration engine for LUMENFALL cards.
let artSeq = 0;

function stars(seed, count, color) {
  let s = 0;
  for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = 10 + rnd() * 220, y = 8 + rnd() * 104, r = 0.5 + rnd() * 1.2, o = 0.25 + rnd() * 0.6;
    if (rnd() > 0.82) out += `<path d="M${x.toFixed(1)} ${(y - 3).toFixed(1)}l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="${color}" opacity="${o.toFixed(2)}"/>`;
    else out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${color}" opacity="${o.toFixed(2)}"/>`;
  }
  return out;
}

function mirror(inner) {
  return `${inner}<g transform="translate(240 0) scale(-1 1)">${inner}</g>`;
}

const MOTIFS = {
  wisp: (p, u) => `
    <circle cx="120" cy="88" r="46" fill="url(#${u}g)" opacity=".75"/>
    <path d="M120 110 C110 122 100 130 108 138 C116 144 130 138 122 129" fill="none" stroke="${p.m}" stroke-width="5" stroke-linecap="round" opacity=".75"/>
    <circle cx="120" cy="84" r="25" fill="url(#${u}b)"/>
    <ellipse cx="111" cy="75" rx="7" ry="4.5" fill="#fff" opacity=".55"/>
    <circle cx="111" cy="85" r="2.7" fill="${p.d}"/><circle cx="129" cy="85" r="2.7" fill="${p.d}"/>
    <path d="M113 94 Q120 99 127 94" stroke="${p.d}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M120 50 l3 7 -7 0z" fill="${p.c}"/>
    <circle cx="86" cy="66" r="2.2" fill="${p.c}"/><circle cx="158" cy="100" r="1.8" fill="${p.c}"/><circle cx="150" cy="56" r="1.5" fill="${p.c}"/>`,

  lantern: (p, u) => `
    <circle cx="120" cy="86" r="52" fill="url(#${u}g)" opacity=".8"/>
    <path d="M120 4 V26" stroke="${p.m}" stroke-width="2"/>
    <circle cx="120" cy="14" r="6" fill="none" stroke="${p.c}" stroke-width="2"/>
    <path d="M94 48 Q120 26 146 48 Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <rect x="113" y="30" width="14" height="8" rx="3" fill="${p.c}"/>
    <path d="M99 52 H141 L150 100 H90 Z" fill="${p.c}" opacity=".18" stroke="${p.m}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M108 52 L104 100 M120 52 V100 M132 52 L136 100" stroke="${p.m}" stroke-width="1.5" opacity=".7"/>
    <path d="M120 62 C132 74 132 88 120 96 C108 88 108 74 120 62Z" fill="${p.m}"/>
    <path d="M120 74 C126 80 126 88 120 92 C114 88 114 80 120 74Z" fill="#fff8dc" opacity=".9"/>
    <rect x="88" y="98" width="64" height="9" rx="4" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <path d="M108 107 Q108 126 114 134 M120 107 V138 M132 107 Q132 126 126 134" stroke="${p.c}" stroke-width="2" stroke-linecap="round" opacity=".8"/>
    <circle cx="120" cy="141" r="4" fill="${p.m}"/>
    <path d="M78 72 l5 2 -5 2 M162 84 l-5 2 5 2" stroke="${p.c}" stroke-width="1.6" fill="none" opacity=".7"/>`,

  jelly: (p, u) => `
    <circle cx="120" cy="76" r="52" fill="url(#${u}g)" opacity=".8"/>
    <path d="M82 82 C82 55 99 44 120 44 C141 44 158 55 158 82 C148 89 139 78 130 84 C122 90 112 84 104 86 C96 88 88 87 82 82Z" fill="url(#${u}b)" stroke="${p.c}" stroke-width="1.5" stroke-opacity=".7"/>
    <path d="M94 68 C100 56 110 52 120 52 C130 52 140 56 146 68" fill="none" stroke="#fff" stroke-width="2" opacity=".45"/>
    <circle cx="106" cy="66" r="5" fill="${p.c}" opacity=".6"/><circle cx="128" cy="60" r="3.2" fill="${p.c}" opacity=".5"/><circle cx="138" cy="72" r="4" fill="${p.c}" opacity=".45"/>
    <g fill="none" stroke-linecap="round">
      <path d="M94 84 C84 102 104 110 92 132" stroke="${p.m}" stroke-width="4"/>
      <path d="M108 86 C98 104 120 112 108 140" stroke="${p.c}" stroke-width="3.4" opacity=".85"/>
      <path d="M121 86 C114 106 134 114 123 144" stroke="${p.m}" stroke-width="4.4"/>
      <path d="M134 85 C126 102 148 112 138 136" stroke="${p.c}" stroke-width="3.2" opacity=".8"/>
      <path d="M146 83 C140 98 158 106 150 126" stroke="${p.m}" stroke-width="3.6"/>
    </g>
    <circle cx="176" cy="58" r="4" fill="none" stroke="${p.c}" stroke-width="1.4" opacity=".7"/>
    <circle cx="184" cy="42" r="2.4" fill="none" stroke="${p.c}" stroke-width="1.2" opacity=".6"/>
    <circle cx="68" cy="106" r="3" fill="none" stroke="${p.c}" stroke-width="1.2" opacity=".5"/>`,

  moth: (p, u) => {
    const wing = `
      <path d="M118 80 C102 44 58 34 44 56 C34 74 58 96 118 92 Z" fill="url(#${u}b)" stroke="${p.c}" stroke-width="1.5" stroke-opacity=".65"/>
      <path d="M118 93 C96 98 68 112 76 132 C84 146 108 126 118 102 Z" fill="${p.m}" opacity=".85" stroke="${p.c}" stroke-width="1.2" stroke-opacity=".5"/>
      <path d="M112 82 C92 62 68 54 54 62 C48 70 64 84 110 88 Z" fill="${p.c}" opacity=".25"/>
      <circle cx="72" cy="68" r="11" fill="${p.d}" opacity=".8"/><circle cx="72" cy="68" r="7" fill="none" stroke="${p.c}" stroke-width="2"/><circle cx="72" cy="68" r="2.5" fill="${p.c}"/>
      <circle cx="94" cy="120" r="5" fill="${p.d}" opacity=".7"/><circle cx="94" cy="120" r="2" fill="${p.c}"/>
      <path d="M60 47 L50 36 M84 44 L80 32" stroke="${p.c}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`;
    return `<circle cx="120" cy="82" r="50" fill="url(#${u}g)" opacity=".65"/>${mirror(wing)}
      <ellipse cx="120" cy="92" rx="5" ry="27" fill="${p.d}"/>
      <ellipse cx="120" cy="74" rx="5.5" ry="6" fill="${p.m}"/>
      <path d="M118 68 C112 54 102 46 94 42 M122 68 C128 54 138 46 146 42" fill="none" stroke="${p.c}" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="94" cy="42" r="2.4" fill="${p.c}"/><circle cx="146" cy="42" r="2.4" fill="${p.c}"/>
      <circle cx="117" cy="72" r="1.4" fill="${p.d}"/><circle cx="123" cy="72" r="1.4" fill="${p.d}"/>`;
  },

  tortoise: (p, u) => `
    <ellipse cx="120" cy="137" rx="78" ry="8" fill="${p.d}" opacity=".55"/>
    <circle cx="120" cy="94" r="62" fill="url(#${u}g)" opacity=".45"/>
    <rect x="62" y="116" width="20" height="21" rx="7" fill="${p.m}" stroke="${p.d}" stroke-width="1.6"/>
    <rect x="112" y="119" width="20" height="19" rx="7" fill="${p.m}" stroke="${p.d}" stroke-width="1.6"/>
    <rect x="152" y="117" width="19" height="20" rx="7" fill="${p.m}" stroke="${p.d}" stroke-width="1.6"/>
    <path d="M164 112 C174 106 178 95 190 95 C200 95 205 102 203 110 C201 119 190 122 178 121 L166 124 Z" fill="${p.m}" stroke="${p.d}" stroke-width="1.8"/>
    <circle cx="192" cy="102" r="2.6" fill="${p.d}"/><circle cx="194" cy="101" r=".8" fill="#fff"/>
    <path d="M56 112 Q58 60 120 56 Q182 60 184 112 Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.5"/>
    <path d="M46 111 Q120 104 194 111 L192 120 Q120 114 48 120 Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <g fill="none" stroke="${p.c}" stroke-width="1.8" opacity=".62">
      <path d="M92 84 L108 72 L124 82 L120 100 L100 102 Z"/>
      <path d="M124 82 L142 74 L154 90 L140 102 L120 100"/>
      <path d="M108 72 L120 62 L138 70 L142 74"/>
      <path d="M70 99 L82 86 L92 84 L100 102"/>
      <path d="M154 90 L170 96 L168 108 L140 102"/>
    </g>
    <path d="M98 62 C94 48 100 40 112 42 C108 48 108 54 110 60 Z" fill="${p.m}" opacity=".9"/>
    <path d="M34 118 l14 -6 -4 9z" fill="${p.m}"/>`,

  fox: (p, u) => `
    <circle cx="120" cy="82" r="54" fill="url(#${u}g)" opacity=".62"/>
    <g opacity=".85">
      <path d="M100 102 C64 108 40 86 46 58 C68 64 88 78 102 92Z" fill="${p.m}" stroke="${p.c}" stroke-width="1.2" stroke-opacity=".5"/>
      <path d="M140 102 C176 108 200 86 194 58 C172 64 152 78 138 92Z" fill="${p.m}" stroke="${p.c}" stroke-width="1.2" stroke-opacity=".5"/>
      <path d="M108 112 C84 130 64 130 58 112 C74 110 92 106 108 100Z" fill="${p.d}" opacity=".8"/>
      <path d="M132 112 C156 130 176 130 182 112 C166 110 148 106 132 100Z" fill="${p.d}" opacity=".8"/>
    </g>
    <path d="M78 48 L94 76 L64 74 Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <path d="M162 48 L146 76 L176 74 Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <path d="M80 56 L88 72 L72 72 Z" fill="${p.c}" opacity=".65"/><path d="M160 56 L152 72 L168 72 Z" fill="${p.c}" opacity=".65"/>
    <path d="M120 58 C142 58 160 74 164 96 C154 112 120 132 120 132 C120 132 86 112 76 96 C80 74 98 58 120 58Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.2"/>
    <path d="M78 92 C92 102 106 108 120 112 C134 108 148 102 162 92 C156 114 120 134 120 136 C120 134 84 114 78 92Z" fill="#fff" opacity=".82"/>
    <path d="M92 86 Q102 80 110 88 Q102 92 92 86Z" fill="${p.d}"/><path d="M148 86 Q138 80 130 88 Q138 92 148 86Z" fill="${p.d}"/>
    <circle cx="101" cy="86" r="2" fill="${p.c}"/><circle cx="139" cy="86" r="2" fill="${p.c}"/>
    <path d="M114 100 Q120 96 126 100 Q120 108 114 100Z" fill="${p.d}"/>
    <path d="M120 106 V112 M120 112 Q114 118 108 114 M120 112 Q126 118 132 114" fill="none" stroke="${p.d}" stroke-width="2" stroke-linecap="round"/>
    <path d="M120 64 l4 8 -8 0z" fill="${p.c}"/>`,

  bird: (p, u) => {
    const wing = `
      <path d="M114 80 C98 48 68 38 38 46 C52 58 54 68 46 82 C64 76 82 84 94 96 C100 90 108 86 114 88Z" fill="url(#${u}b)" stroke="${p.c}" stroke-width="1.4" stroke-opacity=".6"/>
      <path d="M106 74 C88 56 66 52 50 54 M98 84 C82 74 68 72 58 76 M88 92 C78 88 68 90 62 94" fill="none" stroke="${p.c}" stroke-width="1.4" opacity=".55" stroke-linecap="round"/>`;
    return `<circle cx="120" cy="88" r="50" fill="url(#${u}g)" opacity=".55"/>${mirror(wing)}
      <path d="M112 118 L100 146 L116 138 L122 148 L128 138 L144 146 L130 116Z" fill="${p.m}" stroke="${p.d}" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="121" cy="99" rx="20" ry="27" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2"/>
      <path d="M108 104 Q121 116 134 104 Q128 124 121 126 Q114 124 108 104Z" fill="#fff" opacity=".6"/>
      <circle cx="121" cy="72" r="18" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2"/>
      <path d="M136 68 L158 76 L136 82 Z" fill="${p.c}" stroke="${p.d}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M116 56 C112 44 118 38 128 40 C124 44 124 50 125 56Z" fill="${p.m}"/>
      <circle cx="128" cy="70" r="3.2" fill="${p.d}"/><circle cx="129" cy="69" r="1" fill="#fff"/>
      <path d="M94 108 l-10 6 M148 108 l10 6" stroke="${p.c}" stroke-width="2" stroke-linecap="round" opacity=".6"/>`;
  },

  crab: (p, u) => {
    const claw = `
      <path d="M84 92 C66 92 54 82 50 66" fill="none" stroke="${p.m}" stroke-width="9" stroke-linecap="round"/>
      <path d="M52 66 C34 60 26 44 36 30 C44 42 54 40 60 30 C72 42 68 58 52 66Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2"/>
      <path d="M40 34 C48 42 54 46 62 50" fill="none" stroke="${p.d}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M72 112 C56 116 44 124 36 136 M82 122 C70 132 58 138 46 140 M100 128 C94 138 86 144 78 148" fill="none" stroke="${p.m}" stroke-width="5" stroke-linecap="round"/>`;
    return `<circle cx="120" cy="98" r="52" fill="url(#${u}g)" opacity=".6"/>${mirror(claw)}
      <ellipse cx="120" cy="112" rx="48" ry="30" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.4"/>
      <path d="M92 132 Q120 142 148 132" fill="none" stroke="${p.d}" stroke-width="2" opacity=".5"/>
      <path d="M106 82 V68 M134 82 V68" stroke="${p.m}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="106" cy="66" r="7" fill="#fff" stroke="${p.d}" stroke-width="1.5"/><circle cx="134" cy="66" r="7" fill="#fff" stroke="${p.d}" stroke-width="1.5"/>
      <circle cx="108" cy="67" r="3" fill="${p.d}"/><circle cx="136" cy="67" r="3" fill="${p.d}"/>
      <path d="M110 106 Q120 116 130 106" fill="none" stroke="${p.d}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="104" cy="98" r="2.4" fill="${p.d}" opacity=".55"/><circle cx="137" cy="99" r="2.4" fill="${p.d}" opacity=".55"/>`;
  },

  rabbit: (p, u) => `
    <circle cx="124" cy="78" r="60" fill="url(#${u}g)" opacity=".55"/>
    <path d="M150 26 A52 52 0 1 0 194 108 A42 42 0 0 1 150 26Z" fill="${p.c}" opacity=".8"/>
    <ellipse cx="120" cy="138" rx="58" ry="7" fill="${p.d}" opacity=".5"/>
    <ellipse cx="106" cy="54" rx="10" ry="32" transform="rotate(-10 106 54)" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2"/>
    <ellipse cx="135" cy="50" rx="10" ry="34" transform="rotate(8 135 50)" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2"/>
    <ellipse cx="107" cy="58" rx="4" ry="21" transform="rotate(-10 107 58)" fill="${p.c}" opacity=".55"/>
    <ellipse cx="134" cy="55" rx="4" ry="22" transform="rotate(8 134 55)" fill="${p.c}" opacity=".55"/>
    <path d="M86 122 C84 96 100 82 120 82 C140 82 158 98 158 124 C158 138 142 144 120 144 C98 144 88 136 86 122Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.2"/>
    <circle cx="120" cy="84" r="25" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.2"/>
    <circle cx="111" cy="82" r="3.2" fill="${p.d}"/><circle cx="130" cy="82" r="3.2" fill="${p.d}"/>
    <path d="M117 90 L120 88 L123 90 L120 94Z" fill="${p.c}"/>
    <path d="M120 94 Q116 100 111 97 M120 94 Q124 100 129 97" fill="none" stroke="${p.d}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="164" cy="128" r="10" fill="${p.c}" opacity=".9"/>
    <circle cx="170" cy="36" r="2.4" fill="${p.c}"/><circle cx="196" cy="70" r="1.8" fill="${p.c}"/><circle cx="64" cy="40" r="1.6" fill="${p.c}"/>`,

  koi: (p, u) => `
    <circle cx="120" cy="84" r="56" fill="url(#${u}g)" opacity=".6"/>
    <g fill="none" stroke-linecap="round">
      <path d="M86 118 C48 108 48 70 84 58 C114 48 148 60 166 84" stroke="${p.d}" stroke-width="30"/>
      <path d="M86 118 C48 108 48 70 84 58 C114 48 148 60 166 84" stroke="${p.m}" stroke-width="24"/>
      <path d="M80 78 C86 66 98 60 112 60" stroke="#fff" stroke-width="3" opacity=".45"/>
      <path d="M154 82 C176 84 190 100 186 122 C170 116 158 104 152 90Z" fill="${p.c}" opacity=".9" stroke="${p.c}" stroke-width="1.5"/>
      <path d="M96 92 C104 102 112 112 128 126 C126 110 118 98 108 90Z" fill="${p.m}" stroke="${p.c}" stroke-width="1.4" opacity=".85"/>
      <path d="M154 118 C122 128 88 122 68 96 C64 86 68 76 78 70" stroke="${p.c}" stroke-width="13" opacity=".9"/>
      <path d="M78 70 C64 66 52 52 52 36 C68 42 80 52 86 64Z" fill="${p.c}" stroke="${p.c}" stroke-width="1.4"/>
      <path d="M140 70 C134 60 134 48 140 38 C146 48 146 60 140 70Z" fill="${p.c}" opacity=".85"/>
      <path d="M74 106 C58 124 40 130 28 124 C40 114 52 102 62 94Z" fill="${p.m}" opacity=".85"/>
    </g>
    <circle cx="86" cy="108" r="3" fill="${p.d}"/><circle cx="84" cy="106" r="1" fill="#fff"/>
    <circle cx="70" cy="84" r="2.6" fill="${p.d}"/>
    <g fill="none" stroke="${p.c}" stroke-width="1.4" opacity=".4"><circle cx="120" cy="112" r="7"/><circle cx="150" cy="108" r="10"/></g>
    <circle cx="190" cy="48" r="3" fill="none" stroke="${p.c}" stroke-width="1.4" opacity=".6"/><circle cx="200" cy="34" r="1.8" fill="${p.c}" opacity=".7"/>`,

  owl: (p, u) => `
    <circle cx="120" cy="84" r="54" fill="url(#${u}g)" opacity=".6"/>
    <g fill="none" stroke="${p.c}" stroke-width="2" opacity=".35">
      <circle cx="48" cy="44" r="10"/><circle cx="48" cy="44" r="4"/><path d="M48 30 V36 M48 52 V58 M34 44 H40 M56 44 H62"/>
      <circle cx="196" cy="116" r="8"/><circle cx="196" cy="116" r="3"/>
    </g>
    <path d="M86 56 L76 36 L98 46 Z M154 56 L164 36 L142 46 Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <ellipse cx="120" cy="92" rx="44" ry="50" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.4"/>
    <path d="M80 88 C64 98 66 122 84 130 C90 120 90 104 86 94Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <path d="M160 88 C176 98 174 122 156 130 C150 120 150 104 154 94Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <circle cx="102" cy="78" r="20" fill="${p.d}"/><circle cx="138" cy="78" r="20" fill="${p.d}"/>
    <circle cx="102" cy="78" r="15" fill="none" stroke="${p.c}" stroke-width="2.4"/><circle cx="138" cy="78" r="15" fill="none" stroke="${p.c}" stroke-width="2.4"/>
    <circle cx="102" cy="78" r="9" fill="${p.c}"/><circle cx="138" cy="78" r="9" fill="${p.c}"/>
    <circle cx="102" cy="78" r="4" fill="${p.d}"/><circle cx="138" cy="78" r="4" fill="${p.d}"/>
    <path d="M118 86 L120 96 L122 86 Z" fill="${p.c}" stroke="${p.d}" stroke-width="1.4"/>
    <path d="M100 108 Q110 116 120 108 Q130 116 140 108 M108 120 Q120 130 132 120" fill="none" stroke="${p.c}" stroke-width="1.8" opacity=".7" stroke-linecap="round"/>
    <circle cx="120" cy="106" r="5" fill="none" stroke="${p.c}" stroke-width="2"/><circle cx="120" cy="106" r="1.6" fill="${p.c}"/>`,

  stag: (p, u) => {
    const antler = `
      <g fill="none" stroke="${p.m}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M108 66 C98 54 86 42 82 22"/>
        <path d="M92 46 C78 46 66 38 60 24"/>
        <path d="M84 34 C94 24 102 18 110 12"/>
        <path d="M100 58 C86 60 74 56 64 46"/>
        <path d="M76 32 C68 28 62 18 62 10"/>
      </g>
      <g fill="none" stroke="${p.c}" stroke-width="1.5" stroke-linecap="round" opacity=".65">
        <path d="M82 24 C78 30 82 36 86 40"/><path d="M64 30 C70 34 76 34 82 32"/>
      </g>`;
    return `<circle cx="122" cy="80" r="62" fill="url(#${u}g)" opacity=".65"/>
      <circle cx="120" cy="70" r="46" fill="${p.c}" opacity=".14" stroke="${p.c}" stroke-width="1.2" stroke-opacity=".4"/>
      ${mirror(antler)}
      <path d="M90 70 C74 66 64 58 60 46 C76 48 88 54 98 64Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
      <path d="M150 70 C166 66 176 58 180 46 C164 48 152 54 142 64Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
      <path d="M120 58 C138 58 150 76 148 98 C146 116 132 138 120 146 C108 138 94 116 92 98 C90 76 102 58 120 58Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.4"/>
      <path d="M104 80 Q112 74 118 82 Q111 86 104 80Z" fill="${p.c}"/><path d="M136 80 Q128 74 122 82 Q129 86 136 80Z" fill="${p.c}"/>
      <path d="M120 88 l6 10 -6 6 -6 -6z" fill="${p.d}"/>
      <path d="M114 130 Q120 134 126 130" fill="none" stroke="${p.d}" stroke-width="2" stroke-linecap="round"/>
      <path d="M120 60 l4 7 -8 0z" fill="${p.c}"/>
      <circle cx="98" cy="68" r="2" fill="${p.c}"/><circle cx="142" cy="68" r="2" fill="${p.c}"/><circle cx="120" cy="150" r="3" fill="${p.c}" opacity=".7"/>`;
  },

  whale: (p, u) => `
    <circle cx="120" cy="88" r="62" fill="url(#${u}g)" opacity=".6"/>
    <ellipse cx="120" cy="88" rx="98" ry="36" fill="none" stroke="${p.c}" stroke-width="1.2" opacity=".25" transform="rotate(-14 120 88)"/>
    <path d="M44 98 C50 66 82 50 122 54 C154 58 174 74 184 92 C168 112 134 124 98 122 C72 120 52 112 44 98Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.4"/>
    <path d="M60 102 C76 114 112 118 144 108 C128 120 96 126 74 116Z" fill="#fff" opacity=".25"/>
    <g fill="none" stroke="${p.c}" stroke-width="1.5" opacity=".55">
      <path d="M84 110 Q96 116 112 114"/><path d="M100 118 Q120 122 142 114"/><path d="M120 104 Q138 110 158 100"/>
    </g>
    <path d="M174 88 C190 76 204 66 216 62 C210 76 210 88 220 102 C204 100 188 98 176 96Z" fill="${p.m}" stroke="${p.d}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M108 116 C102 134 90 144 76 148 C84 136 88 126 88 116Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <path d="M96 70 C88 54 94 42 104 48 C104 58 108 64 114 68Z" fill="${p.m}" opacity=".85"/>
    <circle cx="66" cy="94" r="3.4" fill="${p.d}"/><circle cx="65" cy="93" r="1.1" fill="#fff"/>
    <path d="M48 102 Q58 108 68 104" fill="none" stroke="${p.d}" stroke-width="1.8" stroke-linecap="round"/>
    <g fill="${p.c}">
      <path d="M120 22 l2.4 6 6 2.4 -6 2.4 -2.4 6 -2.4 -6 -6 -2.4 6 -2.4z"/>
      <path d="M152 30 l1.8 4.5 4.5 1.8 -4.5 1.8 -1.8 4.5 -1.8 -4.5 -4.5 -1.8 4.5 -1.8z" opacity=".8"/>
      <circle cx="92" cy="34" r="2"/><circle cx="178" cy="44" r="1.6"/><circle cx="40" cy="62" r="1.8"/>
    </g>`,

  dryad: (p, u) => `
    <circle cx="120" cy="86" r="56" fill="url(#${u}g)" opacity=".65"/>
    <ellipse cx="120" cy="142" rx="58" ry="7" fill="${p.d}" opacity=".55"/>
    <path d="M74 106 C60 98 54 86 56 74 C68 80 78 90 84 100 M166 106 C180 98 186 86 184 74 C172 80 162 90 156 100" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <path d="M92 144 C88 126 92 108 100 98 L140 98 C148 108 152 126 148 144Z" fill="#f3e3c2" stroke="${p.d}" stroke-width="2.2"/>
    <path d="M58 92 C60 58 88 36 120 36 C152 36 180 58 182 92 C166 100 152 88 140 96 C128 104 112 104 100 96 C88 88 74 100 58 92Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.6"/>
    <path d="M86 74 C92 58 104 48 120 46" fill="none" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>
    <g fill="${p.c}" opacity=".85">
      <circle cx="96" cy="64" r="7"/><circle cx="134" cy="54" r="5"/><circle cx="154" cy="76" r="7"/><circle cx="76" cy="82" r="4.5"/><circle cx="122" cy="80" r="3.4"/>
    </g>
    <circle cx="108" cy="118" r="3.2" fill="${p.d}"/><circle cx="132" cy="118" r="3.2" fill="${p.d}"/>
    <path d="M112 128 Q120 134 128 128" fill="none" stroke="${p.d}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="100" cy="124" r="2.4" fill="${p.c}" opacity=".5"/><circle cx="140" cy="124" r="2.4" fill="${p.c}" opacity=".5"/>
    <g fill="${p.c}"><circle cx="50" cy="50" r="2"/><circle cx="192" cy="48" r="2.4"/><circle cx="180" cy="132" r="1.8"/><circle cx="62" cy="128" r="1.6"/></g>
    <path d="M60 142 C58 132 64 126 72 128 C70 136 66 140 60 142Z M180 142 C182 132 176 126 168 128 C170 136 174 140 180 142Z" fill="${p.m}" opacity=".8"/>`,

  serpent: (p, u) => `
    <circle cx="120" cy="88" r="56" fill="url(#${u}g)" opacity=".6"/>
    <g fill="none" stroke-linecap="round">
      <path d="M54 140 C40 114 78 108 106 124 C134 140 176 134 186 110 C196 84 164 68 140 84 C122 96 108 88 114 72" stroke="${p.d}" stroke-width="23"/>
      <path d="M54 140 C40 114 78 108 106 124 C134 140 176 134 186 110 C196 84 164 68 140 84 C122 96 108 88 114 72" stroke="${p.m}" stroke-width="17"/>
      <path d="M54 140 C40 114 78 108 106 124 C134 140 176 134 186 110 C196 84 164 68 140 84 C122 96 108 88 114 72" stroke="${p.c}" stroke-width="4" opacity=".45"/>
    </g>
    <g fill="${p.c}" opacity=".75">
      <circle cx="96" cy="118" r="2.6"/><circle cx="130" cy="132" r="2.6"/><circle cx="164" cy="126" r="2.6"/><circle cx="184" cy="104" r="2.6"/><circle cx="168" cy="80" r="2.6"/><circle cx="146" cy="84" r="2.2"/>
    </g>
    <path d="M112 68 C106 58 110 46 120 42 C132 40 144 48 142 62 C140 74 128 78 118 74Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.2"/>
    <path d="M120 42 L112 26 L128 36 L134 22 L140 44Z" fill="${p.c}" stroke="${p.d}" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="130" cy="58" r="3" fill="${p.d}"/><circle cx="131" cy="57" r="1" fill="#fff"/>
    <path d="M142 64 L156 68 L146 72 M156 68 L160 62 M156 68 L160 76" fill="none" stroke="${p.c}" stroke-width="2" stroke-linecap="round"/>
    <path d="M118 54 C100 52 86 44 80 32 M126 44 C114 30 108 20 108 10" fill="none" stroke="${p.c}" stroke-width="2" stroke-linecap="round" opacity=".6"/>`,

  siren: (p, u) => `
    <circle cx="120" cy="82" r="58" fill="url(#${u}g)" opacity=".62"/>
    <g fill="none" stroke="${p.c}" stroke-width="1.4" opacity=".45">
      <circle cx="52" cy="44" r="9"/><circle cx="194" cy="72" r="6"/><circle cx="66" cy="118" r="4"/><circle cx="178" cy="32" r="3"/>
    </g>
    <path d="M94 62 C86 84 94 94 88 114 C108 108 114 122 96 134 C126 140 150 128 158 106 C164 90 152 84 148 96 C142 112 126 120 112 112 C106 98 114 78 110 62Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M96 62 C100 52 112 50 120 54 C128 58 130 70 124 78 C116 86 102 80 96 68Z" fill="${p.m}" stroke="${p.d}" stroke-width="2.2"/>
    <circle cx="112" cy="42" r="15" fill="${p.m}" stroke="${p.d}" stroke-width="2.2"/>
    <path d="M98 40 C92 24 110 16 122 22 C140 26 140 44 132 58 C126 48 130 38 118 34 C108 34 104 42 98 46Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="1.8"/>
    <circle cx="110" cy="42" r="2.2" fill="${p.d}"/><circle cx="120" cy="42" r="2.2" fill="${p.d}"/>
    <path d="M112 50 Q116 53 120 50" fill="none" stroke="${p.d}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M100 66 C82 62 70 50 66 36" fill="none" stroke="${p.m}" stroke-width="5" stroke-linecap="round"/>
    <path d="M126 68 C142 72 152 82 158 92" fill="none" stroke="${p.m}" stroke-width="5" stroke-linecap="round"/>
    <path d="M154 104 C168 100 178 88 184 76 C190 94 180 112 160 118 C148 122 138 120 136 112Z" fill="${p.c}" opacity=".85" stroke="${p.d}" stroke-width="1.8"/>
    <g fill="${p.c}" opacity=".7"><circle cx="96" cy="92" r="2"/><circle cx="108" cy="100" r="2.6"/><circle cx="122" cy="94" r="2"/><circle cx="138" cy="106" r="2.4"/></g>`,

  sphinx: (p, u) => `
    <circle cx="120" cy="66" r="48" fill="url(#${u}g)" opacity=".8"/>
    <circle cx="120" cy="66" r="34" fill="${p.c}" opacity=".25"/>
    <path d="M12 136 L58 92 L98 136 Z M158 136 L194 100 L234 136 Z" fill="${p.d}" opacity=".55"/>
    <path d="M70 138 C72 112 94 102 120 102 C146 102 168 112 170 138Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.2"/>
    <rect x="74" y="126" width="40" height="16" rx="8" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <rect x="126" y="126" width="40" height="16" rx="8" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <path d="M78 100 C62 96 54 112 62 132 C76 128 84 114 86 102Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <path d="M162 100 C178 96 186 112 178 132 C164 128 156 114 154 102Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
    <path d="M86 62 C86 46 100 38 120 38 C140 38 154 46 154 62 L158 110 C142 104 132 96 120 96 C108 96 98 104 82 110Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.2"/>
    <circle cx="120" cy="72" r="28" fill="${p.m}" stroke="${p.d}" stroke-width="2.2"/>
    <path d="M96 62 L110 56 M144 62 L130 56 M94 86 L108 88 M146 86 L132 88" stroke="${p.d}" stroke-width="3" stroke-linecap="round"/>
    <path d="M104 72 Q110 66 116 72 Q110 78 104 72Z" fill="${p.d}"/><path d="M124 72 Q130 66 136 72 Q130 78 124 72Z" fill="${p.c}"/>
    <path d="M117 82 L120 80 L123 82 L120 86Z" fill="${p.d}"/>
    <path d="M120 86 Q116 92 110 90 M120 86 Q124 92 130 90" fill="none" stroke="${p.d}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M102 12 l5 9 -10 0z M138 12 l-5 9 10 0z" fill="${p.c}"/>
    <circle cx="120" cy="44" r="4" fill="${p.c}" stroke="${p.d}" stroke-width="1.4"/>`,

  phoenix: (p, u) => {
    const wing = `
      <path d="M116 88 C92 56 62 38 28 34 C44 50 46 62 38 76 C58 72 72 82 78 98 C92 88 106 94 116 102Z" fill="${p.m}" stroke="${p.c}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M28 34 C52 42 74 56 92 80 M38 76 C58 72 76 78 90 90" fill="none" stroke="${p.c}" stroke-width="1.8" opacity=".7" stroke-linecap="round"/>
      <path d="M112 104 C86 92 58 94 36 108 C56 114 68 124 72 140 C86 126 100 120 114 120Z" fill="${p.c}" opacity=".6" stroke="${p.d}" stroke-width="1.2"/>
      <path d="M28 34 C34 22 46 16 56 20 C48 28 46 36 46 44Z" fill="${p.c}" opacity=".8"/>`;
    return `<circle cx="120" cy="82" r="66" fill="url(#${u}g)" opacity=".85"/>
      <circle cx="120" cy="78" r="46" fill="${p.c}" opacity=".2" stroke="${p.c}" stroke-width="1.2" stroke-opacity=".45"/>
      ${mirror(wing)}
      <path d="M120 36 C134 54 140 82 132 108 C128 124 124 138 120 150 C116 138 112 124 108 108 C100 82 106 54 120 36Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.2"/>
      <path d="M120 22 C132 28 134 42 122 50 C112 42 110 30 120 22Z" fill="${p.m}" stroke="${p.c}" stroke-width="1.8"/>
      <circle cx="117" cy="36" r="2.2" fill="${p.d}"/>
      <path d="M122 34 L136 38 L122 42Z" fill="${p.c}" stroke="${p.d}" stroke-width="1.4"/>
      <path d="M106 76 C110 62 130 62 134 76 C130 92 110 92 106 76Z" fill="${p.c}" opacity=".55"/>
      <g fill="none" stroke="${p.c}" stroke-width="2.4" stroke-linecap="round">
        <path d="M112 118 C102 134 92 142 76 150"/><path d="M120 126 C120 138 118 146 112 156"/>
        <path d="M128 118 C138 134 148 142 164 150"/>
      </g>
      <g fill="${p.c}"><circle cx="66" cy="98" r="2.4"/><circle cx="180" cy="64" r="2"/><circle cx="44" cy="52" r="1.8"/><circle cx="196" cy="108" r="2.2"/><circle cx="152" cy="28" r="1.6"/></g>`;
  },

  kraken: (p, u) => `
    <circle cx="120" cy="84" r="66" fill="url(#${u}g)" opacity=".75"/>
    <g fill="none" stroke-linecap="round">
      <path d="M84 104 C60 88 38 94 40 114 C42 130 64 128 68 114" stroke="${p.d}" stroke-width="15"/><path d="M84 104 C60 88 38 94 40 114 C42 130 64 128 68 114" stroke="${p.m}" stroke-width="10"/>
      <path d="M100 110 C88 132 64 148 44 146" stroke="${p.d}" stroke-width="15"/><path d="M100 110 C88 132 64 148 44 146" stroke="${p.c}" stroke-width="9" opacity=".85"/>
      <path d="M140 110 C152 132 176 148 196 146" stroke="${p.d}" stroke-width="15"/><path d="M140 110 C152 132 176 148 196 146" stroke="${p.c}" stroke-width="9" opacity=".85"/>
      <path d="M156 104 C180 88 202 94 200 114 C198 130 176 128 172 114" stroke="${p.d}" stroke-width="15"/><path d="M156 104 C180 88 202 94 200 114 C198 130 176 128 172 114" stroke="${p.m}" stroke-width="10"/>
      <path d="M114 112 C110 130 104 144 92 152" stroke="${p.d}" stroke-width="14"/><path d="M114 112 C110 130 104 144 92 152" stroke="${p.m}" stroke-width="9"/>
      <path d="M126 112 C130 130 136 144 148 152" stroke="${p.d}" stroke-width="14"/><path d="M126 112 C130 130 136 144 148 152" stroke="${p.m}" stroke-width="9"/>
    </g>
    <path d="M82 78 C82 46 100 28 120 28 C140 28 158 46 158 78 C158 98 140 108 120 108 C100 108 82 98 82 78Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.4"/>
    <path d="M94 56 C100 42 110 36 120 34" fill="none" stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round"/>
    <ellipse cx="120" cy="78" rx="25" ry="21" fill="#fff" opacity=".18" stroke="${p.c}" stroke-width="2"/>
    <ellipse cx="120" cy="78" rx="12" ry="17" fill="${p.c}"/><ellipse cx="120" cy="78" rx="4.5" ry="14" fill="${p.d}"/>
    <circle cx="114" cy="70" r="3" fill="#fff" opacity=".8"/>
    <path d="M88 118 Q120 128 152 118" fill="none" stroke="${p.c}" stroke-width="2" opacity=".6"/>
    <g fill="${p.c}" opacity=".8"><circle cx="52" cy="104" r="2.2"/><circle cx="68" cy="132" r="2.2"/><circle cx="186" cy="104" r="2.2"/><circle cx="172" cy="132" r="2.2"/><circle cx="120" cy="138" r="2.2"/></g>
    <path d="M70 60 l8 -12 4 14z M168 74 l12 -8 -4 14z" fill="${p.c}" opacity=".35"/>`,

  golem: (p, u) => `
    <circle cx="120" cy="88" r="58" fill="url(#${u}g)" opacity=".6"/>
    <ellipse cx="120" cy="148" rx="74" ry="8" fill="${p.d}" opacity=".55"/>
    <path d="M38 138 C30 112 36 92 52 86 C62 96 64 116 58 138Z" fill="${p.m}" stroke="${p.d}" stroke-width="2.2"/>
    <path d="M202 138 C210 112 204 92 188 86 C178 96 176 116 182 138Z" fill="${p.m}" stroke="${p.d}" stroke-width="2.2"/>
    <path d="M70 140 L78 78 L104 64 L136 64 L162 78 L170 140Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M52 86 C52 66 72 58 90 66 L88 84 L62 94Z" fill="${p.m}" stroke="${p.d}" stroke-width="2.2"/>
    <path d="M188 86 C188 66 168 58 150 66 L152 84 L178 94Z" fill="${p.m}" stroke="${p.d}" stroke-width="2.2"/>
    <path d="M94 62 L96 38 L110 30 L130 30 L144 38 L146 62 L132 70 L108 70Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M104 50 L114 46 L112 54Z M136 50 L126 46 L128 54Z" fill="${p.c}"/>
    <path d="M112 60 H128" stroke="${p.d}" stroke-width="2.4" stroke-linecap="round"/>
    <g fill="none" stroke="${p.c}" stroke-width="1.8" opacity=".7" stroke-linecap="round">
      <path d="M98 84 L112 96 L104 112 L118 122"/><path d="M144 84 L132 94 L140 108 L128 122"/>
      <path d="M84 132 H158"/>
    </g>
    <g fill="${p.c}" opacity=".8">
      <ellipse cx="76" cy="70" rx="10" ry="5" transform="rotate(-24 76 70)"/><ellipse cx="164" cy="70" rx="10" ry="5" transform="rotate(24 164 70)"/>
      <ellipse cx="156" cy="56" rx="9" ry="4.5" transform="rotate(-30 156 56)"/><ellipse cx="106" cy="86" rx="8" ry="4" transform="rotate(20 106 86)"/>
    </g>
    <path d="M60 140 C54 128 62 120 70 124 C70 132 66 138 60 140Z M180 140 C186 128 178 120 170 124 C170 132 174 138 180 140Z" fill="${p.c}" opacity=".55"/>
    <path d="M92 32 L96 18 L102 26 L108 14 L112 30Z" fill="${p.c}" opacity=".7"/>`,

  lion: (p, u) => {
    const rays = Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const x1 = 120 + Math.cos(a) * 46, y1 = 82 + Math.sin(a) * 46;
      const x2 = 120 + Math.cos(a) * 68, y2 = 82 + Math.sin(a) * 68;
      return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${i % 2 ? p.c : p.m}" stroke-width="${i % 2 ? 5 : 8}" stroke-linecap="round" opacity=".8"/>`;
    }).join('');
    return `<circle cx="120" cy="84" r="66" fill="url(#${u}g)" opacity=".75"/>${rays}
      <path d="M86 76 C62 58 34 56 18 66 C38 72 48 84 50 100 C64 88 80 86 94 92Z" fill="${p.m}" opacity=".75" stroke="${p.c}" stroke-width="1.6"/>
      <path d="M154 76 C178 58 206 56 222 66 C202 72 192 84 190 100 C176 88 160 86 146 92Z" fill="${p.m}" opacity=".75" stroke="${p.c}" stroke-width="1.6"/>
      <path d="M96 56 C88 36 96 24 106 28 C104 38 108 46 116 50Z" fill="${p.c}" stroke="${p.d}" stroke-width="1.8"/>
      <path d="M144 56 C152 36 144 24 134 28 C136 38 132 46 124 50Z" fill="${p.c}" stroke="${p.d}" stroke-width="1.8"/>
      <circle cx="120" cy="84" r="44" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.6"/>
      <path d="M90 70 C98 58 108 54 120 54 C132 54 142 58 150 70 C146 90 136 108 120 118 C104 108 94 90 90 70Z" fill="${p.m}" stroke="${p.d}" stroke-width="2"/>
      <path d="M98 78 Q106 72 114 80 Q106 84 98 78Z" fill="${p.d}"/><path d="M142 78 Q134 72 126 80 Q134 84 142 78Z" fill="${p.d}"/>
      <path d="M114 90 L120 88 L126 90 L120 98Z" fill="${p.d}"/>
      <path d="M120 98 V104 M120 102 Q113 110 106 104 M120 102 Q127 110 134 104" fill="none" stroke="${p.d}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="120" cy="60" r="4.5" fill="${p.c}" stroke="${p.d}" stroke-width="1.6"/>
      <g fill="${p.c}"><circle cx="60" cy="112" r="2.4"/><circle cx="180" cy="40" r="2"/><circle cx="192" cy="122" r="1.8"/><circle cx="46" cy="40" r="1.8"/></g>`;
  },

  ouroboros: (p, u) => `
    <circle cx="120" cy="84" r="72" fill="url(#${u}g)" opacity=".8"/>
    <circle cx="120" cy="84" r="58" fill="none" stroke="${p.c}" stroke-width="1.2" opacity=".35" stroke-dasharray="3 7"/>
    <circle cx="120" cy="84" r="42" fill="none" stroke="${p.d}" stroke-width="25"/>
    <circle cx="120" cy="84" r="42" fill="none" stroke="${p.m}" stroke-width="17"/>
    <circle cx="120" cy="84" r="42" fill="none" stroke="${p.c}" stroke-width="5" opacity=".4"/>
    <g fill="${p.c}" opacity=".85">
      ${Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return `<circle cx="${(120 + Math.cos(a) * 42).toFixed(1)}" cy="${(84 + Math.sin(a) * 42).toFixed(1)}" r="${i % 3 === 0 ? 2.8 : 1.8}"/>`; }).join('')}
    </g>
    <g transform="rotate(-28 120 42)">
      <path d="M104 38 C104 26 114 18 128 20 C140 22 148 32 144 44 C140 54 126 56 116 50Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.2"/>
      <path d="M128 20 L132 8 L138 22 L148 14 L144 28Z" fill="${p.c}" stroke="${p.d}" stroke-width="1.4"/>
      <circle cx="131" cy="34" r="3" fill="${p.d}"/><circle cx="132" cy="33" r="1" fill="#fff"/>
      <path d="M146 40 L162 44 L148 48 M162 44 L166 38 M162 44 L166 50" fill="none" stroke="${p.c}" stroke-width="2" stroke-linecap="round"/>
    </g>
    <path d="M120 64 l5.5 13.5 13.5 5.5 -13.5 5.5 -5.5 13.5 -5.5 -13.5 -13.5 -5.5 13.5 -5.5z" fill="${p.c}" opacity=".9"/>
    <circle cx="120" cy="83" r="5" fill="${p.d}"/>
    <g fill="${p.c}"><circle cx="38" cy="38" r="2.4"/><circle cx="204" cy="46" r="2"/><circle cx="198" cy="132" r="2.2"/><circle cx="44" cy="130" r="1.8"/></g>`,

  voidking: (p, u) => `
    <circle cx="120" cy="82" r="66" fill="url(#${u}g)" opacity=".8"/>
    <g fill="none" stroke="${p.c}" stroke-width="1.2" opacity=".3">
      <ellipse cx="120" cy="82" rx="96" ry="28" transform="rotate(-18 120 82)"/>
      <ellipse cx="120" cy="82" rx="96" ry="28" transform="rotate(34 120 82)"/>
    </g>
    <path d="M58 148 C64 112 82 92 92 76 L100 92 L120 44 L140 92 L148 76 C158 92 176 112 182 148Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M120 44 L108 76 L112 94 L120 104 L128 94 L132 76Z" fill="${p.c}" opacity=".2"/>
    <path d="M94 70 L84 28 L104 46 L110 14 L120 42 L130 14 L136 46 L156 28 L146 70Z" fill="${p.m}" stroke="${p.d}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="104" cy="56" r="3" fill="${p.c}"/><circle cx="120" cy="52" r="3.6" fill="${p.c}"/><circle cx="136" cy="56" r="3" fill="${p.c}"/>
    <path d="M96 84 C102 76 114 78 118 86 C114 100 100 100 96 84Z" fill="${p.c}"/>
    <path d="M144 84 C138 76 126 78 122 86 C126 100 140 100 144 84Z" fill="${p.c}"/>
    <ellipse cx="107" cy="88" rx="3" ry="6" fill="${p.d}"/><ellipse cx="133" cy="88" rx="3" ry="6" fill="${p.d}"/>
    <path d="M106 112 Q120 122 134 112 M104 128 Q120 138 136 128" fill="none" stroke="${p.c}" stroke-width="2" opacity=".6" stroke-linecap="round"/>
    <path d="M78 118 C62 116 52 108 48 96 M162 118 C178 116 188 108 192 96" fill="none" stroke="${p.m}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="120" cy="112" r="14" fill="${p.d}" stroke="${p.c}" stroke-width="2"/>
    <path d="M108 112 C112 104 128 104 132 112 C128 120 112 120 108 112Z" fill="${p.m}" opacity=".8"/>
    <circle cx="120" cy="112" r="3.4" fill="#fff"/>
    <g fill="${p.c}"><circle cx="52" cy="46" r="2.2"/><circle cx="190" cy="38" r="2.6"/><circle cx="198" cy="132" r="1.8"/><circle cx="42" cy="122" r="1.6"/><circle cx="152" cy="20" r="1.6"/></g>`,

  cat: (p, u) => `
    <circle cx="120" cy="84" r="64" fill="url(#${u}g)" opacity=".65"/>
    <path d="M150 22 A50 50 0 1 0 190 108 A40 40 0 0 1 150 22Z" fill="${p.c}" opacity=".65"/>
    <ellipse cx="120" cy="142" rx="62" ry="7" fill="${p.d}" opacity=".6"/>
    <path d="M84 136 C74 104 86 86 120 86 C154 86 166 104 156 136Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.4"/>
    <path d="M120 92 C108 78 86 72 70 86 C80 94 92 98 100 104 C104 124 112 138 120 146Z" fill="${p.m}" opacity=".7" stroke="${p.c}" stroke-width="1.4"/>
    <path d="M120 92 C132 78 154 72 170 86 C160 94 148 98 140 104 C136 124 128 138 120 146Z" fill="${p.m}" opacity=".7" stroke="${p.c}" stroke-width="1.4"/>
    <path d="M94 58 L84 26 L110 46 L130 46 L156 26 L146 58 L140 86 L100 86Z" fill="url(#${u}b)" stroke="${p.d}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M92 44 L92 32 L102 44" fill="none" stroke="${p.c}" stroke-width="2"/>
    <path d="M148 44 L148 32 L138 44" fill="none" stroke="${p.c}" stroke-width="2"/>
    <path d="M100 64 Q110 56 118 66 Q110 72 100 64Z" fill="${p.c}"/><path d="M140 64 Q130 56 122 66 Q130 72 140 64Z" fill="${p.c}"/>
    <ellipse cx="109" cy="65" rx="2.2" ry="5" fill="${p.d}"/><ellipse cx="131" cy="65" rx="2.2" ry="5" fill="${p.d}"/>
    <path d="M117 74 L120 72 L123 74 L120 78Z" fill="${p.c}"/>
    <path d="M120 78 Q116 84 110 82 M120 78 Q124 84 130 82" fill="none" stroke="${p.c}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M78 64 L96 72 M76 78 L96 80 M162 64 L144 72 M164 78 L144 80" stroke="${p.c}" stroke-width="1.6" opacity=".6" stroke-linecap="round"/>
    <g fill="${p.c}"><circle cx="120" cy="38" r="5" fill="${p.d}" stroke="${p.c}" stroke-width="2"/><circle cx="120" cy="38" r="1.6"/><circle cx="58" cy="46" r="1.8"/><circle cx="190" cy="118" r="2.2"/><circle cx="62" cy="124" r="1.6"/></g>
    <path d="M110 104 l10 -4 10 4 -4 10 -6 6 -6 -6z" fill="${p.c}" opacity=".7"/>`,
};

export function artSvg(card) {
  const u = 'a' + (++artSeq);
  const p = card.palette;
  const draw = MOTIFS[card.motif] || MOTIFS.wisp;
  const rareish = card.rarity === 'sr' || card.rarity === 'ur' || card.rarity === 'sh';
  return `<svg class="art-svg" viewBox="0 0 240 160" role="img" aria-label="${card.name} illustration" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="${u}bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient>
      <radialGradient id="${u}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${p.c}" stop-opacity=".7"/><stop offset="1" stop-color="${p.c}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}b" cx=".34" cy=".26" r=".85"><stop offset="0" stop-color="${p.c}" stop-opacity=".95"/><stop offset=".45" stop-color="${p.m}"/><stop offset="1" stop-color="${p.d}"/></radialGradient>
      <linearGradient id="${u}v" x1="0" y1="0" x2="0" y2="1"><stop offset=".52" stop-color="${p.d}" stop-opacity="0"/><stop offset="1" stop-color="${p.d}" stop-opacity=".72"/></linearGradient>
    </defs>
    <rect width="240" height="160" fill="url(#${u}bg)"/>
    <circle cx="120" cy="80" r="92" fill="url(#${u}g)" opacity=".5"/>
    <ellipse cx="120" cy="86" rx="96" ry="46" fill="none" stroke="${p.c}" stroke-width="1" opacity="${rareish ? '.38' : '.22'}" stroke-dasharray="${rareish ? 'none' : '2 6'}" transform="rotate(-12 120 86)"/>
    ${rareish ? `<circle cx="120" cy="84" r="66" fill="none" stroke="${p.c}" stroke-width=".8" opacity=".3"/><path d="M120 8 l1.8 5.2 5.2 1.8 -5.2 1.8 -1.8 5.2 -1.8 -5.2 -5.2 -1.8 5.2 -1.8z" fill="${p.c}" opacity=".8"/>` : ''}
    ${stars(card.id, rareish ? 24 : 15, p.c)}
    <path d="M0 140 Q60 122 120 136 T240 128 V160 H0Z" fill="${p.d}" opacity=".62"/>
    <path d="M0 148 Q80 136 150 148 T240 142 V160 H0Z" fill="${p.d}" opacity=".75"/>
    ${draw(p, u)}
    <rect width="240" height="160" fill="url(#${u}v)"/>
  </svg>`;
}
