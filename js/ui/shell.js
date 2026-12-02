/**
 * The terminal window around every screen: title bar, top bar (user card in
 * the top-right corner, tabs, current path), the view area and the console.
 */
import { h } from './dom.js';
import { createConsole } from './console.js';
import { runCommand } from './commands.js';
import { log } from './bus.js';
import { store, isSignedIn, signOut, subscribe } from '../state.js';
import { computeStreak, questionTotals } from '../data/stats.js';
import { computeXp } from '../data/xp.js';
import { branchTag } from './widgets.js';

const TABS = [
  { id: 'home', href: '#/', label: 'תפריט' },
  { id: 'dashboard', href: '#/dashboard', label: 'דאשבורד' },
  { id: 'courses', href: '#/courses', label: 'קורסים' },
  { id: 'review', href: '#/review', label: 'חזרה' },
  { id: 'settings', href: '#/settings', label: 'הגדרות' },
];

export function createShell(root) {
  const status = h('span', { class: 'win-status', dir: 'ltr' });
  const titlebar = h('div', { class: 'win-titlebar' },
    h('span', { class: 'win-brand', dir: 'ltr' },
      h('span', { class: 'win-logo', 'aria-hidden': 'true' }, 'γ'),
      'project-gamma',
      h('span', { class: 'win-dim' }, ' — terminal')),
    status);
  const userSlot = h('div', { class: 'topbar-user' });
  const tabsEl = h('nav', { class: 'topbar-tabs', 'aria-label': 'ניווט ראשי' });
  const pathEl = h('div', { class: 'topbar-path', dir: 'ltr' });
  const topbar = h('header', { class: 'topbar' }, userSlot, tabsEl, pathEl);
  const main = h('main', { id: 'view', class: 'view', tabindex: '-1' });
  const consoleUi = createConsole({ onCommand: (raw) => runCommand(raw, consoleUi) });
  const win = h('div', { class: 'win' }, titlebar, topbar, main, consoleUi.el);
  root.replaceChildren(h('div', { class: 'backdrop', 'aria-hidden': 'true' }), win);

  let section = 'boot';
  let path = '~/gamma';

  function drawStatus() {
    const kind = store.backend?.kind;
    status.replaceChildren(
      h('span', { class: `dot ${kind === 'supabase' ? 'dot-ok' : 'dot-warn'}` }),
      kind === 'supabase' ? 'supabase' : (kind === 'local' ? 'local demo' : 'booting'));
    status.title = kind === 'local' ? 'מצב הדגמה: ההתקדמות נשמרת רק בדפדפן הזה' : 'מחובר ל-Supabase';
  }

  function drawTabs() {
    tabsEl.hidden = !isSignedIn();
    if (tabsEl.hidden) return;
    const t = questionTotals(store.questions);
    tabsEl.replaceChildren(...TABS.map((tab) => h('a', {
      class: 'tab', href: tab.href, 'aria-current': tab.id === section ? 'page' : null,
    }, tab.label, tab.id === 'review' && t.review
      ? h('span', { class: 'tab-badge', dir: 'ltr' }, String(t.review))
      : null)));
  }

  function drawUser() {
    // On the main menu the full card is part of the screen itself.
    userSlot.hidden = section === 'home' || section === 'boot';
    if (userSlot.hidden) return;
    if (!isSignedIn()) {
      userSlot.replaceChildren(h('a', { class: 'btn btn-ghost btn-sm', href: '#/' }, 'התחברות'));
      return;
    }
    const p = store.profile;
    const name = p?.display_name || p?.username || '?';
    const streak = computeStreak(store.days);
    const logoutBtn = h('button', { type: 'button', class: 'user-menu-item' }, 'התנתקות');
    logoutBtn.addEventListener('click', async () => {
      await signOut();
      log('ok', 'התנתקת');
      location.hash = '#/';
    });
    userSlot.replaceChildren(h('details', { class: 'user-menu' },
      h('summary', { class: 'user-chip', 'aria-label': `החשבון של ${name}` },
        h('span', { class: 'avatar avatar-sm', 'aria-hidden': 'true' }, (p?.username || name)[0]?.toUpperCase() || '?'),
        h('span', { class: 'user-chip-name', dir: 'ltr' }, p?.username || ''),
        store.content ? levelChip() : null,
        h('span', { class: 'user-chip-streak', title: 'רצף ימים', dir: 'ltr' }, `▲${streak.current}`)),
      h('div', { class: 'user-menu-pop' },
        h('p', { class: 'user-menu-who', dir: 'ltr' }, h('span', { class: 'dot dot-ok' }), 'Logged in as user: ', h('b', p?.username || '')),
        h('a', { class: 'user-menu-item', href: '#/settings' }, 'הגדרות'),
        logoutBtn)));
  }

  function levelChip() {
    const { level, total } = computeXp(store);
    return h('span', {
      class: 'user-chip-level', dir: 'ltr',
      title: `דרגה ${level.level}: ${level.name} · ${total} XP`,
    }, `LV${level.level}`);
  }

  function drawPath() {
    pathEl.replaceChildren(h('span', { class: 'path-text' }, path), ' ', branchTag());
    consoleUi.setPrompt(isSignedIn() ? store.profile?.username : null, path);
  }

  // Close the user dropdown when clicking anywhere else.
  document.addEventListener('click', (e) => {
    const open = userSlot.querySelector('details[open]');
    if (open && !open.contains(e.target)) open.removeAttribute('open');
  });

  subscribe((type) => {
    if (['auth', 'data', 'profile', 'progress', 'activity'].includes(type)) {
      drawTabs();
      drawUser();
      drawPath();
    }
  });

  drawStatus();
  return {
    main,
    consoleUi,
    setRoute(next) {
      section = next.section;
      path = next.path || '~/gamma';
      document.title = next.title ? `${next.title} · Project Gamma` : 'Project Gamma';
      win.dataset.section = section;
      drawStatus();
      drawTabs();
      drawUser();
      drawPath();
    },
  };
}
