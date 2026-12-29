import { formerDomains } from '@/curriculum/domains'

/** Where a page stands today. Bookmarks, notes and links from before version 2.1 keep working through this list. */
const rules: [from: RegExp, to: string | ((...found: string[]) => string)][] = [
  [/^\/explore\/([^/?#]+)(.*)$/, (_, id, rest) => `/learn/${formerDomains[id] ?? id}${rest}`],
  [/^\/explore\/?(\?[^#]*)(#.*)?$/, '/learn/lessons$1'],
  [/^\/explore#(matter|logic|code|connection|machines)$/, '/learn#$1'],
  [/^\/explore#fields$/, '/fields'],
  [/^\/explore#paths$/, '/paths'],
  [/^\/explore#topics$/, '/learn/lessons'],
  [/^\/library\/(glossary|diagrams)/, '/reference/$1'],
  [/^\/library\/lessons/, '/learn/lessons'],
  [/^\/library\/(topics|notes|history)/, '/learning/$1'],
  [/^\/library(\/saved)?(?=[/?#]|$)/, '/learning/saved'],
  [/^\/learning\/tutor/, '/learn/tutor'],
  [/^\/learning\/preferences/, '/settings'],
  [/^\/learning\/data/, '/settings/data'],
  [/^\/how-things-work#(scenarios|case-studies)$/, '/how-things-work/$1'],
  [/^\/lab#experiments$/, '/lab/experiments'],
]
export function moved(href: string): string {
  for (const [from, to] of rules) if (from.test(href)) return href.replace(from, to as string)
  return href
}
