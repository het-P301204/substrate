import { cite } from '@/content/sources'
import { ask, ponder, right, wrong } from '@/content/write'
import type { Board } from '../../engine/types'
import { matches, type IotReading } from '../../iot/iot'
import { iotKinds as kinds } from '../../iot/parts'
import { board, experiment, has, linked, see, tuned, valueOf, wired } from '../write'

const side = ['l', 'r', 't', 'b']
/** Are two parts joined, on whichever sides? */
const touch = (b: Board, a: string, z: string) => linked(b, kinds, side.map((s) => `${a}.${s}`).join('|'), side.map((s) => `${z}.${s}`).join('|'))
const value = (b: Board, id: string, key: string) => String(valueOf(b, kinds, id, key) ?? '')
/** Did this part last do that because of a message about this quantity? An old state does not count. */
const acted = (r: IotReading, id: string, what: string, about: string, since = 0) => { const act = r.events.findLast((e) => e.kind === 'act' && e.at === id), read = r.events.findLast((e) => e.kind === 'read' && !!e.topic?.endsWith(`/${about}`)); return r.acts[id] === what && !!act && act.t >= since && (!read || act.t >= read.t || r.events.some((e) => e.kind === 'rule' && e.t >= read.t && e.text.includes('nothing new'))) }
/** Any part of this kind that touches that one. */
const next = (b: Board, id: string, kind: string) => b.items.some((i) => i.kind === kind && touch(b, id, i.id))

const chain = board({ TEMP1: ['thermometer', 20, 120], DEV1: ['device', 180, 120, { topic: 'home/room' }], RAD1: ['radio', 340, 120], HUB1: ['gateway', 500, 120], CLOUD1: ['cloud', 660, 120], DB1: ['db', 820, 40], APP1: ['app', 820, 200] })
const chainDone = wired(chain, 'TEMP1.r DEV1.l', 'DEV1.r RAD1.l', 'RAD1.r HUB1.l', 'HUB1.r CLOUD1.l', 'CLOUD1.r DB1.l', 'CLOUD1.r APP1.l')
const talk = board({ TEMP1: ['thermometer', 20, 40, { value: 22 }], AIR1: ['air', 20, 160], DEV1: ['device', 180, 100, { topic: 'home/kitchen' }], RAD1: ['radio', 340, 100], HUB1: ['gateway', 500, 100, { broker: true }], APP1: ['app', 680, 20, { filter: 'home/kitchen/temperature' }], DB1: ['db', 680, 180, { filter: 'office/#' }] }, 'TEMP1.r DEV1.l', 'AIR1.r DEV1.l', 'DEV1.r RAD1.l', 'RAD1.r HUB1.l', 'HUB1.r APP1.l', 'HUB1.r DB1.l')
const lighting = board({ LUX1: ['lightmeter', 20, 40, { value: 300 }], DEV1: ['device', 180, 40, { topic: 'home/porch' }], RAD1: ['radio', 340, 40, { tech: 'zigbee' }], HUB1: ['gateway', 520, 120, { broker: true }], RULE1: ['rule', 700, 120, { filter: 'home/porch/light', when: '<', limit: '10', topic: 'home/lamp/set', yes: 'on', no: 'off' }], RAD2: ['radio', 340, 220, { tech: 'zigbee' }], DEV2: ['device', 180, 220, { topic: 'home/lamp' }], LAMP1: ['lamp', 20, 220] }, 'LUX1.r DEV1.l', 'DEV1.r RAD1.l', 'RAD1.r HUB1.l', 'HUB1.l RAD2.r', 'RAD2.l DEV2.r', 'DEV2.l LAMP1.r')
const lightingDone = wired(lighting, 'HUB1.r RULE1.l')
const motion = board({ MOVE1: ['motion', 20, 100], DEV1: ['device', 180, 100, { topic: 'home/hall', every: 20 }], RAD1: ['radio', 340, 100, { tech: 'zigbee' }], HUB1: ['gateway', 500, 100, { broker: true }], APP1: ['app', 680, 30], DB1: ['db', 680, 180] }, 'MOVE1.r DEV1.l', 'DEV1.r RAD1.l', 'RAD1.r HUB1.l', 'HUB1.r APP1.l', 'HUB1.r DB1.l')
const door = board({ DOOR1: ['door', 20, 40], DEV1: ['device', 180, 40, { topic: 'home/frontdoor', every: 30 }], RAD1: ['radio', 340, 40, { tech: 'zigbee' }], HUB1: ['gateway', 520, 120, { broker: true }], RULE1: ['rule', 700, 20, { filter: 'home/frontdoor/door', when: '=', limit: 'closed', topic: 'home/siren/set', yes: 'on', no: 'off' }], RAD2: ['radio', 340, 220, { tech: 'zigbee' }], DEV2: ['device', 180, 220, { topic: 'home/siren' }], ALARM1: ['siren', 20, 220], DB1: ['db', 700, 220] }, 'DOOR1.r DEV1.l', 'DEV1.r RAD1.l', 'RAD1.r HUB1.l', 'HUB1.l RAD2.r', 'RAD2.l DEV2.r', 'DEV2.l ALARM1.r', 'HUB1.r RULE1.l')
const rooms = board({ TEMP1: ['thermometer', 20, 0, { value: 21 }], AIR1: ['air', 20, 100, { value: 700 }], DEV1: ['device', 180, 50, { topic: 'school/room1', every: 3 }], TEMP2: ['thermometer', 20, 220, { value: 24 }], AIR2: ['air', 20, 320, { value: 1500 }], DEV2: ['device', 180, 270, { topic: 'school/room2', every: 3 }], RAD1: ['radio', 350, 160], HUB1: ['gateway', 510, 160], CLOUD1: ['cloud', 670, 160], APP1: ['app', 850, 80, { filter: 'school/room1/#' }], DB1: ['db', 850, 240, { filter: 'school/+/temperature' }] }, 'TEMP1.r DEV1.l', 'AIR1.r DEV1.l', 'TEMP2.r DEV2.l', 'AIR2.r DEV2.l', 'DEV1.r RAD1.l', 'DEV2.r RAD1.l', 'RAD1.r HUB1.l', 'HUB1.r CLOUD1.l', 'CLOUD1.r APP1.l', 'CLOUD1.r DB1.l')
const remote = board({ APP1: ['app', 20, 100, { filter: 'home/#' }], CLOUD1: ['cloud', 190, 100], HUB1: ['gateway', 360, 100], RAD1: ['radio', 530, 100], DEV1: ['device', 700, 100, { topic: 'home/lamp' }], LAMP1: ['lamp', 870, 100] }, 'APP1.r CLOUD1.l', 'CLOUD1.r HUB1.l', 'HUB1.r RAD1.l', 'RAD1.r DEV1.l', 'DEV1.r LAMP1.l')
const outage = board({ TEMP1: ['thermometer', 20, 100, { value: 4 }], DEV1: ['device', 180, 100, { topic: 'shop/fridge', every: 2 }], RAD1: ['radio', 340, 100], HUB1: ['gateway', 500, 100], CLOUD1: ['cloud', 670, 100], DB1: ['db', 840, 100] }, 'TEMP1.r DEV1.l', 'DEV1.r RAD1.l', 'RAD1.r HUB1.l', 'HUB1.r CLOUD1.l', 'CLOUD1.r DB1.l')
const direct = board({ MOVE1: ['motion', 20, 100], DEV1: ['device', 190, 100, { topic: 'home/stairs', every: 30 }], RAD1: ['radio', 360, 100, { tech: 'ble' }], DEV2: ['device', 530, 100, { topic: 'home/lamp' }], LAMP1: ['lamp', 700, 100, { topic: 'home/lamp/set' }] }, 'MOVE1.r DEV1.l', 'DEV2.r LAMP1.l')
const directDone = tuned(wired(direct, 'DEV1.r RAD1.l', 'RAD1.r DEV2.l'), 'LAMP1', { topic: 'home/stairs/motion' })
const both = board({ MOVE1: ['motion', 20, 40], DEV1: ['device', 180, 40, { topic: 'home/hall', every: 30 }], RAD1: ['radio', 340, 40, { tech: 'zigbee' }], HUB1: ['gateway', 510, 120], CLOUD1: ['cloud', 690, 120], RULE1: ['rule', 870, 120, { filter: 'home/hall/motion', when: '=', limit: 'on', topic: 'home/lamp/set', yes: 'on', no: 'off' }], RAD2: ['radio', 340, 220, { tech: 'zigbee' }], DEV2: ['device', 180, 220, { topic: 'home/lamp', every: 30 }], LAMP1: ['lamp', 20, 220] }, 'MOVE1.r DEV1.l', 'DEV1.r RAD1.l', 'RAD1.r HUB1.l', 'HUB1.l RAD2.r', 'RAD2.l DEV2.r', 'DEV2.l LAMP1.r', 'HUB1.r CLOUD1.l', 'CLOUD1.r RULE1.l')
const bothDone = tuned({ items: both.items, wires: [...both.wires.filter((w) => !w.some((e) => e.startsWith('RULE1'))), ['HUB1.t', 'RULE1.l']] }, 'HUB1', { broker: true })

export default [
  experiment<'iot'>({
    id: 'temperature-monitoring', sim: 'iot',
    intro: 'Your phone says that it is 21.5 °C in the living room. Between the warm air and that number lie a sensor, a small computer, a radio, a box in the hallway and a server far away. You will put them in a row, and then travel with one single reading from end to end.',
    background: ['A sensor only gives a signal. A [[microcontroller]] turns it into a message.', 'A [[gateway]] joins the radio network at home with the internet.', 'A broker is the post office: it receives messages, and hands them to everyone who asked for them.'],
    objectives: ['Build the chain from sensor to app', 'Follow one message through it', 'See how the form of the data changes'],
    parts: ['A temperature sensor and a microcontroller', 'A Wi-Fi module and a gateway', 'A cloud broker, a database and a phone app'],
    start: { board: chain }, solution: { board: chainDone },
    steps: [
      { text: 'Join the sensor to the microcontroller, and the microcontroller to the wireless module.', when: (_, c) => touch(c.board, 'TEMP1', 'DEV1') && touch(c.board, 'DEV1', 'RAD1') },
      { text: 'Go on: wireless module to gateway, gateway to cloud broker.', when: (_, c) => touch(c.board, 'RAD1', 'HUB1') && touch(c.board, 'HUB1', 'CLOUD1') },
      { text: 'Join the database and the app to the cloud broker. After a moment, the temperature appears on the app.', when: (r) => Object.values(r.apps.APP1 ?? {}).length > 0 && (r.rows.DB1?.length ?? 0) > 0 },
      { text: 'Choose an entry in the list below the board, to follow that message alone. Then warm the sensor to 28 °C, and wait until the app shows it.', hint: 'Select TEMP1, and change its temperature.', when: (r) => Object.values(r.apps.APP1 ?? {}).some((v) => Number(v) >= 28) },
    ],
    explanation: [
      'At every stop the data wears other clothes. In the sensor it is a voltage. In the microcontroller it is a number with a name. On the radio it is a packet. In the broker it is a topic with a value, in the database a row with a time, and on the phone finally a large number with a degree sign.',
      'The microcontroller does not know that there is a phone. It sends its message to a topic, and that is all. Whoever is interested has told the broker. So you can add a second app without touching the sensor.',
      'Count the stops: six, for one number. Each adds a little delay, and each can fail. That is why good systems say when a value was measured, and not only what it is.',
    ],
    simplified: 'Each hop takes a fixed, typical time. In reality the messages would also be encrypted, and every device would first have to prove who it is.',
    challenges: [
      { text: 'Switch off the internet. What does the app show now, and what is dangerous about that?', hint: 'It goes on showing the last value.', when: (r) => !r.internet && r.lost >= 2 && Object.values(r.apps.APP1 ?? {}).length > 0 },
      { text: 'Add a second app that receives the same values.', when: (r) => Object.values(r.apps).filter((x) => Object.keys(x).length > 0).length >= 2 },
    ],
    questions: [
      ask('q1', 'choice', 'What does a broker do?', right('It hands each message to everyone who subscribed to its topic', 'Senders and receivers do not need to know each other.'), wrong('It measures the temperature', 'That is the job of the sensor.'), wrong('It stores all messages for ever', 'That is the job of a database.')),
      ask('q2', 'scenario', 'The app has shown exactly 21.5 °C for three hours. What should you ask?', right('When the value was measured', 'A frozen value looks like a steady one. Without a time, you cannot tell them apart.'), wrong('Whether the app is large enough to read', 'You can read it. The question is whether it is true.'), wrong('Whether 21.5 °C is comfortable', 'It may be, if it is still so.')),
      ponder('q3', 'concept', 'Why does the sensor not simply send its value to the phone?', 'The phone is often away, asleep or switched off, and its address keeps changing. The broker is always at the same place. The sensor can send and go back to sleep, and the broker passes the value on as soon as the phone is there.'),
    ],
    see: [see('How sensors work', '/learn/how-sensors-work', 'The first link of the chain.'), see('How your phone connects to the internet', '/learn/connecting-to-the-internet', 'The last ones.')],
  }),
  experiment<'iot'>({
    id: 'mqtt-messaging', sim: 'iot',
    intro: 'MQTT was made for oil pipelines in the desert, with expensive satellite links and devices that must not waste a byte. Today it runs in cars, factories and light bulbs. It rests on two ideas: topics, and a promise about how carefully a message is delivered. You will use both.',
    background: ['[[mqtt|MQTT]] is a protocol for publishing and subscribing. A topic is a path, such as home/kitchen/temperature.', 'In a subscription, + stands for one level, and # for everything below.', 'QoS 0 sends once and hopes. QoS 1 repeats until somebody confirms.'],
    objectives: ['Write subscriptions with wildcards', 'Compare the two kinds of delivery', 'Read a topic tree'],
    parts: ['A device in the kitchen with two sensors', 'A hub with its own broker', 'An app and a database that want different things'],
    start: { board: talk }, solution: { board: tuned(tuned(tuned(tuned(talk, 'APP1', { filter: 'home/kitchen/#' }), 'DB1', { filter: 'home/+/co2' }), 'DEV1', { qos: '1' }), 'RAD1', { loss: 50 }) },
    steps: [
      { text: 'The app receives the temperature, and nothing else. Change its subscription so that it receives everything from the kitchen.', hint: 'Select APP1. home/kitchen/# covers all that lies below home/kitchen.', when: (r) => Object.keys(r.apps.APP1 ?? {}).length >= 2 },
      { text: 'The database receives nothing at all. It is waiting for messages from an office. Let it store the co2 values of every room at home, and nothing else.', hint: 'One level can be anything: home/+/co2', when: (r, c) => (r.rows.DB1 ?? []).some((x) => x.topic.endsWith('/co2')) && matches(value(c.board, 'DB1', 'filter'), 'home/bedroom/co2') && !matches(value(c.board, 'DB1', 'filter'), 'home/kitchen/temperature') },
      { text: 'Make the radio link bad: set the messages lost by RAD1 to 50%. Watch the list, and the number of lost messages.', when: (r, c) => Number(value(c.board, 'RAD1', 'loss')) >= 50 && r.lost >= 2 },
      { text: 'Set the delivery of DEV1 to “until confirmed”. Messages still get lost on the way, but they are sent again.', when: (r, c) => value(c.board, 'DEV1', 'qos') === '1' && Number(value(c.board, 'RAD1', 'loss')) >= 40 && r.events.some((e) => e.text.includes('sent again')) },
    ],
    explanation: [
      'Topics are not set up anywhere. They come into being when somebody publishes to them. That makes it easy to begin, and easy to make a mess. A good order, such as place/room/quantity, lets one subscription cover many devices.',
      'With QoS 1 the receiver has to confirm. If the confirmation gets lost, the message is sent again although it had arrived, and so it may arrive twice. That does no harm for a temperature. For “add one” it would be a mistake. MQTT also knows QoS 2, exactly once, which costs more messages. The bench repeats a message after a short wait, as many programs for version 3.1.1 do. Version 5 allows that only after a new connection.',
      'The broker remembers the latest value of a topic if the sender asks for it. A new subscriber then does not have to wait for the next measurement. Select the hub, and you will see this list.',
    ],
    simplified: 'Both kinds of delivery are shown on the radio link, where losses happen. The broker keeps the latest value of every topic, as if every message were marked “retain”, but does not send it to new subscribers by itself. In real MQTT, delivery is agreed between device and broker and between broker and app, on top of TCP.',
    challenges: [
      { text: 'Add a second device in the bedroom with a temperature sensor, and see that the app does not receive its values, but would with home/+/temperature.', when: (r, c) => c.board.items.filter((i) => i.kind === 'device').length >= 2 && Object.values(r.hubs).some((h) => Object.keys(h.last).filter((t) => t.endsWith('/temperature')).length >= 2) },
      { text: 'Subscribe to home/kitchen, without anything behind it. What arrives?', when: (_, c) => ['APP1', 'DB1'].some((id) => value(c.board, id, 'filter').trim() === 'home/kitchen') },
    ],
    questions: [
      ask('q1', 'choice', 'Which topics does home/+/light match?', right('home/porch/light, and home/hall/light', 'The + stands for exactly one level.'), wrong('home/floor1/hall/light', 'That has two levels where only one is allowed.'), wrong('home/light', 'The + needs one level, and here there is none.')),
      ask('q2', 'scenario', 'A battery sensor sends a value every ten seconds. Which delivery fits?', right('QoS 0, since the next value comes soon', 'Confirming costs energy, and a lost value is replaced ten seconds later.'), wrong('QoS 1, to be safe', 'It works, and shortens the life of the battery for little gain.'), wrong('Neither, it should use a cable', 'It would solve the loss, and miss the point.')),
      ponder('q3', 'concept', 'Why should not everyone be allowed to subscribe to #?', 'They would read everything: when someone is at home, which doors are open, what the machines are doing. Brokers therefore ask who you are, and allow each user certain topics only. The connection itself should be encrypted too.'),
    ],
    see: [see('Keep data through an outage', '/lab/iot/sensor-to-cloud', 'What QoS 1 can do when the internet fails.')],
  }),
  experiment<'iot'>({
    id: 'smart-lighting', sim: 'iot',
    intro: 'The lamp at the door should come on by itself when it gets dark. The sensor is on the porch, the lamp is beside it, and between the two lies a rule. The rule does not care who measured, or who obeys. It only knows two topics and a number.',
    background: ['A rule listens to a topic, compares the value with a limit, and sends a command.', 'An actuator is a part that does something: a lamp, a fan, a lock.', 'It listens to a topic of its own, often one that ends in set.'],
    objectives: ['Connect a rule to a broker', 'Follow the way from measurement to action', 'Match topics and commands'],
    parts: ['A light sensor on the porch', 'A hub with its own broker', 'A rule that is not connected yet', 'A lamp with its own microcontroller and radio'],
    start: { board: lighting }, solution: { board: tuned(tuned(lightingDone, 'RULE1', { limit: '50' }), 'LUX1', { value: 30 }) },
    steps: [
      { text: 'Join RULE1 to the hub, so that it receives messages.', when: (_, c) => touch(c.board, 'RULE1', 'HUB1') },
      { text: 'Let night fall: set the light sensor to 0 lx. The rule fires, and the lamp comes on.', when: (r, c) => Number(value(c.board, 'LUX1', 'value')) < 10 && r.acts.LAMP1 === 'on' },
      { text: 'Make it day again. The rule sends its second message.', when: (r, c) => Number(value(c.board, 'LUX1', 'value')) >= 100 && r.acts.LAMP1 === 'off' },
      { text: 'The lamp should come on earlier, below 50 lx. Change the rule, and test it at 30 lx.', when: (r, c) => Number(value(c.board, 'RULE1', 'limit')) === 50 && Number(value(c.board, 'LUX1', 'value')) === 30 && r.acts.LAMP1 === 'on' },
    ],
    explanation: [
      'The rule subscribes to home/porch/light and publishes to home/lamp/set. The lamp subscribes to home/lamp/set. No line leads from the sensor to the lamp, and neither knows of the other. You could swap the lamp for a fan, and the rule would never notice.',
      'The rule only speaks when something changes: once when it gets dark, and once when it gets bright. If it repeated its command with every measurement, you could never switch the lamp off by hand in the evening.',
      'From the measurement to the light it takes well under a tenth of a second here. Most of the time you actually wait for the next measurement, since the sensor is only read every two seconds.',
    ],
    simplified: 'The light of the lamp does not reach the sensor. In a real garden it would, and the rule would switch the lamp off again. Two different limits for on and off help, or a sensor that faces away.',
    challenges: [
      { text: 'Add a second lamp that listens to the same topic. Do you need another rule?', hint: 'The lamp needs a microcontroller beside it. It can share the one that is there.', when: (r, c) => has(c.board, 'lamp', 2) && c.board.items.filter((i) => i.kind === 'lamp').every((i) => r.acts[i.id] === 'on') },
      { text: 'Let the rule react to motion instead of light, with a motion sensor on DEV1.', hint: 'The rule compares with “exactly”, and the value is on.', when: (r, c) => has(c.board, 'motion') && value(c.board, 'RULE1', 'filter').endsWith('motion') && r.acts.LAMP1 === 'on' && r.events.some((e) => e.kind === 'rule' && !!e.topic?.endsWith('/motion') && e.text.includes('It sends')) },
    ],
    questions: [
      ask('q1', 'choice', 'The rule fires, and the lamp stays dark. The list shows that the broker found no subscriber. What is wrong?', right('The rule sends to another topic than the lamp listens to', 'A single different letter is enough. Topics must match exactly.'), wrong('The lamp has no power', 'Possible in real life, but then the broker would still have found a subscriber.'), wrong('The sensor is too slow', 'The rule has already fired.')),
      ask('q2', 'scenario', 'At dusk the lamp goes on and off every few seconds. How do you stop that?', right('Use two limits: on below 30 lx, off above 80 lx', 'Between them nothing changes, so small ups and downs do no harm.'), wrong('Measure more often', 'Then it would flicker faster.'), wrong('Use a brighter lamp', 'It would make things worse if the sensor sees it.')),
      ponder('q3', 'concept', 'What is the advantage of a rule that stands apart, over a sensor that switches the lamp itself?', 'The rule can be changed without touching the devices, can combine several sensors, and can switch several things. The disadvantage is one more part that has to work.'),
    ],
    see: [see('Make an automatic night light', '/lab/microcontroller/automation-rule', 'The same rule as a program on one board.')],
  }),
  experiment<'iot'>({
    id: 'motion-detection', sim: 'iot',
    intro: 'A temperature can wait. A person walking through the hall cannot: by the time the next measurement is due, they are gone. So this sensor does not wait to be asked. It speaks up the moment something happens. That one difference changes how the whole system feels, and how long the battery lasts.',
    background: ['Polling means asking at fixed times. An event is reported when it happens.', 'In this lab, motion and door sensors report changes at once, and also at every regular reading.', 'The regular report shows that the sensor is still alive.'],
    objectives: ['Tell apart polling and events', 'Measure how quickly each arrives', 'Know why both are used together'],
    parts: ['A motion sensor whose microcontroller reads every 20 seconds', 'An app and a database'],
    start: { board: motion },
    steps: [
      { text: 'Wait for the first regular report. Then switch on motion at MOVE1, right after it. The app knows within a moment, although the next reading is far away.', when: (r, c) => value(c.board, 'MOVE1', 'value') === 'true' && r.apps.APP1?.['home/hall/motion'] === 'on' && r.time > 800 },
      { text: 'Switch the motion off again, and look at the times in the list.', when: (r, c) => value(c.board, 'MOVE1', 'value') === 'false' && r.apps.APP1?.['home/hall/motion'] === 'off' && (r.rows.DB1?.length ?? 0) >= 3 },
      { text: 'Add a temperature sensor to DEV1. Change its temperature, and see how long that takes to arrive.', hint: 'It is only read every 20 seconds. You can shorten that at DEV1.', when: (r, c) => next(c.board, 'DEV1', 'thermometer') && Object.keys(r.apps.APP1 ?? {}).some((t) => t.endsWith('/temperature')) },
    ],
    explanation: [
      'If the hall were only asked every 20 seconds, someone could walk through unseen, or the light would come on when they are already in the kitchen. With an event, the delay is only the way: some 20 milliseconds.',
      'Why not report everything as an event? A temperature changes a little all the time. The device would never stop talking. Slow things are asked at times, and rare things report themselves.',
      'For a battery, events are ideal. The chip sleeps, and the motion sensor wakes it with an interrupt. If nobody comes, it hardly uses anything. The regular report every few minutes or hours says: I am still here. If it stays away, the battery is probably empty.',
    ],
    simplified: 'The sensor knows exactly when motion begins and ends. Real ones hold their signal for a few seconds, and are blind for a moment after that.',
    challenges: [
      { text: 'Set the reading time to 60 seconds. What gets worse, and what stays the same?', when: (r, c) => Number(value(c.board, 'DEV1', 'every')) >= 60 && r.time > 1000 },
      { text: 'Let a siren sound as soon as motion is seen.', hint: 'You need a siren with a microcontroller and a way to the hub, and a rule.', when: (r) => Object.entries(r.acts).some(([id, v]) => id.startsWith('ALARM') && v === 'on') },
    ],
    questions: [
      ask('q1', 'choice', 'Why does a motion sensor also send a report when nothing happens?', right('To show that it still works', 'Silence could mean “nobody is here”, or “my battery is empty”.'), wrong('To train the app', 'The app learns nothing from it.'), wrong('Because it cannot sleep', 'It sleeps in between.')),
      ask('q2', 'scenario', 'A water sensor under the washing machine should last five years on a battery. How should it report?', right('At once when it gets wet, and once a day as a sign of life', 'That is quick when it matters, and frugal the rest of the time.'), wrong('Every second', 'The battery would be empty within weeks.'), wrong('Only when it is asked', 'It would have to listen all the time, and listening costs energy too.')),
      ponder('q3', 'concept', 'What does an interrupt have to do with this?', 'It is the way an event reaches a program. The pin of the sensor wakes the chip, and the processor jumps to a prepared piece of code, instead of asking the pin again and again.'),
    ],
    see: [see('What is a microcontroller?', '/learn/what-is-a-microcontroller', 'Sleeping, waking and interrupts.')],
    sources: [cite('pir', 'How a passive infrared motion sensor works.')],
  }),
  experiment<'iot'>({
    id: 'door-sensor', sim: 'iot',
    intro: 'A magnet on the door, a switch on the frame. When they part, a contact opens, and a chain of events begins: a siren, a message, a line in a record. Somebody set up the rule for you, and made a mistake that is easy to make and loud to live with.',
    background: ['The sensor reports two words: open and closed.', 'One message can have many receivers.', 'A rule compares a word with “exactly”.'],
    objectives: ['Find a mistake in a rule by its behaviour', 'Send one event to several places', 'Think about what must work without the internet'],
    parts: ['A door sensor', 'A siren with its own microcontroller', 'A rule with a mistake', 'A database that is not connected'],
    start: { board: door }, solution: { board: tuned(tuned(wired(door, 'HUB1.r DB1.l'), 'RULE1', { limit: 'open' }), 'DOOR1', { value: true }) },
    steps: [
      { text: 'The door is closed, and after a moment the siren sounds. Find out why.', hint: 'Select RULE1, and read it aloud.', when: (r, c) => r.acts.ALARM1 === 'on' && value(c.board, 'DOOR1', 'value') === 'false' },
      { text: 'Repair the rule, then open the door. The siren must sound while it is open, and stop when it is closed again.', hint: 'It should fire when the value is exactly open.', when: (r, c) => value(c.board, 'DOOR1', 'value') === 'true' && r.events.some((e) => e.kind === 'act' && e.text.includes('“off”')) && acted(r, 'ALARM1', 'on', 'door') },
      { text: 'Join the database to the hub, so that every opening is recorded. Open and close the door once.', when: (r, c) => touch(c.board, 'DB1', 'HUB1') && (r.rows.DB1 ?? []).some((x) => x.value === 'open') && (r.rows.DB1 ?? []).some((x) => x.value === 'closed') },
      { text: 'Switch off the internet, and open the door. Everything here lives in the house, so it still works.', when: (r, c) => !r.internet && value(c.board, 'DOOR1', 'value') === 'true' && acted(r, 'ALARM1', 'on', 'door', r.since) },
    ],
    explanation: [
      'The rule did exactly what it said. It fired when the value was “closed”. Machines do not know what you meant. That is why a new rule should always be tried in both directions: once when it should act, and once when it should not.',
      'The event went to two receivers, the rule and the database. Neither had to be told about the other. If the siren fails, there is still a record.',
      'An alarm that needs the internet could be switched off by cutting a cable outside. Here, sensor, broker, rule and siren are all in the house. A message to your phone is a useful extra. It should not be the only thing.',
    ],
    simplified: 'This is a lesson in messages, not a security system. Real alarm systems encrypt their radio, notice when a sensor goes missing, and have a battery for power cuts.',
    challenges: [
      { text: 'Add an app through a cloud broker, so that you also hear about it when you are away. What happens to it without the internet?', when: (r, c) => has(c.board, 'cloud') && has(c.board, 'app') && Object.values(r.apps).some((x) => Object.keys(x).some((t) => t.endsWith('/door'))) },
    ],
    questions: [
      ask('q1', 'choice', 'Why was the siren on although nobody had opened the door?', right('The rule fired on “closed” instead of “open”', 'It did what it said, not what was meant.'), wrong('The sensor was broken', 'It reported the truth.'), wrong('The siren had not been told to stop', 'It had been told to start, by the wrong rule.')),
      ask('q2', 'scenario', 'The battery of the door sensor is empty. What should a good system do?', right('Notice that the regular report is missing, and tell somebody', 'For an alarm, silence must not be read as “all is well”.'), wrong('Nothing, a closed door sends nothing either', 'That is exactly the danger.'), wrong('Sound the siren', 'It would be loud, and teach everyone to ignore it.')),
      ponder('q3', 'practice', 'The siren should only sound at night. What do you need in addition?', 'The rule needs a second condition, the time, or a state such as “armed” that you set in the evening. A rule that combines two topics has to remember the last value of each.'),
    ],
    see: [see('Model the threats to a lock', '/lab/hardware-security/threat-model', 'What could go wrong with a door that listens to radio.')],
  }),
  experiment<'iot'>({
    id: 'environment-monitoring', sim: 'iot',
    intro: 'A school wants to know when the air in a classroom is used up. One sensor is easy. With two rooms and four sensors, order begins to matter, and with a hundred rooms it is all that matters. The order lies in the names.',
    background: ['Each device puts its own name in front of its topics: school/room1/co2.', 'Fresh air has a little over 400 ppm of carbon dioxide. Above about 1,000 ppm, a room should be aired.', 'With + and #, one subscription covers many rooms.'],
    objectives: ['Name topics so that they scale', 'Write filters for one room, for one quantity, and for all', 'Find a room that needs air'],
    parts: ['Two rooms with a temperature and an air sensor each', 'A shared radio module, gateway and cloud', 'An app and a database'],
    start: { board: rooms }, solution: { board: tuned(tuned(rooms, 'APP1', { filter: 'school/+/co2' }), 'DB1', { filter: 'school/#' }) },
    steps: [
      { text: 'The app only shows room 1. Change its filter so that it shows the carbon dioxide of every room, and nothing else.', hint: 'school/+/co2', when: (r, c) => { const f = value(c.board, 'APP1', 'filter'); return matches(f, 'school/room9/co2') && !matches(f, 'school/room1/temperature') && !!r.apps.APP1?.['school/room1/co2'] && !!r.apps.APP1?.['school/room2/co2'] } },
      { text: 'One room is above 1,000 ppm. Open its windows: lower the value at the sensor to 450 ppm, and wait for the app to show it.', when: (r) => Number(r.apps.APP1?.['school/room2/co2']) <= 500 },
      { text: 'The database stores only temperatures. Let it store everything from the school.', when: (r, c) => matches(value(c.board, 'DB1', 'filter'), 'school/room1/co2') && matches(value(c.board, 'DB1', 'filter'), 'school/room1/temperature') && (r.rows.DB1 ?? []).some((x) => x.topic.endsWith('/co2')) },
      { text: 'Add a third room with an air sensor. Neither the app nor the database needs to be changed.', hint: 'A new air sensor, a new microcontroller named school/room3, and a link from it to RAD1.', when: (r) => Object.keys(r.apps.APP1 ?? {}).filter((t) => t.endsWith('/co2')).length >= 3 },
    ],
    explanation: [
      'The third room just worked, because its name followed the pattern. That is the real gain. A system in which every new device needs a change somewhere else becomes unbearable at fifty devices.',
      'A good topic goes from the general to the special: place, room, quantity. If the quantity came first, as in co2/room1, you could still ask for all rooms with co2/+, but no longer for everything in one room with a simple #.',
      'What do you do with the data? The app needs the present, and the database the past. Only the past shows that room 2 is always stuffy on Tuesdays after the third lesson.',
    ],
    simplified: 'The two rooms share one radio module, to keep the drawing small. In reality each device has its own. The values are set by you, and do not drift by themselves.',
    challenges: [
      { text: 'Let a fan in room 2 start when its air is above 1,000 ppm, with a rule in the cloud.', when: (r, c) => has(c.board, 'fan') && Object.values(r.acts).includes('on') && c.board.items.some((i) => i.kind === 'rule' && value(c.board, i.id, 'filter').endsWith('co2')) },
      { text: 'Rename room 1 to room 2 by mistake. What do app and database see?', when: (r, c) => value(c.board, 'DEV1', 'topic') === value(c.board, 'DEV2', 'topic') && r.time > 500 },
    ],
    questions: [
      ask('q1', 'choice', 'Which filter gives you everything from room 2?', right('school/room2/#', 'The # covers all levels below.'), wrong('school/+', 'It matches school/room2, but nothing below it.'), wrong('+/room2', 'It would also need to match the level behind the room.')),
      ask('q2', 'scenario', 'Two devices use the same name by accident. What happens?', right('Their values mix, and jump back and forth', 'The broker cannot see that two different senders use one topic.'), wrong('The broker rejects the second', 'Topics belong to nobody, unless rights have been set up.'), wrong('The second overwrites the first in the database', 'Both are stored, one after another.')),
      ponder('q3', 'concept', 'The air sensor is 100 ppm too high. Where would you correct that: in the device, in the cloud, or in the app?', 'As close to the source as possible, in the device, so that everyone receives the right value. But write down that you did it. If the correction is made in the app, the database goes on storing wrong values.'),
    ],
    see: [see('Send messages with MQTT', '/lab/iot/mqtt-messaging', 'Wildcards, one by one.')],
  }),
  experiment<'iot'>({
    id: 'remote-control', sim: 'iot',
    intro: 'You are on holiday, and press a button on your phone. A lamp in your living room goes on. It takes a blink of an eye, and crosses half a continent and back. The command travels the way of the measurement in reverse, with one difference: now something depends on it.',
    background: ['An app sends a command to a topic. The lamp listens to that topic.', 'Your router lets nobody in uninvited, so the gateway at home keeps a connection to the cloud open.', 'A command is not a result. The app only knows what it asked for.'],
    objectives: ['Send a command from an app', 'Count its stops and its time', 'Tell apart a command and a confirmation'],
    parts: ['A phone app and a cloud broker', 'A gateway, a radio module, a microcontroller and a lamp'],
    start: { board: remote },
    steps: [
      { text: 'Send “on” to home/lamp/set, with the field on the right. Follow the message to the lamp.', when: (r) => r.acts.LAMP1 === 'on' },
      { text: 'Choose the message in the list, and add up the times. Most of it is the way through the internet.', hint: 'Then send “off”.', when: (r) => r.acts.LAMP1 === 'off' && (r.delays.LAMP1 ?? 0) > 60 },
      { text: 'Switch off the internet, and send “on” once more. What does the app know about the result?', when: (r) => !r.internet && r.lost >= 1 && r.acts.LAMP1 !== 'on' },
    ],
    explanation: [
      'The app did not reach into your home. The gateway had called the cloud beforehand, and kept that line open. The command comes back on the same line. That is why it works without opening a door in the router.',
      'Without the internet, the message went nowhere, and the lamp stayed as it was. An app that simply shows “on” would be lying. Good systems wait for an answer: the lamp reports its new state on a topic of its own, such as home/lamp/state, and only then does the button change.',
      'About a tenth of a second is nothing for a lamp. For a drone or a machine it can be far too much. What must react quickly has to be decided nearby.',
    ],
    simplified: 'The app is allowed to do everything at once. In reality it signs in first, the cloud checks whether this lamp belongs to you, and all of it is encrypted.',
    challenges: [
      { text: 'Send a command to a topic that no one listens to. What does the broker say?', when: (r) => r.events.some((e) => e.kind === 'hub' && e.text.includes('nobody')) },
      { text: 'Give the hub its own broker, and move the app from the cloud to the hub, as if you were at home. Compare how long a command takes from there.', hint: 'Remove the wire between APP1 and CLOUD1, and join APP1 to HUB1.', when: (r, c) => value(c.board, 'HUB1', 'broker') === 'true' && next(c.board, 'HUB1', 'app') && !!r.acts.LAMP1 && (r.delays.LAMP1 ?? 999) < 40 },
    ],
    questions: [
      ask('q1', 'choice', 'How does a command from outside get through your router?', right('Over a connection that the gateway opened from the inside', 'The router lets answers in on conversations that began at home.'), wrong('The router knows your phone', 'It cannot tell your phone from any other device outside.'), wrong('Commands are too small to be stopped', 'Size plays no part.')),
      ask('q2', 'scenario', 'The app says that the oven is off. You are not sure. What would you want it to show?', right('What the oven itself reported, and when', '“I told it to switch off” is not the same as “it is off”.'), wrong('The last command', 'That is what it shows now.'), wrong('A picture of an oven', 'It would look nice, and tell you nothing.')),
      ponder('q3', 'concept', 'What happens if the maker of your lamp closes its cloud?', 'Then the app has nobody to talk to any more, although lamp and phone may be in the same room. Devices that can also be reached locally, with an open standard, survive their maker.'),
    ],
    see: [see('Decide at home or in the cloud', '/lab/iot/local-or-cloud', 'The same question for rules.'), see('Share one address with NAT', '/lab/networking/nat-gateway', 'Why nobody can simply come in.')],
  }),
  experiment<'iot'>({
    id: 'sensor-to-cloud', sim: 'iot',
    intro: 'A shop has to prove that its fridge was cold enough all night. At two o’clock the internet fails for ten minutes. In the morning, there is a hole in the record, and nobody can say what happened in it. The fridge was fine. The design was not.',
    background: ['A hub that only passes messages on has nothing to fall back on.', 'With its own broker, and delivery until confirmed, it can hold messages until the line is back.', 'This is called store and forward.'],
    objectives: ['Produce a gap in the data', 'Close it with a hub that remembers', 'Know the limits of this method'],
    parts: ['A temperature sensor in a fridge, read every two seconds', 'A gateway without a broker', 'A cloud broker and a database'],
    start: { board: outage }, solution: { board: tuned(tuned(outage, 'HUB1', { broker: true }), 'DEV1', { qos: '1' }) },
    steps: [
      { text: 'Let some values arrive in the database. Then switch off the internet, and wait until at least three messages are lost.', when: (r) => !r.internet && r.lost >= 3 && (r.rows.DB1?.length ?? 0) >= 1 },
      { text: 'Switch it on again. The lost values do not come back: the line in the chart is broken.', when: (r) => r.internet && r.lost >= 3 && (r.rows.DB1?.length ?? 0) >= 2 && r.hubs.HUB1?.kept === 0 },
      { text: 'Now build it better: give the hub its own broker, and set the delivery of DEV1 to “until confirmed”.', when: (_, c) => value(c.board, 'HUB1', 'broker') === 'true' && value(c.board, 'DEV1', 'qos') === '1' },
      { text: 'Switch off the internet again. The hub counts what it is keeping.', when: (r) => !r.internet && (r.hubs.HUB1?.kept ?? 0) >= 3 },
      { text: 'Switch it on. All at once, the kept values arrive.', when: (r, c) => r.internet && value(c.board, 'HUB1', 'broker') === 'true' && r.hubs.HUB1?.kept === 0 && r.events.some((e) => e.kind === 'kept') && r.events.filter((e) => e.kind === 'store').length >= 3 },
    ],
    explanation: [
      'In the first design, nobody was responsible for the messages while the line was down. The gateway passed on what it could, and dropped the rest. In the second, the hub takes responsibility: it confirms to the device, and keeps the message until the cloud has confirmed it too.',
      'Look at the chart after the repair. The gap is still there! The kept values all arrive at the same moment, and are stored with the time of arrival. For a fridge record that is wrong. The time of the measurement belongs into the message itself, set by the device.',
      'The hub’s memory is finite. This one holds 200 messages, which is less than seven minutes at one every two seconds. When it is full, you have to decide what to give up: the oldest values, the newest, or every second one.',
    ],
    simplified: 'The hub keeps at most 200 messages. A restart of the hub is not modelled: a real one has to write its messages to flash memory to survive a power cut.',
    challenges: [
      { text: 'Leave the hub’s broker on, and set the delivery back to “send once”. What happens in the next outage?', when: (r, c) => value(c.board, 'HUB1', 'broker') === 'true' && value(c.board, 'DEV1', 'qos') === '0' && !r.internet && r.events.slice(-6).some((e) => e.kind === 'lost') },
      { text: 'Add a rule at the hub that starts a siren above 8 °C, and show that it works during an outage.', when: (r) => !r.internet && Object.entries(r.acts).some(([id, v]) => id.startsWith('ALARM') && v === 'on') },
    ],
    questions: [
      ask('q1', 'choice', 'What two things does the hub need to close the gap?', right('A place to keep messages, and a sender that wants confirmation', 'Without the first there is nothing to send later. Without the second nobody asks for it.'), wrong('A faster internet connection', 'It does not help while the connection is down.'), wrong('A second sensor', 'It would lose its values in the same way.')),
      ask('q2', 'scenario', 'After an outage of three hours, 5,000 stored messages from each of 1,000 shops arrive at once. What is the danger?', right('The cloud is overrun at the very moment it comes back', 'Well-behaved hubs wait for a random time, and send their backlog slowly.'), wrong('None, computers are fast', '5 million messages in one moment are a lot, even for a large service.'), wrong('The messages mix up the shops', 'Each carries its own topic.')),
      ponder('q3', 'concept', 'Why should the device put the time into the message?', 'Because only it knows when the value was measured. The time of arrival depends on the network. For this the device needs a clock that is right, and that is a small problem of its own: it has to ask a time server now and then.'),
    ],
    see: [see('Send messages with MQTT', '/lab/iot/mqtt-messaging', 'Delivery until confirmed.')],
  }),
  experiment<'iot'>({
    id: 'device-to-device', sim: 'iot',
    intro: 'Someone walks up the stairs, and the light goes on. Does this need a server? A hub? An account? No. It needs two devices that understand each other. Leave out everything else, and look at what you win, and what you give up.',
    background: ['Two devices in radio range can talk without a hub.', 'The lamp can listen directly to the topic of the sensor.', 'Bluetooth, Zigbee and Thread all allow direct links of this kind.'],
    objectives: ['Join two devices directly', 'Let an actuator react to a sensor without a rule', 'Know the limits of this simple way'],
    parts: ['A motion sensor and a lamp, each with a microcontroller', 'One Bluetooth LE module between them'],
    start: { board: direct }, solution: { board: tuned(directDone, 'MOVE1', { value: true }) },
    steps: [
      { text: 'Join both microcontrollers to the wireless module.', when: (_, c) => touch(c.board, 'DEV1', 'RAD1') && touch(c.board, 'RAD1', 'DEV2') },
      { text: 'The sensor publishes to home/stairs/motion, but the lamp listens to home/lamp/set. Let the lamp listen to the sensor.', when: (_, c) => value(c.board, 'LAMP1', 'topic').trim() === 'home/stairs/motion' },
      { text: 'Switch on motion. The lamp follows.', when: (r) => r.acts.LAMP1 === 'on' },
      { text: 'Switch off the internet, just to be sure. Then switch the motion off.', when: (r) => !r.internet && r.acts.LAMP1 === 'off' },
    ],
    explanation: [
      'One radio hop, a few dozen milliseconds, and nothing that could fail except the two devices and the radio between them. No account, no update, no company that has to stay in business.',
      'It works because the message of the sensor, on and off, happens to be exactly what the lamp understands. If the lamp should come on only in the dark, or stay on for a minute, somebody has to decide that. Then the rule has to live in one of the devices, or in a hub.',
      'And nobody else learns about it. No record, no app, no other lamp that joins in later without being set up. Many systems therefore do both: the direct way for the light switch, and a hub for everything around it.',
    ],
    simplified: 'Topics are kept here so that you can compare. Real direct links have their own way of addressing, and do not use MQTT. One wireless module stands between the two, as a picture for the radio link. In reality each device has its own, and the two have to be paired first, so that not every neighbour can switch your lamp.',
    challenges: [
      { text: 'Add a second lamp with its own microcontroller on the same radio link.', when: (r) => Object.entries(r.acts).filter(([id]) => id.startsWith('LAMP')).length >= 2 },
      { text: 'Make the radio link lose 60% of its messages. What happens to a single “on” that is lost, and which setting would help?', hint: 'Look at the delivery of DEV1.', when: (r, c) => Number(value(c.board, 'RAD1', 'loss')) >= 60 && r.lost >= 1 },
    ],
    questions: [
      ask('q1', 'choice', 'What do you give up without a hub?', right('Records, remote access, and rules that combine several things', 'The simple action stays, and everything around it is gone.'), wrong('Speed', 'The direct way is usually the fastest.'), wrong('The ability to use radio', 'The devices use radio directly.')),
      ask('q2', 'scenario', 'In an old people’s home, a call button must always work. How do you connect it?', right('Directly to the signal lamp, and in addition to a hub that keeps a record', 'What must not fail should have as few links as possible. Extras may use the longer way.'), wrong('Only through the cloud, so that everyone sees it', 'Every link on that way can fail.'), wrong('Only to an app', 'Phones are silent, empty or lost.')),
      ponder('q3', 'concept', 'How do two devices make sure that the message really comes from the other?', 'When they are paired, they agree on a secret key. Every message is encrypted with it, and carries a check code and a counter, so that a recorded message cannot be played back later.'),
    ],
    see: [see('How a smartwatch and a smartphone communicate', '/learn/smartwatch-and-smartphone', 'Two devices, one direct link.')],
  }),
  experiment<'iot'>({
    id: 'local-or-cloud', sim: 'iot',
    intro: 'The same sensor, the same lamp, the same rule. Only the place where the rule lives is different: in a data centre, or in a small box in your hall. You will measure what that means in milliseconds, and then pull the plug.',
    background: ['A rule in the cloud is easy to change from anywhere, and can use everything that the cloud knows.', 'A rule at home is close, and depends on nobody.', 'For this, the hub needs its own broker.'],
    objectives: ['Measure the delay of both ways', 'See which one survives an outage', 'Give reasons for where a rule should live'],
    parts: ['A motion sensor and a lamp in the hall', 'A hub and a cloud broker', 'One rule, which starts in the cloud'],
    start: { board: both }, solution: { board: tuned(bothDone, 'MOVE1', { value: true }) },
    steps: [
      { text: 'Switch on motion, and wait for the lamp. Choose the message in the list, and note how long it took altogether.', when: (r) => r.acts.LAMP1 === 'on' && (r.delays.LAMP1 ?? 0) > 90 },
      { text: 'Switch the motion off, then the internet, and then the motion on again. The lamp stays dark, although sensor and lamp hang on the same hub.', when: (r, c) => !r.internet && value(c.board, 'MOVE1', 'value') === 'true' && r.events.slice(-8).some((e) => e.kind === 'lost') && r.acts.LAMP1 !== 'on' },
      { text: 'Bring the rule home: give the hub its own broker, remove the wire between RULE1 and the cloud, and join RULE1 to the hub.', when: (_, c) => value(c.board, 'HUB1', 'broker') === 'true' && touch(c.board, 'RULE1', 'HUB1') && !touch(c.board, 'RULE1', 'CLOUD1') },
      { text: 'Without the internet, switch the motion off and on again. The lamp obeys.', when: (r, c) => !r.internet && touch(c.board, 'RULE1', 'HUB1') && r.acts.LAMP1 === 'on' },
      { text: 'Switch the internet on, trigger it once more, and compare the time with your note.', when: (r) => r.internet && (r.delays.LAMP1 ?? 999) < 70 && r.events.some((e) => e.kind === 'act' && e.t > r.since) },
    ],
    explanation: [
      'The way through the cloud crosses the internet twice, there and back, at about 40 ms each time in this model. At home these two hops are missing. For a light, a tenth of a second is just about noticeable. What people really notice is the day when it does not work.',
      'Not everything belongs at home. Recognising speech, comparing thousands of machines, or planning by the weather forecast needs large computers and data from outside. A good design splits the work: what must be fast and reliable stays local, and what needs overview goes to the cloud.',
      'There is a third point: privacy. A rule at home does not tell anybody when you walk through your hall.',
    ],
    simplified: 'The delays are fixed. Real ones vary, and a cloud that answers in 100 ms on average may sometimes take two seconds.',
    challenges: [
      { text: 'Keep both: the rule at home, and a database in the cloud that records everything as soon as the internet is there.', when: (r, c) => touch(c.board, 'RULE1', 'HUB1') && next(c.board, 'CLOUD1', 'db') && Object.values(r.rows).some((x) => x.length > 0) },
    ],
    questions: [
      ask('q1', 'choice', 'Which rule should live at home in any case?', right('Close the water valve when the floor is wet', 'It must work at once, and also when the line is down.'), wrong('Send a summary every month', 'Nobody minds if it arrives an hour later.'), wrong('Compare your energy use with your neighbours’', 'That needs data that your home does not have.')),
      ask('q2', 'scenario', 'A maker writes “works with the cloud” on its light switch. What would you ask before buying?', right('Whether it also works without the cloud', 'If not, the light depends on your internet connection, and on the company’s goodwill.'), wrong('How fast the cloud is', 'Even the fastest cloud is no use when it is out of reach.'), wrong('In which colour it comes', 'Fair enough, but it says nothing about how it works.')),
      ponder('q3', 'concept', 'What are the disadvantages of a hub at home?', 'Somebody has to update it, back it up and replace it one day. If it breaks, everything stands still. In the cloud, others do this work. So it is a choice between depending on a box and depending on a service.'),
    ],
    see: [see('Keep data through an outage', '/lab/iot/sensor-to-cloud', 'What else a hub at home is good for.')],
    sources: [cite('homeAssistant', 'A home automation system that runs its rules locally.')],
  }),
]
