'use strict';

const listFilter = { q: '', cat: '', status: '' };
const ERROR_LABELS = {
  title: 'Title', slug: 'Slug', excerpt: 'Excerpt', cover: 'Cover image', coverAlt: 'Cover alt text',
  body: 'Body', gallery: 'Gallery alt text', category: 'Category', author: 'Author', date: 'Publish date'
};
const META_TITLE_MAX = 60;
const META_DESC_MAX = 160;

let ed = null;
let lastEditor = { id: null, tab: 'content' };
let flash = '';
let catForm = null;
let companyForm = null;

function blankArticle() {
  return {
    title: '', slug: '', excerpt: '', cover: { img: '', alt: '' }, body: '', gallery: [], categoryId: '',
    tags: [], author: 'Editorial Team', publishedAt: today(), seo: { title: '', description: '' }, slugLocked: false
  };
}

const sameContent = (x, y) => JSON.stringify(x) === JSON.stringify(y);

function articleStatus(a) {
  if (!a.live) return { key: 'draft', label: 'Draft' };
  if (sameContent(a.live, a.data)) return { key: 'published', label: 'Published' };
  return { key: 'changed', label: 'Published, draft changes' };
}

function statusBadge(a) {
  const s = articleStatus(a);
  return `<span class="status status-${s.key}">${esc(s.label)}</span>`;
}

function errorText(errors, key) {
  return errors[key] ? `<p class="field-error" id="err-${key}">${esc(errors[key])}</p>` : '';
}

function takeFlash() {
  const html = flash ? `<div class="alert alert-ok" role="status">${esc(flash)}</div>` : '';
  flash = '';
  return html;
}

function activityHtml() {
  const last = store.state.activity[0];
  if (!last) return '<span class="muted">No activity yet. Publishing refreshes the affected pages on the site.</span>';
  const also = last.also.length ? `<span class="muted"> · also ${esc(last.also.join(', '))}</span>` : '';
  return `<span class="act-msg">${esc(last.message)}</span>${also}<span class="muted"> · ${esc(formatTime(last.at))}</span>`;
}

function shell(page) {
  const link = (key, href, label) => `<a href="${href}"${page.nav === key ? ' class="is-active" aria-current="page"' : ''}>${label}</a>`;
  const storageNote = store.persistent ? 'Changes are saved in this browser.' : 'Browser storage is blocked, so changes last until you reload.';
  return `<div class="cms-shell">
    <aside class="cms-side">
      <a class="cms-brand" href="#/admin"><span class="cms-mark" aria-hidden="true"></span><span>${esc(company().name)}<small>CMS</small></span></a>
      <nav class="cms-nav" aria-label="CMS">${link('articles', '#/admin', 'Articles')}${link('categories', '#/admin/categories', 'Categories')}${link('company', '#/admin/company', 'Company profile')}</nav>
      <div class="cms-side-foot">
        <a class="cms-site-link" href="#/">View website</a>
        <button type="button" class="btn btn-quiet btn-block" id="reset-demo">Reset demo data</button>
      </div>
    </aside>
    <div class="cms-main">
      <div class="cms-bar">
        <p class="cms-demo">Demo mode: no login needed. ${storageNote}</p>
        <p class="cms-activity" id="activity" aria-live="polite">${activityHtml()}</p>
      </div>
      <div class="cms-content">${page.html}</div>
    </div>
  </div>`;
}

function articleRows() {
  const q = listFilter.q.trim().toLowerCase();
  const rows = store.state.articles
    .filter(a => !q || a.data.title.toLowerCase().includes(q))
    .filter(a => !listFilter.cat || a.data.categoryId === listFilter.cat)
    .filter(a => !listFilter.status || articleStatus(a).key === listFilter.status)
    .sort((x, y) => y.data.publishedAt.localeCompare(x.data.publishedAt) || y.updatedAt.localeCompare(x.updatedAt));
  const html = rows.map(a => {
    const cat = categoryById(a.data.categoryId);
    return `<tr>
      <td><a class="row-title" href="#/admin/articles/${esc(a.id)}">${esc(a.data.title || 'Untitled')}</a><span class="row-slug">/blog/${esc(a.data.slug)}</span></td>
      <td>${cat ? esc(cat.name) : '<span class="muted">None</span>'}</td>
      <td>${statusBadge(a)}</td>
      <td class="nowrap">${esc(formatDate(a.data.publishedAt))}</td>
      <td class="muted nowrap">${esc(formatTime(a.updatedAt))}</td>
    </tr>`;
  }).join('');
  return { html: html || '<tr><td colspan="5" class="muted empty-row">No articles match these filters.</td></tr>', count: rows.length };
}

function articlesPage() {
  const all = store.state.articles;
  const live = all.filter(a => a.live).length;
  const rows = articleRows();
  const catOptions = store.state.categories.map(c => `<option value="${esc(c.id)}"${listFilter.cat === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
  const statusOption = (value, label) => `<option value="${value}"${listFilter.status === value ? ' selected' : ''}>${label}</option>`;
  return {
    nav: 'articles',
    title: 'Articles',
    html: `<header class="page-head">
        <div><h1>Articles</h1><p class="muted">${all.length} articles, ${live} published</p></div>
        <a class="btn btn-primary" href="#/admin/articles/new">New article</a>
      </header>
      ${takeFlash()}
      <div class="toolbar">
        <label class="sr-only" for="q">Search by title</label>
        <input type="search" id="q" class="input input-search" placeholder="Search by title" value="${esc(listFilter.q)}">
        <label class="sr-only" for="f-cat">Category</label>
        <select id="f-cat" class="input"><option value="">All categories</option>${catOptions}</select>
        <label class="sr-only" for="f-status">Status</label>
        <select id="f-status" class="input">${statusOption('', 'All statuses')}${statusOption('published', 'Published')}${statusOption('changed', 'Published, draft changes')}${statusOption('draft', 'Draft')}</select>
      </div>
      <div class="table-wrap"><table class="table">
        <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Publish date</th><th>Last saved</th></tr></thead>
        <tbody id="rows">${rows.html}</tbody>
      </table></div>
      <p class="muted small" id="row-count">Showing ${rows.count} of ${all.length}</p>`,
    bind() {
      const refresh = () => {
        const next = articleRows();
        document.getElementById('rows').innerHTML = next.html;
        document.getElementById('row-count').textContent = `Showing ${next.count} of ${store.state.articles.length}`;
      };
      document.getElementById('q').addEventListener('input', e => { listFilter.q = e.target.value; refresh(); });
      document.getElementById('f-cat').addEventListener('change', e => { listFilter.cat = e.target.value; refresh(); });
      document.getElementById('f-status').addEventListener('change', e => { listFilter.status = e.target.value; refresh(); });
    }
  };
}

function seoEffective() {
  const f = ed.form;
  const customTitle = f.seo.title.trim();
  const customDesc = f.seo.description.trim();
  return {
    title: customTitle || (f.title.trim() ? `${f.title.trim()} | ${company().name}` : ''),
    desc: customDesc || f.excerpt.trim(),
    titleFallback: !customTitle,
    descFallback: !customDesc
  };
}

function coverPicker() {
  return ILLUSTRATION_KEYS.map(k => {
    const selected = ed.form.cover.img === k;
    return `<button type="button" class="pick${selected ? ' is-selected' : ''}" data-cover="${k}" role="radio" aria-checked="${selected}" aria-label="${esc(ILLUSTRATIONS[k].label)}">${illustration(k, '')}<span>${esc(ILLUSTRATIONS[k].label)}</span></button>`;
  }).join('');
}

function galleryHtml() {
  const items = ed.form.gallery;
  const list = items.length ? `<ul class="gal-list">${items.map((g, i) => `<li class="gal-item">
      <div class="gal-thumb">${illustration(g.img, '')}</div>
      <div class="gal-fields"><label for="gal-alt-${i}">Alt text <span class="req">*</span></label>
        <input id="gal-alt-${i}" class="input${ed.errors.gallery && !g.alt.trim() ? ' has-error' : ''}" data-gal-alt="${i}" value="${esc(g.alt)}" placeholder="Describe this image"></div>
      <button type="button" class="btn btn-small btn-quiet" data-gal-remove="${i}" aria-label="Remove gallery image ${i + 1}">Remove</button>
    </li>`).join('')}</ul>` : '<p class="muted small">No gallery images yet.</p>';
  const add = ILLUSTRATION_KEYS.map(k => `<button type="button" class="pick pick-small" data-gal-add="${k}" aria-label="Add ${esc(ILLUSTRATIONS[k].label)} to the gallery">${illustration(k, '')}</button>`).join('');
  return `${list}${errorText(ed.errors, 'gallery')}<p class="sub-label">Add an image</p><div class="picker picker-small">${add}</div>`;
}

function tagsHtml() {
  return `${ed.form.tags.map((t, i) => `<span class="chip">${esc(t)}<button type="button" data-tag-remove="${i}" aria-label="Remove tag ${esc(t)}">×</button></span>`).join('')}<input id="f-tag" class="tag-input" placeholder="Add a tag, press Enter" aria-label="Add a tag">`;
}

function versionsHtml(a) {
  if (!a || !a.versions.length) return '<p class="muted">No versions yet. Each save adds one.</p>';
  return `<ol class="versions">${a.versions.map((v, i) => `<li class="version">
      <div><p class="version-title">${esc(v.data.title || 'Untitled')}</p>
      <p class="muted small">${esc(formatTime(v.at))} · ${v.kind === 'published' ? 'Published' : 'Draft'}${i === 0 ? ' · latest' : ''}</p></div>
      <button type="button" class="btn btn-small" data-restore="${i}">Restore</button>
    </li>`).join('')}</ol>`;
}

function editorPage(id) {
  const a = id === 'new' ? null : store.state.articles.find(x => x.id === id);
  if (id !== 'new' && !a) {
    return { nav: 'articles', title: 'Not found', html: '<h1>Article not found</h1><p><a href="#/admin">Back to articles</a></p>' };
  }
  if (!ed || ed.id !== id) {
    ed = { id, form: clone(a ? a.data : blankArticle()), errors: {}, notice: flash };
    flash = '';
    if (lastEditor.id !== id) lastEditor = { id, tab: 'content' };
  }
  const f = ed.form;
  const errors = ed.errors;
  const tab = lastEditor.tab;
  const errorKeys = Object.keys(errors);
  const summary = errorKeys.length ? `<div class="alert alert-error" role="alert"><p><b>Not saved.</b> Fix these first:</p><ul>${errorKeys.map(k => `<li>${esc(ERROR_LABELS[k])}: ${esc(errors[k])}</li>`).join('')}</ul></div>` : '';
  const notice = ed.notice ? `<div class="alert alert-ok" role="status">${esc(ed.notice)}</div>` : '';
  const status = a ? `<span>Status: ${statusBadge(a)}</span><span>Last saved: <b>${esc(formatTime(a.updatedAt))}</b></span><span>Created: <b>${esc(formatTime(a.createdAt))}</b></span>${a.live ? `<a href="#/blog/${esc(a.live.slug)}">View on site</a>` : ''}` : '<span>Status: <b>Not saved yet</b></span>';
  const catOptions = store.state.categories.map(c => `<option value="${esc(c.id)}"${f.categoryId === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
  const tabButton = (key, label) => `<button type="button" role="tab" class="tab${tab === key ? ' is-active' : ''}" data-tab="${key}" aria-selected="${tab === key}">${label}</button>`;
  const invalid = key => (errors[key] ? ' has-error' : '');

  return {
    nav: 'articles',
    title: f.title || 'New article',
    html: `<nav class="crumbs" aria-label="Breadcrumb"><a href="#/admin">Articles</a><span>/</span><span id="crumb-title">${esc(f.title || 'New article')}</span></nav>
      <header class="ed-head">
        <h1 id="ed-title">${esc(f.title || 'New article')}</h1>
        <div class="ed-actions">
          <span class="dirty" id="dirty" aria-live="polite"></span>
          <button type="button" class="btn" id="save-draft">Save draft</button>
          <button type="button" class="btn btn-primary" id="publish">${a && a.live ? 'Publish changes' : 'Publish'}</button>
        </div>
      </header>
      <div class="ed-status">${status}
        <span class="ed-status-actions">${a && a.live ? '<button type="button" class="btn btn-small btn-quiet" id="unpublish">Unpublish</button>' : ''}${a ? '<button type="button" class="btn btn-small btn-danger" id="delete">Delete</button>' : ''}</span>
      </div>
      ${summary}${notice}
      <div class="tabs" role="tablist">${tabButton('content', 'Content')}${tabButton('seo', 'SEO')}${tabButton('versions', `Versions <span class="count-pill">${a ? a.versions.length : 0}</span>`)}</div>
      <div class="ed-grid">
        <div class="ed-main">
          <section data-panel="content" role="tabpanel"${tab === 'content' ? '' : ' hidden'}>
            <div class="field">
              <label for="f-title">Title <span class="req">*</span></label>
              <input id="f-title" class="input${invalid('title')}" value="${esc(f.title)}" autocomplete="off">
              ${errorText(errors, 'title')}
            </div>
            <div class="field">
              <label for="f-excerpt">Excerpt <span class="req">*</span></label>
              <textarea id="f-excerpt" class="input${invalid('excerpt')}" rows="2">${esc(f.excerpt)}</textarea>
              <p class="hint">Shown on article cards. Used as the meta description when the SEO tab is empty.</p>
              ${errorText(errors, 'excerpt')}
            </div>
            <div class="field">
              <p class="label" id="l-cover">Cover image <span class="req">*</span></p>
              <div class="picker${invalid('cover')}" role="radiogroup" aria-labelledby="l-cover" id="cover-picker">${coverPicker()}</div>
              ${errorText(errors, 'cover')}
              <label for="f-cover-alt" class="label-gap">Cover alt text <span class="req">*</span></label>
              <input id="f-cover-alt" class="input${invalid('coverAlt')}" value="${esc(f.cover.alt)}" placeholder="Describe what the image shows">
              <p class="hint">Read by screen readers and used as og:image:alt. Saving is blocked without it.</p>
              ${errorText(errors, 'coverAlt')}
            </div>
            <div class="field">
              <p class="label" id="l-body">Body <span class="req">*</span></p>
              <div class="rte${invalid('body')}">
                <div class="rte-bar" role="toolbar" aria-label="Formatting">
                  <button type="button" data-block="p">Paragraph</button>
                  <button type="button" data-block="h2">H2</button>
                  <button type="button" data-block="h3">H3</button>
                  <span class="rte-sep"></span>
                  <button type="button" data-inline="bold" aria-label="Bold"><strong>B</strong></button>
                  <button type="button" data-inline="italic" aria-label="Italic"><em>I</em></button>
                  <button type="button" data-link>Link</button>
                </div>
                <div id="f-body" class="rte-area" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="l-body">${sanitizeHtml(f.body) || '<p><br></p>'}</div>
              </div>
              <p class="hint">Allowed: paragraphs, H2, H3, bold, italic and links. Everything else is removed on save.</p>
              ${errorText(errors, 'body')}
            </div>
            <div class="field">
              <p class="label">Gallery</p>
              <div id="gallery">${galleryHtml()}</div>
            </div>
          </section>
          <section data-panel="seo" role="tabpanel"${tab === 'seo' ? '' : ' hidden'}>
            <div class="field">
              <div class="label-row"><label for="f-seo-title">Meta title</label><span class="counter" id="c-seo-title"></span></div>
              <input id="f-seo-title" class="input" value="${esc(f.seo.title)}" placeholder="Empty: article title + site name">
              <p class="hint">Up to ${META_TITLE_MAX} characters. Google cuts longer titles.</p>
            </div>
            <div class="field">
              <div class="label-row"><label for="f-seo-desc">Meta description</label><span class="counter" id="c-seo-desc"></span></div>
              <textarea id="f-seo-desc" class="input" rows="3" placeholder="Empty: uses the excerpt">${esc(f.seo.description)}</textarea>
              <p class="hint">Up to ${META_DESC_MAX} characters.</p>
            </div>
            <div class="field">
              <p class="label">Google preview</p>
              <div class="serp">
                <div class="serp-site"><span class="serp-fav" aria-hidden="true"></span><div><p class="serp-name">${esc(company().name)}</p><p class="serp-url" id="serp-url"></p></div></div>
                <p class="serp-title" id="serp-title"></p>
                <p class="serp-desc" id="serp-desc"></p>
              </div>
              <p class="hint" id="serp-source"></p>
              <p class="hint">Social image: the cover image and its alt text.</p>
            </div>
          </section>
          <section data-panel="versions" role="tabpanel"${tab === 'versions' ? '' : ' hidden'}>
            <p class="hint">The last ${VERSION_LIMIT} saves. Restore loads a version into the editor; save or publish to apply it.</p>
            ${versionsHtml(a)}
          </section>
        </div>
        <aside class="ed-side">
          <div class="field">
            <div class="label-row"><label for="f-slug">Slug <span class="req">*</span></label><button type="button" class="link-btn" id="slug-lock"></button></div>
            <input id="f-slug" class="input mono${invalid('slug')}" value="${esc(f.slug)}" autocomplete="off">
            <p class="hint" id="slug-hint"></p>
            ${errorText(errors, 'slug')}
          </div>
          <div class="field">
            <label for="f-category">Category <span class="req">*</span></label>
            <select id="f-category" class="input${invalid('category')}"><option value="">Choose a category</option>${catOptions}</select>
            ${errorText(errors, 'category')}
          </div>
          <div class="field">
            <p class="label">Tags</p>
            <div class="tags-box" id="tags-box">${tagsHtml()}</div>
          </div>
          <div class="field">
            <label for="f-author">Author <span class="req">*</span></label>
            <input id="f-author" class="input${invalid('author')}" value="${esc(f.author)}">
            ${errorText(errors, 'author')}
          </div>
          <div class="field">
            <label for="f-date">Publish date <span class="req">*</span></label>
            <input id="f-date" type="date" class="input${invalid('date')}" value="${esc(f.publishedAt)}">
            ${errorText(errors, 'date')}
          </div>
        </aside>
      </div>`,
    bind: () => bindEditor(a)
  };
}

function updateSlugUi() {
  const lock = document.getElementById('slug-lock');
  const hint = document.getElementById('slug-hint');
  lock.textContent = ed.form.slugLocked ? 'Follow title' : 'Lock';
  hint.textContent = ed.form.slugLocked
    ? `Locked. URL: /blog/${ed.form.slug}`
    : 'Follows the title until locked. Locks on first publish so links keep working.';
}

function updateSeoUi() {
  const e = seoEffective();
  const host = siteUrl().replace(/^https?:\/\//, '');
  const setCounter = (id, len, max, fallback, source) => {
    const el = document.getElementById(id);
    el.textContent = `${len} / ${max}${fallback ? ` · from ${source}` : ''}`;
    el.classList.toggle('is-over', len > max);
  };
  setCounter('c-seo-title', e.title.length, META_TITLE_MAX, e.titleFallback, 'title');
  setCounter('c-seo-desc', e.desc.length, META_DESC_MAX, e.descFallback, 'excerpt');
  document.getElementById('serp-url').textContent = `${host} › blog › ${ed.form.slug || 'your-slug'}`;
  document.getElementById('serp-title').textContent = truncate(e.title || 'Add a title', META_TITLE_MAX);
  document.getElementById('serp-desc').textContent = truncate(e.desc || 'Add an excerpt or a meta description.', META_DESC_MAX);
  document.getElementById('serp-source').textContent = `Title: ${e.titleFallback ? 'from the article title' : 'custom'}. Description: ${e.descFallback ? 'from the excerpt' : 'custom'}.`;
}

function updateTitleUi() {
  const text = ed.form.title || 'New article';
  document.getElementById('ed-title').textContent = text;
  document.getElementById('crumb-title').textContent = text;
}

function updateDirty(a) {
  const base = a ? a.data : blankArticle();
  const current = { ...ed.form, body: sanitizeHtml(ed.form.body) };
  const saved = { ...base, body: sanitizeHtml(base.body), publishedAt: a ? base.publishedAt : current.publishedAt };
  document.getElementById('dirty').textContent = sameContent(current, saved) ? '' : 'Unsaved changes';
}

function addPendingTag() {
  const input = document.getElementById('f-tag');
  if (!input) return false;
  const values = input.value.split(',').map(t => t.trim()).filter(Boolean);
  input.value = '';
  const fresh = values.filter(t => !ed.form.tags.some(x => x.toLowerCase() === t.toLowerCase()));
  ed.form.tags.push(...fresh);
  return values.length > 0;
}

function bindEditor(a) {
  const f = ed.form;
  const byId = id => document.getElementById(id);
  const changed = () => { updateSeoUi(); updateDirty(a); };

  byId('f-title').addEventListener('input', e => {
    f.title = e.target.value;
    if (!f.slugLocked) {
      f.slug = slugify(f.title);
      byId('f-slug').value = f.slug;
    }
    updateTitleUi();
    changed();
  });
  byId('f-excerpt').addEventListener('input', e => { f.excerpt = e.target.value; changed(); });
  byId('f-cover-alt').addEventListener('input', e => { f.cover.alt = e.target.value; changed(); });
  byId('f-author').addEventListener('input', e => { f.author = e.target.value; changed(); });
  byId('f-date').addEventListener('input', e => { f.publishedAt = e.target.value; changed(); });
  byId('f-category').addEventListener('change', e => { f.categoryId = e.target.value; changed(); });
  byId('f-seo-title').addEventListener('input', e => { f.seo.title = e.target.value; changed(); });
  byId('f-seo-desc').addEventListener('input', e => { f.seo.description = e.target.value; changed(); });

  byId('f-slug').addEventListener('input', e => {
    f.slug = e.target.value;
    f.slugLocked = true;
    updateSlugUi();
    changed();
  });
  byId('f-slug').addEventListener('blur', e => {
    f.slug = slugify(e.target.value);
    e.target.value = f.slug;
    updateSlugUi();
    changed();
  });
  byId('slug-lock').addEventListener('click', () => {
    f.slugLocked = !f.slugLocked;
    if (!f.slugLocked) {
      f.slug = slugify(f.title);
      byId('f-slug').value = f.slug;
    }
    updateSlugUi();
    changed();
  });

  byId('cover-picker').addEventListener('click', e => {
    const btn = e.target.closest('[data-cover]');
    if (!btn) return;
    f.cover.img = btn.dataset.cover;
    byId('cover-picker').querySelectorAll('[data-cover]').forEach(b => {
      const on = b === btn;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-checked', String(on));
    });
    changed();
  });

  const body = byId('f-body');
  body.addEventListener('focus', () => document.execCommand('defaultParagraphSeparator', false, 'p'));
  body.addEventListener('input', () => { f.body = body.innerHTML; updateDirty(a); });
  body.addEventListener('paste', e => {
    e.preventDefault();
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
  });
  const bar = document.querySelector('.rte-bar');
  bar.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
  bar.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    body.focus();
    if (btn.dataset.block) document.execCommand('formatBlock', false, `<${btn.dataset.block}>`);
    if (btn.dataset.inline) document.execCommand(btn.dataset.inline);
    if (btn.hasAttribute('data-link')) {
      const url = window.prompt('Link address: https://..., mailto:... or #/blog/... for a page on this site');
      if (url && SAFE_HREF.test(url.trim())) document.execCommand('createLink', false, url.trim());
      else if (url) window.alert('Links must start with https://, http://, mailto:, / or #/.');
    }
    f.body = body.innerHTML;
    updateDirty(a);
  });

  const gallery = byId('gallery');
  gallery.addEventListener('click', e => {
    const add = e.target.closest('[data-gal-add]');
    const remove = e.target.closest('[data-gal-remove]');
    if (!add && !remove) return;
    if (add) f.gallery.push({ img: add.dataset.galAdd, alt: '' });
    if (remove) f.gallery.splice(Number(remove.dataset.galRemove), 1);
    gallery.innerHTML = galleryHtml();
    if (add) byId(`gal-alt-${f.gallery.length - 1}`).focus();
    updateDirty(a);
  });
  gallery.addEventListener('input', e => {
    const i = e.target.dataset.galAlt;
    if (i === undefined) return;
    f.gallery[Number(i)].alt = e.target.value;
    updateDirty(a);
  });

  const tagsBox = byId('tags-box');
  const redrawTags = () => {
    tagsBox.innerHTML = tagsHtml();
    bindTagInput();
    byId('f-tag').focus();
    updateDirty(a);
  };
  const bindTagInput = () => {
    const input = byId('f-tag');
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        if (addPendingTag()) redrawTags();
      } else if (e.key === 'Backspace' && !input.value && f.tags.length) {
        f.tags.pop();
        redrawTags();
      }
    });
    input.addEventListener('blur', () => {
      if (!input.value.trim()) return;
      addPendingTag();
      tagsBox.innerHTML = tagsHtml();
      bindTagInput();
      updateDirty(a);
    });
  };
  bindTagInput();
  tagsBox.addEventListener('click', e => {
    const btn = e.target.closest('[data-tag-remove]');
    if (!btn) return;
    f.tags.splice(Number(btn.dataset.tagRemove), 1);
    redrawTags();
  });

  document.querySelector('.tabs').addEventListener('click', e => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    lastEditor.tab = btn.dataset.tab;
    document.querySelectorAll('.tabs [data-tab]').forEach(b => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== lastEditor.tab; });
  });

  byId('save-draft').addEventListener('click', () => saveArticle(false));
  byId('publish').addEventListener('click', () => saveArticle(true));
  if (byId('unpublish')) byId('unpublish').addEventListener('click', () => unpublishArticle(a));
  if (byId('delete')) byId('delete').addEventListener('click', () => deleteArticle(a));
  document.querySelector('[data-panel="versions"]').addEventListener('click', e => {
    const btn = e.target.closest('[data-restore]');
    if (!btn) return;
    const version = a.versions[Number(btn.dataset.restore)];
    ed.form = clone(version.data);
    ed.errors = {};
    ed.notice = `Loaded the version from ${formatTime(version.at)}. Save a draft or publish to apply it.`;
    lastEditor.tab = 'content';
    render();
  });

  updateSlugUi();
  updateSeoUi();
  updateDirty(a);
}

function cleanForm(f) {
  return {
    ...f,
    title: f.title.trim(),
    slug: f.slug.trim(),
    excerpt: f.excerpt.trim(),
    cover: { img: f.cover.img, alt: f.cover.alt.trim() },
    body: sanitizeHtml(f.body),
    gallery: f.gallery.map(g => ({ img: g.img, alt: g.alt.trim() })),
    tags: [...new Set(f.tags.map(t => t.trim()).filter(Boolean))],
    author: f.author.trim(),
    seo: { title: f.seo.title.trim(), description: f.seo.description.trim() }
  };
}

function validateArticle(f, publish, id) {
  const errors = {};
  if (!f.title) errors.title = 'Add a title.';
  if (!f.slug) errors.slug = 'Add a slug.';
  else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(f.slug)) errors.slug = 'Use lowercase letters, numbers and single hyphens.';
  else if (store.state.articles.some(o => o.id !== id && (o.data.slug === f.slug || (o.live && o.live.slug === f.slug)))) errors.slug = 'Another article already uses this slug.';
  if (f.cover.img && !f.cover.alt) errors.coverAlt = 'Alt text is required for the cover image.';
  if (f.gallery.some(g => !g.alt)) errors.gallery = 'Every gallery image needs alt text.';
  if (publish) {
    if (!f.cover.img) errors.cover = 'Choose a cover image.';
    if (!f.excerpt) errors.excerpt = 'Add an excerpt.';
    if (!plainText(f.body)) errors.body = 'Write the article body.';
    if (!f.categoryId) errors.category = 'Choose a category.';
    if (!f.author) errors.author = 'Add an author.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.publishedAt)) errors.date = 'Choose a publish date.';
  }
  return errors;
}

function articlePaths(data, previous) {
  const catPath = d => {
    const cat = d && categoryById(d.categoryId);
    return cat ? `/category/${cat.slug}` : null;
  };
  const paths = [`/blog/${data.slug}`, '/', '/blog', catPath(data)];
  if (previous && previous.slug !== data.slug) paths.push(`/blog/${previous.slug}`);
  if (previous) paths.push(catPath(previous));
  return paths;
}

function openEditor(id) {
  const hash = `#/admin/articles/${id}`;
  if (location.hash === hash) render();
  else location.hash = hash;
}

function saveArticle(publish) {
  ed.form.body = document.getElementById('f-body').innerHTML;
  addPendingTag();
  const id = ed.id === 'new' ? null : ed.id;
  const f = cleanForm(ed.form);
  const errors = validateArticle(f, publish, id);
  if (Object.keys(errors).length) {
    ed.errors = errors;
    ed.notice = '';
    render();
    return;
  }
  const now = new Date().toISOString();
  let a = id ? store.state.articles.find(x => x.id === id) : null;
  if (!a) {
    a = { id: uid(), data: null, live: null, liveAt: null, createdAt: now, updatedAt: now, versions: [] };
    store.state.articles.push(a);
  }
  const previous = a.live;
  if (publish) f.slugLocked = true;
  a.data = f;
  a.updatedAt = now;
  if (publish) {
    a.live = clone(f);
    a.liveAt = now;
  }
  a.versions.unshift({ at: now, kind: publish ? 'published' : 'draft', data: clone(f) });
  a.versions = a.versions.slice(0, VERSION_LIMIT);
  if (publish) revalidate(articlePaths(f, previous));
  else logActivity(a.live ? `Draft saved: ${f.title}. The live page keeps the published version.` : `Draft saved: ${f.title}. Not on the site yet.`);
  store.save();
  if (publish) flash = `${previous ? 'Changes published' : 'Article published'}. Site refreshed: /blog/${f.slug}`;
  else flash = 'Draft saved.';
  ed = null;
  openEditor(a.id);
}

function unpublishArticle(a) {
  const old = a.live;
  a.live = null;
  a.liveAt = null;
  a.updatedAt = new Date().toISOString();
  revalidate(articlePaths(old));
  store.save();
  ed.errors = {};
  ed.notice = `Unpublished. Site refreshed: /blog/${old.slug}`;
  render();
}

function deleteArticle(a) {
  const title = a.data.title || 'Untitled';
  if (!window.confirm(`Delete "${title}" and its ${a.versions.length} saved versions? This cannot be undone.`)) return;
  store.state.articles = store.state.articles.filter(x => x.id !== a.id);
  if (a.live) revalidate(articlePaths(a.live));
  else logActivity(`Deleted draft: ${title}`);
  store.save();
  flash = a.live ? `Deleted "${title}". Site refreshed: /blog/${a.live.slug}` : `Deleted "${title}".`;
  ed = null;
  location.hash = '#/admin';
}

function categoriesPage() {
  if (!catForm) catForm = { id: null, name: '', slug: '', slugTouched: false, description: '', errors: {} };
  const counts = id => store.state.articles.filter(a => a.data.categoryId === id || (a.live && a.live.categoryId === id)).length;
  const rows = store.state.categories.map(c => {
    const n = counts(c.id);
    return `<tr>
      <td><b>${esc(c.name)}</b><span class="row-slug">${esc(c.description)}</span></td>
      <td class="mono nowrap">/category/${esc(c.slug)}</td>
      <td>${n}</td>
      <td class="row-actions"><button type="button" class="btn btn-small" data-cat-edit="${esc(c.id)}">Edit</button>
        <button type="button" class="btn btn-small btn-danger" data-cat-delete="${esc(c.id)}"${n ? ' disabled title="Move or delete its articles first"' : ''}>Delete</button></td>
    </tr>`;
  }).join('');
  const e = catForm.errors;
  return {
    nav: 'categories',
    title: 'Categories',
    html: `<header class="page-head"><div><h1>Categories</h1><p class="muted">Each category gets a page on the site.</p></div></header>
      ${takeFlash()}
      <div class="split">
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Name</th><th>URL</th><th>Articles</th><th><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>${rows || '<tr><td colspan="4" class="muted empty-row">No categories yet.</td></tr>'}</tbody>
        </table></div>
        <form class="panel" id="cat-form" novalidate>
          <h2>${catForm.id ? 'Edit category' : 'Add a category'}</h2>
          <div class="field"><label for="c-name">Name <span class="req">*</span></label><input id="c-name" class="input${e.name ? ' has-error' : ''}" value="${esc(catForm.name)}">${errorText(e, 'name')}</div>
          <div class="field"><label for="c-slug">Slug <span class="req">*</span></label><input id="c-slug" class="input mono${e.slug ? ' has-error' : ''}" value="${esc(catForm.slug)}">${errorText(e, 'slug')}</div>
          <div class="field"><label for="c-desc">Description</label><textarea id="c-desc" class="input" rows="3">${esc(catForm.description)}</textarea><p class="hint">Shown on the category page and used as its meta description.</p></div>
          <div class="form-actions"><button type="submit" class="btn btn-primary">${catForm.id ? 'Save category' : 'Add category'}</button>${catForm.id ? '<button type="button" class="btn btn-quiet" id="c-cancel">Cancel</button>' : ''}</div>
        </form>
      </div>`,
    bind() {
      const name = document.getElementById('c-name');
      const slug = document.getElementById('c-slug');
      name.addEventListener('input', () => {
        catForm.name = name.value;
        if (!catForm.slugTouched) {
          catForm.slug = slugify(name.value);
          slug.value = catForm.slug;
        }
      });
      slug.addEventListener('input', () => { catForm.slug = slug.value; catForm.slugTouched = true; });
      document.getElementById('c-desc').addEventListener('input', ev => { catForm.description = ev.target.value; });
      const cancel = document.getElementById('c-cancel');
      if (cancel) cancel.addEventListener('click', () => { catForm = null; render(); });
      document.getElementById('cat-form').addEventListener('submit', ev => { ev.preventDefault(); saveCategory(); });
      document.querySelector('.split .table').addEventListener('click', ev => {
        const edit = ev.target.closest('[data-cat-edit]');
        const del = ev.target.closest('[data-cat-delete]');
        if (edit) {
          const c = categoryById(edit.dataset.catEdit);
          catForm = { ...clone(c), slugTouched: true, errors: {} };
          render();
        }
        if (del && !del.disabled) deleteCategory(categoryById(del.dataset.catDelete));
      });
    }
  };
}

function saveCategory() {
  const name = catForm.name.trim();
  const slug = slugify(catForm.slug);
  const errors = {};
  if (!name) errors.name = 'Add a name.';
  if (!slug) errors.slug = 'Add a slug.';
  else if (store.state.categories.some(c => c.slug === slug && c.id !== catForm.id)) errors.slug = 'Another category uses this slug.';
  if (Object.keys(errors).length) {
    catForm.errors = errors;
    render();
    return;
  }
  const existing = catForm.id ? categoryById(catForm.id) : null;
  const oldSlug = existing ? existing.slug : null;
  if (existing) Object.assign(existing, { name, slug, description: catForm.description.trim() });
  else store.state.categories.push({ id: `cat-${uid()}`, name, slug, description: catForm.description.trim() });
  revalidate([`/category/${slug}`, '/', '/blog', oldSlug && oldSlug !== slug ? `/category/${oldSlug}` : null]);
  store.save();
  flash = `${existing ? 'Category saved' : 'Category added'}. Site refreshed: /category/${slug}`;
  catForm = null;
  render();
}

function deleteCategory(c) {
  if (!window.confirm(`Delete the category "${c.name}"? Its page will stop working.`)) return;
  store.state.categories = store.state.categories.filter(x => x.id !== c.id);
  revalidate([`/category/${c.slug}`, '/blog']);
  store.save();
  flash = `Deleted "${c.name}". Site refreshed: /category/${c.slug}`;
  catForm = null;
  render();
}

function companyPage() {
  if (!companyForm) companyForm = { ...clone(company()), errors: {} };
  const c = companyForm;
  const e = c.errors;
  const input = (key, label, type = 'text', hint = '') => `<div class="field"><label for="co-${key}">${label}</label>
    <input id="co-${key}" type="${type}" class="input${e[key] ? ' has-error' : ''}" data-co="${key}" value="${esc(c[key])}">
    ${hint ? `<p class="hint">${hint}</p>` : ''}${errorText(e, key)}</div>`;
  const services = c.services.map((s, i) => `<li class="svc">
      <div class="svc-fields">
        <label class="sr-only" for="svc-t-${i}">Service ${i + 1} name</label>
        <input id="svc-t-${i}" class="input" data-svc="title" data-i="${i}" value="${esc(s.title)}" placeholder="Service name">
        <label class="sr-only" for="svc-d-${i}">Service ${i + 1} description</label>
        <textarea id="svc-d-${i}" class="input" rows="2" data-svc="description" data-i="${i}" placeholder="One line on what is included">${esc(s.description)}</textarea>
      </div>
      <button type="button" class="btn btn-small btn-quiet" data-svc-remove="${i}">Remove</button>
    </li>`).join('');
  return {
    nav: 'company',
    title: 'Company profile',
    html: `<header class="page-head"><div><h1>Company profile</h1><p class="muted">Used in the header, home page, footer and structured data.</p></div>
        <button type="button" class="btn btn-primary" id="co-save">Save profile</button></header>
      ${takeFlash()}
      ${Object.keys(e).length ? '<div class="alert alert-error" role="alert"><b>Not saved.</b> Check the highlighted fields.</div>' : ''}
      <div class="split split-even">
        <div class="panel">
          <h2>Identity</h2>
          ${input('name', 'Company name <span class="req">*</span>')}
          ${input('tagline', 'Tagline <span class="req">*</span>')}
          <div class="field"><label for="co-about">About</label><textarea id="co-about" class="input" rows="6" data-co="about">${esc(c.about)}</textarea><p class="hint">Leave a blank line between paragraphs.</p></div>
          <h2>Contact</h2>
          ${input('email', 'Email <span class="req">*</span>', 'email')}
          ${input('whatsapp', 'WhatsApp number', 'text', 'Demo only. The header button links to the contact section.')}
          ${input('address', 'Address')}
          ${input('website', 'Website address <span class="req">*</span>', 'url', 'Used for canonical links, Open Graph and JSON-LD.')}
        </div>
        <div class="panel">
          <h2>Services</h2>
          ${errorText(e, 'services')}
          <ul class="svc-list" id="svc-list">${services}</ul>
          <button type="button" class="btn" id="svc-add">Add service</button>
        </div>
      </div>`,
    bind() {
      document.querySelectorAll('[data-co]').forEach(el => el.addEventListener('input', () => { c[el.dataset.co] = el.value; }));
      const list = document.getElementById('svc-list');
      list.addEventListener('input', ev => {
        const field = ev.target.dataset.svc;
        if (field) c.services[Number(ev.target.dataset.i)][field] = ev.target.value;
      });
      list.addEventListener('click', ev => {
        const btn = ev.target.closest('[data-svc-remove]');
        if (!btn) return;
        c.services.splice(Number(btn.dataset.svcRemove), 1);
        render();
      });
      document.getElementById('svc-add').addEventListener('click', () => {
        c.services.push({ title: '', description: '' });
        render();
        document.getElementById(`svc-t-${c.services.length - 1}`).focus();
      });
      document.getElementById('co-save').addEventListener('click', saveCompany);
    }
  };
}

function saveCompany() {
  const c = companyForm;
  const clean = {
    name: c.name.trim(),
    tagline: c.tagline.trim(),
    about: c.about.trim(),
    services: c.services.map(s => ({ title: s.title.trim(), description: s.description.trim() })).filter(s => s.title || s.description),
    email: c.email.trim(),
    whatsapp: c.whatsapp.trim(),
    address: c.address.trim(),
    website: c.website.trim().replace(/\/+$/, '')
  };
  const errors = {};
  if (!clean.name) errors.name = 'Add the company name.';
  if (!clean.tagline) errors.tagline = 'Add a tagline.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) errors.email = 'Enter an email address like hello@example.com.';
  if (!/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(clean.website)) errors.website = 'Enter a full address like https://www.example.com.';
  if (clean.services.some(s => !s.title)) errors.services = 'Every service needs a name.';
  if (Object.keys(errors).length) {
    c.errors = errors;
    render();
    return;
  }
  store.state.company = clean;
  revalidate(['/', '/blog']);
  store.save();
  flash = 'Profile saved. Site refreshed: /';
  companyForm = null;
  render();
}

function resetDemo() {
  if (!window.confirm('Reset all demo data? Articles, categories and the company profile go back to the sample content.')) return;
  store.reset();
  logActivity('Demo data reset to the sample content.');
  store.save();
  ed = null;
  catForm = null;
  companyForm = null;
  listFilter.q = '';
  listFilter.cat = '';
  listFilter.status = '';
  flash = 'Demo data reset.';
  if (location.hash === '#/admin') render();
  else location.hash = '#/admin';
}

function renderAdmin(route, app) {
  document.body.className = 'cms';
  const parts = route.path.split('/').filter(Boolean);
  const section = parts[1] || 'articles';
  if (section !== 'articles' || parts.length !== 3) {
    ed = null;
    lastEditor = { id: null, tab: 'content' };
  }
  if (section !== 'categories') catForm = null;
  if (section !== 'company') companyForm = null;
  let page;
  if (parts.length === 1) page = articlesPage();
  else if (section === 'articles' && parts.length === 3) page = editorPage(parts[2]);
  else if (section === 'categories' && parts.length === 2) page = categoriesPage();
  else if (section === 'company' && parts.length === 2) page = companyPage();
  else page = { nav: '', title: 'Not found', html: '<h1>Page not found</h1><p><a href="#/admin">Back to articles</a></p>' };
  app.innerHTML = shell(page);
  setHead({ title: `${page.title} | CMS | ${company().name}`, description: 'Content management for the demo site.', path: '/admin', robots: 'noindex, nofollow' });
  document.getElementById('reset-demo').addEventListener('click', resetDemo);
  if (page.bind) page.bind();
  window.scrollTo(0, 0);
}
