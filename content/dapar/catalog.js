/**
 * אימון דפ"ר: the sections of the dapar trainer, in the order they are built.
 * Plain data, like content/catalog.js.
 *
 * RULES
 * - Section ids ("dapar-01") are permanent: progress will be keyed by them.
 * - Questions are original. Real dapar questions are not published, and prep
 *   books are copyrighted: the official "מתגייסים" site is used for the format only.
 * - `ready: false` = shown as "בקרוב" (coming soon), not clickable yet.
 * - `ready: true` needs content/dapar/<id>.js (SECTION, LESSON, QUESTIONS; see
 *   dapar-01.js), which tools/check.mjs validates.
 */
export const DAPAR_SECTIONS = [
  {
    id: 'dapar-01',
    num: 1,
    title: 'אנלוגיות מילוליות',
    blurb: 'הסברים מאפס ושיטות לפתרון קל ומהיר.',
    ready: true,
  },
  {
    id: 'dapar-02',
    num: 2,
    title: 'חשיבה כמותית',
    blurb: 'שיטות מתקדמות לפתרון מהיר, ולהבנה מהירה של מה שהשאלה שואלת.',
    ready: false,
  },
  {
    id: 'dapar-03',
    num: 3,
    title: 'חשיבה צורנית ואנלוגיות צורניות',
    blurb: 'הסברים מאפס, תרגול עד רמת המבחן, ושיטות שעוזרות לפתור מהר.',
    ready: false,
  },
  {
    id: 'dapar-04',
    num: 4,
    title: 'הבנת הוראות',
    blurb: 'שיטות לפתרון מהיר ופשוט תחת לחץ, בלי להתבלבל באמצע.',
    ready: false,
  },
];
