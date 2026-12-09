/**
 * Commands for the terminal footer. Each handler returns nothing (it logs and
 * navigates) or { open: true } to pop the log drawer open for its output.
 */
import { store, isSignedIn, signOut, loadUserData, setMyCourses } from '../state.js';
import { log } from './bus.js';
import { COURSES, getCourse, getChapter } from '../content/catalog-index.js';
import { loadAllChapters } from '../content/loader.js';
import {
  computeStreak, computeWeek, questionTotals, overallProgress, continueTarget,
} from '../data/stats.js';
import { formatLongDate } from '../util/dates.js';
import { computeXp, weeklyQuests } from '../data/xp.js';
import { APP_VERSION } from '../config.js';
import {
  phoneActive, isTouchDevice, showsCode, forcedMode, setForce, setShowCode, phoneTarget, codeWaiting, codeCountText,
} from './phone.js';

const go = (hash) => {
  location.hash = hash;
};

const HELP = [
  ['help', 'רשימת הפקודות'],
  ['menu', 'התפריט הראשי'],
  ['dash', 'הדאשבורד'],
  ['ls', 'כל הקורסים'],
  ['cd net-a | net-03', 'מעבר לקורס או לפרק'],
  ['open net 3 | asm 2', 'פתיחת פרק לפי מספר'],
  ['c', 'המשך מאיפה שעצרת'],
  ['review | mistakes', 'שאלות לחזרה / טעויות פתוחות'],
  ['stats', 'סיכום מהיר'],
  ['xp', 'דרגה, XP ומשימות השבוע'],
  ['whoami', 'מי מחובר'],
  ['phone', 'מצב טלפון: on | off | auto | code | nocode'],
  ['settings', 'הגדרות'],
  ['logout', 'התנתקות'],
  ['clear', 'ניקוי היומן'],
];

function needAuth() {
  if (isSignedIn()) return false;
  log('warn', 'צריך להתחבר קודם (הכרטיס בפינה הימנית העליונה)');
  go('#/');
  return true;
}

function resolveTarget(arg) {
  const a = String(arg || '').toLowerCase();
  if (!a || a === '~' || a === '/' || a === 'menu') return '#/';
  if (a === '..') {
    const m = location.hash.match(/^#\/chapter\/([a-z]+-\d{2})/);
    if (m) return `#/course/${getChapter(m[1])?.courseId || ''}`;
    return '#/courses';
  }
  if (getCourse(a)) return `#/course/${a}`;
  if (getChapter(a)) return `#/chapter/${a}`;
  const m = a.match(/^(net|asm)-?(\d{1,2})$/);
  if (m) {
    const id = `${m[1]}-${m[2].padStart(2, '0')}`;
    if (getChapter(id)) return `#/chapter/${id}`;
  }
  return null;
}

const HANDLERS = {
  help() {
    log('info', 'פקודות זמינות:');
    for (const [cmd, desc] of HELP) log('info', `${cmd.padEnd(20, ' ')} ${desc}`);
    return { open: true };
  },
  '?'() {
    return HANDLERS.help();
  },
  menu() {
    go('#/');
  },
  home() {
    go('#/');
  },
  dash() {
    if (!needAuth()) go('#/dashboard');
  },
  dashboard() {
    return HANDLERS.dash();
  },
  ls() {
    if (needAuth()) return undefined;
    for (const c of COURSES) log('info', `${c.id.padEnd(6)} ${c.title} (${c.chapters.length} פרקים)`);
    go('#/courses');
    return { open: true };
  },
  courses() {
    if (!needAuth()) go('#/courses');
  },
  cd(args) {
    if (needAuth()) return undefined;
    const target = resolveTarget(args[0]);
    if (!target) {
      log('err', `cd: ${args[0] || ''}: אין קורס או פרק כזה. נסה cd net-a או cd net-03`);
      return { open: true };
    }
    go(target);
    return undefined;
  },
  open(args) {
    if (needAuth()) return undefined;
    const target = resolveTarget(args.join(''));
    if (!target || !target.startsWith('#/chapter/')) {
      log('err', 'open: שימוש: open net 3  או  open asm 2');
      return { open: true };
    }
    go(target);
    return undefined;
  },
  c() {
    if (needAuth()) return undefined;
    const ch = phoneTarget(continueTarget(store.chapters, store.questions));
    if (ch) go(`#/chapter/${ch.id}`);
    else log('ok', 'סיימת הכל. כל הכבוד!');
    return undefined;
  },
  continue() {
    return HANDLERS.c();
  },
  review() {
    if (!needAuth()) go('#/review/flagged');
  },
  mistakes() {
    if (!needAuth()) go('#/review/mistakes');
  },
  settings() {
    if (!needAuth()) go('#/settings');
  },
  stats() {
    if (needAuth()) return undefined;
    const o = overallProgress(store.chapters);
    const q = questionTotals(store.questions);
    const st = computeStreak(store.days);
    const w = computeWeek(store.days);
    log('info', `התקדמות: ${o.done}/${o.total} פרקים (${o.pct}%)`);
    log('info', `שאלות: ${q.solved} נפתרו · ${q.mistakes} טעויות פתוחות · ${q.flagged} לחזרה`);
    log('info', `רצף: ${st.current} ימים (שיא ${st.best})`);
    log('info', `השבוע: ${w.answers} תשובות${w.accuracy == null ? '' : ` · ${w.accuracy}% דיוק`}`);
    return { open: true };
  },
  xp() {
    if (needAuth()) return undefined;
    if (!store.content) {
      log('warn', 'התוכן עוד נטען. נסה שוב בעוד רגע.');
      return { open: true };
    }
    // LRI…PDI keeps "+50 XP" and "3/10" reading left to right inside a Hebrew line.
    const ltr = (s) => `⁦${s}⁩`;
    const x = computeXp(store);
    const l = x.level;
    log('xp', `דרגה ${l.level}: ${l.name} · ${ltr(`${x.total} XP`)}`);
    log('info', l.next ? `עוד ${ltr(`${l.toNext} XP`)} לדרגה ${l.next.level}: ${l.next.name}` : 'הדרגה הגבוהה ביותר');
    log('info', `מקורות: שאלות ${x.parts.questions} · פרקים ${x.parts.chapters} · ימים ${x.parts.days} · משימות ${x.parts.quests}`);
    for (const q of weeklyQuests(store.days)) {
      log(q.done ? 'ok' : 'info', `${q.done ? '✓' : '·'} ${q.title} · ${q.count.includes('תשובות') ? q.count : ltr(q.count)} · ${ltr(`+${q.xp} XP`)}`);
    }
    return { open: true };
  },
  whoami() {
    if (!isSignedIn()) {
      log('info', 'guest (לא מחובר)');
    } else {
      const p = store.profile;
      log('info', `${p?.username || '?'}${store.session.email ? ` <${store.session.email}>` : ''} · backend: ${store.backend.label}`);
    }
    return { open: true };
  },
  phone(args) {
    const arg = (args[0] || '').toLowerCase();
    if (['on', 'off', 'auto'].includes(arg)) setForce(arg);
    else if (arg === 'code') setShowCode(true);
    else if (arg === 'nocode') setShowCode(false);
    else if (arg) {
      log('err', 'phone: שימוש: phone on | off | auto | code | nocode');
      return { open: true };
    }
    const forced = forcedMode();
    const how = forced ? `ידני (${forced}), phone auto מחזיר לזיהוי` : (isTouchDevice() ? 'אוטומטי: זוהה מסך מגע' : 'אוטומטי: לא זוהה מסך מגע');
    log(phoneActive() ? 'ok' : 'info', `מצב טלפון: ${phoneActive() ? 'פעיל' : 'כבוי'} · ${how}`);
    if (phoneActive()) {
      const n = codeWaiting();
      log('info', showsCode()
        ? 'תרגילי קוד מוצגים גם כאן (phone nocode מסתיר)'
        : `תרגילי קוד מוסתרים${n ? `: ${codeCountText(n)} מחכים במחשב` : ''} (phone code מציג)`);
    }
    return { open: true };
  },
  date() {
    log('info', formatLongDate());
    return { open: true };
  },
  version() {
    log('info', `Project Gamma v${APP_VERSION}`);
    return { open: true };
  },
  echo(args) {
    log('info', args.join(' '));
    return { open: true };
  },
  async logout() {
    if (!isSignedIn()) {
      log('info', 'אתה כבר לא מחובר');
      return undefined;
    }
    await signOut();
    log('ok', 'התנתקת');
    go('#/');
    return undefined;
  },
  sudo() {
    if (store.isAdmin) {
      go('#/admin');
      return undefined;
    }
    log('warn', 'sudo: אין כאן הרשאות מנהל. רק אתה, הספר והטרמינל.');
    return { open: true };
  },
  admin() {
    return HANDLERS.sudo();
  },
  async demo(args) {
    if (store.backend?.kind !== 'local') {
      log('err', 'demo: זמין רק במצב הדגמה מקומי');
      return { open: true };
    }
    if (needAuth()) return undefined;
    if (args[0] === 'admin') {
      const on = args[1] !== 'off';
      await store.backend.setDemoAdmin(on);
      store.isAdmin = await store.backend.isAdmin();
      if (!on && location.hash.startsWith('#/admin')) go('#/');
      else window.dispatchEvent(new HashChangeEvent('hashchange')); // redraw the menu and the tabs
      log('ok', on ? 'פאנל ניהול לדוגמה הופעל (משתמשים מומצאים). כבה: demo admin off' : 'פאנל הניהול לדוגמה כובה');
      return { open: true };
    }
    if (args[0] === 'courses') {
      const list = { gamma: ['gamma'], dapar: ['dapar'], both: ['dapar', 'gamma'] }[args[1]];
      if (!list) {
        log('info', 'demo courses gamma | dapar | both: אילו קורסים חשבון ההדגמה רואה');
        return { open: true };
      }
      await store.backend.setDemoCourses(list);
      log('ok', `חשבון ההדגמה רואה עכשיו: ${list.length > 1 ? 'את שני הקורסים' : (list[0] === 'dapar' ? 'רק אימון דפ"ר' : 'רק קורס גמא')}`);
      setMyCourses(list); // the router moves on if this screen's course was taken away
      return { open: true };
    }
    if (args[0] !== 'seed') {
      log('info', 'demo seed: ממלא 6 שבועות של היסטוריה לדוגמה (דורס את ההתקדמות המקומית)');
      log('info', 'demo admin: פאנל ניהול לדוגמה עם משתמשים מומצאים (demo admin off מכבה)');
      log('info', 'demo courses gamma | dapar | both: אילו קורסים חשבון ההדגמה רואה');
      return { open: true };
    }
    const content = await loadAllChapters();
    const questionIds = [...content.values()].flatMap((c) => c.questions.map((q) => q.id));
    const done = ['net-01', 'net-02', 'asm-00', 'asm-01'];
    await store.backend.seedDemo(questionIds, done);
    await loadUserData();
    log('ok', `נוצרה היסטוריה לדוגמה (${questionIds.length} שאלות בקטלוג)`);
    return { open: true };
  },
};
HANDLERS.cls = () => 'clear';
HANDLERS.clear = () => 'clear';

/** Runs one command line. `ui` gives access to console-only actions (clear). */
export async function runCommand(raw, ui) {
  const [name, ...args] = raw.trim().split(/\s+/);
  const handler = HANDLERS[name.toLowerCase()];
  if (!handler) {
    log('err', `command not found: ${name} · הקלד help`);
    return { open: true };
  }
  const result = await handler(args);
  if (result === 'clear') {
    ui.clearLines();
    return undefined;
  }
  return result;
}
