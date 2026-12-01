/**
 * Local demo backend: the same interface as the Supabase backend, stored in
 * localStorage. Used when js/config.js has no Supabase keys (or ?local=1 on
 * localhost). It mirrors the rules of the SQL functions in supabase/schema.sql
 * so the UI behaves identically in both modes.
 *
 * Nothing here is private or synced: it is a preview / development mode.
 */
import { dayKey, todayKey, addDays } from '../util/dates.js';
import { AppError } from './errors.js';

const KEY = 'gamma.local.v1';
const QID = /^[a-z]{2,8}-[0-9]{2}\.q[0-9]{2,3}$/;
const CID = /^[a-z]{2,8}-[0-9]{2}$/;
const UNAME = /^[a-z0-9_]{3,20}$/;
const DAY_KINDS = new Set(['answer_correct', 'answer_wrong', 'chapter_complete']);
const MAX_EVENTS = 5000;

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
