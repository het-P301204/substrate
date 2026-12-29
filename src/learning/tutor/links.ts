/** Answers may name pages that do not exist. Every link is checked here, and what the app does not know is taken out. */
import { getLesson, topicHref, topics, type SectionId } from '@/content'
import { places } from '@/components/shell/nav'
import { searchIndex } from '@/lib/search'
import { parse, type Block, type Inline } from '../markdown'

let pages: Set<string> | undefined
const pathOf = (href: string) => href.split(/[?#]/)[0].replace(/(.)\/+$/, '$1')
export const knownPages = () => (pages ??= new Set([...searchIndex.map((e) => pathOf(e.href)), ...topics.map(topicHref), ...places.flatMap((p) => [p.to, ...p.ways.flatMap((w) => [w.to, ...(w.tabs ?? []).map((t) => t.to)])])]))
export function isPage(href: string): boolean { return /^\/(?!\/)/.test(href) && knownPages().has(pathOf(href)) }
/** A link into a lesson keeps its section only when the lesson has it. */
const tidy = (href: string) => { const [path, hash] = href.split('#'); if (!hash) return href; const l = /^\/learn\/([a-z0-9-]+)$/.exec(path); return l && getLesson(l[1])?.sections.includes(hash as SectionId) ? href : path }

/** Fences at the start of a line, and code between the same number of marks. */
const CODE = /((?:^|\n)[ >]*(`{3,}|~{3,})[^`\n]*\n[\s\S]*?(?:\n[ >]*\2[`~]*[ ]*(?=\n|$)|$)|(?<![\\`])(`+)(?!`)[^\n]*?(?<!`)\3(?!`))/
/** What the page would really turn into a link or a picture. */
export function targets(text: string): string[] {
  const out: string[] = [], line = (l: Inline[]) => { for (const x of l) { if (x.t === 'link') out.push(x.href); else if (x.t === 'picture') out.push(`picture:${x.id}`); if ('c' in x) line(x.c) } }
  const block = (b: Block): void => { if (b.t === 'p' || b.t === 'heading') line(b.c); else if (b.t === 'quote') b.c.forEach(block); else if (b.t === 'list') b.items.forEach((i) => i.c.forEach(block)); else if (b.t === 'table') [b.head, ...b.rows].forEach((r) => r.forEach(line)) }
  parse(text).forEach(block); return out
}
const exact = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** First the text outside of code is cleaned. Then the same reader that draws the answer says which links are left, and those that the app does not know go too.
 *  So a stray backtick cannot hide a link: what counts is what would be shown. */
export function checkLinks(text: string): { text: string; dropped: number } {
  let dropped = 0
  // Nobody writes a line this long with links in it. Its marks are taken apart, and the patterns below never see it.
  const clean = (part: string) => part.split('\n').map((l) => (l.length > 5000 ? l.replaceAll('](', '] (').replaceAll('://', ': ') : tidied(l))).join('\n')
  const tidied = (part: string) => part
    // Pictures would be fetched from wherever the answer says.
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, (_, alt: string) => { dropped++; return alt })
    .replace(/\[([^\]]+)\]\(\s*<?([^)\s>]+)>?[^)]*\)/g, (_, words: string, href: string) => { if (isPage(href)) return `[${words}](${tidy(href)})`; dropped++; return words })
    .replace(/<?\b(?:https?:\/\/|www\.)[^\s<>)\]]+>?/gi, () => { dropped++; return '(address left out)' })
  let out = '', rest = text
  for (let m = CODE.exec(rest); m; m = CODE.exec(rest)) { out += clean(rest.slice(0, m.index)) + m[0]; rest = rest.slice(m.index + m[0].length) }
  out += clean(rest)
  for (let turn = 0; turn < 5; turn++) {
    const bad = targets(out).filter((h) => !isPage(h)); if (!bad.length) return { text: out, dropped }
    dropped += bad.length
    for (const h of new Set(bad)) out = out.replace(new RegExp(`!?\\[([^\\[\\]]*)\\]\\(\\s*${exact(h)}\\s*\\)`, 'g'), '$1').replaceAll(h, h.includes('://') ? '(address left out)' : h)
  }
  // Nothing should come this far. If something does, no link at all is better than one that nobody checked.
  return { text: targets(out).every(isPage) ? out : out.replaceAll('](', '] (').replaceAll('://', ': '), dropped }
}
