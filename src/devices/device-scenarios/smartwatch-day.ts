import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { DeviceScenario } from '../types'

export default {
  id: 'smartwatch-day',
  intro: [
    ...simply('You go for a run in the morning. In the evening you look at a curve on your phone. In between, your heartbeat has passed through a sensor, two processors, two radios and perhaps a data centre.'),
    ...technically('The path crosses three trust domains (watch, phone, cloud) and three very different time scales: microseconds in the sensor, seconds on the watch, hours until the cloud has a copy.'),
    'Follow the stages, or switch something off and see how far the data gets.',
  ],
  diagram: {
    label: 'From skin to chart: wrist, watch, phone, internet and cloud.',
    nodes: { wrist: ['Your wrist', 0, 0], sensors: ['Sensors', 1, 0, 'matter'], mcu: ['Watch processor', 2, 0, 'code'], store: ['Watch memory', 3, 0, 'logic'], view: ['What you see', 0, 1, 'machines'], app: ['Phone app', 1, 1, 'code'], phone: ['Phone’s Bluetooth', 2, 1, 'connection'], ble: ['Watch’s Bluetooth', 3, 1, 'connection'], net: ['Internet', 1, 2, 'connection'], cloud: ['Cloud service', 2, 2, 'connection'], db: ['Database', 3, 2, 'logic'] },
    links: ['wrist>sensors', 'sensors>mcu', 'mcu<>store', 'store>ble', 'ble<>phone', 'phone<>app', 'app>view', 'app<>net', 'net<>cloud', 'cloud<>db'],
  },
  switches: [{ id: 'worn', name: 'Watch on the wrist' }, { id: 'phone', name: 'Phone nearby' }, { id: 'internet', name: 'Internet' }],
  stages: [
    { title: 'You wear the watch', place: 'device', at: ['wrist', 'sensors'], body: 'The back touches your skin. A sensor confirms it. You enter the passcode once, and the watch starts to measure.', technical: 'Skin contact is detected from infrared reflection and capacitance. The passcode releases the locked keys, and skin contact keeps the watch unlocked until you take it off.', without: { worn: { text: 'Without skin contact there is no pulse, and the watch locks itself. It still tells the time.', stops: true } } },
    { title: 'Sensors measure', place: 'device', at: ['wrist', 'sensors'], body: 'Green light goes in, and slightly less of it comes back with every beat. A second chip feels each step.', technical: 'The optical front end digitises the photodiode current in step with the LED pulses. The motion sensor samples at 25 to 100 Hz into its own buffer.' },
    { title: 'The processor receives the readings', place: 'device', at: ['sensors', 'mcu'], body: 'When the sensor’s small memory is full, it wakes the low-power processor. The large one sleeps on.', technical: 'A FIFO watermark [[interrupt]] on a dedicated line, then a block transfer over SPI or I2C.', protocols: ['SPI', 'I2C'] },
    { title: 'Firmware makes sense of them', place: 'device', at: ['mcu'], body: 'It removes the ripples that come from your steps, finds the time between beats, and calculates one number: 142 beats a minute.', technical: 'Adaptive filtering with acceleration as the reference, peak detection, and a quality score that decides whether the value is kept.' },
    { title: 'The watch stores the result', place: 'device', at: ['mcu', 'store'], body: 'One short line for each minute. The raw waves are thrown away.', technical: 'Records carry a timestamp and a sequence number. That number later tells both sides what is still missing.' },
    { title: 'Bluetooth carries it to the phone', place: 'nearby', at: ['store', 'ble', 'phone'], body: 'At their next meeting, the watch hands over all new lines, encrypted.', technical: 'A connection event of Bluetooth Low Energy, with AES-CCM and keys from pairing. The watch deletes records only after they have been confirmed.', protocols: ['Bluetooth Low Energy', 'GATT'], without: { phone: { text: 'The phone is at home. The watch keeps everything in its own memory, often for a week, and hands it over later. Nothing is lost, but the story pauses here.', stops: true } } },
    { title: 'The app receives the data', place: 'nearby', at: ['phone', 'app'], body: 'The app sorts it by time, joins it with your route and stores it on the phone.', technical: 'The health store of the phone keeps it in an encrypted database, and other apps need your permission for each kind of data.' },
    { title: 'A copy goes to the cloud, if you allow it', place: 'cloud', at: ['app', 'net', 'cloud', 'db'], body: 'On Wi-Fi, the phone sends the day to your account. Another device can now show it too.', technical: 'HTTPS with a token for the account. Writes are idempotent, so a repeated upload changes nothing. The best services encrypt so that only your devices hold the key.', protocols: ['HTTPS', 'TLS'], without: { internet: { text: 'No connection, no copy. The phone keeps the data and tries again later. Everything else carries on.' } } },
    { title: 'You look at the curve', place: 'device', at: ['app', 'view'], body: 'The app draws the run: slow start, steep hill, recovery.', technical: 'Drawn from the phone’s own database. The cloud is not needed for this, unless you look on another device.', without: { internet: { text: 'You see the curve on this phone as usual. On your tablet it is missing until the connection returns.' } } },
  ],
  after: [
    { title: 'What needs what', blocks: [{ type: 'concepts', items: [
      { name: 'Only the watch', body: 'Measuring, calculating, storing. Your run is recorded even in a forest without any signal.' },
      { name: 'Watch and phone', body: 'Charts, routes and settings. Bluetooth is enough, though the map behind a route may need the internet.' },
      { name: 'Internet', body: 'Copies on other devices, a new phone, sharing with friends or a doctor.' },
    ] }] },
    { title: 'Why it is built this way', blocks: [...simply('Each step does as little as possible, as late as possible. Radio is expensive, so the watch collects. The phone has more battery, so it does the talking.'), ...technically('Each hop reduces the data: about 100 readings a second become one record a minute. This is the same pattern as in industrial sensor networks: process at the edge, batch, then forward.')] },
  ],
  network: {
    devices: [
      { name: 'Watch', job: 'Measures, stores, and speaks only to its phone.', to: '/how-things-work/smartwatch' }, { name: 'Phone', job: 'Joins two networks: Bluetooth on one side, Wi-Fi or mobile on the other.', to: '/how-things-work/smartphone' },
      { name: 'Router at home', job: 'The way out, when the phone uses Wi-Fi.', to: '/how-things-work/wifi-router' }, { name: 'Servers of the service', job: 'Keep the copy, for your other devices.', to: '/how-things-work/rack-server' },
    ],
    protocols: [
      { name: 'Bluetooth Low Energy', job: 'The last metre, with very little power.', to: '/networks/tables#iot-radios' }, { name: 'GATT', job: 'Values with fixed names, such as “heart rate”.', to: '/explore/wireless/bluetooth-communication' }, { name: 'DNS', job: 'Where is the service?', to: '/networks/protocols#dns' },
      { name: 'TLS and HTTPS', job: 'The way from the phone to the service.', to: '/networks/protocols#tls' },
    ],
    boundaries: [
      { between: 'The watch and other radios nearby', guard: 'Keys from pairing. Without them, a neighbour can notice that a watch is there, and cannot read its values.' }, { between: 'The watch’s data and other apps', guard: 'A permission for each kind of data, which you can take back.' }, { between: 'The phone and the service', guard: 'TLS, and your login.' },
      { between: 'You and the people who run the service', guard: 'Only encryption with keys that stay on your devices, where a service offers it.' },
    ],
    failures: [
      { what: 'The phone is out of range', shows: 'The numbers on the watch are new, those on the phone are old.', look: 'Is Bluetooth on, and is the phone nearby? Nothing is lost while the watch has room.' }, { what: 'The phone saves energy too eagerly', shows: 'Data arrives only when you open the app.', look: 'The battery settings for that app.' },
      { what: 'No internet', shows: 'The phone shows the run, the tablet does not.', look: 'The connection of the phone. The watch plays no part in this.' }, { what: 'The pairing is broken on one side', shows: 'It says connected, and nothing moves.', look: 'Remove the pairing on both devices, then pair again.' },
    ],
    troubleshooting: ['Does the watch itself show new values? If not, it is the sensor or the strap.', 'Do they appear on the phone? If not, look at Bluetooth.', 'Do they appear on another device? If not, look at the internet connection or the account.', 'Change one thing, then wait a few minutes. Transfers happen in batches.'],
  },
  references: [cite('ppg', 'How light finds the pulse.'), cite('blePrimer', 'How the radio link works and saves energy.'), cite('heartRateService', 'The standard form of a pulse value over Bluetooth.'), cite('watchSecurity', 'Skin contact, unlocking and keys on one maker’s watch.')],
} satisfies DeviceScenario
