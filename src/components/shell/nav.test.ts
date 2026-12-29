import { describe, expect, it } from 'vitest'
import { labs } from '@/content'
import { homeOf, places, trail } from './nav'

const at = (path: string) => { const { place, way } = homeOf(path); return `${place?.id ?? '-'}${way ? ` ${way.to}` : ''}` }
describe('the navigation', () => {
  it('has five places, and names every way once', () => {
    expect(places.map((p) => p.label)).toEqual(['Home', 'Learn', 'Explore', 'Labs', 'My Learning'])
    const all = places.flatMap((p) => [p, ...p.ways, ...p.ways.flatMap((w) => w.tabs?.slice(1) ?? [])]); expect(new Set(all.map((w) => w.to)).size).toBe(all.length); expect(new Set(all.map((w) => w.label)).size).toBe(all.length)
    for (const p of places) expect(p.ways.length, `${p.label} stays short`).toBeLessThanOrEqual(6)
  })
  it('gives every page one home', () => {
    for (const [path, home] of [['/', 'home'], ['/learn', 'learn'], ['/learn/networking', 'learn'], ['/learn/networking/dns', 'learn'], ['/learn/how-dns-works', 'learn'], ['/learn/lessons', 'learn /learn/lessons'], ['/paths', 'learn /paths'], ['/security', 'learn /fields'], ['/networks/areas/cloud', 'learn /fields'], ['/engineering/handbook/relay', 'learn /reference'], ['/networks/protocols', 'learn /reference'], ['/reference/glossary', 'learn /reference'],
      ['/how-things-work/drone', 'explore /how-things-work'], ['/how-things-work/scenarios/smart-home', 'explore /how-things-work/scenarios'], ['/visualizations/ohms-law', 'explore /visualizations'], ['/lab/iot/bench', 'labs'], ['/lab/experiments', 'labs /lab/experiments'], ['/security/soc/phishing', 'labs /lab/workspaces'], ['/networks/calculator', 'labs /lab/workspaces'], ['/networks/projects/vlan-segmentation', 'labs /projects'],
      ['/learning', 'mine'], ['/learning/calendar', 'mine /learning/goals'], ['/learning/skills', 'mine /learning/analytics'], ['/learning/reports/week', 'mine /learning/analytics'], ['/learning/notes', 'mine /learning/notes'], ['/settings/data', '-'], ['/about', '-']]) expect(at(path), path).toBe(home)
    for (const lab of labs) expect(at(`/lab/${lab.id}`), lab.id).toBe('labs /lab/workspaces')
  })
  it('leads from Home down to the page, and every step is a page', () => {
    expect(trail('/learn/how-dns-works', [{ label: 'Networking', to: '/learn/networking' }, { label: 'How a name is looked up' }]).map((x) => x.label)).toEqual(['Home', 'Learn', 'Networking', 'How a name is looked up'])
    expect(trail('/learning/calendar', []).map((x) => x.label)).toEqual(['Home', 'My Learning', 'Goals and calendar', 'Calendar']); expect(trail('/', []).map((x) => x.label)).toEqual(['Home'])
  })
})
