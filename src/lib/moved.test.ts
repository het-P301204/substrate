import { expect, it } from 'vitest'
import { domains, topics, topicHref } from '@/content'
import { places } from '@/components/shell/nav'
import { moved } from './moved'
import { placeOf, search, searchIndex, whereTo } from './search'
import { upgradePlaces } from './store'

it('knows where every old address stands today, and leaves the others alone', () => {
  for (const [from, to] of [['/explore/networking', '/learn/networking'], ['/explore/networking/dns?x=1#y', '/learn/networking/dns?x=1#y'], ['/explore/physics', '/learn/electronics'], ['/explore?needs=none#topics', '/learn/lessons?needs=none'], ['/explore#fields', '/fields'], ['/explore#code', '/learn#code'], ['/library', '/learning/saved'], ['/library/saved', '/learning/saved'], ['/library/glossary?term=adc', '/reference/glossary?term=adc'], ['/library/notes?note=1', '/learning/notes?note=1'], ['/library/history', '/learning/history'], ['/library/lessons', '/learn/lessons'],
    ['/learning/tutor?about=/learn/ipv6', '/learn/tutor?about=/learn/ipv6'], ['/learning/preferences', '/settings'], ['/learning/data#offline', '/settings/data#offline'], ['/how-things-work#scenarios', '/how-things-work/scenarios'], ['/lab#experiments', '/lab/experiments']]) { expect(moved(from), from).toBe(to); expect(moved(to), `${to} stays`).toBe(to) }
  for (const x of ['/', '/explore', '/learn', '/learn/how-dns-works', '/how-things-work#devices', '/lab', '/librarian', ...domains.map((d) => `/learn/${d.id}`), ...topics.map(topicHref)]) expect(moved(x), x).toBe(x)
})
it('brings saved pages, visits and notes along', () => {
  const at = (href: string) => ({ href, title: 't', type: 'topic' })
  expect(upgradePlaces({ bookmarks: [at('/explore/iot')], history: [{ ...at('/library/history'), at: 1 }], notes: [{ id: 'n', body: 'b', about: at('/explore/iot/mqtt'), links: [at('/explore/security')] }], topics: { a: 'done' } })).toEqual({ bookmarks: [at('/learn/iot')], history: [{ ...at('/learning/history'), at: 1 }], notes: [{ id: 'n', body: 'b', about: at('/learn/iot/mqtt'), links: [at('/learn/security')] }], topics: { a: 'done' } })
  expect(upgradePlaces({ bookmarks: 7, history: null, notes: [null] })).toEqual({ bookmarks: 7, history: null, notes: [null] })
})
it('finds every page of the navigation by its name, and says where each result leads', () => {
  for (const x of places.flatMap((p) => [p, ...p.ways, ...p.ways.flatMap((w) => (w.tabs ?? []).filter((x) => x.to !== w.to))])) expect(search(x.label).slice(0, 5).map((e) => e.href), x.label).toContain(x.to)
  for (const e of searchIndex) { expect(moved(e.href), e.id).toBe(e.href); expect(whereTo(e).length, e.id).toBeGreaterThan(3) }
  expect(whereTo(searchIndex.find((e) => e.id === 'lesson-how-dns-works')!)).toBe('Learn / Networking and internet infrastructure'); expect(search('cpu')[0].href).toBe('/learn/what-is-a-cpu')
  // Only settings and the page about the app stand outside of the five places.
  expect(searchIndex.filter((e) => !placeOf(e)).map((e) => e.href).sort()).toEqual(['/about', '/settings', '/settings/data'])
})
