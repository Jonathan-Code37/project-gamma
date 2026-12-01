/**
 * Code blocks: always LTR, line numbers, light syntax colouring, and a copy
 * button that puts the exact code on the clipboard (ready for VS Code).
 */
import { h } from './dom.js';
import { log } from './bus.js';

const ALIASES = {
  py: 'python', python: 'python', python3: 'python',
  asm: 'asm', masm: 'asm', nasm: 'asm', x86: 'asm', x64: 'asm',
  ps: 'powershell', ps1: 'powershell', powershell: 'powershell', pwsh: 'powershell',
  sh: 'shell', bash: 'shell', shell: 'shell', cmd: 'shell', bat: 'shell', console: 'shell', terminal: 'shell',
  c: 'c', h: 'c', cpp: 'c',
  http: 'http',
};

const PY_KEYWORDS = 'def|class|return|if|elif|else|for|while|in|not|and|or|is|import|from|as|with|try|except|finally|raise|pass|break|continue|lambda|yield|global|nonlocal|assert|del|True|False|None|async|await';
const PY_BUILTINS = 'print|len|range|open|int|str|bytes|bytearray|list|dict|set|tuple|input|enumerate|isinstance|super|self|hex|bin|ord|chr|sorted|sum|min|max|abs|type';
const ASM_INSTR = 'mov|movzx|movsx|movsxd|lea|add|adc|sub|sbb|inc|dec|neg|mul|imul|div|idiv|cdq|cqo|cbw|cwd|cwde|cdqe|cmp|test|and|or|xor|not|shl|shr|sal|sar|rol|ror|rcl|rcr|jmp|je|jne|jz|jnz|jg|jge|jl|jle|ja|jae|jb|jbe|jc|jnc|jo|jno|js|jns|loop|call|ret|push|pop|pushad|popad|pushfd|popfd|nop|int|xchg|movsb|movsw|movsd|stosb|stosw|stosd|lodsb|lodsw|lodsd|scasb|scasw|scasd|cmpsb|cmpsw|cmpsd|rep|repe|repne|repz|repnz|cld|std|syscall|leave|enter';
const ASM_DIRECTIVES = 'PROC|ENDP|END|PROTO|INVOKE|INCLUDE|INCLUDELIB|BYTE|SBYTE|WORD|SWORD|DWORD|SDWORD|QWORD|REAL4|REAL8|DUP|PTR|OFFSET|ADDR|TYPE|LENGTHOF|SIZEOF|USES|LOCAL|EQU|TEXTEQU|STRUCT|ENDS|FLAT|STDCALL';
const ASM_REGS = 'e?[abcd]x|[abcd][lh]|r[abcd]x|[re]?(?:si|di|sp|bp|ip)|r(?:[89]|1[0-5])[dwb]?|[cdefgs]s|eflags|xmm(?:[0-9]|1[0-5])';
const C_KEYWORDS = 'int|char|void|return|if|else|for|while|do|struct|unsigned|signed|long|short|const|static|sizeof|switch|case|break|continue|default|typedef|enum|float|double|extern|goto|volatile';

/** Ordered rules per language: [className, sticky regex]. */
const RULES = {
  python: [
    ['cm', /#.*/y],
    ['st', /[rbfRBF]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/y],
    ['nu', /\b(?:0[xX][\da-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/y],
    ['kw', new RegExp(`\\b(?:${PY_KEYWORDS})\\b`, 'y')],
    ['bi', new RegExp(`\\b(?:${PY_BUILTINS})\\b`, 'y')],
    ['fn', /[A-Za-z_]\w*(?=\s*\()/y],
    ['id', /[A-Za-z_]\w*/y],
  ],
  asm: [
    ['cm', /;.*/y],
    ['st', /"[^"\n]*"|'[^'\n]*'/y],
    ['lb', /^[ \t]*[A-Za-z_@$?][\w@$?]*:/my],
    ['dr', /\.(?:386|486|586|686|model|stack|data\??|code|const)\b/iy],
    ['dr', new RegExp(`\\b(?:${ASM_DIRECTIVES})\\b`, 'iy')],
    ['kw', new RegExp(`\\b(?:${ASM_INSTR})\\b`, 'iy')],
    ['rg', new RegExp(`\\b(?:${ASM_REGS})\\b`, 'iy')],
    ['nu', /\b(?:0[xX][\da-fA-F]+|\d[\da-fA-F]*[hH]|[01]+[bB]|\d+)\b/y],
    ['id', /[A-Za-z_@$?][\w@$?]*/y],
  ],
  powershell: [
    ['cm', /#.*/y],
    ['st', /"(?:`.|[^"`\n])*"|'[^'\n]*'/y],
    ['va', /\$\{[^}\n]+\}|\$[\w:]+/y],
    ['pa', /(?<=\s)-{1,2}[A-Za-z][\w-]*/y],
    ['nu', /\b\d+(?:\.\d+)?\b/y],
    ['id', /[A-Za-z_][\w-]*/y],
  ],
  shell: [
    ['cm', /(?:^|(?<=\s))(?:#|::|rem\s).*/imy],
    ['pr', /^[ \t]*(?:\$|>|C:\\[^>\n]*>)(?=\s)/my],
    ['st', /"[^"\n]*"|'[^'\n]*'/y],
    ['va', /\$\{[^}\n]+\}|\$\w+|%\w+%/y],
    ['pa', /(?<=\s)(?:-{1,2}|\/)[A-Za-z?][\w-]*/y],
    ['nu', /\b\d+(?:\.\d+)*\b/y],
    ['id', /[A-Za-z_][\w.-]*/y],
  ],
  c: [
    ['cm', /\/\/.*|\/\*[\s\S]*?\*\//y],
    ['dr', /^[ \t]*#\s*\w+.*/my],
    ['st', /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/y],
    ['nu', /\b(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?)[uUlLfF]*\b/y],
    ['kw', new RegExp(`\\b(?:${C_KEYWORDS})\\b`, 'y')],
    ['fn', /[A-Za-z_]\w*(?=\s*\()/y],
    ['id', /[A-Za-z_]\w*/y],
  ],
  http: [
    ['kw', /^(?:GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH)\b|^HTTP\/\d(?:\.\d)?/my],
    ['nu', /(?<=^HTTP\/\d(?:\.\d)? )\d{3}/my],
    ['at', /^[A-Za-z][\w-]*(?=:)/my],
  ],
};

/** Splits code into [{cls, text}] tokens. Unknown languages stay plain. */
function tokenize(code, lang) {
  const rules = RULES[lang];
  if (!rules) return [{ cls: '', text: code }];
  const tokens = [];
  let plain = '';
  let i = 0;
  outer: while (i < code.length) {
    for (const [cls, re] of rules) {
      re.lastIndex = i;
      const m = re.exec(code);
      if (m && m[0].length) {
        if (plain) {
          tokens.push({ cls: '', text: plain });
          plain = '';
        }
        tokens.push({ cls: cls === 'id' ? '' : cls, text: m[0] });
        i += m[0].length;
        continue outer;
      }
    }
    plain += code[i];
    i += 1;
  }
  if (plain) tokens.push({ cls: '', text: plain });
  return tokens;
}

function renderLines(code, lang) {
  const lines = [[]];
  for (const tok of tokenize(code, lang)) {
    tok.text.split('\n').forEach((part, idx) => {
      if (idx > 0) lines.push([]);
      if (part) lines[lines.length - 1].push(tok.cls ? h('span', { class: `tk-${tok.cls}` }, part) : part);
    });
  }
  return lines.map((parts) => h('span', { class: 'ln' }, parts));
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers that block the async clipboard API.
    const ta = h('textarea', { class: 'sr-only', 'aria-hidden': 'true' });
    ta.value = text;
    document.body.append(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

/**
 * @param {string} code
 * @param {string} langRaw  fence language ("python", "asm", ...)
 * @param {string} meta     rest of the fence line: "title=server.py" or "server.py"
 */
export function codeBlock(code, langRaw = '', meta = '') {
  const lang = ALIASES[String(langRaw).toLowerCase()] || '';
  const label = String(langRaw).toLowerCase() || 'text';
  const tm = String(meta).match(/title=("?)([^"]+)\1/);
  const title = tm ? tm[2].trim() : String(meta).trim();
  const body = code.replace(/\s+$/, '');

  const copyBtn = h('button', { type: 'button', class: 'code-copy', 'aria-label': 'העתקת הקוד' }, 'העתק');
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(body);
    copyBtn.textContent = ok ? 'הועתק ✓' : 'נכשל';
    copyBtn.classList.toggle('is-done', ok);
    log(ok ? 'ok' : 'err', ok ? `הקוד הועתק${title ? ` · ${title}` : ''} (${body.split('\n').length} שורות)` : 'ההעתקה נכשלה: סמן והעתק ידנית');
    setTimeout(() => {
      copyBtn.textContent = 'העתק';
      copyBtn.classList.remove('is-done');
    }, 1600);
  });

  return h('figure', { class: 'code', dir: 'ltr' },
    h('figcaption', { class: 'code-head' },
      h('span', { class: 'code-lang' }, label),
      title ? h('span', { class: 'code-title' }, title) : null,
      copyBtn),
    h('pre', { class: 'code-body', tabindex: '0' }, h('code', renderLines(body, lang))));
}
