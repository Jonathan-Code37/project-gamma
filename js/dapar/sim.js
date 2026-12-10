/**
 * #/dapar/dapar-01/sim: the simulation. All the section's questions in random
 * order, the options shuffled too, 30 seconds each (SECTION.simSeconds), no
 * going back. Pick an option (you may change it) and press "הבא". When the
 * clock runs out the screen moves on and the question counts as wrong, even if
 * an option was picked but not confirmed. At the end: the score, the time of
 * every question, and every solution with the connecting sentence.
 *
 * Every answer is saved as it is given (mode 'sim', one set_id per run), so a
 * run that is left in the middle still counts what was answered.
 * The clock is real time; but when it ran out while the tab was hidden, the
 * next question waits for the tab to come back, so at most one question is lost.
 */
import { h, mount } from '../ui/dom.js';
import { store, recordDaparAnswer } from '../state.js';
import { toUserMessage } from '../data/errors.js';
import { sectionInfo, loadSection } from './content.js';
import { seconds, percent } from './stats.js';
import {
  LETTERS, pairEl, stemEl, optionButton, solutionEl, crumbs, pageHead, loadingSheet, errorSheet, saveNotice,
  progressStrip, unclearButton,
} from './parts.js';

const LOW_MS = 5000; // the clock turns red for the last 5 seconds

function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function newSetId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  // RFC 4122 v4 from getRandomValues (older browsers without randomUUID).
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const x = [...b].map((n) => n.toString(16).padStart(2, '0')).join('');
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}

/** Seconds per question. The local demo can shorten it for tests (sessionStorage 'dapar.simSeconds'). */
function secondsPerQuestion(content) {
  if (store.backend?.kind === 'local') {
    let test = 0;
    try {
      test = Number(sessionStorage.getItem('dapar.simSeconds'));
    } catch { /* storage blocked */ }
    if (test >= 1 && test <= 300) return test;
  }
  return content.section.simSeconds || 30;
}

const clock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function renderDaparSim(id) {
  const info = sectionInfo(id);
  if (!info) return null;
  const el = h('div', { class: 'dp-page dp-sim' });
  let content = null;
  let alive = true;
  let run = null;
  let ticker = null;

  const trail = (last = 'סימולציה') => crumbs(['#/dapar', 'כל החלקים'], [`#/dapar/${id}`, info.title], [null, last]);

  // ---- intro ----------------------------------------------------------

  function intro() {
    stop();
    run = null;
    const n = content.questions.length;
    const secs = secondsPerQuestion(content);
    const start = h('button', { type: 'button', class: 'btn btn-primary dp-start', onClick: begin }, 'להתחיל סימולציה');
    mount(el,
      trail(),
      pageHead(`חלק ${info.num} · סימולציה`, info.title, 'כמו במבחן: שעון, בלי לחזור אחורה, והפתרונות רק בסוף.'),
      saveNotice(store.dapar),
      h('section', { class: 'dp-sheet' },
        h('h2', { class: 'dp-h2' }, 'החוקים'),
        h('ul', { class: 'dp-rules' },
          h('li', `${n} שאלות בסדר אקראי. גם סדר התשובות מתערבב.`),
          h('li', `${secs} שניות לכל שאלה. אי אפשר לחזור לשאלה קודמת.`),
          h('li', 'בוחרים תשובה ולוחצים "הבא". עד שלוחצים אפשר לשנות את הבחירה.'),
          h('li', 'נגמר הזמן? עוברים לשאלה הבאה, והשאלה נחשבת לא נכונה, גם אם סימנת תשובה ולא לחצת "הבא".'),
          h('li', 'לפי אתרי הכנה, טעות לא מורידה נקודות. אז עדיף לנחש מאשר להשאיר שאלה בלי תשובה.'),
          h('li', 'בסוף: ציון, הזמן של כל שאלה, והפתרון של כל שאלה עם המשפט המקשר.')),
        h('div', { class: 'dp-actions' }, start)));
    return start;
  }

  // ---- the run --------------------------------------------------------

  function begin() {
    const limit = secondsPerQuestion(content) * 1000;
    run = {
      setId: newSetId(),
      limit,
      order: shuffled(content.questions).map((q) => ({ q, opts: shuffled(q.options.map((_, i) => i)) })),
      i: 0,
      results: [],
      saves: [],
      saveErrors: 0,
      timedOutBefore: false,
    };
    document.addEventListener('keydown', onKey);
    show();
  }

  function stop() {
    clearInterval(ticker);
    ticker = null;
    document.removeEventListener('visibilitychange', onVisible);
    document.removeEventListener('keydown', onKey);
  }

  /** 1-5 pick an option during the run (like a click). */
  function onKey(e) {
    if (!run?.ui || run.done || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target instanceof Element && e.target.closest('input, textarea, select, summary, [contenteditable="true"]')) return;
    if (/^[1-9]$/.test(e.key)) {
      const b = run.ui.buttons[Number(e.key) - 1];
      if (b) {
        e.preventDefault();
        b.click();
      }
    }
  }

  function onVisible() {
    if (!document.hidden && run?.waiting) startClock();
  }

  function startClock() {
    run.waiting = false;
    run.shownAt = Date.now();
    tick();
    clearInterval(ticker);
    ticker = setInterval(tick, 100);
  }

  function tick() {
    if (!run || run.waiting || !run.ui) return;
    const left = run.limit - (Date.now() - run.shownAt);
    run.ui.num.textContent = clock(left);
    run.ui.fill.style.setProperty('--left', String(Math.max(0, left / run.limit)));
    run.ui.timer.classList.toggle('is-low', left <= LOW_MS);
    if (left <= 0) advance(true);
  }

  function show() {
    const { q, opts } = run.order[run.i];
    const total = run.order.length;
    run.pick = null;
    const buttons = opts.map((orig, shown) => optionButton(q, orig, shown));
    const next = h('button', { type: 'button', class: 'btn btn-primary', disabled: true }, run.i === total - 1 ? 'סיום ←' : 'הבא ←');
    buttons.forEach((b, shown) => {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        run.pick = opts[shown];
        buttons.forEach((x) => {
          x.classList.toggle('is-picked', x === b);
          x.setAttribute('aria-pressed', String(x === b));
        });
        next.disabled = false;
      });
    });
    next.addEventListener('click', () => {
      if (run.pick != null) advance(false);
    });
    const num = h('span', { class: 'dp-timer-num', dir: 'ltr' }, clock(run.limit));
    const fill = h('span', { class: 'dp-timer-fill' });
    const timer = h('div', { class: 'dp-timer', role: 'timer', 'aria-label': 'הזמן שנשאר לשאלה' },
      num, h('span', { class: 'dp-timer-track', 'aria-hidden': 'true' }, fill));
    const note = h('p', { class: 'dp-sim-note', role: 'status' },
      run.timedOutBefore ? 'נגמר הזמן בשאלה הקודמת. היא נספרה כלא נכונה.' : '');
    run.timedOutBefore = false;
    const card = h('article', { class: 'dp-sheet dp-q', tabindex: '-1', 'aria-label': `שאלה ${run.i + 1} מתוך ${total}` },
      stemEl(q, content.section.instruction),
      h('ol', { class: 'dp-opts' }, buttons.map((b) => h('li', b))));
    run.ui = { buttons, next, num, fill, timer, card };
    mount(el,
      h('div', { class: 'dp-sim-bar' },
        h('p', { class: 'dp-count' }, `שאלה ${run.i + 1} מתוך ${total}`),
        timer),
      progressStrip(total, { current: run.i, isDone: (i) => i < run.i, doneText: ', נענתה' }),
      note,
      card,
      h('div', { class: 'dp-pager dp-sim-actions' }, next));
    window.scrollTo(0, 0);
    card.focus({ preventScroll: true });
    document.removeEventListener('visibilitychange', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    if (document.hidden) {
      run.waiting = true; // starts when the tab is visible again
      clearInterval(ticker);
    } else {
      startClock();
    }
  }

  function advance(timedOut) {
    if (!run || run.done) return;
    clearInterval(ticker);
    const { q, opts } = run.order[run.i];
    const ms = timedOut ? run.limit : Math.min(run.limit, Math.max(0, Date.now() - run.shownAt));
    const choice = timedOut ? null : run.pick;
    const correct = !timedOut && run.pick === q.answer;
    run.results.push({ q, opts, choice, correct, ms, timedOut, picked: run.pick });
    const answer = { questionId: q.id, mode: 'sim', choice, correct, ms, attempt: 1, setId: run.setId };
    if (store.dapar.ready) {
      run.saves.push(recordDaparAnswer(answer).catch((e) => {
        console.warn('[dapar] save', e);
        run.saveErrors += 1;
        run.saveError = e;
      }));
    }
    run.timedOutBefore = timedOut;
    run.i += 1;
    if (run.i < run.order.length) {
      show();
    } else {
      run.done = true;
      stop();
      results();
    }
  }

  // ---- results --------------------------------------------------------

  function reviewItem(r, n) {
    const { q, opts } = r;
    const shownOf = (orig) => opts.indexOf(orig);
    const result = r.timedOut ? 'timeout' : (r.correct ? 'right' : 'wrong');
    const label = { right: '✓ נכון', wrong: '✗ לא נכון', timeout: '⏱ נגמר הזמן' }[result];
    const answerLine = (orig) => [h('span', { class: 'dp-opt-letter', 'aria-hidden': 'true' }, LETTERS[shownOf(orig)]), pairEl(q.options[orig], 'dp-pair dp-pair-sm')];
    return h('li', { class: 'dp-review-item', dataset: { result } },
      h('details', { class: 'dp-review' },
        h('summary', { class: 'dp-review-sum' },
          h('span', { class: 'dp-review-n', dir: 'ltr' }, String(n)),
          pairEl(q.pair, 'dp-pair dp-review-pair'),
          h('span', { class: 'dp-review-res' }, label),
          h('span', { class: 'dp-review-time' }, seconds(r.ms))),
        h('div', { class: 'dp-review-body' },
          r.timedOut
            ? h('p', { class: 'dp-review-line' }, r.picked == null
              ? 'לא בחרת תשובה בזמן.'
              : ['סימנת ', answerLine(r.picked), ' אבל לא לחצת "הבא" בזמן.'])
            : h('p', { class: 'dp-review-line' }, 'בחרת: ', answerLine(r.choice)),
          r.correct ? null : h('p', { class: 'dp-review-line' }, 'התשובה הנכונה: ', answerLine(q.answer)),
          solutionEl(q, opts, { picked: r.timedOut ? null : r.choice }),
          unclearButton(q.id))));
  }

  async function results() {
    const rs = run.results;
    const right = rs.filter((r) => r.correct).length;
    const timeouts = rs.filter((r) => r.timedOut).length;
    const avg = rs.length ? rs.reduce((t, r) => t + r.ms, 0) / rs.length : 0;
    const again = h('button', { type: 'button', class: 'btn btn-primary', onClick: () => intro()?.focus() }, 'סימולציה נוספת');
    const saveLine = h('p', { class: 'dp-notice', role: 'status', hidden: true });
    mount(el,
      trail('תוצאות'),
      pageHead(`חלק ${info.num} · תוצאות הסימולציה`, `${right} מתוך ${rs.length}`,
        right === rs.length ? 'כל התשובות נכונות. יפה מאוד.' : 'פתח כל שאלה כדי לראות את המשפט המקשר ולמה כל תשובה נכונה או לא.'),
      saveNotice(store.dapar),
      saveLine,
      h('dl', { class: 'dp-stats' },
        h('div', { class: 'dp-stat' }, h('dt', { class: 'dp-stat-k' }, 'ציון'), h('dd', { class: 'dp-stat-v' }, percent(rs.length ? right / rs.length : 0))),
        h('div', { class: 'dp-stat' }, h('dt', { class: 'dp-stat-k' }, 'זמן ממוצע לשאלה'), h('dd', { class: 'dp-stat-v' }, seconds(avg))),
        h('div', { class: 'dp-stat' }, h('dt', { class: 'dp-stat-k' }, 'נגמר הזמן'), h('dd', { class: 'dp-stat-v' }, String(timeouts)))),
      h('section', { class: 'dp-sheet', 'aria-label': 'השאלות' },
        h('h2', { class: 'dp-h2' }, 'השאלות, לפי הסדר'),
        h('ol', { class: 'dp-reviews' }, rs.map((r, i) => reviewItem(r, i + 1)))),
      h('div', { class: 'dp-actions' },
        again,
        h('a', { class: 'btn', href: `#/dapar/${id}/learn` }, 'ללימוד'),
        h('a', { class: 'btn', href: `#/dapar/${id}` }, 'חזרה לחלק')));
    window.scrollTo(0, 0);
    // Tell the user if some answers did not reach the server.
    const finished = run;
    await Promise.all(finished.saves);
    if (alive && run === finished && finished.saveErrors) {
      saveLine.hidden = false;
      saveLine.textContent = `${run.saveErrors} תשובות לא נשמרו (${toUserMessage(run.saveError)}). התוצאות כאן נכונות, אבל הן לא ייכנסו לסטטיסטיקה.`;
    }
  }

  function load() {
    mount(el, trail(), loadingSheet());
    loadSection(id).then((c) => {
      if (!alive) return;
      content = c;
      intro();
    }).catch((e) => {
      console.error('[dapar] sim', e);
      if (alive) mount(el, errorSheet(e, load));
    });
  }

  load();
  return {
    el,
    title: `${info.title}: סימולציה`,
    destroy() {
      alive = false;
      stop();
    },
  };
}
