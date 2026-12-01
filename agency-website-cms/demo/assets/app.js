'use strict';

function currentRoute() {
  const hash = location.hash || '#/';
  if (!hash.startsWith('#/')) return { path: '/', query: new URLSearchParams(), anchor: decodeURIComponent(hash.slice(1)) };
  const [path, query = ''] = hash.slice(1).split('?');
  return { path: path || '/', query: new URLSearchParams(query), anchor: '' };
}

const isAdminPath = path => path === '/admin' || path.startsWith('/admin/');

function render() {
  const route = currentRoute();
  const app = document.getElementById('app');
  if (isAdminPath(route.path)) renderAdmin(route, app);
  else renderSite(route, app);
}

window.addEventListener('hashchange', render);
window.addEventListener('storage', event => {
  if (event.key !== STORAGE_KEY) return;
  store.load();
  if (!isAdminPath(currentRoute().path)) render();
});

store.load();
render();
