/**
 * The terminal window around every screen: title bar, top bar (user card in
 * the top-right corner, course switcher, tabs, current path), the view area
 * and the console. The dapar trainer has its own frame (js/dapar/shell.js);
 * the router swaps the two with attach().
 */
import { h, s } from './dom.js';
import { createConsole } from './console.js';
import { runCommand } from './commands.js';
import { log } from './bus.js';
import { store, isSignedIn, hasCourse, hasManyCourses, signOut, subscribe } from '../state.js';
import { APPS, APP_IDS } from '../apps.js';
import { computeStreak, questionTotals } from '../data/stats.js';
import { computeXp } from '../data/xp.js';
import { segBar } from './xp-widgets.js';
import { branchTag } from './widgets.js';
import { phoneActive, showsCode, onPhoneChange, openPhoneInfo } from './phone.js';

const TABS = [
  { id: 'home', href: '#/', label: 'תפריט' },
  { id: 'dashboard', href: '#/dashboard', label: 'דאשבורד' },
  { id: 'courses', href: '#/courses', label: 'קורסים' },
  { id: 'review', href: '#/review', label: 'חזרה' },
  { id: 'settings', href: '#/settings', label: 'הגדרות' },
];

export function createShell(root) {
  // Arcade HUD: player, level + XP, streak, backend status. Pixel font, LTR.
  const status = h('span', { class: 'win-status', dir: 'ltr' });
  const hud = h('div', { class: 'hud', dir: 'ltr' });
  const titlebar = h('div', { class: 'win-titlebar', dir: 'ltr' }, hud, status);
  // Phone mode strip under the HUD: the whole strip opens the explanation.
  const phoneBar = h('button', { type: 'button', class: 'phone-bar', 'aria-haspopup': 'dialog', hidden: true });
  phoneBar.addEventListener('click', openPhoneInfo);
  const userSlot = h('div', { class: 'topbar-user' });
  // Course switcher: only for accounts with more than one course (see js/apps.js).
  const switchSlot = h('div', { class: 'topbar-switch', hidden: true });
  const tabsEl = h('nav', { class: 'topbar-tabs', 'aria-label': 'ניווט ראשי' });
  const pathEl = h('div', { class: 'topbar-path', dir: 'ltr' });
  const topbar = h('header', { class: 'topbar' }, userSlot, switchSlot, tabsEl, pathEl);
  const main = h('main', { id: 'view', class: 'view', tabindex: '-1' });
  const consoleUi = createConsole({ onCommand: (raw) => runCommand(raw, consoleUi) });
  const win = h('div', { class: 'win' }, titlebar, phoneBar, topbar, main, consoleUi.el);
  const backdrop = h('div', { class: 'backdrop', 'aria-hidden': 'true' });
  root.replaceChildren(backdrop, win);

  let section = 'boot';
  let path = '~/gamma';

  function drawStatus() {
    const kind = store.backend?.kind;
    status.replaceChildren(
      h('span', { class: `dot ${kind === 'supabase' ? 'dot-ok' : 'dot-warn'}` }),
      kind === 'supabase' ? 'supabase' : (kind === 'local' ? 'local demo' : 'booting'));
    status.title = kind === 'local' ? 'מצב הדגמה: ההתקדמות נשמרת רק בדפדפן הזה' : 'מחובר ל-Supabase';
  }

  function drawHud() {
    if (!isSignedIn()) {
      hud.replaceChildren(
        h('span', { class: 'hud-1up hud-guest' }, '1UP GUEST'),
        h('span', { class: 'hud-coin' }, 'INSERT COIN'));
      return;
    }
    const p = store.profile;
    const streak = computeStreak(store.days);
    const parts = [h('span', { class: 'hud-1up' }, `1UP ${(p?.username || '').toUpperCase()}`)];
    if (store.content) {
      const xp = computeXp(store);
      const l = xp.level;
      parts.push(h('span', {
        class: 'hud-xp',
        title: `דרגה ${l.level}: ${l.name} · ${xp.total} XP`,
      },
      h('span', { class: 'hud-lv' }, `LV ${l.level}`),
      segBar(l.pct, { segments: 10, label: `XP לדרגה ${l.next ? l.next.level : l.level}`, className: 'hud-seg' }),
      h('span', { class: 'hud-xp-num' }, l.next ? `${xp.total}/${l.next.min} XP` : `${xp.total} XP`)));
    }
    parts.push(h('span', { class: 'hud-streak', title: `רצף ${streak.current} ימים, שיא ${streak.best}` },
      `STREAK ${String(streak.current).padStart(2, '0')}`));
    hud.replaceChildren(...parts);
  }

  function drawPhone() {
    phoneBar.hidden = !isSignedIn() || !phoneActive();
    if (phoneBar.hidden) return;
    phoneBar.replaceChildren(
      h('span', { class: 'phone-tag', dir: 'ltr' }, 'PHONE MODE'),
      h('span', { class: 'phone-bar-text' }, '📱 מצב טלפון',
        h('span', { class: 'phone-bar-sub' }, showsCode() ? ' · גם תרגילי קוד מוצגים' : ' · בלי תרגילי קוד')),
      h('span', { class: 'phone-i', 'aria-hidden': 'true' }, 'i'));
    phoneBar.setAttribute('aria-label', 'מצב טלפון: הסבר והגדרות');
  }
  onPhoneChange(drawPhone);

  function drawTabs() {
    tabsEl.hidden = !isSignedIn();
    if (tabsEl.hidden) return;
    const t = questionTotals(store.questions);
    const tabs = store.isAdmin ? [...TABS, { id: 'admin', href: '#/admin', label: 'ניהול' }] : TABS;
    tabsEl.replaceChildren(...tabs.map((tab) => h('a', {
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
    const logoutBtn = h('button', { type: 'button', class: 'user-menu-item' }, 'התנתקות');
    logoutBtn.addEventListener('click', async () => {
      await signOut();
      log('ok', 'התנתקת');
      location.hash = '#/';
    });
    userSlot.replaceChildren(h('details', { class: 'user-menu' },
      h('summary', { class: 'user-chip', 'aria-label': `החשבון של ${name}` },
        h('span', { class: 'avatar avatar-sm', 'aria-hidden': 'true' }, (p?.username || name)[0]?.toUpperCase() || '?'),
        h('span', { class: 'user-chip-name', dir: 'ltr' }, p?.username || '')),
      h('div', { class: 'user-menu-pop' },
        h('p', { class: 'user-menu-who', dir: 'ltr' }, h('span', { class: 'dot dot-ok' }), 'Logged in as user: ', h('b', p?.username || '')),
        h('a', { class: 'user-menu-item', href: '#/settings' }, 'הגדרות'),
        logoutBtn)));
  }

  function drawSwitch() {
    switchSlot.hidden = !isSignedIn() || !hasManyCourses();
    if (switchSlot.hidden) {
      switchSlot.replaceChildren();
      return;
    }
    const items = APP_IDS.filter((id) => hasCourse(id)).map((id) => h('a', {
      class: 'user-menu-item app-switch-item', href: APPS[id].href, 'aria-current': id === 'gamma' ? 'page' : null,
    }, h('span', { class: 'app-switch-title' }, APPS[id].title),
    h('span', { class: 'app-switch-hint' }, id === 'gamma' ? 'אתה כאן' : APPS[id].hint)));
    const menu = h('details', { class: 'user-menu app-switch' },
      h('summary', { class: 'user-chip app-switch-btn' },
        s('svg', { width: '16', height: '16', viewBox: '0 0 18 18', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'aria-hidden': 'true' },
          s('rect', { x: '2', y: '2', width: '5', height: '5' }), s('rect', { x: '11', y: '2', width: '5', height: '5' }),
          s('rect', { x: '2', y: '11', width: '5', height: '5' }), s('rect', { x: '11', y: '11', width: '5', height: '5' })),
        h('span', 'החלפת קורס')),
      h('div', { class: 'user-menu-pop' }, h('p', { class: 'user-menu-who' }, 'הקורסים שלך'), items));
    menu.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.closest('a')) menu.removeAttribute('open');
    });
    switchSlot.replaceChildren(menu);
  }

  function drawPath() {
    pathEl.replaceChildren(h('span', { class: 'path-text' }, path), ' ', branchTag());
    consoleUi.setPrompt(isSignedIn() ? store.profile?.username : null, path);
  }

  // Close the user / course dropdowns when clicking anywhere else.
  document.addEventListener('click', (e) => {
    topbar.querySelectorAll('details[open]').forEach((open) => {
      if (!open.contains(e.target)) open.removeAttribute('open');
    });
  });

  subscribe((type) => {
    if (['auth', 'data', 'profile', 'progress', 'activity', 'courses'].includes(type)) {
      drawHud();
      drawPhone();
      drawTabs();
      drawUser();
      drawSwitch();
      drawPath();
    }
  });

  drawStatus();
  return {
    main,
    consoleUi,
    /** Puts this window back on the page (after the dapar frame was shown). */
    attach(target) {
      target.replaceChildren(backdrop, win);
    },
    setRoute(next) {
      section = next.section;
      path = next.path || '~/gamma';
      document.title = next.title ? `${next.title} · Project Gamma` : 'Project Gamma';
      win.dataset.section = section;
      drawStatus();
      drawHud();
      drawPhone();
      drawTabs();
      drawUser();
      drawSwitch();
      drawPath();
    },
  };
}
