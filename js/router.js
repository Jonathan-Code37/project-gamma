/**
 * Hash router (#/dashboard, #/chapter/net-03?q=net-03.q02, #/dapar). Hash
 * routing needs no server rewrites, so it works as-is on GitHub Pages.
 *
 * Two apps share the site and the sign-in: Gamma (the arcade terminal) and the
 * dapar trainer (#/dapar..., its own frame and look). Each route names its app;
 * the router puts that app's frame on the page. A signed-in account that was
 * not given an app is sent to the one it has (store.courses, from the server),
 * so a dapar-only account never lands in Gamma and the other way round.
 */
import { h } from './ui/dom.js';
import { log } from './ui/bus.js';
import { errorState } from './ui/widgets.js';
import { store, isSignedIn, hasCourse, subscribe } from './state.js';
import { toUserMessage } from './data/errors.js';
import { APPS, appOfHash, rememberApp } from './apps.js';
import { render as renderHome } from './views/home.js';
import { render as renderDashboard } from './views/dashboard.js';
import { renderCourses, renderCourse } from './views/courses.js';
import { renderChapter } from './views/chapter.js';
import { renderReview } from './views/review.js';
import { render as renderSettings } from './views/settings.js';
import { render as renderAdmin } from './views/admin.js';
import { renderDaparHome, renderDaparNotFound } from './dapar/home.js';
import { renderDaparSection } from './dapar/section.js';
import { renderDaparLesson } from './dapar/lesson.js';
import { renderDaparLearn } from './dapar/learn.js';
import { renderDaparSim } from './dapar/sim.js';
import { DAPAR_THEME_COLOR } from './dapar/shell.js';
import { onPhoneChange } from './ui/phone.js';

const ROUTES = [
  { re: /^\/$/, app: 'gamma', section: 'home', auth: false, render: () => renderHome() },
  { re: /^\/dashboard$/, app: 'gamma', section: 'dashboard', auth: true, render: () => renderDashboard() },
  { re: /^\/courses$/, app: 'gamma', section: 'courses', auth: true, render: () => renderCourses() },
  { re: /^\/course\/([a-z-]+)$/, app: 'gamma', section: 'courses', auth: true, render: (m) => renderCourse({ id: m[1] }) },
  { re: /^\/chapter\/([a-z]+-\d{2})$/, app: 'gamma', section: 'courses', auth: true, render: (m, q) => renderChapter({ id: m[1] }, q) },
  { re: /^\/review(?:\/(flagged|mistakes))?$/, app: 'gamma', section: 'review', auth: true, render: (m) => renderReview({ tab: m[1] || 'flagged' }) },
  { re: /^\/settings$/, app: 'gamma', section: 'settings', auth: true, render: () => renderSettings() },
  // Hidden unless the server said this account is an admin; every admin call is checked again there.
  { re: /^\/admin$/, app: 'gamma', section: 'admin', auth: true, admin: true, render: () => renderAdmin() },
  // The dapar trainer. Signed out, its first screen is its own sign-in.
  { re: /^\/dapar$/, app: 'dapar', section: 'dapar', auth: false, render: () => renderDaparHome() },
  // A section of the test, its explanation, learn mode and the simulation. An id
  // that is not an open section in content/dapar/catalog.js renders "not found".
  { re: /^\/dapar\/(dapar-\d{2})$/, app: 'dapar', section: 'dapar', auth: true, render: (m) => renderDaparSection(m[1]) },
  { re: /^\/dapar\/(dapar-\d{2})\/lesson$/, app: 'dapar', section: 'dapar', auth: true, render: (m) => renderDaparLesson(m[1]) },
  { re: /^\/dapar\/(dapar-\d{2})\/learn$/, app: 'dapar', section: 'dapar', auth: true, render: (m, q) => renderDaparLearn(m[1], q) },
  { re: /^\/dapar\/(dapar-\d{2})\/sim$/, app: 'dapar', section: 'dapar', auth: true, render: (m) => renderDaparSim(m[1]) },
];

const THEME = { gamma: '#07050b', dapar: DAPAR_THEME_COLOR };

let shown = null;

/** Puts an app's frame on the page (once per switch) and sets the page colours. */
export function showApp(app, shells, root) {
  const shell = shells[app];
  if (shown !== app) {
    shell.attach(root);
    shown = app;
    document.body.dataset.app = app;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME[app]);
  }
  return shell;
}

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

/** Signed in, the course list is known, and this app is not on it. */
const lacks = (app) => isSignedIn() && Boolean(store.courses?.length) && !hasCourse(app);

export function startRouter({ root, shells }) {
  let current = null;
  let first = true;

  const replace = (hash) => history.replaceState(null, '', `${location.pathname}${location.search}${hash}`);

  /** The route to show, after sending the user where they belong (replaceState fires no hashchange). */
  function resolve() {
    for (let hop = 0; hop < 4; hop++) {
      if (!location.hash.startsWith('#/')) replace('#/'); // e.g. leftovers of an auth redirect
      const [pathPart, queryPart = ''] = location.hash.slice(1).split('?');
      const query = Object.fromEntries(new URLSearchParams(queryPart));
      const route = ROUTES.find((r) => r.re.test(pathPart)) || null;
      const app = route?.app || appOfHash(location.hash);

      // Signed out: a protected screen sends you to its app's sign-in.
      if (route?.auth && !isSignedIn()) {
        if (!first) log('warn', 'צריך להתחבר כדי לפתוח את המסך הזה');
        replace(APPS[app].href);
        continue;
      }
      // Signed in without this course: to the course you have. Admins keep their panel.
      if (!(route?.admin && store.isAdmin) && lacks(app)) {
        const other = app === 'dapar' ? 'gamma' : 'dapar';
        if (hasCourse(other)) {
          replace(APPS[other].href);
          continue;
        }
      }
      return { route, pathPart, query, app };
    }
    return { route: ROUTES[0], pathPart: '/', query: {}, app: 'gamma' };
  }

  function render() {
    const resolved = resolve();
    const { pathPart, query, app } = resolved;
    let { route } = resolved;

    // Not an admin: the panel does not exist (same answer as any unknown path).
    if (route?.admin && !store.isAdmin) route = null;

    try {
      current?.destroy?.();
    } catch (e) {
      console.error('[router] destroy', e);
    }

    const shell = showApp(app, shells, root);
    if (isSignedIn()) rememberApp(app);
    let view;
    try {
      view = route ? route.render(pathPart.match(route.re), query) : null;
      if (!view) view = app === 'dapar' ? renderDaparNotFound() : notFound(pathPart); // unknown path, course or chapter
    } catch (e) {
      console.error('[router] render', e);
      view = { el: errorState(toUserMessage(e), () => location.reload()), title: 'שגיאה', path: '~/gamma' };
    }

    shell.main.replaceChildren(view.el);
    shell.setRoute({ section: route?.section || 'none', path: view.path, title: view.title });
    current = view;
    window.scrollTo(0, 0);
    if (!first) shell.main.focus({ preventScroll: true });
    view.focus?.();
    first = false;
  }

  window.addEventListener('hashchange', render);
  subscribe((type) => {
    if (type === 'auth') render();
    // The admin changed his own list in the panel: the frames redraw their menus
    // themselves; the screen changes only if its app was taken away (not the panel).
    if (type === 'courses' && lacks(shown) && !location.hash.startsWith('#/admin')) render();
  });
  // The other screens follow phone mode themselves; the menu's "continue" line is built once.
  onPhoneChange(() => {
    if (shells.gamma.main.querySelector('.home')) render();
  });
  render();
}
