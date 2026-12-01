/**
 * Pixel-art title and mascot, drawn as SVG rectangles (crisp at any size, no
 * font files, no images). Our own letterforms and our own mascot: the style
 * is inspired by retro CLI splash screens, nothing is copied.
 */
import { s, uniqueId } from './dom.js';

// 7 rows high, 2-cell vertical strokes. '#' = filled.
const GLYPHS = {
  P: ['#####.', '##..##', '##..##', '#####.', '##....', '##....', '##....'],
  R: ['#####.', '##..##', '##..##', '#####.', '##.##.', '##..##', '##..##'],
  O: ['.####.', '##..##', '##..##', '##..##', '##..##', '##..##', '.####.'],
  J: ['..####', '....##', '....##', '....##', '##..##', '##..##', '.####.'],
  E: ['######', '##....', '##....', '#####.', '##....', '##....', '######'],
  C: ['.####.', '##..##', '##....', '##....', '##....', '##..##', '.####.'],
  T: ['######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'],
  G: ['.####.', '##..##', '##....', '##.###', '##..##', '##..##', '.#####'],
  A: ['.####.', '##..##', '##..##', '######', '##..##', '##..##', '##..##'],
  M: ['##...##', '###.###', '#######', '##.#.##', '##...##', '##...##', '##...##'],
  ' ': ['..', '..', '..', '..', '..', '..', '..'],
};

function textCells(text) {
  const cells = [];
  let x = 0;
  for (const ch of text.toUpperCase()) {
    const g = GLYPHS[ch] || GLYPHS[' '];
    g.forEach((row, y) => {
      [...row].forEach((c, dx) => {
        if (c === '#') cells.push([x + dx, y]);
      });
    });
    x += g[0].length + 1;
  }
  return { cells, width: x - 1, height: 7 };
}

/**
 * Big pixel word with an offset outline "shadow" (the outline is computed with
 * an SVG morphology filter, so it is hollow and works on any background).
 */
export function pixelWord(text, { className = '', label } = {}) {
  const { cells, width, height } = textCells(text);
  const cell = 10;
  const gap = 1.2; // a hairline between cells gives the LED-matrix look
  const off = 9; // shadow offset (down-left in screen space)
  const pad = 4;
  const W = width * cell + off + pad * 2;
  const H = height * cell + off + pad * 2;
  const fid = uniqueId('pxo');
  const gid = uniqueId('pxg');

  const shadow = s('g', { class: 'px-shadow', filter: `url(#${fid})` },
    cells.map(([x, y]) => s('rect', { x: pad + x * cell, y: pad + off + y * cell, width: cell, height: cell })));
  const face = s('g', { class: 'px-face', fill: `url(#${gid})` },
    cells.map(([x, y]) => s('rect', {
      x: pad + off + x * cell, y: pad + y * cell, width: cell - gap, height: cell - gap, rx: 0.6,
    })));

  return s('svg', {
    class: `px-word ${className}`.trim(),
    viewBox: `0 0 ${W} ${H}`,
    role: 'img',
    'aria-label': label || text,
    preserveAspectRatio: 'xMidYMid meet',
  },
  s('defs', null,
    s('linearGradient', { id: gid, x1: '0', y1: '0', x2: '0', y2: '1' },
      s('stop', { offset: '0', class: 'px-stop-a' }),
      s('stop', { offset: '1', class: 'px-stop-b' })),
    s('filter', { id: fid, x: '-5%', y: '-5%', width: '110%', height: '110%' },
      s('feMorphology', { in: 'SourceAlpha', operator: 'dilate', radius: '1.6', result: 'grown' }),
      s('feComposite', { in: 'grown', in2: 'SourceAlpha', operator: 'out', result: 'ring' }),
      s('feFlood', { class: 'px-outline-flood', 'flood-color': '#7b5bc4' }),
      s('feComposite', { in2: 'ring', operator: 'in' }))),
  shadow, face);
}

// Mascot "GAMMA-BOT": a CPU chip (assembly) with an antenna (networks).
// a=antenna  w=signal  p=body  d=body shade  c=visor frame  v=visor  g=eye  n=pins
const BOT = [
  '..w.......w.....',
  '.w...aaa...w....',
  '..w...a...w.....',
  '......a.........',
  '..pppppppppppp..',
  '.pppppppppppppp.',
  'nppccccccccccppn',
  '.ppcvvvvvvvvcpp.',
  'nppcvgvvvvgvcppn',
  '.ppcvgvvvvgvcpp.',
  'nppcvvvvvvvvcppn',
  '.ppccccccccccpp.',
  'nppppppppppppppn',
  '.pdddddddddddp..',
  '..pppppppppppp..',
  '...n..n..n..n...',
];

export function mascot({ className = '' } = {}) {
  const cell = 10;
  const rows = BOT.length;
  const cols = BOT[0].length;
  const groups = { a: [], w: [], p: [], d: [], c: [], v: [], g: [], n: [] };
  BOT.forEach((row, y) => [...row].forEach((ch, x) => {
    if (groups[ch]) groups[ch].push(s('rect', { x: x * cell, y: y * cell, width: cell, height: cell }));
  }));
  return s('svg', {
    class: `px-bot ${className}`.trim(),
    viewBox: `0 0 ${cols * cell} ${rows * cell}`,
    role: 'img',
    'aria-label': 'GAMMA-BOT, הדמות של Project Gamma',
  },
  s('g', { class: 'bot-signal' }, groups.w),
  s('g', { class: 'bot-antenna' }, groups.a),
  s('g', { class: 'bot-body' }, groups.p),
  s('g', { class: 'bot-shade' }, groups.d),
  s('g', { class: 'bot-pins' }, groups.n),
  s('g', { class: 'bot-frame' }, groups.c),
  s('g', { class: 'bot-visor' }, groups.v),
  s('g', { class: 'bot-eyes' }, groups.g));
}
