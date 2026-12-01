/**
 * Lookup helpers over content/catalog.js (which stays plain data).
 */
import { COURSES, TRACKS, TAGS, BOOK } from '../../content/catalog.js';

export { COURSES, TRACKS, TAGS, BOOK };

const courseMap = new Map();
const chapterMap = new Map();

for (const course of COURSES) {
  courseMap.set(course.id, course);
  course.chapters.forEach((ch, index) => {
    chapterMap.set(ch.id, { ...ch, courseId: course.id, track: course.track, index });
  });
}

export function getCourse(id) {
  return courseMap.get(id) || null;
}

/** Chapter plus courseId, track, index, prev/next ids (within its track). */
export function getChapter(id) {
  const ch = chapterMap.get(id);
  if (!ch) return null;
  const order = trackChapters(ch.track);
  const pos = order.findIndex((c) => c.id === id);
  return {
    ...ch,
    prevId: pos > 0 ? order[pos - 1].id : null,
    nextId: pos >= 0 && pos < order.length - 1 ? order[pos + 1].id : null,
  };
}

export function allChapters() {
  return [...chapterMap.values()];
}

/** Ordered chapters of a track: net = net-a then net-b. */
export function trackChapters(trackId) {
  const track = TRACKS[trackId];
  if (!track) return [];
  return track.courses.flatMap((cid) => courseMap.get(cid).chapters.map((ch) => chapterMap.get(ch.id)));
}

export function courseOfQuestion(questionId) {
  const chapterId = String(questionId).split('.')[0];
  return chapterMap.get(chapterId)?.courseId || null;
}

/** "פרק 3" for the book, "יחידה 3" for the assembly syllabus. */
export function chapterLabel(ch) {
  return ch.track === 'asm' ? `יחידה ${ch.num}` : `פרק ${ch.num}`;
}

export function chapterPath(ch) {
  return `content/${ch.courseId}/${ch.id}.md`;
}

export function pagesLabel(ch) {
  return ch.pages ? `עמ׳ ${ch.pages[0]}–${ch.pages[1]}` : '';
}

export function weeksLabel(weeks) {
  if (!weeks) return 'ללא שבועות בתוכנית';
  if (weeks === 0.5) return 'חצי שבוע';
  if (weeks === 1) return 'שבוע';
  if (weeks === 2) return 'שבועיים';
  return `${weeks} שבועות`;
}
