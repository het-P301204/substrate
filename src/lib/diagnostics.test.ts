import { describe, expect, it } from 'vitest'
import { add, asText, clean, MOST, type Fault } from './diagnostics'

const fault = (text: string, page = '/', at = 1): Fault => ({ at, page, text, version: '1.0.0' })
describe('the technical log', () => {
  it('keeps the newest faults, and a repeated one once', () => {
    let list: Fault[] = []
    for (let i = 0; i < MOST + 5; i++) list = add(list, fault(`Error: ${i}`))
    expect(list).toHaveLength(MOST); expect(list[0].text).toBe('Error: 5')
    list = add(list, fault(`Error: ${MOST + 4}`, '/', 9)); expect(list).toHaveLength(MOST); expect(list.at(-1)!.at).toBe(9)
    expect(add(list, fault(`Error: ${MOST + 4}`, '/other'))).toHaveLength(MOST)
  })
  it('holds no keys, addresses with parameters, or long quotations', () => {
    const text = clean('Error: refused sk-not-a-key at https://example.org/a/b.js?token=1#x\n  for "a sentence that somebody typed into a note"')
    expect(text).toBe('Error: refused [key] at b.js for "…"')
    expect(clean('x'.repeat(900))).toHaveLength(300)
  })
  it('can be pasted into a report', () => {
    expect(asText([fault('Error: a', '/lab', 0)], 'Chrome')).toBe('Substrate, one fault\nBrowser: Chrome\n1970-01-01T00:00:00.000Z | 1.0.0 | /lab | Error: a')
  })
})
