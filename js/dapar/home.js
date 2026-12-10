/**
 * #/dapar: the dapar trainer's first screen. Signed out: what this is + the
 * sign-in forms (the same ones as Gamma's card, dressed as a form on paper).
 * Signed in: the four sections of the test, in order. Sections open one by
 * one as their content is written (`ready` in content/dapar/catalog.js).
 */
import { h } from '../ui/dom.js';
import { log } from '../ui/bus.js';
import { authForms } from '../ui/auth-card.js';
import { store, isSignedIn, signOut } from '../state.js';
import { toUserMessage } from '../data/errors.js';
import { DAPAR_SECTIONS } from '../../content/dapar/catalog.js';

/** How many questions of the section were answered right at least once. */
function solvedIn(sectionId) {
  const prefix = `${sectionId}.`;
  return new Set(store.dapar.answers.filter((a) => a.correct && a.question_id.startsWith(prefix)).map((a) => a.question_id)).size;
}

function sectionCard(sec) {
  const solved = sec.ready ? solvedIn(sec.id) : 0;
  const body = [
    h('span', { class: 'dp-num', 'aria-hidden': 'true' }, String(sec.num)),
    h('span', { class: 'dp-section-text' },
      h('span', { class: 'dp-section-title' }, sec.title),
      h('span', { class: 'dp-section-blurb' }, sec.blurb)),
    sec.ready ? null : h('span', { class: 'dp-soon' }, 'בקרוב'),
    solved ? h('span', { class: 'dp-solved' }, `${solved} נפתרו`) : null,
  ];
  return h('li', { class: `dp-section${sec.ready ? '' : ' is-soon'}` },
    sec.ready
      ? h('a', { class: 'dp-section-link', href: `#/dapar/${sec.id}` }, body)
      : h('div', { class: 'dp-section-link', 'aria-disabled': 'true' }, body));
}

function modes() {
  return h('div', { class: 'dp-modes' },
    h('div', { class: 'dp-mode' },
      h('p', { class: 'dp-mode-name' }, 'לימוד'),
      h('p', { class: 'dp-mode-text' }, 'הסבר ושיטה, ואחריהם שאלות מהקל לקשה. בלי שעון. על תשובה שגויה מופיע רק "לא נכון", כדי שתנסה שוב.')),
    h('div', { class: 'dp-mode' },
      h('p', { class: 'dp-mode-name' }, 'סימולציה'),
      h('p', { class: 'dp-mode-text' }, 'סט שאלות עם טיימר, כמו במבחן. בסוף רואים ציון, כמה זמן לקחה כל שאלה, ואת הפתרונות עם השיטה.')));
}

function signedOut() {
  const forms = authForms();
  const auth = h('section', { class: 'dp-sheet dp-auth', 'aria-label': 'התחברות' }, ...forms.nodes);
  const el = h('div', { class: 'dp-home dp-guest' },
    h('section', { class: 'dp-sheet dp-intro' },
      h('p', { class: 'dp-kicker' }, 'תיק אימונים'),
      h('h1', { class: 'dp-title' }, 'אימון דפ"ר'),
      h('p', { class: 'dp-lead' }, 'הסברים מאפס, שיטות לפתרון מהיר ותרגול לארבעת החלקים של המבחן. כל השאלות נכתבו במיוחד לאתר הזה.'),
      h('ol', { class: 'dp-mini' }, DAPAR_SECTIONS.map((sec) => h('li', sec.title)))),
    auth);
  // On a phone, focusing a field would pop the keyboard over the intro.
  return { el, focus: () => (matchMedia('(pointer: coarse)').matches ? null : forms.focusFirst()) };
}

function signedIn() {
  if (store.dataError) {
    const logout = h('button', { type: 'button', class: 'btn btn-ghost' }, 'התנתקות');
    logout.addEventListener('click', async () => {
      logout.disabled = true;
      await signOut();
      log('ok', 'התנתקת');
    });
    return {
      el: h('div', { class: 'dp-home' },
        h('section', { class: 'dp-sheet dp-error', role: 'alert' },
          h('p', { class: 'dp-kicker' }, 'תקלה'),
          h('p', { class: 'dp-lead' }, toUserMessage(store.dataError)),
          h('div', { class: 'dp-actions' },
            h('button', { type: 'button', class: 'btn btn-primary', onClick: () => location.reload() }, 'נסה שוב'),
            logout))),
    };
  }
  const p = store.profile;
  const name = p?.display_name || p?.username || '';
  return {
    el: h('div', { class: 'dp-home' },
      h('header', { class: 'dp-head' },
        h('p', { class: 'dp-kicker' }, 'תיק אימונים'),
        h('h1', { class: 'dp-title' }, name ? `שלום, ${name}` : 'שלום'),
        h('p', { class: 'dp-lead' }, 'ארבעה חלקים, לפי הסדר של המבחן. בכל חלק: הסבר ושיטות, תרגול, וסימולציה עם טיימר.')),
      h('ol', { class: 'dp-sections', 'aria-label': 'חלקי המבחן' }, DAPAR_SECTIONS.map(sectionCard)),
      h('section', { class: 'dp-sheet dp-how', 'aria-label': 'איך מתרגלים' },
        h('h2', { class: 'dp-h2' }, 'איך מתרגלים'),
        modes(),
        h('p', { class: 'dp-note' }, 'החלק הראשון, אנלוגיות מילוליות, כבר פתוח. שאר החלקים ייפתחו אחד אחרי השני.'))),
  };
}

export function renderDaparHome() {
  const view = isSignedIn() ? signedIn() : signedOut();
  return {
    el: view.el,
    title: isSignedIn() ? 'החלקים' : 'התחברות',
    focus: view.focus,
  };
}

export function renderDaparNotFound() {
  return {
    el: h('div', { class: 'dp-home' },
      h('section', { class: 'dp-sheet dp-error' },
        h('p', { class: 'dp-kicker' }, 'לא נמצא'),
        h('p', { class: 'dp-lead' }, 'אין מסך כזה.'),
        h('div', { class: 'dp-actions' }, h('a', { class: 'btn btn-primary', href: '#/dapar' }, 'חזרה לחלקים')))),
    title: 'לא נמצא',
  };
}
