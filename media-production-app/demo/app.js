'use strict';

const STORE_KEY = 'mpdemo.v1';
const DATA_VERSION = 1;
const WORDS_PER_SECOND = 2.5;
const LIPSYNC_PER_SEC = 0.02;
const MONTH = { year: 2026, month: 11, label: 'December 2026' };
const MONTH_MIN = '2026-12-01';
const MONTH_MAX = '2026-12-31';

const MODELS = {
  'still-fast': { name: 'Still Fast', type: 'image', perImage: 0.003, eta: [10, 35] },
  'still-hd': { name: 'Still HD', type: 'image', perImage: 0.04, eta: [30, 70] },
  'motion-s': { name: 'Motion S', type: 'video', perSec: 0.06, base: 60 },
  'motion-pro': { name: 'Motion Pro', type: 'video', perSec: 0.14, base: 120 },
};

const PRESETS = [
  { id: 'p-own', name: 'No preset', cat: 'Basic', motif: 'blank', bg: '#1b2030', video: 'motion-s', image: 'still-fast', desc: 'Pick a character and write your own prompt. Nothing else is added.' },
  { id: 'p-ugc', name: 'UGC product review', cat: 'UGC', motif: 'phone', bg: '#2a2320', video: 'motion-s', image: 'still-fast', desc: 'Selfie-style clip of a person holding a product to the camera.' },
  { id: 'p-talk', name: 'Talking head', cat: 'People', motif: 'person', bg: '#1e2535', video: 'motion-s', image: 'still-fast', desc: 'One person at a desk, speaking straight to the camera.' },
  { id: 'p-street', name: 'Street interview', cat: 'People', motif: 'mic', bg: '#22262b', video: 'motion-pro', image: 'still-fast', desc: 'Handheld microphone on a busy sidewalk in late afternoon.' },
  { id: 'p-podcast', name: 'Podcast clip', cat: 'People', motif: 'podcast', bg: '#262222', video: 'motion-pro', image: 'still-hd', desc: 'Two hosts at a wooden table, each with a microphone.' },
  { id: 'p-product', name: 'Product on table', cat: 'Product', motif: 'bottle', bg: '#1f2a26', video: 'motion-s', image: 'still-hd', desc: 'Slow turn of one product on a plain surface with soft light.' },
  { id: 'p-unbox', name: 'Unboxing', cat: 'Product', motif: 'box', bg: '#28241d', video: 'motion-s', image: 'still-fast', desc: 'Two hands open a parcel on a desk, top-down shot.' },
  { id: 'p-chef', name: 'Chef in action', cat: 'Food', motif: 'pan', bg: '#2b211c', video: 'motion-s', image: 'still-fast', desc: 'Close shot of a pan over the flame while the cook talks.' },
  { id: 'p-coffee', name: 'Coffee pour', cat: 'Food', motif: 'cup', bg: '#241f1b', video: 'motion-s', image: 'still-fast', desc: 'Milk poured into a cup at a home coffee bar.' },
  { id: 'p-fitness', name: 'Workout tip', cat: 'Fitness', motif: 'dumbbell', bg: '#1d2629', video: 'motion-s', image: 'still-fast', desc: 'A coach shows one move in a small gym, full body in frame.' },
  { id: 'p-team', name: 'Team at work', cat: 'Business', motif: 'board', bg: '#1f2430', video: 'motion-pro', image: 'still-fast', desc: 'A small team talks around a whiteboard in a bright office.' },
  { id: 'p-travel', name: 'Travel vlog', cat: 'Travel', motif: 'mountain', bg: '#1c2530', video: 'motion-s', image: 'still-hd', desc: 'Camera at arm length on a hill trail with a wide view.' },
];
const PRESET_CATS = ['All', 'UGC', 'People', 'Product', 'Food', 'Fitness', 'Business', 'Travel'];

const LANGS = ['English', 'Spanish', 'French', 'German', 'Indonesian', 'Portuguese'];
const ASPECTS = { video: ['9:16', '1:1', '16:9'], image: ['4:5', '1:1', '9:16', '16:9'] };
const LENGTHS = [4, 6, 8, 10, 15];
const COLORS = ['#b85c38', '#8a6d3b', '#3f7d6e', '#4b6aa8', '#6b7a3f', '#a14f4f'];
const STATUSES = [
  { id: 'planned', label: 'Planned' },
  { id: 'generating', label: 'Generating' },
  { id: 'generated', label: 'Generated' },
  { id: 'posted', label: 'Posted' },
];
const ROUTES = ['studio', 'characters', 'dialogues', 'calendar', 'library', 'costs'];

/* ---------- helpers ---------- */

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

let idCounter = 0;
function uid(prefix) {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}${idCounter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function money(n) {
  return n < 0.01 && n > 0 ? `$${n.toFixed(3)}` : `$${n.toFixed(2)}`;
}

function wordCount(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  return words.length;
}

function estSeconds(text) {
  const words = wordCount(text);
  return words ? Math.ceil(words / WORDS_PER_SECOND) : 0;
}

function parseDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function isoDay(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

function fmtDay(iso) {
  return parseDay(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

function fmtStamp(iso) {
  const d = new Date(iso);
  return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
}

function initials(name) {
  return String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
}

const findPreset = (id) => PRESETS.find((p) => p.id === id) || PRESETS[0];
const findChar = (id) => db.characters.find((c) => c.id === id);
const findDialogue = (id) => db.dialogues.find((d) => d.id === id);
const findSlot = (id) => db.slots.find((s) => s.id === id);

/* ---------- pricing ---------- */

function quote({ type, model, seconds, count, hasDialogue }) {
  const m = MODELS[model];
  if (type === 'image') {
    const n = count || 1;
    return {
      price: m.perImage * n,
      lines: [[`${n} image${n > 1 ? 's' : ''} × ${money(m.perImage)}`, money(m.perImage * n)]],
      eta: `about ${m.eta[0]}–${m.eta[1]} s`,
    };
  }
  const lines = [[`${seconds} s × ${money(m.perSec)} (${m.name})`, money(seconds * m.perSec)]];
  let price = seconds * m.perSec;
  if (hasDialogue) {
    lines.push([`Lip-sync ${seconds} s × ${money(LIPSYNC_PER_SEC)}`, money(seconds * LIPSYNC_PER_SEC)]);
    price += seconds * LIPSYNC_PER_SEC;
  }
  const low = Math.round((m.base + seconds * 10) / 60);
  return { price, lines, eta: `about ${low}–${Math.round(low * 1.6) + 1} min` };
}

function presetFrom(preset, type) {
  return quote({ type, model: preset[type], seconds: LENGTHS[0], count: 1, hasDialogue: false }).price;
}

/* ---------- thumbnails ---------- */

const INK = '#8d97ab';
const DIM = '#3b455c';
const PALE = '#d9dee8';
const ORANGE = '#ff7a3d';

function figure(cx, s = 1) {
  return `<circle cx="${cx}" cy="${52 - (1 - s) * 6}" r="${12 * s}" fill="${INK}"/>`
    + `<path d="M${cx - 24 * s} 102 Q${cx - 24 * s} ${70 - (1 - s) * 4} ${cx} ${70 - (1 - s) * 4} Q${cx + 24 * s} ${70 - (1 - s) * 4} ${cx + 24 * s} 102 Z" fill="${DIM}"/>`;
}

const MOTIFS = {
  blank: () => `<rect x="38" y="28" width="84" height="64" rx="6" fill="none" stroke="${INK}" stroke-dasharray="4 4"/><text x="80" y="64" text-anchor="middle" font-size="10" fill="${INK}" font-family="sans-serif">Own prompt</text>`,
  person: () => `${figure(80)}<rect x="0" y="100" width="160" height="20" fill="#2b3346"/>`,
  phone: () => `<circle cx="122" cy="40" r="15" fill="none" stroke="${DIM}" stroke-width="4"/>${figure(72)}<rect x="94" y="62" width="16" height="28" rx="3" fill="${PALE}"/><circle cx="102" cy="68" r="2.5" fill="${ORANGE}"/>`,
  mic: () => `<rect x="8" y="30" width="22" height="72" fill="#2b3240"/><rect x="132" y="20" width="22" height="82" fill="#2b3240"/>${figure(80)}<line x1="104" y1="100" x2="104" y2="72" stroke="${INK}" stroke-width="3"/><circle cx="104" cy="68" r="6" fill="${ORANGE}"/>`,
  podcast: () => `${figure(48, 0.8)}${figure(112, 0.8)}<rect x="10" y="96" width="140" height="10" rx="2" fill="#4a3a2e"/><line x1="66" y1="96" x2="66" y2="78" stroke="${INK}" stroke-width="2"/><circle cx="66" cy="75" r="4" fill="${ORANGE}"/><line x1="94" y1="96" x2="94" y2="78" stroke="${INK}" stroke-width="2"/><circle cx="94" cy="75" r="4" fill="${ORANGE}"/>`,
  bottle: () => `<rect x="0" y="96" width="160" height="24" fill="#2a3a33"/><rect x="68" y="40" width="24" height="58" rx="7" fill="${PALE}"/><rect x="73" y="28" width="14" height="14" rx="2" fill="${ORANGE}"/><rect x="68" y="60" width="24" height="16" fill="${INK}"/>`,
  box: () => `<rect x="0" y="92" width="160" height="28" fill="#3a3226"/><path d="M50 60 L80 50 L110 60 L110 94 L80 104 L50 94 Z" fill="#a07a4c"/><path d="M50 60 L80 70 L110 60 L80 50 Z" fill="#c4975f"/><path d="M80 70 L80 104" stroke="#7d5e39" stroke-width="2"/><circle cx="36" cy="66" r="9" fill="${INK}"/><circle cx="124" cy="66" r="9" fill="${INK}"/>`,
  pan: () => `<path d="M64 38 q6 -8 0 -16 M80 36 q6 -8 0 -16 M96 38 q6 -8 0 -16" stroke="${INK}" stroke-width="2" fill="none"/><ellipse cx="80" cy="66" rx="40" ry="11" fill="${DIM}"/><ellipse cx="80" cy="63" rx="34" ry="7" fill="#e3c27a"/><rect x="118" y="61" width="34" height="7" rx="3" fill="${INK}"/><path d="M62 92 l6 -14 l6 14 Z M77 92 l6 -16 l6 16 Z M92 92 l6 -14 l6 14 Z" fill="${ORANGE}"/><rect x="40" y="92" width="80" height="6" fill="#2b3346"/>`,
  cup: () => `<line x1="80" y1="14" x2="80" y2="58" stroke="${PALE}" stroke-width="4"/><path d="M54 58 h52 v26 a16 16 0 0 1 -16 16 h-20 a16 16 0 0 1 -16 -16 Z" fill="${PALE}"/><path d="M106 66 h8 a8 8 0 0 1 0 16 h-8" stroke="${PALE}" stroke-width="4" fill="none"/><ellipse cx="80" cy="60" rx="24" ry="4" fill="#9a6a44"/><rect x="30" y="100" width="100" height="6" rx="3" fill="${DIM}"/>`,
  dumbbell: () => `${figure(80, 0.9)}<rect x="34" y="66" width="92" height="5" fill="${INK}"/><rect x="26" y="56" width="10" height="26" rx="2" fill="${ORANGE}"/><rect x="124" y="56" width="10" height="26" rx="2" fill="${ORANGE}"/><rect x="0" y="102" width="160" height="18" fill="#26303a"/>`,
  board: () => `<rect x="28" y="18" width="104" height="58" rx="3" fill="${PALE}"/><path d="M40 34 h50 M40 46 h70 M40 58 h40" stroke="${INK}" stroke-width="3"/><circle cx="114" cy="58" r="6" fill="${ORANGE}"/><circle cx="44" cy="92" r="9" fill="${INK}"/><circle cx="80" cy="94" r="9" fill="${INK}"/><circle cx="116" cy="92" r="9" fill="${INK}"/><rect x="28" y="102" width="104" height="18" fill="${DIM}"/>`,
  mountain: () => `<circle cx="120" cy="34" r="12" fill="${ORANGE}"/><path d="M0 104 L46 46 L78 82 L104 58 L160 104 Z" fill="${DIM}"/><path d="M0 120 L0 98 L60 86 L160 100 L160 120 Z" fill="#2c3a33"/>`,
  photo: () => `<rect x="40" y="26" width="80" height="64" rx="4" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="62" cy="46" r="7" fill="${ORANGE}"/><path d="M44 86 L70 62 L86 76 L98 66 L116 86 Z" fill="${INK}"/>`,
};

function thumbSvg(motif, bg, extra = '') {
  return `<svg class="thumb" viewBox="0 0 160 120" style="background:${bg}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${MOTIFS[motif]()}${extra}</svg>`;
}

function libThumb(item) {
  const preset = findPreset(item.presetId);
  const overlay = item.type === 'video'
    ? `<rect x="6" y="100" width="34" height="14" rx="3" fill="#0d0f14" opacity=".85"/><text x="23" y="110" text-anchor="middle" font-size="9" fill="#e9ecf2" font-family="sans-serif">${item.seconds} s</text><circle cx="146" cy="14" r="8" fill="#0d0f14" opacity=".85"/><path d="M143 10 L151 14 L143 18 Z" fill="#e9ecf2"/>`
    : `<rect x="6" y="100" width="40" height="14" rx="3" fill="#0d0f14" opacity=".85"/><text x="26" y="110" text-anchor="middle" font-size="9" fill="#e9ecf2" font-family="sans-serif">${esc(item.aspect)}</text>`;
  return thumbSvg(preset.motif, preset.bg, overlay);
}

/* ---------- seed data ---------- */

function seedData() {
  const characters = [
    { id: 'c-lina', name: 'Chef Lina', niche: 'Home cooking', voice: 'Warm, mid-pitch', personality: 'Warm, quick, loves shortcuts', color: COLORS[0] },
    { id: 'c-tom', name: 'Barista Tom', niche: 'Coffee at home', voice: 'Low and calm', personality: 'Calm, dry humour', color: COLORS[1] },
    { id: 'c-maya', name: 'Coach Maya', niche: 'Short workouts', voice: 'Clear, upbeat', personality: 'Energetic, direct', color: COLORS[2] },
  ];
  const base = Date.UTC(2026, 10, 28, 9, 0);
  const dialogues = [
    { id: 'd-foam', title: 'Milk foam basics', charId: 'c-tom', lang: 'English', text: 'Cold milk, cold jug. Stop stretching before it doubles in size.' },
    { id: 'd-rice', title: 'Leftover rice', charId: 'c-lina', lang: 'English', text: 'Day-old rice fries better. Break it up cold, then use high heat.' },
    { id: 'd-stretch', title: 'Desk stretch', charId: 'c-maya', lang: 'English', text: 'Stand up. Hands on the desk, step back, and let your back go long for ten seconds.' },
    { id: 'd-pour', title: 'Pour-over myth', charId: 'c-tom', lang: 'English', text: 'You do not need a fancy kettle. Pour slow, in small circles, and taste.' },
    { id: 'd-breakfast', title: '5-minute breakfast', charId: 'c-lina', lang: 'English', text: 'Short on time. Give me five minutes. Eggs, toast and a handful of greens.' },
  ].map((d, i) => ({ ...d, updatedAt: new Date(base + i * 3600e3).toISOString() }));

  const topics = {
    'c-lina': ['5-minute breakfast', 'Leftover rice fix', 'One-pan pasta', 'Knife grip basics', 'Crispy fried egg', 'Batch-cook Sunday', 'Three-ingredient soup', 'Lunchbox ideas', 'Fast tomato sauce', 'Toast five ways', 'Herb storage'],
    'c-tom': ['Milk foam basics', 'Pour-over myth', 'Cold brew at home', 'Grind size guide', 'Clean your grinder', 'Iced latte ratio', 'Bean storage', 'Tasting notes 101', 'Moka pot tips', 'Water matters'],
    'c-maya': ['Desk stretch', 'Two-minute warm-up', 'Stairs workout', 'Posture check', 'Wrist relief', 'Wall sit challenge', 'Breathing reset', 'Hip opener', 'Walk break', 'Plank form'],
  };
  const setup = {
    'c-lina': { time: '09:00', preset: 'p-chef', dialogues: ['d-breakfast', 'd-rice'], tags: '#cooking #quickmeals' },
    'c-tom': { time: '12:00', preset: 'p-coffee', dialogues: ['d-foam', 'd-pour'], tags: '#coffee #homebarista' },
    'c-maya': { time: '18:00', preset: 'p-fitness', dialogues: ['d-stretch'], tags: '#fitness #deskbreak' },
  };
  const plan = [
    [1, ['c-lina', 'c-tom', 'c-maya']], [2, ['c-lina', 'c-tom']], [3, ['c-lina', 'c-maya']], [4, ['c-tom', 'c-maya']],
    [5, ['c-lina', 'c-tom', 'c-maya']], [8, ['c-tom', 'c-maya']], [9, ['c-lina', 'c-tom', 'c-maya']], [10, ['c-lina', 'c-tom']],
    [11, ['c-lina', 'c-maya']], [12, ['c-tom', 'c-maya']], [15, ['c-lina', 'c-maya']], [16, ['c-tom', 'c-maya']],
    [17, ['c-lina', 'c-tom', 'c-maya']],
  ];
  const used = { 'c-lina': 0, 'c-tom': 0, 'c-maya': 0 };
  const slots = [];
  const library = [];
  const costs = [];
  plan.forEach(([day, chars]) => {
    chars.forEach((charId) => {
      const s = setup[charId];
      const n = used[charId]++;
      const title = topics[charId][n % topics[charId].length];
      let status = 'planned';
      if (day === 1) status = 'posted';
      else if (day === 2 || (day === 3 && charId === 'c-lina')) status = 'generated';
      else if (day === 3) status = 'generating';
      const slot = {
        id: `s-${day}-${charId}`,
        date: `2026-12-${String(day).padStart(2, '0')}`,
        time: s.time,
        charId,
        dialogueId: n % 4 === 3 ? '' : s.dialogues[n % s.dialogues.length],
        presetId: s.preset,
        seconds: 8,
        title,
        caption: n % 5 === 4 ? '' : `${title}. Save this for later.`,
        hashtags: s.tags,
        status,
        libraryId: '',
      };
      if (status === 'posted' || status === 'generated') {
        const at = new Date(Date.UTC(2026, 10, 24 + day, 7, 30 + slots.length)).toISOString();
        const model = findPreset(slot.presetId).video;
        const q = quote({ type: 'video', model, seconds: slot.seconds, hasDialogue: !!slot.dialogueId });
        const item = { id: `l-${slot.id}`, type: 'video', title, presetId: slot.presetId, charId, dialogueId: slot.dialogueId, seconds: slot.seconds, count: 1, aspect: '9:16', model, price: q.price, at, source: 'Calendar' };
        library.push(item);
        costs.push({ id: `k-${slot.id}`, at, title, type: 'video', model, units: `${slot.seconds} s`, price: q.price, source: 'Calendar' });
        slot.libraryId = item.id;
        if (status === 'posted') slot.postedAt = at;
      }
      slots.push(slot);
    });
  });
  const extras = [
    { id: 'l-x1', type: 'image', title: 'Spice jar on oak table', presetId: 'p-product', charId: '', dialogueId: '', seconds: 0, count: 2, aspect: '4:5', model: 'still-hd', at: '2026-11-27T10:12:00.000Z' },
    { id: 'l-x2', type: 'video', title: 'Grinder review', presetId: 'p-ugc', charId: 'c-tom', dialogueId: 'd-pour', seconds: 6, count: 1, aspect: '9:16', model: 'motion-s', at: '2026-11-28T14:40:00.000Z' },
    { id: 'l-x3', type: 'image', title: 'Trail morning cover', presetId: 'p-travel', charId: 'c-maya', dialogueId: '', seconds: 0, count: 1, aspect: '1:1', model: 'still-hd', at: '2026-11-29T08:05:00.000Z' },
  ];
  extras.forEach((x) => {
    const q = quote({ type: x.type, model: x.model, seconds: x.seconds, count: x.count, hasDialogue: !!x.dialogueId });
    library.push({ ...x, price: q.price, source: 'Studio' });
    costs.push({ id: `k-${x.id}`, at: x.at, title: x.title, type: x.type, model: x.model, units: x.type === 'video' ? `${x.seconds} s` : `${x.count} img`, price: q.price, source: 'Studio' });
  });
  return { v: DATA_VERSION, characters, dialogues, slots, library, costs };
}

function isValidData(d) {
  return d && d.v === DATA_VERSION
    && ['characters', 'dialogues', 'slots', 'library', 'costs'].every((k) => Array.isArray(d[k]));
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (isValidData(parsed)) return parsed;
  } catch (err) {
    console.warn('Stored demo data was unreadable. Using seed data.', err);
  }
  return seedData();
}

let db = loadData();

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  } catch (err) {
    toast('Could not save in this browser. Changes last until reload.');
  }
}

/* ---------- ui state ---------- */

function freshUi() {
  return {
    studio: { step: 'home', type: 'video', cat: 'All', q: '' },
    form: null,
    dlg: { q: '', lang: 'All' },
    cal: { charId: 'all', draft: null, error: '' },
    lib: { type: 'all' },
    modal: null,
    armed: '',
    toast: '',
  };
}

let ui = freshUi();
const jobs = [];
let armTimer = 0;
let toastTimer = 0;

function route() {
  const r = location.hash.replace(/^#\/?/, '');
  return ROUTES.includes(r) ? r : 'studio';
}

function toast(msg) {
  ui.toast = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { ui.toast = ''; render(); }, 2600);
  render();
}

function arm(key) {
  ui.armed = key;
  clearTimeout(armTimer);
  armTimer = setTimeout(() => { ui.armed = ''; render(); }, 3000);
}

function armedButton(key, label, act, attrs = '') {
  const on = ui.armed === key;
  return `<button class="btn btn-sm btn-danger${on ? ' armed' : ''}" data-act="${act}" ${attrs}>${on ? 'Click again to confirm' : label}</button>`;
}

/* ---------- jobs ---------- */

function startJob(spec) {
  const job = { id: uid('j'), ...spec, status: 'queued', progress: 0, startedAt: Date.now() };
  jobs.unshift(job);
  const total = 2600 + (spec.type === 'video' ? spec.seconds * 150 : 0);
  job.timeout = setTimeout(() => {
    job.status = 'rendering';
    render();
    const t0 = Date.now();
    job.interval = setInterval(() => {
      job.progress = Math.min(100, Math.round(((Date.now() - t0) / total) * 100));
      updateJobDom(job);
      if (job.progress >= 100) {
        clearInterval(job.interval);
        finishJob(job);
      }
    }, 150);
  }, 900);
  return job;
}

function finishJob(job) {
  const at = new Date().toISOString();
  const item = {
    id: uid('l'), type: job.type, title: job.title, presetId: job.presetId, charId: job.charId,
    dialogueId: job.dialogueId, seconds: job.seconds, count: job.count, aspect: job.aspect,
    model: job.model, price: job.price, at, source: job.source,
  };
  db.library.unshift(item);
  db.costs.unshift({
    id: uid('k'), at, title: job.title, type: job.type, model: job.model,
    units: job.type === 'video' ? `${job.seconds} s` : `${job.count} img`, price: job.price, source: job.source,
  });
  if (job.slotId) {
    const slot = findSlot(job.slotId);
    if (slot && slot.status === 'generating') {
      slot.status = 'generated';
      slot.libraryId = item.id;
    }
    if (ui.cal.draft && ui.cal.draft.id === job.slotId) {
      ui.cal.draft.status = 'generated';
      ui.cal.draft.libraryId = item.id;
    }
  }
  job.status = 'done';
  job.progress = 100;
  job.itemId = item.id;
  save();
  toast(`Render done: ${job.title}. Added to Library.`);
}

function stopAllJobs() {
  jobs.forEach((j) => { clearTimeout(j.timeout); clearInterval(j.interval); });
  jobs.length = 0;
}

function jobLabel(job) {
  if (job.status === 'queued') return 'Queued';
  if (job.status === 'rendering') return `Rendering ${job.progress}%`;
  return 'Done';
}

function updateJobDom(job) {
  document.querySelectorAll(`[data-job-bar="${job.id}"]`).forEach((el) => { el.style.width = `${job.progress}%`; });
  document.querySelectorAll(`[data-job-label="${job.id}"]`).forEach((el) => { el.textContent = jobLabel(job); });
}

function jobRow(job) {
  return `<div class="job">
    <div class="job-head"><b>${esc(job.title)}</b><span class="muted" data-job-label="${job.id}">${jobLabel(job)}</span></div>
    <div class="bar${job.status === 'done' ? ' done' : ''}"><i data-job-bar="${job.id}" style="width:${job.progress}%"></i></div>
    <div class="job-head muted"><span>${job.type === 'video' ? 'Video' : 'Image'} · ${esc(MODELS[job.model].name)} · ${money(job.price)}</span>${job.status === 'done' ? '<a href="#/library">Open in Library</a>' : ''}</div>
  </div>`;
}

function slotJobSpec(slot) {
  const preset = findPreset(slot.presetId);
  const model = preset.video;
  const q = quote({ type: 'video', model, seconds: slot.seconds, hasDialogue: !!slot.dialogueId });
  return {
    type: 'video', title: slot.title, presetId: preset.id, charId: slot.charId, dialogueId: slot.dialogueId,
    seconds: slot.seconds, count: 1, aspect: '9:16', model, price: q.price, source: 'Calendar', slotId: slot.id,
  };
}

function resumeSlotJobs() {
  db.slots.filter((s) => s.status === 'generating').forEach((s) => startJob(slotJobSpec(s)));
}

/* ---------- icons ---------- */

const ICONS = {
  studio: '<path d="M5 4l10 6-10 6z" fill="currentColor"/>',
  characters: '<circle cx="10" cy="7" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 17c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  dialogues: '<path d="M3 4h14v9H8l-4 3v-3H3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  calendar: '<rect x="3" y="4.5" width="14" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 8.5h14M7 2.5v4M13 2.5v4" stroke="currentColor" stroke-width="1.6"/>',
  library: '<rect x="3" y="3" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="11" y="3" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3" y="11" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="11" y="11" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  costs: '<path d="M4 16V9M8 16V5M12 16v-5M16 16V7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
};

function icon(name) {
  return `<svg viewBox="0 0 20 20" aria-hidden="true">${ICONS[name]}</svg>`;
}

function avatar(char, size = '') {
  if (!char) return `<span class="avatar ${size}" style="background:#2a3142">–</span>`;
  return `<span class="avatar ${size}" style="background:${esc(char.color)}">${esc(initials(char.name))}</span>`;
}

/* ---------- sidebar ---------- */

function renderSide(current) {
  const spend = db.costs.reduce((s, c) => s + c.price, 0);
  const running = jobs.filter((j) => j.status !== 'done').length;
  const item = (id, label, count) => `<a class="nav-item${current === id ? ' active' : ''}" href="#/${id}" data-nav="${id}">${icon(id)}<span>${label}</span>${count != null ? `<span class="nav-count">${count}</span>` : ''}</a>`;
  return `<aside class="side">
    <div class="brand"><div class="brand-mark">M</div><div><div class="brand-name">Media Studio</div><div class="brand-sub">Content production</div></div></div>
    <nav class="nav-group" aria-label="Create">
      <div class="nav-label">Create</div>
      ${item('studio', 'Studio')}
      ${item('characters', 'Characters', db.characters.length)}
      ${item('dialogues', 'Dialogues', db.dialogues.length)}
      ${item('calendar', 'Calendar', db.slots.length)}
    </nav>
    <nav class="nav-group" aria-label="Manage">
      <div class="nav-label">Manage</div>
      ${item('library', 'Library', db.library.length)}
      ${item('costs', 'Costs')}
    </nav>
    <div class="side-foot">
      ${running ? `<div class="side-jobs">${running} render${running > 1 ? 's' : ''} running</div>` : ''}
      <div class="side-stat"><span class="label">Spend, all jobs</span><span class="value">${money(spend)}</span></div>
      <div class="side-note">Demo data lives in this browser only.</div>
      <button class="btn btn-sm btn-block${ui.armed === 'reset' ? ' btn-danger armed' : ''}" data-act="reset">${ui.armed === 'reset' ? 'Click again to reset' : 'Reset demo data'}</button>
    </div>
  </aside>`;
}

/* ---------- studio ---------- */

function newForm(type, presetId) {
  const preset = findPreset(presetId);
  return { type, presetId, charId: db.characters[0]?.id || '', dialogueId: '', seconds: 6, count: 1, aspect: ASPECTS[type][0], model: preset[type], title: '' };
}

function renderStudio() {
  const s = ui.studio;
  if (s.step === 'gallery') return renderGallery();
  if (s.step === 'form' && ui.form) return renderStudioForm();
  const card = (type, title, text, motif, bg) => {
    const from = Math.min(...PRESETS.map((p) => presetFrom(p, type)));
    const eta = type === 'image' ? quote({ type, model: 'still-fast', count: 1 }).eta : quote({ type, model: 'motion-s', seconds: 4 }).eta;
    return `<button class="type-card" data-act="pick-type" data-type="${type}">
      ${thumbSvg(motif, bg)}
      <div class="type-card-body"><h2>${title}</h2><p>${text}</p>
      <div class="row"><span class="badge">from ${money(from)}</span><span class="badge">Ready in ${eta}</span></div></div>
    </button>`;
  };
  const recent = db.library.slice(0, 4);
  return `<div class="page">
    <div class="page-head"><div><h1>Start a new render</h1><p>Pick a type, then a preset. You see the price and wait time before you press Generate.</p></div>
    <div class="demo-note"><b>Demo</b> Renders are simulated. No model is called and nothing is charged.</div></div>
    <div class="type-cards">
      ${card('image', 'Image', 'Photo, poster or product shot. Add a character and a dialogue line for the caption.', 'photo', '#1f2a26')}
      ${card('video', 'Video', 'A short clip from a preset. Add a character and a dialogue, then pick length and size.', 'phone', '#2a2320')}
    </div>
    ${jobs.length ? `<div class="section-title"><h2>Jobs in this session</h2></div><div class="card">${jobs.map(jobRow).join('')}</div>` : ''}
    <div class="section-title"><h2>Recent renders</h2><a href="#/library">All in Library</a></div>
    ${recent.length ? `<div class="lib-grid">${recent.map(libCard).join('')}</div>` : '<div class="empty">Nothing rendered yet.</div>'}
  </div>`;
}

function renderGallery() {
  const s = ui.studio;
  const q = s.q.trim().toLowerCase();
  const list = PRESETS.filter((p) => (s.cat === 'All' || p.cat === s.cat)
    && (!q || `${p.name} ${p.desc} ${p.cat}`.toLowerCase().includes(q)));
  return `<div class="page">
    <div class="page-head"><div class="row"><button class="btn" data-act="studio-home">Back</button><h1>Pick a starting point for your ${s.type}</h1></div>
    <div class="demo-note"><b>Demo</b> Renders are simulated.</div></div>
    <div class="gallery-tools"><input id="preset-search" class="input" type="search" placeholder="Search presets" value="${esc(s.q)}" data-bind="studio.q" aria-label="Search presets">
    <span class="muted">${list.length} of ${PRESETS.length} presets</span></div>
    <div class="chips" style="margin-bottom:16px">${PRESET_CATS.map((c) => `<button class="chip${s.cat === c ? ' active' : ''}" data-act="preset-cat" data-cat="${c}">${c}</button>`).join('')}</div>
    ${list.length ? `<div class="preset-grid">${list.map((p) => `<button class="preset" data-act="pick-preset" data-id="${p.id}">
      ${thumbSvg(p.motif, p.bg)}
      <div class="preset-body"><h3>${esc(p.name)}</h3><div class="desc">${esc(p.desc)}</div>
      <div class="preset-meta"><span class="muted">${esc(p.cat)}</span><span class="price">from ${money(presetFrom(p, s.type))}</span></div></div>
    </button>`).join('')}</div>` : '<div class="empty">No preset matches this search.</div>'}
  </div>`;
}

function formQuote(f) {
  const d = findDialogue(f.dialogueId);
  return quote({ type: f.type, model: f.model, seconds: f.seconds, count: f.count, hasDialogue: f.type === 'video' && !!d });
}

function renderStudioForm() {
  const f = ui.form;
  const preset = findPreset(f.presetId);
  const d = findDialogue(f.dialogueId);
  const q = formQuote(f);
  const need = d ? estSeconds(d.text) : 0;
  const models = Object.entries(MODELS).filter(([, m]) => m.type === f.type);
  const myJobs = jobs.filter((j) => j.source === 'Studio');
  return `<div class="page">
    <div class="page-head"><div class="row"><button class="btn" data-act="studio-gallery">Back to presets</button><h1>New ${f.type}</h1></div>
    <div class="demo-note"><b>Demo</b> Renders are simulated. No model is called and nothing is charged.</div></div>
    <div class="studio-form">
      <div class="card card-pad stack">
        <div class="preset-pick">${thumbSvg(preset.motif, preset.bg)}<div><h3>${esc(preset.name)}</h3><div class="muted">${esc(preset.desc)}</div></div></div>
        <label class="field"><span>Title</span><input id="f-title" class="input" value="${esc(f.title)}" placeholder="${esc(preset.name)}" data-bind="form.title"></label>
        <div class="grid-2">
          <label class="field"><span>Character</span><select id="f-char" class="select" data-bind="form.charId">
            <option value="">No character</option>
            ${db.characters.map((c) => `<option value="${c.id}"${c.id === f.charId ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}
          </select></label>
          <label class="field"><span>Dialogue</span><select id="f-dialogue" class="select" data-bind="form.dialogueId">
            <option value="">No dialogue</option>
            ${db.dialogues.map((x) => `<option value="${x.id}"${x.id === f.dialogueId ? ' selected' : ''}>${esc(x.title)} · ${esc(x.lang)} · ≈ ${estSeconds(x.text)} s</option>`).join('')}
          </select></label>
        </div>
        ${d ? `<div class="line-preview">${esc(d.text)}</div>` : ''}
        <div class="grid-2">
          ${f.type === 'video'
            ? `<label class="field"><span>Length</span><select id="f-seconds" class="select" data-bind="form.seconds" data-num>${LENGTHS.map((n) => `<option value="${n}"${n === f.seconds ? ' selected' : ''}>${n} seconds</option>`).join('')}</select></label>`
            : `<label class="field"><span>Images</span><select id="f-count" class="select" data-bind="form.count" data-num>${[1, 2, 3, 4].map((n) => `<option value="${n}"${n === f.count ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`}
          <label class="field"><span>Aspect ratio</span><select id="f-aspect" class="select" data-bind="form.aspect">${ASPECTS[f.type].map((a) => `<option${a === f.aspect ? ' selected' : ''}>${a}</option>`).join('')}</select></label>
        </div>
        <label class="field"><span>Model</span><select id="f-model" class="select" data-bind="form.model">${models.map(([id, m]) => `<option value="${id}"${id === f.model ? ' selected' : ''}>${m.name} · ${m.type === 'video' ? `${money(m.perSec)} per second` : `${money(m.perImage)} per image`}</option>`).join('')}</select></label>
        ${f.type === 'video' && need > f.seconds ? `<div class="warn">This dialogue needs about ${need} s. Pick a longer length or the line gets cut.</div>` : ''}
      </div>
      <div class="stack">
        <div class="card card-pad quote">
          <span class="muted">Price</span>
          <div class="quote-price" id="quote-price">${money(q.price)}</div>
          ${q.lines.map(([l, v]) => `<div class="quote-line"><span>${esc(l)}</span><b>${v}</b></div>`).join('')}
          <div class="quote-line"><span>Wait time</span><b>${q.eta}</b></div>
          <button class="btn btn-primary btn-block" data-act="generate">Generate</button>
          <div class="quote-small">Simulated render: it takes a few seconds and adds the result to Library and a row to Costs.</div>
        </div>
        ${myJobs.length ? `<div class="card">${myJobs.map(jobRow).join('')}</div>` : ''}
      </div>
    </div>
  </div>`;
}

/* ---------- characters ---------- */

function renderCharacters() {
  return `<div class="page">
    <div class="page-head"><div><h1>Characters</h1><p>Fixed personas with a name, a voice and a look, so the same person appears in every video. Pick one on the Studio form or on a calendar slot.</p></div>
    <div class="page-actions"><button class="btn btn-primary" data-act="char-new">New character</button></div></div>
    ${db.characters.length ? `<div class="char-grid">${db.characters.map((c) => {
      const slots = db.slots.filter((s) => s.charId === c.id).length;
      const items = db.library.filter((l) => l.charId === c.id).length;
      return `<div class="card char-card" data-char="${c.id}">
        <div class="char-top">${avatar(c, 'avatar-lg')}<div><h3>${esc(c.name)}</h3><div class="muted">${esc(c.niche || 'No niche set')}</div></div></div>
        <dl class="kv"><dt>Voice</dt><dd>${esc(c.voice || '–')}</dd><dt>Personality</dt><dd>${esc(c.personality || '–')}</dd><dt>Used in</dt><dd>${slots} slots · ${items} renders</dd></dl>
        <div class="row"><button class="btn btn-sm" data-act="char-edit" data-id="${c.id}">Edit</button>${armedButton(`char-${c.id}`, 'Delete', 'char-delete', `data-id="${c.id}"`)}</div>
      </div>`;
    }).join('')}</div>` : '<div class="empty">No characters yet. Create one to use it in Studio and on the calendar.</div>'}
  </div>`;
}

function charModal(m) {
  const d = m.draft;
  return `<label class="field"><span>Name</span><input id="m-name" class="input" value="${esc(d.name)}" data-bind="modal.draft.name" placeholder="Chef Lina"></label>
    <label class="field"><span>Niche</span><input id="m-niche" class="input" value="${esc(d.niche)}" data-bind="modal.draft.niche" placeholder="Home cooking"></label>
    <label class="field"><span>Voice</span><input id="m-voice" class="input" value="${esc(d.voice)}" data-bind="modal.draft.voice" placeholder="Warm, mid-pitch"></label>
    <label class="field"><span>Personality</span><input id="m-personality" class="input" value="${esc(d.personality)}" data-bind="modal.draft.personality" placeholder="Calm, dry humour"></label>
    <div class="field"><span>Avatar colour</span><div class="row">${avatar({ name: d.name || '?', color: d.color }, 'avatar-lg')}<div class="swatches">${COLORS.map((c) => `<button class="swatch${c === d.color ? ' active' : ''}" style="background:${c}" data-act="pick-color" data-color="${c}" aria-label="Colour ${c}"></button>`).join('')}</div></div></div>`;
}

/* ---------- dialogues ---------- */

function renderDialogues() {
  const f = ui.dlg;
  const q = f.q.trim().toLowerCase();
  const list = db.dialogues
    .filter((d) => (f.lang === 'All' || d.lang === f.lang)
      && (!q || `${d.title} ${d.text} ${d.lang} ${findChar(d.charId)?.name || ''}`.toLowerCase().includes(q)))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const langCount = (l) => db.dialogues.filter((d) => d.lang === l).length;
  return `<div class="page">
    <div class="page-head"><div><h1>Dialogues</h1><p>Saved lines for videos: what is said and in which language. Length is estimated at ${WORDS_PER_SECOND} words per second.</p></div>
    <div class="page-actions"><button class="btn btn-primary" data-act="dlg-new">New dialogue</button></div></div>
    <div class="toolbar">
      <label class="field grow"><span>Search</span><input id="dlg-search" class="input" type="search" value="${esc(f.q)}" data-bind="dlg.q" placeholder="Title, words or character"></label>
      <label class="field"><span>Language</span><select id="dlg-lang" class="select" data-bind="dlg.lang">
        <option value="All">All (${db.dialogues.length})</option>
        ${LANGS.map((l) => `<option value="${l}"${l === f.lang ? ' selected' : ''}>${l} (${langCount(l)})</option>`).join('')}
      </select></label>
      <span class="muted" style="padding-bottom:8px">Showing ${list.length} of ${db.dialogues.length}</span>
    </div>
    <div class="card table-wrap"><table>
      <thead><tr><th class="right">No</th><th>Dialogue</th><th>Character</th><th>Language</th><th class="right">Words</th><th class="right">Length</th><th>Updated</th><th></th></tr></thead>
      <tbody>${list.length ? list.map((d, i) => `<tr data-dlg="${d.id}">
        <td class="right num muted">${i + 1}</td>
        <td><b>${esc(d.title)}</b><div class="sub">${esc(d.text)}</div></td>
        <td>${esc(findChar(d.charId)?.name || '–')}</td>
        <td>${esc(d.lang)}</td>
        <td class="right num">${wordCount(d.text)}</td>
        <td class="right num">≈ ${estSeconds(d.text)} s</td>
        <td class="muted">${fmtStamp(d.updatedAt)}</td>
        <td><div class="actions"><button class="btn btn-sm" data-act="dlg-edit" data-id="${d.id}">Edit</button>${armedButton(`dlg-${d.id}`, 'Delete', 'dlg-delete', `data-id="${d.id}"`)}</div></td>
      </tr>`).join('') : '<tr><td colspan="8" class="muted" style="text-align:center;padding:24px">No dialogue matches these filters.</td></tr>'}</tbody>
    </table></div>
  </div>`;
}

function dlgModal(m) {
  const d = m.draft;
  const words = wordCount(d.text);
  return `<label class="field"><span>Title</span><input id="m-title" class="input" value="${esc(d.title)}" data-bind="modal.draft.title" placeholder="Milk foam basics"></label>
    <div class="grid-2">
      <label class="field"><span>Character</span><select id="m-char" class="select" data-bind="modal.draft.charId"><option value="">Any character</option>${db.characters.map((c) => `<option value="${c.id}"${c.id === d.charId ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
      <label class="field"><span>Language</span><select id="m-lang" class="select" data-bind="modal.draft.lang">${LANGS.map((l) => `<option${l === d.lang ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    </div>
    <label class="field"><span>Lines</span><textarea id="m-text" class="textarea" rows="5" data-bind="modal.draft.text" placeholder="What the character says">${esc(d.text)}</textarea>
    <small id="m-count">${words} words · ≈ ${estSeconds(d.text)} s spoken</small></label>`;
}

/* ---------- calendar ---------- */

function slotMissing(s) {
  const miss = [];
  if (!s.dialogueId) miss.push('dialogue');
  if (!s.caption.trim()) miss.push('caption');
  return miss;
}

function renderCalendar() {
  const c = ui.cal;
  const visible = db.slots.filter((s) => c.charId === 'all' || s.charId === c.charId);
  const count = (st) => visible.filter((s) => s.status === st).length;
  const first = new Date(MONTH.year, MONTH.month, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(MONTH.year, MONTH.month + 1, 0).getDate();
  const total = Math.ceil((lead + days) / 7) * 7;
  const today = isoDay(new Date());
  const cells = [];
  for (let i = 0; i < total; i++) {
    const day = i - lead + 1;
    const lastRow = i >= total - 7;
    if (day < 1 || day > days) {
      cells.push(`<div class="cal-cell out${lastRow ? ' last-row' : ''}"></div>`);
      continue;
    }
    const iso = isoDay(new Date(MONTH.year, MONTH.month, day));
    const daySlots = visible.filter((s) => s.date === iso).sort((a, b) => a.time.localeCompare(b.time));
    cells.push(`<div class="cal-cell${lastRow ? ' last-row' : ''}" data-day="${iso}">
      <div class="cal-day"><span class="${iso === today ? 'today' : ''}">${day}</span><button class="cal-add" data-act="slot-add" data-date="${iso}" aria-label="Add slot on ${fmtDay(iso)}" title="Add slot">+</button></div>
      ${daySlots.map((s) => {
        const ch = findChar(s.charId);
        return `<button class="slot-chip ${s.status}" data-act="slot-open" data-id="${s.id}" title="${esc(ch?.name || 'No character')} · ${esc(s.title)} · ${esc(STATUSES.find((x) => x.id === s.status).label)}">
          ${avatar(ch, 'avatar-xs')}<span class="name">${esc(s.title)}</span><span class="dot st-${s.status}"></span></button>`;
      }).join('')}
    </div>`);
  }
  return `<div class="page">
    <div class="page-head"><div><h1>Content Calendar</h1><p>One video per character per day, from plan to post. Open a slot to edit it, generate the video and mark it posted.</p></div>
    <div class="page-actions"><button class="btn btn-primary" data-act="slot-add">Add slot</button></div></div>
    <div class="stats">
      <div class="card stat"><div class="n">${visible.length}</div><div class="l">Slots</div></div>
      ${STATUSES.map((st) => `<div class="card stat" data-stat="${st.id}"><div class="n">${count(st.id)}</div><div class="l"><span class="dot st-${st.id}"></span>${st.label}</div></div>`).join('')}
    </div>
    <div class="cal-tools">
      <div class="row"><h2>${MONTH.label}</h2><div class="legend">${STATUSES.map((st) => `<span><i class="dot st-${st.id}"></i>${st.label}</span>`).join('')}</div></div>
      <div class="chips">
        <button class="chip${c.charId === 'all' ? ' active' : ''}" data-act="cal-char" data-id="all">All characters</button>
        ${db.characters.map((ch) => `<button class="chip${c.charId === ch.id ? ' active' : ''}" data-act="cal-char" data-id="${ch.id}">${avatar(ch, 'avatar-xs')}${esc(ch.name)}</button>`).join('')}
      </div>
    </div>
    <div class="cal">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<div class="cal-dow">${d}</div>`).join('')}${cells.join('')}</div>
  </div>`;
}

function firstFreeDay(charId) {
  for (let d = 1; d <= 31; d++) {
    const iso = isoDay(new Date(MONTH.year, MONTH.month, d));
    if (!db.slots.some((s) => s.charId === charId && s.date === iso)) return iso;
  }
  return MONTH_MIN;
}

function newSlotDraft(date) {
  const charId = ui.cal.charId !== 'all' ? ui.cal.charId : (db.characters[0]?.id || '');
  const free = (id) => !db.slots.some((s) => s.charId === id && s.date === date);
  const pick = date && !free(charId) ? (db.characters.find((ch) => free(ch.id))?.id || charId) : charId;
  return {
    id: '', isNew: true, date: date || firstFreeDay(pick), time: '10:00', charId: pick, dialogueId: '', presetId: 'p-talk',
    seconds: 8, title: '', caption: '', hashtags: '', status: 'planned', libraryId: '',
  };
}

function slotNext(d, job) {
  if (d.isNew) return { title: 'Save the slot first', text: 'Fill in the schedule and press Save. Then you can generate the video.' };
  if (d.status === 'planned') return { title: 'Next: make the video', text: 'Generate renders this slot with its preset, character, dialogue and length.' };
  if (d.status === 'generating') return { title: 'Rendering the video', text: job ? 'Simulated render in progress. You can close this panel; it keeps running.' : 'The render stopped when the page was closed. Generate again to restart it.' };
  if (d.status === 'generated') return { title: 'Next: post it', text: 'The video is in Library. Mark it posted once it is live on the account.' };
  return { title: 'Posted', text: `Marked posted on ${d.postedAt ? fmtStamp(d.postedAt) : 'an earlier date'}.` };
}

function renderPanel() {
  const d = ui.cal.draft;
  if (!d) return '';
  const ch = findChar(d.charId);
  const dlg = findDialogue(d.dialogueId);
  const st = STATUSES.find((x) => x.id === d.status);
  const job = jobs.find((j) => j.slotId === d.id && j.status !== 'done');
  const next = slotNext(d, job);
  const miss = slotMissing(d);
  const preset = findPreset(d.presetId);
  const q = quote({ type: 'video', model: preset.video, seconds: d.seconds, hasDialogue: !!dlg });
  const canGenerate = !d.isNew && (d.status === 'planned' || d.status === 'generated' || (d.status === 'generating' && !job));
  return `<div class="scrim" data-act="panel-close"></div>
  <aside class="panel" role="dialog" aria-label="Calendar slot">
    <div class="panel-head"><div>
      <h2>${esc(d.title || 'New slot')}</h2>
      <div class="meta">${esc(ch?.name || 'No character')} · ${fmtDay(d.date)} · ${esc(d.time)} <span class="badge st-${d.status}"><span class="dot"></span>${st.label}</span></div>
      ${miss.length && !d.isNew ? `<div class="warn" style="margin-top:6px">Missing: ${miss.join(' · ')}</div>` : ''}
    </div><button class="icon-btn" data-act="panel-close" aria-label="Close">×</button></div>
    <div class="panel-body" data-scroll-key="panel">
      <div class="box next">
        <div class="next-title">${next.title}</div>
        <div class="muted">${next.text}</div>
        ${job ? `<div class="bar"><i data-job-bar="${job.id}" style="width:${job.progress}%"></i></div><div class="quote-small" data-job-label="${job.id}">${jobLabel(job)}</div>` : ''}
        <div class="row">
          <button class="btn btn-primary btn-sm" data-act="slot-generate"${canGenerate ? '' : ' disabled'}>${d.status === 'generated' ? 'Generate again' : 'Generate'}</button>
          <button class="btn btn-sm" data-act="slot-posted"${d.status === 'generated' ? '' : ' disabled'}>Mark posted</button>
          ${d.libraryId ? '<a href="#/library" data-act="panel-close">View in Library</a>' : ''}
        </div>
        <div class="quote-small">${money(q.price)} · ${q.eta} · simulated in this demo</div>
      </div>
      <div class="box"><div class="box-title">Schedule</div>
        <label class="field"><span>Title</span><input id="p-title" class="input" value="${esc(d.title)}" data-bind="cal.draft.title" placeholder="5-minute breakfast"></label>
        <div class="grid-2">
          <label class="field"><span>Date</span><input id="p-date" class="input" type="date" min="${MONTH_MIN}" max="${MONTH_MAX}" value="${esc(d.date)}" data-bind="cal.draft.date"></label>
          <label class="field"><span>Time</span><input id="p-time" class="input" type="time" value="${esc(d.time)}" data-bind="cal.draft.time"></label>
        </div>
      </div>
      <div class="box"><div class="box-title">Video</div>
        <label class="field"><span>Character</span><select id="p-char" class="select" data-bind="cal.draft.charId">${db.characters.map((c) => `<option value="${c.id}"${c.id === d.charId ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
        <label class="field"><span>Dialogue</span><select id="p-dialogue" class="select" data-bind="cal.draft.dialogueId"><option value="">No dialogue yet</option>${db.dialogues.map((x) => `<option value="${x.id}"${x.id === d.dialogueId ? ' selected' : ''}>${esc(x.title)} · ${esc(x.lang)}</option>`).join('')}</select></label>
        ${dlg ? `<div class="line-preview">${esc(dlg.text)}</div>` : ''}
        <div class="grid-2">
          <label class="field"><span>Preset</span><select id="p-preset" class="select" data-bind="cal.draft.presetId">${PRESETS.map((p) => `<option value="${p.id}"${p.id === d.presetId ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
          <label class="field"><span>Length</span><select id="p-seconds" class="select" data-bind="cal.draft.seconds" data-num>${LENGTHS.map((n) => `<option value="${n}"${n === d.seconds ? ' selected' : ''}>${n} seconds</option>`).join('')}</select></label>
        </div>
      </div>
      <div class="box"><div class="box-title">Post</div>
        <label class="field"><span>Caption</span><textarea id="p-caption" class="textarea" data-bind="cal.draft.caption" placeholder="One or two short lines">${esc(d.caption)}</textarea></label>
        <label class="field"><span>Hashtags</span><input id="p-hashtags" class="input" value="${esc(d.hashtags)}" data-bind="cal.draft.hashtags" placeholder="#tips #dailyroutine"><small>Words starting with #, separated by spaces.</small></label>
      </div>
    </div>
    <div class="panel-foot">
      <button class="btn btn-primary" data-act="slot-save">Save</button>
      ${d.isNew ? '' : armedButton('slot-del', 'Delete slot', 'slot-delete')}
      <button class="btn btn-ghost" data-act="panel-close">Close</button>
      ${ui.cal.error ? `<span class="error" role="alert">${esc(ui.cal.error)}</span>` : ''}
    </div>
  </aside>`;
}

function validateSlot(d) {
  if (!d.title.trim()) return 'Add a title.';
  if (!d.charId) return 'Pick a character.';
  if (!d.date || d.date < MONTH_MIN || d.date > MONTH_MAX) return 'Pick a date in December 2026.';
  if (!/^\d{2}:\d{2}$/.test(d.time)) return 'Pick a time.';
  const clash = db.slots.find((s) => s.id !== d.id && s.charId === d.charId && s.date === d.date);
  if (clash) return `${findChar(d.charId).name} already has a slot on ${fmtDay(d.date)}.`;
  return '';
}

function saveSlotDraft() {
  const d = ui.cal.draft;
  d.title = d.title.trim();
  d.hashtags = d.hashtags.trim().split(/\s+/).filter(Boolean).map((t) => (t.startsWith('#') ? t : `#${t}`)).join(' ');
  const err = validateSlot(d);
  ui.cal.error = err;
  if (err) return false;
  const { isNew, ...clean } = d;
  if (isNew) {
    clean.id = uid('s');
    db.slots.push(clean);
  } else {
    Object.assign(findSlot(d.id), clean);
  }
  ui.cal.draft = { ...clean };
  save();
  return true;
}

/* ---------- library ---------- */

function libCard(item) {
  const ch = findChar(item.charId);
  return `<div class="card lib-item" data-lib="${item.id}">
    ${libThumb(item)}
    <div class="preset-body">
      <h3>${esc(item.title)}</h3>
      <div class="row"><span class="badge">${item.type === 'video' ? 'Video' : 'Image'}</span><span class="muted" style="font-size:12px">${esc(ch?.name || 'No character')}</span></div>
      <div class="meta"><span>${esc(findPreset(item.presetId).name)} · ${esc(item.aspect)}</span><span class="num">${money(item.price)}</span></div>
      <div class="meta"><span>${fmtStamp(item.at)}</span><span>${esc(item.source)}</span></div>
    </div>
  </div>`;
}

function renderLibrary() {
  const t = ui.lib.type;
  const list = db.library.filter((l) => t === 'all' || l.type === t).sort((a, b) => b.at.localeCompare(a.at));
  const n = (type) => db.library.filter((l) => l.type === type).length;
  return `<div class="page">
    <div class="page-head"><div><h1>Library</h1><p>Every finished render from Studio and the calendar, newest first.</p></div>
    <div class="page-actions"><a class="btn btn-primary" href="#/studio" data-act="studio-home">New render</a></div></div>
    <div class="chips" style="margin-bottom:16px">
      <button class="chip${t === 'all' ? ' active' : ''}" data-act="lib-type" data-type="all">All (${db.library.length})</button>
      <button class="chip${t === 'video' ? ' active' : ''}" data-act="lib-type" data-type="video">Video (${n('video')})</button>
      <button class="chip${t === 'image' ? ' active' : ''}" data-act="lib-type" data-type="image">Image (${n('image')})</button>
    </div>
    ${list.length ? `<div class="lib-grid">${list.map(libCard).join('')}</div>` : '<div class="empty">Nothing here yet. Generate something in Studio.</div>'}
  </div>`;
}

/* ---------- costs ---------- */

function renderCosts() {
  const rows = [...db.costs].sort((a, b) => b.at.localeCompare(a.at));
  const total = rows.reduce((s, r) => s + r.price, 0);
  const byModel = Object.keys(MODELS).map((id) => {
    const mine = rows.filter((r) => r.model === id);
    return { id, name: MODELS[id].name, jobs: mine.length, total: mine.reduce((s, r) => s + r.price, 0) };
  }).filter((m) => m.jobs);
  return `<div class="page">
    <div class="page-head"><div><h1>Costs</h1><p>What each render costs, per job and per model. Rates here are sample rates for the demo.</p></div></div>
    <div class="cost-sum">
      <div class="card stat"><div class="n" id="cost-total">${money(total)}</div><div class="l">Total spend</div></div>
      <div class="card stat"><div class="n">${rows.length}</div><div class="l">Jobs</div></div>
      <div class="card stat"><div class="n">${money(rows.length ? total / rows.length : 0)}</div><div class="l">Average per job</div></div>
    </div>
    <div class="cost-cols">
      <div class="card"><div class="card-head"><h2>By model</h2></div><table>
        <thead><tr><th>Model</th><th class="right">Jobs</th><th class="right">Total</th></tr></thead>
        <tbody>${byModel.map((m) => `<tr><td>${esc(m.name)}</td><td class="right num">${m.jobs}</td><td class="right num">${money(m.total)}</td></tr>`).join('')}</tbody>
        <tfoot><tr><td>All models</td><td class="right num">${rows.length}</td><td class="right num">${money(total)}</td></tr></tfoot>
      </table></div>
      <div class="card table-wrap"><div class="card-head"><h2>Per job</h2><span class="muted">${rows.length} rows</span></div><table id="cost-table">
        <thead><tr><th>When</th><th>Job</th><th>Type</th><th>Model</th><th class="right">Units</th><th>Source</th><th class="right">Price</th></tr></thead>
        <tbody>${rows.map((r) => `<tr><td class="muted num">${fmtStamp(r.at)}</td><td>${esc(r.title)}</td><td>${r.type === 'video' ? 'Video' : 'Image'}</td><td>${esc(MODELS[r.model]?.name || r.model)}</td><td class="right num">${esc(r.units)}</td><td class="muted">${esc(r.source)}</td><td class="right num">${money(r.price)}</td></tr>`).join('')}</tbody>
      </table></div>
    </div>
  </div>`;
}

/* ---------- modal ---------- */

function renderModal() {
  const m = ui.modal;
  if (!m) return '';
  const isChar = m.kind === 'character';
  const title = `${m.draft.id ? 'Edit' : 'New'} ${isChar ? 'character' : 'dialogue'}`;
  return `<div class="scrim scrim-top" data-act="modal-close"></div>
  <div class="modal" role="dialog" aria-label="${title}">
    <div class="modal-head"><h2>${title}</h2><button class="icon-btn" data-act="modal-close" aria-label="Close">×</button></div>
    <div class="modal-body">${isChar ? charModal(m) : dlgModal(m)}</div>
    <div class="modal-foot"><button class="btn btn-primary" data-act="modal-save">Save</button><button class="btn btn-ghost" data-act="modal-close">Cancel</button>${m.error ? `<span class="error" role="alert">${esc(m.error)}</span>` : ''}</div>
  </div>`;
}

function saveModal() {
  const m = ui.modal;
  const d = { ...m.draft };
  if (m.kind === 'character') {
    d.name = d.name.trim();
    if (!d.name) { m.error = 'Add a name.'; return; }
    if (db.characters.some((c) => c.id !== d.id && c.name.toLowerCase() === d.name.toLowerCase())) { m.error = 'A character with this name exists.'; return; }
    if (d.id) Object.assign(findChar(d.id), d);
    else db.characters.push({ ...d, id: uid('c') });
  } else {
    d.title = d.title.trim();
    if (!d.title) { m.error = 'Add a title.'; return; }
    if (!d.text.trim()) { m.error = 'Write at least one line.'; return; }
    d.updatedAt = new Date().toISOString();
    if (d.id) Object.assign(findDialogue(d.id), d);
    else db.dialogues.push({ ...d, id: uid('d') });
  }
  save();
  ui.modal = null;
  toast(m.kind === 'character' ? `Saved ${d.name}.` : `Saved dialogue "${d.title}".`);
}

/* ---------- render ---------- */

const VIEWS = {
  studio: renderStudio, characters: renderCharacters, dialogues: renderDialogues,
  calendar: renderCalendar, library: renderLibrary, costs: renderCosts,
};

function render() {
  const app = document.getElementById('app');
  const active = document.activeElement;
  const focusId = active && active.id;
  let selection = null;
  try {
    if (focusId && typeof active.selectionStart === 'number') selection = [active.selectionStart, active.selectionEnd];
  } catch (err) {
    selection = null;
  }
  const scrolls = {};
  app.querySelectorAll('[data-scroll-key]').forEach((el) => { scrolls[el.dataset.scrollKey] = el.scrollTop; });

  const r = route();
  app.innerHTML = `<div class="shell">${renderSide(r)}<main class="main" data-scroll-key="main-${r}">${VIEWS[r]()}</main></div>
    ${r === 'calendar' ? renderPanel() : ''}${renderModal()}
    ${ui.toast ? `<div class="toast" role="status">${esc(ui.toast)}</div>` : ''}`;

  app.querySelectorAll('[data-scroll-key]').forEach((el) => {
    if (scrolls[el.dataset.scrollKey] != null) el.scrollTop = scrolls[el.dataset.scrollKey];
  });
  if (focusId) {
    const el = document.getElementById(focusId);
    if (el) {
      el.focus();
      if (selection && typeof el.setSelectionRange === 'function') {
        try { el.setSelectionRange(selection[0], selection[1]); } catch (err) { selection = null; }
      }
    }
  }
}

/* ---------- events ---------- */

function setPath(path, value) {
  const keys = path.split('.');
  let obj = ui;
  keys.slice(0, -1).forEach((k) => { obj = obj[k]; });
  obj[keys[keys.length - 1]] = value;
}

function onBind(e) {
  const el = e.target.closest('[data-bind]');
  if (!el) return;
  const value = el.hasAttribute('data-num') ? Number(el.value) : el.value;
  setPath(el.dataset.bind, value);
  render();
}

const ACTIONS = {
  reset() {
    if (ui.armed !== 'reset') { arm('reset'); return; }
    stopAllJobs();
    db = seedData();
    save();
    ui = freshUi();
    resumeSlotJobs();
    toast('Demo data reset to the starting sample.');
  },
  'pick-type'(el) { ui.studio = { ...ui.studio, step: 'gallery', type: el.dataset.type, cat: 'All', q: '' }; },
  'studio-home'() { ui.studio.step = 'home'; },
  'studio-gallery'() { ui.studio.step = 'gallery'; },
  'preset-cat'(el) { ui.studio.cat = el.dataset.cat; },
  'pick-preset'(el) { ui.form = newForm(ui.studio.type, el.dataset.id); ui.studio.step = 'form'; },
  generate() {
    const f = ui.form;
    const preset = findPreset(f.presetId);
    const ch = findChar(f.charId);
    const q = formQuote(f);
    const title = f.title.trim() || (ch ? `${preset.name} · ${ch.name}` : preset.name);
    startJob({
      type: f.type, title, presetId: f.presetId, charId: f.charId, dialogueId: f.dialogueId,
      seconds: f.type === 'video' ? f.seconds : 0, count: f.type === 'image' ? f.count : 1,
      aspect: f.aspect, model: f.model, price: q.price, source: 'Studio',
    });
  },
  'char-new'() { ui.modal = { kind: 'character', draft: { id: '', name: '', niche: '', voice: '', personality: '', color: COLORS[db.characters.length % COLORS.length] }, error: '' }; },
  'char-edit'(el) { ui.modal = { kind: 'character', draft: { ...findChar(el.dataset.id) }, error: '' }; },
  'char-delete'(el) {
    const id = el.dataset.id;
    const used = db.slots.filter((s) => s.charId === id).length;
    if (used) { toast(`${findChar(id).name} is on ${used} calendar slots. Move or delete those slots first.`); return; }
    if (ui.armed !== `char-${id}`) { arm(`char-${id}`); return; }
    const name = findChar(id).name;
    db.characters = db.characters.filter((c) => c.id !== id);
    db.dialogues.forEach((d) => { if (d.charId === id) d.charId = ''; });
    ui.armed = '';
    save();
    toast(`Deleted ${name}.`);
  },
  'pick-color'(el) { ui.modal.draft.color = el.dataset.color; },
  'dlg-new'() { ui.modal = { kind: 'dialogue', draft: { id: '', title: '', charId: '', lang: 'English', text: '' }, error: '' }; },
  'dlg-edit'(el) { ui.modal = { kind: 'dialogue', draft: { ...findDialogue(el.dataset.id) }, error: '' }; },
  'dlg-delete'(el) {
    const id = el.dataset.id;
    if (ui.armed !== `dlg-${id}`) { arm(`dlg-${id}`); return; }
    const title = findDialogue(id).title;
    db.dialogues = db.dialogues.filter((d) => d.id !== id);
    db.slots.forEach((s) => { if (s.dialogueId === id) s.dialogueId = ''; });
    ui.armed = '';
    save();
    toast(`Deleted dialogue "${title}".`);
  },
  'modal-close'() { ui.modal = null; },
  'modal-save'() { saveModal(); },
  'cal-char'(el) { ui.cal.charId = el.dataset.id; },
  'slot-open'(el) { ui.cal.draft = { ...findSlot(el.dataset.id) }; ui.cal.error = ''; ui.armed = ''; },
  'slot-add'(el) {
    if (!db.characters.length) { toast('Create a character first.'); return; }
    ui.cal.draft = newSlotDraft(el.dataset.date || ''); ui.cal.error = '';
  },
  'panel-close'() { ui.cal.draft = null; ui.cal.error = ''; },
  'slot-save'() {
    const wasNew = ui.cal.draft.isNew;
    if (saveSlotDraft()) toast(wasNew ? 'Slot added.' : 'Slot saved.');
  },
  'slot-generate'() {
    if (!saveSlotDraft()) return;
    const slot = findSlot(ui.cal.draft.id);
    slot.status = 'generating';
    ui.cal.draft.status = 'generating';
    save();
    startJob(slotJobSpec(slot));
  },
  'slot-posted'() {
    if (!saveSlotDraft()) return;
    const slot = findSlot(ui.cal.draft.id);
    slot.status = 'posted';
    slot.postedAt = new Date().toISOString();
    ui.cal.draft = { ...slot };
    save();
    toast('Marked posted.');
  },
  'slot-delete'() {
    if (ui.armed !== 'slot-del') { arm('slot-del'); return; }
    const id = ui.cal.draft.id;
    db.slots = db.slots.filter((s) => s.id !== id);
    jobs.filter((j) => j.slotId === id && j.status !== 'done').forEach((j) => { clearTimeout(j.timeout); clearInterval(j.interval); j.status = 'done'; });
    ui.cal.draft = null;
    ui.armed = '';
    save();
    toast('Slot deleted.');
  },
  'lib-type'(el) { ui.lib.type = el.dataset.type; },
};

document.addEventListener('click', (e) => {
  const nav = e.target.closest('[data-nav]');
  if (nav && nav.dataset.nav === 'studio' && route() === 'studio') {
    ui.studio.step = 'home';
    render();
    return;
  }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = ACTIONS[el.dataset.act];
  if (!fn) return;
  if (el.tagName !== 'A') e.preventDefault();
  fn(el);
  render();
});

document.addEventListener('input', (e) => {
  if (e.target.matches('input[type="date"], input[type="time"], select')) return;
  onBind(e);
});
document.addEventListener('change', (e) => {
  if (e.target.matches('input[type="date"], input[type="time"], select')) onBind(e);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (ui.modal) ui.modal = null;
  else if (ui.cal.draft) ui.cal.draft = null;
  else return;
  render();
});
window.addEventListener('hashchange', () => {
  ui.armed = '';
  render();
});

save();
resumeSlotJobs();
render();
