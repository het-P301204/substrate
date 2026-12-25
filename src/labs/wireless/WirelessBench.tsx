import { useEffect, useMemo, type ReactNode } from 'react'
import { useTokens } from '@/lib/hooks'
import { si } from '@/lib/units'
import { Canvas2D, type Draw } from '@/components/diagrams/Canvas2D'
import { Readout, type BenchProps } from '../engine/Bench'
import { SceneFrame } from '../engine/SceneFrame'
import type { Settings } from '../engine/types'
import { channelCentre, dipole, freeSpace, hop, journey, MASTS, noiseFloor, PER_BIT, textBits, transmit, wavelength, type Scheme } from './model'
import { bands, getScene, neighbourhoods, references, scenes, wallLoss, wifiOf, withDefaults, type Metrics } from './scenes'
import b from '../engine/bench.module.css'
import s from './wireless.module.css'

type C = Record<'text' | 'text-2' | 'text-3' | 'line' | 'line-strong' | 'violet' | 'cyan' | 'mint' | 'amber' | 'rose' | 'sunken' | 'surface' | 'series-1' | 'series-2' | 'series-3', string>
interface View { v: Settings; m: Metrics; c: C }
const num = (x: unknown) => x as number
const db = (x: unknown, unit = 'dBm') => `${num(x).toFixed(0)} ${unit}`
const Picture = ({ draw, label, tall, animated }: { draw: Draw; label: string; tall?: boolean; animated?: boolean }) => <Canvas2D draw={draw} animated={animated} className={s.picture} data-tall={tall} role="img" aria-label={label} />
const font = (g: CanvasRenderingContext2D, colour: string, size = 12) => { g.font = `${size}px "Instrument Sans Variable", sans-serif`; g.fillStyle = colour }

/** Bars that start at the transmitter and lose something at every step, down to what arrives. */
function Budget({ rows, low, marks }: { rows: [name: string, from: number, to: number, colour: string][]; low: number; marks: [name: string, at: number, colour: string][] }) {
  const high = Math.max(...rows.flatMap((r) => [r[1], r[2]])) + 5, x = (value: number) => `${((Math.max(low, Math.min(high, value)) - low) / (high - low)) * 100}%`
  return (
    <div className={s.budget} role="img" aria-label={rows.map(([name, , to]) => `${name}: ${to.toFixed(0)} dBm`).join('. ')}>
      {rows.map(([name, from, to, colour]) => <div key={name}><span>{name}</span><div className={s.track}><i style={{ left: x(Math.min(from, to)), width: `calc(${x(Math.max(from, to))} - ${x(Math.min(from, to))})`, background: colour }} />{marks.map(([m, at, col]) => <b key={m} style={{ left: x(at), borderColor: col }} />)}</div><output>{to.toFixed(0)}</output></div>)}
      <p>{marks.map(([m, at, colour]) => <span key={m} style={{ '--c': colour } as React.CSSProperties}>{m}, {at.toFixed(0)} dBm</span>)}</p>
    </div>
  )
}

const views: Record<string, (p: View) => ReactNode> = {
  waves: ({ v, m, c }) => {
    const mine = num(m.wavelength), [name, hertz] = references[v.compare as string], other = wavelength(hertz)
    const view = [0.02, 0.05, 0.2, 0.5, 2, 5, 20, 50].find((w) => w >= mine * 2) ?? 50
    const draw: Draw = (g, w, h, t) => {
      const lane = h / 2
      ;([[mine, c.cyan, num(v.amplitude) / 100, 'Your wave'], [other, c.amber, 0.7, name]] as const).forEach(([length, colour, size, label], k) => {
        const mid = lane * k + lane / 2 + 8, cycles = view / length, size2 = (lane / 2 - 26) * size
        g.strokeStyle = c.line; g.lineWidth = 1; g.beginPath(); g.moveTo(0, mid); g.lineTo(w, mid); g.stroke()
        if (cycles > w / 5) { g.fillStyle = colour; g.globalAlpha = 0.3; g.fillRect(0, mid - size2, w, size2 * 2); g.globalAlpha = 1 }
        else { g.strokeStyle = colour; g.lineWidth = 2.2; g.beginPath(); for (let x = 0; x <= w; x += 1) { const y = mid - size2 * Math.sin(2 * Math.PI * ((x / w) * cycles - t * 0.35)); if (x) g.lineTo(x, y); else g.moveTo(x, y) } g.stroke() }
        font(g, c['text-2'], 13); g.fillText(`${label}: ${si(length, 'm')} long`, 12, lane * k + 20)
      })
      font(g, c['text-3']); g.textAlign = 'right'; g.fillText(`This picture is ${si(view, 'm')} wide`, w - 12, h - 10); g.textAlign = 'left'
    }
    return <><Picture draw={draw} animated tall label={`A wave of ${si(mine, 'm')}`} /><Readout items={[['Frequency', si(num(m.hertz), 'Hz')], ['Wavelength', si(mine, 'm')], ['Simple antenna', si(num(m.antenna), 'm')], ['Time for one cycle', si(1 / num(m.hertz), 's')]]} /><p className={b.note}>The wave is shown almost standing still. In reality it crosses this picture at the speed of light. Changing the amplitude makes the wave stronger, and leaves its length alone.</p></>
  },
  strength: ({ v, m, c }) => {
    const hertz = bands[v.band as string], power = num(v.power), wall = wallLoss(v)
    const draw: Draw = (g, w, h) => {
      const left = 52, bottom = h - 28, top = 14, x = (d: number) => left + (Math.log10(d / 0.5) / Math.log10(200)) * (w - left - 12), y = (p: number) => top + ((10 - p) / 130) * (bottom - top)
      font(g, c['text-3'], 11)
      for (let p = 0; p >= -120; p -= 20) { g.strokeStyle = c.line; g.lineWidth = 1; g.beginPath(); g.moveTo(left, y(p)); g.lineTo(w - 12, y(p)); g.stroke(); g.textAlign = 'right'; g.fillText(`${p}`, left - 8, y(p) + 4) }
      g.textAlign = 'center'; for (const d of [1, 3, 10, 30, 100]) g.fillText(`${d} m`, Math.min(w - 22, x(d)), h - 9)
      g.fillStyle = c.rose; g.globalAlpha = 0.1; g.fillRect(left, y(noiseFloor(20e6)), w - left - 12, bottom - y(noiseFloor(20e6))); g.globalAlpha = 1; font(g, c['text-2'], 12); g.textAlign = 'left'; g.fillText('lost in the noise', left + 10, y(noiseFloor(20e6)) + 16)
      ;([[0, c['text-3'], [5, 6]], [wall, c.cyan, []]] as const).forEach(([loss, colour, dash]) => { g.setLineDash([...dash]); g.strokeStyle = colour; g.lineWidth = 2; g.beginPath(); for (let d = 0.5; d <= 100; d *= 1.04) { const p = power - freeSpace(d, hertz) - loss; if (d === 0.5) g.moveTo(x(d), y(p)); else g.lineTo(x(d), y(p)) } g.stroke() }); g.setLineDash([])
      g.fillStyle = c.violet; g.beginPath(); g.arc(x(num(v.metres)), y(num(m.received)), 7, 0, 7); g.fill()
    }
    const quality = num(m.snr) > 35 ? 'Excellent' : num(m.snr) > 25 ? 'Good' : num(m.snr) > 12 ? 'Usable, and slower' : num(m.snr) > 3 ? 'Barely there' : 'Lost'
    return <><Picture draw={draw} label={`Received power against distance. ${db(m.received)} at ${si(num(v.metres), 'm')}.`} /><Budget low={-110} rows={[['Sent', -110, power, c.violet], ['After the distance', power, power - num(m.space), c.amber], ['After the walls', power - num(m.space), num(m.received), c['text-3']], ['Received', -110, num(m.received), c.cyan]]} marks={[['Noise', num(m.noise), c.rose]]} /><Readout items={[['Received', db(m.received)], ['Lost on the way', db(num(m.space) + num(m.wall), 'dB')], ['Above the noise', db(m.snr, 'dB')], ['Connection', quality]]} /></>
  },
  modulation: ({ v, m, c }) => {
    const text = m.sent as string, bits = textBits(text), scheme = v.scheme as Scheme, r = transmit(bits, scheme, num(v.ebn0), num(v.try) * 7 + 1), count = Math.min(8, bits.length)
    const draw: Draw = (g, w, h) => {
      const step = w / (count * PER_BIT), lane = h / 2
      ;([['Sent', r.sent, c.cyan], ['Received, with noise', r.heard, c.amber]] as const).forEach(([name, wave, colour], k) => {
        const mid = lane * k + lane / 2 + 8, size = lane / 2 - 30
        for (let i = 0; i < count; i++) { g.strokeStyle = c.line; g.lineWidth = 1; g.beginPath(); g.moveTo((i * w) / count, lane * k + 26); g.lineTo((i * w) / count, lane * (k + 1)); g.stroke(); font(g, k && r.read[i] !== bits[i] ? c.rose : c.text, 13); g.textAlign = 'center'; g.fillText(String(k ? r.read[i] : bits[i]), ((i + 0.5) * w) / count, lane * (k + 1) - 6) }
        g.strokeStyle = colour; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i < count * PER_BIT; i++) { const y = mid - Math.max(-2.4, Math.min(2.4, wave[i])) * size * 0.55; if (i) g.lineTo(i * step, y); else g.moveTo(0, y) } g.stroke()
        font(g, c['text-2'], 13); g.textAlign = 'left'; g.fillText(`${name}: the first ${count} bits`, 10, lane * k + 18)
      })
    }
    return <><Picture draw={draw} tall label={`The first bits of ${text}, sent and received. ${m.errors} of ${m.bits} bits are wrong.`} />
      <div className={s.words}><div><span>You sent</span><strong>{text}</strong></div><div data-bad={num(m.errors) > 0}><span>Arrived</span><strong>{m.received as string}</strong></div></div>
      <p className={s.bits} aria-hidden>{r.read.map((x, i) => <i key={i} data-bad={x !== bits[i]}>{x}</i>)}</p>
      <Readout items={[['Bits sent', num(m.bits)], ['Bits wrong', num(m.errors)], ['Noise', num(v.ebn0) > 12 ? 'Low' : num(v.ebn0) > 6 ? 'Noticeable' : 'Heavy']]} /></>
  },
  antenna: ({ v, m, c }) => {
    const draw: Draw = (g, w, h) => {
      const tx = w * 0.3, rx = w * 0.82, mid = h / 2, size = Math.min(h * 0.42, w * 0.22), tilt = (num(v.tilt) * Math.PI) / 180
      g.fillStyle = c.cyan; g.globalAlpha = 0.16; g.beginPath()
      for (let a = 0; a <= 360; a += 2) { const gain = 10 ** ((dipole(a) - 2.15) / 10), at = (a * Math.PI) / 180 - Math.PI / 2 + tilt, x = tx + size * gain * Math.cos(at), y = mid + size * gain * Math.sin(at); if (a) g.lineTo(x, y); else g.moveTo(x, y) }
      g.fill(); g.globalAlpha = 1; g.strokeStyle = c.cyan; g.lineWidth = 1.5; g.stroke()
      g.setLineDash([4, 6]); g.strokeStyle = c['line-strong']; g.beginPath(); g.moveTo(tx, mid); g.lineTo(rx, mid); g.stroke(); g.setLineDash([])
      const rod = (x: number, angle: number, colour: string) => { g.save(); g.translate(x, mid); g.rotate(angle); g.strokeStyle = colour; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -36); g.lineTo(0, -4); g.moveTo(0, 4); g.lineTo(0, 36); g.stroke(); g.restore() }
      rod(tx, tilt, c.text); rod(rx, (num(v.turn) * Math.PI) / 180, c.violet)
      font(g, c['text-2'], 13); g.textAlign = 'center'; g.fillText('transmitter', tx, h - 12); g.fillText('receiver', rx, h - 12)
    }
    return <><Picture draw={draw} tall label={`Transmitter pattern and receiver. ${db(m.received)} received.`} /><Budget low={-90} rows={[['With perfect aim', -90, num(m.best), c['text-3']], ['After aiming', num(m.best), num(m.best) + num(m.gain) - 2.15, c.amber], ['After turning', num(m.best) + num(m.gain) - 2.15, num(m.received), c.amber], ['Received', -90, num(m.received), c.cyan]]} marks={[]} /><p className={b.note}>The blue shape shows how strongly the transmitter sends in each direction. The receiver is drawn turned within the picture. In space, it turns about the line that joins the two.</p></>
  },
  interference: ({ v, m, c }) => {
    const draw: Draw = (g, w, h, t) => {
      const you = w / 2, mid = h / 2, scale = (w / 2 - 40) / 50, a = you - num(v.near) * scale, z = you + num(v.far) * scale
      const rings = (x: number, colour: string, power: number, on: boolean) => { for (let k = 0; k < 4; k++) { const r = ((t * 40 + k * 45) % 180) + 6; g.globalAlpha = on ? (Math.max(0, 1 - r / 180) * (power + 8)) / 38 : 0; g.strokeStyle = colour; g.lineWidth = 2; g.beginPath(); g.arc(x, mid, r, 0, 7); g.stroke() } g.globalAlpha = 1; g.fillStyle = colour; g.beginPath(); g.arc(x, mid, 9, 0, 7); g.fill() }
      rings(a, c.cyan, num(v.power), true); rings(z, c.rose, num(v.other), num(v.busy) > 0)
      g.fillStyle = c.text; g.fillRect(you - 8, mid - 14, 16, 28); font(g, c['text-2'], 13); g.textAlign = 'center'; g.fillText('you', you, mid + 34); g.fillText('yours', Math.max(24, a), mid - 20); g.fillText('the other one', Math.min(w - 42, z), mid - 20)
    }
    return <><Picture draw={draw} animated label="Two transmitters and one receiver" /><Budget low={-110} rows={[['Your signal', -110, num(m.mine), c.cyan], ['The other signal', -110, num(m.theirs), c.rose]]} marks={[['Heat noise', num(m.noise), c['text-3']]]} /><Readout items={[['Yours above the rest', db(m.sinr, 'dB')], ['Without the other one', db(m.snr, 'dB')], ['Theoretical limit', `${num(m.limit).toFixed(0)} Mbit/s`]]} /></>
  },
  wifi: ({ v, m, c }) => {
    const list = neighbourhoods[v.place as string][1]
    const draw: Draw = (g, w, h) => {
      const from = 2400, to = 2485, x = (f: number) => 12 + ((f - from) / (to - from)) * (w - 24), y = (p: number) => 22 + ((-30 - p) / 65) * (h - 58)
      font(g, c['text-3'], 11); g.textAlign = 'center'
      for (let k = 1; k <= 13; k++) { g.strokeStyle = c.line; g.lineWidth = 1; g.beginPath(); g.moveTo(x(channelCentre(k)), 14); g.lineTo(x(channelCentre(k)), h - 30); g.stroke(); g.fillStyle = k === num(v.channel) ? c.text : c['text-3']; g.fillText(String(k), x(channelCentre(k)), h - 12) }
      const hump = (channel: number, p: number, colour: string, alpha: number) => { const mid = channelCentre(channel); g.beginPath(); g.moveTo(x(mid - 11), h - 30); g.lineTo(x(mid - 9), y(p)); g.lineTo(x(mid + 9), y(p)); g.lineTo(x(mid + 11), h - 30); g.globalAlpha = alpha; g.fillStyle = colour; g.fill(); g.globalAlpha = 1; g.strokeStyle = colour; g.lineWidth = 2; g.stroke() }
      for (const o of list) { hump(o.channel, o.dbm, c.amber, 0.08 + o.busy * 0.25); font(g, c['text-2'], 11); g.textAlign = 'center'; g.fillText(`busy ${Math.round(o.busy * 100)}%`, x(channelCentre(o.channel)), y(o.dbm) - 6) }
      hump(num(v.channel), num(v.signal), c.cyan, 0.2); font(g, c.text, 12); g.textAlign = 'center'; g.fillText('you', x(channelCentre(num(v.channel))), y(num(v.signal)) - 6)
    }
    return <><Picture draw={draw} tall label={`Networks on the 2.4 GHz band. You are on channel ${v.channel}.`} /><Readout items={[['Time left for you', `${Math.round(num(m.free) * 100)}%`], ['Above the rest, at worst', db(m.sinr, 'dB')], ['Estimated speed', `${num(m.rate).toFixed(0)} Mbit/s`], ['Best possible here', `${num(m.best).toFixed(0)} Mbit/s`]]} /></>
  },
  bluetooth: ({ v, m, c }) => {
    const wifi = wifiOf(v), r = hop(wifi, v.adaptive as boolean, 1600)
    const draw: Draw = (g, w, h) => {
      const left = 70, columns = 120, cw = (w - left - 8) / columns, ch = (h - 34) / 79, y = (channel: number) => 8 + (78 - channel) * ch
      for (const x of wifi) { const low = channelCentre(x.channel) - 10 - 2402, high = low + 20; g.fillStyle = c.amber; g.globalAlpha = 0.08 + x.busy * 0.22; g.fillRect(left, y(Math.min(78, high)), w - left - 8, (Math.min(78, high) - Math.max(0, low) + 1) * ch); g.globalAlpha = 1; font(g, c['text-2'], 11); g.fillText(`Wi-Fi ${x.channel}`, 6, y((low + high) / 2)) }
      r.hops.slice(0, columns).forEach((p, i) => { g.fillStyle = p.lost ? c.rose : c.cyan; g.fillRect(left + i * cw, y(p.channel) - 1.5, Math.max(2.5, cw - 1), Math.max(4, ch + 1)) })
      font(g, c['text-3'], 11); g.fillText('2,402 MHz', 6, h - 28); g.fillText('2,480 MHz', 6, 16); g.textAlign = 'right'; g.fillText('75 milliseconds', w - 10, h - 6); g.textAlign = 'left'
    }
    return <><Picture draw={draw} tall label={`Bluetooth hops over time. ${num(m.lost).toFixed(0)} per cent are lost.`} /><p className={b.row}><span className={b.key} style={{ '--c': c.cyan } as React.CSSProperties}>arrived</span><span className={b.key} style={{ '--c': c.rose } as React.CSSProperties}>lost, and sent again</span><span className={b.key} style={{ '--c': c.amber } as React.CSSProperties}>used by Wi-Fi</span></p><Readout items={[['Packets lost', `${num(m.lost).toFixed(0)}%`], ['Channels in use', `${m.used} of 79`]]} /></>
  },
  nfc: ({ v, m, c }) => {
    const draw: Draw = (g, w, h, t) => {
      const mid = h / 2, x0 = w * 0.2, scale = (w * 0.66) / 12, x = x0 + num(v.cm) * scale, on = m.awake as boolean
      for (let k = 1; k <= 6; k++) { const size = k * 26 * (1 + 0.04 * Math.sin(t * 4)); g.strokeStyle = c.cyan; g.globalAlpha = 0.5 / k; g.lineWidth = 2; for (const side of [-1, 1]) { g.beginPath(); g.ellipse(x0, mid + side * (30 + size * 0.45), size, size * 0.5, 0, 0, 7); g.stroke() } } g.globalAlpha = 1
      g.strokeStyle = c.text; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, mid - 34); g.lineTo(x0, mid + 34); g.stroke()
      g.save(); g.translate(x, mid); g.rotate((num(v.tilt) * Math.PI) / 180); g.fillStyle = on ? c.mint : c['text-3']; g.fillRect(-4, -46, 8, 92); g.restore()
      if (on) { g.strokeStyle = c.mint; g.lineWidth = 2; g.globalAlpha = 0.5; g.beginPath(); g.arc(x, mid, 60 + 6 * Math.sin(t * 6), 0, 7); g.stroke(); g.globalAlpha = 1 }
      font(g, c['text-2'], 13); g.textAlign = 'center'; g.fillText('reader', x0, h - 14); g.fillText(on ? 'card, awake' : 'card, asleep', Math.min(w - 50, x + 8), h - 14)
    }
    return <><Picture draw={draw} animated tall label={`A reader and a card ${v.cm} centimetres apart. The card is ${m.awake ? 'awake' : 'asleep'}.`} /><Readout items={[['Field at the card', `${num(m.field).toFixed(0)}% of the centre`], ['Voltage in its coil', `${num(m.volts).toFixed(1)} V`], ['The card', m.awake ? 'Awake, and answers' : 'Asleep']]} /></>
  },
  rfid: ({ v, m, c }) => (
    <><Budget low={-100} rows={[['Leaves the reader', -100, num(v.eirp), c.violet], ['Reaches the tag', -100, num(m.arrives), c.cyan], ['Comes back to the reader', -100, num(m.back), c.mint]]} marks={[['Tag wakes at', -18, c.amber], ['Reader hears down to', -80, c.rose]]} />
      <p className={s.verdict} data-ok={m.heard}>{m.heard ? 'The tag is read. It received enough power to start its chip, and answered by reflecting part of the wave.' : m.wakes ? 'The tag is awake, but its echo is too weak for the reader.' : 'The tag stays dead. Not enough power reaches it to start its chip.'}</p>
      <Readout items={[['Distance', si(num(v.metres), 'm')], ['Power at the tag', `${num(m.arrives).toFixed(0)} dBm, ${si(10 ** (num(m.arrives) / 10) / 1000, 'W')}`], ['Echo at the reader', db(m.back)]]} /></>
  ),
  cellular: ({ v, m, c }) => {
    const j = journey(num(v.margin), num(v.shadow)), colours = [c['series-1'], c['series-2'], c['series-3']]
    const draw: Draw = (g, w, h) => {
      const top = 46, bottom = h - 46, x = (km: number) => 12 + (km / 3.2) * (w - 24), y = (p: number) => top + ((-30 - p) / 80) * (bottom - top)
      MASTS.forEach((mast, k) => { g.strokeStyle = colours[k]; g.lineWidth = 3; g.beginPath(); g.moveTo(x(mast.x), 34); g.lineTo(x(mast.x), 12); g.moveTo(x(mast.x) - 7, 34); g.lineTo(x(mast.x), 12); g.lineTo(x(mast.x) + 7, 34); g.stroke(); font(g, c['text-2'], 12); g.fillText(mast.name, x(mast.x) + 12, 26) })
      MASTS.forEach((_, k) => { g.strokeStyle = colours[k]; g.globalAlpha = 0.45; g.lineWidth = 1.5; g.beginPath(); j.points.forEach((p, i) => (i ? g.lineTo(x(p.km), y(Math.max(-110, p.levels[k]))) : g.moveTo(x(p.km), y(p.levels[k])))); g.stroke() }); g.globalAlpha = 1
      j.points.forEach((p, i) => { if (!i) return; g.strokeStyle = colours[p.on]; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x(j.points[i - 1].km), y(j.points[i - 1].levels[p.on])); g.lineTo(x(p.km), y(p.levels[p.on])); g.stroke(); g.fillStyle = colours[p.on]; g.fillRect(x(j.points[i - 1].km), h - 34, x(p.km) - x(j.points[i - 1].km) + 0.6, 10) })
      g.strokeStyle = c.text; g.setLineDash([4, 5]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x(num(v.km)), top - 6); g.lineTo(x(num(v.km)), h - 24); g.stroke(); g.setLineDash([]); font(g, c['text-2'], 12); g.textAlign = 'left'; g.fillText('The bar shows which mast the phone uses.', 12, h - 8)
    }
    return <><Picture draw={draw} tall label={`Signal of three masts along a road. The phone changes ${m.changes} times.`} /><Readout items={[['Changes on the way', num(m.changes)], ['Weakest signal used', db(m.worst)], ['Here it uses', String(m.on)], ['With a signal of', db(m.level)]]} /></>
  },
}

export default function WirelessBench({ config, onChange, report, guide }: BenchProps<'wireless'>) {
  const scene = getScene(config.scene)
  const v = useMemo(() => withDefaults(scene.props, config.set), [scene, config.set])
  const m = useMemo(() => scene.read(v), [scene, v])
  const c = useTokens(['text', 'text-2', 'text-3', 'line', 'line-strong', 'violet', 'cyan', 'mint', 'amber', 'rose', 'sunken', 'surface', 'series-1', 'series-2', 'series-3'])
  useEffect(() => report({ ...m, scene: scene.id }), [m, scene, report])
  const View = views[scene.id]
  return (
    <SceneFrame guide={guide} props={scene.props} values={v} onSet={(key, value) => onChange({ ...config, set: { ...config.set, [key]: value } }, key)}
      choose={guide ? undefined : <label className={b.note}>Scene<select className={b.select} value={scene.id} onChange={(e) => onChange({ scene: e.target.value, set: {} })}>{scenes.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>}>
      <section className={`${b.panel} ${s.scene}`}>{View({ v, m, c })}</section>
      <p className={b.note}><strong>How this is calculated.</strong> {scene.formula} It is an estimate, and not a measurement of real radio waves.</p>
    </SceneFrame>
  )
}
