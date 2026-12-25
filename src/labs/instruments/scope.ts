import type { End } from '../engine/types'
import { measure, phaseShift, type Measured, type Sample } from './waveforms'

export interface ScopeSetup { one?: End; two?: End; /** Seconds for one square. */ time: number; /** Volts for one square, per channel. */ volts: [number, number] }
export interface ScopeReading { one?: Measured; two?: Measured; /** Degrees that the second wave runs behind the first. */ phase?: number }
export const SQUARES = { across: 10, down: 8 }
const steps = (from: number, to: number) => { const out: number[] = []; for (let p = from; p <= to; p++) for (const m of [1, 2, 5]) out.push(m * 10 ** p); return out }
export const timeSteps = steps(-6, -1)
export const voltSteps = steps(-2, 1).filter((v) => v <= 20)

const FULL = 6000
/** The highest and lowest value in each short stretch of time. Enough to draw a signal that is too fast for the screen. */
class Envelope {
  list: Sample[] = []
  private slot = -1
  private low?: Sample
  private high?: Sample
  add(t: number, v: number, width: number) {
    const slot = Math.floor(t / width)
    if (slot !== this.slot) { if (this.low && this.high) this.list.push(...(this.low.t < this.high.t ? [this.low, this.high] : [this.high, this.low])); this.slot = slot; this.low = this.high = undefined }
    if (!this.low || v < this.low.v) this.low = { t, v }
    if (!this.high || v > this.high.v) this.high = { t, v }
  }
  trim(from: number) { if (this.list.length > FULL || (this.list[0]?.t ?? 0) < from - 1e-12) { const n = this.list.findIndex((s) => s.t >= from); if (n > 100) this.list.splice(0, n) } }
}

/** Keeps the latest samples of two channels: all of them for measuring, and an envelope when the screen shows more than that. */
export class Recorder {
  one: Sample[] = []
  two: Sample[] = []
  private wide = [new Envelope(), new Envelope()]
  clear() { this.one = []; this.two = []; this.wide = [new Envelope(), new Envelope()] }
  add(t: number, one: number, two: number, keep: number) {
    this.one.push({ t, v: one }); this.two.push({ t, v: two })
    // What has left the screen must not count in a measurement, or a change would take a long time to show.
    const old = this.one[0].t < t - keep * 1.05 ? this.one.findIndex((s) => s.t >= t - keep) : 0
    const drop = Math.max(old, this.one.length > FULL * 1.25 ? this.one.length - FULL : 0)
    if (drop > 0) { this.one.splice(0, drop); this.two.splice(0, drop) }
    this.wide[0].add(t, one, keep / 2500); this.wide[1].add(t, two, keep / 2500)
    this.wide[0].trim(t - keep); this.wide[1].trim(t - keep)
  }
  /** What to draw: every sample when they reach back far enough, and otherwise the envelope. */
  shown(span: number) {
    const last = this.one.at(-1)?.t ?? 0, enough = (this.one[0]?.t ?? 0) <= Math.max(0, last - span) + 1e-12 || this.one.length < FULL
    return enough ? { one: this.one, two: this.two } : { one: this.wide[0].list, two: this.wide[1].list }
  }
  read(setup: ScopeSetup): ScopeReading { const one = setup.one && measure(this.one), two = setup.two && measure(this.two); return { one: one || undefined, two: two || undefined, phase: one && two ? phaseShift(this.one, this.two) : undefined } }
  /** Start of the picture: the last moment the wave climbs through its middle early enough to fill the screen. A slow signal simply scrolls. */
  begin(span: number, triggerOnTwo: boolean) {
    const list = triggerOnTwo ? this.two : this.one, end = list.at(-1)?.t ?? 0
    if (span >= 0.5 || (list[0]?.t ?? 0) > end - span * 1.02) return Math.max(0, end - span)
    const m = measure(list)
    if (m && m.peakToPeak > 0.01) { const level = (m.min + m.max) / 2; for (let n = list.length - 1; n > 0; n--) if (list[n].t <= end - span && list[n - 1].v <= level && list[n].v > level) return list[n].t }
    return Math.max(0, end - span)
  }
}
