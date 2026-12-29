import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import { guards } from '../device-security'
import type { DeviceProfile } from '../types'
import { boot, buses, evolution, exchange, flow, layers, press, see, spot, steps, supplies, tour, units, via, view } from '../write'

export default {
  id: 'smartwatch',
  tour: tour('You raise your wrist to check the time',
    ['Motion wakes it', 'The motion sensor keeps watching while everything else sleeps. It recognises the turn of a wrist and sends the processor an interrupt.', ['motion']],
    ['The chip decides', 'The system chip leaves its low-power state, checks the time and works out what to draw.', ['soc']],
    ['The display lights', 'Only the pixels that are needed light up. The display is one of the largest demands on the battery, so it stays on briefly.', ['display', 'battery']],
    ['It catches up quietly', 'While awake it may exchange a few messages with your phone over a short-range radio, then go back to sleep.', ['radio', 'soc']]),
  overview: {
    what: 'A small computer you wear. It measures you all day, shows short pieces of information and works as a partner to your phone.',
    problem: 'A phone lives in a pocket or a bag. It cannot feel your pulse, and taking it out for every message interrupts what you are doing.',
    why: 'Motion sensors, optical sensors and low-energy radios became small and cheap because phones used them by the billion. The wrist is one of the few places on the body where a device can be read at a glance and also touch the skin.',
    where: 'On runners and swimmers, on people who follow their sleep or heart rhythm, at the till as a payment card, and at work where a phone would be in the way.',
    evolution: evolution(
      ['1970s', 'Digital watches replace gears with a quartz crystal and a chip. They do one thing for years on one cell.'],
      ['1980s', 'Watches with calculators and small memories show that a wrist can hold a computer. The buttons are the problem.'],
      ['Around 2010', 'Clip-on step counters send their data to a website and make movement something people follow.'],
      ['From 2013', 'Watches pair with phones over Bluetooth Low Energy, and app stores follow.'],
      ['Since then', 'More sensors, always-on screens and mobile connections of their own. The day of battery life has hardly changed: each gain has been spent on new functions.']),
  },
  outside: [
    view('Front', [
      spot('Screen and glass', 160, 160, 'Shows the interface and feels your finger. The glass is hardened, or sapphire on some models, because it meets door frames all day.'),
      spot('Crown', 233, 145, 'Turns and presses. A sensor inside reads how its shaft rotates. Seals around the shaft keep water out.'),
      spot('Case', 97, 215, 'Aluminium, steel or titanium. It protects, helps to spread heat, and on some models works as part of the antenna.'),
      spot('Strap', 160, 50, 'More important than it looks: the sensors need steady contact with the skin.'),
    ]),
    view('Back', [
      spot('Heart sensor window', 160, 160, 'Green and infrared lights shine out, and detectors between them catch what comes back.'),
      spot('Charging coil', 160, 206, 'Lies in a ring under the back. The stand passes energy to it through a magnetic field, so there is no open contact to corrode.'),
      spot('Microphone and speaker openings', 226, 176, 'Tiny holes in the side, covered by a mesh that lets air through and keeps water out. Some watches push water out again by playing a deep tone.'),
      spot('Strap release', 160, 84, 'Most straps slide or click out. On many watches the service screws or seals are hidden near here.'),
    ], 'smartwatch-back'),
  ],
  hardware: {
    intro: [
      ...simply('A smartwatch does much of what a phone does, with about a tenth of the battery. Its secret is laziness. Nearly all of it is asleep nearly all of the time, and one small part keeps watch and wakes the others.'),
      ...technically('With roughly one watt-hour to spend in a day, average power has to stay in the tens of milliwatts. The architecture is therefore built around duty cycling: an always-on low-power domain, and a high-performance domain that is powered for seconds at a time.'),
      'This describes watches in general. Simpler ones leave out the main processor and run for weeks.',
    ],
    diagram: {
      label: 'The architecture of a smartwatch, with an always-on side and a side that sleeps.',
      nodes: {
        accel: ['Accelerometer', 0, 0, 'matter'], gyro: ['Gyroscope', 1, 0, 'matter'], heart: ['Optical heart sensor', 2, 0, 'matter'], display: ['Display', 3, 0, 'machines'],
        firmware: ['Firmware', 0, 1, 'code'], mcu: ['Low-power controller', 1, 1, 'code'], main: ['Main processor', 2, 1, 'logic'], battery: ['Battery management', 3, 1, 'matter'],
        sensors: ['Other sensors', 0, 2, 'matter'], bluetooth: ['Bluetooth', 1, 2, 'connection'], phone: ['Phone link', 2, 2, 'connection'], cloud: ['Cloud sync', 3, 2, 'connection'],
      },
      links: ['accel>mcu', 'gyro>mcu', 'heart>mcu', 'sensors>mcu', 'firmware>mcu', 'mcu<>main: wake', 'main>display', 'battery>main', 'mcu<>bluetooth', 'bluetooth<>phone', 'phone<>cloud'],
    },
    components: [
      { id: 'main', name: 'Main processor', what: 'A small system on a chip, like the one in a phone.', purpose: 'Runs the apps and draws the screen.', how: 'Like a phone’s chip, only smaller. It works in short bursts and goes back to sleep.', technical: 'A system in package with one or two application cores, a small GPU and memory stacked on top. Powered down between interactions, not just slowed.', inputs: 'Wake-up calls and data', outputs: 'Pictures and decisions', connects: 'Controller, display, memory', common: 'Two Arm cores and 1 to 2 GB of RAM', fails: 'The screen stays dark, but many watches keep counting steps, because the small controller is a separate processor.', topic: 'system-on-chip' },
      { id: 'mcu', name: 'Low-power controller', what: 'A tiny computer that never fully switches off.', purpose: 'Keeps watch while the rest sleeps.', how: 'Counts steps, keeps time and decides whether something is worth waking the big chip for.', technical: 'A Cortex-M class core with a few hundred kilobytes of SRAM, running a real-time system. It can also drive a dimmed clock face alone.', inputs: 'Sensors and radio', outputs: 'Wake-up calls and summaries', connects: 'Sensors, Bluetooth, main processor', common: 'Inside the main chip or beside it', fails: 'Steps, pulse and raising your wrist stop working. The big chip would have to stay awake to replace it, and the battery would be empty within hours.', topic: 'mpu-vs-mcu' },
      { id: 'accel', name: 'Accelerometer', what: 'A silicon chip with a microscopic weight inside.', purpose: 'Feels movement and gravity.', how: 'A microscopic weight on springs lags behind when the watch moves. The chip measures how far.', technical: 'A capacitive MEMS device with three axes, using a few microamps in its low-power mode. Many detect steps and taps in their own logic.', inputs: 'Movement', outputs: 'Acceleration in three directions', connects: 'Low-power controller', common: 'Combined with the gyroscope', fails: 'Steps stop counting, and the screen no longer wakes when you raise your arm.', topic: 'sensor-integration' },
      { id: 'gyro', name: 'Gyroscope', what: 'A chip with a tiny vibrating structure.', purpose: 'Feels turning.', how: 'A tiny structure is kept vibrating. When the watch turns, the vibration is pushed sideways, and the chip senses that.', technical: 'It relies on the Coriolis effect. Since it has to keep vibrating, it uses far more power than an accelerometer and is switched on only when needed.', inputs: 'Rotation', outputs: 'Turning speed around three axes', connects: 'Low-power controller', common: 'Used for gestures, swimming strokes and fall detection', fails: 'Gestures and swimming strokes become guesswork. Steps still work, since they come from the accelerometer.', topic: 'sensor-integration' },
      { id: 'heart', name: 'Optical heart-rate sensor', what: 'Green lights and a light detector, pressed against the skin.', purpose: 'Finds your pulse with light.', how: 'Blood absorbs green light. With each beat there is a little more blood in the skin, and a little less light comes back.', technical: 'Photoplethysmography: LEDs and photodiodes, with an analog front end that detects ripples of around 1% or less on a large constant level. Red and infrared light are added to estimate blood oxygen.', inputs: 'Reflected light', outputs: 'A wave, from which the rate is worked out', connects: 'Low-power controller', common: 'Several LEDs and detectors on the back', fails: 'No pulse, or a wild one. Look for dirt or a loose strap first: they cause most bad readings.', topic: 'wearables' },
      { id: 'sensors', name: 'Other sensors', what: 'A handful of small chips, each with one job.', purpose: 'Notice where you are and what is around you.', how: 'Light, air pressure, compass direction, skin temperature, and satellite positioning in many models.', technical: 'Satellite positioning is one of the most demanding functions, so watches often reduce how often it takes a fix on long activities.', inputs: 'The surroundings', outputs: 'Numbers', connects: 'Low-power controller', common: 'Varies with the price', fails: 'Only its own function goes. Without the compass, for example, maps point the wrong way.', topic: 'iot-sensors-actuators' },
      { id: 'battery', name: 'Battery management', what: 'A tiny lithium-ion cell and the chip that looks after it.', purpose: 'Makes a small supply last.', how: 'Watches how much is left, charges it safely, and switches off whatever is not in use.', technical: 'A lithium-ion cell of 200 to 600 mAh. Charging is usually inductive: a coil in the stand passes energy to a coil in the back.', inputs: 'The charger', outputs: 'Several steady voltages', connects: 'Everything', common: 'One to two days, or weeks in simpler models', fails: 'The watch dies early in the day, or switches off when the radio needs a burst of power.', topic: 'iot-power' },
      { id: 'bluetooth', name: 'Bluetooth', what: 'A short-range radio that sleeps between messages.', purpose: 'Stays in touch with the phone.', how: 'Two radios meet at agreed moments and sleep in between.', technical: 'Bluetooth Low Energy, with the connection interval adjusted to what the watch is doing.', inputs: 'Small messages', outputs: 'Small messages', connects: 'The phone', common: 'Together with Wi-Fi and contactless payment', fails: 'Notifications stop. The watch keeps recording, and hands over its data when the link is back.', topic: 'bluetooth-communication' },
      { id: 'display', name: 'Display', what: 'A small, bright screen with a touch layer on top.', purpose: 'Shows just enough.', how: 'Each point makes its own light, so black areas cost nothing. That is why watch faces are mostly dark.', technical: 'OLED with a backplane that can hold an image at a refresh rate as low as 1 Hz for the always-on face.', inputs: 'Pictures', outputs: 'Light', connects: 'Main processor, or the small controller when dimmed', common: 'Round or square, about 3 to 4 cm across', fails: 'You cannot read it, but recording and vibration usually go on.', topic: 'smartwatches' },
      { id: 'firmware', name: 'Firmware', what: 'The software stored in the watch’s own chips.', purpose: 'The programs in the small chips.', how: 'It decides what counts as a step and what counts as a raised wrist. An update can make both better without any new hardware.', technical: 'Signed images, checked at start-up. Updates are downloaded by the phone and installed while the watch is charging.', inputs: 'Updates', outputs: 'Behaviour', connects: 'Controller, sensors, radio', common: 'Several separate images', fails: 'A failed update can leave it showing only a logo. Most watches then ask to be restored with the phone.', topic: 'ota-updates' },
      { id: 'phone', name: 'Phone connection', what: 'The other half of the pair, running the maker’s app.', purpose: 'Borrows what the watch lacks.', how: 'The phone passes on notifications and lends its internet connection. The watch sends back what it measured.', technical: 'If Bluetooth is out of range, many watches fall back to a known Wi-Fi network and find the phone through a server.', inputs: 'Notifications, maps, time', outputs: 'Health data and replies', connects: 'Bluetooth on both sides', common: 'Works best with one maker’s phones', fails: 'The watch tells the time, records and pays as before. It cannot fetch messages or maps, unless it has its own connection.', topic: 'smartwatches' },
      { id: 'cloud', name: 'Cloud synchronisation', what: 'A copy of your records in your account.', purpose: 'Keeps a copy and joins your devices.', how: 'The phone uploads new data now and then. A new phone or a website can then show your history.', technical: 'Records carry times and unique identifiers, so that sending one twice does no harm. The strongest designs encrypt with keys that only your devices have.', inputs: 'Data from the phone', outputs: 'The same data elsewhere', connects: 'The phone, over the internet', common: 'Optional, and worth a look in the settings', fails: 'Nothing changes on your wrist. New data waits in the phone until the service answers again.', topic: 'device-to-cloud' },
    ],
    tradeoffs: [{ type: 'examples', items: [
    { title: 'Always on, or all week', body: 'A face that never goes dark is convenient. A watch that hides it can last much longer.' },
    { title: 'Measure often, or gently', body: 'Checking the pulse every second gives a finer picture of your heart, and empties the battery far sooner than every ten minutes.' },
    { title: 'Small, or clever', body: 'Every sensor and antenna needs space next to the skin or the glass, and there is very little of either.' },
  ] }],
  },
  electronics: {
    text: [
      ...simply('Everything runs from one small cell. Its voltage falls slowly as it empties, but the chips want theirs perfectly steady. A power chip sits in between. It makes several steady voltages, and it can switch each one off.', 'Two clocks run the watch. A slow one ticks 32,768 times a second and never stops, because that is what keeps the time. A fast one runs only while there is work to do.'),
      ...technically('Supplies are split into an always-on domain and several switched ones. Leakage in unused blocks would cost more than the work itself, so they are cut off entirely and not merely left idle.', 'A 32.768 kHz crystal feeds a 15-stage divider, which gives exactly one pulse a second. The main clocks come from phase-locked loops that are powered down between bursts.', 'The optical front end is the demanding analog part. A [[current]] of nanoamps from the photodiode is amplified, filtered and digitised, in time with the LED pulses.'),
      { type: 'formula', tex: 't = \\frac{Q \\times V}{P}', inputs: [
        { symbol: 'Q', name: 'Battery capacity', unit: 'Ah', min: 0.2, max: 0.6, value: 0.3, step: 0.01 }, { symbol: 'P', name: 'Average power', unit: 'W', min: 0.003, max: 0.12, value: 0.03, log: true },
      ], result: { symbol: 't', name: 'Running time', unit: 'h', of: ({ Q, P }) => (Q * 3.85) / P }, say: (_, t) => (t < 24 ? 'Less than a day. The watch needs charging before bedtime.' : t < 72 ? 'A day or two: typical for a watch with a bright screen and apps.' : 'Many days. That is possible only if the main processor hardly ever runs.') },
      'The voltage here is fixed at 3.85 V, a common nominal value.',
    ],
    supplies: supplies(['Battery', '3.0 to 4.4 V, falling', 'Power management, vibration motor'], ['Logic', 'About 0.6 to 1.1 V', 'Processor cores, raised and lowered with their speed'], ['Memory and sensors', '1.1 to 1.8 V', 'RAM, flash, motion and optical sensors'], ['Display', 'Several volts, positive and negative', 'The light-emitting pixels']),
    buses: buses(['I2C or I3C', 'Sensors and controller', 'Settings and slow readings'], ['SPI', 'Motion sensor, flash', 'Blocks of samples, quickly'], ['MIPI DSI', 'Processor and display', 'Finished pictures'], ['Interrupt lines', 'Sensors and controller', 'A single “come and look”']),
  },
  computing: {
    text: [
      ...simply('There are two computers in here. The small one is always awake and uses almost nothing. The large one can draw smooth pictures, and spends most of the day switched off. Nearly every clever idea in a watch is about letting the small one do more.'),
      ...technically('This is a heterogeneous design: a microcontroller-class core in an always-on domain, and one or more application cores behind a power switch. They share data through a small block of retained memory and wake each other with [[interrupt|interrupts]].', 'Fixed-function blocks reduce the load further. The motion sensor counts steps in its own logic, the display controller refreshes from its own memory, and a small neural accelerator recognises spoken words or workouts.'),
      'The main chip has 1 to 2 GB of working memory. Flash of 16 to 64 GB keeps the system, apps and music. The small controller has memory of its own, so it can go on counting while the rest is switched off.',
    ],
    units: units(['Always-on core', 'Sensors, step counting, timekeeping, radio events'], ['Application cores', 'Apps, animations, voice'], ['GPU', 'Draws the interface at up to 60 frames a second'], ['Neural accelerator', 'Recognises a workout or a word, on newer models'], ['Secure element', 'Holds payment keys, away from the rest']),
  },
  software: {
    layers: layers(
      ['Apps and watch faces', 'Short interactions. Many show only what their phone app prepared.', 'code'],
      ['System services', 'Notifications, health records, workout detection, payments.', 'code'],
      ['Main operating system', 'watchOS, Wear OS or the maker’s own. It gives each app a few seconds and then freezes it.', 'code'],
      ['Drivers and sensor hub', 'Collect readings on the small controller and pass on summaries.', 'code'],
      ['Real-time firmware', 'Runs on the small controller, where a missed deadline would mean a missed heartbeat.', 'logic'],
      ['Hardware', 'Two processors, sensors, radio.', 'matter']),
    boot: boot(
      ['Boot ROM', 'Code fixed in the chip checks the signature of the bootloader.'],
      ['Bootloader', 'Sets up memory and power, and checks the system in the same way.'],
      ['Sensor firmware', 'The small controller gets its program and starts counting. It will not stop until the battery is empty.'],
      ['Operating system', 'Drivers, services, then the watch face. This takes a minute or so, and that is why watches are almost never switched off.'],
      ['Unlock', 'Health records and payment cards stay locked until the first passcode.']),
    press: press('You press the crown',
      ['Button', 'Closes a contact. The voltage on one pin changes.'], ['Controller', 'Waits a few milliseconds, in case the contact bounces, and wakes the main processor.'], ['Kernel', 'Its driver turns the interrupt into an event.'], ['System service', 'Decides who gets it: here, the home screen.'], ['GPU', 'Draws the first frame.'], ['Display controller', 'Leaves its dimmed mode and shows it. About a tenth of a second has passed.']),
    background: 'While you are not looking, the watch counts steps, checks your pulse now and then, keeps its link to the phone and records your sleep. Apps get only short, scheduled turns.',
    updates: 'The phone downloads the update, checks it and passes it on. The watch installs it only on its charger with enough in the battery, because losing power halfway is the most dangerous moment.',
  },
  links: [
    via('Bluetooth Low Energy', 'nearby', 'Steps, pulse, notifications, settings', { technical: 'Notifications travel over GATT services. On iPhone, the documented one is the Apple Notification Center Service.', term: 'bluetooth-le', topic: 'bluetooth-communication' }),
    via('Bluetooth audio', 'nearby', 'Music to earbuds', { topic: 'bluetooth' }),
    via('Wi-Fi', 'home', 'Updates and music, when the phone is far away', { term: 'wifi', topic: 'wifi-communication' }),
    via('NFC', 'nearby', 'Payments and tickets, within about 4 cm', { technical: '13.56 MHz. A one-time code replaces the card number.', term: 'nfc', topic: 'nfc-rfid' }),
    via('Satellite positioning', 'world', 'It only listens. Your route is worked out on the wrist', { technical: 'Signals from at least four satellites give position and time. The receiver sends nothing.', topic: 'gnss' }),
    via('Mobile network', 'world', 'Calls and messages without a phone, on some models', { technical: 'An eSIM shares the phone’s number. It is the most power-hungry link of all.', topic: 'cellular-networks' }),
  ],
  exchange: exchange('Handing over the last hour of steps', ['Watch', 'Phone', 'Cloud service'],
    [0, 1, 'I am here', 'Advertising, or the next connection event if they are still connected'],
    [1, 0, 'I know you. Let us use our keys', 'Encryption starts with the long-term key from pairing'],
    [0, 1, 'I have new records since number 4,210', 'A GATT notification with the latest sequence number'],
    [1, 0, 'Send them'],
    [0, 1, 'Sixty small records', 'Split into packets, each acknowledged by the link layer'],
    [1, 0, 'Received up to 4,270', 'Now the watch may delete them'],
    [1, 2, 'Later, on Wi-Fi: the same records, encrypted', 'HTTPS, with a token that belongs to the account'],
    [2, 1, 'Stored']),
  cloud: {
    text: [
      ...simply('The watch hardly ever talks to the internet itself. The phone does that for it. Your account keeps a copy of the records, so that a new watch or another device can show them.'),
      ...technically('The phone acts as the go-between. It holds the account token, batches uploads and resolves conflicts by time and record identifier. In end-to-end encrypted designs the server stores data it cannot read, so it also cannot help you if you lose every key.', 'Notifications come the other way: an app’s server hands a message to the push service of the phone maker, which keeps one connection open to each phone.'),
    ],
    local: ['Showing the time', 'Counting steps and measuring pulse', 'Recording a workout and its route', 'Alarms and timers', 'Paying at a terminal, for a limited number of times', 'Showing messages that the phone has already received'],
    online: ['Copying your history to other devices', 'Weather and maps', 'New messages, through the phone', 'Spoken questions, on many models', 'Downloading an update'],
  },
  security: {
    text: ['A watch knows when you sleep, where you run and how your heart behaves. It can also pay.'],
    features: [
      { name: 'Worn or not', topic: 'wearables', risk: 'A lost or stolen watch can still pay and show messages.', defence: 'The sensor on the back notices when the watch leaves your skin. It then locks, and asks for the passcode.', technical: 'Loss of skin contact removes the unlocked keys from memory. Payment keys sit in a secure element that also checks the lock state.' },
      guards.wireless({ name: 'Paired once', risk: 'Somebody nearby listens to the link, or pretends to be your phone.', defence: 'The keys made at pairing protect everything that follows. Compare the number or picture on both screens, and erase the watch before you sell it.', topic: 'bluetooth-communication' }),
      guards.storage({ risk: 'Health records are read from a stolen watch.' }),
      guards.secureBoot(), guards.updates(),
      guards.permissions({ risk: 'An app quietly collects your pulse or location.', defence: 'Health data needs separate permission for each kind. Check the list now and then.' }),
      guards.privacy({ name: 'Health data', risk: 'The most sensitive thing it holds may end up with an employer, an insurer or an advertiser.', defence: 'Check who receives it, and choose services that encrypt it so that only your devices can read it.' }),
      { name: 'Helpful, not medical', risk: 'You trust a number that is wrong.', defence: 'Unless a function is approved as a medical device where you live, treat its readings as a hint. Movement, a loose strap, tattoos and cold can all affect an optical sensor.' },
    ],
  },
  system: {
    diagram: {
      label: 'The whole system around a smartwatch: body, watch, phone, internet and cloud.',
      nodes: {
        you: ['You', 0, 0], sensors: ['Sensors', 1, 0, 'matter'], mcu: ['Low-power controller', 2, 0, 'code'], store: ['Watch memory', 3, 0, 'logic'],
        display: ['Display', 0, 1, 'machines'], main: ['Main processor', 1, 1, 'logic'], ble: ['Bluetooth', 2, 1, 'connection'], push: ['Notification service', 3, 1, 'connection'],
        haptic: ['Vibration motor', 0, 2, 'machines'], app: ['Phone app', 1, 2, 'code'], phone: ['Phone', 2, 2, 'machines'], net: ['Internet', 3, 2, 'connection'],
        other: ['Your other devices', 1, 3, 'machines'], db: ['Database', 2, 3, 'logic'], api: ['Cloud service', 3, 3, 'connection'],
      },
      links: ['you>sensors', 'sensors>mcu', 'mcu<>store', 'mcu<>main', 'main>display', 'main<>ble', 'main>haptic', 'ble<>phone', 'phone<>app', 'phone<>net', 'push>net', 'net<>api', 'api<>db', 'db>other'],
      frames: [{ name: 'On your wrist', from: [1, 0], to: [3, 0] }],
    },
    flows: [
      flow('activity', 'It records a walk', steps(
        ['You set off', 'Your arm swings. The motion sensor produces a wave with one bump for each step.', ['you', 'sensors']],
        ['It recognises walking', 'The controller sees a regular rhythm and decides that this is a walk.', ['sensors', 'mcu'], 'A classifier runs on windows of a few seconds: dominant frequency, variance, orientation. A minimum number of steps must follow before any are counted.'],
        ['It writes minutes, not movements', 'Raw readings are thrown away. One short line for each minute is kept.', ['mcu', 'store'], 'Reducing 100 readings a second to one record a minute saves both memory and radio time by a factor of thousands.'],
        ['You see a total', 'When you look, the main processor adds up the lines and draws a ring or a number.', ['store', 'mcu', 'main', 'display']])),
      flow('movement', 'It measures movement', steps(
        ['A weight lags behind', 'Inside the sensor, a tiny weight on springs moves less than the case around it.', ['you', 'sensors'], 'The displacement changes a capacitance by a tiny amount. That is converted to a digital value at 25 to 100 Hz.'],
        ['The sensor collects', 'It fills its own small memory first, and wakes nobody.', ['sensors'], 'Reading a full buffer once a second costs far less than a hundred separate interrupts.'],
        ['Three directions become one', 'The controller combines acceleration and rotation, and works out how the wrist is held.', ['sensors', 'mcu'], 'Sensor fusion: the gyroscope is quick and drifts, the accelerometer is noisy and does not. A filter takes the best of both.'],
        ['A gesture is found', 'Turned towards your face? Then wake the screen. Not turned? Then sleep on.', ['mcu', 'main', 'display']])),
      flow('readings', 'It takes your pulse', steps(
        ['Light goes in', 'Green light shines into the skin many times a second, each flash far shorter than a blink.', ['sensors', 'you']],
        ['A little comes back', 'Blood absorbs green. With every beat, slightly less returns.', ['you', 'sensors'], 'The pulsing part is often around 1% or less of the signal. Ambient light is sampled between flashes and subtracted.'],
        ['Steps are removed', 'Walking also moves the blood. The motion sensor shows which ripples come from your arm.', ['sensors', 'mcu'], 'Adaptive filtering, with acceleration as the reference. It is hardest when step rate and pulse are nearly the same.'],
        ['One number is stored', 'The time between beats gives the rate. It is stored with the time and a note on how good the reading was.', ['mcu', 'store']])),
      flow('to-phone', 'It sends data to the phone', steps(
        ['An appointment', 'Watch and phone meet by radio at agreed moments. In between, both radios sleep.', ['main', 'ble', 'phone', 'mcu'], 'Connection events at tens to hundreds of milliseconds, with peripheral latency when there is nothing to say.'],
        ['Only what is new', 'The watch sends the records since last time.', ['store', 'mcu', 'main', 'ble']],
        ['Scrambled on the way', 'Each packet is encrypted with a key that both have known since pairing.', ['ble', 'phone'], 'AES-CCM, with a counter that makes a replayed packet useless.'],
        ['Confirmed, then deleted', 'The phone says what it has. Only then does the watch free the space.', ['phone', 'app', 'ble', 'main', 'store', 'mcu']])),
      flow('sync', 'It reaches the cloud', steps(
        ['The phone waits for a good moment', 'It gathers records and sends them when it is on Wi-Fi or charging.', ['app', 'phone']],
        ['It proves who it is', 'A token, received when you signed in, shows the account they belong to.', ['phone', 'net', 'api'], 'HTTPS with a short-lived access token. The watch itself never holds your account password.'],
        ['Stored once', 'Every record has its own number, so a repeat does no harm.', ['api', 'db'], 'Writes are idempotent, keyed on a unique identifier. That matters because mobile connections break off all the time.'],
        ['Seen elsewhere', 'Your tablet or a website can now show the walk.', ['db', 'other']])),
      flow('notification', 'It taps you for a message', steps(
        ['A friend writes', 'The message goes to the app’s server, which asks the notification service to tell your phone.', ['push', 'net']],
        ['The phone decides', 'It is locked and in your bag, so it passes the message on to your wrist.', ['net', 'phone', 'ble'], 'If the phone screen is on, most systems show it there and leave the watch alone.'],
        ['Main processor awake', 'The watch receives a title and a few lines, not the whole app.', ['ble', 'main']],
        ['A tap', 'A small weight in the motor moves sharply. If you raise your wrist, the text appears.', ['main', 'haptic', 'display', 'you']])),
      flow('walk', 'A walk, part by part', [
      { title: 'You start walking', body: 'The motion sensor feels a regular swing. The small controller recognises steps and begins to count. Everything else sleeps.', technical: 'The accelerometer samples at 25 to 100 Hz into its own buffer, and interrupts the controller only when it is full.', at: ['accel', 'mcu', 'firmware'] },
      { title: 'It looks at your pulse', body: 'Every few minutes, green lights flash into your skin and a detector watches the reflection.', technical: 'Ambient light is measured between flashes and subtracted. Motion data helps remove ripples that come from your steps and not from your heart.', at: ['heart', 'accel', 'mcu'] },
      { title: 'You raise your wrist', body: 'The turn of your arm is recognised. Now the main processor wakes and draws the time and your steps.', at: ['gyro', 'accel', 'mcu', 'main', 'display', 'battery'] },
      { title: 'It tells the phone', body: 'At the next radio meeting, the watch hands over the new steps.', at: ['mcu', 'bluetooth', 'phone'] },
      { title: 'And later, the cloud', body: 'If you have allowed it, the phone sends a copy to your account, so that you can see the walk on other devices.', at: ['phone', 'cloud'] },
      ], 'hardware'),
    ],
  },
  specs: { processor: 'Two processors: a small one always on, a larger one in bursts', memory: '1 to 2 GB', storage: '16 to 64 GB of flash', power: 'Lithium-ion cell, about 1 to 2 Wh', energy: 'Tens of milliwatts on average', system: 'watchOS, Wear OS or a maker’s own', links: 'Bluetooth LE, Wi-Fi, NFC, positioning; mobile on some', offline: 'Nearly everything except messages and maps', updates: 'Through the phone, on the charger' },
  learn: {
    first: ['wearables', 'iot-sensors-actuators', 'bluetooth'], further: ['smartwatches', 'iot-power', 'sensor-integration', 'bluetooth-communication'], security: ['iot-security', 'device-identity', 'wireless-security'],
    see: [see('How a smartwatch and a smartphone communicate', '/learn/smartwatch-and-smartphone', 'Set how often the radio wakes, and see what happens to the battery.'), see('How sensors work', '/learn/how-sensors-work', 'Turn a voltage into a number yourself.'), see('Signal scope', '/lab/signal', 'See why a sensor has to be read often enough.'), see('Hop with Bluetooth', '/lab/wireless/bluetooth-hopping', 'The radio trick that keeps watch and phone together beside a busy Wi-Fi.'), see('A smartwatch in layers', '/visualizations/smartwatch-model', 'Open a watch layer by layer.'), see('Charging, protecting and budgeting a battery', '/learn/battery-systems', 'How to make a small cell last as long as promised.')],
    terms: ['accelerometer', 'mems', 'bluetooth-le', 'gatt', 'advertising', 'pairing', 'imu', 'interrupt'],
  },
  references: [cite('ppg', 'How green light measures the pulse.'), cite('adxl345', 'How a silicon accelerometer works.'), cite('blePrimer', 'How the radio link saves energy.'), cite('watchSecurity', 'How one maker protects the link between watch and phone.'), cite('oled', 'Why dark screens save energy on OLED.'), cite('ancs', 'How an iPhone passes notifications to an accessory.')],
} satisfies DeviceProfile
