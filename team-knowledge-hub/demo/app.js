(function () {
  'use strict';

  const KEY = 'hubdemo.v1';
  const DAILY_LIMIT = 30;
  const USERS = { member: 'Member A', core: 'Core B', owner: 'Owner' };
  const ROLE_LABEL = { member: 'Member', core: 'Core team', owner: 'Owner' };
  const ALL = ['member', 'core', 'owner'];
  const STAFF = ['core', 'owner'];
  const ORDER_STATUSES = ['New', 'In progress', 'Done'];

  const ROUTES = {
    home: ALL, knowledge: ALL, library: ALL, item: ALL, send: ALL, orders: ALL, assistant: ALL,
    review: STAFF, manage: ['owner'], modules: ['owner']
  };

  const NAV = [
    { title: 'Hub', roles: ALL, links: [
      { route: 'home', label: 'Home', icon: 'home' },
      { route: 'knowledge', label: 'Knowledge', icon: 'book' },
      { route: 'library', label: 'Library', icon: 'shelf' },
      { route: 'send', label: 'Send a reference', icon: 'send' },
      { route: 'orders', label: 'Orders', icon: 'clip', count: 'orders' },
      { route: 'assistant', label: 'Assistant', icon: 'chat' }
    ] },
    { title: 'Core team', roles: STAFF, links: [
      { route: 'review', label: 'Review', icon: 'check', count: 'review' }
    ] },
    { title: 'Owner', roles: ['owner'], links: [
      { route: 'manage', label: 'Manage items', icon: 'edit' },
      { route: 'modules', label: 'Modules', icon: 'grid' }
    ] }
  ];

  const ICONS = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
    shelf: 'M5 4v16M10 4v16M14.5 5l4 15M3 20h18',
    send: 'M21 3L10 14M21 3l-7 18-4-7-7-4z',
    clip: 'M9 3h6v3H9zM7 4.5H5V21h14V4.5h-2M9 11h6M9 15h4',
    chat: 'M4 5h16v11H9l-5 4z',
    check: 'M4 12l5 5L20 6',
    edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'
  };

  const STOP = new Set(('a an the and or of to in on for with is are be how what when which who why do does did i me my we our ' +
    'good you your it its this that at by from can could should would about give find show any some tips tip please need want ' +
    'there their them get got use using there here make more most much many').split(' '));

  let state = load();
  const ui = {
    selected: null,
    fresh: null,
    filters: {
      knowledge: { q: '', m: '' },
      library: { q: '', m: '' },
      manage: { q: '', m: '', archived: false }
    },
    reviewTab: 'pending',
    ordersTab: 'open',
    editing: null,
    editingModule: null,
    sendNotice: false
  };
  let layoutCache = { key: '', pos: {} };
  let toastTimer = 0;

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    return /^https?:\/\/[^\s"'<>]+$/i.test(url || '') ? url : '';
  }

  function uid(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function relTime(ts) {
    const diff = Date.now() - ts;
    const min = Math.round(diff / 60000);
    if (min < 1) return 'just now';
    if (min < 60) return min + ' min ago';
    const h = Math.round(min / 60);
    if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    const d = Math.round(h / 24);
    if (d < 14) return d + (d === 1 ? ' day ago' : ' days ago');
    return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function today() {
    const d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function seed() {
    return window.HUB_SEED.build(Date.now());
  }

  function isValid(s) {
    return !!s && s.v === 1 && Object.prototype.hasOwnProperty.call(USERS, s.role) &&
      ['modules', 'items', 'submissions', 'orders', 'feedback', 'activity'].every(function (k) { return Array.isArray(s[k]); }) &&
      !!s.chat && typeof s.chat === 'object';
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValid(parsed)) return parsed;
      }
    } catch (err) {
      return seed();
    }
    return seed();
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {
      toast('Could not save to this browser. Changes last until you reload.');
    }
  }

  function me() { return USERS[state.role]; }
  function whoLabel() { return me() === ROLE_LABEL[state.role] ? me() : me() + ' (' + ROLE_LABEL[state.role] + ')'; }
  function isStaff() { return STAFF.indexOf(state.role) !== -1; }
  function moduleById(id) { return state.modules.find(function (m) { return m.id === id; }); }
  function moduleName(id) { const m = moduleById(id); return m ? m.name : 'No module'; }
  function itemById(id) { return state.items.find(function (i) { return i.id === id; }); }
  function published() { return state.items.filter(function (i) { return i.status === 'published'; }); }
  function pendingCount() { return state.submissions.filter(function (s) { return s.status === 'pending'; }).length; }
  function openOrders() { return state.orders.filter(function (o) { return o.status !== 'Done'; }); }
  function visibleOrders() {
    return isStaff() ? state.orders : state.orders.filter(function (o) { return o.author === me(); });
  }

  function relatedPairs() {
    const live = new Set(published().map(function (i) { return i.id; }));
    const pairs = [];
    published().forEach(function (i) {
      (i.related || []).forEach(function (r) { if (live.has(r)) pairs.push([i.id, r]); });
    });
    return pairs;
  }

  function relatedOf(id) {
    return relatedPairs().filter(function (p) { return p[0] === id || p[1] === id; })
      .map(function (p) { return itemById(p[0] === id ? p[1] : p[0]); });
  }

  function linkCount() { return published().length + relatedPairs().length; }

  function logActivity(text) {
    state.activity.unshift({ id: uid('ac'), text: text, who: me(), at: Date.now() });
    state.activity = state.activity.slice(0, 40);
  }

  function toast(text) {
    const el = document.getElementById('toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONS[name] + '"/></svg>';
  }

  function moduleOptions(selected, withAll) {
    let html = withAll ? '<option value="">All modules</option>' : '';
    state.modules.forEach(function (m) {
      html += '<option value="' + esc(m.id) + '"' + (m.id === selected ? ' selected' : '') + '>' + esc(m.name) + '</option>';
    });
    return html;
  }

  function statusClass(s) {
    return { 'New': 'new', 'In progress': 'progress', 'Done': 'done' }[s] || s;
  }

  function statusPill(s) {
    return '<span class="status ' + esc(statusClass(s)) + '">' + esc(capitalize(s)) + '</span>';
  }

  function capitalize(text) { return text.charAt(0).toUpperCase() + text.slice(1); }
  function countLabel(n) { return n + (n === 1 ? ' item' : ' items'); }
  function typeLabel(t) { return t === 'guide' ? 'Guide' : 'Reference'; }
  function sectionOf(t) { return t === 'guide' ? 'Knowledge' : 'Library'; }

  function renderBody(text) {
    return String(text || '').split(/\n{2,}/).map(function (block) {
      const lines = block.split('\n');
      if (lines.every(function (l) { return /^\s*-\s+/.test(l); })) {
        return '<ul>' + lines.map(function (l) { return '<li>' + esc(l.replace(/^\s*-\s+/, '')) + '</li>'; }).join('') + '</ul>';
      }
      return '<p>' + lines.map(esc).join('<br>') + '</p>';
    }).join('');
  }

  function parseRoute() {
    const parts = (location.hash.slice(1) || 'home').split('/');
    return { name: parts[0], arg: parts[1] ? decodeURIComponent(parts[1]) : '' };
  }

  function renderNav(current) {
    const counts = { review: pendingCount(), orders: isStaff() ? openOrders().length : visibleOrders().filter(function (o) { return o.status !== 'Done'; }).length };
    const active = current === 'item' ? '' : current;
    document.getElementById('nav').innerHTML = NAV.filter(function (g) { return g.roles.indexOf(state.role) !== -1; }).map(function (g) {
      return '<div class="nav-group"><div class="nav-title">' + esc(g.title) + '</div>' + g.links.map(function (l) {
        const n = l.count ? counts[l.count] : 0;
        return '<a class="nav-link' + (active === l.route ? ' active' : '') + '" href="#' + l.route + '">' + icon(l.icon) +
          '<span>' + esc(l.label) + '</span>' + (n ? '<span class="nav-count">' + n + '</span>' : '') + '</a>';
      }).join('') + '</div>';
    }).join('');
    document.querySelectorAll('#role-switch button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.role === state.role);
      b.setAttribute('aria-pressed', b.dataset.role === state.role ? 'true' : 'false');
    });
    document.getElementById('signed-in').textContent = 'Signed in as ' + whoLabel();
  }

  function render() {
    const r = parseRoute();
    if (!ROUTES[r.name] || ROUTES[r.name].indexOf(state.role) === -1) {
      location.hash = '#home';
      return;
    }
    renderNav(r.name);
    const main = document.getElementById('main');
    const views = {
      home: viewHome, knowledge: function () { return viewList('knowledge'); }, library: function () { return viewList('library'); },
      item: function () { return viewItem(r.arg); }, send: viewSend, orders: viewOrders, assistant: viewAssistant,
      review: viewReview, manage: viewManage, modules: viewModules
    };
    main.innerHTML = views[r.name]();
    if (r.name === 'home') drawMap();
    if (r.name === 'assistant') {
      const log = document.getElementById('chat-log');
      log.scrollTop = log.scrollHeight;
    }
  }

  function pageHead(title, sub, extra) {
    return '<header class="page-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' + (extra || '') + '</header>';
  }

  function viewHome() {
    const stats = [
      ['Items', published().length, false],
      ['Links', linkCount(), false],
      ['Pending review', pendingCount(), pendingCount() > 0],
      ['Open orders', openOrders().length, false]
    ];
    const activity = state.activity.slice(0, 7).map(function (a) {
      return '<li><div>' + esc(a.text) + '</div><div class="who">' + esc(a.who) + ', ' + esc(relTime(a.at)) + '</div></li>';
    }).join('') || '<li class="who">No activity yet.</li>';
    return pageHead('Home', 'Hello, ' + me() + '. Every approved item is a node on the map, linked to its module. Hover a node to see its title, click it for details.') +
      '<div class="stats">' + stats.map(function (s) {
        return '<div class="card stat"><div class="stat-label">' + esc(s[0]) + '</div><div class="stat-value' + (s[2] ? ' accent' : '') + '" data-stat="' + esc(s[0]) + '">' + s[1] + '</div></div>';
      }).join('') + '</div>' +
      '<div class="home-grid">' +
        '<section class="card map-card"><div class="card-head"><h2>Knowledge map</h2><div class="legend">' +
          '<span><i class="dot module"></i>Module</span><span><i class="dot guide"></i>Guide</span><span><i class="dot reference"></i>Reference</span></div></div>' +
          '<div class="map-wrap" id="map"><svg id="map-svg" role="img" aria-label="Knowledge map"></svg><div class="tip" id="map-tip" hidden></div></div>' +
          '<p class="map-foot">Solid lines link an item to its module. Dashed lines link related items.</p>' +
        '</section>' +
        '<aside class="home-side"><section class="card" id="sel-card">' + selectedCard() + '</section>' +
          '<section class="card"><div class="card-head"><h2>Recent activity</h2></div><ul class="activity">' + activity + '</ul></section></aside>' +
      '</div>';
  }

  function selectedCard() {
    const id = ui.selected;
    const mod = id && moduleById(id);
    const item = id && !mod && itemById(id);
    if (mod) {
      const items = published().filter(function (i) { return i.module === mod.id; });
      const guides = items.filter(function (i) { return i.type === 'guide'; }).length;
      return '<div class="sel-kind">Module</div><h2 class="sel-title">' + esc(mod.name) + '</h2><p class="sel-body">' + esc(mod.description) + '</p>' +
        '<div class="sel-meta"><span class="chip">' + guides + ' guides</span><span class="chip">' + (items.length - guides) + ' references</span></div>' +
        '<ul class="sel-list">' + items.slice(0, 6).map(function (i) { return '<li><a href="#item/' + encodeURIComponent(i.id) + '">' + esc(i.title) + '</a></li>'; }).join('') + '</ul>';
    }
    if (item && item.status === 'published') {
      const rel = relatedOf(item.id);
      return '<div class="sel-kind">' + typeLabel(item.type) + ' in ' + sectionOf(item.type) + '</div><h2 class="sel-title">' + esc(item.title) + '</h2>' +
        '<p class="sel-body">' + esc(item.body) + '</p>' +
        '<div class="sel-meta"><span class="chip accent">' + esc(moduleName(item.module)) + '</span><span class="chip">' + esc(item.author) + '</span><span class="chip">' + esc(relTime(item.createdAt)) + '</span></div>' +
        (rel.length ? '<div class="sel-kind">Related</div><ul class="sel-list">' + rel.map(function (i) { return '<li><a href="#item/' + encodeURIComponent(i.id) + '">' + esc(i.title) + '</a></li>'; }).join('') + '</ul>' : '') +
        '<div class="form-actions" style="margin-top:16px"><a class="btn btn-sm" href="#item/' + encodeURIComponent(item.id) + '">Open item</a></div>';
    }
    return '<div class="sel-kind">Selected node</div><h2 class="sel-title">Nothing selected</h2>' +
      '<p class="sel-body">Click a node on the map. Large orange nodes are modules, small nodes are guides and references.</p>' +
      '<div class="sel-meta"><span class="chip">' + state.modules.length + ' modules</span><span class="chip">' + published().length + ' items</span></div>';
  }

  function hashNum(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) / 4294967295;
  }

  function buildGraph() {
    const items = published();
    const nodes = state.modules.map(function (m) {
      const n = items.filter(function (i) { return i.module === m.id; }).length;
      return { id: m.id, kind: 'module', r: 9 + Math.min(9, n), label: m.name };
    }).concat(items.filter(function (i) { return moduleById(i.module); }).map(function (i) {
      return { id: i.id, kind: 'item', type: i.type, r: 4.5, mod: i.module, label: i.title };
    }));
    const ids = new Set(nodes.map(function (n) { return n.id; }));
    const edges = nodes.filter(function (n) { return n.kind === 'item'; }).map(function (n) { return { a: n.id, b: n.mod, len: 52, k: 0.08, rel: false }; })
      .concat(relatedPairs().filter(function (p) { return ids.has(p[0]) && ids.has(p[1]); }).map(function (p) { return { a: p[0], b: p[1], len: 140, k: 0.004, rel: true }; }));
    return { nodes: nodes, edges: edges };
  }

  function layout(graph) {
    const key = graph.nodes.map(function (n) { return n.id; }).join('|') + '#' + graph.edges.length;
    const byId = {};
    graph.nodes.forEach(function (n) { byId[n.id] = n; });
    if (layoutCache.key === key) {
      graph.nodes.forEach(function (n) { n.x = layoutCache.pos[n.id].x; n.y = layoutCache.pos[n.id].y; });
      return;
    }
    const prev = layoutCache.pos;
    const mods = graph.nodes.filter(function (n) { return n.kind === 'module'; });
    let known = 0;
    mods.forEach(function (n, i) {
      if (prev[n.id]) { n.x = prev[n.id].x; n.y = prev[n.id].y; known++; return; }
      const a = (i / mods.length) * Math.PI * 2;
      n.x = Math.cos(a) * 260; n.y = Math.sin(a) * 200;
    });
    graph.nodes.forEach(function (n) {
      n.vx = 0; n.vy = 0;
      if (n.kind !== 'item') return;
      if (prev[n.id]) { n.x = prev[n.id].x; n.y = prev[n.id].y; known++; return; }
      const m = byId[n.mod];
      const a = hashNum(n.id) * Math.PI * 2;
      const d = 30 + hashNum(n.id + 'd') * 30;
      n.x = m.x + Math.cos(a) * d; n.y = m.y + Math.sin(a) * d;
    });
    const fresh = known === 0;
    const iterations = fresh ? 420 : 160;
    const heat = fresh ? 1 : 0.35;
    const nodes = graph.nodes;
    for (let it = 0; it < iterations; it++) {
      const alpha = heat * (1 - it / iterations) + 0.02;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          let dx = a.x - b.x;
          let dy = a.y - b.y;
          let d2 = dx * dx + dy * dy;
          if (d2 < 0.01) { dx = hashNum(a.id + b.id) - 0.5; dy = 0.5; d2 = 0.5; }
          const both = a.kind === 'module' && b.kind === 'module';
          const one = a.kind === 'module' || b.kind === 'module';
          const strength = both ? 60000 : one ? 1200 : 700;
          const d = Math.sqrt(d2);
          const f = Math.min(strength / d2, 30);
          const fx = (dx / d) * f;
          const fy = (dy / d) * f;
          a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
          const min = a.r + b.r + 4;
          if (d < min) {
            const push = (min - d) / 2;
            a.x += (dx / d) * push; a.y += (dy / d) * push;
            b.x -= (dx / d) * push; b.y -= (dy / d) * push;
          }
        }
      }
      graph.edges.forEach(function (e) {
        const a = byId[e.a];
        const b = byId[e.b];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const f = (d - e.len) * e.k;
        const fx = (dx / d) * f;
        const fy = (dy / d) * f;
        const wa = a.kind === 'module' ? 0.15 : 1;
        const wb = b.kind === 'module' ? 0.15 : 1;
        a.vx += fx * wa; a.vy += fy * wa; b.vx -= fx * wb; b.vy -= fy * wb;
      });
      nodes.forEach(function (n) {
        const g = n.kind === 'module' ? 1 : 0.15;
        n.vx -= n.x * 0.012 * g; n.vy -= n.y * 0.016 * g;
        n.vx *= 0.55; n.vy *= 0.55;
        n.x += n.vx * alpha; n.y += n.vy * alpha;
      });
    }
    const pos = {};
    nodes.forEach(function (n) { pos[n.id] = { x: n.x, y: n.y }; });
    layoutCache = { key: key, pos: pos };
  }

  function drawMap() {
    const svg = document.getElementById('map-svg');
    if (!svg) return;
    const graph = buildGraph();
    layout(graph);
    const byId = {};
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    graph.nodes.forEach(function (n) {
      byId[n.id] = n;
      minX = Math.min(minX, n.x - n.r); maxX = Math.max(maxX, n.x + n.r);
      minY = Math.min(minY, n.y - n.r); maxY = Math.max(maxY, n.y + n.r);
    });
    const pad = 50;
    svg.setAttribute('viewBox', [minX - pad, minY - pad - 10, maxX - minX + pad * 2, maxY - minY + pad * 2 + 10].map(function (v) { return v.toFixed(1); }).join(' '));
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const sel = ui.selected;
    let html = '<g>';
    graph.edges.forEach(function (e) {
      const a = byId[e.a];
      const b = byId[e.b];
      const hl = sel && (e.a === sel || e.b === sel);
      html += '<line class="edge' + (e.rel ? ' rel' : '') + (hl ? ' hl' : '') + '" data-a="' + esc(e.a) + '" data-b="' + esc(e.b) + '" x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '"/>';
    });
    html += '</g><g>';
    graph.nodes.filter(function (n) { return n.kind === 'item'; }).concat(graph.nodes.filter(function (n) { return n.kind === 'module'; })).forEach(function (n) {
      const cls = (n.kind === 'module' ? 'n-module' : 'n-' + n.type) + (n.id === sel ? ' sel' : '') + (n.id === ui.fresh ? ' fresh' : '');
      html += '<circle class="' + cls + '" data-id="' + esc(n.id) + '" data-title="' + esc(n.label) + '" cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + n.r + '"/>';
    });
    graph.nodes.filter(function (n) { return n.kind === 'module'; }).forEach(function (n) {
      html += '<text class="m-label" x="' + n.x.toFixed(1) + '" y="' + (n.y - n.r - 6).toFixed(1) + '" text-anchor="middle">' + esc(n.label) + '</text>';
    });
    html += '</g>';
    svg.innerHTML = html;
  }

  function selectNode(id) {
    ui.selected = id;
    document.querySelectorAll('#map-svg circle').forEach(function (c) { c.classList.toggle('sel', c.dataset.id === id); });
    document.querySelectorAll('#map-svg line').forEach(function (l) { l.classList.toggle('hl', l.dataset.a === id || l.dataset.b === id); });
    document.getElementById('sel-card').innerHTML = selectedCard();
  }

  function filteredItems(kind) {
    const f = ui.filters[kind];
    const type = kind === 'knowledge' ? 'guide' : 'reference';
    const q = f.q.trim().toLowerCase();
    return published().filter(function (i) {
      if (i.type !== type) return false;
      if (f.m && i.module !== f.m) return false;
      if (!q) return true;
      return (i.title + ' ' + i.body + ' ' + moduleName(i.module)).toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) { return b.createdAt - a.createdAt; });
  }

  function listRows(kind) {
    const items = filteredItems(kind);
    const rows = items.map(function (i) {
      const fb = state.feedback.filter(function (f) { return f.itemId === i.id; }).length;
      return '<a class="row" href="#item/' + encodeURIComponent(i.id) + '"><div class="row-main"><div class="row-title">' + esc(i.title) + '</div>' +
        '<div class="row-text">' + esc(i.body) + '</div><div class="row-meta"><span class="chip accent">' + esc(moduleName(i.module)) + '</span>' +
        '<span>' + esc(i.author) + '</span><span>' + esc(relTime(i.createdAt)) + '</span>' + (fb ? '<span>' + fb + ' feedback</span>' : '') + '</div></div></a>';
    }).join('');
    return { count: items.length, html: rows || '<div class="empty">No items match. Clear the search or pick another module.</div>' };
  }

  function viewList(kind) {
    const f = ui.filters[kind];
    const rows = listRows(kind);
    const title = kind === 'knowledge' ? 'Knowledge' : 'Library';
    const sub = kind === 'knowledge' ? 'Guides written by the core team. Read them before you make content.' : 'References sent by members and the core team. Each one passed review before it was published here.';
    return pageHead(title, sub) +
      '<div class="toolbar"><label class="field grow"><span class="field-label">Search</span><input class="input" type="search" data-filter="' + kind + '" data-key="q" placeholder="Title, text or module" value="' + esc(f.q) + '"></label>' +
      '<label class="field"><span class="field-label">Module</span><select class="select" data-filter="' + kind + '" data-key="m">' + moduleOptions(f.m, true) + '</select></label>' +
      '<span class="count" id="list-count">' + countLabel(rows.count) + '</span></div>' +
      '<div class="list" id="list-rows">' + rows.html + '</div>';
  }

  function viewItem(id) {
    const item = itemById(id);
    if (!item || (item.status !== 'published' && state.role !== 'owner')) {
      return '<a class="back" href="#library">Back to Library</a><div class="card empty">This item is not available. It may have been archived.</div>';
    }
    const backRoute = item.type === 'guide' ? 'knowledge' : 'library';
    const link = safeUrl(item.link);
    const fb = state.feedback.filter(function (f) { return f.itemId === item.id; }).sort(function (a, b) { return a.createdAt - b.createdAt; });
    const rel = relatedOf(item.id);
    return '<a class="back" href="#' + backRoute + '">Back to ' + sectionOf(item.type) + '</a><article class="article">' +
      (item.status !== 'published' ? '<div class="notice">This item is archived. Only the owner can see it.</div>' : '') +
      '<div class="row-meta"><span class="chip accent">' + esc(moduleName(item.module)) + '</span><span>' + typeLabel(item.type) + '</span><span>' + esc(item.author) + '</span><span>' + esc(relTime(item.createdAt)) + '</span></div>' +
      '<h1>' + esc(item.title) + '</h1><div class="body">' + renderBody(item.body) + '</div>' +
      (link ? '<p style="margin-top:16px">Link: <a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + esc(link) + '</a></p>' : '') +
      (rel.length ? '<div style="margin-top:20px"><div class="field-label">Related</div><div class="sel-meta">' + rel.map(function (r) { return '<a class="chip" href="#item/' + encodeURIComponent(r.id) + '">' + esc(r.title) + '</a>'; }).join('') + '</div></div>' : '') +
      '<section class="card feedback"><div class="card-head"><h2>Feedback</h2><p>' + fb.length + ' so far</p></div>' +
      (fb.map(function (f) { return '<div class="fb-item"><div class="fb-who">' + esc(f.author) + ', ' + esc(relTime(f.createdAt)) + '</div><div>' + esc(f.text) + '</div></div>'; }).join('') || '<p class="hint">No feedback yet.</p>') +
      '<form class="form" data-form="feedback" data-id="' + esc(item.id) + '" style="margin-top:16px"><label class="field"><span class="field-label">Your feedback as ' + esc(me()) + '</span>' +
      '<textarea class="textarea" name="text" maxlength="600" placeholder="What worked, what is missing, what should change"></textarea></label>' +
      '<div class="form-actions"><button class="btn" type="submit">Send feedback</button><span class="form-error" data-error></span></div></form></section></article>';
  }

  function viewSend() {
    const mine = state.submissions.filter(function (s) { return s.author === me(); }).sort(function (a, b) { return b.createdAt - a.createdAt; });
    const rows = mine.map(function (s) {
      return '<div class="row"><div class="row-main"><div class="row-title">' + esc(s.title) + '</div>' +
        '<div class="row-meta"><span class="chip accent">' + esc(moduleName(s.module)) + '</span><span>' + esc(relTime(s.createdAt)) + '</span></div>' +
        (s.status === 'rejected' && s.reason ? '<div class="reason">Reason: ' + esc(s.reason) + '</div>' : '') +
        (s.status === 'approved' && s.itemId ? '<div class="row-meta"><a href="#item/' + encodeURIComponent(s.itemId) + '">Open in Library</a></div>' : '') +
        '</div><div class="row-side">' + statusPill(s.status === 'pending' ? 'pending' : s.status) + '</div></div>';
    }).join('');
    return pageHead('Send a reference', 'Share a link, a pattern or an idea. It goes to the review queue first. The core team publishes it to the Library after approval.') +
      '<div class="split"><section class="card">' +
      (ui.sendNotice ? '<div class="notice ok" style="margin-bottom:16px">Sent to review. It will appear in the Library after a core team member approves it.</div>' : '') +
      '<form class="form" data-form="send" novalidate>' +
      '<label class="field"><span class="field-label">Title</span><input class="input" name="title" maxlength="120" placeholder="Short name for the reference"></label>' +
      '<div class="form-row"><label class="field"><span class="field-label">Module</span><select class="select" name="module">' + moduleOptions('', false) + '</select></label>' +
      '<label class="field"><span class="field-label">Link (optional)</span><input class="input" name="link" maxlength="300" placeholder="https://"></label></div>' +
      '<label class="field"><span class="field-label">Note</span><textarea class="textarea" name="note" maxlength="1000" placeholder="Why it is useful and how the team could use it"></textarea></label>' +
      '<div class="form-actions"><button class="btn" type="submit">Send to review</button><span class="form-error" data-error></span></div></form></section>' +
      '<section><div class="card-head"><h2>Your submissions</h2></div><div class="list">' + (rows || '<div class="empty">You have not sent anything yet.</div>') + '</div></section></div>';
  }

  function viewReview() {
    const tab = ui.reviewTab;
    const counts = { pending: 0, approved: 0, rejected: 0 };
    state.submissions.forEach(function (s) { counts[s.status]++; });
    const list = state.submissions.filter(function (s) { return tab === 'all' || s.status === tab; }).sort(function (a, b) { return b.createdAt - a.createdAt; });
    const tabs = [['pending', 'Pending', counts.pending], ['approved', 'Approved', counts.approved], ['rejected', 'Rejected', counts.rejected], ['all', 'All', state.submissions.length]];
    const rows = list.map(function (s) {
      const link = safeUrl(s.link);
      return '<div class="row" data-sub="' + esc(s.id) + '"><div class="row-main"><div class="row-title">' + esc(s.title) + '</div>' +
        (s.note ? '<div class="row-text">' + esc(s.note) + '</div>' : '') +
        '<div class="row-meta"><span class="chip accent">' + esc(moduleName(s.module)) + '</span><span>from ' + esc(s.author) + '</span><span>' + esc(relTime(s.createdAt)) + '</span>' +
        (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + esc(link) + '</a>' : '') +
        (s.reviewedBy ? '<span>reviewed by ' + esc(s.reviewedBy) + '</span>' : '') + '</div>' +
        (s.status === 'rejected' && s.reason ? '<div class="reason">Reason: ' + esc(s.reason) + '</div>' : '') +
        '</div><div class="row-side">' +
        (s.status === 'pending'
          ? '<button class="btn btn-sm" data-act="approve" data-id="' + esc(s.id) + '">Approve</button><button class="btn btn-danger btn-sm" data-act="reject" data-id="' + esc(s.id) + '">Reject</button>'
          : statusPill(s.status) + (s.itemId ? '<a class="btn btn-ghost btn-sm" href="#item/' + encodeURIComponent(s.itemId) + '">Open</a>' : '')) +
        '</div></div>';
    }).join('');
    return pageHead('Review', 'Check what members sent. Approve publishes it to the Library and adds it to the map. Reject needs a reason the sender can read.') +
      '<div class="tabs">' + tabs.map(function (t) { return '<button class="tab' + (t[0] === tab ? ' on' : '') + '" data-act="review-tab" data-tab="' + t[0] + '">' + t[1] + '<span class="n">' + t[2] + '</span></button>'; }).join('') + '</div>' +
      '<div class="list">' + (rows || '<div class="empty">Nothing here. The queue is clear.</div>') + '</div>';
  }

  function orderRow(o) {
    const control = isStaff()
      ? '<label class="field"><span class="field-label">Status</span><select class="select" data-change="order-status" data-id="' + esc(o.id) + '" style="min-width:150px">' +
          ORDER_STATUSES.map(function (s) { return '<option' + (s === o.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>'
      : statusPill(o.status);
    return '<div class="row" data-order="' + esc(o.id) + '"><div class="row-main"><div class="row-title">' + esc(o.title) + '</div>' +
      (o.detail ? '<div class="row-text">' + esc(o.detail) + '</div>' : '') +
      '<div class="row-meta">' + (o.module ? '<span class="chip accent">' + esc(moduleName(o.module)) + '</span>' : '') +
      (isStaff() ? '<span>from ' + esc(o.author) + '</span>' : '') + '<span>created ' + esc(relTime(o.createdAt)) + '</span>' +
      '<span>updated ' + esc(relTime(o.updatedAt || o.createdAt)) + '</span><span>via ' + (o.source === 'assistant' ? 'Assistant' : 'form') + '</span></div></div>' +
      '<div class="row-side">' + control + '</div></div>';
  }

  function viewOrders() {
    const list = visibleOrders().slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    const tab = ui.ordersTab;
    const shown = list.filter(function (o) { return tab === 'all' || (tab === 'open' ? o.status !== 'Done' : o.status === 'Done'); });
    const tabs = [['open', 'Open', list.filter(function (o) { return o.status !== 'Done'; }).length], ['done', 'Done', list.filter(function (o) { return o.status === 'Done'; }).length], ['all', 'All', list.length]];
    const listHtml = '<div class="tabs">' + tabs.map(function (t) { return '<button class="tab' + (t[0] === tab ? ' on' : '') + '" data-act="orders-tab" data-tab="' + t[0] + '">' + t[1] + '<span class="n">' + t[2] + '</span></button>'; }).join('') + '</div>' +
      '<div class="list" id="orders-list">' + (shown.map(orderRow).join('') || '<div class="empty">No orders here.</div>') + '</div>';
    const form = '<section class="card"><div class="card-head"><h2>New order</h2></div><form class="form" data-form="order" novalidate>' +
      '<label class="field"><span class="field-label">What do you need</span><input class="input" name="title" maxlength="120" placeholder="For example: five hooks for a recipe video"></label>' +
      '<label class="field"><span class="field-label">Module</span><select class="select" name="module">' + moduleOptions('', false) + '</select></label>' +
      '<label class="field"><span class="field-label">Details</span><textarea class="textarea" name="detail" maxlength="1000" placeholder="Product, tone, length, deadline"></textarea></label>' +
      '<div class="form-actions"><button class="btn" type="submit">Create order</button><span class="form-error" data-error></span></div></form></section>';
    if (isStaff()) {
      return pageHead('Orders', 'All content orders from members. Change the status as work moves: New, In progress, Done. Members see the change right away.') + listHtml;
    }
    return pageHead('Orders', 'Ask the core team for content. Follow the status here: New, In progress, Done.') +
      '<div class="split" style="grid-template-columns:minmax(0,1fr) 400px"><section>' + listHtml + '</section>' + form + '</div>';
  }

  function chatState() {
    const user = me();
    let c = state.chat[user];
    if (!c || typeof c !== 'object' || !Array.isArray(c.messages)) c = state.chat[user] = { day: today(), used: 0, messages: [] };
    if (c.day !== today()) { c.day = today(); c.used = 0; }
    return c;
  }

  function messageHtml(m) {
    if (m.role === 'user') return '<div class="msg user">' + esc(m.text) + '</div>';
    const sources = (m.sources || []).map(itemById).filter(function (i) { return i && i.status === 'published'; });
    return '<div class="msg bot">' + esc(m.text) +
      (sources.length ? '<div class="sources">' + sources.map(function (i) {
        return '<a class="source" href="#item/' + encodeURIComponent(i.id) + '">' + esc(i.title) + '<small>' + typeLabel(i.type) + ' in ' + esc(moduleName(i.module)) + '</small></a>';
      }).join('') + '</div>' : '') +
      (m.orderId ? '<div class="sources"><a class="source" href="#orders">Open Orders<small>Order status: ' + esc((state.orders.find(function (o) { return o.id === m.orderId; }) || {}).status || 'removed') + '</small></a></div>' : '') +
      '</div>';
  }

  function viewAssistant() {
    const c = chatState();
    const left = DAILY_LIMIT - c.used;
    const mine = state.orders.filter(function (o) { return o.author === me(); }).sort(function (a, b) { return b.createdAt - a.createdAt; });
    const suggestions = ['Hook ideas for short video', 'Best posting times', 'order: five captions for a bakery opening week'];
    const log = c.messages.length ? c.messages.map(messageHtml).join('') :
      '<div class="chat-empty"><p>Ask about hooks, captions, posting times or risks. Answers list the hub items they came from. Start a message with "order:" to create a content order.</p>' +
      '<div class="suggest">' + suggestions.map(function (s) { return '<button class="btn btn-ghost btn-sm" data-act="suggest" data-text="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div></div>';
    return pageHead('Assistant', 'Search the hub by asking in plain words, or place an order from the chat.') +
      '<div class="split"><section class="card chat"><div class="chat-head"><span class="limit" id="msg-left">Messages left today: <b>' + left + '</b> of ' + DAILY_LIMIT + '</span>' +
      '<button class="btn btn-ghost btn-sm" data-act="chat-clear">New conversation</button></div>' +
      '<div class="demo-banner">Offline demo. No AI model is used: replies come from a keyword search over this hub\'s own items.</div>' +
      '<div class="chat-log" id="chat-log">' + log + '</div>' +
      '<form class="chat-form" data-form="chat"><input class="input" name="text" maxlength="500" autocomplete="off" placeholder="' + (left > 0 ? 'Ask a question or type order: ...' : 'Daily limit reached. It resets tomorrow.') + '"' + (left > 0 ? '' : ' disabled') + '>' +
      '<button class="btn" type="submit"' + (left > 0 ? '' : ' disabled') + '>Send</button></form></section>' +
      '<section class="card"><div class="card-head"><h2>My orders</h2><a href="#orders">All orders</a></div>' +
      (mine.length ? '<ul class="activity">' + mine.slice(0, 6).map(function (o) { return '<li><div>' + esc(o.title) + '</div><div class="who">' + statusPill(o.status) + ' ' + esc(relTime(o.createdAt)) + '</div></li>'; }).join('') + '</ul>'
        : '<p class="hint">No orders yet. Type "order:" and what you need.</p>') + '</section></div>';
  }

  function tokens(text) {
    return (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter(function (t) { return t.length > 1 && !STOP.has(t); })
      .map(function (t) { return t.length > 4 && /s$/.test(t) && !/ss$/.test(t) ? t.slice(0, -1) : t; });
  }

  function searchItems(text) {
    const words = tokens(text);
    if (!words.length) return { words: words, hits: [] };
    const hits = published().map(function (i) {
      const title = i.title.toLowerCase();
      const body = i.body.toLowerCase();
      const mod = moduleName(i.module).toLowerCase();
      let score = 0;
      let matched = 0;
      words.forEach(function (w) {
        let s = 0;
        if (title.indexOf(w) !== -1) s += 3;
        if (mod.indexOf(w) !== -1) s += 2;
        if (body.indexOf(w) !== -1) s += 1;
        if (s) matched++;
        score += s;
      });
      return { item: i, score: score + matched * 2 };
    }).filter(function (h) { return h.score > 2; }).sort(function (a, b) { return b.score - a.score; });
    return { words: words, hits: hits.slice(0, 4).map(function (h) { return h.item; }) };
  }

  function guessModule(text) {
    const words = tokens(text);
    let best = '';
    let bestScore = 0;
    state.modules.forEach(function (m) {
      const hay = (m.name + ' ' + m.description).toLowerCase();
      const score = words.filter(function (w) { return hay.indexOf(w) !== -1; }).length;
      if (score > bestScore) { best = m.id; bestScore = score; }
    });
    return best;
  }

  function answer(text) {
    const orderMatch = text.match(/^\s*order\s*:\s*([\s\S]*)$/i);
    if (orderMatch) {
      const detail = orderMatch[1].trim();
      if (detail.length < 3) return { role: 'bot', text: 'Write what you need after "order:", for example "order: three captions for a product launch".' };
      const order = {
        id: uid('ord'), title: capitalize(detail.length > 90 ? detail.slice(0, 87) + '...' : detail), detail: detail.length > 90 ? detail : '',
        module: guessModule(detail), author: me(), createdAt: Date.now(), updatedAt: Date.now(), status: 'New', source: 'assistant'
      };
      state.orders.push(order);
      logActivity('Order created: ' + order.title);
      return { role: 'bot', text: 'Order created: "' + order.title + '". Status: New. The core team sees it in Orders, and the status updates there.', orderId: order.id };
    }
    if (/\b(my orders?|order status|status of my)\b/i.test(text)) {
      const mine = state.orders.filter(function (o) { return o.author === me(); });
      if (!mine.length) return { role: 'bot', text: 'You have no orders yet. Start a message with "order:" to create one.' };
      return { role: 'bot', text: 'Your orders:\n' + mine.map(function (o) { return '- ' + o.title + ': ' + o.status; }).join('\n') };
    }
    const result = searchItems(text);
    if (!result.hits.length) {
      return { role: 'bot', text: 'No items match' + (result.words.length ? ' "' + result.words.join(', ') + '"' : ' that message') + '. Try another word, such as hook, caption, posting or risk. To ask the core team directly, start with "order:".' };
    }
    const top = result.hits[0];
    return {
      role: 'bot',
      text: 'Found ' + result.hits.length + ' matching item' + (result.hits.length > 1 ? 's' : '') + ' for "' + result.words.join(', ') + '".\n\nTop match, ' + top.title + ': ' + top.body,
      sources: result.hits.map(function (i) { return i.id; })
    };
  }

  function openModal(opts) {
    const root = document.getElementById('modal-root');
    root.innerHTML = '<div class="modal-back" data-act="modal-cancel"><form class="card modal" data-form="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<h2 id="modal-title">' + esc(opts.title) + '</h2><p>' + esc(opts.text) + '</p>' +
      (opts.input ? '<label class="field"><span class="field-label">' + esc(opts.input) + '</span><textarea class="textarea" name="value" maxlength="400"></textarea></label><span class="form-error" data-error></span>' : '') +
      '<div class="form-actions"><button type="button" class="btn btn-ghost" data-act="modal-cancel">Cancel</button><button type="submit" class="btn' + (opts.danger ? ' btn-danger' : '') + '">' + esc(opts.confirm) + '</button></div></form></div>';
    openModal.current = opts;
    const field = root.querySelector('textarea') || root.querySelector('button[type=submit]');
    field.focus();
  }

  function closeModal() {
    document.getElementById('modal-root').innerHTML = '';
    openModal.current = null;
  }

  function filteredManage() {
    const f = ui.filters.manage;
    const q = f.q.trim().toLowerCase();
    return state.items.filter(function (i) {
      if (!f.archived && i.status === 'archived') return false;
      if (f.m && i.module !== f.m) return false;
      return !q || (i.title + ' ' + i.body).toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) { return b.createdAt - a.createdAt; });
  }

  function manageRows() {
    const items = filteredManage();
    return {
      count: items.length,
      html: items.map(function (i) {
        return '<tr data-item="' + esc(i.id) + '"><td class="title-cell"><a href="#item/' + encodeURIComponent(i.id) + '">' + esc(i.title) + '</a></td><td>' + typeLabel(i.type) + '</td>' +
          '<td>' + esc(moduleName(i.module)) + '</td><td>' + esc(i.author) + '</td><td>' + statusPill(i.status) + '</td><td class="actions">' +
          '<button class="btn btn-ghost btn-sm" data-act="edit-item" data-id="' + esc(i.id) + '">Edit</button>' +
          (i.status === 'published'
            ? '<button class="btn btn-danger btn-sm" data-act="archive-item" data-id="' + esc(i.id) + '">Archive</button>'
            : '<button class="btn btn-ghost btn-sm" data-act="restore-item" data-id="' + esc(i.id) + '">Restore</button>') +
          '</td></tr>';
      }).join('') || '<tr><td colspan="6" class="empty">No items match.</td></tr>'
    };
  }

  function itemForm() {
    const editing = ui.editing;
    if (!editing) return '';
    const item = editing === 'new' ? { title: '', type: 'guide', module: state.modules[0] ? state.modules[0].id : '', link: '', body: '' } : itemById(editing);
    if (!item) return '';
    return '<section class="card" style="margin-bottom:16px"><div class="card-head"><h2>' + (editing === 'new' ? 'New item' : 'Edit item') + '</h2></div>' +
      '<form class="form" data-form="item" novalidate>' +
      '<label class="field"><span class="field-label">Title</span><input class="input" name="title" maxlength="120" value="' + esc(item.title) + '"></label>' +
      '<div class="form-row"><label class="field"><span class="field-label">Type</span><select class="select" name="type">' +
        '<option value="guide"' + (item.type === 'guide' ? ' selected' : '') + '>Guide (Knowledge)</option><option value="reference"' + (item.type === 'reference' ? ' selected' : '') + '>Reference (Library)</option></select></label>' +
      '<label class="field"><span class="field-label">Module</span><select class="select" name="module">' + moduleOptions(item.module, false) + '</select></label></div>' +
      '<label class="field"><span class="field-label">Link (optional)</span><input class="input" name="link" maxlength="300" placeholder="https://" value="' + esc(item.link) + '"></label>' +
      '<label class="field"><span class="field-label">Text</span><textarea class="textarea" name="body" maxlength="4000" rows="6">' + esc(item.body) + '</textarea><span class="hint">Blank line starts a new paragraph. Lines starting with "- " become a list.</span></label>' +
      '<div class="form-actions"><button class="btn" type="submit">' + (editing === 'new' ? 'Publish item' : 'Save changes') + '</button><button class="btn btn-ghost" type="button" data-act="cancel-edit">Cancel</button><span class="form-error" data-error></span></div>' +
      '</form></section>';
  }

  function viewManage() {
    const f = ui.filters.manage;
    const rows = manageRows();
    return pageHead('Manage items', 'Write, edit and archive every item in the hub. Archived items leave the Library, Knowledge and the map.', '<button class="btn" data-act="new-item">New item</button>') +
      itemForm() +
      '<div class="toolbar"><label class="field grow"><span class="field-label">Search</span><input class="input" type="search" data-filter="manage" data-key="q" placeholder="Title or text" value="' + esc(f.q) + '"></label>' +
      '<label class="field"><span class="field-label">Module</span><select class="select" data-filter="manage" data-key="m">' + moduleOptions(f.m, true) + '</select></label>' +
      '<label class="check"><input type="checkbox" data-filter="manage" data-key="archived"' + (f.archived ? ' checked' : '') + '> Show archived</label>' +
      '<span class="count" id="list-count">' + countLabel(rows.count) + '</span></div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>Title</th><th>Type</th><th>Module</th><th>Author</th><th>Status</th><th></th></tr></thead><tbody id="manage-rows">' + rows.html + '</tbody></table></div>';
  }

  function viewModules() {
    const rows = state.modules.map(function (m) {
      const n = published().filter(function (i) { return i.module === m.id; }).length;
      if (ui.editingModule === m.id) {
        return '<div class="row"><form class="form row-main" data-form="module" data-id="' + esc(m.id) + '" novalidate><div class="form-row">' +
          '<label class="field"><span class="field-label">Name</span><input class="input" name="name" maxlength="40" value="' + esc(m.name) + '"></label>' +
          '<label class="field"><span class="field-label">Description</span><input class="input" name="description" maxlength="160" value="' + esc(m.description) + '"></label></div>' +
          '<div class="form-actions"><button class="btn btn-sm" type="submit">Save</button><button class="btn btn-ghost btn-sm" type="button" data-act="cancel-module">Cancel</button><span class="form-error" data-error></span></div></form></div>';
      }
      return '<div class="row"><div class="row-main"><div class="row-title">' + esc(m.name) + '</div><div class="row-text">' + esc(m.description) + '</div></div>' +
        '<div class="row-side"><span class="chip">' + countLabel(n) + '</span><button class="btn btn-ghost btn-sm" data-act="edit-module" data-id="' + esc(m.id) + '">Edit</button></div></div>';
    }).join('');
    return pageHead('Modules', 'Modules group items on the map and in every list. Rename a module or add a new one.') +
      '<div class="split"><div class="list">' + rows + '</div>' +
      '<section class="card"><div class="card-head"><h2>Add module</h2></div><form class="form" data-form="module" data-id="" novalidate>' +
      '<label class="field"><span class="field-label">Name</span><input class="input" name="name" maxlength="40" placeholder="For example: Live streams"></label>' +
      '<label class="field"><span class="field-label">Description</span><textarea class="textarea" name="description" maxlength="160"></textarea></label>' +
      '<div class="form-actions"><button class="btn" type="submit">Add module</button><span class="form-error" data-error></span></div></form></section></div>';
  }

  function formError(form, text) {
    const el = form.querySelector('[data-error]');
    if (el) el.textContent = text;
  }

  function val(form, name) {
    const el = form.elements[name];
    return el ? String(el.value).trim() : '';
  }

  const forms = {
    feedback: function (form) {
      const text = val(form, 'text');
      if (text.length < 3) return formError(form, 'Write at least a few words.');
      const item = itemById(form.dataset.id);
      state.feedback.push({ id: uid('fb'), itemId: item.id, author: me(), text: text, createdAt: Date.now() });
      logActivity('Feedback on: ' + item.title);
      save();
      toast('Feedback saved.');
      render();
    },
    send: function (form) {
      const title = val(form, 'title');
      const link = val(form, 'link');
      if (title.length < 3) return formError(form, 'Add a title of at least 3 characters.');
      if (link && !safeUrl(link)) return formError(form, 'The link must start with http:// or https://.');
      state.submissions.push({ id: uid('sub'), title: title, module: val(form, 'module'), link: link, note: val(form, 'note'), author: me(), createdAt: Date.now(), status: 'pending', reason: '', itemId: '' });
      logActivity('Reference sent for review: ' + title);
      ui.sendNotice = true;
      save();
      render();
    },
    order: function (form) {
      const title = val(form, 'title');
      if (title.length < 3) return formError(form, 'Describe the order in at least 3 characters.');
      const now = Date.now();
      state.orders.push({ id: uid('ord'), title: title, detail: val(form, 'detail'), module: val(form, 'module'), author: me(), createdAt: now, updatedAt: now, status: 'New', source: 'form' });
      logActivity('Order created: ' + title);
      ui.ordersTab = 'open';
      save();
      toast('Order created. Status: New.');
      render();
    },
    chat: function (form) {
      const text = val(form, 'text');
      if (!text) return;
      sendChat(text);
    },
    item: function (form) {
      const title = val(form, 'title');
      const link = val(form, 'link');
      if (title.length < 3) return formError(form, 'Add a title of at least 3 characters.');
      if (link && !safeUrl(link)) return formError(form, 'The link must start with http:// or https://.');
      const data = { title: title, type: val(form, 'type') === 'reference' ? 'reference' : 'guide', module: val(form, 'module'), link: link, body: val(form, 'body') };
      if (ui.editing === 'new') {
        const item = Object.assign({ id: uid('it'), author: me(), createdAt: Date.now(), status: 'published', related: [] }, data);
        state.items.push(item);
        logActivity('Item published: ' + title);
        toast('Item published.');
      } else {
        Object.assign(itemById(ui.editing), data);
        logActivity('Item edited: ' + title);
        toast('Changes saved.');
      }
      ui.editing = null;
      save();
      render();
    },
    module: function (form) {
      const name = val(form, 'name');
      if (name.length < 2) return formError(form, 'Add a name of at least 2 characters.');
      const clash = state.modules.find(function (m) { return m.name.toLowerCase() === name.toLowerCase() && m.id !== form.dataset.id; });
      if (clash) return formError(form, 'A module with this name already exists.');
      if (form.dataset.id) {
        Object.assign(moduleById(form.dataset.id), { name: name, description: val(form, 'description') });
        logActivity('Module renamed: ' + name);
        ui.editingModule = null;
        toast('Module saved.');
      } else {
        state.modules.push({ id: uid('m-'), name: name, description: val(form, 'description') });
        logActivity('Module added: ' + name);
        toast('Module added. It appears on the map.');
      }
      save();
      render();
    },
    modal: function (form) {
      const opts = openModal.current;
      const value = val(form, 'value');
      if (opts.input && value.length < 3) return formError(form, 'Write a reason of at least 3 characters.');
      closeModal();
      opts.onConfirm(value);
    }
  };

  function sendChat(text) {
    const c = chatState();
    if (c.used >= DAILY_LIMIT) return;
    c.used++;
    c.messages.push({ role: 'user', text: text });
    c.messages.push(answer(text));
    c.messages = c.messages.slice(-60);
    save();
    render();
    const input = document.querySelector('[data-form="chat"] input');
    if (input && !input.disabled) input.focus();
  }

  function approve(id) {
    const s = state.submissions.find(function (x) { return x.id === id; });
    if (!s || s.status !== 'pending') return;
    const item = {
      id: uid('it'), module: moduleById(s.module) ? s.module : state.modules[0].id, type: 'reference', title: s.title,
      body: s.note || 'Reference sent by ' + s.author + '.', link: s.link, author: s.author, createdAt: Date.now(), status: 'published', related: []
    };
    state.items.push(item);
    Object.assign(s, { status: 'approved', itemId: item.id, reviewedBy: me() });
    logActivity('Approved and published: ' + s.title);
    ui.fresh = item.id;
    save();
    toast('Published to the Library. It is now a node on the map.');
    render();
  }

  function reject(id) {
    const s = state.submissions.find(function (x) { return x.id === id; });
    if (!s || s.status !== 'pending') return;
    openModal({
      title: 'Reject submission', text: '"' + s.title + '" from ' + s.author + '. The sender will see your reason.',
      input: 'Reason', confirm: 'Reject', danger: true,
      onConfirm: function (reason) {
        Object.assign(s, { status: 'rejected', reason: reason, reviewedBy: me() });
        logActivity('Rejected: ' + s.title);
        save();
        toast('Rejected. The sender can read the reason.');
        render();
      }
    });
  }

  const actions = {
    role: function (el) {
      state.role = el.dataset.role;
      ui.editing = null;
      ui.editingModule = null;
      ui.sendNotice = false;
      save();
      const r = parseRoute();
      if (ROUTES[r.name] && ROUTES[r.name].indexOf(state.role) === -1) location.hash = '#home';
      else render();
      toast('Now viewing as ' + whoLabel() + '.');
    },
    reset: function () {
      openModal({
        title: 'Reset demo data', text: 'This removes everything added in this browser and restores the original demo data.',
        confirm: 'Reset', danger: true,
        onConfirm: function () {
          state = seed();
          save();
          ui.selected = null;
          ui.fresh = null;
          ui.editing = null;
          ui.editingModule = null;
          ui.sendNotice = false;
          layoutCache = { key: '', pos: {} };
          if (location.hash !== '#home') location.hash = '#home';
          else render();
          toast('Demo data restored.');
        }
      });
    },
    'modal-cancel': function (el, ev) {
      if (ev.target === el) closeModal();
    },
    approve: function (el) { approve(el.dataset.id); },
    reject: function (el) { reject(el.dataset.id); },
    'review-tab': function (el) { ui.reviewTab = el.dataset.tab; render(); },
    'orders-tab': function (el) { ui.ordersTab = el.dataset.tab; render(); },
    suggest: function (el) { sendChat(el.dataset.text); },
    'chat-clear': function () { chatState().messages = []; save(); render(); },
    'new-item': function () { ui.editing = 'new'; render(); document.querySelector('[data-form="item"] input').focus(); },
    'edit-item': function (el) { ui.editing = el.dataset.id; render(); document.getElementById('main').scrollTo(0, 0); window.scrollTo(0, 0); },
    'cancel-edit': function () { ui.editing = null; render(); },
    'archive-item': function (el) {
      const item = itemById(el.dataset.id);
      item.status = 'archived';
      if (ui.selected === item.id) ui.selected = null;
      logActivity('Item archived: ' + item.title);
      save();
      toast('Archived. It no longer shows in lists or on the map.');
      render();
    },
    'restore-item': function (el) {
      const item = itemById(el.dataset.id);
      item.status = 'published';
      logActivity('Item restored: ' + item.title);
      save();
      toast('Restored.');
      render();
    },
    'edit-module': function (el) { ui.editingModule = el.dataset.id; render(); },
    'cancel-module': function () { ui.editingModule = null; render(); }
  };

  document.addEventListener('click', function (ev) {
    const circle = ev.target.closest('#map-svg circle');
    if (circle) { selectNode(circle.dataset.id); return; }
    const el = ev.target.closest('[data-act]');
    if (el && actions[el.dataset.act]) actions[el.dataset.act](el, ev);
  });

  document.addEventListener('submit', function (ev) {
    const form = ev.target.closest('[data-form]');
    if (!form || !forms[form.dataset.form]) return;
    ev.preventDefault();
    formError(form, '');
    forms[form.dataset.form](form);
  });

  function onFilter(ev) {
    const el = ev.target.closest('[data-filter]');
    if (!el) return;
    const kind = el.dataset.filter;
    ui.filters[kind][el.dataset.key] = el.type === 'checkbox' ? el.checked : el.value;
    const rows = kind === 'manage' ? manageRows() : listRows(kind);
    document.getElementById(kind === 'manage' ? 'manage-rows' : 'list-rows').innerHTML = rows.html;
    document.getElementById('list-count').textContent = countLabel(rows.count);
  }

  document.addEventListener('input', onFilter);

  document.addEventListener('change', function (ev) {
    const el = ev.target.closest('[data-change="order-status"]');
    if (!el) return;
    const order = state.orders.find(function (o) { return o.id === el.dataset.id; });
    if (!order || ORDER_STATUSES.indexOf(el.value) === -1) return;
    order.status = el.value;
    order.updatedAt = Date.now();
    logActivity('Order moved to ' + order.status + ': ' + order.title);
    save();
    toast('Order status: ' + order.status + '.');
    render();
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && openModal.current) closeModal();
  });

  document.addEventListener('mouseover', function (ev) {
    const circle = ev.target.closest('#map-svg circle');
    const tip = document.getElementById('map-tip');
    if (!tip) return;
    if (!circle) { tip.hidden = true; return; }
    const box = document.getElementById('map').getBoundingClientRect();
    tip.textContent = circle.dataset.title;
    tip.style.left = (ev.clientX - box.left) + 'px';
    tip.style.top = (ev.clientY - box.top) + 'px';
    tip.hidden = false;
  });

  window.addEventListener('hashchange', function () {
    ui.sendNotice = false;
    render();
    window.scrollTo(0, 0);
  });

  render();
})();
