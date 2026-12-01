/**
 * Parser for chapter files: content/<course>/<chapter>.md
 *
 * Pure JavaScript, no DOM: the browser (js/content/loader.js) and Node
 * (tools/check.mjs) run the exact same code, so what the checker accepts is
 * exactly what the site renders. The file format is documented in
 * docs/CONTENT-GUIDE.md.
 *
 *   # optional file title                      <- ignored
 *   free text                                  <- chapter intro
 *   ## net-03.q01 · mcq · 1 · sample           <- question header
 *   prompt text, then options as a task list:
 *   - [ ] wrong   - [x] right
 *   ### הסבר / ### פתרון / ### רמז / ### קוד התחלה / ### פלט צפוי
 *   ## שאלות נפוצות                             <- FAQ block
 *   ### the question?   answer text
 */

export const QUESTION_TYPES = ['mcq', 'theory', 'code'];
export const QUESTION_ID_RE = /^([a-z]{2,8}-\d{2})\.q(\d{2,3})$/;
export const CHAPTER_ID_RE = /^[a-z]{2,8}-\d{2}$/;

const SECTION_NAMES = new Map([
  ['קוד התחלה', 'starter'], ['starter', 'starter'],
  ['רמז', 'hint'], ['hint', 'hint'],
  ['פתרון', 'solution'], ['solution', 'solution'],
  ['הסבר', 'explanation'], ['explanation', 'explanation'],
  ['פלט צפוי', 'output'], ['output', 'output'],
]);
const FAQ_HEADINGS = new Set(['שאלות נפוצות', 'faq']);
const FENCE_RE = /^\s*(`{3,}|~{3,})/;
const TASK_RE = /^\s*[-*]\s+\[( |x|X)\]\s+(.+?)\s*$/;

/** Joins lines and trims blank lines at both ends (keeps inner formatting). */
function joinText(lines) {
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === '') start++;
  while (end > start && lines[end - 1].trim() === '') end--;
  return lines.slice(start, end).join('\n');
}

/** True if the text contains at least one fenced code block. */
export function hasCodeBlock(text) {
  return /^\s*(`{3,}|~{3,})/m.test(text || '');
}

/** Returns the fence marker that closes `open`, or null. */
function closesFence(line, open) {
  const m = line.match(FENCE_RE);
  return Boolean(m && m[1][0] === open[0] && m[1].length >= open.length && line.trim() === m[1]);
}

/**
 * @param {string} source    raw markdown
 * @param {string} chapterId e.g. "net-03": every question id must start with it
 * @returns {{intro: string, questions: object[], faq: {q: string, a: string}[],
 *            errors: {line: number, level: 'error'|'warn', msg: string}[]}}
 */
export function parseChapter(source, chapterId) {
  const errors = [];
  const error = (line, msg) => errors.push({ line, level: 'error', msg });
  const warn = (line, msg) => errors.push({ line, level: 'warn', msg });

  const lines = String(source ?? '').replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
  const introLines = [];
  const questions = [];
  const faq = [];
  const seen = new Set();

  let mode = 'intro'; // 'intro' | 'question' | 'faq'
  let q = null; // question under construction
  let buffer = introLines; // where content lines go right now
  let faqItem = null;
  let fence = null; // open fence marker while inside a code block
  let fenceLine = 0;

  const finishQuestion = () => {
    if (!q) return;
    questions.push(finalizeQuestion(q, chapterId, error, warn));
    q = null;
  };
  const finishFaq = () => {
    if (!faqItem) return;
    const a = joinText(faqItem.lines);
    if (!a) error(faqItem.line, `שאלה נפוצה בלי תשובה: "${faqItem.q}"`);
    faq.push({ q: faqItem.q, a });
    faqItem = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;

    if (fence) {
      if (closesFence(line, fence)) fence = null;
      buffer.push(line);
      continue;
    }
    const fm = line.match(FENCE_RE);
    if (fm) {
      if (mode === 'faq' && !faqItem) error(lineNo, 'תוכן בתוך "שאלות נפוצות" לפני הכותרת ### של השאלה');
      fence = fm[1];
      fenceLine = lineNo;
      buffer.push(line);
      continue;
    }

    if (/^#\s/.test(line)) {
      if (mode !== 'intro' || joinText(introLines) !== '') error(lineNo, 'כותרת # מותרת רק בשורה הראשונה של הקובץ');
      continue;
    }

    const h2 = line.match(/^##\s+(.+?)\s*$/);
    if (h2) {
      finishQuestion();
      finishFaq();
      const heading = h2[1];
      if (FAQ_HEADINGS.has(heading.toLowerCase())) {
        if (faq.length) error(lineNo, 'יותר מבלוק אחד של "שאלות נפוצות"');
        mode = 'faq';
        buffer = [];
        continue;
      }
      if (mode === 'faq') error(lineNo, 'שאלות חייבות להופיע לפני "שאלות נפוצות"');
      mode = 'question';
      q = parseHeader(heading, lineNo, chapterId, error);
      if (seen.has(q.id)) error(lineNo, `מזהה כפול: ${q.id}`);
      seen.add(q.id);
      buffer = q.prompt;
      continue;
    }

    const h3 = line.match(/^###\s+(.+?)\s*$/);
    if (h3) {
      const heading = h3[1];
      if (mode === 'faq') {
        finishFaq();
        faqItem = { q: heading, lines: [], line: lineNo };
        buffer = faqItem.lines;
        continue;
      }
      if (mode !== 'question') {
        error(lineNo, `כותרת ### "${heading}" לפני השאלה הראשונה`);
        continue;
      }
      const key = SECTION_NAMES.get(heading.toLowerCase());
      if (!key) {
        error(lineNo, `סעיף לא מוכר "${heading}" (מותר: קוד התחלה, רמז, פתרון, הסבר, פלט צפוי)`);
        buffer = [];
        continue;
      }
      if (key === 'hint') {
        const hint = [];
        q.hints.push(hint);
        buffer = hint;
      } else {
        if (q.sections[key]) error(lineNo, `הסעיף "${heading}" מופיע פעמיים ב-${q.id}`);
        q.sections[key] = [];
        buffer = q.sections[key];
      }
      continue;
    }

    if (mode === 'faq' && !faqItem && line.trim() !== '') {
      error(lineNo, 'תוכן בתוך "שאלות נפוצות" לפני הכותרת ### של השאלה');
    }
    buffer.push(line);
  }

  if (fence) error(fenceLine, 'בלוק קוד שנפתח ולא נסגר (```)');
  finishQuestion();
  finishFaq();

  return { intro: joinText(introLines), questions, faq, errors };
}

function parseHeader(heading, lineNo, chapterId, error) {
  const parts = heading.split(/\s*[·|]\s*/).map((p) => p.trim()).filter(Boolean);
  const [id = '', type = ''] = parts;
  const q = {
    id,
    num: 0,
    chapterId,
    type: type.toLowerCase(),
    level: 0,
    sample: false,
    line: lineNo,
    prompt: [],
    hints: [],
    sections: {},
  };

  const m = id.match(QUESTION_ID_RE);
  if (!m) error(lineNo, `מזהה שאלה לא תקין "${id}" (צריך להיות כמו ${chapterId}.q01)`);
  else if (m[1] !== chapterId) error(lineNo, `השאלה ${id} לא שייכת לפרק ${chapterId}`);
  else q.num = Number(m[2]);

  if (!QUESTION_TYPES.includes(q.type)) error(lineNo, `סוג שאלה לא מוכר "${type}" (mcq / theory / code)`);

  for (const flag of parts.slice(2)) {
    if (/^[123]$/.test(flag)) q.level = Number(flag);
    else if (flag.toLowerCase() === 'sample') q.sample = true;
    else error(lineNo, `תוספת לא מוכרת בכותרת: "${flag}" (מותר: 1/2/3, sample)`);
  }
  if (!q.level) error(lineNo, `חסרה רמת קושי (1, 2 או 3) ב-${id}`);
  return q;
}

function finalizeQuestion(q, chapterId, error, warn) {
  // Pull MCQ options (a task list) out of the prompt, skipping fenced code.
  const promptLines = [];
  const options = [];
  let fence = null;
  for (const line of q.prompt) {
    if (fence) {
      if (closesFence(line, fence)) fence = null;
      promptLines.push(line);
      continue;
    }
    const fm = line.match(FENCE_RE);
    if (fm) {
      fence = fm[1];
      promptLines.push(line);
      continue;
    }
    const t = line.match(TASK_RE);
    if (t) options.push({ text: t[2], correct: t[1] !== ' ' });
    else promptLines.push(line);
  }

  const text = (key) => (q.sections[key] ? joinText(q.sections[key]) : '');
  const out = {
    id: q.id,
    num: q.num,
    chapterId,
    type: q.type,
    level: q.level,
    sample: q.sample,
    line: q.line,
    prompt: joinText(promptLines),
    options: [],
    answer: -1,
    starter: text('starter'),
    hints: q.hints.map(joinText).filter(Boolean),
    solution: text('solution'),
    explanation: text('explanation'),
    output: text('output'),
  };

  if (!out.prompt) error(q.line, `${q.id}: חסר נוסח לשאלה`);
  if (q.hints.length !== out.hints.length) error(q.line, `${q.id}: רמז ריק`);

  if (q.type === 'mcq') {
    out.options = options.map((o) => o.text);
    out.answer = options.findIndex((o) => o.correct);
    const correct = options.filter((o) => o.correct).length;
    if (options.length < 2) error(q.line, `${q.id}: שאלה אמריקאית צריכה לפחות 2 תשובות (- [ ] / - [x])`);
    if (correct !== 1) error(q.line, `${q.id}: צריכה להיות בדיוק תשובה נכונה אחת מסומנת [x] (נמצאו ${correct})`);
    if (!out.explanation) warn(q.line, `${q.id}: אין "הסבר": מומלץ להסביר למה התשובה נכונה`);
  } else {
    if (options.length) error(q.line, `${q.id}: תשובות - [ ] מותרות רק בשאלה אמריקאית (mcq)`);
    if (!out.solution) error(q.line, `${q.id}: חסר סעיף "פתרון"`);
    if (!out.explanation) warn(q.line, `${q.id}: אין "הסבר"`);
  }
  if (q.type === 'code' && !hasCodeBlock(out.starter) && !hasCodeBlock(out.solution)) {
    error(q.line, `${q.id}: תרגיל קוד בלי אף בלוק קוד (בקוד התחלה או בפתרון)`);
  }
  return out;
}
