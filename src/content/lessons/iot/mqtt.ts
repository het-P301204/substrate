import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'mqtt',
  intro: {
    what: '[[mqtt|MQTT]] is a language in which devices leave messages at a common place, the [[broker]]. Each message has a **topic**, a kind of address. Whoever has asked for that topic receives the message. Sender and receiver never speak to each other.',
    why: 'Twenty sensors and ten programs that all know each other need up to two hundred connections, and every new one means changes everywhere. With a broker, each has one connection, and a new reader can join without anybody else noticing.',
    problem: 'Small devices sleep, move out of reach and lose their connection without a word. The others still want to know the last value, and also that somebody has fallen silent. The messages must stay tiny, and a door command must not be lost like the hundredth temperature of the day.',
    where: 'In smart homes, in factories, in vehicles, in meters and in weather stations, and in many connections between a product and the servers of its maker.',
    engineer: 'MQTT itself is quickly learned. The work lies in four decisions: how you name the topics, how carefully each message is delivered, what the broker remembers, and who may read or write what.',
  },
  simple: [
    { type: 'statement', text: 'In the hall of a large house hangs a notice board, and beside it sits a caretaker.' },
    'You do not have to know who lives in the house. You give the caretaker a note and say where it belongs: “kitchen, temperature”. That is called **publishing**. Others have told him before: “Bring me everything about the kitchen.” That is called **subscribing**. He makes copies and carries them round. If nobody has asked, he throws the note away.',
    'The caretaker is the broker. It is a program on a small computer at home, on a hub, or in a data centre. Everything passes through its hands. This is convenient, and it is also the weak point: if the caretaker is ill, all notes stop. If he lets anybody into the hall, anybody can read.',
    'Three small habits make him so useful for devices. First, you can ask him to leave a note **hanging**. Whoever comes later sees the last temperature at once and does not have to wait for the next one. Such a note is called a retained message.',
    'Second, each sensor gives him a sealed envelope when it arrives: “If I disappear without saying goodbye, open this.” Inside it says: “The sensor in the cellar is offline.” So the others learn about a flat battery, although the sensor itself can no longer say anything. This is the **last will**.',
    'Third, you can choose how much trouble he takes. For one more temperature it is enough to throw the note through the letter box. For “close the water valve” you want a signature. He offers three levels of care, and each costs a little more running to and fro.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Client', body: 'Every device or program that connects to the broker. A client can publish, subscribe, or do both.' },
      { name: 'Broker', body: 'Takes messages and passes them on. The standard calls it the server.', term: 'broker' },
      { name: 'Topic', body: 'A name with levels, separated by slashes: `home/kitchen/temp`. Nobody has to create it first. Upper and lower case are different.' },
      { name: 'Topic filter', body: 'What a subscriber asks for. A `+` stands for exactly one level, a `#` at the end for the level before it and all that lies below.' },
      { name: 'Quality of service (QoS)', body: 'How carefully a message is handed over: 0 at most once, 1 at least once, 2 exactly once.' },
      { name: 'Retained message', body: 'The last message of a topic, kept by the broker for those who subscribe later. There is one for each topic, never a history.' },
      { name: 'Last will', body: 'A message that a client leaves with the broker when it connects, to be published if it vanishes.' },
      { name: 'Session', body: 'What the broker remembers about a client: its subscriptions, and messages that are waiting for it.' },
      { name: 'Keep alive', body: 'The longest silence that a client promises. If it has nothing to say, it sends a tiny ping.' },
    ] },
    'MQTT is a standard of OASIS, an organisation for open standards. Two versions are in use: 3.1.1 from 2014 and 5.0 from 2019. Many devices still speak the older one, and most brokers understand both. MQTT needs a connection below it that loses nothing and keeps the order. Usually this is TCP, on port 1883 without and 8883 with encryption.',
    'What is inside a message is none of MQTT’s business. It can be the text 21.5, a small table or a picture. Sender and reader have to agree on it themselves, including the unit. The [networks lesson](/learn/iot-networks) takes one such message apart, byte by byte.',
  ],
  inside: [
    'A bakery keeps an eye on a cold room. The sensor is called cold-1. An alarm program wants its values, and later the owner opens a display.',
    { type: 'walk', title: 'From the first hello to the last will', diagram: {
      label: 'A sensor is connected to a broker. The broker looks into a list of rights and into its store of retained values, and is connected to an alarm program and a display.',
      nodes: { rights: ['List of rights', 1, 0, 'logic'], sensor: ['Sensor cold-1', 0, 1, 'machines'], broker: ['Broker', 1, 1, 'code'], kept: ['Kept values', 1, 2, 'logic'], alarm: ['Alarm program', 2, 0, 'code'], display: ['Display', 2, 2, 'machines'] },
      links: ['sensor<>broker', 'rights>broker', 'broker<>kept', 'broker<>alarm', 'broker<>display'],
    }, steps: [
      { title: 'Hello, and an envelope', body: 'The sensor connects, says its name and its password, and leaves its last will: “cold-1 is offline”. The broker checks and lets it in.', technical: '`CONNECT` carries the client identifier, user name, password, keep alive, will and session settings. `CONNACK` answers with a reason code. TLS was set up before, below all this.', at: ['sensor', 'broker', 'rights'] },
      { title: 'The alarm program subscribes', body: 'It asks for `shop/+/temp`: the temperature of every room in the shop. The broker looks up whether it may.', technical: '`SUBSCRIBE` lists filters, each with the highest QoS wanted. `SUBACK` gives a result for each filter. A refusal stands there, so a program has to read it.', at: ['alarm', 'broker', 'rights'] },
      { title: 'A value arrives', body: 'The sensor publishes 3.8 to `shop/cold-1/temp`, asks for a receipt, and asks that the value be kept. The broker confirms.', technical: '`PUBLISH` with QoS 1 and the retain flag. `PUBACK` with the same packet identifier means: the broker has taken over the responsibility. It does not say that anybody has read the message.', at: ['sensor', 'broker', 'kept'] },
      { title: 'Copies for the readers', body: 'The filter of the alarm program fits. It receives a copy, and confirms it as well.', technical: 'This is a second, separate delivery with its own identifier. Its QoS is the lower of two: that of the message, and that granted for the subscription.', at: ['broker', 'alarm'] },
      { title: 'A late guest', body: 'An hour later the owner opens the display. It subscribes and sees 3.8 at once, although the sensor is asleep.', technical: 'A retained message that is sent because of a new subscription carries the retain flag. The reader can tell from it that the value may be old. A time inside the message is still needed to know how old.', at: ['display', 'broker', 'kept'] },
      { title: 'Silence', body: 'The battery fails. No goodbye, no ping. After a while the broker opens the envelope, and everybody who asked for it learns that cold-1 is offline.', technical: 'The broker has to close the connection when it has heard nothing for one and a half times the keep alive. Then it publishes the will, in version 5 after an optional will delay. A regular `DISCONNECT` deletes the will.', at: ['sensor', 'broker', 'alarm', 'display'] },
    ] },
    'Three levels of care need one, two and four messages. Here is the most careful one.',
    { type: 'mermaid', label: 'Sequence of the four messages of quality of service 2 between a sender and a receiver: message, receipt, release, completion.', caption: 'With QoS 0 only the first arrow exists. With QoS 1 the receiver answers with PUBACK and the exchange is over.', code: `sequenceDiagram
  participant S as Sender
  participant R as Receiver
  S->>R: PUBLISH number 7
  Note over R: remembers 7, takes the message
  R->>S: PUBREC 7, I have it
  Note over S: will never send this message again
  S->>R: PUBREL 7, you may forget the number
  R->>S: PUBCOMP 7, forgotten` },
    'Why so complicated? If a receipt is lost, the sender cannot know whether the message arrived. With level 1 it sends again after the next connection, and the message may arrive twice. With level 2 the receiver keeps the number until the sender has said that it will not repeat. A second copy with the same number is recognised in the meantime.',
  ],
  deep: [
    ...simply(
      '**Which level for what?** Ask what happens if a message is lost, and what happens if it comes twice. A temperature every minute: lost does no harm, the next one comes soon. Level 0. “Window opened”: losing it is bad, hearing it twice is not. Level 1. “Dispense one more coffee”: twice is a second coffee. Level 2, or better, change the message.',
      'Changing the message is often the better way. “Add one” is dangerous when it arrives twice. “The counter stands at 418” is harmless, because the second copy says the same. If you write your messages like this, level 1 is enough nearly everywhere.',
      '**What may hang on the board?** Keep states: “the door is closed”, “21.5 degrees”, “online”. Do not keep orders. Imagine that somebody leaves the note “open the garage” hanging. The garage loses power, starts again, asks for its notes, and opens. Nobody was there.',
      '**Good names** go from large to small: `home/upstairs/bath/humidity`. Then you can ask for a whole floor, a room, or the humidity everywhere. Leave out spaces and names of people.',
      '**How long should the caretaker wait for you?** You can tell him: “If I am away, keep my notes for a day.” Then you get everything with a receipt that you missed. A display on the wall does not want that, because it only shows the present.',
    ),
    ...technically(
      '**Delivery is agreed hop by hop.** Publisher to broker and broker to subscriber are two exchanges. QoS 2 on the first and 0 on the second gives “at most once” for that reader. And QoS 2 ends at the library of the client: if the program crashes before it has stored the value, the value is gone. For an effect that must happen exactly once, give each message an identifier of its own and let the receiver ignore repeats.',
      '**When is a message sent again?** Version 5 is strict: only after a new connection to an existing session. As long as the connection stands, TCP takes care of losses, and repeating is forbidden. Version 3.1.1 requires it only then as well, but allows older habits. So QoS 1 without a session that survives the break protects much less than people think.',
      '**Sessions in version 5** have two settings. `Clean Start` says whether an old session is thrown away at the beginning. `Session Expiry Interval` says how many seconds it survives after the end of the connection. Without it the value is 0, and the session dies with the connection. The largest value means: never. A broker keeps messages of QoS 1 and 2 for an absent client, and those of QoS 0 only if it wants to. Set a limit, or a device that was thrown away collects messages until the memory is full.',
      '**How soon is a silent device noticed?** The broker waits one and a half times the keep alive K, counted from the last packet. Then a will delay D may follow, so that a short break raises no alarm. The session has to live longer than D, otherwise the will is published when it ends.',
      { type: 'formula', tex: 'T = 1.5\\,K + D', inputs: [
        { symbol: 'K', name: 'keep alive', unit: 's', min: 5, max: 3600, value: 60, log: true },
        { symbol: 'D', name: 'will delay', unit: 's', min: 0, max: 600, value: 30, step: 5 },
      ], result: { symbol: 'T', name: 'time from the last packet to the will', unit: 's', of: (v) => 1.5 * v.K + v.D }, say: (v, t) => `A device that fell silent is reported about ${t < 120 ? `${Math.round(t)} s` : `${(t / 60).toFixed(1)} min`} after its last packet. If it has nothing else to say, it sends about ${Math.round(86400 / v.K).toLocaleString('en-GB')} pings a day.` },
      '**What does care cost?** Count bytes for the topic `home/kitchen/temp` and the value `21.5` in version 5. With QoS 0, the `PUBLISH` has 26 bytes: 2 for the fixed header, 2 for the length of the topic, 17 for the topic, 1 for “no properties”, 4 for the value. QoS 1 adds a packet identifier of 2 bytes and a `PUBACK` of 4: 32 bytes in all. QoS 2 needs 28 bytes and three answers of 4: 40 bytes. That looks harmless. But each packet that travels alone also carries at least 54 bytes of Ethernet, IPv4 and TCP headers. So it is 80, 140 and 256 bytes, not counting TLS, separate TCP confirmations, and the few bytes of padding and check sum that Ethernet adds.',
      '**The bakery in numbers.** Twelve sensors send once a minute: 17,280 messages a day. At 140 bytes that is about 2.4 MB a day into the broker. Three readers subscribe to everything, so 51,840 messages a day go out. The load of a broker grows with the readers, so a careless `#` in one dashboard can multiply it.',
      '**What else version 5 brought.** Reason codes in nearly every answer, so a client learns why it was refused. A message expiry, after which an undelivered message is dropped: right for commands. Shared subscriptions, `$share/workers/shop/+/temp`, where each message goes to only one member of a group. Topic aliases, which replace a long topic by a small number after its first use. A response topic for question and answer.',
      '**Matching has traps.** `shop/#` also matches `shop` itself. `/shop` and `shop` are different topics. `#` does not include topics that begin with a dollar sign, such as `$SYS`, where many brokers publish their own state.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A smart home with its own hub', body: 'Sensors, rules and lamps meet at a broker on a small computer in the hall. It works without the internet too.', to: '/visualizations/smart-home-network' },
      { title: 'A factory', body: 'Gateways collect values from machines in their old languages and publish them for dashboards and planning. The quick control of a machine stays outside.', to: '/learn/industrial-networks' },
      { title: 'A product and its maker', body: 'Ten thousand devices each hold one connection to a broker in the cloud. Commands wait there until a device wakes.', to: '/learn/edge-computing' },
      { title: 'Your own computer', body: 'A tiny broker in Python shows how little is needed, and what is still missing for real use.', to: '/networks/projects/mqtt-system' },
    ] },
    'When is something else better? For a question with one answer, HTTP is simpler. For a sensor that sends twice a day over a costly radio link, a standing connection is a burden, and CoAP over UDP may suit it. For a history you need a database behind the broker. And an emergency stop belongs on a wire, never on a broker.',
  ],
  parts: [
    'The way of one message through a broker. The names of the inner parts are general ones, each product has its own.',
    { type: 'explorer', diagram: {
      label: 'A publisher reaches the listener of a broker, then the check of rights, then the matcher. From there the message goes to the kept values, into the sessions of the subscribers and over a bridge to a second broker.',
      nodes: { pub: ['Publisher', 0, 0, 'machines'], listener: ['Listener with TLS', 1, 0, 'connection'], login: ['Login and rights', 2, 0, 'logic'], match: ['Matcher', 2, 1, 'code'], retained: ['Kept values', 3, 1, 'logic'], sessions: ['Sessions', 1, 1, 'logic'], sub: ['Subscriber', 0, 1, 'machines'], bridge: ['Bridge', 2, 2, 'connection'], second: ['Second broker', 3, 2, 'code'] },
      links: ['pub<>listener', 'listener>login', 'login>match', 'match<>retained', 'match>sessions', 'sessions<>sub', 'match<>bridge', 'bridge<>second'],
    }, components: [
      { id: 'pub', name: 'Publisher', purpose: 'Sends messages to topics.', how: 'It opens one connection by itself and keeps it. It does not know who reads.', technical: 'It may be a subscriber at the same time, for example to its own topic for settings.', inputs: 'Measured values', outputs: 'Messages', connects: 'Listener', topic: 'mqtt', fails: 'Two devices with the same client identifier throw each other out again and again.' },
      { id: 'listener', name: 'Listener with TLS', purpose: 'Accepts connections and encrypts them.', how: 'It shows a certificate, so the device knows that it speaks to the right broker.', technical: 'Port 8883. It can also ask the device for a certificate of its own.', inputs: 'Connections', outputs: 'Packets', connects: 'Clients and login', topic: 'tls', fails: 'An expired certificate silences all devices at the same moment.' },
      { id: 'login', name: 'Login and rights', purpose: 'Decides who may come in, and who may read or write which topic.', how: 'A list of clients and a list of filters for each.', technical: 'The rights are checked again for every publish and every subscription.', inputs: 'Name and proof', outputs: 'Yes or no', connects: 'Listener and matcher', topic: 'device-identity' },
      { id: 'match', name: 'Matcher', purpose: 'Finds everybody whose filter fits the topic.', how: 'It compares level by level.', technical: 'Usually a tree of topic levels, so that it need not look at every subscription.', inputs: 'A message', outputs: 'A copy for each reader', connects: 'All stores', topic: 'mqtt' },
      { id: 'retained', name: 'Kept values', purpose: 'Remembers the last retained message of each topic.', how: 'A new one replaces the old. An empty one deletes it.', inputs: 'Messages with the retain flag', outputs: 'The last value for new readers', connects: 'Matcher', topic: 'mqtt', fails: 'Topics of devices that no longer exist stay until somebody deletes them.' },
      { id: 'sessions', name: 'Sessions', purpose: 'Keep subscriptions and waiting messages for each client.', how: 'If a client is away and its session lives on, messages collect here.', technical: 'Also holds the packet identifiers of unfinished deliveries.', inputs: 'Copies', outputs: 'Messages, in order', connects: 'Matcher and subscriber', topic: 'mqtt', fails: 'Without a limit, a forgotten client fills the memory.' },
      { id: 'sub', name: 'Subscriber', purpose: 'Receives what fits its filters.', how: 'It connects just like a publisher. In the drawing its way through the listener is left out.', inputs: 'Messages', outputs: 'Receipts', connects: 'Its session', topic: 'iot-cloud-integration' },
      { id: 'bridge', name: 'Bridge', purpose: 'Joins two brokers.', how: 'To the second broker it looks like an ordinary client. It passes on chosen topics.', technical: 'Pass on few topics, and take care that a message does not run in a circle.', inputs: 'Chosen topics', outputs: 'The same, elsewhere', connects: 'Both brokers', topic: 'iot-architecture' },
      { id: 'second', name: 'Second broker', purpose: 'Serves another place, such as the cloud.', how: 'Its readers never touch the network at home.', inputs: 'Messages of the bridge', outputs: 'Messages for apps', connects: 'Bridge', topic: 'iot-cloud-integration' },
    ] },
  ],
  system: [
    'A worked fault, invented and typical. After each power cut in the night, the light in the hall goes on by itself. The owner suspects the lamp and exchanges it. The new lamp does the same.',
    'He looks at the topics. The lamp has subscribed to `home/hall/lamp/set`, where orders arrive, and reports to `home/hall/lamp/state`. With a program for testing he subscribes to the first one himself. A message arrives at once: `on`, with the retain flag. It has been there for weeks. An app had sent it once and had the retain switch on.',
    'Now it is clear. When the power returns, the lamp connects, subscribes, and receives the kept order as if it were new. The repair has three parts. An empty message with the retain flag is published to the topic, which deletes the kept one. The app is set to send orders without retain. And orders get an expiry of ten seconds, so that a late one does nothing.',
    'The pattern can be used everywhere. **States** are kept, reported by the device that knows them. **Orders** are never kept, and grow old quickly. Two topics, one for each, make the difference visible, and the app shows the state and not its own wish.',
  ],
  security: [
    'A broker sees everything. Whoever may read all its topics knows when you are at home, and whoever may write can switch. A broker without login that can be reached from outside gives this to everybody. It is noticed by unknown clients in the list of connections, and prevented by four measures.',
    { type: 'concepts', items: [
      { name: 'Do not show it to the internet', body: 'Devices at home reach it inside the house. For the way from outside, use a [[vpn|VPN]] or a bridge that opens the connection from inside.' },
      { name: 'Encrypt', body: 'MQTT itself sends name and password in readable form. [[tls|TLS]] hides them, and shows the device that the broker is the real one. The device has to check the certificate, or half of the protection is missing.' },
      { name: 'One identity for each device', body: 'A password or certificate of its own. Then a stolen sensor can be locked out without touching the rest.' },
      { name: 'A list of rights', body: 'A sensor may write its own topics and read its own settings. Nothing else. A right to `#` belongs to nobody but the person who runs the broker.' },
    ] },
    { type: 'code', language: 'text', title: 'A list of rights for the broker Mosquitto (example)', code: '# every login, by its user name (%u)\npattern write shop/%u/temp\npattern write shop/%u/status\npattern read  shop/%u/set\n\nuser alarm\ntopic read shop/+/temp\ntopic read shop/+/status\n\nuser owner-app\ntopic read  shop/#\ntopic write shop/+/set', notes: [
      { line: 2, text: 'The device that logs in as cold-1 may write to shop/cold-1/temp, and to no other room.' },
      { line: 6, text: 'The alarm program gets only the right to read. The pattern lines above count for every login, so it could still write below shop/alarm, but not in the name of a sensor. It can give no orders.' },
      { line: 12, text: 'Only the app of the owner gives orders. What is not listed is forbidden.' },
    ] },
    ...technically('Tie the client identifier to the login as well. Whoever connects under the identifier of another client takes over its session, together with the waiting messages, and the broker closes the old connection. The security chapter of the standard is a recommendation, so the products differ: check what yours does before the first login. Watch for repeated logins, many refused topics and unusual amounts of data. TLS ends at the broker. If its operator must not read the content, encrypt the payload too. The topic names stay readable for the broker.'),
  ],
  takeaways: [
    'Clients publish to topics and subscribe to filters. The broker joins them, so they need not know each other.',
    'QoS 0 needs one message, QoS 1 two, QoS 2 four. It holds for one hop, from client to broker or from broker to client.',
    'Retained messages are for states. An order that is kept will be carried out again at the wrong time.',
    'The last will reports a device that vanished, at the latest one and a half keep alive times after its last packet, plus the will delay.',
    'A session that outlives the connection is what makes QoS 1 and 2 worth their price. Give it an end.',
    'TLS, an identity for each device and narrow rights to topics belong to every broker.',
  ],
  check: { questions: [
    ask('level', 'choice', 'A sensor reports “leak found” to an alarm program. A repeated report does no harm. Which setting fits best?',
      wrong('QoS 0, because it is the quickest', 'If this one message is lost during a break, nobody hears about the leak.'),
      right('QoS 1, with a session that survives a break', 'After a break the unconfirmed message is sent again, and a second copy only says the same once more.'),
      wrong('QoS 2, because an alarm is important', 'It works, but it takes four messages to prevent a repetition that would do no harm.')),
    ask('puback', 'concept', 'A sensor has received the `PUBACK` for its message. What does it know?',
      right('The broker has taken over the message', 'The receipt covers the first hop only. The next one has a delivery of its own.'),
      wrong('All subscribers have received it', 'The sensor does not even learn whether there are any.'),
      wrong('The message has been stored in a database', 'A database would be one more subscriber, and nothing in the receipt speaks about it.')),
    ask('ghost', 'scenario', 'A garage door opens each time its controller restarts. The log of the app shows no order. What do you look at first?',
      wrong('The keep alive of the controller', 'A wrong value leads to lost connections, and gives no orders.'),
      wrong('The QoS of the door sensor', 'It decides how carefully the state is reported. The door moves because of an order.'),
      right('A retained message in the topic for orders', 'It is delivered to every new subscriber, and the controller subscribes after each restart.')),
    ponder('silence', 'practice', 'A pump must be reported as missing within two minutes. Short breaks of up to 20 seconds happen every day and shall raise no alarm. Choose keep alive and will delay, and check your choice.', 'The time from the last packet to the will is 1.5 times the keep alive plus the will delay. With a keep alive of 60 s and a will delay of 25 s it is 90 + 25 = 115 s, just below two minutes. A break of 20 s is shorter than the will delay, so if the pump connects again in time, the will is not published. The session expiry has to be longer than 25 s, or the will goes out when the session ends. A keep alive of 40 s would give 85 s and more reserve, at the price of half as many pings again: 2,160 a day in place of 1,440.'),
    ponder('topics', 'practice', 'Design topics for a house with three rooms. Each has a thermometer and a lamp. Say who publishes, who subscribes, and who may do what.', 'I use home/room/device/what: for example home/kitchen/thermo/temp, home/kitchen/lamp/state and home/kitchen/lamp/set. The thermometer writes temp and a status of its own with a last will. The lamp writes state, kept, and reads only its own set. The app reads home/# and writes home/+/lamp/set, not kept. A rule for the heating reads home/+/thermo/temp. Each device has its own login and may write only below its own name. A new room needs no change in the app, because its filters use plus signs.'),
  ] },
  related: [
    { label: 'Send messages with MQTT', to: '/lab/iot/mqtt-messaging', why: 'Write filters, and make the radio link bad.' },
    { label: 'Keep data through an outage', to: '/lab/iot/sensor-to-cloud', why: 'What a broker at home is worth when the internet fails.' },
    { label: 'IoT gateway, part by part', to: '/visualizations/iot-gateway-architecture', why: 'The broker among radios, rules and a store.' },
    { label: 'A small message system', to: '/networks/projects/mqtt-system', why: 'Build a tiny broker yourself.' },
    { label: 'Networks for small devices', to: '/learn/iot-networks', why: 'The radios below, and a PUBLISH byte by byte.' },
    { label: 'TLS and certificates', to: '/learn/tls-and-certificates', why: 'How a device recognises its broker.' },
  ],
  references: [
    cite('mqtt5', 'Messages, delivery levels, sessions, wills, retained messages and the advice on security. An OASIS standard of 2019.'),
    cite('mqtt311', 'The version of 2014, still spoken by many devices, and its rule for repeating messages.'),
    cite('mosquitto', 'Rights for topics, patterns with the user name, and the settings for login and certificates in one common broker.'),
    cite('coap', 'The alternative with requests over UDP.'),
  ],
} satisfies Lesson
