import { describe, expect, it } from 'vitest'
import type { Board, Settings } from '../engine/types'
import { Iot, matches } from './iot'

/** Joins parts in a chain: 'TEMP1 DEV1 RAD1' makes two links. */
const board = (items: Record<string, [kind: string, set?: Settings]>, ...chains: string[]): Board => ({
  items: Object.entries(items).map(([id, [kind, set]]) => ({ id, kind, x: 0, y: 0, set })),
  wires: chains.flatMap((c) => { const ids = c.split(' '); return ids.slice(1).map((id, n) => [`${ids[n]}.r`, `${id}.l`] as [string, string]) }),
})
const set = (b: Board, id: string, change: Settings): Board => ({ ...b, items: b.items.map((i) => (i.id === id ? { ...i, set: { ...i.set, ...change } } : i)) })
const dev = (topic: string, more: Settings = {}): [string, Settings] => ['device', { topic, every: 1, ...more }]

describe('MQTT topics', () => {
  it.each([['home/+/temp', 'home/a/temp', true], ['home/+/temp', 'home/a/b/temp', false], ['home/#', 'home/a/b', true], ['home/#', 'home', true], ['#', 'a/b', true], ['a/b', 'a/b', true], ['a/b', 'a/c', false], ['+', 'a', true], ['+', 'a/b', false]])('%s and %s: %s', (f, t, yes) => expect(matches(f, t)).toBe(yes))
})

const monitor = (more: Settings = {}, loss = 0) => board({ TEMP1: ['thermometer', { value: 22 }], DEV1: dev('home/room', more), RAD1: ['radio', { loss }], HUB1: ['gateway'], CLOUD1: ['cloud'], DB1: ['db'], APP1: ['app', { filter: 'home/+/temperature' }] }, 'TEMP1 DEV1 RAD1 HUB1 CLOUD1', 'CLOUD1 DB1', 'CLOUD1 APP1')
/** A lamp and a motion sensor, with a rule either at home or in the cloud. */
const light = (local: boolean) => board({ MOVE1: ['motion'], DEV1: dev('home/hall'), RAD1: ['radio', { tech: 'zigbee' }], LAMP1: ['lamp'], DEV2: dev('home/lamp'), HUB1: ['gateway', { broker: local }], CLOUD1: ['cloud'], RULE1: ['rule', { filter: 'home/hall/motion', when: '=', limit: 'on', topic: 'home/lamp/set', yes: 'on', no: 'off' }] }, 'MOVE1 DEV1 RAD1 HUB1 CLOUD1', 'RAD1 DEV2 LAMP1', local ? 'HUB1 RULE1' : 'CLOUD1 RULE1')

describe('a connected system', () => {
  it('carries a measurement from the sensor to the database and the app, in order', () => {
    const iot = new Iot(monitor()); iot.advance(900)
    const r = iot.read()
    expect(r.events.map((e) => e.at)).toEqual(['DEV1', 'RAD1', 'HUB1', 'CLOUD1', 'DB1', 'APP1']); expect(r.apps.APP1).toEqual({ 'home/room/temperature': '22' }); expect(r.rows.DB1).toHaveLength(1)
    iot.advance(9000); expect(iot.read().rows.DB1.length).toBe(10)
  })
  it('loses messages without the internet, unless a local broker keeps them', () => {
    const iot = new Iot(monitor()); iot.setInternet(false); iot.advance(5000)
    expect(iot.read().rows.DB1).toBeUndefined(); expect(iot.read().lost).toBe(5)
    const kept = new Iot(set(monitor({ qos: '1' }), 'HUB1', { broker: true })); kept.setInternet(false); kept.advance(5000)
    expect(kept.read().hubs.HUB1.kept).toBe(5); kept.setInternet(true); kept.advance(100); expect(kept.read().rows.DB1).toHaveLength(5)
  })
  it('QoS 1 gets through a bad radio link, and QoS 0 does not', () => {
    const rows = (qos: string) => { const iot = new Iot(monitor({ qos }, 50)); iot.advance(60000); return iot.read().rows.DB1.length }
    expect(rows('0')).toBeLessThan(45); expect(rows('0')).toBeGreaterThan(15); expect(rows('1')).toBeGreaterThan(55)
  })
  it('a rule switches the lamp, faster at home than through the cloud, and only home rules survive without the internet', () => {
    const run = (local: boolean, internet: boolean) => {
      const b = light(local), iot = new Iot(b)
      iot.setInternet(internet); iot.edit(b); iot.advance(1500)
      iot.edit(set(b, 'MOVE1', { value: true })); iot.advance(800)
      return iot.read()
    }
    const near = run(true, true), far = run(false, true)
    expect(near.acts.LAMP1).toBe('on'); expect(far.acts.LAMP1).toBe('on'); expect(near.delays.LAMP1).toBeLessThan(far.delays.LAMP1 - 60)
    expect(run(true, false).acts.LAMP1).toBe('on'); expect(run(false, false).acts.LAMP1).toBeUndefined()
  })
  it('two devices can talk directly over one radio link', () => {
    const b = board({ MOVE1: ['motion', { value: true }], DEV1: dev('home/hall'), RAD1: ['radio', { tech: 'ble' }], DEV2: dev('home/lamp'), LAMP1: ['lamp', { topic: 'home/hall/motion' }] }, 'MOVE1 DEV1 RAD1 DEV2 LAMP1')
    const iot = new Iot(b); iot.advance(900); expect(iot.read().acts.LAMP1).toBe('on')
  })
  it('an app sends a command back down to the lamp', () => {
    const b = board({ APP1: ['app'], CLOUD1: ['cloud'], HUB1: ['gateway'], RAD1: ['radio'], DEV1: dev('home/lamp'), LAMP1: ['lamp'] }, 'APP1 CLOUD1 HUB1 RAD1 DEV1 LAMP1')
    const iot = new Iot(b); iot.publish('APP1', 'home/lamp/set', 'on'); iot.advance(500); expect(iot.read().acts.LAMP1).toBe('on')
    iot.setInternet(false); iot.publish('APP1', 'home/lamp/set', 'off'); iot.advance(500); expect(iot.read().acts.LAMP1).toBe('on')
  })
  it('points out what is missing', () => {
    expect(new Iot(board({ TEMP1: ['thermometer'] })).read().problems[0].text).toContain('microcontroller')
    const iot = new Iot(board({ TEMP1: ['thermometer'], DEV1: dev('a') }, 'TEMP1 DEV1')); iot.advance(1000); expect(iot.read().events.at(-1)!.kind).toBe('lost')
  })
  it('never circles, even when hubs form a ring', () => {
    const b = board({ TEMP1: ['thermometer'], DEV1: dev('a'), RAD1: ['radio'], HUB1: ['gateway', { broker: true }], HUB2: ['gateway', { broker: true }], CLOUD1: ['cloud'], DB1: ['db'] }, 'TEMP1 DEV1 RAD1 HUB1 HUB2 CLOUD1 HUB1', 'CLOUD1 DB1')
    const iot = new Iot(b); iot.advance(1200); expect(iot.read().events.length).toBeLessThan(20)
  })
})
