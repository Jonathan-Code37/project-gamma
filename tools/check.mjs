#!/usr/bin/env node
/**
 * Project checks. Run before every push:   node tools/check.mjs
 * CI (.github/workflows/check.yml) runs the same thing; exit code 1 = errors.
 *
 * Checks: catalog structure, every content file parses (same parser as the
 * site), unique question ids, index.html references exist, JS syntax, no BOM
 * (a UTF-8 BOM silently breaks scripts), and no secret key in js/config.js.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { COURSES, TRACKS, TAGS } from '../content/catalog.js';
import { DAPAR_SECTIONS } from '../content/dapar/catalog.js';
import { parseChapter, CHAPTER_ID_RE } from '../js/content/parse.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');
let errors = 0;
let warnings = 0;
const error = (where, msg) => { errors += 1; console.log(`  ✗ ${where}: ${msg}`); };
const warn = (where, msg) => { warnings += 1; console.log(`  ! ${where}: ${msg}`); };
const section = (title) => console.log(`\n== ${title}`);

async function exists(p) {
  try { await stat(p); return true; } catch { return false; }
}

async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else out.push(full);
  }
  return out;
}

// ---------------------------------------------------------------- catalog
section('catalog');
const courseIds = new Set();
const chapterIds = new Set();
for (const course of COURSES) {
  if (courseIds.has(course.id)) error(course.id, 'מזהה קורס כפול');
  courseIds.add(course.id);
  if (!TRACKS[course.track]) error(course.id, `track לא מוכר: ${course.track}`);
  for (const key of ['title', 'short', 'subtitle', 'code']) if (!course[key]) error(course.id, `חסר ${key}`);
  let prevNum = -1;
  for (const ch of course.chapters) {
    const where = `${course.id}/${ch.id}`;
    if (!CHAPTER_ID_RE.test(ch.id)) error(where, 'מזהה פרק לא תקין');
    if (chapterIds.has(ch.id)) error(where, 'מזהה פרק כפול');
    chapterIds.add(ch.id);
    if (!ch.id.startsWith(`${course.track}-`)) error(where, `מזהה הפרק צריך להתחיל ב-${course.track}-`);
    if (Number(ch.id.split('-')[1]) !== ch.num) error(where, `num=${ch.num} לא תואם למזהה`);
    if (ch.num <= prevNum) error(where, 'מספרי הפרקים לא בסדר עולה');
    prevNum = ch.num;
    if (!ch.title) error(where, 'חסרה כותרת');
    if (typeof ch.weeks !== 'number' || ch.weeks < 0) error(where, 'weeks לא תקין');
    if (ch.tag && !TAGS[ch.tag]) error(where, `tag לא מוכר: ${ch.tag}`);
    if (ch.pages && !(Array.isArray(ch.pages) && ch.pages.length === 2 && ch.pages[0] <= ch.pages[1])) error(where, 'pages לא תקין');
    if (!Array.isArray(ch.sections) || !ch.sections.length) warn(where, 'אין sections');
  }
}
for (const [id, track] of Object.entries(TRACKS)) {
  const weeks = track.courses.flatMap((cid) => COURSES.find((c) => c.id === cid)?.chapters || []).reduce((n, c) => n + c.weeks, 0);
  console.log(`  · track ${id}: ${weeks} שבועות × ${track.hoursPerWeek} ש׳ = ${weeks * track.hoursPerWeek} שעות`);
}

// ---------------------------------------------------------------- dapar
// The dapar trainer's sections (content/dapar/catalog.js). Ids are permanent: progress is keyed by them.
section('dapar');
const daparIds = new Set();
DAPAR_SECTIONS.forEach((sec, i) => {
  const where = `dapar/${sec.id}`;
  if (!/^dapar-\d{2}$/.test(sec.id)) error(where, 'מזהה חלק לא תקין (צריך dapar-NN)');
  if (daparIds.has(sec.id)) error(where, 'מזהה חלק כפול');
  daparIds.add(sec.id);
  if (sec.num !== i + 1 || Number(sec.id.slice(6)) !== sec.num) error(where, `num=${sec.num} לא תואם למזהה או למקום ברשימה`);
  for (const key of ['title', 'blurb']) if (!sec[key]) error(where, `חסר ${key}`);
  if (typeof sec.ready !== 'boolean') error(where, 'ready צריך להיות true או false');
});
console.log(`  · ${DAPAR_SECTIONS.length} חלקים, ${DAPAR_SECTIONS.filter((x) => x.ready).length} פתוחים`);

// An open section needs content/dapar/<id>.js: SECTION, LESSON (the explanation) and
// QUESTIONS (verbal analogies: a pair, 5 answer pairs, the connecting sentence, why per option).
const isPair = (p) => Array.isArray(p) && p.length === 2 && p.every((w) => typeof w === 'string' && w.trim() && w === w.trim());
for (const sec of DAPAR_SECTIONS.filter((x) => x.ready)) {
  const file = path.join(ROOT, 'content', 'dapar', `${sec.id}.js`);
  const where = rel(file);
  if (!(await exists(file))) {
    error(where, 'חלק פתוח (ready) בלי קובץ תוכן');
    continue;
  }
  let mod;
  try {
    mod = await import(pathToFileURL(file).href);
  } catch (e) {
    error(where, `הקובץ לא נטען: ${e.message}`);
    continue;
  }
  const { SECTION, LESSON = [], QUESTIONS = [] } = mod;
  if (SECTION?.id !== sec.id) error(where, 'SECTION.id לא תואם לשם הקובץ');
  if (!SECTION?.instruction) error(where, 'חסר SECTION.instruction');
  if (!(Number.isInteger(SECTION?.simSeconds) && SECTION.simSeconds >= 5 && SECTION.simSeconds <= 300)) error(where, 'SECTION.simSeconds לא תקין');

  // "לא הבנתי" on a lesson part sends "dapar-01.lesson-<id>": the server allows 24 characters after the dot.
  if (!LESSON.length) error(where, 'אין LESSON (ההסבר מאפס)');
  const partIds = new Set();
  for (const part of LESSON) {
    if (!/^[a-z][a-z0-9-]{0,16}$/.test(part.id || '')) error(where, `מזהה חלק בהסבר לא תקין: ${part.id}`);
    if (partIds.has(part.id)) error(where, `מזהה חלק בהסבר כפול: ${part.id}`);
    partIds.add(part.id);
    if (!part.title || !part.body) error(where, `חלק ${part.id} בהסבר: חסרים title או body`);
  }

  const qids = new Set();
  const positions = [0, 0, 0, 0, 0];
  QUESTIONS.forEach((q, i) => {
    const qw = `${where} ${q.id || `#${i + 1}`}`;
    if (!new RegExp(`^${sec.id}\\.q\\d{2,3}$`).test(q.id || '')) error(qw, 'מזהה שאלה לא תקין');
    else if (Number(q.id.split('.q')[1]) !== i + 1) warn(qw, 'מספרי השאלות לא רציפים');
    if (qids.has(q.id)) error(qw, 'מזהה שאלה כפול');
    qids.add(q.id);
    if (![1, 2, 3].includes(q.level)) error(qw, 'level צריך להיות 1, 2 או 3');
    if (!isPair(q.pair)) error(qw, 'pair צריך להיות שתי מילים');
    if (!Array.isArray(q.options) || q.options.length !== 5 || !q.options.every(isPair)) {
      error(qw, 'צריך בדיוק 5 תשובות, כל אחת זוג מילים');
    } else {
      const keys = q.options.map((p) => p.join(' : '));
      if (new Set(keys).size !== 5) error(qw, 'יש תשובה כפולה');
      if (isPair(q.pair) && keys.includes(q.pair.join(' : '))) error(qw, 'אחת התשובות זהה לזוג המודגש');
    }
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 4) error(qw, 'answer צריך להיות 0 עד 4');
    else positions[q.answer] += 1;
    if (!q.bridge) error(qw, 'חסר bridge (המשפט המקשר)');
    if (!q.relation) warn(qw, 'חסר relation (סוג הקשר)');
    if (!Array.isArray(q.why) || q.why.length !== 5 || !q.why.every((w) => typeof w === 'string' && w.trim())) {
      error(qw, 'צריך הסבר (why) לכל אחת מ-5 התשובות');
    } else if (q.why.some((w) => /(^|[\s(])[א-ח]['׳](?=[\s.,:)]|$)/.test(w))) {
      // The simulation shuffles the options, so "כמו ב׳" would point at the wrong answer.
      error(qw, 'הסבר מפנה לאות של תשובה (א׳, ב׳...): בסימולציה הסדר מתערבב');
    }
  });
  const n = QUESTIONS.length;
  if (!n) error(where, 'אין QUESTIONS');
  if (n >= 5 && Math.max(...positions) - Math.min(...positions) > Math.ceil(n / 10)) {
    warn(where, `התשובות הנכונות לא מפוזרות שווה בין א-ה: ${positions.join('/')}`);
  }
  console.log(`  · ${sec.id}: ${LESSON.length} חלקים בהסבר, ${n} שאלות, תשובות נכונות לפי אות (א-ה): ${positions.join('/')}`);
}

// ---------------------------------------------------------------- content
section('content');
const allQuestionIds = new Set();
const byType = { mcq: 0, theory: 0, code: 0 };
let samples = 0;
let emptyChapters = 0;
for (const course of COURSES) {
  const intro = path.join(ROOT, 'content', course.id, 'intro.md');
  if (!(await exists(intro))) error(rel(intro), 'חסרה הקדמה לקורס');
  else if (!(await readFile(intro, 'utf8')).trim()) error(rel(intro), 'ההקדמה ריקה');

  for (const ch of course.chapters) {
    const file = path.join(ROOT, 'content', course.id, `${ch.id}.md`);
    if (!(await exists(file))) {
      warn(rel(file), 'אין קובץ (הפרק יוצג בלי שאלות)');
      emptyChapters += 1;
      continue;
    }
    const source = await readFile(file, 'utf8');
    const parsed = parseChapter(source, ch.id);
    for (const e of parsed.errors) (e.level === 'error' ? error : warn)(`${rel(file)}:${e.line}`, e.msg);
    // Hebrew inside a code block gets scrambled by bidi (in the site and in VS Code alike).
    let fence = null;
    source.split(/\r?\n/).forEach((line, i) => {
      const fm = line.match(/^\s*(`{3,}|~{3,})/);
      if (fm) {
        if (!fence) fence = fm[1];
        else if (line.trim()[0] === fence[0] && /^(`+|~+)$/.test(line.trim())) fence = null;
        return;
      }
      if (fence && /[֐-׿]/.test(line)) warn(`${rel(file)}:${i + 1}`, 'עברית בתוך בלוק קוד: כתוב הערות קוד באנגלית');
    });
    if (!parsed.questions.length) emptyChapters += 1;
    for (const q of parsed.questions) {
      if (allQuestionIds.has(q.id)) error(rel(file), `מזהה שאלה כפול בכל האתר: ${q.id}`);
      allQuestionIds.add(q.id);
      if (byType[q.type] != null) byType[q.type] += 1;
      if (q.sample) samples += 1;
    }
  }
  const dir = path.join(ROOT, 'content', course.id);
  if (await exists(dir)) {
    for (const f of await readdir(dir)) {
      if (f === 'intro.md' || !f.endsWith('.md')) continue;
      if (!chapterIds.has(f.replace(/\.md$/, ''))) warn(`content/${course.id}/${f}`, 'קובץ שלא מופיע בקטלוג');
    }
  }
}
console.log(`  · ${allQuestionIds.size} שאלות: ${byType.mcq} אמריקאיות, ${byType.theory} תיאורטיות, ${byType.code} תרגילי קוד (${samples} מסומנות sample)`);
if (emptyChapters) console.log(`  · ${emptyChapters} פרקים בלי שאלות`);

// ---------------------------------------------------------------- index.html
section('index.html');
const html = await readFile(path.join(ROOT, 'index.html'), 'utf8');
for (const m of html.matchAll(/(?:href|src)="([^"#:]+)"/g)) {
  const target = path.join(ROOT, m[1].split('?')[0]);
  if (!(await exists(target))) error('index.html', `קובץ חסר: ${m[1]}`);
}
const csp = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)?.[1];
if (!csp) error('index.html', 'חסר CSP');
else if (/unsafe-inline|unsafe-eval/.test(csp)) error('index.html', 'ה-CSP מכיל unsafe-inline/unsafe-eval');
if (csp && !/require-trusted-types-for 'script'/.test(csp)) error('index.html', "ה-CSP חייב לכלול require-trusted-types-for 'script'");
// Same rule in code: these sinks would throw under Trusted Types anyway, fail early here.
for (const f of (await walk(path.join(ROOT, 'js'))).filter((x) => x.endsWith('.js'))) {
  const src = await readFile(f, 'utf8');
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const sink = code.match(/\.(innerHTML|outerHTML|insertAdjacentHTML)\b|document\.write|\beval\(|new Function\(/);
  if (sink) error(rel(f), `שימוש ב-${sink[0]}: אסור (Trusted Types יחסום אותו). בונים DOM רק עם h()/textContent`);
}
if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(html)) error('index.html', 'סקריפט inline (ה-CSP יחסום אותו)');
if (/\sstyle="/i.test(html)) error('index.html', 'style="" inline (ה-CSP יחסום אותו)');

// ---------------------------------------------------------------- files
section('files');
const files = await walk(ROOT);
const TEXT = /\.(js|mjs|css|html|md|sql|json|svg|yml)$/;
for (const f of files) {
  if (!TEXT.test(f) || rel(f).startsWith('vendor/')) continue;
  const buf = await readFile(f);
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) error(rel(f), 'מתחיל ב-BOM (שומר עם UTF-8 בלי BOM)');
}
// Every url() in the CSS (the self-hosted fonts) must point at a real file.
for (const f of files.filter((x) => x.endsWith('.css') && !rel(x).startsWith('vendor/'))) {
  const css = await readFile(f, 'utf8');
  for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
    if (/^(data:|https?:|#)/.test(m[1])) continue;
    if (!(await exists(path.resolve(path.dirname(f), m[1])))) error(rel(f), `קובץ חסר: ${m[1]}`);
  }
}
const jsFiles = files.filter((f) => /\.(js|mjs)$/.test(f) && !rel(f).startsWith('vendor/'));
for (const f of jsFiles) {
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) error(rel(f), `שגיאת תחביר:\n${(r.stderr || '').split('\n').slice(0, 6).join('\n')}`);
}
console.log(`  · ${jsFiles.length} קבצי JS נבדקו`);

const config = await readFile(path.join(ROOT, 'js', 'config.js'), 'utf8');
if (/sb_secret_|service_role/i.test(config.replace(/^\s*\*.*$/gm, '').replace(/\/\/.*$/gm, ''))) {
  error('js/config.js', 'נראה כמו מפתח סודי (service_role / sb_secret). רק המפתח הציבורי מותר כאן!');
}
for (const m of config.matchAll(/eyJ[\w-]+\.(eyJ[\w-]+)\.[\w-]+/g)) {
  try {
    const payload = JSON.parse(Buffer.from(m[1], 'base64url').toString('utf8'));
    if (payload.role && payload.role !== 'anon') error('js/config.js', `מפתח JWT עם role=${payload.role}. מותר רק anon!`);
  } catch { /* not a JWT */ }
}
// The CSP must allow exactly the Supabase host the app talks to, or every request is blocked.
const sbUrl = config.match(/SUPABASE_URL\s*=\s*'([^']*)'/)?.[1];
if (sbUrl && csp) {
  const connect = csp.match(/connect-src([^;]*)/)?.[1]?.trim().split(/\s+/) || [];
  let origin = null;
  try { origin = new URL(sbUrl).origin; } catch { error('js/config.js', `SUPABASE_URL לא תקין: ${sbUrl}`); }
  if (origin && !connect.includes(origin)) {
    error('index.html', `ה-CSP (connect-src) לא כולל את ${origin} מ-js/config.js: כל הבקשות ל-Supabase ייחסמו`);
  }
}

// ---------------------------------------------------------------- summary
console.log(`\n${errors ? '✗' : '✓'} ${errors} שגיאות, ${warnings} אזהרות`);
process.exit(errors ? 1 : 0);
