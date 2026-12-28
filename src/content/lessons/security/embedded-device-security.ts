import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'embedded-device-security',
  intro: {
    what: 'A small device, such as a heating controller or a door sensor, has pins, buses, a debug port, a radio and a firmware in a memory chip. This lesson is a tour of these places. For each one you learn what it gives away and how it is closed.',
    why: 'A server has administrators, logs and a locked room. A small device has nothing of the kind. It hangs on a wall for ten years, and has to protect itself with a few hundred kilobytes of memory.',
    problem: 'The wires between chips were designed for a closed case and for friends. None of the simple buses asks who is speaking. And in many products, the doors of the workshop stayed open when the product was sold.',
    where: 'In thermostats, cameras, locks, meters, toys, cars and machines. All use the same handful of buses.',
    engineer: 'You will build devices like these yourself, perhaps with an ESP32 on the kitchen table. Most decisions of this lesson cost nothing if you take them before the board is ordered, and cannot be made up for afterwards.',
  },
  simple: [
    { type: 'statement', text: 'In a small village nobody locks a door. Everyone knows everyone. Then a road is built, and a bus stops there four times a day.' },
    'The parts on a circuit board live in such a village. The processor asks the thermometer for a value, and the thermometer answers. Neither asks: “Who are you?” Why should they? There was only one processor and one thermometer, and the case was closed.',
    'Then the device got Wi-Fi. That is the road. Now strangers come by, some of them all day long. And sometimes one buys such a device, opens it at home, and looks at how the village is built. What they learn about their own copy may hold for all copies.',
    'So a small device has two kinds of visitors. **Those who come by the network.** They see only what the device offers: a login, a web page, an update. **Those who hold it in their hands.** They see pins, chips and connectors. For the first kind, you close doors to the outside. For the second, you make sure that one opened device tells nothing that helps against the others.',
    'Where do the most common mistakes lie? There are four, and none needs any genius. The **same password** in each device. A **workshop door** that stayed open: four little pads, through which engineers used to look inside. A **secret written into the program**, where anyone who has the program can read it. And **no way to repair** a mistake after the sale.',
    'If you remember only one thing: a secret that is the same in all devices is no secret. Somebody needs to find it once.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Debug port', body: 'An entrance into the running chip for engineers. The common kinds are JTAG and SWD.', term: 'jtag' },
      { name: 'Console', body: 'A serial line, usually UART, on which a device writes messages and sometimes accepts commands.' },
      { name: 'Bus', body: 'Wires that several chips share. I²C, SPI and CAN are the most frequent.', term: 'bus' },
      { name: 'External flash', body: 'A memory chip beside the processor with the firmware in it. Whoever reaches its legs can read it, unless it is encrypted.', term: 'flash' },
      { name: 'Hard-coded secret', body: 'A password or key inside the program. It is found with a search for readable text.' },
      { name: 'Replay', body: 'Recording a genuine message and sending it again later. No key is needed for that.' },
      { name: 'Message authentication', body: 'A short code, calculated from message and key. It shows that nothing was changed and that a holder of the key wrote it.', term: 'hmac' },
      { name: 'Freshness', body: 'A counter or random number by which a receiver recognises that a message is new.', term: 'nonce' },
    ] },
    'How the buses work, wire by wire, is told in the lesson on UART, I²C and SPI and in the one on CAN. The table shows the other side of them.',
    { type: 'table', id: 'device-buses' },
  ],
  inside: [
    'A tour of an invented heating controller, from outside to inside. At each stop: what is here, what does it give away, how is it closed?',
    { type: 'walk', title: 'Around the board in eight stops', diagram: {
      label: 'A heating controller: radio, processor, flash, secure element, temperature sensor, valve, debug pads and a console, with an app and a server outside.',
      nodes: { server: ['Maker’s server', 0, 0, 'connection'], app: ['App', 0, 1, 'code'], radio: ['Radio', 1, 0, 'connection'], cpu: ['Processor', 1, 1, 'code'], flash: ['Flash', 2, 0, 'matter'], element: ['Secure element', 2, 1, 'matter'], sensor: ['Temperature sensor', 1, 2, 'machines'], valve: ['Valve', 2, 2, 'machines'], debug: ['Debug pads', 0, 2, 'logic'] },
      links: ['server<>radio', 'app<>radio', 'radio<>cpu', 'cpu<>flash: SPI', 'cpu<>element: I²C', 'sensor>cpu: I²C', 'cpu>valve: GPIO', 'debug>cpu: SWD, UART'],
      frames: [{ name: 'Inside the case', from: [1, 0], to: [2, 2] }],
    }, steps: [
      { title: 'The road', body: 'Radio reaches through walls. Everything that arrives here comes from strangers until it has proven otherwise.', technical: 'Encrypted and authenticated connections, no open service that nobody uses, and every length field checked before it is used.', at: ['radio', 'app', 'server'] },
      { title: 'The workshop door', body: 'Five pads in a row, without a label. During development they led straight into the processor.', technical: 'ETSI EN 303 645 demands in its current version that debug interfaces are disabled or protected by authentication. A missing label is no protection.', at: ['debug', 'cpu'] },
      { title: 'The talkative console', body: 'At each start the device writes some lines: version, addresses, perhaps even the name of the Wi-Fi.', technical: 'In the product: no login prompt, no boot menu, no messages with data of the user. The first-stage loader of the chip may have a console of its own, which has its own fuse.', at: ['debug', 'cpu'] },
      { title: 'The memory chip', body: 'It contains the program. If it is not encrypted, the program is an open book.', technical: 'Flash encryption with a key that is unique to each chip and never leaves it. Espressif recommends it together with Secure Boot, because encryption alone does not prevent changes.', at: ['flash', 'cpu'] },
      { title: 'The small safe', body: 'The key with which the controller proves itself to the server lies in a chip of its own.', technical: 'The bus between the two can be listened to. So the chip gives out only results, and pairs with this one processor.', at: ['element', 'cpu'] },
      { title: 'The gullible sensor line', body: 'The thermometer says 19 degrees. Nobody checks whether it is really the thermometer that speaks.', technical: 'I²C has addresses, and no identity. For a heater, a plausibility check is usually enough. For a machine, one takes a second sensor that measures by another principle.', at: ['sensor', 'cpu'] },
      { title: 'The hand on the valve', body: 'Here a number becomes warmth. Whatever happens above, the valve must not do harm.', technical: 'A mechanical limit at 30 degrees, independent of software. Safety must not depend on security.', at: ['valve', 'cpu'] },
      { title: 'The way back', body: 'A mistake is found in year three. Now it matters whether a sealed update exists, and who sends it.', at: ['server', 'radio', 'flash'] },
    ] },
    'Eight stops, and only three of them need cryptography. The others need a decision at the right time.',
  ],
  deep: [
    ...simply(
      '**What does a radio give away?** Even if everything is encrypted, others see **that** something is sent, how often, and how long. A motion sensor that sends each time somebody passes tells a neighbour when you are at home. Good devices therefore also send when nothing happens, or collect several values.',
      '**The first meeting** is the hardest moment for all radios. Two devices that have never met must agree on a key. If a stranger is listening at this moment, or answers in place of the right one, all later encryption is worth nothing. That is why many devices want you to read a number from a label, hold them close together, or press a button. This small effort is what the safety rests on.',
      '**Can one trust a sensor?** A sensor reports what reaches it. A lighter under a smoke detector is a fire, as far as the detector is concerned. No key helps against that. Ask instead: could this value be true? Can a room become 15 degrees warmer in one minute? And what does the device do if it doubts? The safest answer is usually: the harmless state, and a message.',
      '**And in a car or a factory?** There the bus is long and many devices hang on it. A message says “speed 0”, and nobody asks who sent it. In newer vehicles, important messages carry a counter and a short code, so that a stranger on the wire cannot simply join in. The next program in Technical mode shows how that works, in twenty lines.',
      { type: 'expand', title: 'Is it worth hiding the pads?', text: 'Remove the labels if you like, but never rely on it. Anyone with a meter and patience finds the pads in an hour. What counts is whether something answers there. A closed port may even be labelled. A hidden open one is only a longer way to the same door.' },
    ),
    ...technically(
      '**Typical weaknesses, and where they are decided.** OWASP’s list for the Internet of Things dates from 2018 and still describes most cases: weak or fixed passwords, insecure network services, insecure interfaces around the device, no secure update, outdated parts, weak protection of private data, insecure transfer and storage, no management, insecure default settings, no physical hardening. Most of the ten are decided in the program and at the server, not on the board.',
      '**Protecting a message on a bus.** Encryption is often not even needed: that the valve opens may be known. What is needed is origin and freshness. The usual pattern is a counter and a shortened authentication code. AUTOSAR describes it for vehicles as secure onboard communication. This is the pattern with a proven library:',
      { type: 'code', language: 'python', title: 'bus.py: genuine, repeated, changed (Python 3, run on this computer)', code: 'import hmac, hashlib, os\n\nKEY = os.urandom(16)                  # made fresh at every start, never printed\n\ndef seal(counter, data):\n    text = counter.to_bytes(4, "big") + data\n    return counter, data, hmac.new(KEY, text, hashlib.sha256).digest()[:8]\n\nclass Receiver:\n    def __init__(self):\n        self.last = 0\n    def take(self, counter, data, tag):\n        if not hmac.compare_digest(tag, seal(counter, data)[2]):\n            return "refused: changed or not from us"\n        if counter <= self.last:\n            return "refused: already seen"\n        self.last = counter\n        return "accepted: " + data.decode()\n\ndoor = Receiver()\nmessage = seal(1, b"open 5 s")\nprint(door.take(*message))\nprint(door.take(*message))                       # the same message again\nprint(door.take(2, b"open 9 h", message[2]))     # new text, old tag\nprint(door.take(*seal(2, b"close")))\n\n# accepted: open 5 s\n# refused: already seen\n# refused: changed or not from us\n# accepted: close', notes: [
        { line: 6, text: 'The counter is part of what is protected. Otherwise anyone could replace it.' },
        { line: 7, text: 'Eight bytes in place of 32 save room. How short a code may be is a decision about the number of attempts that a receiver allows.' },
        { line: 13, text: 'Compared in constant time, and checked before anything in the message is believed.' },
        { line: 15, text: 'Only a larger counter counts. After a restart the receiver needs the last value from permanent memory.' },
      ] },
      'What this costs: on classic CAN with 8 bytes of data, a counter byte and a code of 4 bytes leave 3 bytes for the message. This is one reason why newer vehicles use CAN FD with up to 64 bytes. And one key for a whole vehicle type would undo all of it.',
      '**How long is a shortened code safe?** A code of n bits is hit by a blind guess with probability 1 in 2 to the power of n. With 32 bits and a receiver that accepts at most 100 wrong messages a second, an average hit takes 2 to the power of 31 divided by 100 seconds, or about 249 days without a break. That is why a receiver also counts failures and reports them.',
      '**Radios.** Each has a link key and its own way of getting it. The table compares them. The rule behind it: security of the radio ends at the gateway. If the content must be safe up to the server, it needs protection of its own.',
      { type: 'table', id: 'radio-protection' },
      '**Settings of a real chip.** For the ESP32, Espressif’s security overview recommends for products: Secure Boot, flash encryption in release mode with a key for each device, disabled debug interfaces and disabled download mode over UART. JTAG stays disabled once one of these features is on. All of these are written into eFuses and cannot be undone, so they are practised on spare boards first.',
      '**Industrial devices** follow the same list with another order. Availability comes first, a restart may cost a day, and an update waits for the next maintenance. So the network around the device has to give the protection that the device lacks.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A smart plug', body: 'Cheap, always online, with a relay for mains voltage. Its update path matters more than any feature on the box.', to: '/how-things-work/smart-plug' },
      { title: 'A security camera', body: 'It must talk to strangers all day long. A password of its own for each unit, and no console that accepts a login.', to: '/how-things-work/security-camera' },
      { title: 'A smart lock', body: 'A replayed “open” would be a disaster. So each opening has a fresh random number.', to: '/how-things-work/smart-lock' },
      { title: 'An electric car', body: 'Dozens of controllers on several buses, joined by a gateway that lets only certain messages through.', to: '/how-things-work/electric-car' },
    ] },
    'A worked failure, invented and typical. A maker of 8,000 garden irrigation controllers gets a mail from a careful customer.',
    { type: 'concepts', items: [
      { name: 'What was reported', body: 'The customer had opened their own controller. Three pads carried a console at 115,200 baud, which printed the address of the message server together with a user name and a password.' },
      { name: 'What it was', body: 'The password was the same in all 8,000 devices, and it allowed reading and writing on all topics. A line of code from the first prototype.' },
      { name: 'What was done', body: 'Within a day: rights at the server limited, so that a device reaches only topics with its own number. Within three weeks: an update that gives each device a certificate of its own. Then the old password was switched off. The mail was answered with thanks and a date.' },
      { name: 'What would have prevented it', body: 'One question before production: which secret is the same in two devices?' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The places of a small device that need a decision: radio, console, debug port, external flash, bus to sensors, pins, secure element, processor.',
      nodes: { console: ['Console', 0, 0, 'logic'], debug: ['Debug port', 0, 1, 'logic'], pins: ['Pins', 0, 2, 'machines'], cpu: ['Processor', 1, 1, 'code'], flash: ['External flash', 1, 0, 'matter'], bus: ['Sensor bus', 1, 2, 'connection'], radio: ['Radio', 2, 0, 'connection'], element: ['Secure element', 2, 1, 'matter'] },
      links: ['console>cpu', 'debug>cpu', 'pins<>cpu', 'flash<>cpu', 'bus<>cpu', 'radio<>cpu', 'element<>cpu'],
    }, components: [
      { id: 'console', name: 'Console', purpose: 'Tells developers what is going on.', how: 'Three wires: send, receive, ground.', inputs: 'Text', outputs: 'Text', connects: 'Processor', topic: 'uart', fails: 'Left open, it tells strangers the same.' },
      { id: 'debug', name: 'Debug port', purpose: 'Lets engineers stop the chip and look inside.', how: 'Two or four wires with a standard protocol.', technical: 'Closed by a fuse or a protection level, or opened only after a proof. For returned units plan an unlock that first erases all secrets.', inputs: 'Commands of a probe', outputs: 'Memory and registers', connects: 'Processor', topic: 'debug-security' },
      { id: 'pins', name: 'Pins', purpose: 'Read buttons and switch loads.', how: 'A voltage means yes or no.', technical: 'Some pins decide at the start from where the chip boots. Fix them with a resistor and disable unused start sources.', inputs: 'Voltages', outputs: 'Voltages', connects: 'Buttons, relays', topic: 'gpio' },
      { id: 'cpu', name: 'Processor', purpose: 'Runs the firmware, and only the genuine one.', how: 'Its first program checks the next.', inputs: 'Signed firmware', outputs: 'Behaviour', connects: 'All', topic: 'secure-boot' },
      { id: 'flash', name: 'External flash', purpose: 'Keeps program and settings.', how: 'A chip with eight legs on an SPI bus.', inputs: 'Encrypted blocks', outputs: 'Encrypted blocks', connects: 'Processor', topic: 'spi', fails: 'Unencrypted, its content can be copied with simple tools.' },
      { id: 'bus', name: 'Sensor bus', purpose: 'Collects measurements.', how: 'Two wires, an address for each chip.', technical: 'Check range and speed of change. Where people or machines are at risk, use a second and different source.', inputs: 'Requests', outputs: 'Values', connects: 'Sensors', topic: 'i2c', fails: 'It believes everyone who answers.' },
      { id: 'radio', name: 'Radio', purpose: 'Joins the device to the world.', how: 'It receives from everybody and accepts from few.', inputs: 'Frames', outputs: 'Frames', connects: 'Gateway or phone', topic: 'secure-communication', fails: 'The first pairing is its weakest moment.' },
      { id: 'element', name: 'Secure element', purpose: 'Keeps the identity of this one device.', how: 'It signs, and does not hand out its key.', inputs: 'A challenge', outputs: 'A signature', connects: 'Processor over I²C', topic: 'root-of-trust' },
    ] },
  ],
  system: [
    'A device never stands alone. Behind it are a gateway, a server, an app and a factory. In many incidents the board was in order, and a rule at the server was missing. So draw the whole picture before you spend money on the board.',
    { type: 'mermaid', label: 'Trust boundaries of a connected device: device, gateway, server, app, and the factory that gives the identity.', caption: 'Four borders. At each: who are you, is it fresh, may you do this?', code: `flowchart LR
  F["Factory:<br/>identity, locks"] --> D["Device"]
  D -- "radio" --> G["Gateway"]
  G -- "internet" --> S["Server:<br/>rights for each device"]
  S --> A["App of the owner"]
  S -- "sealed updates" --> D` },
    { type: 'concepts', items: [
      { name: 'Worth protecting', body: 'The function (heat, water, a door), the data about people, the home network behind it, and all the other devices of the same type.' },
      { name: 'From whom', body: 'Programs that search the internet all day, a neighbour within radio range, a curious buyer.' },
      { name: 'Main threats', body: 'A shared secret, an open service, a forged or repeated command, unwanted firmware.' },
      { name: 'What remains', body: 'Whoever opens one device may understand that one. It must not help them with the next.' },
    ] },
  ],
  security: [
    'The checklist, in the order in which it is best done. The first five cost almost nothing.',
    { type: 'concepts', items: [
      { name: '1. No secret twice', body: 'Password, key and certificate are different in each unit.' },
      { name: '2. No secret in the program', body: 'Settings go into protected storage, keys into the chip or a secure element.' },
      { name: '3. Doors closed', body: 'Debug port, console and unused start modes are locked at the last station of the factory, and a test proves it.' },
      { name: '4. Only needed services', body: 'What does not listen cannot be attacked.' },
      { name: '5. Sealed updates with a way back', body: 'Tested before the first sale, with a date until which they will come.' },
      { name: '6. Checked messages', body: 'Origin, freshness, range. Before use, not after.' },
      { name: '7. A harmless state', body: 'If in doubt, the device does what cannot hurt anybody.' },
      { name: '8. An address for reports', body: 'Somebody will find a mistake. Make it easy to tell you.' },
    ] },
    ...technically('Check these points on a device that you built or bought for the purpose: list the interfaces from the documentation, look at which services answer in your own test network, read your own firmware for readable secrets, and write down the state of each lock. The orderly way is described in the lesson on testing the security of a device. Do not try to get past the protection of products of other makers: that can be illegal, and it is not needed for learning any of this.'),
  ],
  takeaways: [
    'The buses inside a device know no identity. They were made for a closed case.',
    'Two kinds of visitors: by network and by hand. For the second, one opened device must not help against the next.',
    'The usual mistakes are simple: shared secrets, open workshop doors, secrets in the program, no updates.',
    'A message needs origin and freshness more often than secrecy. A counter and an authentication code give both.',
    'Pairing is the weakest moment of a radio. Take the small effort seriously.',
    'A sensor can be deceived without touching any electronics. Check for plausibility and choose a harmless state.',
  ],
  check: { questions: [
    ask('shared', 'choice', 'Which finding is the most urgent in a product with 8,000 units?',
      wrong('The board shows the name of the processor', 'Anyone may know that. It is no secret.'),
      right('All units use the same password for the server', 'One opened unit gives access as if one had them all.'),
      wrong('The case can be opened with a screwdriver', 'So can most cases. The inside must be prepared for it.')),
    ask('replay', 'concept', 'A garage door sends “open”, encrypted with a good key, always in the same way. What is missing?',
      wrong('A longer key', 'The recording can be played without knowing any key.'),
      right('Freshness: a counter or a random number', 'Then a recorded message is recognised as old, and refused.'),
      wrong('A stronger transmitter', 'Range has nothing to do with it.')),
    ask('sensor', 'scenario', 'A greenhouse controller suddenly reads 80 °C from its only thermometer. What is the best reaction?',
      wrong('Open all windows and switch on the water at once', 'That may be exactly what somebody wants, or a broken wire.'),
      wrong('Ignore every value from now on', 'Then it regulates nothing at all.'),
      right('Treat the value as doubtful, go to a harmless state, and report it', 'A real jump of that size within a minute is impossible. A second sensor would decide the question.')),
    ask('label', 'practice', 'A colleague removes the labels of the debug pads and calls the port secured. What do you reply?',
      right('Lock it in the chip, and test that nothing answers', 'A hidden open door is still open. The label only saves a visitor some time.'),
      wrong('Good, that is what the standard demands', 'The standard demands that it is disabled or protected by authentication.'),
      wrong('Cover the pads with glue as well', 'That makes repairs harder, and the door is still open below.')),
    ponder('tour', 'practice', 'Take a device that you built, or a development board. Make the tour with its documentation: for each stop write what is there and its state now.', 'Example, an ESP32 board with a sensor. Radio: Wi-Fi with the password of my home network, stored in flash. State: readable, since flash encryption is off. Debug: JTAG pins are available, not locked. Console: over USB, prints the address at each start. Flash: external, not encrypted. Identity: none, all my boards use the same MQTT password. Sensor: I²C, values are not checked. Update: over USB only. For my desk that is fine. Before I hang it in the garden I would give it a password of its own at the broker, limit its rights to its own topics and put it into a separate network. For a product, the locks would be added.'),
    ponder('limit', 'concept', 'Why should the 30-degree limit of the heating controller not be a line in the firmware?', 'Because the firmware may be wrong, may hang, or may have been changed. A limit in the hardware works independently of all of this. It also changes the threat model: whoever takes over the controller can annoy people, but cannot endanger them. Whenever a device moves, heats or switches something, ask what the worst program could do, and limit that with something that is not a program.'),
  ] },
  related: [
    { label: 'UART, I²C and SPI', to: '/learn/uart-i2c-spi', why: 'How the buses work before you judge them.' },
    { label: 'CAN bus', to: '/learn/can-bus', why: 'Why a message there has no sender.' },
    { label: 'Close the workshop door', to: '/lab/hardware-security/debug-ports', why: 'An open, a locked and a closed port compared.' },
    { label: 'Model a sensor', to: '/lab/defence/model-a-sensor', why: 'Find the threats in a small drawing.' },
    { label: 'Binwalk', to: '/security/toolkit#binwalk', why: 'Look into the firmware of your own device.' },
    { label: 'IoT networks', to: '/learn/iot-networks', why: 'The radios and the gateway.' },
  ],
  references: [
    cite('etsi303645', 'Provisions on debug interfaces, unique passwords, stored secrets and updates for consumer devices, version 3.1.3.'),
    cite('espSecurity', 'Which protections of the ESP32 its maker recommends for products.'),
    cite('owaspIot', 'The ten typical weaknesses of connected devices, edition of 2018.'),
    cite('secoc', 'Counter and authentication code for messages on vehicle buses.'),
    cite('loraSecurity', 'Keys and frame counters against repeated messages in LoRaWAN.'),
    cite('nistIr8259a', 'Capabilities that a connected device should have.'),
  ],
} satisfies Lesson
