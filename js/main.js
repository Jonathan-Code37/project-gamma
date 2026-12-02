/**
 * Project Gamma: entry point. Builds the terminal shell, shows a short boot
 * log while the session is restored, then hands over to the router.
 */
import { h } from './ui/dom.js';
import { createShell } from './ui/shell.js';
import { startRouter } from './router.js';
import { openRecoveryDialog } from './ui/dialogs.js';
import { errorState } from './ui/widgets.js';
import { log } from './ui/bus.js';
import { startXpFeed } from './ui/xp-feed.js';
import { initStore, store, subscribe } from './state.js';
import { toUserMessage } from './data/errors.js';
import { COURSES } from './content/catalog-index.js';
import { APP_VERSION } from './config.js';

async function boot() {
  const root = document.getElementById('app');

  // GitHub Pages can't send frame-ancestors (meta CSP ignores it), so refuse
  // to run inside someone else's frame (clickjacking).
  if (window.top !== window.self) {
    root.replaceChildren(h('p', { class: 'framed' },
      'Project Gamma לא נפתח בתוך מסגרת. ',
      h('a', { href: location.href, target: '_top', rel: 'noopener' }, 'פתח בחלון מלא')));
    return;
  }

  const shell = createShell(root);
  const bootLog = h('div', { class: 'boot', dir: 'ltr', role: 'status' });
  shell.main.replaceChildren(bootLog);
  const line = (lvl, text) => bootLog.append(h('p', { class: 'boot-line' },
    h('span', { class: `boot-tag lvl-${lvl}` }, lvl === 'ok' ? '[  OK  ]' : `[ ${lvl.toUpperCase().padEnd(4, ' ')} ]`),
    ' ', text));

  const chapters = COURSES.reduce((n, c) => n + c.chapters.length, 0);
  line('ok', `catalog: ${COURSES.length} courses, ${chapters} chapters`);
  try {
    await initStore();
  } catch (e) {
    console.error('[boot]', e);
    line('err', 'backend failed to start');
    shell.main.append(errorState(toUserMessage(e), () => location.reload()));
    return;
  }
  line('ok', `backend: ${store.backend.label}`);
  line(store.session ? 'ok' : 'info', store.session ? 'session restored' : 'no session');

  log('info', `Project Gamma v${APP_VERSION} · backend: ${store.backend.label}`);
  if (store.backend.kind === 'local') log('warn', 'מצב הדגמה: ההתקדמות נשמרת רק בדפדפן הזה');
  if (store.dataError) log('err', toUserMessage(store.dataError));

  startXpFeed();
  startRouter(shell);
  if (store.recovery) openRecoveryDialog();
  subscribe((type) => {
    if (type === 'recovery') openRecoveryDialog();
    if (type === 'auth' && store.dataError) log('err', toUserMessage(store.dataError));
  });
}

boot();
