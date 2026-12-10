/**
 * Error translation: every failure the user can see ends up as a short Hebrew
 * sentence that says what to do next. Technical details go to the browser console.
 */
import { MIN_PASSWORD } from '../config.js';

export class AppError extends Error {
  constructor(code, userMessage, cause) {
    super(userMessage);
    this.name = 'AppError';
    this.code = code;
    this.userMessage = userMessage;
    this.cause = cause;
  }
}

const NETWORK = 'אין חיבור לשרת. בדוק את האינטרנט ונסה שוב.';
/** The spam guard in schema.sql (error 54000); the local demo uses the same words. */
export const DAILY_LIMIT = 'הגעת למגבלת הפעולות היומית. ההתקדמות עד עכשיו שמורה. נסה שוב מחר.';
/** Shown when the email was removed from the allowlist (RLS hides everything, writes fail). */
export const ACCOUNT_REMOVED = 'לחשבון הזה כבר אין גישה לאתר. אם זו טעות, פנה למי שהזמין אותך.';

/** Hint shown next to every new-password field. */
export const PASSWORD_HINT = `לפחות ${MIN_PASSWORD} תווים, עם אותיות באנגלית וספרות`;
const PW_LENGTH = `הסיסמה צריכה לפחות ${MIN_PASSWORD} תווים.`;
const PW_CHARS = 'הסיסמה צריכה לכלול גם אותיות באנגלית וגם ספרות.';

/**
 * Same rule as Supabase Auth (min length + "Letters and digits"), checked in the
 * browser first so the user gets the reason before a round trip. Returns the
 * problem in Hebrew, or null when the password is acceptable.
 */
export function passwordProblem(pw) {
  if (String(pw).length < MIN_PASSWORD) return PW_LENGTH;
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return PW_CHARS;
  return null;
}

function isNetwork(error) {
  const msg = String(error?.message || '');
  return error instanceof TypeError || /failed to fetch|networkerror|load failed|network request failed/i.test(msg);
}

export function toUserMessage(error) {
  if (error?.userMessage) return error.userMessage;
  if (isNetwork(error)) return NETWORK;
  return 'משהו השתבש. נסה שוב.';
}

/** Supabase Auth errors (sign up, sign in, reset password). */
export function mapAuthError(error) {
  const code = String(error?.code || '');
  const msg = String(error?.message || '');
  const status = error?.status;
  const make = (c, text) => new AppError(c, text, error);

  if (code === 'invalid_credentials' || /invalid login credentials/i.test(msg)) {
    return make('invalid_credentials', 'אימייל או סיסמה שגויים.');
  }
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(msg)) {
    return make('email_not_confirmed', 'צריך לאשר את המייל קודם. חפש את הודעת האישור בתיבת הדואר.');
  }
  if (code === 'user_already_exists' || /already registered|already exists/i.test(msg)) {
    return make('user_already_exists', 'כבר יש משתמש עם המייל הזה. נסה להתחבר.');
  }
  if (code === 'weak_password' || /password should|password is too/i.test(msg)) {
    const reasons = Array.isArray(error?.reasons) ? error.reasons : [];
    if (reasons.includes('pwned')) return make('weak_password', 'הסיסמה הזו הופיעה בדליפות מידע. בחר סיסמה אחרת.');
    if (reasons.includes('characters') || /contain|character/i.test(msg)) return make('weak_password', PW_CHARS);
    return make('weak_password', PW_LENGTH);
  }
  // The allowlist trigger in schema.sql. Current GoTrue passes the trigger's own
  // message through (500, code P0001, "...not on the allowlist"); older versions
  // answered with the generic "Database error saving new user".
  if (/allowlist/i.test(msg) || code === 'P0001' || code === 'unexpected_failure'
      || /database error saving new user/i.test(msg)) {
    return make('not_allowed', 'המייל הזה לא ברשימת המורשים. בקש ממנהל האתר להוסיף אותו, ואז נסה שוב.');
  }
  if (code.startsWith('over_') || status === 429 || /rate limit/i.test(msg)) {
    return make('rate_limited', 'יותר מדי ניסיונות. חכה כמה דקות ונסה שוב.');
  }
  if (code === 'email_address_invalid' || /email address .* is invalid|invalid email/i.test(msg)) {
    return make('email_invalid', 'כתובת המייל לא תקינה.');
  }
  if (code === 'signup_disabled' || /signups not allowed/i.test(msg)) {
    return make('signup_disabled', 'ההרשמה כבויה בהגדרות של Supabase.');
  }
  if (code === 'same_password') return make('same_password', 'הסיסמה החדשה זהה לישנה.');
  if (isNetwork(error) || status === 0) return make('network', NETWORK);
  return make(code || 'auth_error', 'הפעולה נכשלה. נסה שוב.');
}

/** PostgREST / database errors (reads and the write functions). */
export function mapDbError(error) {
  const code = String(error?.code || '');
  const msg = String(error?.message || '');
  const make = (c, text) => new AppError(c, text, error);

  if (code === '23505' && /open report/i.test(msg)) {
    return make('report_open', 'למשתמש הזה כבר יש דיווח פתוח על אותו מקום, אז אי אפשר לפתוח את הישן שוב.');
  }
  if (code === '23505') return make('username_taken', 'שם המשתמש הזה כבר תפוס.');
  if (code === '22023' && /display name/i.test(msg)) {
    return make('invalid', 'שם התצוגה לא תקין: צריך 1–40 תווים גלויים (תווים בלתי נראים מוסרים).');
  }
  if (code === '22023') return make('invalid', 'הנתונים לא תקינים.');
  if (code === '54000') return make('daily_limit', DAILY_LIMIT);
  if (code === '28000' || code === 'PGRST301' || code === 'PGRST303' || /jwt/i.test(msg)) {
    return make('session_expired', 'החיבור פג. התחבר מחדש.');
  }
  if (code === '42501' && /account removed/i.test(msg)) return make('account_removed', ACCOUNT_REMOVED);
  if (code === '42501' && /cannot remove an admin/i.test(msg)) {
    return make('admin_protected', 'אי אפשר להרחיק מנהל מהפאנל (גם לא את עצמך). אם באמת צריך, עושים את זה ב-SQL Editor.');
  }
  if (code === '42501') return make('forbidden', 'אין הרשאה לפעולה הזו.');
  if (code === 'P0002' && /allowlist/i.test(msg)) {
    return make('not_on_list', 'המייל הזה כבר לא ברשימת המורשים. רענן את הרשימה.');
  }
  if (code === '42P01' || code === '42883' || code === 'PGRST202' || code === 'PGRST205') {
    return make('schema_missing', 'מסד הנתונים עוד לא הוגדר: צריך להריץ את supabase/schema.sql.');
  }
  if (isNetwork(error)) return make('network', NETWORK);
  return make(code || 'db_error', 'השמירה נכשלה. נסה שוב.');
}
