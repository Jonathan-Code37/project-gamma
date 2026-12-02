/**
 * All courses (#/courses) and one course with its intro + chapter list (#/course/:id).
 */
import { h } from '../ui/dom.js';
import { panel, progressBar, statusTag, chapterTag, loadingState, errorState } from '../ui/widgets.js';
import { rich } from '../ui/richtext.js';
import { store, subscribe } from '../state.js';
import { courseProgress, chapterStatus, questionStatus } from '../data/stats.js';
import {
  COURSES, getCourse, chapterLabel, pagesLabel, weeksLabel, BOOK,
} from '../content/catalog-index.js';
import { loadAllChapters, loadCourseIntro } from '../content/loader.js';
import { toUserMessage } from '../data/errors.js';

export function renderCourses() {
  const el = h('div', { class: 'courses' });
  let content = null;

  function draw() {
    el.replaceChildren(
      h('header', { class: 'page-head' },
        h('div', null,
          h('h1', { class: 'page-title' }, h('span', { class: 'page-prompt', dir: 'ltr', 'aria-hidden': 'true' }, '>'), 'קורסים'),
          h('p', { class: 'page-sub' }, 'שלושה מסלולים, כ-7 חודשים: 4 שעות בשבוע רשתות ושעה בשבוע אסמבלי.'))),
      h('div', { class: 'course-grid' }, COURSES.map((course) => {
        const cp = courseProgress(course, store.chapters, store.questions, content);
        const weeks = course.chapters.reduce((n, c) => n + (c.weeks || 0), 0);
        return h('a', { class: 'course-card', href: `#/course/${course.id}`, 'data-track': course.id },
          h('div', { class: 'course-card-top', dir: 'ltr' },
            h('span', { class: 'course-code' }, course.code),
            h('span', { class: 'course-id' }, `cd ${course.id}`)),
          h('h2', { class: 'course-title' }, course.title),
          h('p', { class: 'course-sub' }, course.subtitle),
          h('dl', { class: 'course-facts' },
            h('div', h('dt', 'פרקים'), h('dd', String(course.chapters.length))),
            h('div', h('dt', 'שבועות'), h('dd', String(weeks))),
            h('div', h('dt', 'שאלות'), h('dd', cp.totalQuestions == null ? '…' : String(cp.totalQuestions)))),
          progressBar(cp.pct, { label: `התקדמות ב${course.short}` }),
          h('div', { class: 'course-foot' },
            h('span', `${cp.done}/${cp.total} פרקים הושלמו`),
            h('span', { class: 'course-open' }, 'פתח ◂')));
      })),
      h('p', { class: 'fineprint' }, `מקור הרשתות: "${BOOK.title}", ${BOOK.edition}, ${BOOK.publisher}. האתר מכיל רק שאלות תרגול מקוריות; את החומר עצמו קוראים בספר.`));
  }

  draw();
  loadAllChapters().then((m) => {
    content = m;
    if (el.isConnected) draw();
  }).catch(() => {});
  const unsubscribe = subscribe((t) => {
    if (t === 'progress' || t === 'data') draw();
  });
  return { el, title: 'קורסים', path: '~/gamma/courses', destroy: unsubscribe };
}

function chapterRow(ch, content) {
  const st = chapterStatus(store.chapters, ch.id);
  const parsed = content?.get(ch.id);
  const total = parsed ? parsed.questions.length : null;
  let solved = 0;
  if (parsed) for (const q of parsed.questions) if (questionStatus(store.questions.get(q.id)) === 'solved') solved += 1;
  return h('li', null,
    h('a', { class: `ch-row ch-${st}`, href: `#/chapter/${ch.id}` },
      statusTag(st),
      h('span', { class: 'ch-num', dir: 'ltr' }, String(ch.num).padStart(2, '0')),
      h('span', { class: 'ch-title' }, ch.title, chapterTag(ch)),
      h('span', { class: 'ch-meta' },
        ch.pages ? h('span', pagesLabel(ch)) : null,
        h('span', weeksLabel(ch.weeks))),
      h('span', { class: 'ch-q', dir: 'ltr' }, total == null ? '' : `${solved}/${total}`)));
}

export function renderCourse({ id }) {
  const course = getCourse(id);
  if (!course) return null;
  const el = h('div', { class: 'course', 'data-track': id });
  let content = null;
  let introText = null;
  let introError = null;
  const hasProgress = course.chapters.some((c) => store.chapters.has(c.id));
  let introOpen = !hasProgress;

  function draw() {
    const cp = courseProgress(course, store.chapters, store.questions, content);
    const introToggle = h('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'aria-expanded': String(introOpen) }, introOpen ? '▾ הסתר' : '◂ הצג');
    introToggle.addEventListener('click', () => {
      introOpen = !introOpen;
      draw();
    });
    let introBody;
    if (introError) introBody = errorState(introError);
    else if (introText == null) introBody = loadingState('טוען את ההקדמה…');
    else introBody = rich(introText, 'rt course-intro');

    el.replaceChildren(
      h('nav', { class: 'crumbs', 'aria-label': 'מיקום' }, h('a', { href: '#/courses' }, 'קורסים'), h('span', { 'aria-hidden': 'true' }, ' / '), h('span', course.short)),
      h('header', { class: 'page-head' },
        h('div', null,
          h('p', { class: 'page-kicker', dir: 'ltr' }, `${course.code} · cd ${course.id}`),
          h('h1', { class: 'page-title' }, course.title),
          h('p', { class: 'page-sub' }, course.subtitle)),
        h('div', { class: 'page-head-stats' },
          h('strong', { dir: 'ltr' }, `${cp.pct}%`),
          h('span', `${cp.done}/${cp.total} פרקים · ${cp.solved} שאלות נפתרו`))),
      progressBar(cp.pct, { label: `התקדמות ב${course.short}` }),
      panel({ title: 'הקדמה לקורס', icon: 'i', actions: introToggle, className: 'panel-intro' }, introOpen ? introBody : null),
      panel({ title: 'פרקים', icon: '≡' },
        h('ol', { class: 'ch-list' }, course.chapters.map((ch) => chapterRow({ ...ch, courseId: course.id, track: course.track }, content)))));
  }

  draw();
  loadCourseIntro(id).then((t) => {
    introText = t || 'אין עדיין הקדמה לקורס הזה.';
  }).catch((e) => {
    introError = toUserMessage(e);
  }).finally(() => {
    if (el.isConnected) draw();
  });
  loadAllChapters().then((m) => {
    content = m;
    if (el.isConnected) draw();
  }).catch(() => {});

  const unsubscribe = subscribe((t) => {
    if (t === 'progress' || t === 'data') draw();
  });
  return { el, title: course.short, path: `~/gamma/${course.id}`, destroy: unsubscribe };
}
