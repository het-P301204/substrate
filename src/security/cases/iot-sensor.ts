import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { SecurityCase } from '../types'

export default {
  id: 'iot-sensor',
  intro: [
    ...simply('A cold store needs a thermometer that reports when it gets too warm. It costs a few euros and runs for years on a battery. What could anybody want from a thermometer? Perhaps nothing. But it hangs in a network in which there are other things, and it decides whether an alarm goes off.'),
    ...technically('A constrained node, a gateway with an MQTT broker, a cloud service and a person with a dashboard. The value lies in the integrity and freshness of a reading, hardly in its confidentiality. The danger lies in what the node can reach.'),
    'The device itself is described on [its page](/how-things-work/iot-sensor), its chip in [a case study](/how-things-work/case-studies/esp32-devices), and its working life in [the lesson about the life cycle](/learn/iot-security-lifecycle). You can draw its threats yourself in [the lab](/lab/defence/model-a-sensor).',
  ],
  diagram: {
    label: 'The reading goes from the sensor through a gateway to the cloud and the person. The maker sends updates back.',
    nodes: { probe: ['Probe', 0, 0, 'matter'], chip: ['Microcontroller', 1, 0, 'logic'], gate: ['Gateway with broker', 2, 0, 'connection'], cloud: ['Cloud service', 3, 0, 'code'], port: ['Debug port', 0, 1, 'matter'], flash: ['Flash: program, key', 1, 1, 'logic'], maker: ['Maker: updates', 2, 1, 'code'], person: ['Dashboard and alarm', 3, 1, 'machines'] },
    links: ['probe>chip: voltage', 'chip>gate: radio', 'gate<>cloud: TLS', 'cloud>person', 'port<>chip', 'chip<>flash', 'maker>gate: signed'],
    frames: [{ name: 'Anybody can touch it', from: [0, 0], to: [1, 1] }],
  },
  layers: [
    { name: 'Probe', role: 'Turns warmth into a voltage.', protects: 'nothing', trusts: 'that it hangs where it was hung', weak: 'Whoever warms or cools it changes the reading without touching the electronics.', control: 'A second sensor of another kind, and limits for what is physically possible.', to: '/learn/sensor-accuracy' },
    { name: 'Microcontroller', role: 'Measures, packs, sends, sleeps.', protects: 'its own identity', trusts: 'the program in the flash', weak: 'Many cheap boards start whatever is stored there.', control: 'Secure boot, encrypted flash and a closed debug port. The ESP32 offers all three, and all have to be switched on.', to: '/learn/embedded-device-security' },
    { name: 'Radio', role: 'Carries some bytes to the gateway.', protects: 'the reading on the way', trusts: 'a key in the device', weak: 'If all devices have the same key, one that is taken apart opens the others.', control: 'A key of its own for each device, set in the factory or at the first start.', to: '/learn/iot-networks' },
    { name: 'Gateway', role: 'Collects, buffers, translates and passes on.', protects: 'the house from the outside, and the outside from the house', trusts: 'only devices that prove who they are', weak: 'It sees everything and is reachable from both sides. It is the most rewarding target.', control: 'Updates, few services, and rights by topic: each sensor may write only its own.', to: '/lab/iot/mqtt-messaging' },
    { name: 'Cloud', role: 'Stores, compares with limits, raises the alarm.', protects: 'the history and the rules', trusts: 'the identity of the gateway', weak: 'If it shows “18 °C” although nothing has arrived for two days, it lies.', control: 'Show the age of each value. Silence raises an alarm too.', to: '/learn/cloud-security' },
    { name: 'Person', role: 'Reads, decides, drives there.', protects: 'the goods', trusts: 'the display', weak: 'After ten false alarms nobody looks at the eleventh.', control: 'Few and good limits, and one test alarm every month.', to: '/learn/security-operations' },
  ],
  boundaries: [
    { between: 'Building and device', guard: 'A screw. Assume that somebody will open it.' },
    { between: 'Chip and flash', guard: 'A signature over the program, and encryption with a key that never leaves the chip.' },
    { between: 'Device network and office network', guard: 'The firewall. The sensor may talk to the gateway, and to nobody else.' },
    { between: 'Gateway and cloud', guard: 'TLS with proof on both sides. The device checks the server, and the server checks the device.' },
    { between: 'Maker and device', guard: 'The signature of the update, and a counter that refuses older versions.' },
  ],
  threats: [
    { threat: 'A forged or repeated reading hides that the cold store is getting warm', kind: 'Spoofing', at: 'Radio', likely: 2, harm: 5, control: 'A key for each device, and a counter in each message, so that old ones are recognised.' },
    { threat: 'The device is reached through a factory password and used for attacks on others', kind: 'Elevation of privilege', at: 'Gateway', likely: 4, harm: 3, control: 'No common password, no open service, a network of its own.' },
    { threat: 'The common key is read from one device and used for all', kind: 'Information disclosure', at: 'Microcontroller', likely: 2, harm: 4, control: 'Keys of their own. Then one lost sensor is one lost sensor.' },
    { threat: 'A changed update is installed', kind: 'Tampering', at: 'Microcontroller', likely: 2, harm: 5, control: 'Check the signature on the device itself, before anything is overwritten.' },
    { threat: 'The radio is disturbed, or the battery is empty, and nobody notices', kind: 'Denial of service', at: 'Radio', likely: 4, harm: 4, control: 'A sign of life every few minutes. If it is missing, that is an alarm.' },
    { threat: 'Nobody can say later whether the store was really cold on that night', kind: 'Repudiation', at: 'Cloud', likely: 3, harm: 3, control: 'Readings with time and device number, in a store that nobody can change.' },
    { threat: 'From the sensor somebody gets into the office network', kind: 'Elevation of privilege', at: 'Gateway', likely: 2, harm: 5, control: 'Separate networks, and a firewall that says no by default.' },
  ],
  weaknesses: [
    { name: 'Protection that exists and is off', text: 'The chip can do it, and the example program of the maker leaves it off, because it makes developing harder. The device is then delivered in this state.' },
    { name: 'The clock', text: 'A certificate has a date. A sensor that forgets the time when its battery is changed cannot check it. Good designs fetch the time first, or carry a clock.' },
    { name: 'A project that is over', text: 'The company that looked after the sensors no longer exists. They keep on sending. Nobody knows the password of the gateway.' },
    { name: 'Too much trust in one number', text: 'One sensor cannot contradict itself. Two that disagree at least raise a question.' },
  ],
  recommendations: [
    { who: 'If you build one', list: ['A key of its own for each device, from the first day.', 'Secure boot, encrypted flash and a closed debug port, switched on in production, with a written procedure.', 'Updates with a signature, a counter and a way back.', 'A sign of life, and a plan for the last day: how is the key erased?'] },
    { who: 'If you run some hundred', list: ['An inventory with place, version and date of the battery.', 'A network of their own, with a list of permitted destinations.', 'An alarm for silence.', 'A test once a month: warm one sensor with your hand, and see who calls.'] },
    { who: 'If you only have one at home', list: ['Change the password on the first day.', 'Put it into the guest network.', 'Decide whether it needs the internet at all.'] },
  ],
  references: [cite('espSecurity', 'Secure boot, flash encryption and closed debug interfaces of one common chip.'), cite('etsi303645', 'The baseline for connected consumer devices.'), cite('nistIr8259a', 'What a device has to be able to do so that others can protect it.'), cite('mqtt5', 'Topics, identities and sessions in the protocol.'), cite('loraSecurity', 'Two keys for each device: one for the network, one for the contents.'), cite('rfcSuit', 'An architecture for updates of small devices.')],
} satisfies SecurityCase
