/**
 * Dashboard (design E: A's layout in B's arcade materials). Greeting + four
 * pixel numbers, the big "continue" card, XP + weekly quests, tracks + this
 * week, the 30-week heatmap and the server log.
 */
import { h, mount } from '../ui/dom.js';
import { panel, progressBar, heatmap } from '../ui/widgets.js';
import { store, subscribe } from '../state.js';
import {
  computeStreak, computeWeek, questionTotals, overallProgress, courseProgress, computePace, continueTarget,
  questionStatus,
} from '../data/stats.js';
import { COURSES, getChapter, getCourse, chapterLabel } from '../content/catalog-index.js';
import { loadAllChapters } from '../content/loader.js';
import {
  formatLongDate, formatStamp, todayKey, startOfWeek, addDays,
} from '../util/dates.js';
import { computeXp, weeklyQuests, XP_RULES } from '../data/xp.js';
import { levelSummary, xpBreakdown, questList } from '../ui/xp-widgets.js';
import {
  hidesCode, isCode, phoneTarget, onPhoneChange, codeCountText,
} from '../ui/phone.js';

const EVENT_TEXT = {
  answer_correct: ['ok', 'OK', 'תשובה נכונה'],
  answer_wrong: ['err', 'ERR', 'טעות, נשמרה לחזרה'],
  flag: ['warn', 'FLAG', 'סומנה לחזרה'],
  unflag: ['info', 'FLAG', 'הוסרה מהחזרה'],
  chapter_start: ['info', 'INIT', 'פרק התחיל'],
  chapter_complete: ['save', 'DONE', 'פרק הושלם'],
  chapter_reopen: ['info', 'WIP', 'פרק נפתח מחדש'],
  chapter_reset: ['info', 'RST', 'פרק אופס'],
};

/** One line per track: "רשתות · week 4/30 · מאחר ב-0.5 שב׳" + what the plan expects now. */
function paceLine(trackId) {
  const p = computePace(trackId, store.chapters, store.profile?.plan_start || todayKey());
  let verdict;
  let tone;
  if (Math.abs(p.delta) < 0.5) {
    verdict = 'בקצב';
    tone = 'ok';
  } else if (p.delta > 0) {
    verdict = `מקדים ב-${p.delta.toFixed(1)} שב׳`;
    tone = 'ok';
  } else {
    verdict = `מאחר ב-${Math.abs(p.delta).toFixed(1)} שב׳`;
    tone = 'warn';
  }
  return h('div', { class: 'pace' },
    h('div', { class: 'pace-row' },
      h('strong', p.track.title),
      h('span', { class: 'pace-week', dir: 'ltr' }, `week ${p.week}/${p.totalWeeks}`),
      h('span', { class: `pace-verdict tone-${tone}` }, verdict)),
    p.expected
      ? h('p', { class: 'pace-note' }, 'לפי התוכנית: ', h('a', { href: `#/chapter/${p.expected.id}` }, `${chapterLabel(p.expected)} · ${p.expected.title}`))
      : null);
}

const WEEKDAYS = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];

/** Sunday..Saturday squares for the current week, brighter = more answers. */
function weekStrip() {
  const today = todayKey();
  const start = startOfWeek(today);
  const byDay = new Map(store.days.map((d) => [d.day, d]));
  return h('div', { class: 'week-strip' }, WEEKDAYS.map((label, i) => {
    const key = addDays(start, i);
    const d = byDay.get(key);
    const n = d ? d.correct + d.wrong : 0;
    let lvl = 0;
    if (n > 0) lvl = n >= 12 ? 4 : n >= 7 ? 3 : n >= 3 ? 2 : 1;
    const cls = ['week-day', `hm-l${lvl}`, key === today ? 'is-today' : '', key > today ? 'is-future' : ''].filter(Boolean).join(' ');
    return h('div', { class: 'week-col' },
      h('span', { class: cls, title: `${label} · ${n} תשובות` }),
      h('span', { class: 'week-label' }, label));
  }));
}

/** The big "continue" card: where you are, how far in, how much XP is left there. */
function continueCard(target) {
  if (!target) return null;
  const parsed = store.content?.get(target.id);
  const all = parsed?.questions || [];
  // Phone mode: count what the phone can do; the code left waits for the computer.
  const questions = hidesCode() ? all.filter((q) => !isCode(q)) : all;
  const codeLeft = hidesCode()
    ? all.filter((q) => isCode(q) && questionStatus(store.questions.get(q.id)) !== 'solved').length
    : 0;
  let solved = 0;
  let xpLeft = 0;
  for (const q of all) {
    const row = store.questions.get(q.id);
    if (questions.includes(q) && questionStatus(row) === 'solved') solved += 1;
    if (!row?.first_solved_at) xpLeft += XP_RULES.question[q.type] ?? XP_RULES.questionFallback;
  }
  if (target.tag !== 'reference' && store.chapters.get(target.id)?.status !== 'completed') xpLeft += XP_RULES.chapter;
  const course = getCourse(target.courseId);
  const pct = questions.length ? (100 * solved) / questions.length : 0;
  return h('section', { class: 'dash-continue', 'data-track': target.courseId, 'aria-label': 'המשך מאיפה שעצרת' },
    h('div', { class: 'dash-continue-body' },
      h('p', { class: 'pixel-kicker', dir: 'ltr' },
        [course?.code, target.id.toUpperCase(), target.pages && `PP. ${target.pages[0]}–${target.pages[1]}`].filter(Boolean).join(' · ')),
      h('h2', { class: 'dash-continue-title' }, `${chapterLabel(target)}: ${target.title}`),
      h('div', { class: 'dash-continue-progress' },
        progressBar(pct, { label: `שאלות שנפתרו ב${chapterLabel(target)}` }),
        h('span', questions.length
          ? `${solved} מתוך ${questions.length} שאלות${hidesCode() ? ' לטלפון' : ''} · עוד ${xpLeft} XP בפרק`
          : 'עוד אין שאלות בפרק הזה',
        codeLeft ? h('span', { class: 'dash-continue-pc' }, ` · 💻 ${codeCountText(codeLeft)} במחשב`) : null))),
    h('a', { class: 'btn btn-primary btn-lg', href: `#/chapter/${target.id}` }, 'המשך לתרגל ◂'));
}

function numberStat(value, label, tone = '') {
  return h('div', { class: `stat ${tone}`.trim() },
    h('span', { class: 'stat-value', dir: 'ltr' }, value),
    h('span', { class: 'stat-label' }, label));
}

function logPanel() {
  const items = store.events.slice(0, 12);
  if (!items.length) {
    return h('p', { class: 'log-empty', dir: 'ltr' }, '$ tail gamma.log  →  (ריק: עוד אין פעילות)');
  }
  return h('ol', { class: 'log', dir: 'ltr' }, items.map((e) => {
    const [lvl, code, text] = EVENT_TEXT[e.kind] || ['info', 'INFO', e.kind];
    const isQuestion = e.ref.includes('.');
    const chId = isQuestion ? e.ref.split('.')[0] : e.ref;
    const ch = getChapter(chId);
    const href = ch ? `#/chapter/${ch.id}${isQuestion ? `?q=${e.ref}` : ''}` : null;
    return h('li', { class: 'log-line' },
      h('time', { class: 'log-time' }, formatStamp(e.at)),
      h('span', { class: `log-lvl lvl-${lvl}` }, code.padEnd(4, ' ')),
      href ? h('a', { class: 'log-ref', href }, e.ref) : h('span', { class: 'log-ref' }, e.ref),
      h('span', { class: 'log-msg', dir: 'rtl' }, text));
  }));
}

function coursesPanel(content) {
  return COURSES.map((course) => {
    const cp = courseProgress(course, store.chapters, store.questions, content);
    return h('a', { class: 'track', href: `#/course/${course.id}`, 'data-track': course.id },
      h('div', { class: 'track-top' },
        h('span', { class: 'track-code', dir: 'ltr' }, course.code),
        h('strong', { class: 'track-title' }, course.title),
        h('span', { class: 'track-pct', dir: 'ltr' }, `${cp.pct}%`)),
      progressBar(cp.pct, { label: `התקדמות ב${course.short}` }),
      h('div', { class: 'track-meta' },
        h('span', `${cp.done}/${cp.total} פרקים`),
        h('span', cp.totalQuestions == null ? `${cp.solved} שאלות נפתרו` : `${cp.solved}/${cp.totalQuestions} שאלות`),
        cp.next ? h('span', { class: 'track-next' }, `הבא: ${chapterLabel(cp.next)}`) : h('span', { class: 'tone-ok' }, 'הושלם ✓')));
  });
}

export function render() {
  const el = h('div', { class: 'dash' });
  let content = null; // Map of parsed chapters, filled in the background

  function draw() {
    const p = store.profile;
    const streak = computeStreak(store.days);
    const week = computeWeek(store.days);
    const totals = questionTotals(store.questions);
    const overall = overallProgress(store.chapters);
    const target = phoneTarget(continueTarget(store.chapters, store.questions));
    const totalQuestions = content ? [...content.values()].reduce((n, c) => n + c.questions.length, 0) : null;
    const xp = store.content ? computeXp(store) : null;

    mount(el,
      h('header', { class: 'dash-head' },
        h('div', { class: 'dash-hello' },
          h('h1', { class: 'page-title' }, `שלום, ${p?.display_name || p?.username || ''}`),
          h('p', { class: 'page-sub' }, formatLongDate(), ' · ',
            streak.activeToday
              ? h('span', { class: 'tone-ok' }, '✓ כבר תרגלת היום')
              : (streak.current ? 'תרגל היום כדי לשמור על הרצף' : 'יום טוב להתחיל רצף'))),
        h('div', { class: 'stats' },
          numberStat(String(streak.current).padStart(2, '0'), `ימי רצף · שיא ${streak.best}`, streak.current ? 'stat-hot' : ''),
          numberStat(totalQuestions == null ? String(totals.solved) : `${totals.solved}/${totalQuestions}`, 'שאלות נפתרו'),
          numberStat(String(totals.review), 'לחזרה', totals.review ? 'stat-warn' : ''),
          numberStat(`${overall.pct}%`, `התקדמות · ${overall.done}/${overall.total} פרקים`, 'stat-accent'))),

      continueCard(target),

      h('div', { class: 'dash-grid' },
        xp ? panel({ title: 'דרגה ו-XP', icon: 'LV', className: 'panel-xp' }, levelSummary(xp), xpBreakdown(xp)) : null,
        panel({ title: 'משימות השבוע', icon: '!', className: 'panel-quests', actions: h('span', { class: 'panel-note' }, 'מתאפס ביום ראשון') },
          questList(weeklyQuests(store.days))),
        panel({ title: 'מסלולים', icon: '>_' }, h('div', { class: 'tracks' }, coursesPanel(content))),
        panel({ title: 'השבוע', icon: '#' },
          weekStrip(),
          h('p', { class: 'week-sum' },
            `${week.answers} תשובות`,
            week.accuracy == null ? '' : ` · ${week.accuracy}% דיוק`,
            ` · ${week.activeDays}/7 ימים פעילים`,
            week.chaptersCompleted ? ` · ${week.chaptersCompleted} פרקים הושלמו` : ''),
          paceLine('net'), paceLine('asm'))),

      panel({ title: 'פעילות ב-30 השבועות האחרונים', icon: '▦' }, heatmap(store.days, { weeks: 30 })),
      panel({ title: 'יומן', icon: '$', className: 'panel-log' }, logPanel()));
  }

  draw();
  loadAllChapters().then((map) => {
    content = map;
    if (el.isConnected) draw();
  }).catch((e) => console.warn('[dashboard] content', e));

  const unsubscribe = subscribe((type) => {
    if (['activity', 'progress', 'profile', 'data'].includes(type)) draw();
  });
  const unPhone = onPhoneChange(draw);

  return {
    el,
    title: 'דאשבורד',
    path: '~/gamma/dashboard',
    destroy() {
      unsubscribe();
      unPhone();
    },
  };
}
