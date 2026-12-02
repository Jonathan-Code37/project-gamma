/**
 * XP, levels and weekly quests. Pure functions over data the app already
 * stores (question/chapter progress + activity days), so there is nothing new
 * in the database and nothing to cheat with: XP is always recomputed from
 * what really happened. Resetting progress resets XP.
 *
 * Sources of XP (keep the UI text in sync with XP_RULES):
 *  - a question solved for the first time: by type (mcq 10, theory 15, code 20).
 *    Solving it again, or getting it wrong later, never takes XP away.
 *  - a completed chapter: 50 (reference chapters, the glossary and command list, give 0).
 *  - a practice day (any answer or completed chapter, Israeli calendar day): 10.
 *  - a completed weekly quest: its own reward, once per Sunday-to-Saturday week.
 *
 * Level thresholds are tuned so that about 80% of the whole 7-month plan lands
 * on level 10. The full plan is roughly 400 questions (~6000) + 35 chapters
 * (1750) + ~120 practice days (1200) + quests (~2700) = ~11,600 XP; level 10
 * starts at 9000. The first level up comes on the second practice day.
 */
import { allChapters } from '../content/catalog-index.js';
import { todayKey, startOfWeek } from '../util/dates.js';

export const XP_RULES = Object.freeze({
  question: Object.freeze({ mcq: 10, theory: 15, code: 20 }),
  questionFallback: 15, // a question whose content is not loaded (or was removed)
  chapter: 50,
  day: 10,
});

export const LEVELS = Object.freeze([
  { level: 1, min: 0, name: 'ביט', code: 'BIT' },
  { level: 2, min: 150, name: 'בייט', code: 'BYTE' },
  { level: 3, min: 400, name: 'פקטה', code: 'PACKET' },
  { level: 4, min: 900, name: 'סוקט', code: 'SOCKET' },
  { level: 5, min: 1600, name: 'נתב', code: 'ROUTER' },
  { level: 6, min: 2500, name: 'חומת אש', code: 'FIREWALL' },
  { level: 7, min: 3600, name: 'שרת', code: 'SERVER' },
  { level: 8, min: 5000, name: 'מנהל רשת', code: 'NETADMIN' },
  { level: 9, min: 6800, name: 'ארכיטקט', code: 'ARCHITECT' },
  { level: 10, min: 9000, name: 'גאמא', code: 'GAMMA' },
]);

const dayActive = (d) => d.correct + d.wrong + d.chapters_completed > 0;

/**
 * Weekly quests. Each one is measured on one Israeli week of activity days,
 * so past weeks can be scored the same way as the current one.
 */
export const QUESTS = Object.freeze([
  {
    id: 'days',
    title: 'תרגל 4 ימים השבוע',
    target: 4,
    xp: 50,
    measure: (w) => w.activeDays,
  },
  {
    id: 'correct',
    title: '15 תשובות נכונות השבוע',
    target: 15,
    xp: 40,
    measure: (w) => w.correct,
  },
  {
    id: 'accuracy',
    title: 'דיוק של 70% לפחות, על 10 תשובות ומעלה',
    target: 70,
    xp: 30,
    // Below 10 answers the accuracy is not meaningful yet, so it does not count.
    measure: (w) => (w.answers >= 10 ? Math.round((100 * w.correct) / w.answers) : 0),
    // Until there are 10 answers, the visible progress is the answer count.
    show: (w, value) => (w.answers < 10
      ? { count: `${w.answers}/10 תשובות`, pct: w.answers * 10 }
      : { count: `${value}%/70%`, pct: Math.min(100, Math.round((100 * value) / 70)) }),
  },
]);

function weekStats(daysInWeek) {
  const correct = daysInWeek.reduce((n, d) => n + d.correct, 0);
  const wrong = daysInWeek.reduce((n, d) => n + d.wrong, 0);
  return { correct, wrong, answers: correct + wrong, activeDays: daysInWeek.filter(dayActive).length };
}

function groupByWeek(days) {
  const weeks = new Map();
  for (const d of days) {
    const start = startOfWeek(d.day);
    if (!weeks.has(start)) weeks.set(start, []);
    weeks.get(start).push(d);
  }
  return weeks;
}

/** The current week's quests with progress, for the dashboard and the `xp` command. */
export function weeklyQuests(days, today = todayKey()) {
  const start = startOfWeek(today);
  const w = weekStats(days.filter((d) => d.day >= start && d.day <= today));
  return QUESTS.map((q) => {
    const value = q.measure(w);
    const shown = q.show
      ? q.show(w, value)
      : { count: `${Math.min(value, q.target)}/${q.target}`, pct: Math.min(100, Math.round((100 * value) / q.target)) };
    return { id: q.id, title: q.title, target: q.target, xp: q.xp, value, done: value >= q.target, ...shown };
  });
}

function questionTypeIndex(content) {
  const types = new Map();
  if (!content) return types;
  for (const parsed of content.values()) {
    for (const q of parsed.questions || []) types.set(q.id, q.type);
  }
  return types;
}

export function levelFor(total) {
  let current = LEVELS[0];
  for (const l of LEVELS) if (total >= l.min) current = l;
  const next = LEVELS.find((l) => l.level === current.level + 1) || null;
  const span = next ? next.min - current.min : 0;
  const into = total - current.min;
  return {
    ...current,
    next,
    into,
    span,
    toNext: next ? next.min - total : 0,
    pct: next ? Math.min(100, Math.round((100 * into) / span)) : 100,
  };
}

/**
 * Total XP and where it came from.
 * data: { questions: Map, chapters: Map, days: Array, content: Map|null }
 */
export function computeXp({ questions, chapters, days, content }, today = todayKey()) {
  const types = questionTypeIndex(content);

  let fromQuestions = 0;
  let solvedCount = 0;
  for (const row of questions.values()) {
    if (!row.first_solved_at) continue;
    solvedCount += 1;
    fromQuestions += XP_RULES.question[types.get(row.question_id)] ?? XP_RULES.questionFallback;
  }

  const reference = new Set(allChapters().filter((c) => c.tag === 'reference').map((c) => c.id));
  let fromChapters = 0;
  for (const row of chapters.values()) {
    if (row.status === 'completed' && !reference.has(row.chapter_id)) fromChapters += XP_RULES.chapter;
  }

  const activeDays = days.filter((d) => d.day <= today && dayActive(d)).length;
  const fromDays = activeDays * XP_RULES.day;

  let fromQuests = 0;
  let questsDone = 0;
  for (const weekDays of groupByWeek(days.filter((d) => d.day <= today)).values()) {
    const w = weekStats(weekDays);
    for (const q of QUESTS) {
      if (q.measure(w) >= q.target) {
        fromQuests += q.xp;
        questsDone += 1;
      }
    }
  }

  const total = fromQuestions + fromChapters + fromDays + fromQuests;
  return {
    total,
    parts: { questions: fromQuestions, chapters: fromChapters, days: fromDays, quests: fromQuests },
    counts: { solved: solvedCount, activeDays, questsDone },
    level: levelFor(total),
  };
}

/** Hebrew labels for the XP sources, used by the gain messages. */
export const XP_PART_LABEL = Object.freeze({
  questions: 'שאלה נפתרה',
  chapters: 'פרק הושלם',
  days: 'יום תרגול',
  quests: 'משימה שבועית הושלמה',
});
