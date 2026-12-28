/** A small part of Markdown, read into plain data. What it does not know stays text, so nothing from a note can become HTML or a script. */
import { isLink } from './read'

export type Inline =
  | { t: 'text' | 'code' | 'math'; v: string }
  | { t: 'strong' | 'em' | 'del'; c: Inline[] }
  | { t: 'link'; href: string; inside: boolean; c: Inline[] }
  | { t: 'picture'; id: string; alt: string }
  | { t: 'break' }
export type Align = 'left' | 'center' | 'right' | undefined
export interface ListItem { /** Undefined for an item without a box. */ task?: boolean; /** Line of the text, so that a box can be ticked. */ line: number; c: Block[] }
export type Block =
  | { t: 'heading'; level: number; c: Inline[] }
  | { t: 'p'; c: Inline[] }
  | { t: 'list'; ordered: boolean; start: number; items: ListItem[] }
  | { t: 'quote'; c: Block[] }
  | { t: 'code'; lang: string; v: string }
  | { t: 'math'; v: string }
  | { t: 'table'; align: Align[]; head: Inline[][]; rows: Inline[][][] }
  | { t: 'rule' }

/** Pages of the app begin with one slash. `//host` and `/\host` would lead somewhere else. */
export const isPage = (href: string) => /^\/(?![/\\])[^\s\\]*$/.test(href)
export const PICTURE = /^picture:([A-Za-z0-9-]{1,80})$/
const DEEP = 8

/** Reads one paragraph. Works from left to right, and looks for a missing end only once. */
export function inline(s: string, depth = 0): Inline[] {
  const out: Inline[] = [], missing = new Set<string>()
  let text = ''
  const push = (x: Inline) => { if (text) { out.push({ t: 'text', v: text }); text = '' } out.push(x) }
  const find = (mark: string, from: number, ok: (at: number) => boolean = () => true) => {
    if (missing.has(mark)) return -1
    for (let at = s.indexOf(mark, from); at >= 0; at = s.indexOf(mark, at + 1)) if (ok(at) && s[at - 1] !== '\\') return at
    missing.add(mark); return -1
  }
  const word = (c?: string) => !!c && /[\p{L}\p{N}_]/u.test(c), space = (c?: string) => c === undefined || /\s/.test(c)
  for (let i = 0; i < s.length;) {
    const c = s[i]
    if (c === '\\' && i + 1 < s.length && /[\\`*_{}[\]()#+\-.!$|~<>]/.test(s[i + 1])) { text += s[i + 1]; i += 2; continue }
    if (c === '\n') { push({ t: 'break' }); i++; continue }
    if (c === '`') {
      const run = /^`+/.exec(s.slice(i, i + 20))![0], end = find(run, i + run.length, (at) => s[at + run.length] !== '`' && s[at - 1] !== '`')
      if (end > 0) { push({ t: 'code', v: s.slice(i + run.length, end).trim() }); i = end + run.length; continue }
      text += run; i += run.length; continue
    }
    if (c === '$' && !space(s[i + 1]) && s[i + 1] !== '$') {
      // "$5 and $10" is money: a formula ends without a space before the sign, and without a digit after it.
      const end = find('$', i + 1, (at) => at > i + 1 && !space(s[at - 1]) && !/\d/.test(s[at + 1] ?? ''))
      if (end > 0) { push({ t: 'math', v: s.slice(i + 1, end) }); i = end + 1; continue }
    }
    if (depth < DEEP) {
      const pair = s.startsWith('**', i) || s.startsWith('__', i) || s.startsWith('~~', i) ? s.slice(i, i + 2) : c === '*' || c === '_' ? c : ''
      if (pair && !space(s[i + pair.length]) && (pair[0] !== '_' || !word(s[i - 1]))) {
        const end = find(pair, i + pair.length, (at) => at > i + pair.length && !space(s[at - 1]) && (pair[0] !== '_' || !word(s[at + pair.length])) && (pair.length === 2 ? s[at + 2] !== pair[0] : s[at + 1] !== pair && s[at - 1] !== pair))
        if (end > 0) { push({ t: pair === '~~' ? 'del' : pair.length === 2 ? 'strong' : 'em', c: inline(s.slice(i + pair.length, end), depth + 1) }); i = end + pair.length; continue }
        if (pair.length === 2) { text += pair; i += 2; continue }
      }
      const picture = c === '!' && s[i + 1] === '['
      if (picture || c === '[') {
        const from = i + (picture ? 2 : 1), mid = find('](', from), end = mid > 0 ? s.indexOf(')', mid) : -1
        if (end > 0) {
          const label = s.slice(from, mid), href = s.slice(mid + 2, end).trim(), id = PICTURE.exec(href)?.[1]
          // An inner bracket belongs to a later link: this one stays text.
          if (!label.includes('[') || picture) {
            if (picture && id) { push({ t: 'picture', id, alt: label }); i = end + 1; continue }
            // A picture from the internet would tell its owner that the note was opened. It becomes a link.
            if (isLink(href) || (!picture && isPage(href))) { push({ t: 'link', href, inside: !isLink(href), c: label ? inline(label, DEEP) : [{ t: 'text', v: href }] }); i = end + 1; continue }
          }
        }
      }
    }
    if (c === 'h' && depth < DEEP && !word(s[i - 1])) {
      const url = /^https?:\/\/[^\s<>"'`|]+/.exec(s.slice(i, i + 1000))?.[0].replace(/[.,;:!?)\]*_]+$/, '')
      if (url && isLink(url) && url.length > 10) { push({ t: 'link', href: url, inside: false, c: [{ t: 'text', v: url }] }); i += url.length; continue }
    }
    text += c; i++
  }
  if (text) out.push({ t: 'text', v: text })
  return out
}

interface Line { s: string; n: number }
const ITEM = /^(\s*)([-*+]|\d{1,9}[.)])(\s+|$)(.*)$/, FENCE = /^\s{0,3}(`{3,}|~{3,})\s*([^`]*)$/, RULE = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/, HEAD = /^\s{0,3}(#{1,6})\s+(\S.*)$/, SPLIT = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/
const cells = (s: string) => { const out: string[] = []; let now = '', code = false; const t = s.trim().replace(/^\|/, ''); for (let i = 0; i < t.length; i++) { if (t[i] === '\\' && t[i + 1] === '|') { now += '|'; i++ } else if (t[i] === '|' && !code) { out.push(now); now = '' } else { if (t[i] === '`') code = !code; now += t[i] } } if (now.trim() || !out.length) out.push(now); return out.map((x) => x.trim()) }
/** A line this long is no formatting that somebody wrote. It is shown as it is, because the patterns above would need very long for it. */
const LONG = 5000
/** Signs that close a heading, as in `## Title ##`, are no part of it. */
const closed = (s: string) => { let end = s.trimEnd().length; while (end > 0 && s[end - 1] === '#') end--; return end && /\s/.test(s[end - 1]) ? s.slice(0, end).trimEnd() : s.trimEnd() }
const lead = (s: string) => s.length - s.trimStart().length
/** Does this line end a paragraph? */
const starts = (l: Line[], i: number) => l[i].s.length > LONG || FENCE.test(l[i].s) || HEAD.test(l[i].s) || RULE.test(l[i].s) || /^\s{0,3}>/.test(l[i].s) || /^\s*\$\$/.test(l[i].s) || (ITEM.test(l[i].s) && !/^\s*\d+[.)]\s*$/.test(l[i].s)) || (l[i].s.includes('|') && !!l[i + 1] && l[i + 1].s.includes('-') && l[i + 1].s.includes('|') && l[i + 1].s.length <= LONG && SPLIT.test(l[i + 1].s))

function blocks(l: Line[], depth: number): Block[] {
  const out: Block[] = []
  for (let i = 0; i < l.length;) {
    const s = l[i].s
    if (!s.trim()) { i++; continue }
    if (s.length > LONG) { out.push({ t: 'p', c: [{ t: 'text', v: s }] }); i++; continue }
    const fence = FENCE.exec(s)
    if (fence) {
      const mark = fence[1], own: string[] = [], pad = lead(s); i++
      while (i < l.length && !(l[i].s.trim().startsWith(mark) && !l[i].s.trim().replaceAll(mark[0], ''))) { own.push(l[i].s.slice(Math.min(pad, lead(l[i].s)))); i++ }
      i++; out.push({ t: 'code', lang: fence[2].trim().split(/\s/)[0].toLowerCase().slice(0, 30), v: own.join('\n') }); continue
    }
    if (/^\s*\$\$/.test(s)) {
      const first = s.trim().slice(2), own: string[] = []
      if (first.endsWith('$$') && first.length > 2) { out.push({ t: 'math', v: first.slice(0, -2).trim() }); i++; continue }
      own.push(first); i++
      while (i < l.length && !l[i].s.trimEnd().endsWith('$$')) { own.push(l[i].s); i++ }
      if (i < l.length) { own.push(l[i].s.trimEnd().slice(0, -2)); i++ }
      out.push({ t: 'math', v: own.join('\n').trim() }); continue
    }
    const head = HEAD.exec(s); if (head) { out.push({ t: 'heading', level: head[1].length, c: inline(closed(head[2])) }); i++; continue }
    if (RULE.test(s)) { out.push({ t: 'rule' }); i++; continue }
    if (depth < DEEP && /^\s{0,3}>/.test(s)) { const own: Line[] = []; while (i < l.length && /^\s{0,3}>/.test(l[i].s)) { own.push({ s: l[i].s.replace(/^\s{0,3}>\s?/, ''), n: l[i].n }); i++ } out.push({ t: 'quote', c: blocks(own, depth + 1) }); continue }
    const item = depth < DEEP ? ITEM.exec(s) : null
    if (item) {
      const base = lead(s), ordered = /\d/.test(item[2]), items: ListItem[] = []
      while (i < l.length) {
        const m = ITEM.exec(l[i].s); if (!m || lead(l[i].s) > base + 1 || lead(l[i].s) < base || /\d/.test(m[2]) !== ordered || RULE.test(l[i].s)) break
        const box = /^\[([ xX])\](?:\s+|$)(.*)$/.exec(m[4]), own: Line[] = [{ s: box ? box[2] : m[4], n: l[i].n }], line = l[i].n, inner = base + m[2].length + 1; i++
        while (i < l.length) {
          const x = l[i].s
          if (!x.trim()) { if (l[i + 1]?.s.trim() && lead(l[i + 1].s) > base + 1) { own.push(l[i]); i++; continue } break }
          if (lead(x) > base + 1) { own.push({ s: x.slice(Math.min(lead(x), inner)), n: l[i].n }); i++; continue }
          if (starts(l, i) || !l[i - 1].s.trim()) break
          own.push({ s: x.trim(), n: l[i].n }); i++
        }
        items.push({ ...(box ? { task: box[1] !== ' ' } : {}), line, c: blocks(own, depth + 1) })
        // One empty line between items does not end the list.
        if (i + 1 < l.length && !l[i].s.trim() && ITEM.test(l[i + 1].s) && lead(l[i + 1].s) === base) i++
      }
      out.push({ t: 'list', ordered, start: ordered ? Number.parseInt(item[2], 10) : 1, items }); continue
    }
    if (starts(l, i) && s.includes('|') && l[i + 1] && l[i + 1].s.length <= LONG && SPLIT.test(l[i + 1].s)) {
      const top = cells(s), align = cells(l[i + 1].s).map((x): Align => (/^:.*:$/.test(x) ? 'center' : x.endsWith(':') ? 'right' : x.startsWith(':') ? 'left' : undefined))
      if (top.length === align.length) {
        const rows: Inline[][][] = []; i += 2
        while (i < l.length && l[i].s.trim() && l[i].s.includes('|')) { const r = cells(l[i].s); rows.push(top.map((_, k) => inline(r[k] ?? ''))); i++ }
        out.push({ t: 'table', align, head: top.map((x) => inline(x)), rows }); continue
      }
    }
    const own = [s.trim()]; i++
    while (i < l.length && l[i].s.trim() && !starts(l, i)) { own.push(l[i].s.trim()); i++ }
    out.push({ t: 'p', c: inline(own.join('\n')) })
  }
  return out
}
export const parse = (text: string): Block[] => blocks(text.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n').map((s, n) => ({ s, n })), 0)
/** Ticks or clears the box in one line of a text. */
export const tick = (text: string, line: number) => { const all = text.split('\n'), s = all[line]; if (s === undefined) return text; all[line] = s.replace(/\[([ xX])\]/, (_, x: string) => (x === ' ' ? '[x]' : '[ ]')); return all.join('\n') }

const words = (l: Inline[]): string => l.map((x) => ('c' in x ? words(x.c) : x.t === 'break' ? ' ' : x.t === 'picture' ? x.alt : 'v' in x ? x.v : '')).join('')
const plainBlock = (b: Block): string => (b.t === 'heading' || b.t === 'p' ? words(b.c) : b.t === 'list' ? b.items.map((x) => x.c.map(plainBlock).join(' ')).join(' ') : b.t === 'quote' ? b.c.map(plainBlock).join(' ') : b.t === 'code' || b.t === 'math' ? b.v : b.t === 'table' ? [b.head, ...b.rows].map((r) => r.map(words).join(' ')).join(' ') : '')
/** The words without their marks, for a title or a preview. */
export const plainText = (text: string) => parse(text).map(plainBlock).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
/* ---- Diagrams from a note or an answer ---- */
const KINDS = /^(flowchart|graph|sequenceDiagram|stateDiagram(-v2)?|classDiagram|erDiagram|gantt|timeline|pie|mindmap|gitGraph|quadrantChart|xychart(-beta)?|journey)\b/
/** A shape with nothing but plain settings: `A@{ shape: cyl, label: "Disk" }`. */
const PLAIN = /@\{\s*(?:shape|label|animate|animation|curve)\s*:\s*(?:"[^"\\]*"|[\w-]+)(?:\s*,\s*(?:shape|label|animate|animation|curve)\s*:\s*(?:"[^"\\]*"|[\w-]+))*\s*\}/g
/** Diagram text that cannot fetch anything. Lines that only make links are left out. Undefined when the text could bring in a picture, a style sheet or settings of its own:
 *  the drawing program loads those while it measures, so it is too late to take them out of the finished drawing. */
export function safeDiagram(code: string): string | undefined {
  if (code.length > 50000 || code.split('\n').some((l) => l.length > 2000)) return
  const lines = code.replace(/\r\n?/g, '\n').split('\n').filter((l) => !/^\s*(?:click\s+\S+\s|callback\s+\S+\s|link\s+\S+\s+"|links?\s+[^:]+:.*(?:@|\/\/|\{))/i.test(l)), text = lines.join('\n').trim()
  if (!KINDS.test(lines.find((l) => l.trim() && !/^\s*%%(?!\{)/.test(l))?.trim() ?? '')) return
  if (/%%\s*\{/.test(text) || text.replace(PLAIN, '').includes('@{')) return
  // Styles may set colours and widths. Anything with a quote, a slash or an address in it is no colour.
  for (const l of text.split(/[\n;]/)) if (/^\s*(?:style|classDef|linkStyle|cssClass|rect|box)\b/i.test(l) && (/^\s*(?:style|classDef|linkStyle)\b/i.test(l) ? !/^[\w\s#:,.%()&-]*$/.test(l) || /url|image|import/i.test(l) : /url\s*\(|[\\]/i.test(l))) return
  return text
}
/** Does a finished drawing point to anything outside of itself? */
export const pointsOut = (svg: string) => { const t = svg.replace(/&quot;|&#34;|&#39;|&apos;/gi, '"'); return /<\s*(?:image|img|feImage|iframe|object|embed|video|audio|script|link)\b/i.test(t) || /\b(?:href|src|srcset)\s*=\s*(?!["']?#)/i.test(t) || /url\(\s*["']?(?!["'#\s])/i.test(t) || /@import|image-set/i.test(t) }

/** Ids of the pictures that a text shows. */
export const picturesIn = (text: string) => [...new Set([...text.matchAll(/\]\(\s*picture:([A-Za-z0-9-]{1,80})\s*\)/g)].map((m) => m[1]))]
