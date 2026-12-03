/**
 * Hash router (#/dashboard, #/chapter/net-03?q=net-03.q02). Hash routing needs
 * no server rewrites, so it works as-is on GitHub Pages.
 */
import { h } from './ui/dom.js';
import { log } from './ui/bus.js';
import { errorState } from './ui/widgets.js';
import { store, isSignedIn, subscribe } from './state.js';
import { toUserMessage } from './data/errors.js';
import { render as renderHome } from './views/home.js';
import { render as renderDashboard } from './views/dashboard.js';
import { renderCourses, renderCourse } from './views/courses.js';
import { renderChapter } from './views/chapter.js';
import { renderReview } from './views/review.js';
import { render as renderSettings } from './views/settings.js';
import { render as renderAdmin } from './views/admin.js';
import { onPhoneChange } from './ui/phone.js';

const ROUTES = [
  { re: /^\/$/, section: 'home', auth: false, render: () => renderHome() },
  { re: /^\/dashboard$/, section: 'dashboard', auth: true, render: () => renderDashboard() },
  { re: /^\/courses$/, section: 'courses', auth: true, render: () => renderCourses() },
  { re: /^\/course\/([a-z-]+)$/, section: 'courses', auth: true, render: (m) => renderCourse({ id: m[1] }) },
  { re: /^\/chapter\/([a-z]+-\d{2})$/, section: 'courses', auth: true, render: (m, q) => renderChapter({ id: m[1] }, q) },
  { re: /^\/review(?:\/(flagged|mistakes))?$/, section: 'review', auth: true, render: (m) => renderReview({ tab: m[1] || 'flagged' }) },
  { re: /^\/settings$/, section: 'settings', auth: true, render: () => renderSettings() },
  // Hidden unless the server said this account is an admin; every admin call is checked again there.
  { re: /^\/admin$/, section: 'admin', auth: true, admin: true, render: () => renderAdmin() },
];

function notFound(path) {
  return {
    el: h('div', { class: 'notfound' },
      h('p', { class: 'empty-cmd', dir: 'ltr' }, h('span', { class: 'lvl-err' }, 'bash: '), `${path}: No such file or directory`),
      h('p', 'אין מסך כזה.'),
      h('a', { class: 'btn', href: '#/' }, 'חזרה לתפריט')),
    title: 'לא נמצא',
    path: `~/gamma${path}`,
  };
}

export function startRouter(shell) {
  let current = null;
  let first = true;

  const toMenu = () => history.replaceState(null, '', `${location.pathname}${location.search}#/`);

  function render() {
    const hash = location.hash || '#/';
    if (!hash.startsWith('#/')) toMenu(); // e.g. leftovers of an auth redirect
    let [pathPart, queryPart = ''] = (hash.startsWith('#/') ? hash.slice(1) : '/').split('?');
    const query = Object.fromEntries(new URLSearchParams(queryPart));
    let route = ROUTES.find((r) => r.re.test(pathPart));

    if (route?.auth && !isSignedIn()) {
      if (!first) log('warn', 'צריך להתחבר כדי לפתוח את המסך הזה');
      toMenu(); // replaceState fires no hashchange: render the menu right here
      route = ROUTES[0];
      pathPart = '/';
      queryPart = '';
    }

    // Not an admin: the panel does not exist (same answer as any unknown path).
    if (route?.admin && !store.isAdmin) route = null;

    try {
      current?.destroy?.();
    } catch (e) {
      console.error('[router] destroy', e);
    }

    let view;
    try {
      view = route ? route.render(pathPart.match(route.re), query) : null;
      if (!view) view = notFound(pathPart); // unknown path, or unknown course/chapter id
    } catch (e) {
      console.error('[router] render', e);
      view = { el: errorState(toUserMessage(e), () => location.reload()), title: 'שגיאה', path: '~/gamma' };
    }

    shell.main.replaceChildren(view.el);
    const section = route?.section || 'none';
    shell.setRoute({ section, path: view.path, title: view.title });
    current = view;
    window.scrollTo(0, 0);
    if (!first) shell.main.focus({ preventScroll: true });
    view.focus?.();
    first = false;
  }

  window.addEventListener('hashchange', render);
  subscribe((type) => {
    if (type === 'auth') render();
  });
  // The other screens follow phone mode themselves; the menu's "continue" line is built once.
  onPhoneChange(() => {
    if (shell.main.querySelector('.home')) render();
  });
  render();
}
