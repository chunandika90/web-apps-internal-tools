'use strict';

const ILLUSTRATIONS = {
  calendar: {
    label: 'Calendar',
    bg: '#e8eef8',
    draw() {
      const marked = ['0-1', '1-3', '2-0', '2-4', '3-2'];
      let cells = '';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
          const fill = marked.includes(`${r}-${c}`) ? '#f59e0b' : '#dbe4f3';
          cells += `<rect x="${290 + c * 42}" y="${170 + r * 46}" width="32" height="34" rx="4" fill="${fill}"/>`;
        }
      }
      return `<rect x="270" y="90" width="270" height="300" rx="14" fill="#fff"/>
        <rect x="270" y="90" width="270" height="56" rx="14" fill="#2563eb"/>
        <rect x="270" y="126" width="270" height="20" fill="#2563eb"/>
        <rect x="310" y="72" width="12" height="40" rx="6" fill="#1e3a8a"/>
        <rect x="488" y="72" width="12" height="40" rx="6" fill="#1e3a8a"/>
        ${cells}
        <g transform="rotate(24 600 250)"><rect x="588" y="130" width="24" height="200" rx="4" fill="#f59e0b"/>
        <rect x="588" y="130" width="24" height="26" rx="4" fill="#fbcfe8"/>
        <polygon points="588,330 612,330 600,356" fill="#f3d9b1"/><polygon points="595,346 605,346 600,356" fill="#1f2937"/></g>`;
    }
  },
  chart: {
    label: 'Chart',
    bg: '#e6f2ee',
    draw() {
      const bars = [90, 140, 120, 190, 230];
      const rects = bars.map((h, i) => `<rect x="${250 + i * 64}" y="${340 - h}" width="40" height="${h}" rx="4" fill="#0f766e"/>`).join('');
      return `<rect x="200" y="70" width="400" height="300" rx="12" fill="#fff"/>
        <rect x="230" y="340" width="340" height="4" fill="#cbd5e1"/>
        ${rects}
        <polyline points="270,230 334,190 398,205 462,140 526,100" fill="none" stroke="#e4572e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="526" cy="100" r="10" fill="#e4572e"/>
        <rect x="380" y="370" width="40" height="40" fill="#94a3b8"/>
        <rect x="330" y="404" width="140" height="10" rx="5" fill="#94a3b8"/>`;
    }
  },
  camera: {
    label: 'Phone camera',
    bg: '#f4ece1',
    draw() {
      return `<rect x="0" y="330" width="800" height="120" fill="#e7d9c4"/>
        <circle cx="610" cy="120" r="46" fill="#fde68a"/>
        <rect x="604" y="166" width="12" height="164" fill="#a8a29e"/>
        <rect x="430" y="210" width="130" height="120" rx="6" fill="#c08457"/>
        <rect x="430" y="210" width="130" height="26" rx="6" fill="#a16207"/>
        <rect x="485" y="210" width="20" height="120" fill="#e9c46a"/>
        <rect x="210" y="110" width="130" height="230" rx="18" fill="#1f2937"/>
        <rect x="222" y="132" width="106" height="186" rx="8" fill="#334155"/>
        <rect x="236" y="226" width="78" height="72" rx="4" fill="#c08457"/>
        <circle cx="275" cy="121" r="4" fill="#64748b"/>
        <rect x="265" y="340" width="20" height="60" fill="#475569"/>
        <rect x="225" y="396" width="100" height="10" rx="5" fill="#475569"/>`;
    }
  },
  megaphone: {
    label: 'Megaphone',
    bg: '#fbe9e4',
    draw() {
      return `<polygon points="250,200 430,120 430,330 250,250" fill="#e4572e"/>
        <rect x="200" y="196" width="60" height="58" rx="8" fill="#9a3412"/>
        <rect x="426" y="110" width="22" height="230" rx="8" fill="#9a3412"/>
        <rect x="270" y="250" width="26" height="80" rx="8" fill="#9a3412"/>
        <rect x="480" y="110" width="170" height="70" rx="16" fill="#fff"/>
        <polygon points="490,170 470,200 520,178" fill="#fff"/>
        <rect x="505" y="135" width="120" height="10" rx="5" fill="#fbcbbd"/>
        <rect x="505" y="155" width="80" height="10" rx="5" fill="#fbcbbd"/>
        <rect x="500" y="250" width="130" height="60" rx="16" fill="#fff"/>
        <rect x="522" y="275" width="86" height="10" rx="5" fill="#fbcbbd"/>`;
    }
  },
  coffee: {
    label: 'Coffee',
    bg: '#f4ece1',
    draw() {
      return `<rect x="0" y="340" width="800" height="110" fill="#e7d9c4"/>
        <ellipse cx="320" cy="340" rx="140" ry="22" fill="#fff"/>
        <path d="M220 200 h200 v90 a50 50 0 0 1 -50 50 h-100 a50 50 0 0 1 -50 -50 z" fill="#7c4a2d"/>
        <path d="M420 225 a40 40 0 0 1 0 80" fill="none" stroke="#7c4a2d" stroke-width="18"/>
        <ellipse cx="320" cy="200" rx="100" ry="14" fill="#a16207"/>
        <path d="M280 170 q-14 -24 0 -48 q14 -24 0 -48" fill="none" stroke="#c4b5a2" stroke-width="8" stroke-linecap="round"/>
        <path d="M340 170 q-14 -24 0 -48 q14 -24 0 -48" fill="none" stroke="#c4b5a2" stroke-width="8" stroke-linecap="round"/>
        <rect x="520" y="130" width="120" height="210" rx="16" fill="#1f2937"/>
        <rect x="532" y="150" width="96" height="100" rx="6" fill="#d6a77a"/>
        <rect x="532" y="262" width="80" height="10" rx="5" fill="#64748b"/>
        <rect x="532" y="282" width="60" height="10" rx="5" fill="#64748b"/>`;
    }
  },
  laptop: {
    label: 'Laptop',
    bg: '#e8eef8',
    draw() {
      return `<rect x="220" y="90" width="360" height="230" rx="14" fill="#1f2937"/>
        <rect x="238" y="108" width="324" height="194" rx="6" fill="#f8fafc"/>
        <rect x="256" y="126" width="140" height="80" rx="6" fill="#2563eb"/>
        <rect x="408" y="126" width="136" height="12" rx="6" fill="#cbd5e1"/>
        <rect x="408" y="148" width="100" height="12" rx="6" fill="#cbd5e1"/>
        <rect x="256" y="222" width="90" height="62" rx="6" fill="#f59e0b"/>
        <rect x="356" y="222" width="90" height="62" rx="6" fill="#0f766e"/>
        <rect x="456" y="222" width="88" height="62" rx="6" fill="#cbd5e1"/>
        <polygon points="180,320 620,320 650,356 150,356" fill="#94a3b8"/>
        <rect x="350" y="326" width="100" height="10" rx="5" fill="#64748b"/>`;
    }
  },
  video: {
    label: 'Short video',
    bg: '#dfe7e2',
    draw() {
      return `<rect x="320" y="60" width="160" height="300" rx="20" fill="#1f2937"/>
        <rect x="334" y="80" width="132" height="240" rx="8" fill="#0f766e"/>
        <circle cx="400" cy="200" r="34" fill="#fff"/>
        <polygon points="390,182 390,218 420,200" fill="#0f766e"/>
        <rect x="346" y="290" width="108" height="8" rx="4" fill="#99f6e4"/>
        <rect x="346" y="290" width="48" height="8" rx="4" fill="#fff"/>
        <rect x="160" y="380" width="480" height="30" rx="6" fill="#fff"/>
        <rect x="170" y="388" width="110" height="14" rx="4" fill="#f59e0b"/>
        <rect x="288" y="388" width="160" height="14" rx="4" fill="#0f766e"/>
        <rect x="456" y="388" width="90" height="14" rx="4" fill="#e4572e"/>`;
    }
  },
  chat: {
    label: 'Chat',
    bg: '#e6f2ee',
    draw() {
      return `<rect x="190" y="100" width="280" height="120" rx="24" fill="#fff"/>
        <polygon points="230,212 210,262 280,218" fill="#fff"/>
        <rect x="222" y="134" width="200" height="14" rx="7" fill="#cbd5e1"/>
        <rect x="222" y="164" width="140" height="14" rx="7" fill="#cbd5e1"/>
        <rect x="350" y="250" width="260" height="100" rx="24" fill="#0f766e"/>
        <polygon points="570,342 600,390 530,348" fill="#0f766e"/>
        <circle cx="430" cy="300" r="12" fill="#fff"/>
        <circle cx="480" cy="300" r="12" fill="#fff"/>
        <circle cx="530" cy="300" r="12" fill="#fff"/>`;
    }
  },
  box: {
    label: 'Parcel',
    bg: '#f4ece1',
    draw() {
      return `<rect x="0" y="360" width="800" height="90" fill="#e7d9c4"/>
        <polygon points="400,110 560,170 400,230 240,170" fill="#e0b07a"/>
        <polygon points="240,170 400,230 400,380 240,320" fill="#c08457"/>
        <polygon points="560,170 400,230 400,380 560,320" fill="#a16207"/>
        <polygon points="330,144 490,204 470,212 310,152" fill="#f3e5c8"/>
        <polygon points="430,262 530,224 530,264 430,302" fill="#fff"/>
        <polygon points="444,272 512,246 512,254 444,280" fill="#94a3b8"/>`;
    }
  },
  target: {
    label: 'Target',
    bg: '#fbe9e4',
    draw() {
      return `<circle cx="360" cy="225" r="150" fill="#fff"/>
        <circle cx="360" cy="225" r="112" fill="#e4572e"/>
        <circle cx="360" cy="225" r="76" fill="#fff"/>
        <circle cx="360" cy="225" r="40" fill="#e4572e"/>
        <line x1="364" y1="221" x2="600" y2="80" stroke="#1f2937" stroke-width="8" stroke-linecap="round"/>
        <polygon points="590,70 640,52 620,100" fill="#1f2937"/>
        <polygon points="360,225 384,200 392,224" fill="#1f2937"/>`;
    }
  }
};

const ILLUSTRATION_KEYS = Object.keys(ILLUSTRATIONS);

function illustration(key, alt, className = '') {
  const item = ILLUSTRATIONS[key] || ILLUSTRATIONS.laptop;
  const label = alt ? `role="img" aria-label="${esc(alt)}"` : 'aria-hidden="true"';
  return `<svg class="${className}" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" ${label} focusable="false"><rect width="800" height="450" fill="${item.bg}"/>${item.draw()}</svg>`;
}
