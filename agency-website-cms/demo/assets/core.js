'use strict';

const STORAGE_KEY = 'agency-cms-demo:v1';
const SCHEMA_VERSION = 1;
const PER_PAGE = 6;
const VERSION_LIMIT = 10;
const ACTIVITY_LIMIT = 20;
const DEFAULT_SITE_URL = 'https://www.example.com';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ESCAPES[c]);
const clone = value => JSON.parse(JSON.stringify(value));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function slugify(text) {
  return String(text).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
}

function formatDate(ymd) {
  const d = new Date(`${ymd}T00:00:00`);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatTime(iso) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function truncate(text, max) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function isContent(d) {
  return Boolean(d) && typeof d.title === 'string' && typeof d.slug === 'string' && typeof d.excerpt === 'string'
    && typeof d.body === 'string' && d.cover && typeof d.cover.img === 'string' && typeof d.cover.alt === 'string'
    && Array.isArray(d.gallery) && Array.isArray(d.tags) && d.seo && typeof d.seo.title === 'string'
    && typeof d.seo.description === 'string' && typeof d.publishedAt === 'string';
}

function isValidState(s) {
  return Boolean(s) && s.version === SCHEMA_VERSION && s.company && typeof s.company.name === 'string'
    && Array.isArray(s.company.services) && Array.isArray(s.categories) && Array.isArray(s.activity)
    && Array.isArray(s.articles) && s.articles.every(a => a && a.id && isContent(a.data)
      && (a.live === null || isContent(a.live)) && Array.isArray(a.versions));
}

const store = {
  state: null,
  persistent: true,
  load() {
    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch {
      this.persistent = false;
    }
    let parsed = null;
    try {
      parsed = raw ? JSON.parse(raw) : null;
    } catch {
      parsed = null;
    }
    if (isValidState(parsed)) {
      this.state = parsed;
    } else {
      this.state = buildSeed();
      this.save();
    }
  },
  save() {
    if (!this.persistent) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      this.persistent = false;
    }
  },
  reset() {
    this.state = buildSeed();
    this.save();
  }
};

const company = () => store.state.company;
const categoryById = id => store.state.categories.find(c => c.id === id);
const categoryBySlug = slug => store.state.categories.find(c => c.slug === slug);

function siteUrl() {
  const url = company().website;
  return /^https?:\/\/[^\s/]+/i.test(url) ? url.replace(/\/+$/, '') : DEFAULT_SITE_URL;
}

function publishedArticles() {
  return store.state.articles.filter(a => a.live)
    .map(a => ({ id: a.id, updatedAt: a.liveAt || a.updatedAt, ...a.live }))
    .sort((x, y) => y.publishedAt.localeCompare(x.publishedAt) || x.title.localeCompare(y.title));
}

function logActivity(message, also = []) {
  store.state.activity.unshift({ at: new Date().toISOString(), message, also });
  store.state.activity = store.state.activity.slice(0, ACTIVITY_LIMIT);
}

function revalidate(paths) {
  const unique = [...new Set(paths.filter(Boolean))];
  logActivity(`Site refreshed: ${unique[0]}`, unique.slice(1));
}

const BLOCK_TAGS = { P: 'p', DIV: 'p', H1: 'h2', H2: 'h2', H3: 'h3', H4: 'h3', H5: 'h3', H6: 'h3', LI: 'p', BLOCKQUOTE: 'p' };
const CONTAINER_TAGS = ['UL', 'OL', 'SECTION', 'ARTICLE'];
const DROP_TAGS = ['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'svg', 'SVG', 'IMG', 'VIDEO', 'AUDIO', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'NOSCRIPT', 'META', 'LINK'];
const SAFE_HREF = /^(https?:\/\/|mailto:|#\/|\/)/i;

function sanitizeInline(node) {
  if (node.nodeType === Node.TEXT_NODE) return esc(node.textContent);
  if (node.nodeType !== Node.ELEMENT_NODE || DROP_TAGS.includes(node.tagName)) return '';
  const inner = [...node.childNodes].map(sanitizeInline).join('');
  switch (node.tagName) {
    case 'STRONG':
    case 'B':
      return inner ? `<strong>${inner}</strong>` : '';
    case 'EM':
    case 'I':
      return inner ? `<em>${inner}</em>` : '';
    case 'A': {
      const href = (node.getAttribute('href') || '').trim();
      return SAFE_HREF.test(href) ? `<a href="${esc(href)}">${inner}</a>` : inner;
    }
    case 'BR':
      return '<br>';
    default:
      return inner;
  }
}

function sanitizeHtml(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(html ?? '');
  const out = [];
  let pending = '';
  const flush = () => {
    if (pending.replace(/<br>/g, '').trim()) out.push(`<p>${pending.trim()}</p>`);
    pending = '';
  };
  const walk = parent => {
    for (const node of parent.childNodes) {
      const tag = node.nodeType === Node.ELEMENT_NODE ? node.tagName : '';
      if (BLOCK_TAGS[tag]) {
        flush();
        const inner = [...node.childNodes].map(sanitizeInline).join('').trim();
        if (inner.replace(/<br>/g, '').trim()) out.push(`<${BLOCK_TAGS[tag]}>${inner}</${BLOCK_TAGS[tag]}>`);
      } else if (CONTAINER_TAGS.includes(tag)) {
        flush();
        walk(node);
      } else {
        pending += sanitizeInline(node);
      }
    }
  };
  walk(tpl.content);
  flush();
  return out.join('\n');
}

function plainText(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(html ?? '');
  return tpl.content.textContent.replace(/\s+/g, ' ').trim();
}

function organizationLd() {
  const c = company();
  const url = siteUrl();
  return {
    '@type': 'Organization',
    '@id': `${url}/#organization`,
    name: c.name,
    url: `${url}/`,
    description: c.tagline,
    email: c.email,
    address: c.address,
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: c.email }
  };
}

function imageUrl(key) {
  return `${siteUrl()}/media/${key}-1600.webp`;
}

function setHead({ title, description, path, type = 'website', image, imageAlt, robots = 'index, follow', extra = [], jsonld = [] }) {
  const head = document.head;
  head.querySelectorAll('[data-dyn]').forEach(el => el.remove());
  const url = siteUrl() + path;
  const add = (tag, attrs) => {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    el.setAttribute('data-dyn', '');
    head.appendChild(el);
    return el;
  };
  const metaName = (name, content) => add('meta', { name, content });
  const metaProp = (property, content) => add('meta', { property, content });
  const ogImage = image ? imageUrl(image) : imageUrl('laptop');

  document.title = title;
  metaName('description', description);
  metaName('robots', robots);
  add('link', { rel: 'canonical', href: url });
  metaProp('og:site_name', company().name);
  metaProp('og:locale', 'en_US');
  metaProp('og:type', type);
  metaProp('og:title', title);
  metaProp('og:description', description);
  metaProp('og:url', url);
  metaProp('og:image', ogImage);
  metaProp('og:image:width', '1600');
  metaProp('og:image:height', '900');
  metaProp('og:image:alt', imageAlt || company().name);
  extra.forEach(([property, content]) => metaProp(property, content));
  metaName('twitter:card', 'summary_large_image');
  metaName('twitter:title', title);
  metaName('twitter:description', description);
  metaName('twitter:image', ogImage);
  const script = add('script', { type: 'application/ld+json' });
  script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': [organizationLd(), ...jsonld] }, null, 2)
    .replace(/</g, '\\u003c');
}
