/**
 * Tiny DOM builder. Everything is created with createElement + textContent,
 * never innerHTML, so content can't inject markup and the strict CSP holds.
 *
 *   h('button', { class: 'btn', onClick: fn, 'aria-label': 'x' }, 'text', child)
 *   props: class | dataset | style (CSS custom props/values, set via CSSOM) |
 *          on<Event> | hidden/disabled/checked (booleans) | any other attribute
 */
const SVG_NS = 'http://www.w3.org/2000/svg';

function append(el, child) {
  if (child == null || child === false || child === true) return;
  if (Array.isArray(child)) {
    child.forEach((c) => append(el, c));
    return;
  }
  el.append(child instanceof Node ? child : String(child));
}

function applyProps(el, props) {
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class' || key === 'className') {
      el.setAttribute('class', Array.isArray(value) ? value.filter(Boolean).join(' ') : value);
    } else if (key === 'dataset') {
      Object.assign(el.dataset, value);
    } else if (key === 'style') {
      // CSSOM writes are allowed under style-src 'self' (style attributes are not).
      for (const [prop, v] of Object.entries(value)) el.style.setProperty(prop, String(v));
    } else if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === 'text') {
      el.textContent = value;
    } else if (value === true) {
      el.setAttribute(key, '');
    } else {
      el.setAttribute(key, String(value));
    }
  }
}

function isProps(x) {
  return x && typeof x === 'object' && !(x instanceof Node) && !Array.isArray(x);
}

export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (isProps(props)) applyProps(el, props);
  else append(el, props);
  append(el, children);
  return el;
}

export function s(tag, props, ...children) {
  const el = document.createElementNS(SVG_NS, tag);
  if (isProps(props)) {
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === 'class') el.setAttribute('class', value);
      else el.setAttribute(key, String(value));
    }
  } else append(el, props);
  append(el, children);
  return el;
}

export function clear(el) {
  while (el.firstChild) el.firstChild.remove();
  return el;
}

export function mount(el, ...children) {
  clear(el);
  append(el, children);
  return el;
}

let uid = 0;
export function uniqueId(prefix = 'g') {
  uid += 1;
  return `${prefix}-${uid}`;
}

/** Plural helper for counts in Hebrew UI strings: plural(3, 'שאלה', 'שאלות'). */
export function plural(n, one, many) {
  return n === 1 ? `${one} אחת` : `${n} ${many}`;
}
