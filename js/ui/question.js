/**
 * Question card. Three types:
 *   mcq     pick an option: checked immediately. A wrong pick only says
 *           "לא נכון" and lets you try again; nothing is revealed unless you ask.
 *   theory  think / write, then open the solution and mark yourself right or wrong.
 *   code    same as theory, with starter code and copyable code blocks.
 * Solution, explanation and hints stay closed until the user opens them.
 */
import { h, clear } from './dom.js';
import { rich, inline } from './richtext.js';
import { log } from './bus.js';
import { store, recordAnswer, setFlag } from '../state.js';
import { questionStatus } from '../data/stats.js';
import { toUserMessage } from '../data/errors.js';
import { getChapter, chapterLabel } from '../content/catalog-index.js';
import { XP_RULES } from '../data/xp.js';
import { unclearButton } from './unclear.js';

const TYPE_LABEL = { mcq: 'אמריקאית', theory: 'תיאורטית', code: 'תרגיל קוד' };
const LEVEL_LABEL = { 1: 'קל', 2: 'בינוני', 3: 'קשה' };
const LETTERS = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח'];
const STATUS_LABEL = { solved: '✓ נפתרה', mistake: '✗ טעות פתוחה', new: 'חדשה' };

function levelDots(level) {
  return h('span', { class: `q-level q-level-${level}`, title: `רמת קושי: ${LEVEL_LABEL[level]}` },
    h('span', { class: 'q-dots', 'aria-hidden': 'true' }, '●'.repeat(level) + '○'.repeat(3 - level)),
    h('span', LEVEL_LABEL[level]));
}

export function questionCard(q, { showChapter = false } = {}) {
  const row = () => store.questions.get(q.id);
  const card = h('article', { class: `q q-${q.type}`, id: `q-${q.id}`, dataset: { qid: q.id } });

  // ---- header -------------------------------------------------------
  const statusEl = h('span', { class: 'q-status' });
  const attemptsEl = h('span', { class: 'q-attempts', dir: 'ltr' });
  const reward = XP_RULES.question[q.type] ?? XP_RULES.questionFallback;
  const xpEl = h('span', { class: 'q-xp', dir: 'ltr' });
  const flagBtn = h('button', { type: 'button', class: 'q-flag', 'aria-pressed': 'false' });

  function renderStatus() {
    const r = row();
    const st = questionStatus(r);
    statusEl.dataset.status = st;
    statusEl.textContent = STATUS_LABEL[st];
    attemptsEl.textContent = r?.attempts ? `${r.attempts}×` : '';
    attemptsEl.title = r?.attempts ? `ניסיונות: ${r.attempts} (נכון ${r.correct_count}, שגוי ${r.wrong_count})` : '';
    const earned = Boolean(r?.first_solved_at);
    xpEl.textContent = earned ? `✓ ${reward} XP` : `+${reward} XP`;
    xpEl.classList.toggle('is-earned', earned);
    xpEl.title = earned ? 'ה-XP של השאלה הזו כבר אצלך' : `פתרון ראשון של השאלה שווה ${reward} XP`;
    const flagged = Boolean(r?.flagged);
    flagBtn.setAttribute('aria-pressed', String(flagged));
    flagBtn.textContent = flagged ? '⚑ מסומנת לחזרה' : '⚐ סמן לחזרה';
    card.dataset.status = st;
    card.dataset.flagged = String(flagged);
  }

  flagBtn.addEventListener('click', async () => {
    const next = !row()?.flagged;
    flagBtn.disabled = true;
    try {
      await setFlag(q.id, next);
      log('save', `${q.id} · ${next ? 'סומנה לחזרה' : 'הוסרה מהחזרה'}`);
    } catch (e) {
      log('err', `${q.id} · ${toUserMessage(e)}`);
    } finally {
      flagBtn.disabled = false;
      renderStatus();
    }
  });

  const ch = getChapter(q.chapterId);
  card.append(h('header', { class: 'q-head' },
    h('span', { class: 'q-id', dir: 'ltr' }, q.id),
    h('span', { class: 'q-type' }, TYPE_LABEL[q.type]),
    levelDots(q.level),
    q.sample ? h('span', { class: 'q-sample', title: 'שאלה לדוגמה: תוחלף בתוכן אמיתי' }, 'דוגמה') : null,
    h('span', { class: 'q-spacer' }),
    xpEl,
    attemptsEl,
    statusEl,
    flagBtn));

  if (showChapter && ch) {
    card.append(h('a', { class: 'q-chapter', href: `#/chapter/${ch.id}` }, `${chapterLabel(ch)} · ${ch.title}`));
  }

  // ---- body ---------------------------------------------------------
  card.append(rich(q.prompt, 'rt q-prompt'));
  if (q.starter) {
    card.append(h('div', { class: 'q-block q-starter' },
      h('div', { class: 'q-label' }, 'קוד התחלה'), rich(q.starter)));
  }

  const feedback = h('div', { class: 'q-feedback', 'aria-live': 'polite' });
  let optionButtons = [];
  let locked = false;

  async function save(correct) {
    try {
      await recordAnswer(q.id, correct);
      log(correct ? 'ok' : 'save', `${q.id} · ${correct ? 'נכון, נשמר' : 'טעות, נשמרה לחזרה'}`);
      return true;
    } catch (e) {
      log('err', `${q.id} · ${toUserMessage(e)}`);
      feedback.append(h('span', { class: 'q-warn' }, ` (לא נשמר: ${toUserMessage(e)})`));
      return false;
    } finally {
      renderStatus();
    }
  }

  if (q.type === 'mcq') {
    optionButtons = q.options.map((text, i) => {
      const btn = h('button', { type: 'button', class: 'q-opt' },
        h('span', { class: 'q-opt-letter', 'aria-hidden': 'true' }, LETTERS[i] || String(i + 1)),
        h('span', { class: 'q-opt-text' }, inline(text)));
      btn.addEventListener('click', async () => {
        if (locked || btn.disabled) return;
        const correct = i === q.answer;
        clear(feedback);
        if (correct) {
          locked = true;
          btn.classList.add('is-correct');
          optionButtons.forEach((b) => { b.disabled = true; });
          feedback.dataset.result = 'ok';
          feedback.append('✓ נכון!');
        } else {
          btn.classList.add('is-wrong');
          btn.disabled = true;
          feedback.dataset.result = 'err';
          feedback.append('✗ לא נכון.');
        }
        await save(correct);
      });
      return btn;
    });
    card.append(h('ol', { class: 'q-options' }, optionButtons.map((btn) => h('li', btn))));
  }
  card.append(feedback);

  // ---- hints / solution --------------------------------------------
  const hintsBox = h('div', { class: 'q-hints' });
  const solutionId = `sol-${q.id.replace(/\./g, '-')}`;
  const solution = h('div', { class: 'q-solution', id: solutionId, hidden: true });
  const actions = h('div', { class: 'q-actions' });

  let hintsShown = 0;
  if (q.hints.length) {
    const hintBtn = h('button', { type: 'button', class: 'btn btn-ghost btn-sm q-hint-btn' });
    const label = () => {
      hintBtn.textContent = hintsShown < q.hints.length
        ? `💡 רמז${q.hints.length > 1 ? ` ${hintsShown + 1}/${q.hints.length}` : ''}`
        : '💡 אין עוד רמזים';
      hintBtn.disabled = hintsShown >= q.hints.length;
    };
    hintBtn.addEventListener('click', () => {
      if (hintsShown >= q.hints.length) return;
      hintsBox.append(h('div', { class: 'q-block q-hint' },
        h('div', { class: 'q-label' }, `רמז ${q.hints.length > 1 ? hintsShown + 1 : ''}`.trim()), rich(q.hints[hintsShown])));
      hintsShown += 1;
      label();
    });
    label();
    actions.append(hintBtn);
  }

  const revealBtn = h('button', {
    type: 'button', class: 'btn btn-sm q-reveal', 'aria-expanded': 'false', 'aria-controls': solutionId,
  }, q.type === 'mcq' ? '◂ הצג תשובה והסבר' : '◂ הצג פתרון והסבר');
  actions.append(revealBtn);

  let solutionBuilt = false;
  function buildSolution() {
    if (solutionBuilt) return;
    solutionBuilt = true;
    if (q.type === 'mcq') {
      solution.append(h('section', { class: 'q-sol-part' },
        h('h3', { class: 'q-sol-title' }, 'התשובה הנכונה'),
        h('p', { class: 'q-sol-answer' },
          h('span', { class: 'q-opt-letter', 'aria-hidden': 'true' }, LETTERS[q.answer] || String(q.answer + 1)),
          h('span', inline(q.options[q.answer])))));
    }
    if (q.output) solution.append(h('section', { class: 'q-sol-part' }, h('h3', { class: 'q-sol-title' }, 'פלט צפוי'), rich(q.output)));
    if (q.solution) solution.append(h('section', { class: 'q-sol-part' }, h('h3', { class: 'q-sol-title' }, 'פתרון'), rich(q.solution)));
    if (q.explanation) solution.append(h('section', { class: 'q-sol-part' }, h('h3', { class: 'q-sol-title' }, 'הסבר'), rich(q.explanation)));

    if (q.type !== 'mcq') {
      const self = h('div', { class: 'q-self' });
      const okBtn = h('button', { type: 'button', class: 'btn btn-ok btn-sm' }, '✓ פתרתי נכון');
      const errBtn = h('button', { type: 'button', class: 'btn btn-err btn-sm' }, '✗ טעיתי');
      const done = h('span', { class: 'q-self-done', 'aria-live': 'polite' });
      const assess = async (correct) => {
        okBtn.disabled = true;
        errBtn.disabled = true;
        done.textContent = 'שומר…';
        const ok = await save(correct);
        done.textContent = ok ? (correct ? 'נרשם: פתרת נכון ✓' : 'נרשם כטעות. השאלה מחכה לך בחזרה.') : '';
        if (!ok) {
          okBtn.disabled = false;
          errBtn.disabled = false;
        }
      };
      okBtn.addEventListener('click', () => assess(true));
      errBtn.addEventListener('click', () => assess(false));
      self.append(h('span', { class: 'q-self-q' }, 'איך הלך לך?'), okBtn, errBtn, done);
      solution.append(self);
    }
  }

  revealBtn.addEventListener('click', () => {
    const open = solution.hidden;
    if (open) buildSolution();
    solution.hidden = !open;
    revealBtn.setAttribute('aria-expanded', String(open));
    revealBtn.textContent = open
      ? '▾ הסתר'
      : (q.type === 'mcq' ? '◂ הצג תשובה והסבר' : '◂ הצג פתרון והסבר');
    if (q.type === 'mcq') optionButtons[q.answer]?.classList.toggle('is-answer', open);
    if (open) log('info', `${q.id} · נפתח ${q.type === 'mcq' ? 'הסבר' : 'פתרון'}`);
  });

  // "לא הבנתי" covers the whole card: the question, the hints and the solution.
  card.append(actions, hintsBox, solution, unclearButton(q.id));
  renderStatus();
  return card;
}
