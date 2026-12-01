/**
 * Fetches and parses content files, with an in-memory cache.
 * A chapter whose file does not exist yet is simply a chapter with no questions.
 */
import { parseChapter } from './parse.js';
import { getChapter, getCourse, allChapters, chapterPath } from './catalog-index.js';

const chapterCache = new Map();
const introCache = new Map();
const EMPTY = Object.freeze({ intro: '', questions: [], faq: [], errors: [], missing: true });

async function fetchText(url) {
  // no-cache = revalidate with the server (cheap 304), so new questions show up right after a push.
  const res = await fetch(url, { cache: 'no-cache' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status} at ${url}`);
  return res.text();
}

function cached(cache, key, loader) {
  if (!cache.has(key)) {
    const p = loader();
    cache.set(key, p);
    p.catch(() => cache.delete(key)); // a failed fetch may be retried later
  }
  return cache.get(key);
}

export function loadChapter(chapterId) {
  return cached(chapterCache, chapterId, async () => {
    const ch = getChapter(chapterId);
    if (!ch) throw new Error(`unknown chapter ${chapterId}`);
    const text = await fetchText(chapterPath(ch));
    if (text == null) return EMPTY;
    const parsed = parseChapter(text, chapterId);
    const bad = parsed.errors.filter((e) => e.level === 'error');
    if (bad.length) console.warn(`[content] ${chapterId}: ${bad.length} errors`, bad);
    return parsed;
  });
}

export function loadCourseIntro(courseId) {
  return cached(introCache, courseId, async () => {
    if (!getCourse(courseId)) throw new Error(`unknown course ${courseId}`);
    return (await fetchText(`content/${courseId}/intro.md`)) || '';
  });
}

/** Every chapter, settled: a chapter that fails to load counts as empty. */
export async function loadAllChapters() {
  const chapters = allChapters();
  const results = await Promise.allSettled(chapters.map((ch) => loadChapter(ch.id)));
  const map = new Map();
  results.forEach((r, i) => map.set(chapters[i].id, r.status === 'fulfilled' ? r.value : EMPTY));
  return map;
}

/** Finds one question by id ("net-03.q02"), or null. */
export async function findQuestion(questionId) {
  const chapterId = String(questionId).split('.')[0];
  if (!getChapter(chapterId)) return null;
  const parsed = await loadChapter(chapterId);
  return parsed.questions.find((q) => q.id === questionId) || null;
}
