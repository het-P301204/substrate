import { describe, expect, it } from 'vitest'
import { nameOf, placeOf, places } from './nav'

describe('the navigation', () => {
  it('names every way once, and says what is there', () => { const all = places.flatMap((p) => p.ways); expect(new Set(all.map((w) => w.to)).size).toBe(all.length); for (const w of all) expect(w.about.length, w.to).toBeGreaterThan(8) })
  it('says to a screen reader the word one can see', () => { for (const p of places) expect(nameOf(p).toLowerCase().split(/[ :]/), p.id).toContain(p.short.toLowerCase().split(' ')[0]) })
  it('knows the place of every page', () => {
    for (const [at, id] of [['/', 'home'], ['/learning/notes', 'learn'], ['/learn/how-dns-works', 'explore'], ['/explore/iot', 'explore'], ['/how-things-work/drone', 'devices'], ['/security/soc', 'fields'], ['/lab/iot/bench', 'lab'], ['/projects', 'lab'], ['/library/glossary', 'library'], ['/about', '']]) expect(placeOf(at), at).toBe(id)
  })
})
