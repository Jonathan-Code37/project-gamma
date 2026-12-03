/**
 * Review (#/review/flagged, #/review/mistakes): the questions you marked and
 * the ones whose last answer was wrong, grouped by chapter in course order.
 */
import { h } from '../ui/dom.js';
import { emptyState, loadingState, errorState } from '../ui/widgets.js';
import { questionCard } from '../ui/question.js';
import { store, subscribe } from '../state.js';
import { questionTotals } from '../data/stats.js';
import { allChapters, chapterLabel, getCourse } from '../content/catalog-index.js';
import { loadChapter } from '../content/loader.js';
import { toUserMessage } from '../data/errors.js';
import { hidesCode, isCode, onPhoneChange, codeWaitingLine } from '../ui/phone.js';

const TABS = {
  flagged: { label: 'מסומנות לחזרה', test: (r) => r.flagged, empty: ['ls review/flagged', 'אין שאלות מסומנות. סמן שאלה עם ⚐ כדי לחזור אליה כאן.'] },
  mistakes: { label: 'טעויות פתוחות', test: (r) => r.last_result === 'wrong', empty: ['ls review/mistakes', 'אין טעויות פתוחות. כל שאלה שתטעה בה תחכה כאן עד שתפתור אותה נכון.'] },
};

export function renderReview({ tab }) {
  const active = TABS[tab] ? tab : 'flagged';
  const el = h('div', { class: 'review' });
  const tabsEl = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'סוג חזרה' });
  const body = h('div', { class: 'review-body' });

  function drawTabs() {
    const t = questionTotals(store.questions);
    const counts = { flagged: t.flagged, mistakes: t.mistakes };
    tabsEl.replaceChildren(...Object.entries(TABS).map(([key, def]) => h('a', {
      class: 'tab', role: 'tab', href: `#/review/${key}`, 'aria-selected': String(key === active),
    }, def.label, h('span', { class: 'filter-count', dir: 'ltr' }, String(counts[key])))));
  }

  async function drawBody() {
    const def = TABS[active];
    const rows = [...store.questions.values()].filter(def.test);
    if (!rows.length) {
      body.replaceChildren(emptyState(...def.empty));
      return;
    }
    body.replaceChildren(loadingState('אוסף שאלות…'));
    const order = allChapters();
    const byChapter = new Map();
    for (const r of rows) {
      if (!byChapter.has(r.chapter_id)) byChapter.set(r.chapter_id, []);
      byChapter.get(r.chapter_id).push(r.question_id);
    }
    try {
      const groups = [];
      let hiddenCode = 0;
      for (const ch of order) {
        const ids = byChapter.get(ch.id);
        if (!ids) continue;
        const parsed = await loadChapter(ch.id);
        const all = parsed.questions.filter((q) => ids.includes(q.id));
        const orphans = ids.filter((qid) => !all.some((q) => q.id === qid));
        const qs = hidesCode() ? all.filter((q) => !isCode(q)) : all;
        hiddenCode += all.length - qs.length;
        if (!qs.length && !orphans.length) continue; // only code here: it waits for the computer
        groups.push(h('section', { class: 'review-group' },
          h('h2', { class: 'review-group-title' },
            h('a', { href: `#/chapter/${ch.id}` }, `${getCourse(ch.courseId).short} · ${chapterLabel(ch)}: ${ch.title}`),
            h('span', { class: 'filter-count', dir: 'ltr' }, String(qs.length))),
          qs.map((q) => questionCard(q)),
          orphans.length ? h('p', { class: 'fineprint', dir: 'ltr' }, `(${orphans.join(', ')}: removed from content)`) : null));
      }
      const line = codeWaitingLine(hiddenCode);
      if (!groups.length && line) {
        body.replaceChildren(line, h('p', { class: 'q-none' }, 'כל מה שיש כאן הוא תרגילי קוד, והם מחכים במחשב.'));
      } else {
        body.replaceChildren(line || '', ...groups);
      }
    } catch (e) {
      body.replaceChildren(errorState(toUserMessage(e), drawBody));
    }
  }

  el.append(
    h('header', { class: 'page-head' },
      h('div', null,
        h('h1', { class: 'page-title' }, h('span', { class: 'page-prompt', dir: 'ltr', 'aria-hidden': 'true' }, '>'), 'חזרה'),
        h('p', { class: 'page-sub' }, 'שאלה יוצאת מ"טעויות" ברגע שעונים עליה נכון. סימון לחזרה מסירים ידנית.'))),
    tabsEl,
    body);

  drawTabs();
  drawBody();
  const unsubscribe = subscribe((type) => {
    if (type === 'progress' || type === 'data') drawTabs();
  });
  const unPhone = onPhoneChange(drawBody);
  return {
    el,
    title: 'חזרה',
    path: `~/gamma/review/${active}`,
    destroy() {
      unsubscribe();
      unPhone();
    },
  };
}
