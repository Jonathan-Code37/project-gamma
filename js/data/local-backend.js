/**
 * Local demo backend: the same interface as the Supabase backend, stored in
 * localStorage. Used when js/config.js has no Supabase keys (or ?local=1 on
 * localhost). It mirrors the rules of the SQL functions in supabase/schema.sql
 * so the UI behaves identically in both modes.
 *
 * Nothing here is private or synced: it is a preview / development mode.
 */
import { dayKey, todayKey, addDays } from '../util/dates.js';
import { AppError, DAILY_LIMIT } from './errors.js';
import { APP_IDS, cleanCourses } from '../apps.js';

const KEY = 'gamma.local.v1';
const QID = /^[a-z]{2,8}-[0-9]{2}\.q[0-9]{2,3}$/;
const CID = /^[a-z]{2,8}-[0-9]{2}$/;
const UNAME = /^[a-z0-9_]{3,20}$/;
const DAY_KINDS = new Set(['answer_correct', 'answer_wrong', 'chapter_complete']);
const MAX_EVENTS = 5000;
// The dapar trainer and "לא הבנתי": the same rules as record_dapar_answer / report_unclear.
const DAPAR_QID = /^dapar-[0-9]{2}\.q[0-9]{2,3}$/;
const REPORT_REF = /^[a-z]{2,8}-[0-9]{2}(\.[a-z0-9-]{1,24})?$/;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_DAPAR = 5000;

/** Same cleaning as report_unclear: one line, no invisible or direction-flipping characters. */
function cleanNote(raw) {
  return String(raw ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F-\u009F\u00AD\u034F\u115F\u1160\u17B4\u17B5\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\u2800\u3164\uFE00-\uFE0F\uFEFF\uFFA0]/g, '')
    .replace(/[\u00A0\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/g, ' ')
    .replace(/ {2,}/g, ' ')
    .trim();
}

const newestFirst = (key) => (a, b) => (b[key] || '').localeCompare(a[key] || '') || (b.id - a.id);

/** Every report the demo admin sees: the made-up users' and the demo user's own (copies). */
function allReports(u, admin) {
  return [...(admin.reports || []), ...(u.reports || []).map((r) => ({ ...r, user_id: u.profile.id }))].map((r) => ({ ...r }));
}

function emptyDb() {
  return { v: 1, users: {}, current: null };
}

function load() {
  try {
    const db = JSON.parse(localStorage.getItem(KEY));
    if (db && db.v === 1 && db.users) return db;
  } catch { /* corrupted or blocked storage: start fresh */ }
  return emptyDb();
}

function newId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `local-${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

const nowIso = () => new Date().toISOString();
const invalid = () => new AppError('invalid', 'הנתונים לא תקינים.');
// Demo accounts see both courses, so the switcher can be tried. `demo courses` changes it.
const DEMO_COURSES = ['dapar', 'gamma'];

/** Same rule as private.clean_courses: known ids only, at least one, else null. */
function validCourses(list) {
  if (!Array.isArray(list) || list.some((id) => id != null && !APP_IDS.includes(id))) return null;
  const clean = cleanCourses(list);
  return clean.length ? clean : null;
}

export function createLocalBackend() {
  let db = load();
  const listeners = new Set();

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch (e) {
      throw new AppError('storage', 'הדפדפן חוסם שמירה מקומית (localStorage).', e);
    }
  };
  const current = () => (db.current ? db.users[db.current] || null : null);
  const session = () => {
    const u = current();
    return u ? { userId: u.profile.id, email: null } : null;
  };
  const emit = (event) => {
    const s = session();
    setTimeout(() => listeners.forEach((fn) => fn(s, event)), 0);
  };
  const requireUser = () => {
    const u = current();
    if (!u) throw new AppError('session_expired', 'לא מחובר.');
    return u;
  };
  const addEvent = (u, kind, ref, at = nowIso()) => {
    u.events.push({ id: ++u.seq, at, kind, ref });
    if (u.events.length > MAX_EVENTS) u.events.splice(0, u.events.length - MAX_EVENTS);
  };
  const findByUsername = (name) => Object.values(db.users).find((u) => u.profile.username === name) || null;
  // Report ids are unique across the whole demo database, like the SQL identity column.
  const nextReportId = () => {
    db.rseq = (db.rseq || 0) + 1;
    return db.rseq;
  };
  const dailyLimit = () => new AppError('daily_limit', DAILY_LIMIT);

  return {
    kind: 'local',
    label: 'local demo',

    async init() {
      return session();
    },

    onAuthChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    /** Demo-mode sign-in: just a username, created on first use. */
    async signInLocal(rawName) {
      const name = String(rawName || '').trim().toLowerCase();
      if (!UNAME.test(name)) {
        throw new AppError('invalid_username', 'שם משתמש: 3–20 תווים, אותיות באנגלית קטנות, ספרות או _.');
      }
      let u = findByUsername(name);
      if (!u) {
        const id = newId();
        u = {
          profile: { id, username: name, display_name: name, plan_start: todayKey(), created_at: nowIso() },
          questions: {},
          chapters: {},
          events: [],
          seq: 0,
          courses: [...DEMO_COURSES],
        };
        db.users[id] = u;
      }
      db.current = u.profile.id;
      save();
      emit('SIGNED_IN');
      return session();
    },

    async signOut() {
      db.current = null;
      save();
      emit('SIGNED_OUT');
    },

    async getProfile() {
      const u = requireUser();
      return { ...u.profile, email: null };
    },

    async updateProfile({ username, display_name, plan_start }) {
      const u = requireUser();
      const name = String(username || '').trim().toLowerCase();
      const display = String(display_name || '').trim();
      if (!UNAME.test(name) || display.length < 1 || display.length > 40 || !/^\d{4}-\d{2}-\d{2}$/.test(plan_start || '')) {
        throw invalid();
      }
      const other = findByUsername(name);
      if (other && other !== u) throw new AppError('username_taken', 'שם המשתמש הזה כבר תפוס.');
      Object.assign(u.profile, { username: name, display_name: display, plan_start });
      save();
      return { ...u.profile, email: null };
    },

    async loadProgress() {
      const u = requireUser();
      return {
        questions: Object.values(u.questions).map((r) => ({ ...r })),
        chapters: Object.values(u.chapters).map((r) => ({ ...r })),
      };
    },

    async recordAnswer(questionId, correct) {
      const u = requireUser();
      if (!QID.test(questionId) || typeof correct !== 'boolean') throw invalid();
      const now = nowIso();
      const prev = u.questions[questionId];
      const row = prev ? { ...prev } : {
        question_id: questionId,
        chapter_id: questionId.split('.')[0],
        attempts: 0, correct_count: 0, wrong_count: 0,
        last_result: null, first_solved_at: null, flagged: false, updated_at: now,
      };
      row.attempts += 1;
      if (correct) row.correct_count += 1; else row.wrong_count += 1;
      row.last_result = correct ? 'correct' : 'wrong';
      if (correct && !row.first_solved_at) row.first_solved_at = now;
      row.updated_at = now;
      u.questions[questionId] = row;
      addEvent(u, correct ? 'answer_correct' : 'answer_wrong', questionId, now);

      const chapterId = row.chapter_id;
      if (!u.chapters[chapterId]) {
        u.chapters[chapterId] = {
          chapter_id: chapterId, status: 'in_progress', started_at: now, completed_at: null, updated_at: now,
        };
        addEvent(u, 'chapter_start', chapterId, now);
      }
      save();
      return { ...row };
    },

    async setFlag(questionId, flagged) {
      const u = requireUser();
      if (!QID.test(questionId) || typeof flagged !== 'boolean') throw invalid();
      const now = nowIso();
      const row = u.questions[questionId] ? { ...u.questions[questionId] } : {
        question_id: questionId,
        chapter_id: questionId.split('.')[0],
        attempts: 0, correct_count: 0, wrong_count: 0,
        last_result: null, first_solved_at: null, flagged: false, updated_at: now,
      };
      row.flagged = flagged;
      row.updated_at = now;
      u.questions[questionId] = row;
      addEvent(u, flagged ? 'flag' : 'unflag', questionId, now);
      save();
      return { ...row };
    },

    async setChapterStatus(chapterId, status) {
      const u = requireUser();
      if (!CID.test(chapterId) || !['not_started', 'in_progress', 'completed'].includes(status)) throw invalid();
      const now = nowIso();
      const prev = u.chapters[chapterId] || null;
      if (status === 'not_started') {
        if (prev) {
          delete u.chapters[chapterId];
          addEvent(u, 'chapter_reset', chapterId, now);
        }
        save();
        return { chapter_id: chapterId, status: 'not_started' };
      }
      const row = prev ? { ...prev } : { chapter_id: chapterId, started_at: now, completed_at: null };
      row.status = status;
      row.completed_at = status === 'completed' ? (prev?.completed_at || now) : null;
      row.updated_at = now;
      u.chapters[chapterId] = row;
      if (prev?.status !== status) {
        const kind = status === 'completed' ? 'chapter_complete' : (prev ? 'chapter_reopen' : 'chapter_start');
        addEvent(u, kind, chapterId, now);
      }
      save();
      return { ...row };
    },

    async loadActivity() {
      const u = requireUser();
      const byDay = new Map();
      for (const e of u.events) {
        if (!DAY_KINDS.has(e.kind)) continue;
        const key = dayKey(new Date(e.at));
        const d = byDay.get(key) || { day: key, correct: 0, wrong: 0, chapters_completed: 0 };
        if (e.kind === 'answer_correct') d.correct += 1;
        else if (e.kind === 'answer_wrong') d.wrong += 1;
        else d.chapters_completed += 1;
        byDay.set(key, d);
      }
      const days = [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day));
      const events = u.events.slice(-30).reverse().map((e) => ({ ...e }));
      return { days, events };
    },

    async resetProgress() {
      const u = requireUser();
      u.questions = {};
      u.chapters = {};
      u.events = [];
      save();
    },

    async myCourses() {
      const u = requireUser();
      return [...(u.courses || DEMO_COURSES)];
    },

    // ---- the dapar trainer + "לא הבנתי" ----

    async loadDapar() {
      const u = requireUser();
      return { answers: [...(u.dapar || [])].reverse().slice(0, 1000).map((r) => ({ ...r })), ready: true };
    },

    async recordDaparAnswer({ questionId, mode, choice = null, correct, ms, attempt, setId = null }) {
      const u = requireUser();
      const int = Number.isInteger;
      if (!DAPAR_QID.test(questionId || '') || !['learn', 'sim'].includes(mode) || typeof correct !== 'boolean'
          || (choice != null && (!int(choice) || choice < 0 || choice > 9)) || (choice == null && correct)
          || !int(ms) || ms < 0 || ms > 600000 || !int(attempt) || attempt < 1 || attempt > 10
          || (mode === 'sim') !== Boolean(setId)) {
        throw invalid();
      }
      u.dapar = u.dapar || [];
      const since = Date.now() - DAY_MS;
      if (u.dapar.filter((r) => Date.parse(r.at) > since).length >= 1500) throw dailyLimit();
      u.dseq = (u.dseq || 0) + 1;
      const row = {
        id: u.dseq, question_id: questionId, mode, choice: choice ?? null, correct, ms, attempt, set_id: setId || null, at: nowIso(),
      };
      u.dapar.push(row);
      if (u.dapar.length > MAX_DAPAR) u.dapar.splice(0, u.dapar.length - MAX_DAPAR);
      save();
      return { ...row };
    },

    async loadReports() {
      const u = requireUser();
      return { reports: [...(u.reports || [])].sort(newestFirst('created_at')).map((r) => ({ ...r })), ready: true };
    },

    async reportUnclear(ref, rawNote = '') {
      const u = requireUser();
      if (!REPORT_REF.test(ref || '') || String(rawNote ?? '').length > 2000) throw invalid();
      const note = cleanNote(rawNote);
      if (note.length > 500) throw invalid();
      u.reports = u.reports || [];
      const now = nowIso();
      const open = u.reports.find((r) => r.ref === ref && !r.resolved_at);
      if (open) {
        open.note = note;
        open.updated_at = now;
        save();
        return { ...open };
      }
      const since = Date.now() - DAY_MS;
      if (u.reports.filter((r) => Date.parse(r.created_at) > since).length >= 30) throw dailyLimit();
      const row = { id: nextReportId(), ref, note, created_at: now, updated_at: now, resolved_at: null };
      u.reports.push(row);
      save();
      return { ...row };
    },

    /** Demo only (`demo courses gamma|dapar|both`): what a one-course account sees. */
    async setDemoCourses(list) {
      const u = requireUser();
      const clean = validCourses(list);
      if (!clean) throw invalid();
      u.courses = clean;
      save();
      return [...clean];
    },

    // ---- admin panel (demo): `demo admin` in the console turns it on ----
    // Made-up users (gamma.demo emails, one example.com test account), the same rules as admin_set_access.

    async isAdmin() {
      return Boolean(db.admin && current());
    },

    async setDemoAdmin(on) {
      const u = requireUser();
      if (!on) {
        db.admin = null;
        save();
        return;
      }
      const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
      const me = `${u.profile.username}@gamma.demo`;
      db.admin = {
        allowed: [
          { email: me, note: 'owner', added_at: ago(60 * 24 * 3), courses: [...(u.courses || DEMO_COURSES)] },
          { email: 'dana.k@gamma.demo', note: 'חברה מהכיתה', added_at: ago(60 * 24 * 2), courses: ['gamma'] },
          { email: 'itay.r@gamma.demo', note: 'itay', added_at: ago(60 * 24 * 2), courses: ['gamma'] },
          { email: 'noa.b@gamma.demo', note: 'דפ"ר בלבד', added_at: ago(60 * 5), courses: ['dapar'] },
          { email: 'gamma.test1@example.com', note: 'test account', added_at: ago(60 * 24 * 2), courses: ['gamma'] },
        ],
        accounts: [
          { email: me, id: u.profile.id, username: u.profile.username, display_name: u.profile.display_name, created_at: ago(60 * 24 * 3), last_sign_in_at: ago(3), last_activity_at: ago(4), answers: 41, solved: 22, chapters_done: 1, active_days_7: 3, is_admin: true },
          { email: 'dana.k@gamma.demo', id: 'demo-dana', username: 'dana_k', display_name: 'דנה', created_at: ago(60 * 24 * 2), last_sign_in_at: ago(30), last_activity_at: ago(9), answers: 17, solved: 11, chapters_done: 0, active_days_7: 2, is_admin: false },
          { email: 'itay.r@gamma.demo', id: 'demo-itay', username: 'itay_r', display_name: 'איתי', created_at: ago(60 * 24 * 2), last_sign_in_at: ago(60 * 26), last_activity_at: null, answers: 0, solved: 0, chapters_done: 0, active_days_7: 0, is_admin: false },
          { email: 'gamma.test1@example.com', id: 'demo-test', username: 'gamma_test1', display_name: 'gamma_test1', created_at: ago(60 * 24 * 2), last_sign_in_at: ago(60 * 20), last_activity_at: ago(60 * 20), answers: 2, solved: 1, chapters_done: 0, active_days_7: 1, is_admin: false },
          { email: 'stranger@gamma.demo', id: 'demo-x', username: 'xx_hacker', display_name: 'xx_hacker', created_at: ago(60 * 24), last_sign_in_at: ago(60 * 23), last_activity_at: ago(60 * 23), answers: 3, solved: 1, chapters_done: 0, active_days_7: 1, is_admin: false },
        ],
        log: [{ at: ago(60 * 22), action: 'remove', email: 'stranger@gamma.demo', note: 'link leaked', courses: ['gamma'] }],
        // "לא הבנתי" from the made-up users. The demo user's own reports (u.reports) join them in adminReports.
        reports: [
          { id: nextReportId(), user_id: 'demo-dana', ref: 'net-03.q02', note: 'לא הבנתי למה התשובה היא סוויץ\' ולא ראוטר', created_at: ago(40), updated_at: ago(40), resolved_at: null },
          { id: nextReportId(), user_id: 'demo-test', ref: 'net-01.q04', note: '', created_at: ago(60 * 20), updated_at: ago(60 * 20), resolved_at: null },
          { id: nextReportId(), user_id: 'demo-dana', ref: 'net-02.q01', note: 'ההסבר על השכבות קצר מדי', created_at: ago(60 * 30), updated_at: ago(60 * 30), resolved_at: ago(60 * 26) },
        ],
      };
      save();
    },

    async adminOverview() {
      const u = requireUser();
      const a = db.admin;
      if (!a) throw new AppError('forbidden', 'אין הרשאה לפעולה הזו.');
      const emails = [...new Set([...a.allowed.map((x) => x.email), ...a.accounts.map((x) => x.email)])].sort();
      const reports = allReports(u, a);
      const users = emails.map((email) => {
        const allow = a.allowed.find((x) => x.email === email) || null;
        const acc = a.accounts.find((x) => x.email === email) || null;
        const mine = acc?.id === u.profile.id;
        const dapar = mine ? (u.dapar || []) : [];
        return {
          email,
          allowed: Boolean(allow),
          note: allow?.note ?? a.log.find((l) => l.email === email && l.note)?.note ?? null,
          courses: (mine && allow ? u.courses : allow?.courses) ?? a.log.find((l) => l.email === email && l.courses)?.courses ?? null,
          added_at: allow?.added_at || null,
          user_id: acc?.id || null,
          username: acc?.username || null,
          display_name: acc?.display_name || null,
          signed_up_at: acc?.created_at || null,
          last_sign_in_at: acc?.last_sign_in_at || null,
          last_activity_at: acc?.last_activity_at || null,
          answers: acc?.answers || 0,
          solved: acc?.solved || 0,
          chapters_done: acc?.chapters_done || 0,
          active_days_7: acc?.active_days_7 || 0,
          dapar_answers: dapar.length,
          dapar_correct: dapar.filter((r) => r.correct).length,
          open_reports: acc ? reports.filter((r) => r.user_id === acc.id && !r.resolved_at).length : 0,
          is_admin: Boolean(acc?.is_admin),
          is_me: acc?.id === u.profile.id,
        };
      });
      return { users, log: a.log.slice(0, 40), now: nowIso() };
    },

    async adminReports(includeResolved = false) {
      const u = requireUser();
      const a = db.admin;
      if (!a) throw new AppError('forbidden', 'אין הרשאה לפעולה הזו.');
      return allReports(u, a)
        .filter((r) => includeResolved || !r.resolved_at)
        .sort(newestFirst('created_at'))
        .slice(0, 300)
        .map((r) => {
          const acc = a.accounts.find((x) => x.id === r.user_id);
          return { ...r, username: acc?.username ?? null, display_name: acc?.display_name ?? null };
        });
    },

    async adminResolveReports(ids, resolved = true) {
      const u = requireUser();
      const a = db.admin;
      if (!a) throw new AppError('forbidden', 'אין הרשאה לפעולה הזו.');
      if (!Array.isArray(ids) || ids.length < 1 || ids.length > 300 || typeof resolved !== 'boolean') throw invalid();
      // The live rows: own reports live on the user, the made-up ones on db.admin.
      const rows = [
        ...(a.reports || []).map((row) => ({ row, owner: row.user_id })),
        ...(u.reports || []).map((row) => ({ row, owner: u.profile.id })),
      ];
      const hit = rows.filter((x) => ids.includes(x.row.id));
      // Like the unique index: opening one again while a newer open one exists fails, and nothing changes.
      if (!resolved && hit.some((x) => x.row.resolved_at
          && rows.some((o) => o !== x && !o.row.resolved_at && o.owner === x.owner && o.row.ref === x.row.ref))) {
        throw new AppError('report_open', 'למשתמש הזה כבר יש דיווח פתוח על אותו מקום, אז אי אפשר לפתוח את הישן שוב.');
      }
      const now = nowIso();
      for (const { row } of hit) row.resolved_at = resolved ? (row.resolved_at || now) : null;
      save();
      return { changed: hit.length, resolved };
    },

    async adminSetAccess(rawEmail, allowed, rawNote = null, rawCourses = null) {
      requireUser();
      const a = db.admin;
      if (!a) throw new AppError('forbidden', 'אין הרשאה לפעולה הזו.');
      const email = String(rawEmail || '').trim().toLowerCase();
      const note = String(rawNote || '').trim() || null;
      const courses = rawCourses == null ? null : validCourses(rawCourses);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254 || typeof allowed !== 'boolean' || (note && note.length > 60)
          || (rawCourses != null && !courses)) {
        throw invalid();
      }
      const had = a.allowed.find((x) => x.email === email);
      const acc = a.accounts.find((x) => x.email === email);
      let action;
      let logNote = note;
      let logCourses;
      if (allowed) {
        if (had) {
          if (note) had.note = note;
          save();
          return { email, allowed: true, changed: false };
        }
        action = acc ? 'restore' : 'add';
        logNote = note ?? a.log.find((l) => l.email === email && l.note)?.note ?? null;
        logCourses = courses ?? validCourses(a.log.find((l) => l.email === email && l.courses)?.courses) ?? ['gamma'];
        a.allowed.push({ email, note: logNote, added_at: nowIso(), courses: logCourses });
      } else {
        if (acc?.is_admin) throw new AppError('admin_protected', 'אי אפשר להרחיק מנהל מהפאנל (גם לא את עצמך). אם באמת צריך, עושים את זה ב-SQL Editor.');
        if (!had) return { email, allowed: false, changed: false };
        action = 'remove';
        logNote = had.note;
        logCourses = had.courses;
        a.allowed = a.allowed.filter((x) => x !== had);
      }
      a.log.unshift({ at: nowIso(), action, email, note: logNote, courses: logCourses });
      save();
      return { email, allowed, changed: true, action, courses: logCourses };
    },

    async adminSetCourses(rawEmail, rawCourses) {
      const u = requireUser();
      const a = db.admin;
      if (!a) throw new AppError('forbidden', 'אין הרשאה לפעולה הזו.');
      const email = String(rawEmail || '').trim().toLowerCase();
      const courses = validCourses(rawCourses);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254 || !courses) throw invalid();
      const allow = a.allowed.find((x) => x.email === email);
      if (!allow) throw new AppError('not_on_list', 'המייל הזה כבר לא ברשימת המורשים. רענן את הרשימה.');
      const mine = a.accounts.find((x) => x.email === email)?.id === u.profile.id;
      const before = mine ? (u.courses || DEMO_COURSES) : allow.courses;
      const changed = JSON.stringify(before) !== JSON.stringify(courses);
      allow.courses = courses;
      if (mine) u.courses = [...courses];
      if (changed) a.log.unshift({ at: nowIso(), action: 'courses', email, note: null, courses });
      save();
      return { email, courses, changed };
    },

    /**
     * Demo only: fills ~6 weeks of believable history so the dashboard can be
     * seen with data. Deterministic (fixed seed), so screenshots are repeatable.
     */
    async seedDemo(questionIds, chapterIds) {
      const u = requireUser();
      let seed = 1337;
      const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
      u.questions = {};
      u.chapters = {};
      u.events = [];
      u.seq = 0;
      const today = todayKey();
      u.profile.plan_start = addDays(today, -42);
      const at = (key, hour) => new Date(`${key}T${String(hour).padStart(2, '0')}:${String(Math.floor(rnd() * 60)).padStart(2, '0')}:00+02:00`).toISOString();

      let qi = 0;
      for (let back = 41; back >= 0; back--) {
        const key = addDays(today, -back);
        const active = back <= 4 || rnd() < 0.55; // last 5 days always active = a live streak
        if (!active) continue;
        const n = 1 + Math.floor(rnd() * 5);
        for (let k = 0; k < n && qi < questionIds.length; k++) {
          const qid = questionIds[qi];
          const correct = rnd() < 0.72;
          const stamp = at(key, 17 + Math.floor(rnd() * 5));
          const row = u.questions[qid] || {
            question_id: qid, chapter_id: qid.split('.')[0], attempts: 0, correct_count: 0, wrong_count: 0,
            last_result: null, first_solved_at: null, flagged: false, updated_at: stamp,
          };
          row.attempts += 1;
          if (correct) row.correct_count += 1; else row.wrong_count += 1;
          row.last_result = correct ? 'correct' : 'wrong';
          if (correct && !row.first_solved_at) row.first_solved_at = stamp;
          row.updated_at = stamp;
          if (rnd() < 0.15) row.flagged = true;
          u.questions[qid] = row;
          if (!u.chapters[row.chapter_id]) {
            u.chapters[row.chapter_id] = {
              chapter_id: row.chapter_id, status: 'in_progress', started_at: stamp, completed_at: null, updated_at: stamp,
            };
            addEvent(u, 'chapter_start', row.chapter_id, stamp);
          }
          addEvent(u, correct ? 'answer_correct' : 'answer_wrong', qid, stamp);
          if (correct || rnd() < 0.5) qi++; // a wrong answer is sometimes retried
        }
      }
      // Complete the earliest started chapters of each track so the pace widget has data.
      for (const cid of chapterIds) {
        const row = u.chapters[cid];
        if (!row) continue;
        row.status = 'completed';
        row.completed_at = row.updated_at;
        addEvent(u, 'chapter_complete', cid, row.updated_at);
      }
      u.events.sort((a, b) => a.at.localeCompare(b.at));
      u.events.forEach((e, i) => { e.id = i + 1; });
      u.seq = u.events.length;
      save();
    },
  };
}
