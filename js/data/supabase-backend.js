/**
 * Supabase backend. Reads go straight to the tables (RLS returns only the
 * signed-in user's rows); every write goes through an RPC function from
 * supabase/schema.sql. Needs vendor/supabase.js (UMD build -> window.supabase).
 */
import { AppError, ACCOUNT_REMOVED, mapAuthError, mapDbError } from './errors.js';

const PROFILE_COLS = 'id, username, display_name, plan_start, created_at';
const QUESTION_COLS = 'question_id, chapter_id, attempts, correct_count, wrong_count, last_result, first_solved_at, flagged, updated_at';
const CHAPTER_COLS = 'chapter_id, status, started_at, completed_at, updated_at';

/** Where email links (confirm / reset password) should send the user back. */
function appUrl() {
  return `${location.origin}${location.pathname}`;
}

export function createSupabaseBackend(url, anonKey) {
  if (!window.supabase?.createClient) {
    throw new AppError('vendor_missing', 'הספרייה של Supabase לא נטענה (vendor/supabase.js).');
  }
  const client = window.supabase.createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'gamma.auth',
    },
  });

  let session = null;
  const listeners = new Set();
  const info = (s) => (s ? { userId: s.user.id, email: s.user.email || null } : null);

  client.auth.onAuthStateChange((event, s) => {
    session = s;
    // Supabase warns against calling the client inside this callback (it can
    // deadlock on the auth lock), so listeners run on the next tick.
    setTimeout(() => listeners.forEach((fn) => fn(info(s), event)), 0);
  });

  const uid = () => {
    const id = session?.user?.id;
    if (!id) throw new AppError('session_expired', 'החיבור פג. התחבר מחדש.');
    return id;
  };

  async function rpc(name, args) {
    const { data, error } = await client.rpc(name, args);
    if (error) throw mapDbError(error);
    return data;
  }

  async function select(query) {
    const { data, error } = await query;
    if (error) throw mapDbError(error);
    return data;
  }

  return {
    kind: 'supabase',
    label: 'supabase',

    async init() {
      const { data, error } = await client.auth.getSession();
      if (error) console.warn('[auth] getSession', error);
      session = data?.session || null;
      // Tokens from an email link arrive in the URL hash; our router owns the
      // hash, so make sure they are gone once Supabase has read them.
      if (/access_token=|error_description=|type=recovery/.test(location.hash)) {
        history.replaceState(null, '', `${location.pathname}${location.search}#/`);
      }
      return info(session);
    },

    onAuthChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    async signUp({ email, password, username }) {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { data: { username, display_name: username }, emailRedirectTo: appUrl() },
      });
      if (error) throw mapAuthError(error);
      return { needsConfirmation: !data.session };
    },

    async signIn({ email, password }) {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw mapAuthError(error);
    },

    async signOut() {
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error) console.warn('[auth] signOut', error);
    },

    async requestPasswordReset(email) {
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: appUrl() });
      if (error) throw mapAuthError(error);
    },

    async updatePassword(password) {
      const { error } = await client.auth.updateUser({ password });
      if (error) throw mapAuthError(error);
    },

    async getProfile() {
      const id = uid();
      const row = await select(client.from('profiles').select(PROFILE_COLS).eq('id', id).maybeSingle());
      // RLS hides the profile when the email was removed from the allowlist. (A truly
      // missing profile is filled in by re-running supabase/schema.sql.)
      if (!row) throw new AppError('account_removed', ACCOUNT_REMOVED);
      return { ...row, email: session?.user?.email || null };
    },

    async updateProfile({ username, display_name, plan_start }) {
      const row = await rpc('update_profile', {
        p_username: username, p_display_name: display_name, p_plan_start: plan_start,
      });
      return { ...row, email: session?.user?.email || null };
    },

    async loadProgress() {
      uid();
      const [questions, chapters] = await Promise.all([
        select(client.from('question_progress').select(QUESTION_COLS)),
        select(client.from('chapter_progress').select(CHAPTER_COLS)),
      ]);
      return { questions, chapters };
    },

    recordAnswer(questionId, correct) {
      return rpc('record_answer', { p_question_id: questionId, p_correct: correct });
    },

    setFlag(questionId, flagged) {
      return rpc('set_flag', { p_question_id: questionId, p_flagged: flagged });
    },

    setChapterStatus(chapterId, status) {
      return rpc('set_chapter_status', { p_chapter_id: chapterId, p_status: status });
    },

    async loadActivity() {
      uid();
      const [days, events] = await Promise.all([
        select(client.from('activity_days').select('day, correct, wrong, chapters_completed').order('day')),
        select(client.from('activity_events').select('id, at, kind, ref').order('at', { ascending: false }).limit(30)),
      ]);
      return {
        days: days.map((d) => ({
          day: d.day,
          correct: Number(d.correct) || 0,
          wrong: Number(d.wrong) || 0,
          chapters_completed: Number(d.chapters_completed) || 0,
        })),
        events,
      };
    },

    async resetProgress() {
      await rpc('reset_my_progress', {});
    },

    /** Courses this account sees. Before schema.sql had my_courses, everyone saw Gamma. */
    async myCourses() {
      uid();
      const { data, error } = await client.rpc('my_courses');
      if (error) {
        if (['PGRST202', '42883'].includes(String(error.code))) return ['gamma'];
        throw mapDbError(error);
      }
      return Array.isArray(data) ? data : [];
    },

    // ---- admin panel: every call is checked again on the server ----

    /** Never throws: false also when the schema has no admin functions yet. */
    async isAdmin() {
      if (!session) return false;
      const { data, error } = await client.rpc('am_i_admin');
      if (error) {
        console.warn('[admin] am_i_admin', error);
        return false;
      }
      return data === true;
    },

    adminOverview() {
      return rpc('admin_overview', {});
    },

    /** courses: only for an invite. Left out, a restore brings back the old list and a new email gets Gamma. */
    adminSetAccess(email, allowed, note = null, courses = null) {
      const args = { p_email: email, p_allowed: allowed, p_note: note };
      if (courses) args.p_courses = courses;
      return rpc('admin_set_access', args);
    },

    adminSetCourses(email, courses) {
      return rpc('admin_set_courses', { p_email: email, p_courses: courses });
    },
  };
}
