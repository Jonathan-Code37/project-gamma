/**
 * One chapter: where it sits in the book, what it covers, its status, and its
 * questions (filterable) plus FAQ.
 */
import { h } from '../ui/dom.js';
import {
  panel, statusTag, chapterTag, emptyState, loadingState, errorState, progressBar,
} from '../ui/widgets.js';
import { XP_RULES } from '../data/xp.js';
import { rich } from '../ui/richtext.js';
import { questionCard } from '../ui/question.js';
import { log } from '../ui/bus.js';
import { store, subscribe, setChapterStatus } from '../state.js';
import { chapterStatus, questionStatus } from '../data/stats.js';
import { toUserMessage } from '../data/errors.js';
import {
  getChapter, getCourse, chapterLabel, pagesLabel, weeksLabel,
} from '../content/catalog-index.js';
import { loadChapter } from '../content/loader.js';
import { hidesCode, isCode, onPhoneChange, codeWaitingLine } from '../ui/phone.js';

const FILTERS = [
  ['all', 'הכל'],
  ['new', 'לא נפתרו'],
  ['mistake', 'טעויות'],
  ['flagged', 'מסומנות'],
  ['solved', 'נפתרו'],
];

function matches(filter, q) {
  const row = store.questions.get(q.id);
  const st = questionStatus(row);
  if (filter === 'all') return true;
  if (filter === 'flagged') return Boolean(row?.flagged);
  if (filter === 'new') return st !== 'solved';
  return st === filter;
}

export function renderChapter({ id }, query = {}) {
  const ch = getChapter(id);
  if (!ch) return null;
  const course = getCourse(ch.courseId);
  const el = h('div', { class: 'chapter', 'data-track': course.id });
  let parsed = null;
  let loadError = null;
  let filter = 'all';
  let cards = [];
  // A link straight to one question (?q=) shows it even if phone mode hides its type.
  const pinnedId = query.q || null; // full id, e.g. net-03.q08
  const onPhone = (q) => !(hidesCode() && isCode(q)) || q.id === pinnedId;

  const statusSlot = h('div', { class: 'ch-status' });
  const filterBar = h('div', { class: 'filters', role: 'group', 'aria-label': 'סינון שאלות' });
  const list = h('div', { class: 'q-list' });
  const phoneSlot = h('div', { class: 'phone-slot' });

  function drawStatus() {
    const st = chapterStatus(store.chapters, id);
    const busyWrap = async (next, okText) => {
      try {
        await setChapterStatus(id, next);
        log('save', `${id} · ${okText}`);
      } catch (e) {
        log('err', `${id} · ${toUserMessage(e)}`);
      }
    };
    const actions = [];
    if (st === 'not_started') {
      actions.push(h('button', { type: 'button', class: 'btn btn-sm', onClick: () => busyWrap('in_progress', 'הפרק התחיל') }, 'התחלתי את הפרק'));
    }
    if (st !== 'completed') {
      // LRI…PDI keeps "+50 XP" reading left to right inside the Hebrew label.
      const reward = ch.tag === 'reference' ? '' : ` · ⁦+${XP_RULES.chapter} XP⁩`;
      actions.push(h('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => busyWrap('completed', 'הפרק הושלם ✓') }, `סמן כהושלם ✓${reward}`));
    } else {
      actions.push(h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => busyWrap('in_progress', 'הפרק נפתח מחדש') }, 'פתח מחדש'));
    }
    if (st !== 'not_started') {
      actions.push(h('button', { type: 'button', class: 'link-btn', onClick: () => busyWrap('not_started', 'הסטטוס אופס') }, 'איפוס סטטוס'));
    }
    const text = { not_started: 'עוד לא התחלת', in_progress: 'בתהליך', completed: 'הושלם' }[st];
    let progress = null;
    if (parsed?.questions.length) {
      const solved = parsed.questions.filter((q) => questionStatus(store.questions.get(q.id)) === 'solved').length;
      progress = h('span', { class: 'ch-progress' },
        progressBar((100 * solved) / parsed.questions.length, { label: 'שאלות שנפתרו בפרק' }),
        h('span', { class: 'ch-progress-text' }, `${solved} מתוך ${parsed.questions.length} נפתרו`));
    }
    statusSlot.replaceChildren(statusTag(st), h('span', { class: 'ch-status-text' }, text), progress,
      h('span', { class: 'ch-status-actions' }, actions));
  }

  function drawFilters() {
    if (!parsed) return;
    filterBar.replaceChildren(...FILTERS.map(([key, label]) => {
      const count = parsed.questions.filter((q) => onPhone(q) && matches(key, q)).length;
      const btn = h('button', { type: 'button', class: 'filter', 'aria-pressed': String(filter === key) },
        label, h('span', { class: 'filter-count', dir: 'ltr' }, String(count)));
      btn.addEventListener('click', () => {
        filter = key;
        applyFilter();
        drawFilters();
      });
      return btn;
    }));
  }

  function applyFilter() {
    let visible = 0;
    cards.forEach(({ q, card }) => {
      const show = onPhone(q) && matches(filter, q);
      card.hidden = !show;
      if (show) visible += 1;
    });
    list.querySelector('.q-none')?.remove();
    if (!visible && cards.length) {
      const onlyCode = cards.some(({ q }) => matches(filter, q));
      list.append(h('p', { class: 'q-none' }, onlyCode
        ? 'בסינון הזה יש רק תרגילי קוד, והם מחכים במחשב.'
        : 'אין שאלות בסינון הזה.'));
    }
  }

  function drawPhoneLine() {
    const code = parsed ? parsed.questions.filter(isCode) : [];
    const open = code.filter((q) => questionStatus(store.questions.get(q.id)) !== 'solved').length;
    // codeWaitingLine is null off the phone; replaceChildren(null) would print the word "null"
    phoneSlot.replaceChildren((code.length
      && codeWaitingLine(open, { allSolvedText: 'כל תרגילי הקוד בפרק נפתרו ✓' })) || '');
  }

  function drawQuestions() {
    if (loadError) {
      list.replaceChildren(errorState(loadError, () => location.reload()));
      return;
    }
    if (!parsed) {
      list.replaceChildren(loadingState('טוען שאלות…'));
      return;
    }
    if (!parsed.questions.length) {
      list.replaceChildren(emptyState(`ls ${id}/questions`, 'עוד אין שאלות בפרק הזה. הן ייכתבו בשלב התוכן.'));
      return;
    }
    cards = parsed.questions.map((q) => ({ q, card: questionCard(q) }));
    list.replaceChildren(...cards.map((c) => c.card));
    applyFilter();
  }

  const sections = ch.sections?.length
    ? h('ul', { class: 'toc' }, ch.sections.map((sec) => h('li', sec)))
    : null;
  const nav = h('nav', { class: 'ch-nav', 'aria-label': 'פרקים סמוכים' },
    ch.prevId ? h('a', { class: 'btn btn-ghost btn-sm', href: `#/chapter/${ch.prevId}` }, `▸ ${chapterLabel(getChapter(ch.prevId))}`) : h('span'),
    h('a', { class: 'btn btn-ghost btn-sm', href: `#/course/${course.id}` }, `כל הפרקים של ${course.short}`),
    ch.nextId ? h('a', { class: 'btn btn-ghost btn-sm', href: `#/chapter/${ch.nextId}` }, `${chapterLabel(getChapter(ch.nextId))} ◂`) : h('span'));

  const introSlot = h('div');
  const faqSlot = h('div');
  const devSlot = h('div');

  el.append(
    h('nav', { class: 'crumbs', 'aria-label': 'מיקום' },
      h('a', { href: '#/courses' }, 'קורסים'), h('span', { 'aria-hidden': 'true' }, ' / '),
      h('a', { href: `#/course/${course.id}` }, course.short), h('span', { 'aria-hidden': 'true' }, ' / '),
      h('span', chapterLabel(ch))),
    h('header', { class: 'page-head' },
      h('div', null,
        h('p', { class: 'page-kicker pixel-kicker', dir: 'ltr' }, [ch.id.toUpperCase(), pagesLabel(ch) && `PP. ${ch.pages[0]}–${ch.pages[1]}`].filter(Boolean).join(' · ')),
        h('h1', { class: 'page-title' }, `${chapterLabel(ch)}: ${ch.title} `, chapterTag(ch)),
        h('p', { class: 'page-sub' },
          ch.source || (ch.pages ? `בספר: ${pagesLabel(ch)}` : course.source),
          ' · ', `בתוכנית: ${weeksLabel(ch.weeks)}`))),
    statusSlot,
    devSlot,
    sections ? panel({ title: 'מה בפרק', icon: '≡' }, sections) : null,
    introSlot,
    panel({ title: 'שאלות ותרגילים', icon: '?', actions: filterBar }, phoneSlot, list),
    faqSlot,
    nav);

  drawStatus();
  drawQuestions();

  loadChapter(id).then((p) => {
    parsed = p;
    if (p.intro) introSlot.replaceChildren(panel({ title: 'הקדמה', icon: 'i' }, rich(p.intro)));
    if (p.faq.length) {
      faqSlot.replaceChildren(panel({ title: 'שאלות נפוצות', icon: '?' },
        h('div', { class: 'faq' }, p.faq.map((f) => h('details', { class: 'faq-item' },
          h('summary', f.q), rich(f.a))))));
    }
    const errs = p.errors.filter((e) => e.level === 'error');
    if (errs.length && ['localhost', '127.0.0.1'].includes(location.hostname)) {
      devSlot.replaceChildren(h('div', { class: 'dev-warn', dir: 'ltr' },
        `[content] ${errs.length} errors in ${id}.md: run node tools/check.mjs`));
    }
  }).catch((e) => {
    loadError = toUserMessage(e);
  }).finally(() => {
    drawStatus();
    drawFilters();
    drawQuestions();
    drawPhoneLine();
    if (query.q) {
      const target = document.getElementById(`q-${query.q}`);
      if (target) {
        target.classList.add('is-target');
        requestAnimationFrame(() => target.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      }
    }
  });

  const unsubscribe = subscribe((type, detail) => {
    if ((type === 'progress' && (!detail.chapterId || detail.chapterId === id)) || type === 'data') {
      drawStatus();
      drawFilters();
      drawPhoneLine();
    }
  });
  const unPhone = onPhoneChange(() => {
    applyFilter();
    drawFilters();
    drawPhoneLine();
  });

  return {
    el,
    title: `${chapterLabel(ch)} · ${ch.title}`,
    path: `~/gamma/${course.id}/${ch.id}`,
    destroy() {
      unsubscribe();
      unPhone();
    },
  };
}
