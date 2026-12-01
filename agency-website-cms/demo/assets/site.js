'use strict';

let seoPanelOpen = false;

function paragraphs(text) {
  return String(text).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('');
}

function siteHeader(active) {
  const name = esc(company().name);
  const current = key => (active === key ? ' aria-current="page"' : '');
  return `<div class="demo-strip"><div class="wrap">Portfolio demo. Content lives in this browser. <a href="#/admin">Open the CMS</a></div></div>
  <header class="site-header"><div class="wrap header-inner">
    <a class="logo" href="#/">${name}</a>
    <nav class="site-nav" aria-label="Main">
      <a href="#/blog"${current('blog')}>Blog</a>
      <a href="#services">Services</a>
      <a href="#about">About</a>
      <a class="btn btn-wa" href="#contact">WhatsApp</a>
    </nav>
  </div></header>`;
}

function siteFooter() {
  const c = company();
  return `<footer class="site-footer"><div class="wrap footer-inner">
    <div><p class="footer-name">${esc(c.name)}</p><p class="muted">${esc(c.tagline)}</p></div>
    <div class="footer-contact">
      <p>${esc(c.address)}</p>
      <p><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>
      <p><a href="#contact">WhatsApp ${esc(c.whatsapp)}</a></p>
    </div>
  </div>
  <div class="wrap footer-bottom"><span>© 2026 ${esc(c.name)}</span><a href="#/admin">CMS</a></div></footer>`;
}

function articleCard(a) {
  const cat = categoryById(a.categoryId);
  return `<article class="card"><a class="card-link" href="#/blog/${esc(a.slug)}">
    <div class="media">${illustration(a.cover.img, a.cover.alt)}</div>
    <div class="card-body">
      <p class="meta">${cat ? `<span class="cat">${esc(cat.name)}</span>` : ''}<time datetime="${esc(a.publishedAt)}">${esc(formatDate(a.publishedAt))}</time></p>
      <h3>${esc(a.title)}</h3>
      <p class="excerpt">${esc(a.excerpt)}</p>
    </div></a></article>`;
}

function articleGrid(list) {
  return list.length ? `<div class="grid">${list.map(articleCard).join('')}</div>` : '<p class="empty">No articles published yet.</p>';
}

function pageHref(base, n) {
  return n > 1 ? `${base}?page=${n}` : base;
}

function pager(base, page, pages) {
  if (pages <= 1) return '';
  const nums = Array.from({ length: pages }, (_, i) => i + 1).map(n => (n === page
    ? `<span class="pager-num is-current" aria-current="page">${n}</span>`
    : `<a class="pager-num" href="${pageHref(base, n)}">${n}</a>`)).join('');
  const prev = page > 1 ? `<a href="${pageHref(base, page - 1)}" rel="prev">Previous</a>` : '<span class="is-disabled">Previous</span>';
  const next = page < pages ? `<a href="${pageHref(base, page + 1)}" rel="next">Next</a>` : '<span class="is-disabled">Next</span>';
  return `<nav class="pager" aria-label="Pagination">${prev}<span class="pager-nums">${nums}</span>${next}</nav>`;
}

function paginate(list, query) {
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const raw = query.get('page');
  const page = raw === null ? 1 : Number(raw);
  if (!Number.isInteger(page) || page < 1 || page > pages) return null;
  return { page, pages, items: list.slice((page - 1) * PER_PAGE, page * PER_PAGE) };
}

function homeView() {
  const c = company();
  const latest = publishedArticles().slice(0, PER_PAGE);
  return {
    active: 'home',
    html: `<section class="hero"><div class="wrap">
        <h1>${esc(c.name)}</h1>
        <p class="tagline">${esc(c.tagline)}</p>
        <div class="hero-actions"><a class="btn" href="#/blog">Read the blog</a><a class="btn btn-ghost" href="#contact">Talk to us</a></div>
      </div></section>
      <section class="section"><div class="wrap">
        <div class="section-head"><h2>Latest articles</h2><a href="#/blog">View all</a></div>
        ${articleGrid(latest)}
      </div></section>
      <section class="section" id="services"><div class="wrap">
        <h2>Services</h2>
        <div class="services">${c.services.map(s => `<div class="service"><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p></div>`).join('')}</div>
      </div></section>
      <section class="section" id="about"><div class="wrap"><div class="about">
        <h2>About ${esc(c.name)}</h2>${paragraphs(c.about)}
      </div></div></section>
      ${contactSection()}`,
    head: {
      title: `${c.name} | ${c.tagline}`,
      description: truncate(plainText(paragraphs(c.about)), 160),
      path: '/'
    }
  };
}

function contactSection() {
  const c = company();
  return `<section class="section" id="contact"><div class="wrap"><div class="contact-box">
    <h2>Get a content plan for your business</h2>
    <p>Tell us about your business and your goal. We reply with steps you can start on this week.</p>
    <dl class="contact-list">
      <div><dt>Email</dt><dd><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></dd></div>
      <div><dt>WhatsApp</dt><dd>${esc(c.whatsapp)} <span class="muted">(demo number)</span></dd></div>
      <div><dt>Office</dt><dd>${esc(c.address)}</dd></div>
    </dl>
    <a class="btn" href="mailto:${esc(c.email)}">Send an email</a>
  </div></div></section>`;
}

function categoryChips(activeId) {
  return `<ul class="chips" aria-label="Categories">${store.state.categories.map(cat => `<li><a href="#/category/${esc(cat.slug)}"${cat.id === activeId ? ' aria-current="page"' : ''}>${esc(cat.name)}</a></li>`).join('')}</ul>`;
}

function blogView(query) {
  const c = company();
  const result = paginate(publishedArticles(), query);
  if (!result) return notFoundView();
  const suffix = result.page > 1 ? `, page ${result.page}` : '';
  const names = store.state.categories.map(cat => cat.name.toLowerCase());
  return {
    active: 'blog',
    html: `<section class="page-hero"><div class="wrap">
        <h1>Blog${esc(suffix)}</h1>
        <p class="lead">Practical notes from ${esc(c.name)} on ${esc(names.join(', '))}.</p>
        ${categoryChips()}
      </div></section>
      <section class="section"><div class="wrap">${articleGrid(result.items)}${pager('#/blog', result.page, result.pages)}</div></section>`,
    head: {
      title: `Blog${suffix} | ${c.name}`,
      description: truncate(`Articles from ${c.name} on ${names.join(', ')}.`, 160),
      path: result.page > 1 ? `/blog?page=${result.page}` : '/blog'
    }
  };
}

function categoryView(slug, query) {
  const cat = categoryBySlug(slug);
  if (!cat) return notFoundView();
  const result = paginate(publishedArticles().filter(a => a.categoryId === cat.id), query);
  if (!result) return notFoundView();
  const suffix = result.page > 1 ? `, page ${result.page}` : '';
  const url = `/category/${cat.slug}`;
  return {
    active: 'blog',
    html: `<section class="page-hero"><div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><a href="#/blog">Blog</a></nav>
        <h1>${esc(cat.name)}${esc(suffix)}</h1>
        <p class="lead">${esc(cat.description)}</p>
        ${categoryChips(cat.id)}
      </div></section>
      <section class="section"><div class="wrap">${articleGrid(result.items)}${pager(`#${url}`, result.page, result.pages)}</div></section>`,
    head: {
      title: `${cat.name}${suffix} | ${company().name}`,
      description: truncate(cat.description || `Articles in ${cat.name}.`, 160),
      path: result.page > 1 ? `${url}?page=${result.page}` : url,
      jsonld: [{
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl()}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl()}/blog` },
          { '@type': 'ListItem', position: 3, name: cat.name, item: siteUrl() + url }
        ]
      }]
    }
  };
}

function articleView(slug) {
  const all = publishedArticles();
  const a = all.find(x => x.slug === slug);
  if (!a) return notFoundView();
  const c = company();
  const cat = categoryById(a.categoryId);
  const sameCat = all.filter(x => x.id !== a.id && x.categoryId === a.categoryId);
  const related = [...sameCat, ...all.filter(x => x.id !== a.id && x.categoryId !== a.categoryId)].slice(0, 3);
  const url = siteUrl();
  const path = `/blog/${a.slug}`;
  const title = a.seo.title.trim() || `${a.title} | ${c.name}`;
  const description = a.seo.description.trim() || a.excerpt;
  const crumbs = [
    { name: 'Home', item: `${url}/` },
    { name: 'Blog', item: `${url}/blog` },
    ...(cat ? [{ name: cat.name, item: `${url}/category/${cat.slug}` }] : []),
    { name: a.title, item: url + path }
  ];
  const gallery = a.gallery.length ? `<section class="gallery" aria-label="Gallery"><h2>Gallery</h2><div class="gallery-grid">${a.gallery.map(g => `<figure>${illustration(g.img, g.alt)}<figcaption>${esc(g.alt)}</figcaption></figure>`).join('')}</div></section>` : '';
  const tags = a.tags.length ? `<ul class="tags" aria-label="Tags">${a.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
  return {
    active: 'blog',
    html: `<article class="post">
        <div class="wrap post-wrap">
          <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><a href="#/blog">Blog</a>${cat ? `<span>/</span><a href="#/category/${esc(cat.slug)}">${esc(cat.name)}</a>` : ''}</nav>
          <h1>${esc(a.title)}</h1>
          <p class="post-meta"><span>By ${esc(a.author)}</span><time datetime="${esc(a.publishedAt)}">${esc(formatDate(a.publishedAt))}</time></p>
        </div>
        <figure class="post-cover">${illustration(a.cover.img, a.cover.alt)}</figure>
        <div class="wrap post-wrap">
          <div class="prose">${sanitizeHtml(a.body)}</div>
          ${gallery}
          ${tags}
          <aside class="post-cta"><p class="post-cta-title">Get help putting this into practice</p><p>Tell us what you sell and who buys it. We reply with a first plan.</p><a class="btn" href="#contact">Contact us</a></aside>
        </div>
      </article>
      ${related.length ? `<section class="section related"><div class="wrap"><h2>Related articles</h2>${articleGrid(related)}</div></section>` : ''}`,
    head: {
      title,
      description,
      path,
      type: 'article',
      image: a.cover.img,
      imageAlt: a.cover.alt,
      extra: [
        ['article:published_time', a.publishedAt],
        ['article:modified_time', a.updatedAt],
        ...(cat ? [['article:section', cat.name]] : []),
        ...a.tags.map(t => ['article:tag', t])
      ],
      jsonld: [
        {
          '@type': 'BlogPosting',
          headline: a.title,
          description,
          image: imageUrl(a.cover.img),
          datePublished: a.publishedAt,
          dateModified: a.updatedAt,
          author: { '@type': 'Person', name: a.author },
          publisher: { '@id': `${url}/#organization` },
          mainEntityOfPage: url + path,
          articleSection: cat ? cat.name : undefined,
          keywords: a.tags.join(', ')
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, ...crumb }))
        }
      ]
    }
  };
}

function notFoundView() {
  return {
    active: '',
    html: `<section class="page-hero not-found"><div class="wrap">
      <h1>Page not found</h1>
      <p class="lead">This page does not exist or is no longer published.</p>
      <p><a class="btn" href="#/">Go to the home page</a> <a class="btn btn-ghost" href="#/blog">Browse the blog</a></p>
    </div></section>`,
    head: { title: `Page not found | ${company().name}`, description: 'This page does not exist or is no longer published.', path: '/404', robots: 'noindex' }
  };
}

function siteView(route) {
  const parts = route.path.split('/').filter(Boolean);
  if (parts.length === 0) return homeView();
  if (parts[0] === 'blog' && parts.length === 1) return blogView(route.query);
  if (parts[0] === 'blog' && parts.length === 2) return articleView(decodeURIComponent(parts[1]));
  if (parts[0] === 'category' && parts.length === 2) return categoryView(decodeURIComponent(parts[1]), route.query);
  return notFoundView();
}

function seoPanelHtml() {
  const lines = [`<title>${document.title}</title>`];
  let ld = null;
  document.head.querySelectorAll('[data-dyn]').forEach(el => {
    if (el.tagName === 'SCRIPT') ld = el.textContent;
    else lines.push(el.outerHTML.replace(' data-dyn=""', ''));
  });
  const types = ld ? JSON.parse(ld)['@graph'].map(n => n['@type']) : [];
  const h1Count = document.querySelectorAll('#app h1').length;
  return `<div class="seo-panel-head"><p class="seo-panel-title">Head tags for this page</p><button type="button" class="seo-close" data-seo-toggle>Close</button></div>
    <p class="seo-facts">h1 on this page: <b>${h1Count}</b> · JSON-LD: <b>${esc(types.join(', '))}</b></p>
    <pre class="seo-code">${esc(lines.join('\n'))}</pre>
    <p class="seo-sub">JSON-LD</p>
    <pre class="seo-code">${esc(ld || '')}</pre>
    <p class="seo-note">URLs use the website address from the CMS company profile. Images are inline SVG in this demo; og:image points to the path the live site serves.</p>`;
}

function renderSeoPanel() {
  const panel = document.getElementById('seo-panel');
  const toggle = document.getElementById('seo-toggle');
  if (!panel || !toggle) return;
  panel.hidden = !seoPanelOpen;
  toggle.setAttribute('aria-expanded', String(seoPanelOpen));
  toggle.textContent = seoPanelOpen ? 'Hide SEO tags' : 'View SEO tags';
  panel.innerHTML = seoPanelOpen ? seoPanelHtml() : '';
}

function renderSite(route, app) {
  document.body.className = 'site';
  const view = siteView(route);
  app.innerHTML = `${siteHeader(view.active)}<main id="main">${view.html}</main>${siteFooter()}
    <button type="button" id="seo-toggle" class="seo-toggle" data-seo-toggle aria-controls="seo-panel" aria-expanded="false">View SEO tags</button>
    <aside id="seo-panel" class="seo-panel" hidden aria-label="SEO tags"></aside>`;
  setHead(view.head);
  renderSeoPanel();
  if (route.anchor) {
    const target = document.getElementById(route.anchor);
    if (target) target.scrollIntoView();
  } else {
    window.scrollTo(0, 0);
  }
}

document.addEventListener('click', event => {
  if (event.target.closest('[data-seo-toggle]')) {
    seoPanelOpen = !seoPanelOpen;
    renderSeoPanel();
  }
});
