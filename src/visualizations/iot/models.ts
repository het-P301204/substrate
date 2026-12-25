import { tell, type Moment, type SystemState } from '../diagrams/SystemScene'
import type { Frame } from '../types'

export type Sync = 'pulse' | 'message' | 'find'
/** What happens between a watch, a phone and a cloud service, when parts of the way are missing. */
export function watchStory(what: Sync, near: boolean, internet: boolean): Frame<SystemState>[] {
  // Nothing is broken. What is missing is the way between two of them.
  const start = (m: Moment): Moment => ({ ...m, values: { ...(near ? {} : { radio: 'finds no phone', ble: 'too far away' }), ...(internet ? {} : { app: 'no internet' }), ...m.values } })
  if (what === 'pulse') return tell([
    start({ text: 'Green light shines into the skin, and a sensor measures what comes back. With every beat of the heart it changes a little.', at: ['sensor'], values: { sensor: 'light, 25× a second' } }),
    { text: 'A small processor that uses little energy reads the sensor, and works out 72 beats a minute.', flows: ['amber sensor>mcu: signal'], values: { mcu: '72 beats' } },
    { text: 'The value goes into the watch’s own memory, with its time.', flows: ['mint mcu>flash: 72'], values: { flash: '72 at 10:41' } },
    ...(!near ? [{ text: 'The phone is out of reach. The watch keeps the values and goes on measuring. It can hold days of them.', at: ['flash', 'mcu'], values: { flash: '12 values wait' } }] : [
      { text: 'Every few minutes the radio wakes and sends all new values together, encrypted. Then it sleeps again.', flows: ['mcu>radio: values', 'radio>ble: values'], values: { flash: 'sent' } },
      { text: 'The phone hands them to the app of the watch, which draws the curve.', flows: ['ble>app: values'], values: { app: 'curve' } },
      ...(internet ? [{ text: 'The app sends a copy to the service of the maker, over Wi-Fi or the mobile network.', flows: ['app>cloud: values'] }, { text: 'The service stores it under your account, so that a new phone can show the old curves.', flows: ['mint cloud>store: values'], values: { store: 'your history' } }]
        : [{ text: 'There is no internet. The app keeps the values and will send them later. On the phone you can see everything already.', at: ['app'], values: { app: 'curve, not backed up' } }]),
    ]),
  ])
  if (what === 'message') return tell([
    start(internet ? { text: 'A friend writes to you. The message reaches the service that delivers notifications.', at: ['cloud'], values: { cloud: 'new message' } } : { text: 'A friend writes to you. But the phone has no internet, so the message waits at the service.', at: ['cloud'], values: {} }),
    ...(!internet ? [{ text: 'Neither phone nor watch knows about it. Watches of this kind get their messages through the phone.', at: ['app', 'mcu'] }] : [
      { text: 'The service wakes the phone over a connection that is always kept open.', flows: ['cloud>app: message'], values: { app: 'message' } },
      ...(!near ? [{ text: 'The watch is out of reach. The phone rings by itself, and the watch stays silent.', at: ['app'] }] : [
        { text: 'The phone sees that you wear the watch, and passes a short version on.', flows: ['app>ble: text', 'ble>radio: text'] },
        { text: 'The radio of the watch wakes its processor.', flows: ['amber radio>mcu: wake'], values: { mcu: 'awake' } },
        { text: 'A tap on your wrist, and the text on the display. From the friend’s phone to here, it took about a second.', flows: ['mint mcu>display: text'], values: { display: '“See you at 8?”' } },
      ]),
    ]),
  ])
  return tell([
    start({ text: 'You cannot find your phone, and press a button on the watch.', at: ['display', 'mcu'], flows: ['display>mcu: tap'], values: { display: '“Find phone”' } }),
    ...(near ? [{ text: 'The watch sends one short command over Bluetooth. No internet is needed for this.', flows: ['mcu>radio: ring!', 'radio>ble: ring!'] }, { text: 'The phone rings loudly, even if it was set to silent.', flows: ['amber ble>app: ring!'], values: { app: 'ringing' } }]
      : [{ text: 'The phone does not answer. It is further away than Bluetooth reaches, about ten metres indoors.', at: ['mcu', 'display'], values: { display: '“Not in reach”' } }]),
  ])
}
