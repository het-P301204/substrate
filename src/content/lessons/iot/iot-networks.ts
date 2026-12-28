import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'iot-networks',
  intro: {
    what: 'Small devices need other networks than laptops. A door sensor sends a few bytes a day and lives on a coin cell. This lesson is about the radios that suit it, the languages it speaks, and the box that joins it to everything else.',
    why: 'A device that uses the wrong radio is dead after a week, or silent behind the second wall. The choice of the link decides the battery, the price and the size of the product.',
    problem: 'Reach, speed and battery life pull in different directions. A signal that goes far on little power has to be slow. No radio is best at everything, and a product usually needs more than one.',
    where: 'In lamps, locks and thermostats, in water meters and parking spaces, on fields, in containers and on the collars of cows.',
    engineer: 'Choosing a link is a calculation with four numbers: how many bytes, how often, how far, and how long on one battery. Once these are written down, most candidates drop out by themselves.',
  },
  simple: [
    { type: 'statement', text: 'Shout, talk, or whisper to your neighbour and let him pass it on.' },
    'Those are three ways to reach somebody far away. Shouting costs a lot of breath. Speaking very slowly and clearly also carries far, but a short sentence then takes a long time. And with a chain of neighbours nobody has to be loud, but everybody in between has to listen.',
    'The radios for small devices are built on these ideas. **Wi-Fi** talks fast and loudly. It needs a power supply, or a large battery. **Bluetooth Low Energy** says very little, very briefly, over a few metres, and sleeps in between. **Zigbee** and **Thread** pass messages on from lamp to lamp, so a chain of quiet voices covers a house. **LoRaWAN** speaks so slowly that a few words are understood kilometres away.',
    'Sleeping is the real art. A sensor that sends for five thousandths of a second and then sleeps for ten minutes is awake for less than a hundred-thousandth of the time. Its battery is then used up mainly by sleeping, and it matters how deeply it sleeps.',
    'But a device that sleeps cannot be called. If you change the temperature in your app, the message has to wait somewhere until the thermostat wakes up and asks. That place is often a small box at home, the **gateway**. It speaks the language of the small devices on one side and the language of the internet on the other.',
    'Behind it, somebody has to keep order. Every device needs a name of its own and a way to prove it. Otherwise anybody could claim to be your door lock.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Payload', body: 'The useful bytes in a message. For a temperature two bytes are enough.' },
      { name: 'Duty cycle', body: 'The share of time in which a device may send, or does send. In some radio bands the law limits it to 1%.', term: 'duty-cycle' },
      { name: 'Mesh', body: 'Devices with a power supply pass on the messages of others. If one fails, another way is found.' },
      { name: 'Star', body: 'Every device speaks directly to a central point.' },
      { name: 'Gateway', body: 'Translates between two kinds of network, and often stores and decides as well.' },
      { name: 'Border router', body: 'The gateway of a Thread network. It passes IPv6 packets on and need not understand them.', term: 'border-router' },
      { name: 'Broker', body: 'The post office of MQTT. It takes messages for a topic and gives them to everyone who subscribed.', term: 'broker' },
      { name: 'Provisioning', body: 'Giving a new device its network, its keys and its owner.' },
    ] },
    { type: 'table', id: 'iot-radios' },
    'Two of these names are often mixed up. **Thread** is a network: it carries packets. **Matter** is a language for smart homes that runs above it, and just as well above Wi-Fi or a cable. Bluetooth helps only in the first minute, when a new device is added.',
  ],
  inside: [
    'A sensor in a cellar reports the temperature. Follow the number to a phone in another town.',
    { type: 'walk', title: 'Two bytes on their way', diagram: {
      label: 'A sensor reaches a hub through a mains-powered lamp. The hub passes the value to a broker at home and through the router to a cloud service and a phone.',
      nodes: { sensor: ['Sensor, battery', 0, 0, 'matter'], lamp: ['Lamp, passes on', 1, 0, 'machines'], hub: ['Hub with border router', 2, 0, 'connection'], broker: ['Broker at home', 2, 1, 'code'], rule: ['Rule', 1, 1, 'code'], heater: ['Heater', 0, 1, 'machines'], router: ['Home router', 2, 2, 'connection'], cloud: ['Cloud service', 1, 2, 'connection'], phone: ['Phone', 0, 2, 'machines'] },
      links: ['sensor<>lamp', 'lamp<>hub', 'hub<>broker', 'broker<>rule', 'rule>heater', 'broker<>router', 'router<>cloud', 'cloud<>phone'],
    }, steps: [
      { title: 'Wake up and measure', body: 'A clock in the chip wakes the sensor. It measures 21.5 degrees and switches the radio on.', technical: 'Asleep the chip draws a few microamperes, sending several milliamperes for a few milliseconds. The ratio decides the battery.', at: ['sensor'] },
      { title: 'From neighbour to neighbour', body: 'The hub is too far. A lamp on the stairs hears the message, confirms it and passes it on.', technical: 'IEEE 802.15.4 at 2.4 GHz, with frames of at most 127 bytes and up to 250 kbit/s. Lamps have mains power, so they can listen all the time.', at: ['sensor', 'lamp', 'hub'] },
      { title: 'A question on the way back', body: 'The sensor asks quickly: “Is there anything for me?” Then it sleeps again. A new setting has waited for this moment.', technical: 'The parent node keeps messages for a sleeping child until it polls.', at: ['lamp', 'sensor'] },
      { title: 'To the broker', body: 'The hub publishes the value under the topic home/cellar/temp. It neither knows nor cares who reads it.', technical: 'MQTT over TCP. The broker keeps the last value if the message is marked as retained, so a new subscriber sees something at once.', at: ['hub', 'broker'] },
      { title: 'A rule at home', body: 'A rule has subscribed to this topic. Below 15 degrees it switches the heater on. That works even when the internet is gone.', at: ['broker', 'rule', 'heater'] },
      { title: 'Out to the cloud', body: 'The hub has opened one encrypted connection to the outside. Nobody from outside has to get in. The value travels through it, and the phone shows it.', technical: 'TLS on port 8883. The connection is opened from inside and kept alive, so neither a port forwarding nor a public address is needed.', at: ['broker', 'router', 'cloud', 'phone'] },
    ] },
    { type: 'code', language: 'text', title: 'A message of the same kind, from the kitchen, byte by byte (MQTT 5)', code: '32 1A                      PUBLISH, confirm once; 26 bytes follow\n00 11                      the topic has 17 bytes\n68 6F 6D 65 2F 6B 69 74    home/kit\n63 68 65 6E 2F 74 65 6D    chen/tem\n70                         p\n00 0A                      message number 10\n00                         no properties\n32 31 2E 35                21.5', notes: [
      { line: 1, text: 'The first half byte, 3, means PUBLISH. The second, 2, sets the delivery level 1: at least once.' },
      { line: 6, text: 'The broker answers with PUBACK and this number. If the answer is missing, the message is sent again, in version 5 after the next connection, so it may arrive twice.' },
      { line: 7, text: 'New in version 5. Here could stand, for example, how long the message stays valid.' },
      { line: 8, text: 'Four letters of text. In all 28 bytes. TCP, IP and Ethernet add at least 54 more, and TLS some on top.' },
    ] },
  ],
  deep: [
    ...simply(
      '**How long does the battery last?** Think of it as a bucket with two holes. Through the small one it drips all the time: that is sleeping. Through the large one a gulp goes out at each message. If you send once an hour, the small hole decides. If you send every few seconds, the large one does. So the first question is always: how often do you really need to know?',
      '**Why not simply use Wi-Fi?** For a lamp, a camera or a loudspeaker it is fine, because they have a plug. For a sensor it is a heavy coat. Joining the network, getting an address and setting up an encrypted connection can take a second or more, for two bytes. It works if the device wakes only a few times a day.',
      '**And outside, far from any house?** There are two ways. With LoRaWAN you can put up your own gateway on a roof, and it covers a village or a farm. Or you use the mobile network with NB-IoT or LTE-M. Then you need no gateway, but a contract and coverage. LTE-M is quicker and good for things that move. NB-IoT gets deeper into cellars, and is meant for things that stay where they are.',
      '**Matter in one sentence:** it makes sure that a lamp from one maker obeys the switch of another, at home, without a detour through the makers’ servers.',
    ),
    ...technically(
      '**Battery life** follows from charge. Add what sleeping takes in a day to what the messages take:',
      { type: 'formula', tex: 't = \\frac{C}{I_s \\cdot 24 + \\dfrac{n\\,q}{3600}}', inputs: [
        { symbol: 'C', name: 'usable capacity', unit: 'mAh', min: 100, max: 3000, value: 1000, log: true },
        { symbol: 'I_s', name: 'current while asleep', unit: 'mA', min: 0.001, max: 0.1, value: 0.005, log: true },
        { symbol: 'n', name: 'messages a day', unit: '', min: 1, max: 5000, value: 144, log: true },
        { symbol: 'q', name: 'charge for one message', unit: 'mA·s', min: 0.05, max: 500, value: 1, log: true },
      ], result: { symbol: 't', name: 'days on one battery', unit: 'days', of: (v) => v.C / (v.I_s * 24 + (v.n * v.q) / 3600) }, say: (v, t) => { const send = (v.n * v.q) / 3600, share = Math.round((100 * send) / (send + v.I_s * 24)); return `${t > 730 ? `About ${(t / 365).toFixed(1)} years` : `About ${Math.round(t)} days`}. Messages use ${share}% of the energy. ${share < 30 ? 'Sleeping more deeply helps most.' : 'Sending less often helps most.'}${t > 3650 ? ' Real cells lose charge by themselves and rarely last this long.' : ''}` } },
      'Typical values of q differ by powers of ten: a Bluetooth advertisement costs a fraction of one mA·s, a slow LoRa message tens, and a Wi-Fi connection made from nothing perhaps a hundred or more. Measure your own device. Do not trust the table of another.',
      '**LoRaWAN in numbers.** RFC 8376 gives, for the European 868 MHz band, data rates from 250 bit/s with at most 59 bytes to 50 kbit/s with at most 250 bytes. At the slowest rate a message of 33 bytes in all takes more than one second. With a duty cycle of 1%, the device then has to be silent for more than a minute and a half. That is not a network for firmware images.',
      'Its shape is a star of stars. A device does not belong to one gateway: all gateways in reach pass the message on to a **network server**, which removes the copies and chooses one gateway for the answer. In the basic class A, a device listens only in two short windows after it has sent. So the server can speak only when it has been spoken to.',
      '**NB-IoT** occupies 180 kHz, a small slice inside a mobile network or at its edge. In its power saving mode, the device tells the network how long it will be out of reach, and sleeps without losing its registration.',
      '**CoAP or MQTT?** MQTT keeps a TCP connection open and pushes messages through a broker. CoAP sends a request in one UDP packet with a header of four bytes, and gets an answer like HTTP. For a device that sleeps for hours, keeping a connection open makes no sense. RFC 8376 names another cost: the headers of IPv6 and UDP alone are 48 bytes, so on such links they are compressed to a few.',
      '**Device identity.** A good device leaves the factory with a private key of its own and a certificate from its maker, best in a protected part of the chip. When it is added, the owner’s system checks the certificate and gives it a second one for this home. In LoRaWAN 1.0 each device has its own root key, from which two session keys are made: one for the network and one for the application. Version 1.1 uses two root keys, so that the two are separate from the start. The operator of the network cannot read the content only if somebody else keeps the root key and the application key. A key that all devices of a series share is the classic mistake: whoever opens one has opened all.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A smart home', body: 'Sensors over Thread or Zigbee, cameras over Wi-Fi, one hub, and rules that run at home.', to: '/visualizations/smart-home-network' },
      { title: 'A water meter in a shaft', body: 'One message a day through concrete. NB-IoT or LoRaWAN, and a battery that is meant to last ten years or more.' },
      { title: 'A smartwatch', body: 'Bluetooth to the phone, Wi-Fi at home, sometimes a mobile network of its own.', to: '/learn/smartwatch-and-smartphone' },
      { title: 'An ESP32 on the balcony', body: 'It has Wi-Fi and Bluetooth on one chip. With deep sleep and a message every quarter of an hour, a battery lasts for months and not days.', to: '/how-things-work/case-studies/esp32-devices' },
      { title: 'A factory', body: 'There, being on time counts more than the battery. Other rules apply.', to: '/learn/industrial-networks' },
    ] },
    { type: 'note', title: 'A worked fault: the sensor that dies every evening', text: 'A window sensor in the guest room vanishes from the app each evening and is back in the morning. A new battery changes nothing. The owner looks at the map of the mesh in the hub, once at noon and once at night. At noon the sensor speaks through a lamp in the hall. At night that lamp is missing: somebody turns it off at the wall switch before going to bed. A lamp without power cannot pass anything on. For a few minutes the sensor looks for another parent, but none is near enough. The repair costs nothing: leave the lamp under power and switch it by radio, or put a plug-in repeater into the hall. Lesson: in a mesh, the neighbours belong to the device.' },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Layers of a connected product, with the link used between each pair.',
      nodes: { node: ['Sensor node', 0, 0, 'matter'], radio: ['Radio', 1, 0, 'connection'], relay: ['Repeater or lamp', 2, 0, 'machines'], gw: ['Gateway', 2, 1, 'connection'], edge: ['Rules at the edge', 1, 1, 'code'], identity: ['Identity and keys', 0, 1, 'logic'], broker: ['Broker or server', 2, 2, 'code'], update: ['Update service', 1, 2, 'code'], app: ['App', 3, 2, 'machines'] },
      links: ['node<>radio', 'radio<>relay', 'relay<>gw', 'gw<>edge', 'identity>node', 'gw<>broker', 'broker<>app', 'update>broker'],
    }, components: [
      { id: 'node', name: 'Sensor node', purpose: 'Measures, and sleeps.', how: 'A microcontroller, a sensor, a battery. It wakes by a clock or by an event such as an opened door.', inputs: 'The world', outputs: 'A few bytes', connects: 'Radio', topic: 'iot-sensors-actuators' },
      { id: 'radio', name: 'Radio', purpose: 'Carries the bytes.', how: 'BLE, Zigbee, Thread, Z-Wave, LoRaWAN, NB-IoT, LTE-M or Wi-Fi. Chosen by reach, amount and battery.', inputs: 'Frames', outputs: 'Waves', connects: 'Node and relay', topic: 'device-to-device' },
      { id: 'relay', name: 'Repeater or lamp', purpose: 'Extends the reach of a mesh.', how: 'Listens all the time and passes messages on. That needs mains power.', inputs: 'Frames of others', outputs: 'The same frames', connects: 'Neighbours', fails: 'Switched off at the wall, it leaves a hole.', topic: 'zigbee' },
      { id: 'gw', name: 'Gateway', purpose: 'Joins the small network to the large one.', how: 'A translator for Zigbee, Z-Wave or LoRaWAN. A border router that passes packets on for Thread.', inputs: 'Small frames', outputs: 'IP packets', connects: 'Radio and home network', topic: 'iot-architecture' },
      { id: 'edge', name: 'Rules at the edge', purpose: 'Decide near the device.', how: 'Programs on the hub that also work without the internet.', inputs: 'Values', outputs: 'Commands', connects: 'Gateway', topic: 'edge-computing' },
      { id: 'identity', name: 'Identity and keys', purpose: 'Prove which device it is.', how: 'A key of its own for each device, stored so that it cannot be read out.', technical: 'Best with a certificate from the maker that is checked when the device is added.', inputs: 'Factory', outputs: 'Signatures', connects: 'Node', topic: 'device-identity' },
      { id: 'broker', name: 'Broker or server', purpose: 'Passes messages on to those who want them.', how: 'Devices publish to topics, others subscribe. Each device may use only its own topics.', inputs: 'Messages', outputs: 'Messages', connects: 'Gateway and app', topic: 'mqtt' },
      { id: 'update', name: 'Update service', purpose: 'Keeps devices repaired for years.', how: 'Offers signed firmware. The device checks the signature before it installs anything, and keeps the old version in case the new one fails.', inputs: 'New firmware', outputs: 'Updates', connects: 'Broker or server', topic: 'ota-updates' },
      { id: 'app', name: 'App', purpose: 'Shows values and takes wishes.', how: 'Talks to the server, or directly to the hub at home.', inputs: 'Touches', outputs: 'Commands', connects: 'Broker', topic: 'device-to-cloud' },
    ] },
  ],
  system: [
    'Between each pair of layers lies a different link, and each one was chosen for a different reason. The first hop is chosen for the battery, the second for reach, the third is simply the internet.',
    { type: 'mermaid', label: 'A decision flowchart for choosing a radio: power supply, distance, amount of data and mobility.', caption: 'A first choice. Price, coverage and what already exists in the house decide the rest.', code: `flowchart TB
  A["What does the device need?"] --> B{"Has it a plug?"}
  B -->|yes| C["Wi-Fi or cable<br/>much data is fine"]
  B -->|no| D{"Is a phone or hub<br/>within a few metres?"}
  D -->|yes| E["Bluetooth Low Energy"]
  D -->|no| F{"Inside one building?"}
  F -->|yes| G["Thread, Zigbee or Z-Wave<br/>with powered neighbours"]
  F -->|no| H{"Own gateway possible?"}
  H -->|yes| I["LoRaWAN"]
  H -->|no| J["NB-IoT, or LTE-M if it moves"]` },
    'The same bytes meet very different care on their way. That is why a product team draws all layers on one sheet before it chooses a chip.',
  ],
  security: [
    'A cheap device with old firmware is often the weakest member of a network. Four habits take away most of the danger.',
    { type: 'concepts', items: [
      { name: 'A network of their own', body: 'Put smart devices into a separate Wi-Fi or VLAN. They may reach the internet and the hub, and not your laptop.', term: 'segmentation' },
      { name: 'No device open to the outside', body: 'Connections begin inside. If a manual tells you to forward a port, choose another product.' },
      { name: 'One key for each device', body: 'A shared password makes every stolen sensor a key to the whole house. The broker allows each device only its own topics.' },
      { name: 'Updates with a signature', body: 'Ask before you buy how long the maker will supply them.' },
      { name: 'The minute of joining', body: 'Add devices when you are present, and close the window for joining afterwards.' },
    ] },
  ],
  takeaways: [
    'Reach, speed and battery life cannot all be large. Choose by the task.',
    'Seldom and short messages matter more for the battery than the name of the radio.',
    'A mesh needs neighbours with mains power. A sleeping device has to be asked to wait.',
    'Thread and Zigbee carry messages. Matter and MQTT are languages above them.',
    'Every device needs its own identity, a way to be updated, and a network apart.',
  ],
  check: { questions: [
    ask('meter', 'scenario', 'A meter in a cellar sends 20 bytes once a day. There is no Wi-Fi, and nobody wants to change a battery for ten years. What fits?',
      wrong('Wi-Fi, because it is the fastest', 'Speed is of no use for 20 bytes, and there is no network to join.'),
      right('LoRaWAN or NB-IoT', 'Both are made for few bytes, long reach and long sleep.'),
      wrong('Bluetooth, because it saves energy', 'It does, but it reaches only a few metres and somebody would have to be there to listen.')),
    ask('sleepy', 'concept', 'Why can you not switch on a sleeping sensor from your phone at once?',
      right('Its radio is off. The message waits until it wakes and asks', 'Listening all the time would empty the battery. A neighbour or the hub keeps the message.'),
      wrong('The phone uses another frequency', 'The hub translates. The problem is that nobody is listening.'),
      wrong('MQTT works in one direction only', 'A client can publish and subscribe at the same time.')),
    ask('thread', 'choice', 'What is the relation between Thread and Matter?',
      wrong('Two names for the same thing', 'One carries packets, the other says what they mean.'),
      wrong('Matter is a faster radio', 'It is no radio at all.'),
      right('Matter is a language that can run over Thread, Wi-Fi or a cable', 'So a Matter lamp may have no Thread radio.')),
    ask('sharedkey', 'scenario', 'All sensors of a maker use the same key for the broker. What is the danger?',
      wrong('The broker becomes slow', 'The number of keys has no influence on that.'),
      right('Whoever reads the key out of one device can speak for all of them', 'With one key each, a single device can be locked out and the others are safe.'),
      wrong('None, as long as the key is long', 'Length helps against guessing and not against somebody who reads it from a chip.')),
    ponder('calc', 'practice', 'A sensor sleeps with 0.01 mA, and each message costs 2 mA·s. It sends every minute. How long do 1,200 mAh last, and what would you change?', 'Sleeping takes 0.01 mA times 24 h, which is 0.24 mAh a day. 1,440 messages at 2 mA·s are 2,880 mA·s, and divided by 3,600 that is 0.8 mAh a day. Together 1.04 mAh a day, so 1,200 mAh last about 1,150 days, a little over three years. The messages use about 77% of it. Sending every five minutes would cut them to 0.16 mAh and more than double the time, to about eight years on paper. In practice the battery loses charge by itself as well.'),
    ponder('offline', 'concept', 'The internet at home fails. Which parts of a well-built smart home still work, and why?', 'Everything whose path stays inside the house: the sensor reaches the hub by radio, the rule runs on the hub, and the lamp obeys. What fails is whatever goes through a distant server: the app from outside, voice assistants that send speech away, and devices that speak only to their maker’s cloud. That is why it is worth asking before you buy whether a product can be controlled locally.'),
  ] },
  related: [
    { label: 'Send an MQTT message', to: '/lab/iot/mqtt-messaging', why: 'Topics, a broker and a bad radio link on the bench.' },
    { label: 'A smart home as a network', to: '/visualizations/smart-home-network', why: 'Cut the internet and see what still works.' },
    { label: 'How Wi-Fi works', to: '/learn/how-wifi-works', why: 'The loudest of these radios, from the inside.' },
    { label: 'Battery systems', to: '/learn/battery-systems', why: 'What a cell can really give.' },
    { label: 'Designing secure hardware', to: '/learn/designing-secure-hardware', why: 'Where a device keeps its key.' },
    { label: 'Smart devices, kept apart', to: '/networks/projects/segmented-iot', why: 'Write the rules for a network of their own.' },
  ],
  references: [
    cite('lpwan', 'LoRaWAN, NB-IoT and other wide-area radios with their rates, sizes and keys.'),
    cite('loraTtn', 'Gateways, network server and why a device belongs to no single gateway.'),
    cite('nbiot', 'What NB-IoT is made for, and the aim of ten years on a battery.'),
    cite('mqtt5', 'The exact form of a PUBLISH message and its delivery levels.'),
    cite('coap', 'A header of four bytes and messages with confirmation over UDP.'),
    cite('thread', 'IPv6 in an IEEE 802.15.4 mesh without a single point of failure.'),
    cite('matter', 'Matter above IPv6, with Bluetooth for adding devices.'),
  ],
} satisfies Lesson
