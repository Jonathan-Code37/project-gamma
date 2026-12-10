/**
 * #/dapar/dapar-01/learn?q=dapar-01.q03: learn mode. One question at a time,
 * easy to hard, no clock. A wrong pick says only "לא נכון" and that option is
 * out; the right pick (or "הצג פתרון") opens the connecting sentence and why
 * each option is right or wrong. Every pick is saved: attempt 1 = the first try,
 * which is what the accuracy counts. "הצג פתרון" is not saved.
 * Keys: 1-5 pick an option, ← next, → previous (the page is RTL).
 */
import { h, mount } from '../ui/dom.js';
import { store, subscribe, recordDaparAnswer } from '../state.js';
import { toUserMessage } from '../data/errors.js';
import { sectionInfo, loadSection } from './content.js';
import {
  LEVEL_TEXT, stemEl, optionButton, solutionEl, crumbs, loadingSheet, errorSheet, saveNotice, progressStrip, unclearButton,
} from './parts.js';

export function renderDaparLearn(id, query = {}) {
  const info = sectionInfo(id);
  if (!info) return null;
  const el = h('div', { class: 'dp-page dp-learn' });
  let content = null;
  let alive = true;
  let index = 0;
  let shownAt = 0;
  let ui = null; // the current question's elements
  // This visit only: what happened to each question since the page opened.
  const visit = new Map();

  const solvedIds = () => new Set(store.dapar.answers.filter((a) => a.correct).map((a) => a.question_id));

  function stateOf(q) {
    if (!visit.has(q.id)) {
      visit.set(q.id, { wrong: new Set(), done: false, revealed: false, attempts: 0, solvedBefore: solvedIds().has(q.id) });
    }
    return visit.get(q.id);
  }

  async function save(answer, feedback) {
    if (!store.dapar.ready) return; // the notice at the top already says answers aren't kept
    try {
      await recordDaparAnswer(answer);
    } catch (e) {
      console.warn('[dapar] save', e);
      if (feedback.isConnected) feedback.append(h('span', { class: 'dp-warn' }, ` (לא נשמר: ${toUserMessage(e)})`));
    }
  }

  function openSolution(q, st) {
    ui.opts.forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add(st.done ? 'is-right' : 'is-answer');
    });
    ui.solution.replaceChildren(solutionEl(q));
    ui.solution.hidden = false;
    ui.reveal.hidden = true;
    ui.end.hidden = index !== content.questions.length - 1;
  }

  function pick(i) {
    const q = content.questions[index];
    const st = stateOf(q);
    if (st.done || st.revealed || st.wrong.has(i)) return;
    st.attempts += 1;
    const correct = i === q.answer;
    const ms = Math.min(600000, Math.max(0, Math.round(performance.now() - shownAt)));
    ui.feedback.replaceChildren();
    if (correct) {
      st.done = true;
      ui.feedback.dataset.result = 'ok';
      ui.feedback.append('נכון!');
      openSolution(q, st);
      ui.next.focus({ preventScroll: true });
    } else {
      st.wrong.add(i);
      ui.opts[i].classList.add('is-wrong');
      ui.opts[i].disabled = true;
      ui.feedback.dataset.result = 'err';
      ui.feedback.append('לא נכון');
    }
    save({ questionId: q.id, mode: 'learn', choice: i, correct, ms, attempt: Math.min(10, st.attempts) }, ui.feedback);
  }

  function reveal() {
    const q = content.questions[index];
    const st = stateOf(q);
    if (st.done || st.revealed) return;
    st.revealed = true;
    openSolution(q, st);
  }

  function drawProgress() {
    if (!ui) return;
    const solved = solvedIds();
    const strip = progressStrip(content.questions.length, {
      current: index,
      isDone: (i) => solved.has(content.questions[i].id) || stateOf(content.questions[i]).done,
      onPick: (i) => go(i),
    });
    ui.strip.replaceWith(strip);
    ui.strip = strip;
  }

  function draw() {
    const qs = content.questions;
    const q = qs[index];
    const st = stateOf(q);
    const opts = q.options.map((_, i) => optionButton(q, i, i));
    opts.forEach((b, i) => {
      b.addEventListener('click', () => pick(i));
      if (st.wrong.has(i)) {
        b.classList.add('is-wrong');
        b.disabled = true;
      }
    });
    const feedback = h('p', { class: 'dp-feedback', 'aria-live': 'polite' });
    if (st.done) {
      feedback.dataset.result = 'ok';
      feedback.textContent = 'נכון!';
    }
    const solution = h('div', { class: 'dp-solution-box', hidden: true });
    const revealBtn = h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: reveal }, 'הצג פתרון');
    const last = index === qs.length - 1;
    const prev = h('button', {
      type: 'button', class: 'btn', disabled: index === 0, onClick: () => go(index - 1),
    }, '→ הקודם');
    const next = last
      ? h('a', { class: 'btn btn-primary', href: `#/dapar/${id}` }, 'סיום ←')
      : h('button', { type: 'button', class: 'btn btn-primary', onClick: () => go(index + 1) }, 'הבא ←');
    const end = h('p', { class: 'dp-note dp-end', hidden: true },
      'זו השאלה האחרונה בחלק. כשהשיטה כבר יושבת, נסה ',
      h('a', { href: `#/dapar/${id}/sim` }, 'סימולציה עם שעון'), '.');
    const card = h('article', { class: 'dp-sheet dp-q', tabindex: '-1', 'aria-label': `שאלה ${index + 1} מתוך ${qs.length}` },
      h('p', { class: 'dp-q-meta' },
        h('span', { class: 'dp-q-num' }, `שאלה ${index + 1} מתוך ${qs.length}`),
        h('span', { class: 'dp-q-level', dataset: { level: String(q.level) } }, `רמה ${LEVEL_TEXT[q.level]}`),
        st.solvedBefore ? h('span', { class: 'dp-q-before' }, '✓ פתרת אותה בעבר') : null),
      stemEl(q, content.section.instruction),
      h('ol', { class: 'dp-opts' }, opts.map((b) => h('li', b))),
      feedback,
      solution,
      h('div', { class: 'dp-q-actions' }, revealBtn, unclearButton(q.id)),
      end);
    const strip = h('ol', { class: 'dp-progress' });
    ui = { opts, feedback, solution, reveal: revealBtn, next, end, card, strip };
    mount(el,
      crumbs(['#/dapar', 'כל החלקים'], [`#/dapar/${id}`, info.title], [null, 'לימוד']),
      saveNotice(store.dapar),
      strip,
      card,
      h('nav', { class: 'dp-pager', 'aria-label': 'מעבר בין שאלות' }, prev, next));
    drawProgress();
    if (st.done || st.revealed) openSolution(q, st);
    shownAt = performance.now();
  }

  function go(i) {
    index = Math.max(0, Math.min(content.questions.length - 1, i));
    history.replaceState(null, '', `${location.pathname}${location.search}#/dapar/${id}/learn?q=${content.questions[index].id}`);
    draw();
    window.scrollTo(0, 0);
    ui.card.focus({ preventScroll: true });
  }

  function onKey(e) {
    if (!content || !ui || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target instanceof Element && e.target.closest('input, textarea, select, summary, [contenteditable="true"]')) return;
    if (/^[1-9]$/.test(e.key)) {
      const b = ui.opts[Number(e.key) - 1];
      if (b && !b.disabled) {
        e.preventDefault();
        b.click();
      }
    } else if (e.key === 'ArrowLeft' && index < content.questions.length - 1) {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === 'ArrowRight' && index > 0) {
      e.preventDefault();
      go(index - 1);
    }
  }

  function load() {
    mount(el, crumbs(['#/dapar', 'כל החלקים'], [`#/dapar/${id}`, info.title], [null, 'לימוד']), loadingSheet());
    loadSection(id).then((c) => {
      if (!alive) return;
      content = c;
      const qs = c.questions;
      const asked = qs.findIndex((q) => q.id === query.q);
      const solved = solvedIds();
      const firstOpen = qs.findIndex((q) => !solved.has(q.id));
      index = asked >= 0 ? asked : Math.max(0, firstOpen);
      draw();
    }).catch((e) => {
      console.error('[dapar] learn', e);
      if (alive) mount(el, errorSheet(e, load));
    });
  }

  document.addEventListener('keydown', onKey);
  const off = subscribe((type) => {
    if (alive && content && ['dapar', 'data'].includes(type)) drawProgress();
  });
  load();
  return {
    el,
    title: `${info.title}: לימוד`,
    destroy() {
      alive = false;
      off();
      document.removeEventListener('keydown', onKey);
    },
  };
}
