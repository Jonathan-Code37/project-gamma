/**
 * #/dapar/dapar-01/lesson: the explanation from zero, all parts on one page,
 * with a table of contents (buttons: the hash belongs to the router) and a
 * "לא הבנתי" button under every part.
 */
import { h, mount } from '../ui/dom.js';
import { rich } from '../ui/richtext.js';
import { sectionInfo, loadSection } from './content.js';
import { crumbs, pageHead, loadingSheet, errorSheet, unclearButton } from './parts.js';

export function renderDaparLesson(id) {
  const info = sectionInfo(id);
  if (!info) return null;
  const el = h('div', { class: 'dp-page dp-lesson' });
  let alive = true;
  const trail = () => crumbs(['#/dapar', 'כל החלקים'], [`#/dapar/${id}`, info.title], [null, 'הסבר מאפס']);

  function draw({ lesson, questions }) {
    const parts = lesson.map((part, i) => h('section', {
      class: 'dp-sheet dp-lesson-part', id: `dp-part-${part.id}`, tabindex: '-1', 'aria-labelledby': `dp-part-h-${part.id}`,
    },
    h('h2', { class: 'dp-h2', id: `dp-part-h-${part.id}` }, h('span', { class: 'dp-part-num', dir: 'ltr' }, `${i + 1}.`), ' ', part.title),
    rich(part.body, 'rt dp-rt'),
    unclearButton(`${id}.lesson-${part.id}`)));

    const toc = h('nav', { class: 'dp-sheet dp-toc', 'aria-label': 'תוכן ההסבר' },
      h('p', { class: 'dp-kicker' }, 'בהסבר הזה'),
      h('ol', { class: 'dp-toc-list' }, lesson.map((part, i) => h('li',
        h('button', {
          type: 'button',
          class: 'dp-toc-link',
          onClick: () => {
            const target = parts[i];
            target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
            target.focus({ preventScroll: true });
          },
        }, part.title)))));

    mount(el,
      trail(),
      pageHead(`חלק ${info.num} · הסבר מאפס`, info.title, `${lesson.length} חלקים קצרים, לפי הסדר. אחריהם עוברים לתרגול: ${questions.length} שאלות מהקל לקשה.`),
      toc,
      parts,
      h('section', { class: 'dp-sheet dp-next' },
        h('h2', { class: 'dp-h2' }, 'ועכשיו לתרגל'),
        h('p', { class: 'dp-note' }, 'בלימוד אין שעון: בונים משפט מקשר לכל שאלה. כשזה כבר הולך מהר, עוברים לסימולציה.'),
        h('div', { class: 'dp-actions' },
          h('a', { class: 'btn btn-primary', href: `#/dapar/${id}/learn` }, 'להתחיל לתרגל'),
          h('a', { class: 'btn', href: `#/dapar/${id}/sim` }, 'סימולציה'))));
  }

  function load() {
    mount(el, trail(), loadingSheet());
    loadSection(id).then((c) => {
      if (alive) draw(c);
    }).catch((e) => {
      console.error('[dapar] lesson', e);
      if (alive) mount(el, errorSheet(e, load));
    });
  }

  load();
  return {
    el,
    title: `${info.title}: הסבר`,
    destroy() {
      alive = false;
    },
  };
}
