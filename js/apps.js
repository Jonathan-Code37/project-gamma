/**
 * The courses a user can be given (public.allowed_emails.courses in the
 * database). Each one is a separate "app" with its own look: Gamma is the
 * arcade terminal (networks + assembly), dapar is the paper training file.
 *
 * Which ones a user sees comes from the server (public.my_courses). That only
 * decides what the site shows: the content itself is public in the repo.
 * Adding a course: here, plus the check and private.clean_courses() in schema.sql.
 */
export const APPS = {
  gamma: { id: 'gamma', title: 'קורס גמא', short: 'גמא', hint: 'רשתות ואסמבלי', href: '#/' },
  dapar: { id: 'dapar', title: 'אימון דפ"ר', short: 'דפ"ר', hint: 'הכנה למבחן הדפ"ר', href: '#/dapar' },
};

/** Fixed display order. The database keeps lists sorted alphabetically. */
export const APP_IDS = ['gamma', 'dapar'];

/** Known ids only, no duplicates, sorted like the database does. */
export function cleanCourses(list) {
  return [...new Set((Array.isArray(list) ? list : []).filter((id) => APP_IDS.includes(id)))].sort();
}

/** Which app the hash belongs to: #/dapar... is dapar, everything else is Gamma. */
export function appOfHash(hash) {
  return /^#\/dapar(?:[/?]|$)/.test(hash || '') ? 'dapar' : 'gamma';
}

// The last app this device used. Only picks which boot screen to show (no
// flash of the arcade terminal before the dapar screen), never who sees what.
const LAST_KEY = 'gamma.app';

export function lastApp() {
  try {
    return localStorage.getItem(LAST_KEY) === 'dapar' ? 'dapar' : 'gamma';
  } catch {
    return 'gamma';
  }
}

export function rememberApp(app) {
  try {
    localStorage.setItem(LAST_KEY, app);
  } catch { /* storage blocked: the boot screen just defaults to Gamma */ }
}
