/**
 * App-wide log bus. Any module can write a terminal-style log line without
 * importing the console UI:   log('ok', 'נשמר')
 * Levels: ok | err | warn | info | save | cmd | xp
 */
export function log(level, msg) {
  window.dispatchEvent(new CustomEvent('gamma:log', { detail: { level, msg: String(msg) } }));
}
