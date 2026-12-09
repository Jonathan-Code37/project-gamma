/**
 * The dapar trainer's frame (design "שילוב 4", approved 2026-12-09): a manila
 * header bar with the shield and the title, a menu button on the other side,
 * and the page on paper below. It replaces Gamma's terminal window while a
 * #/dapar screen is open; the router swaps the two (see attach()).
 *
 * The menu button: with more than one course (or for an admin) it reads
 * "קורסים" and lists the courses; with dapar only it is just the account menu,
 * so a dapar-only user never sees that Gamma exists.
 */
import { h, s } from '../ui/dom.js';
import { log } from '../ui/bus.js';
import { store, isSignedIn, hasManyCourses, signOut, subscribe } from '../state.js';
import { APPS, APP_IDS } from '../apps.js';

export const DAPAR_THEME_COLOR = '#B89B63';

function shieldIcon() {
  return s('svg', { class: 'dp-shield', width: '30', height: '30', viewBox: '0 0 30 30', fill: 'none', 'aria-hidden': 'true' },
    s('path', { d: 'M15 3 L26 8 V15 C26 21 21 26 15 28 C9 26 4 21 4 15 V8 Z' }),
    s('path', { d: 'M10 15 L14 19 L21 11' }));
}

function gridIcon() {
  return s('svg', { width: '18', height: '18', viewBox: '0 0 18 18', fill: 'none', 'aria-hidden': 'true' },
    s('rect', { x: '2', y: '2', width: '5', height: '5' }),
    s('rect', { x: '11', y: '2', width: '5', height: '5' }),
    s('rect', { x: '2', y: '11', width: '5', height: '5' }),
    s('rect', { x: '11', y: '11', width: '5', height: '5' }));
}

function personIcon() {
  return s('svg', { width: '18', height: '18', viewBox: '0 0 18 18', fill: 'none', 'aria-hidden': 'true' },
    s('circle', { cx: '9', cy: '6', r: '3.2' }),
    s('path', { d: 'M2.5 16 C3.5 12 6 10.8 9 10.8 C12 10.8 14.5 12 15.5 16' }));
}

export function createDaparShell() {
  const menuSlot = h('div', { class: 'dp-bar-end' });
  const bar = h('header', { class: 'dp-bar' },
    h('a', { class: 'dp-brand', href: '#/dapar', 'aria-label': 'אימון דפ"ר: מסך הפתיחה' },
      shieldIcon(),
      h('span', { class: 'dp-brand-name' }, 'אימון דפ"ר')),
    menuSlot);
  const main = h('main', { id: 'dp-view', class: 'dp-main', tabindex: '-1' });
  const el = h('div', { class: 'dapar' }, bar, main);

  function drawMenu() {
    if (!isSignedIn()) {
      menuSlot.replaceChildren();
      return;
    }
    const name = store.profile?.username || '';
    const switcher = hasManyCourses() || store.isAdmin;
    const logout = h('button', { type: 'button', class: 'dp-menu-item' }, 'התנתקות');
    logout.addEventListener('click', async () => {
      logout.disabled = true;
      await signOut();
      log('ok', 'התנתקת');
      location.hash = '#/dapar';
    });

    const courseLinks = switcher
      ? APP_IDS.filter((id) => store.courses?.includes(id)).map((id) => h('a', {
        class: 'dp-menu-item dp-menu-course',
        href: APPS[id].href,
        'aria-current': id === 'dapar' ? 'page' : null,
      }, h('span', { class: 'dp-menu-course-title' }, APPS[id].title),
      h('span', { class: 'dp-menu-course-hint' }, id === 'dapar' ? 'אתה כאן' : APPS[id].hint)))
      : [];

    const menu = h('details', { class: 'dp-menu' },
      h('summary', { class: 'dp-menu-btn', 'aria-label': switcher ? 'קורסים והחשבון' : `החשבון של ${name}` },
        switcher ? gridIcon() : personIcon(),
        h('span', { class: 'dp-menu-btn-text', dir: switcher ? null : 'ltr' }, switcher ? 'קורסים' : name)),
      h('div', { class: 'dp-menu-pop' },
        courseLinks.length ? h('p', { class: 'dp-menu-head' }, 'קורסים') : null,
        courseLinks,
        store.isAdmin ? h('a', { class: 'dp-menu-item', href: '#/admin' }, 'ניהול משתמשים') : null,
        h('p', { class: 'dp-menu-who' }, 'מחובר בתור ', h('b', { dir: 'ltr' }, name)),
        logout));
    // Leaving through a link closes the menu (the frame stays when going Gamma -> dapar -> Gamma).
    menu.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.closest('a')) menu.removeAttribute('open');
    });
    menuSlot.replaceChildren(menu);
  }

  // Click anywhere else or Esc: close the menu.
  document.addEventListener('click', (e) => {
    const open = menuSlot.querySelector('details[open]');
    if (open && !open.contains(e.target)) open.removeAttribute('open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = menuSlot.querySelector('details[open]');
    if (!open) return;
    open.removeAttribute('open');
    open.querySelector('summary')?.focus();
  });

  subscribe((type) => {
    if (['auth', 'data', 'profile', 'courses'].includes(type)) drawMenu();
  });

  return {
    main,
    /** Puts this frame on the page instead of Gamma's window. */
    attach(root) {
      root.replaceChildren(el);
    },
    setRoute({ title }) {
      document.title = title ? `${title} · אימון דפ"ר` : 'אימון דפ"ר';
      drawMenu();
    },
  };
}
