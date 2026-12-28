import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import { common } from '../device-components'
import { guards } from '../device-security'
import type { DeviceProfile } from '../types'
import { boot, buses, evolution, exchange, flow, layers, press, see, spot, steps, supplies, tour, units, via, view } from '../write'

export default {
  id: 'fitness-tracker',
  tour: tour('You climb the stairs',
    ['It feels each step', 'The motion sensor fills its own small memory while the rest sleeps.', ['motion']],
    ['It counts', 'The chip wakes for a moment, finds the rhythm of climbing and adds the steps.', ['mcu', 'motion']],
    ['It checks your pulse', 'For a few seconds the light flashes, and the higher rate is noted.', ['heart', 'mcu']],
    ['It tells the phone later', 'When the app is opened, it hands over the last hours in one go.', ['antenna', 'mcu', 'battery']]),
  overview: {
    what: 'A light band that measures movement, pulse and sleep, and sends the numbers to an app.',
    problem: 'People misjudge how much they move and how well they sleep. A diary is a nuisance and seldom honest.',
    why: 'Motion sensors made for phones were good enough to count steps, and Bluetooth Low Energy could deliver the result for almost no energy. Leaving out apps and a large screen made weeks of battery life possible.',
    where: 'On wrists day and night, and as rings, clips and patches. Researchers use them to observe large groups.',
    evolution: evolution(['1960s', 'Mechanical step counters are sold in Japan under a name that means “10,000 steps”. The famous target began as a product name.'], ['Around 2009', 'Clip-on trackers upload to a website.'], ['Mid 2010s', 'Optical pulse sensors move to the wrist.'], ['Today', 'Blood oxygen, skin temperature and sleep stages. Rings do the same without a screen.']),
  },
  outside: [view('Front', [
    spot('Display', 160, 142, 'A narrow strip that shows one thing at a time.'), spot('Touch point', 160, 234, 'One area for everything: wake, next, start.'), spot('Band', 160, 40, 'Close, but not tight. A loose band is the most common reason for a wrong pulse.'), spot('Case', 131, 190, 'Plastic, sealed for swimming. The optical sensor and two charging contacts are on the back.'),
  ])],
  hardware: {
    intro: [
      ...simply('Take a smartwatch and remove everything that is not needed for measuring. What remains is one small chip and a few sensors, and a battery that lasts for weeks.'),
      ...technically('One microcontroller with a built-in 2.4 GHz radio replaces the smartwatch’s two processors. Average current is a few hundred microamps, set mainly by how often the optical sensor and the display are on.'),
    ],
    diagram: { label: 'The parts of a fitness tracker around its one chip.', nodes: { accel: ['Motion sensor', 0, 0, 'matter'], heart: ['Optical sensor', 1, 0, 'matter'], display: ['Display', 2, 0, 'machines'], flash: ['Flash storage', 0, 1, 'logic'], mcu: ['Radio microcontroller', 1, 1, 'code'], haptic: ['Vibration motor', 2, 1, 'machines'], battery: ['Battery', 0, 2, 'matter'], phone: ['Phone app', 1, 2, 'machines'] }, links: ['accel>mcu', 'heart>mcu', 'mcu>display', 'mcu<>flash', 'mcu>haptic', 'battery>mcu', 'mcu<>phone'] },
    components: [
      common.radioMcu({ topic: 'mpu-vs-mcu', purpose: 'Does everything: counts, stores, draws and talks.', technical: 'Typically an Arm Cortex-M4 at 64 MHz with 256 KB of RAM and a Bluetooth Low Energy radio. It is asleep for more than 95% of the time.', fails: 'The band stays dark. Putting it on the charger restarts it.' }),
      { id: 'accel', name: 'Motion sensor', what: 'A chip with a weight on tiny silicon springs.', purpose: 'Feels steps and sleep.', how: 'Every swing of the arm moves the weight. During the night, stillness and small twitches hint at how deeply you sleep.', technical: 'Three axes at 25 to 50 Hz for around 10 µA. A buffer inside lets the main chip sleep for a second or more.', inputs: 'Movement', outputs: 'Three numbers, many times a second', connects: 'The microcontroller', fails: 'The day shows no steps at all.', topic: 'sensor-integration' },
      { id: 'heart', name: 'Optical sensor', what: 'Green lights with a light detector.', purpose: 'Finds the pulse.', how: 'More blood absorbs more green light. The rhythm of that change is your pulse.', technical: 'LED current is the largest load after the display, so it runs in bursts: continuously during exercise, and every few minutes at rest.', inputs: 'Light from your skin', outputs: 'A wave with one bump for each beat', connects: 'The microcontroller', fails: 'Missing or jumping values. Clean the window and tighten the band.', topic: 'wearables' },
      { id: 'display', name: 'Display', what: 'A small screen that is usually off.', purpose: 'Shows a number at a glance.', how: 'It lights up when you turn your wrist or touch it, for a few seconds.', technical: 'A small OLED driven over SPI. The picture is drawn straight from a table of characters, without a GPU.', inputs: 'A few kilobytes of picture', outputs: 'Light', connects: 'The microcontroller', fails: 'Dark, while counting goes on. The app still shows everything.', topic: 'spi' },
      common.flash({ common: 'A few megabytes: a week or more of minutes', fails: 'Records are lost between two visits to the phone.' }),
      { id: 'haptic', name: 'Vibration motor', what: 'A tiny weight that is shaken.', purpose: 'Wakes you or tells you about a call without a sound.', how: 'Current through a coil moves a weight on a spring.', inputs: 'A short pulse', outputs: 'A tap', connects: 'The microcontroller, through a transistor', fails: 'Silent alarms stay silent. Check another way of waking up.', topic: 'actuators' },
      common.battery({ common: '100 to 200 mAh, for one to three weeks' }),
      { id: 'phone', name: 'Phone app', what: 'The place where you see your data.', purpose: 'Collects, draws and explains.', how: 'It asks the band for everything new and turns minutes into curves.', technical: 'Many of the figures, such as sleep stages, are worked out in the app or on a server, where they can be improved without touching the band.', inputs: 'Records from the band', outputs: 'Charts, and usually a copy in the cloud', connects: 'Band and internet', fails: 'The band goes on recording for days. Nothing is lost if you sync in time.', topic: 'device-to-cloud' },
    ],
    tradeoffs: [{ type: 'compare', id: 'watch-tracker' }],
  },
  electronics: {
    text: [
      ...simply('Asleep, the whole band draws almost nothing. The secret is to be awake for as short a time as possible, and to do as many things as possible in that moment.'),
      ...technically('The average is what counts: each load’s current times its share of the day. At 100 µA for the display’s share, 80 µA for optics and 40 µA for the rest, a 150 mAh cell lasts about four weeks.'),
      { type: 'visual', visual: 'radio-duty', caption: 'How long the radio is on decides how long the battery lasts.' },
    ],
    supplies: supplies(['Cell', '3.0 to 4.2 V', 'One converter, LEDs, motor'], ['Main supply', '1.8 V', 'Chip, memory, sensors'], ['Display', 'About 10 V, made on demand', 'OLED pixels'], ['Charger', '5 V over two contacts', 'The cell']),
    buses: buses(['SPI', 'Chip, display, flash', 'Pictures and records'], ['I2C', 'Chip and sensors', 'Blocks of readings'], ['Interrupt lines', 'Sensors and chip', '“My buffer is full”']),
  },
  computing: { text: [...simply('There is only one processor, and one program. It never installs anything. That is why it is quick, frugal and hard to break into.'), ...technically('A real-time system with a handful of tasks, or a simple loop driven by [[interrupt|interrupts]]. Radio timing has the highest priority. Step detection runs on blocks of samples with integer arithmetic.')], units: units(['Processor core', 'Counting, drawing, storing'], ['Radio', 'Bluetooth, with its own timing'], ['Sensor’s own logic', 'Counts steps without waking anyone'], ['Real-time clock', 'Ticks all the time, for under a microamp']) },
  software: {
    layers: layers(['Phone app and account', 'Where the band’s numbers become charts.', 'code'], ['Band firmware', 'One program: sensing, storage, display, radio.', 'code'], ['Real-time kernel', 'Decides which task runs, and when to sleep.', 'logic'], ['Hardware', 'One chip and its sensors.', 'matter']),
    boot: boot(['Reset', 'After charging from empty, or an update.'], ['Check', 'The bootloader verifies the firmware.'], ['Clock', 'The time is unknown until the phone tells it.'], ['Counting', 'Within a second, it measures again.']),
    press: press('You touch the display', ['Touch sensor', 'Raises an [[interrupt]].'], ['Chip', 'Wakes in a few microseconds.'], ['Firmware', 'Decides what the next page is.'], ['Display', 'Gets its voltage and shows the time.'], ['Timer', 'Switches it off again after five seconds.']),
    background: 'It counts, measures now and then, and announces itself to the phone about once a second.', updates: 'The app sends a new image over Bluetooth, which can take several minutes. The band checks it before switching over.',
  },
  links: [via('Bluetooth Low Energy', 'nearby', 'Records, settings, call alerts', { technical: 'Standard services such as Heart Rate for live values, and a private service for the stored history.', term: 'bluetooth-le', topic: 'bluetooth-communication' }), via('Phone’s connection', 'world', 'A copy to your account, sent by the app', { topic: 'device-to-cloud' })],
  exchange: exchange('Morning sync', ['Band', 'Phone app', 'Server'], [0, 1, 'I am here', 'Advertising'], [1, 0, 'Connect. Our keys, please'], [1, 0, 'Everything since 23:00'], [0, 1, 'Eight hours, in small pieces'], [1, 0, 'Thank you. Set your clock'], [1, 2, 'Last night, for this account'], [2, 1, 'Sleep score and stages']),
  cloud: { text: [...simply('The band works alone. The app often does not: many will not show you your own data without an account.'), ...technically('Heavy analysis runs on servers across many users. That improves the estimates, and it means that raw health data leaves your hands. A few makers analyse on the phone.')], local: ['Counting and measuring', 'Showing today’s numbers', 'Alarms', 'Sending records to the phone'], online: ['Long-term charts, with many makers', 'Sleep analysis, with many makers', 'Sharing with friends', 'Updates'] },
  security: { features: [guards.privacy({ name: 'Where the data goes', risk: 'Pulse, sleep and routes say a lot about health and habits, and may be shared or sold.', defence: 'Read what the account does with them. Delete the history when you stop using it.' }), guards.wireless({ topic: 'bluetooth-communication' }), guards.updates(), { name: 'Tracking by address', topic: 'wireless-security', risk: 'Some bands announce the same address for years, which lets shops recognise them.', defence: 'Choose one that changes its address, or switch it off where it matters.' }, { name: 'Estimates, not diagnoses', topic: 'wearables', risk: 'Numbers for sleep stages and calories look more exact than they are.', defence: 'Follow the trend over weeks, not the single value. For health questions, ask a doctor.' }] },
  system: {
    diagram: { label: 'From a step to a chart: body, band, phone and server.', nodes: { body: ['Your body', 0, 0], sensors: ['Sensors', 1, 0, 'matter'], mcu: ['Microcontroller', 2, 0, 'code'], flash: ['Band memory', 3, 0, 'logic'], chart: ['Charts', 0, 1, 'machines'], app: ['Phone app', 1, 1, 'code'], ble: ['Bluetooth', 2, 1, 'connection'], server: ['Server', 1, 2, 'connection'], db: ['Database', 2, 2, 'logic'] }, links: ['body>sensors', 'sensors>mcu', 'mcu<>flash', 'mcu<>ble', 'ble<>app', 'app>chart', 'app<>server', 'server<>db'] },
    flows: [
      flow('day', 'A day of steps', steps(['Movement', 'Every step shakes the sensor.', ['body', 'sensors']], ['One number a minute', 'The chip counts and stores the total.', ['sensors', 'mcu', 'flash'], 'A record of a few bytes: minute, steps, intensity, pulse if known.'], ['Handed over', 'When the app opens, the records go across.', ['flash', 'mcu', 'ble', 'app']], ['Seen', 'The app draws the day.', ['app', 'chart']])),
      flow('night', 'A night of sleep', steps(['Lying still', 'Movement stops, the pulse sinks.', ['body', 'sensors']], ['Recorded, not judged', 'The band only stores movement and pulse.', ['sensors', 'mcu', 'flash']], ['Worked out elsewhere', 'In the morning, a model compares the pattern with thousands of nights measured in a laboratory.', ['ble', 'app', 'server', 'db'], 'Agreement with laboratory measurements is fair for asleep or awake, and much weaker for the individual stages.'], ['A chart', 'Read it as an estimate.', ['server', 'app', 'chart']])),
    ],
  },
  specs: { processor: 'One microcontroller at about 64 MHz', memory: 'A few hundred kilobytes', storage: 'A few megabytes', power: 'Lithium-ion cell, about 0.5 Wh', energy: 'Around 1 mW on average', system: 'One program on a real-time kernel', links: 'Bluetooth Low Energy', offline: 'Measuring and storing', updates: 'Through the phone app' },
  learn: { first: ['fitness-trackers', 'iot-sensors-actuators'], further: ['iot-power', 'sensor-integration', 'rtos'], security: ['iot-security', 'wireless-security'], see: [see('How a smartwatch and a smartphone communicate', '/learn/smartwatch-and-smartphone', 'The same radio link, explained in full.'), see('What is a microcontroller?', '/learn/what-is-a-microcontroller', 'The kind of chip at its heart.'), see('Keep data through an outage', '/lab/iot/sensor-to-cloud', 'Cut the line, and see how stored readings survive.'), see('Watch, phone and cloud', '/visualizations/watch-phone-cloud', 'The same journey, from wrist to server.'), see('Charging, protecting and budgeting a battery', '/learn/battery-systems', 'How weeks come out of a tiny cell.')], terms: ['accelerometer', 'microcontroller', 'interrupt', 'bluetooth-le', 'gatt', 'advertising'] },
  references: [cite('ppg', 'How light finds the pulse.'), cite('heartRateService', 'The standard way to send a pulse over Bluetooth.'), cite('blePrimer', 'How the radio saves energy.'), cite('adxl345', 'How a silicon accelerometer works, and its current.')],
} satisfies DeviceProfile
