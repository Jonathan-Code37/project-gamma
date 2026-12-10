/**
 * The dapar sections' content files (content/dapar/dapar-01.js ...), each
 * loaded once, on first use. Only ids of ready sections in the catalog are
 * ever turned into a path.
 */
import { DAPAR_SECTIONS } from '../../content/dapar/catalog.js';

const cache = new Map();

/** The catalog entry of a section that is open, or null. */
export function sectionInfo(id) {
  return DAPAR_SECTIONS.find((s) => s.id === id && s.ready) || null;
}

/** -> { section, lesson, questions } */
export function loadSection(id) {
  if (!sectionInfo(id)) return Promise.reject(new Error(`unknown dapar section ${id}`));
  if (!cache.has(id)) {
    const p = import(`../../content/dapar/${id}.js`).then((m) => ({
      section: m.SECTION, lesson: m.LESSON || [], questions: m.QUESTIONS || [],
    }));
    cache.set(id, p);
    p.catch(() => cache.delete(id)); // a failed load may be retried later
  }
  return cache.get(id);
}
