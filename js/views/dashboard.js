/**
 * Dashboard. Same information order as Optimio's (greeting + main action,
 * a row of stat cards, a wide main column and a side column), redesigned as
 * terminal panels for Project Gamma.
 */
import { h, mount } from '../ui/dom.js';
import { panel, progressBar, heatmap, asciiBar } from '../ui/widgets.js';
import { store, subscribe } from '../state.js';
import {
  computeStreak, computeWeek, questionTotals, overallProgress, courseProgress, computePace, continueTarget,
} from '../data/stats.js';
import { COURSES, getChapter, chapterLabel } from '../content/catalog-index.js';
import { loadAllChapters } from '../content/loader.js';
import { formatLongDate, formatStamp, todayKey } from '../util/dates.js';
import { computeXp, weeklyQuests } from '../data/xp.js';
import { levelSummary, xpBreakdown, questList } from '../ui/xp-widgets.js';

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

function statCard({ label, icon, value, sub, tone = '' }) {
  return h('div', { class: `stat ${tone}`.trim() },
    h('div', { class: 'stat-head' },
      h('span', { class: 'stat-label' }, label),
      h('span', { class: 'stat-icon', 'aria-hidden': 'true', dir: 'ltr' }, icon)),
    h('div', { class: 'stat-value' }, value),
    sub ? h('div', { class: 'stat-sub' }, sub) : null);
}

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
  const pct = p.totalWeeks ? Math.min(100, (p.actual / p.totalWeeks) * 100) : 0;
  return h('div', { class: 'pace' },
    h('div', { class: 'pace-row' },
      h('strong', p.track.title),
      h('span', { class: 'pace-week', dir: 'ltr' }, `week ${p.week}/${p.totalWeeks}`),
      h('span', { class: `pace-verdict tone-${tone}` }, verdict)),
    progressBar(pct, { size: 'sm', label: `התקדמות בתוכנית ${p.track.title}` }),
    p.expected
      ? h('p', { class: 'pace-note' }, 'לפי התוכנית: ', h('a', { href: `#/chapter/${p.expected.id}` }, `${chapterLabel(p.expected)} · ${p.expected.title}`))
      : null);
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
    return h('a', { class: 'track', href: `#/course/${course.id}` },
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
    const target = continueTarget(store.chapters, store.questions);
    const totalQuestions = content ? [...content.values()].reduce((n, c) => n + c.questions.length, 0) : null;
    const xp = store.content ? computeXp(store) : null;

    mount(el,
      h('header', { class: 'page-head' },
        h('div', null,
          h('h1', { class: 'page-title' }, h('span', { class: 'page-prompt', dir: 'ltr', 'aria-hidden': 'true' }, '>'), `שלום, ${p?.display_name || p?.username || ''}`),
          h('p', { class: 'page-sub' }, formatLongDate(), ' · ',
            streak.activeToday ? 'כבר תרגלת היום ✓' : (streak.current ? 'תרגל היום כדי לשמור על הרצף' : 'יום טוב להתחיל רצף'))),
        target ? h('a', { class: 'btn btn-primary', href: `#/chapter/${target.id}` }, `המשך: ${chapterLabel(target)} ◂`) : null),

      h('div', { class: 'stats' },
        statCard({
          label: 'התקדמות כוללת', icon: '[%]', value: `${overall.pct}%`,
          sub: h('span', { dir: 'ltr', class: 'mono' }, `${asciiBar(overall.pct, 14)} ${overall.done}/${overall.total}`),
        }),
        statCard({
          label: 'שאלות שנפתרו', icon: '[✓]', value: totalQuestions == null ? String(totals.solved) : `${totals.solved}/${totalQuestions}`,
          sub: `${totals.attempted} שאלות נוסו`,
        }),
        statCard({
          label: 'רצף ימים', icon: '[▲]', value: String(streak.current),
          sub: `שיא: ${streak.best} ימים`, tone: streak.current ? 'stat-hot' : '',
        }),
        statCard({
          label: 'לחזרה', icon: '[⚑]', value: String(totals.review),
          sub: h('a', { href: '#/review' }, `${totals.flagged} מסומנות · ${totals.mistakes} טעויות`),
        })),

      h('div', { class: 'dash-cols' },
        h('div', { class: 'dash-main' },
          panel({ title: 'מסלולים', icon: '>_' }, h('div', { class: 'tracks' }, coursesPanel(content))),
          panel({ title: 'פעילות ב-30 השבועות האחרונים', icon: '▦' }, heatmap(store.days, { weeks: 30 }))),
        h('aside', { class: 'dash-side' },
          xp ? panel({ title: 'דרגה ו-XP', icon: '★', className: 'panel-xp' }, levelSummary(xp), xpBreakdown(xp)) : null,
          panel({ title: 'משימות השבוע', icon: '!', actions: h('span', { class: 'panel-note' }, 'מתאפס ביום ראשון') },
            questList(weeklyQuests(store.days))),
          panel({ title: 'השבוע במספרים', icon: '#' },
            h('div', { class: 'minis' },
              h('div', { class: 'mini' }, h('span', { class: 'mini-value' }, String(week.answers)), h('span', { class: 'mini-label' }, 'תשובות')),
              h('div', { class: 'mini' }, h('span', { class: 'mini-value' }, week.accuracy == null ? '–' : `${week.accuracy}%`), h('span', { class: 'mini-label' }, 'דיוק')),
              h('div', { class: 'mini' }, h('span', { class: 'mini-value' }, `${week.activeDays}/7`), h('span', { class: 'mini-label' }, 'ימים פעילים')),
              h('div', { class: 'mini' }, h('span', { class: 'mini-value' }, String(week.chaptersCompleted)), h('span', { class: 'mini-label' }, 'פרקים הושלמו')))),
          panel({ title: 'קצב התוכנית', icon: '⏱' }, paceLine('net'), paceLine('asm')),
          panel({ title: 'יומן', icon: '$', className: 'panel-log' }, logPanel()))));
  }

  draw();
  loadAllChapters().then((map) => {
    content = map;
    if (el.isConnected) draw();
  }).catch((e) => console.warn('[dashboard] content', e));

  const unsubscribe = subscribe((type) => {
    if (['activity', 'progress', 'profile', 'data'].includes(type)) draw();
  });

  return { el, title: 'דאשבורד', path: '~/gamma/dashboard', destroy: unsubscribe };
}
