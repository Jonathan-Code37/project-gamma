/**
 * #/dapar/dapar-01: one section of the test. The numbers so far, then the three
 * ways in: the explanation from zero, learn mode (no clock), and the simulation
 * (30 seconds a question), and the past simulations.
 */
import { h, mount } from '../ui/dom.js';
import { store, subscribe } from '../state.js';
import { formatStamp } from '../util/dates.js';
import { sectionInfo, loadSection } from './content.js';
import { sectionStats, seconds, percent } from './stats.js';
import { crumbs, pageHead, loadingSheet, errorSheet, saveNotice } from './parts.js';

function stat(label, value, hint) {
  return h('div', { class: 'dp-stat' },
    h('dt', { class: 'dp-stat-k' }, label),
    h('dd', { class: 'dp-stat-v' }, value),
    hint ? h('dd', { class: 'dp-stat-hint' }, hint) : null);
}

function way(num, href, title, text) {
  return h('li', { class: 'dp-section' },
    h('a', { class: 'dp-section-link', href },
      h('span', { class: 'dp-num', 'aria-hidden': 'true' }, String(num)),
      h('span', { class: 'dp-section-text' },
        h('span', { class: 'dp-section-title' }, title),
        h('span', { class: 'dp-section-blurb' }, text))));
}

function pastSets(sets) {
  if (!sets.length) return h('p', { class: 'dp-note' }, 'עוד לא עשית סימולציה בחלק הזה.');
  return h('table', { class: 'dp-table' },
    h('thead', h('tr', h('th', { scope: 'col' }, 'מתי'), h('th', { scope: 'col' }, 'ציון'),
      h('th', { scope: 'col' }, 'זמן ממוצע'), h('th', { scope: 'col' }, 'נגמר הזמן'))),
    h('tbody', sets.slice(0, 10).map((s) => h('tr',
      h('td', h('span', { dir: 'ltr' }, formatStamp(s.at))),
      h('td', s.total < 15 ? `${s.right}/${s.total} (לא הושלמה)` : `${s.right}/${s.total}`),
      h('td', seconds(s.avgMs)),
      h('td', String(s.timeouts))))));
}

export function renderDaparSection(id) {
  const info = sectionInfo(id);
  if (!info) return null;
  const el = h('div', { class: 'dp-page dp-section-page' });
  let content = null;
  let alive = true;

  function draw() {
    const st = sectionStats(content.questions, store.dapar.answers);
    const n = content.questions.length;
    const secs = content.section.simSeconds || 30;
    mount(el,
      crumbs(['#/dapar', 'כל החלקים'], [null, info.title]),
      pageHead(`חלק ${info.num}`, info.title, info.blurb),
      saveNotice(store.dapar),
      h('dl', { class: 'dp-stats' },
        stat('נפתרו', `${st.solved.size}/${n}`),
        stat('דיוק בניסיון ראשון', st.accuracy == null ? '—' : percent(st.accuracy),
          st.firstTry.total ? `מתוך ${st.firstTry.total} ניסיונות ראשונים` : 'עוד אין תשובות'),
        stat('זמן ממוצע בסימולציה', st.simAvgMs == null ? '—' : seconds(st.simAvgMs),
          st.simAvgMs == null ? 'עוד אין סימולציה' : `מתוך ${secs} שניות לשאלה`)),
      h('ol', { class: 'dp-sections dp-ways', 'aria-label': 'איך מתרגלים' },
        way(1, `#/dapar/${id}/lesson`, 'הסבר מאפס', 'מה זו אנלוגיה, השיטה שעובדת, סוגי הקשרים והמלכודות. בערך 5 דקות קריאה.'),
        way(2, `#/dapar/${id}/learn`, 'לימוד', `${n} שאלות מהקל לקשה, בלי שעון. על טעות מופיע רק "לא נכון", ואחרי תשובה נכונה מופיע ההסבר.`),
        way(3, `#/dapar/${id}/sim`, 'סימולציה', `${n} שאלות בסדר אקראי, ${secs} שניות לכל שאלה, בלי לחזור אחורה. בסוף: ציון, זמנים ופתרונות.`)),
      h('section', { class: 'dp-sheet', 'aria-label': 'סימולציות קודמות' },
        h('h2', { class: 'dp-h2' }, 'סימולציות קודמות'),
        pastSets(st.sets)));
  }

  function load() {
    mount(el, crumbs(['#/dapar', 'כל החלקים'], [null, info.title]), loadingSheet());
    loadSection(id).then((c) => {
      content = c;
      if (alive) draw();
    }).catch((e) => {
      console.error('[dapar] section', e);
      if (alive) mount(el, errorSheet(e, load));
    });
  }

  const off = subscribe((type) => {
    if (alive && content && ['dapar', 'data'].includes(type)) draw();
  });
  load();
  return {
    el,
    title: info.title,
    destroy() {
      alive = false;
      off();
    },
  };
}
