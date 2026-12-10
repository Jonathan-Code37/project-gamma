/**
 * App state: who is signed in, their profile and progress, and the actions that
 * change them. Views read `store` and re-render on the events emitted here:
 *   'auth'      signed in / out (data already loaded when it fires)
 *   'data'      full reload finished
 *   'progress'  a question or chapter changed   { questionId?, chapterId? }
 *   'activity'  streak / heatmap / log refreshed from the backend
 *   'profile'   profile saved
 *   'recovery'  came back from a password-reset email link
 *   'courses'   the admin changed his own course list from the panel
 *   'dapar'     a dapar answer was saved, or the dapar answers were (re)loaded
 *   'reports'   a "לא הבנתי" report was sent, or the list was reloaded
 */
import { createBackend } from './data/backend.js';
import { loadAllChapters } from './content/loader.js';
import { cleanCourses } from './apps.js';

export const store = {
  backend: null,
  session: null, // { userId, email } | null
  profile: null,
  questions: new Map(), // question_id -> row
  chapters: new Map(), // chapter_id  -> row
  days: [], // [{ day, correct, wrong, chapters_completed }]
  events: [], // newest first
  content: null, // Map chapter_id -> parsed chapter (public content; XP needs the question types)
  ready: false,
  recovery: false,
  dataError: null,
  // Only decides whether the panel is shown. The server checks every admin call itself.
  isAdmin: false,
  // Courses this account sees (['gamma'], ['dapar'] or both), from public.my_courses.
  // null = not loaded (signed out, or the load failed and the screen shows why).
  courses: null,
  // The dapar trainer's answers, newest first (public.dapar_answers). ready = false:
  // saving is not available (schema.sql not re-run yet, or the load failed: error).
  dapar: emptyDapar(),
  // Own "לא הבנתי" reports, newest first. ready = false: the button stays hidden.
  reports: { list: [], ready: false },
};

function emptyDapar() {
  return { answers: [], ready: false, loaded: false, error: null };
}

/** A load result from the backend -> store.dapar. null = this account has no dapar course. */
function daparFrom(result) {
  if (!result) return emptyDapar();
  return { answers: result.answers || [], ready: Boolean(result.ready), loaded: true, error: result.error || null };
}

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(type, detail = {}) {
  for (const fn of [...listeners]) {
    try {
      fn(type, detail);
    } catch (e) {
      console.error('[store listener]', e);
    }
  }
}

export const isSignedIn = () => Boolean(store.session);

/** True when this account was given the course (see js/apps.js). */
export const hasCourse = (id) => Boolean(store.courses?.includes(id));

/** More than one course: the course switcher is shown. */
export const hasManyCourses = () => (store.courses?.length || 0) > 1;

export async function initStore() {
  store.backend = createBackend();
  store.backend.onAuthChange(onAuthChange); // before init(): never miss PASSWORD_RECOVERY
  store.session = await store.backend.init();
  if (store.session) await safeLoad();
  store.ready = true;
}

async function onAuthChange(session, event) {
  if (event === 'PASSWORD_RECOVERY') {
    store.recovery = true;
    emit('recovery');
  }
  if (!store.ready) return; // initStore() is still deciding; it uses init()'s answer
  const before = store.session?.userId || null;
  const after = session?.userId || null;
  store.session = session;
  if (before === after) return; // token refresh, tab refocus, etc.
  clearUserData();
  if (after) await safeLoad();
  emit('auth', { event, signedIn: Boolean(after) });
}

function clearUserData() {
  store.profile = null;
  store.questions = new Map();
  store.chapters = new Map();
  store.days = [];
  store.events = [];
  store.dataError = null;
  store.isAdmin = false;
  store.courses = null;
  store.dapar = emptyDapar();
  store.reports = { list: [], ready: false };
}

async function safeLoad() {
  // isAdmin() never throws, so it runs even when the progress load fails.
  const admin = store.backend.isAdmin ? store.backend.isAdmin() : Promise.resolve(false);
  try {
    await loadUserData();
  } catch (e) {
    console.error('[store] load failed', e);
    store.dataError = e;
  }
  store.isAdmin = await admin;
}

export async function loadUserData() {
  const b = store.backend;
  // Gamma's content loads in parallel (cached, never rejects: a missing chapter is
  // empty), and only for accounts that have Gamma: the XP needs the question types.
  const coursesP = b.myCourses();
  const contentP = coursesP
    .then((list) => (cleanCourses(list).includes('gamma') ? loadAllChapters() : null))
    .catch(() => null);
  // The dapar answers (dapar accounts only) and the own reports never fail the whole
  // load: until schema.sql has their tables, the backend answers { ready: false }.
  const daparP = coursesP
    .then((list) => (cleanCourses(list).includes('dapar') ? b.loadDapar() : null))
    .catch((error) => ({ answers: [], ready: false, error }));
  const reportsP = b.loadReports().catch((error) => ({ reports: [], ready: false, error }));
  const [profile, progress, activity, courses, content, dapar, reports] = await Promise.all([
    b.getProfile(), b.loadProgress(), b.loadActivity(), coursesP, contentP, daparP, reportsP,
  ]);
  store.content = content;
  store.courses = cleanCourses(courses);
  store.dapar = daparFrom(dapar);
  store.reports = { list: reports.reports || [], ready: Boolean(reports.ready) };
  if (dapar?.error) console.warn('[store] dapar answers', dapar.error);
  if (reports.error) console.warn('[store] reports', reports.error);
  store.profile = profile;
  store.questions = new Map(progress.questions.map((r) => [r.question_id, r]));
  store.chapters = new Map(progress.chapters.map((r) => [r.chapter_id, r]));
  store.days = activity.days;
  store.events = activity.events;
  store.dataError = null;
  emit('data');
}

let refreshTimer = null;
function scheduleActivityRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(async () => {
    if (!store.session) return;
    try {
      const a = await store.backend.loadActivity();
      store.days = a.days;
      store.events = a.events;
      emit('activity');
    } catch (e) {
      console.warn('[store] activity refresh failed', e);
    }
  }, 350);
}

function markChapterStarted(chapterId, at) {
  if (!store.chapters.has(chapterId)) {
    store.chapters.set(chapterId, {
      chapter_id: chapterId, status: 'in_progress', started_at: at, completed_at: null, updated_at: at,
    });
  }
}

export async function recordAnswer(questionId, correct) {
  const row = await store.backend.recordAnswer(questionId, correct);
  store.questions.set(row.question_id, row);
  markChapterStarted(row.chapter_id, row.updated_at);
  emit('progress', { questionId, chapterId: row.chapter_id });
  scheduleActivityRefresh();
  return row;
}

export async function setFlag(questionId, flagged) {
  const row = await store.backend.setFlag(questionId, flagged);
  store.questions.set(row.question_id, row);
  emit('progress', { questionId, chapterId: row.chapter_id });
  scheduleActivityRefresh();
  return row;
}

export async function setChapterStatus(chapterId, status) {
  const row = await store.backend.setChapterStatus(chapterId, status);
  if (row.status === 'not_started') store.chapters.delete(chapterId);
  else store.chapters.set(chapterId, row);
  emit('progress', { chapterId });
  scheduleActivityRefresh();
  return row;
}

export async function updateProfile(fields) {
  store.profile = await store.backend.updateProfile(fields);
  emit('profile');
  return store.profile;
}

export async function resetProgress() {
  await store.backend.resetProgress();
  store.questions = new Map();
  store.chapters = new Map();
  store.days = [];
  store.events = [];
  emit('progress', { reset: true });
  emit('activity');
}

/** After the admin changed his own courses in the panel: the switcher follows at once. */
export function setMyCourses(list) {
  store.courses = cleanCourses(list);
  emit('courses');
  if (store.courses.includes('gamma') && !store.content) {
    loadAllChapters().then((content) => {
      store.content = content;
      emit('data');
    });
  }
  if (store.courses.includes('dapar') && !store.dapar.loaded) {
    store.backend.loadDapar()
      .catch((error) => ({ answers: [], ready: false, error }))
      .then((result) => {
        store.dapar = daparFrom(result);
        emit('dapar', {});
      });
  }
}

// ---- the dapar trainer ----

/**
 * Saves one answer: { questionId, mode: 'learn'|'sim', choice (index in the
 * content file, null = time ran out), correct, ms, attempt, setId (sim only) }.
 */
export async function recordDaparAnswer(answer) {
  const row = await store.backend.recordDaparAnswer(answer);
  store.dapar.answers.unshift(row);
  emit('dapar', { questionId: row.question_id });
  return row;
}

// ---- "לא הבנתי" ----

/** Sends (or updates) a report. ref: a question id, or "dapar-01.lesson-types". */
export async function reportUnclear(ref, note = '') {
  const row = await store.backend.reportUnclear(ref, note);
  store.reports.list = [row, ...store.reports.list.filter((r) => r.id !== row.id)];
  emit('reports', { ref });
  return row;
}

/** The newest report on ref (an open one is always the newest), or null. */
export function reportFor(ref) {
  return store.reports.list.find((r) => r.ref === ref) || null;
}

/** After the admin handled reports in the panel: his own buttons follow. */
export async function refreshReports() {
  try {
    const r = await store.backend.loadReports();
    store.reports = { list: r.reports || [], ready: Boolean(r.ready) };
    emit('reports', {});
  } catch (e) {
    console.warn('[store] reports refresh failed', e);
  }
}

export async function signOut() {
  await store.backend.signOut();
}
