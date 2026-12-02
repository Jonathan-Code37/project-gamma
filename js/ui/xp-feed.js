/**
 * Turns XP changes into log lines ("+10 XP · שאלה נפתרה", level ups).
 * XP is recomputed from the store after every change and compared with the
 * previous value, so the messages always match what the dashboard shows.
 * Loading or switching accounts sets a new baseline silently; a reset that
 * lowers XP says nothing.
 */
import { store, subscribe, isSignedIn } from '../state.js';
import { computeXp, XP_PART_LABEL } from '../data/xp.js';
import { log } from './bus.js';

let last = null;

const snapshot = () => (isSignedIn() && store.content ? computeXp(store) : null);

export function startXpFeed() {
  last = snapshot();
  subscribe((type) => {
    if (type === 'auth' || type === 'data') {
      last = snapshot();
      return;
    }
    if (type !== 'progress' && type !== 'activity') return;
    const now = snapshot();
    if (now && last) {
      for (const [part, label] of Object.entries(XP_PART_LABEL)) {
        const gained = now.parts[part] - last.parts[part];
        if (gained > 0) log('xp', `+${gained} XP · ${label}`);
      }
      if (now.level.level > last.level.level) {
        log('save', `עלית לדרגה ${now.level.level}: ${now.level.name}!`);
      }
    }
    last = now;
  });
}
