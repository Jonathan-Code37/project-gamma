/**
 * Derived numbers for the dashboard, menus and course pages.
 * Pure functions over the store's data: easy to reason about, no I/O.
 *
 * Definitions (keep the UI text consistent with these):
 * - A question is "solved" when its LAST answer was correct, and an "open
 *   mistake" when its last answer was wrong. Status reflects what you know now.
 * - A day counts toward the streak if it has an answer or a completed chapter
 *   (flagging alone does not count). Days are Israeli calendar days.
 * - Progress percentages count chapters, excluding reference chapters
 *   (the glossary and the command list).
 */
import { COURSES, TRACKS, trackChapters, getChapter } from '../content/catalog-index.js';
import { todayKey, addDays, diffDays, startOfWeek } from '../util/dates.js';

export const countsForProgress = (ch) => ch.tag !== 'reference';

export function questionStatus(row) {
  if (row?.last_result === 'correct') return 'solved';
  if (row?.last_result === 'wrong') return 'mistake';
  return 'new';
}

export function chapterStatus(chapters, chapterId) {
  return chapters.get(chapterId)?.status || 'not_started';
}

const dayActive = (d) => d.correct + d.wrong + d.chapters_completed > 0;

export function computeStreak(days, today = todayKey()) {
  const set = new Set(days.filter(dayActive).map((d) => d.day));
  let current = 0;
  let cursor = set.has(today) ? today : addDays(today, -1); // today not done yet keeps yesterday's streak
  while (set.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }
  let best = 0;
  let run = 0;
  let prev = null;
  for (const day of [...set].sort()) {
    run = prev && diffDays(day, prev) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return { current, best, activeToday: set.has(today) };
}

export function computeWeek(days, today = todayKey()) {
  const start = startOfWeek(today);
  const inWeek = days.filter((d) => d.day >= start && d.day <= today);
  const correct = inWeek.reduce((n, d) => n + d.correct, 0);
  const wrong = inWeek.reduce((n, d) => n + d.wrong, 0);
  const answers = correct + wrong;
  return {
    start,
    correct,
    wrong,
    answers,
    accuracy: answers ? Math.round((100 * correct) / answers) : null,
    activeDays: inWeek.filter(dayActive).length,
    chaptersCompleted: inWeek.reduce((n, d) => n + d.chapters_completed, 0),
  };
}

export function questionTotals(questions) {
  let solved = 0;
  let mistakes = 0;
  let flagged = 0;
  let attempted = 0;
  let review = 0; // distinct questions to revisit: flagged OR open mistake (not both counted twice)
  for (const row of questions.values()) {
    if (row.attempts > 0) attempted += 1;
    if (row.last_result === 'correct') solved += 1;
    else if (row.last_result === 'wrong') mistakes += 1;
    if (row.flagged) flagged += 1;
    if (row.flagged || row.last_result === 'wrong') review += 1;
  }
  return { solved, mistakes, flagged, attempted, review };
}

/** contentMap (optional): Map chapterId -> parsed chapter, for question totals. */
export function courseProgress(course, chapters, questions, contentMap = null) {
  const counted = course.chapters.filter(countsForProgress);
  const ids = new Set(course.chapters.map((c) => c.id));
  const done = counted.filter((c) => chapterStatus(chapters, c.id) === 'completed').length;
  const wip = counted.filter((c) => chapterStatus(chapters, c.id) === 'in_progress').length;
  let solved = 0;
  for (const row of questions.values()) {
    if (ids.has(row.chapter_id) && row.last_result === 'correct') solved += 1;
  }
  const totalQuestions = contentMap
    ? course.chapters.reduce((n, c) => n + (contentMap.get(c.id)?.questions.length || 0), 0)
    : null;
  const next = course.chapters.find((c) => chapterStatus(chapters, c.id) === 'in_progress')
    || course.chapters.find((c) => countsForProgress(c) && chapterStatus(chapters, c.id) === 'not_started')
    || null;
  return {
    done,
    wip,
    total: counted.length,
    pct: counted.length ? Math.round((100 * done) / counted.length) : 0,
    solved,
    totalQuestions,
    next: next ? getChapter(next.id) : null,
  };
}

export function overallProgress(chapters) {
  const counted = COURSES.flatMap((c) => c.chapters).filter(countsForProgress);
  const done = counted.filter((c) => chapterStatus(chapters, c.id) === 'completed').length;
  return { done, total: counted.length, pct: counted.length ? Math.round((100 * done) / counted.length) : 0 };
}

/**
 * Plan vs reality for one track. Weeks since plan_start are compared with the
 * planned weeks of the chapters already completed.
 */
export function computePace(trackId, chapters, planStart, today = todayKey()) {
  const list = trackChapters(trackId).filter((c) => c.weeks > 0);
  const totalWeeks = list.reduce((n, c) => n + c.weeks, 0);
  const elapsed = Math.max(0, diffDays(today, planStart) / 7);
  const planned = Math.min(elapsed, totalWeeks);
  const actual = list.reduce((n, c) => n + (chapterStatus(chapters, c.id) === 'completed' ? c.weeks : 0), 0);
  let acc = 0;
  let expected = list[list.length - 1] || null;
  for (const c of list) {
    acc += c.weeks;
    if (acc > planned + 1e-9) {
      expected = c;
      break;
    }
  }
  return {
    track: TRACKS[trackId],
    totalWeeks,
    week: Math.min(Math.floor(elapsed) + 1, Math.ceil(totalWeeks)),
    planned,
    actual,
    delta: actual - planned, // > 0 ahead of plan, < 0 behind
    expected: expected ? getChapter(expected.id) : null,
  };
}

/** The chapter "continue where you left off" should open. */
export function continueTarget(chapters, questions) {
  let lastChapter = null;
  for (const row of chapters.values()) {
    if (row.status === 'in_progress' && (!lastChapter || row.updated_at > lastChapter.updated_at)) lastChapter = row;
  }
  let lastQuestion = null;
  for (const row of questions.values()) {
    if (!lastQuestion || row.updated_at > lastQuestion.updated_at) lastQuestion = row;
  }
  if (lastQuestion
      && chapterStatus(chapters, lastQuestion.chapter_id) !== 'completed'
      && getChapter(lastQuestion.chapter_id)
      && (!lastChapter || lastQuestion.updated_at > lastChapter.updated_at)) {
    return getChapter(lastQuestion.chapter_id);
  }
  if (lastChapter && getChapter(lastChapter.chapter_id)) return getChapter(lastChapter.chapter_id);
  const first = trackChapters('net').find((c) => countsForProgress(c) && chapterStatus(chapters, c.id) !== 'completed')
    || trackChapters('asm').find((c) => chapterStatus(chapters, c.id) !== 'completed');
  return first ? getChapter(first.id) : null;
}
