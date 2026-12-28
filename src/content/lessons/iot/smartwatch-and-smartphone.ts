import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'smartwatch-and-smartphone',
  intro: {
    what: 'A smartwatch and a phone share information over a short-range radio, usually Bluetooth Low Energy. The phone sends notifications and time. The watch sends steps, heart rate and taps.',
    why: 'A watch is too small for a big battery, a keyboard or, in most cases, a mobile connection of its own. The phone in your pocket has all three. Working together, each does what it is good at.',
    problem: 'Radios are hungry, and a watch battery holds perhaps a tenth of the energy in a phone’s. The two must stay in touch all day while hardly ever talking, and nobody else may listen in or pretend to be one of them.',
    where: 'The same technique joins earbuds, fitness bands, glucose monitors, bicycle sensors, door locks and location tags to a phone.',
    engineer: 'It is a compact lesson in designing with limits. Every decision, from how often the radios meet to where the data is processed, is a trade between speed, battery and privacy.',
  },
  simple: [
    { type: 'statement', text: 'Two friends agree to meet on the same bench, every few minutes, for ten seconds. The rest of the time, both are asleep.' },
    'At each meeting they ask: “Anything new?” Usually the answer is no, and they go back to sleep at once. If there is news, they pass it on. Because both know exactly **when** to come, neither has to sit on the bench waiting.',
    'That is how a watch and a phone stay connected. The meetings come several times a second and last a few thousandths of a second. In between, both radios are off. This is why a radio link can run all day from a battery the size of a coin.',
    'But how did they find each other the first time? The watch **called out** now and then: “I am a watch, is anyone there?” The phone was listening and answered. Then you confirmed that this was the right pair, by comparing a number or scanning a pattern on the screen. At that moment they agreed on a secret, and they have used it to recognise each other ever since.',
    { type: 'note', title: 'Where the picture stops being true', text: 'The friends always meet on the same bench. The two radios change to a different channel for every meeting, following a pattern that both know. If one channel is noisy, the next one probably is not.' },
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Bluetooth Low Energy', body: 'A kind of Bluetooth made for small, occasional messages. It is not the same as the kind that streams music to older headphones.', term: 'bluetooth-le' },
      { name: 'Advertising', body: 'Short messages that a device sends out so that others can find it.', term: 'advertising' },
      { name: 'Pairing', body: 'The first meeting, in which the two agree on secret keys. Remembering them for next time is called bonding.', term: 'pairing' },
      { name: 'Connection interval', body: 'The time between two meetings. Shorter means quicker answers and a shorter battery life.' },
      { name: 'Service', body: 'A labelled group of data on a device, such as “heart rate” or “battery”.', term: 'gatt' },
      { name: 'Notification', body: 'In Bluetooth’s own language, a value sent the moment it changes, without being asked for.' },
    ] },
    { type: 'visual', visual: 'radio-duty', caption: 'A simplified model: each meeting lasts 3 ms at 6 mA, and the radio uses 3 µA asleep. Real chips differ, but the shape of the trade does not.' },
    'Slide it from one end to the other. At 15 milliseconds the watch would react almost instantly, but its radio would use about thirteen times as much as at 200. At one second it uses very little, but every tap would feel slow. Devices change the interval as they go: short while you are using them, long when you are not.',
  ],
  inside: [
    'Follow one message, from a friend’s phone to a tap on your wrist.',
    { type: 'walk', title: 'A message reaches your wrist', diagram: {
      label: 'A message comes from the internet to the phone’s modem and operating system, crosses Bluetooth, and wakes the watch’s processor, screen and vibration motor.',
      nodes: { cloud: ['Message server', 0, 0, 'connection'], modem: ['Phone modem', 1, 0, 'connection'], os: ['Phone system', 2, 0, 'code'], radioP: ['Phone Bluetooth', 2, 1, 'connection'], radioW: ['Watch Bluetooth', 1, 1, 'connection'], small: ['Low-power processor', 0, 1, 'logic'], main: ['Main processor', 1, 2, 'logic'], screen: ['Display', 0, 2, 'machines'], haptic: ['Vibration motor', 2, 2, 'machines'] },
      links: ['cloud>modem: internet', 'modem>os', 'os>radioP: summary', 'radioP<>radioW: encrypted', 'radioW>small: interrupt', 'small>main: wake up', 'main>screen', 'main>haptic'],
    }, steps: [
      { title: 'It arrives at the phone', body: 'The message comes over the mobile network or Wi-Fi. The phone decides whether it deserves your attention, and whether the watch should show it.', at: ['cloud', 'modem', 'os'] },
      { title: 'Shorten it', body: 'The phone prepares a small summary: which app, who, and the first few words. The watch does not need the rest yet.', technical: 'On iPhones, a published service called ANCS lets an accessory be told about new notifications and then ask for only the attributes it wants, such as title and message.', at: ['os', 'radioP'] },
      { title: 'Wait for the next meeting', body: 'Nothing is sent until the agreed moment. That may be a fraction of a second away.', technical: 'Data is queued until the next connection event. The two hop to the next data channel, and exchange packets back and forth until neither has more.', at: ['radioP', 'radioW'] },
      { title: 'A quiet awakening', body: 'The watch’s radio hands the message to a small, frugal processor. It checks that the message is worth waking the big one for.', technical: 'The link layer decrypts and checks the packet, then raises an [[interrupt]]. The low-power processor filters by rules such as “do not disturb”.', at: ['radioW', 'small'] },
      { title: 'Tap, tap', body: 'The main processor wakes, draws the message, and gives the motor a short rhythm. If you do not raise your wrist, the screen may never light up at all.', at: ['small', 'main', 'screen', 'haptic'] },
    ] },
    'The way back works the same. When you press “reply”, a few bytes go to the phone, and the phone does the heavy work of sending the message.',
  ],
  deep: [
    ...simply(
      'What if you leave the phone at home? Many watches have a second plan. If Bluetooth is out of reach but a known Wi-Fi network is not, watch and phone can find each other over the internet instead. Some watches also have their own mobile connection. Each step up costs more battery, so the watch always prefers the smallest radio that will do.',
      'And where do your steps and heartbeats end up? First in the watch, which collects them for hours if it must. When the phone is near, the watch hands over what is new. The phone may then pass a copy to an online account. At every hop there is a question worth asking: who can see it there?',
      { type: 'expand', title: 'Why does the watch sometimes catch up all at once?', text: 'If the two have been apart, the watch keeps its measurements with the time of each one. When they meet again, it sends the backlog in a burst. The graph on your phone then fills in backwards, as if you had never been away.' },
    ),
    ...technically(
      'Bluetooth Low Energy divides the 2.4 GHz band into 40 channels, each 2 MHz wide. Three of them, spread out to avoid the busiest Wi-Fi channels, are the primary advertising channels. The rest carry data. A connection hops among them, and the two sides drop channels that keep failing, which is called adaptive frequency hopping.',
      'Within a connection, data is organised by the Generic Attribute Profile ([[gatt|GATT]]):',
      { type: 'code', language: 'text', title: 'The standard heart rate service', code: 'Service         0x180D  Heart Rate\n  Characteristic  0x2A37  Heart Rate Measurement\n    properties: notify\n    value:      00 48\n  Characteristic  0x2A38  Body Sensor Location\n    properties: read\n    value:      02', notes: [
        { line: 1, text: 'Services with 16-bit numbers are standardised, so any phone can use any maker’s heart rate sensor.' },
        { line: 3, text: 'Notify means the watch may send a new value on its own. The phone does not have to keep asking, which saves energy on both sides.' },
        { line: 4, text: 'The first byte holds flags. The second is the rate: hexadecimal 48 is 72 beats per minute.' },
        { line: 7, text: 'The value 2 means “wrist” in the list that the standard defines.' },
      ] },
      'Average radio current is set by the duty cycle. **Peripheral latency** improves on it: the watch may skip a set number of meetings when it has nothing to say, and can still use the very next one when it does. The price is paid in the other direction: news from the phone may have to wait until the watch listens again. The interval has traditionally ranged from 7.5 milliseconds to 4 seconds. Bluetooth 6.2 allows devices that support it to go as low as 375 microseconds, for game controllers and similar uses.',
      { type: 'formula', tex: 't = \\frac{C}{I_{base} + I_{on}\\,\\dfrac{d}{T}}', inputs: [
        { symbol: 'C', name: 'battery capacity', unit: 'Ah', min: 0.1, max: 0.6, step: 0.01, value: 0.3 },
        { symbol: 'I_base', name: 'everything else in the watch', unit: 'A', min: 0.001, max: 0.03, value: 0.008, log: true },
        { symbol: 'T', name: 'connection interval', unit: 's', min: 0.0075, max: 4, value: 0.1, log: true },
      ], result: { symbol: 't', name: 'battery life, in hours', unit: '', of: (v) => v.C / (v.I_base + (0.006 * Math.min(1, 0.003 / v.T))) }, say: (v) => { const radio = 0.006 * Math.min(1, 0.003 / v.T); const share = Math.round((100 * radio) / (radio + v.I_base)); return `The Bluetooth link accounts for ${share < 1 ? 'less than 1' : share}% of the energy. ${share < 5 ? 'The screen and processor matter far more here.' : 'Meeting less often would clearly help.'}`; } },
    ),
    { type: 'compare', id: 'bluetooth-wifi' },
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartwatch', body: 'Unlocking a computer with a watch depends on more than being connected. The devices also estimate how far apart they are, so that a watch in the next room does not count.', to: '/how-things-work/smartwatch' },
      { title: 'Wireless earbuds', body: 'They need a steady stream instead of small messages. Newer ones use an audio mode that is also built on Bluetooth Low Energy.', to: '/how-things-work/wireless-earbuds' },
      { title: 'Medical sensors', body: 'A glucose sensor sends one small reading every few minutes and lasts for days or weeks on a tiny cell. If the phone is away, it keeps the readings.' },
      { title: 'Location tags', body: 'A lost tag only advertises. Any passing phone that hears it can report the place, without learning whose it is. The tag changes its identity regularly to prevent tracking.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts on both sides of the link between a phone and a watch, and the online account beyond.',
      nodes: { app: ['Companion app', 0, 0, 'code'], phoneos: ['Phone system', 1, 0, 'code'], account: ['Online account', 2, 0, 'connection'], link: ['Bluetooth link', 1, 1, 'connection'], keys: ['Shared keys', 2, 1, 'connection'], store: ['Data store', 0, 2, 'code'], coproc: ['Low-power processor', 1, 2, 'logic'], sensors: ['Sensors', 2, 2, 'matter'] },
      links: ['app<>phoneos', 'phoneos<>account', 'phoneos<>link', 'keys>link', 'link<>coproc', 'store<>coproc', 'sensors>coproc'],
      frames: [{ name: 'Phone', from: [0, 0], to: [1, 0] }, { name: 'Watch', from: [0, 2], to: [2, 2] }],
    }, components: [
      { id: 'app', name: 'Companion app', purpose: 'Your side of the partnership.', how: 'Sets up the watch, shows charts and decides which notifications go across.', inputs: 'Your choices, and data from the watch', outputs: 'Settings and commands', connects: 'The phone’s system', common: 'Supplied by the maker of the watch', topic: 'app-to-hardware' },
      { id: 'phoneos', name: 'Phone system', purpose: 'Owns the radio and the permissions.', how: 'Apps may not use Bluetooth freely. They ask, and the system shares the one radio among all of them.', technical: 'It also keeps the bond, so an app can reconnect without ever seeing the keys.', inputs: 'Requests from apps', outputs: 'Traffic for the link', connects: 'App, radio and network', common: 'Android or iOS', topic: 'app-to-hardware' },
      { id: 'link', name: 'Bluetooth link', purpose: 'Carries the messages.', how: 'Short meetings at agreed moments, each on a new channel.', technical: 'Up to 2 Mbit/s over the air. In practice a well-tuned link delivers more than 1 Mbit/s of useful data, and most watch traffic needs far less.', inputs: 'Small packets', outputs: 'The same packets, checked', connects: 'Phone and watch', common: 'Bluetooth Low Energy 5.0 or later', topic: 'bluetooth-communication' },
      { id: 'keys', name: 'Shared keys', purpose: 'Prove who is who.', how: 'Created once, when you paired them. Every message since has been scrambled with keys that come from that moment.', technical: 'LE Secure Connections uses an elliptic-curve Diffie-Hellman exchange on the P-256 curve, so someone who recorded the pairing still cannot work out the key. Traffic is encrypted and authenticated with AES-CCM.', inputs: 'Your confirmation', outputs: 'Encryption and proof of identity', connects: 'Both ends of the link', common: 'Kept in protected storage', topic: 'cryptography-basics' },
      { id: 'coproc', name: 'Low-power processor', purpose: 'Stays awake so that the big one can sleep.', how: 'Counts steps, listens to the radio, and keeps the time, on very little energy.', technical: 'Often a small Arm Cortex-M core in the same chip as the application processor.', inputs: 'Sensor readings and messages', outputs: 'Wake-up calls and summaries', connects: 'Sensors, radio and main processor', common: 'Found in most modern watches', topic: 'smartwatches' },
      { id: 'sensors', name: 'Sensors', purpose: 'Notice you.', how: 'Motion, light from the skin, and sometimes temperature and position.', technical: 'Motion sensors have small buffers of their own, so they can collect a hundred samples and wake the processor once.', inputs: 'Movement and light', outputs: 'Numbers', connects: 'The low-power processor', common: 'Accelerometer, gyroscope, optical heart sensor', topic: 'sensor-integration' },
      { id: 'store', name: 'Data store', purpose: 'Remembers while you are apart.', how: 'Keeps each reading with its time until the phone confirms that it has it.', inputs: 'Readings', outputs: 'Whatever has not been sent yet', connects: 'The low-power processor', common: 'A small database in flash memory', topic: 'file-systems' },
      { id: 'account', name: 'Online account', purpose: 'Keeps a copy, if you allow it.', how: 'Lets a new phone pick up where the old one left off.', technical: 'Health data should be encrypted on its way and at rest. In the strongest designs, only your own devices hold the keys.', inputs: 'Data from the phone', outputs: 'The same data on other devices', connects: 'The phone, over the internet', common: 'The maker’s cloud service', topic: 'device-to-cloud' },
    ] },
  ],
  system: [
    'A connection has a life of its own, with a few clear states. Thinking in states is how engineers make sure that nothing is forgotten, such as what happens when you walk away.',
    { type: 'mermaid', label: 'States of the link: advertising, connecting, connected and active, connected and idle, and out of range.', caption: 'Follow the arrows for a day: you leave the phone on a desk, come back, and never touch a setting.', code: `stateDiagram-v2
  [*] --> Advertising
  Advertising --> Connecting: phone answers
  Connecting --> Active: keys match
  Connecting --> Advertising: keys do not match
  Active --> Idle: nothing new, meet less often
  Idle --> Active: message or tap
  Idle --> Away: several meetings missed
  Active --> Away: several meetings missed
  Away --> Advertising: look for the phone again` },
    'Beyond the phone, the chain goes on. The phone reaches the internet by Wi-Fi or the mobile network, and an online service keeps a copy and may share it with other apps you have approved. The watch itself usually knows nothing about any of that.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'The moment of pairing', body: 'This is when the two trust each other for the first time, so it is when a stranger could slip in. Comparing a number on both screens, or scanning a code, makes that very difficult.' },
      { name: 'Listening in', body: 'Anyone nearby can receive the radio waves. Without the keys, they get noise. Older devices that pair with no check at all are weaker.' },
      { name: 'Being followed', body: 'A fixed address would let shops track you by your watch. Devices therefore use random addresses that change regularly, and that only a paired partner can recognise.' },
      { name: 'Off the wrist', body: 'A watch that can pay or unlock doors must know that you are still wearing it. When the sensor on the back loses contact with skin, it locks.' },
    ] },
    ...technically('Apple’s published design adds a second layer: after pairing, the watch and phone exchange further keys and use them for their own encrypted protocols on top of the Bluetooth encryption. Protecting data end to end above the link means that a flaw in the radio layer does not by itself expose it.'),
  ],
  takeaways: [
    'A watch and a phone meet by radio at agreed moments, and sleep in between.',
    'The time between meetings is a trade between quick answers and battery life.',
    'Pairing creates shared keys once. They protect every message afterwards.',
    'The phone does the heavy work. The watch senses, shows and taps.',
    'If they are apart, each keeps what the other has missed and catches up later.',
  ],
  check: { questions: [
    ask('sleep', 'choice', 'How can the watch’s radio be connected all day without draining the battery?',
      wrong('It uses a very weak signal', 'Low power helps a little, but a radio that never slept would still empty the battery quickly.'),
      right('It is off almost all the time, and wakes at agreed moments', 'A few thousandths of a second for each meeting, and sleep in between.'),
      wrong('The phone powers it by radio', 'That works only over a few centimetres, as with contactless cards.')),
    ask('interval', 'choice', 'What happens if the time between meetings is made ten times longer?',
      right('The radio uses less energy, and messages may arrive later', 'That is the central trade in this design.'),
      wrong('The range becomes longer', 'Range depends on signal strength and coding, not on how often they talk.'),
      wrong('The connection becomes less secure', 'The keys are the same, however often they meet.')),
    ask('away', 'scenario', 'You go for a run with the watch and leave the phone at home. The watch has no mobile connection. What happens to your heart rate data?',
      wrong('It is lost, because it could not be sent', 'The watch stores readings until it can hand them over.'),
      wrong('It goes to the cloud by Bluetooth', 'Bluetooth reaches only the phone or another nearby device.'),
      right('The watch keeps it and hands it over when the two meet again', 'Each reading is stored with its time, so the chart comes out right.')),
    ponder('two-brains', 'concept', 'Why does a watch have a small processor as well as a big one?', 'Most of the day it only counts steps, keeps time and waits. A big processor would waste energy on such small jobs, like driving a lorry to post a letter. The small one handles the routine work and wakes the big one only when there is something to draw or calculate.'),
    ponder('services', 'practice', 'Open the Bluetooth settings on a phone. Which devices are paired but not connected? What does that tell you?', 'They are remembered: the phone still has the shared keys, so they can reconnect without pairing again. If you no longer own one of them, remove it. That deletes the keys, and the two become strangers.'),
  ] },
  related: [
    { label: 'Smartwatch', to: '/how-things-work/smartwatch', why: 'Take the watch apart and find both of its processors.' },
    { label: 'Smartphone', to: '/how-things-work/smartphone', why: 'The other half of the partnership.' },
  ],
  references: [
    cite('blePrimer', 'Channels, advertising, connections and services in Bluetooth Low Energy.'),
    cite('ble62', 'The shorter connection intervals in Bluetooth 6.2.'),
    cite('bleSecurity', 'How LE Secure Connections agrees on a key.'),
    cite('ancs', 'How an accessory learns about notifications on an iPhone.'),
    cite('watchSecurity', 'How Apple Watch and iPhone pair and protect their communication.'),
    cite('ppg', 'How optical heart sensors work.'),
  ],
} satisfies Lesson
