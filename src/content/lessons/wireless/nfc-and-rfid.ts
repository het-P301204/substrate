import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'nfc-and-rfid',
  intro: {
    what: 'Radio-frequency identification (RFID) reads small tags without touching them. Near-field communication (NFC) is the branch that works over a few centimetres, in bank cards, tickets and phones. In most of these tags there is no battery.',
    why: 'A barcode has to be seen, and a card with contacts has to be plugged in. A tag can be read through cardboard, cloth and dirt, many times a day for years, and it costs from a few cents upwards.',
    problem: 'A chip without a source of power is dead. So the reader must bring it to life first, from a distance, and then hear an answer from something that has no transmitter. And it has to know whether the answer comes from the real card.',
    where: 'At tills and turnstiles, in door locks, passports, hotel cards and library books, in the ears of cattle, in clothes labels and in the reader of your phone.',
    engineer: 'You will have to decide between frequencies, ranges and kinds of chip. The most expensive mistake is to treat a serial number as proof. A system can look the same on the outside and be safe or unsafe, depending on what the reader asks.',
  },
  simple: [
    { type: 'statement', text: 'You stand in a dark room with a small mirror. Somebody shines a torch at you. You have no lamp, and still you can answer: tilt the mirror, and the light that goes back flickers.' },
    'A tag without a battery does something similar. The reader is the torch. It sends all the time, and the tag uses what it receives twice: as **energy** to wake up, and as something to **change**, so that the reader notices.',
    'With a bank card it works through magnetism. In the reader there is a coil, a few turns of wire. A current swings in it to and fro, millions of times a second, and around it a magnetic field swings along. Inside the card, invisible in the plastic, is a second coil. When the swinging field passes through it, a current starts to flow there. A phone on a wireless charger is filled in the same way.',
    'That is enough for a chip as small as a grain of sand. It wakes up, hears the question of the reader, calculates and answers. The answer is a trick: the chip switches a small load on and off. Whenever it takes a little more from the field, the reader feels it, as a cyclist feels it when somebody on the back brakes with a foot.',
    'Move the card away, and it is over. The field of a small coil fades very quickly. A little way out, twice the distance leaves only about an eighth of it. This is why you have to hold the card so close, and it is a welcome property: nobody pays from the other side of the shop.',
    'Tags in clothes shops and warehouses work in another way. They use real radio waves and **reflect** them, much like the mirror. They can be read from metres away, hundreds of them in a moment.',
    'And can a card be copied? It depends on what it says. Some tags only call out a number, always the same one. Whoever has heard it can repeat it. Better cards hold a secret and never say it. They only **prove** that they have it, with a new answer to every question.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Reader', body: 'The powered side. It makes the field, asks the questions and passes the answers on.' },
      { name: 'Tag', body: 'Chip and antenna on a carrier: card, sticker, key fob or glass capsule. Passive means without a battery.' },
      { name: 'Induction', body: 'A changing magnetic field makes a voltage in a coil. A steady field makes none.' },
      { name: 'Load modulation', body: 'The tag answers by changing how much it draws from the field. The reader sees a tiny change in its own coil.' },
      { name: 'Backscatter', body: 'The answer of tags that are far away. The tag changes how well its antenna reflects the arriving wave.' },
      { name: 'Identifier', body: 'The serial number of a tag, often called UID. It says which tag this is, and does not prove it.' },
      { name: 'Challenge and response', body: 'The reader sends a random number. The card calculates an answer from it with its secret key. A recording is useless the next time, because the number will be another one.' },
    ] },
    '**Three frequency ranges, three characters.** The frequency decides the range, and so the use.',
    { type: 'code', language: 'text', title: 'Which tag for what', code: 'range        frequency            distance            typical use\nlow          125 and 134 kHz      a few centimetres   animals, older door fobs\nhigh (NFC)   13.56 MHz            up to about 10 cm   payment, tickets, passports\nultra high   860 to 930 MHz       several metres      stock, parcels, race timing', notes: [
      { line: 2, text: 'Water and living tissue hardly disturb it, so it suits a capsule under the skin of a dog.' },
      { line: 3, text: 'The same frequency worldwide.' },
      { line: 4, text: 'The permitted part of this range differs from region to region. Water absorbs these waves and metal reflects them, so bottles and tins are difficult.' },
    ] },
    '**NFC is not a new kind of radio.** It builds on contactless cards at 13.56 MHz, and adds that one device can play several parts. The NFC Forum gives a typical range of up to 2 cm. Card standards aim at up to about 10 cm, and what you reach depends on the size of the coils.',
  ],
  inside: [
    'You hold your card to a door at work. From the first contact with the field to the click, less than half a second passes.',
    { type: 'walk', title: 'One tap at a door', diagram: {
      label: 'A door controller is joined to a reader with a coil. Its field reaches the coil in the card, which feeds a rectifier and the chip. The chip switches a load that acts back on the coil.',
      nodes: { door: ['Door controller', 0, 0, 'code'], reader: ['Reader chip', 1, 0, 'logic'], rcoil: ['Reader coil', 2, 0, 'matter'], chip: ['Card chip', 0, 1, 'logic'], rect: ['Rectifier', 1, 1, 'matter'], ccoil: ['Card coil', 2, 1, 'matter'], load: ['Switched load', 1, 2, 'matter'] },
      links: ['door<>reader: cable', 'reader<>rcoil: 13.56 MHz', 'rcoil<>ccoil: magnetic field', 'ccoil>rect', 'rect>chip: supply', 'chip>load: on, off', 'load>ccoil: more, less'],
      frames: [{ name: 'Card', from: [0, 1], to: [2, 2] }],
    }, steps: [
      { title: 'Looking for company', body: 'The reader switches its field on for a moment, several times a second, and asks: is anybody there?', technical: 'Polling. The field is on for a few milliseconds and off in between, to save power. A phone does the same while its screen is on.', at: ['reader', 'rcoil'] },
      { title: 'Waking up', body: 'Your card enters the field. In its coil, a voltage begins to swing. The rectifier makes direct current of it, and the chip starts.', technical: 'Coil and capacitor of the card resonate near 13.56 MHz, which raises the voltage. A limiter protects the chip when the card lies right on the reader.', at: ['rcoil', 'ccoil', 'rect', 'chip'] },
      { title: 'Sorting out', body: 'Two cards in one wallet would answer together. So the reader calls them by their numbers, bit by bit, until only one is left.', technical: 'Anti-collision. In type A of ISO/IEC 14443 both answer in the same rhythm, and the reader sees at which bit they differ. A card can offer a random number here to prevent tracking.', at: ['reader', 'rcoil', 'ccoil', 'chip'] },
      { title: 'The question', body: 'The reader interrupts its field for tiny moments. The pattern of the gaps is the message. It contains a random number.', technical: 'Type A switches the carrier off for about 2 to 3 µs, type B lowers it by about a tenth. The chip lives on its small store of charge during the gaps.', at: ['reader', 'rcoil', 'ccoil', 'chip'] },
      { title: 'The calculation', body: 'The chip mixes the random number with its secret key. This takes some milliseconds, all on borrowed energy.', technical: 'For example a three-step exchange with [[aes|AES]], in which reader and card prove the key to each other and derive a key for this session.', at: ['chip', 'rect'] },
      { title: 'The answer', body: 'The chip switches its load on and off. The reader’s coil feels a tiny change, and the reader takes the bits from it.', technical: 'The load is switched at 847.5 kHz, one sixteenth of the carrier. So the answer stands beside the strong carrier and not under it. At the basic rate, 106 kbit/s are transferred.', at: ['chip', 'load', 'ccoil', 'rcoil', 'reader'] },
      { title: 'The decision', body: 'The answer is right, so the card is genuine. Whether it may open this door at this hour is another question, and the controller decides that.', technical: 'Keep these apart: authentication says who, authorisation says whether. The controller belongs on the safe side of the door.', at: ['reader', 'door'] },
    ] },
    'Only the fifth and sixth steps make the difference between a safe and an unsafe door. Many old systems stop after the third, and open the door for a number.',
  ],
  deep: [
    ...simply(
      '**Why must the coil face the reader?** The field has to pass **through** the loop. If you hold the card edge-on, the field runs past it, and nothing happens. Coins or a metal plate behind it have the same effect: the metal makes its own field against the first one.',
      '**Why do tags at several metres work without a battery?** A clothes label has a flat antenna instead of a coil, and it catches a tiny part of a real radio wave. Its chip is so frugal that less than a hundredth of a thousandth of a watt can suffice. That is one reason why such labels usually say only their number.',
      '**What does the phone do when you pay?** It behaves like a card. It does not hand out your real card number, as a rule, but a stand-in that is valid only for this phone. And it adds a code that is valid for this one payment. In a shop you usually unlock the phone first, which a plastic card cannot ask of you. For buses and trains some phones have a mode that pays without unlocking.',
      '**Can somebody read my card on the bus?** Over a few centimetres, a reader can wake a card in your pocket. It then learns what the card says to everyone. With a modern bank card, that is not enough for a copy of the chip, because the secret stays inside. A sleeve of metal foil prevents the reading altogether.',
      { type: 'expand', title: 'Is the short range the protection?', text: 'It helps, and it must not be the only thing. The range on the data sheet is the distance at which the tag gets enough energy. NIST reported in 2007 that researchers had woken such cards from 25 centimetres, and had listened to running conversations from up to 15 metres with fixed antennas. And two devices can pass on the conversation over any distance. So the content has to protect itself.' },
    ),
    ...technically(
      '**Near field.** The wavelength at 13.56 MHz is 22 m. The zone in which the stored field dominates reaches to λ/2π, about 3.5 m. So card and reader are two loosely coupled coils, and the laws of a transformer apply. On the axis of a round coil with N turns, radius r and current I, the field is:',
      { type: 'equation', tex: 'H(d) = \\frac{N\\,I\\,r^2}{2\\,(r^2 + d^2)^{3/2}}', where: [{ symbol: 'H', meaning: 'magnetic field strength in amperes per metre' }, { symbol: 'N', meaning: 'number of turns' }, { symbol: 'I', meaning: 'current in amperes' }, { symbol: 'r', meaning: 'radius of the coil in metres' }, { symbol: 'd', meaning: 'distance on the axis in metres' }] },
      'For r = 3 cm, 58% of the field in the centre is left at 2 cm, 22% at 4 cm, 2.4% at 10 cm. Far outside, the field falls with the third power of the distance.',
      '**Voltage in the card.** By the law of induction, a sinusoidal field makes a voltage in an open coil of:',
      { type: 'formula', tex: 'V = 2\\pi f \\, N A \\, \\mu_0 H', inputs: [
        { symbol: 'f', name: 'frequency', unit: 'Hz', min: 1e5, max: 1.5e7, value: 13.56e6, log: true },
        { symbol: 'N', name: 'turns of the card coil', unit: '', min: 1, max: 10, value: 4, step: 1 },
        { symbol: 'A', name: 'area of the coil', unit: 'cm²', min: 1, max: 40, value: 33.75, step: 0.25 },
        { symbol: 'H', name: 'field strength', unit: 'A/m', min: 0.1, max: 7.5, value: 1.5, step: 0.1 },
      ], result: { symbol: 'V', name: 'induced voltage', unit: 'V', of: (v) => 2 * Math.PI * v.f * v.N * v.A * 1e-4 * 4e-7 * Math.PI * v.H }, say: (_, r) => `${r < 0.5 ? 'Too little by itself for a rectifier and a chip. Resonance has to multiply it.' : r < 4 ? 'Usable, and resonance raises it further.' : 'More than the chip can bear, so a limiter has to act.'} This is the effective value without load and without resonance.` },
      '**Worked example.** A card coil of 7.5 cm by 4.5 cm has 33.75 cm². With 4 turns and the lowest field that the standard ECMA-340 asks of a reader, 1.5 A/m, the voltage is 2π × 13.56 MHz × 4 × 0.003375 m² × 1.257 µH/m × 1.5 A/m = 2.2 V. At the highest permitted field, 7.5 A/m, it is 10.8 V. At 125 kHz, the first coil would deliver only 0.02 V. That is why low-frequency tags have coils of some hundred turns of fine wire.',
      '**Far away.** At 866 MHz the wave is 35 cm long, and a tag at 5 m stands in the far field. Here the sums of a link budget apply. With a radiated power of 35 dBm, 45 dB of path loss and 2 dB of antenna gain, −8 dBm arrive, about 0.15 mW. Modern chips start at a few thousandths of a milliwatt, older ones needed ten times as much and more. The way back is the same loss once again, but the reader can hear very faint signals. So the energy on the way out usually limits the range.',
      '**Many at once.** The standard for these labels (Gen2 of GS1) lets the tags draw lots. The reader announces a number of time slots, each tag picks one at random, and answers when it is reached. If too many collide, the reader raises the number. In this way, up to several hundred tags a second can be read.',
    ),
  ],
  world: [
    'Three uses, and what each asks of the tag.',
    { type: 'examples', items: [
      { title: 'The door', body: 'A few centimetres, a handful of readers, keys in the hands of one company. What counts: a card that proves its secret, and a list from which a lost card is removed at once.', to: '/how-things-work/smart-lock' },
      { title: 'The bus', body: 'Thousands of people an hour, and often no connection in the vehicle. So the card itself must hold the balance or the ticket in protected memory, and the whole exchange must be over in a few tenths of a second.' },
      { title: 'The shop', body: 'Labels on every jumper, read from metres away to count the stock. No secret is needed for counting. Switch the label off or remove it at the till, so that it does not go on answering in the street.' },
      { title: 'A poster', body: 'A sticker for a few cents holds a web address, and any phone can read it. Anybody can stick another one on top.', to: '/how-things-work/smartphone' },
      { title: 'A machine tool', body: 'A tag in the holder tells the machine which tool this is and how long it has been in use.' },
    ] },
    'A harmless experiment: take a phone with NFC, open a tag app from its official store, and hold it to your **own** cards one after another. Note at which distance they are found, and what kind of tag is shown. A sheet of aluminium foil in between ends the conversation.',
  ],
  parts: [
    'When a phone acts as a card, more parts are involved than with plastic. The upper row is what meets at the till. Below the terminal lies the way to the bank, below the phone what it can also use: a sticker to read, and its secure element.',
    { type: 'explorer', diagram: {
      label: 'A terminal and the coil of a phone share a magnetic field. The coil leads to an NFC controller, which passes messages either to a secure element or to an app on the main processor. The terminal is joined through a payment network to the bank. The phone’s coil can also power a sticker.',
      nodes: { term: ['Terminal', 0, 0, 'machines'], coil: ['Phone coil', 1, 0, 'matter'], ctrl: ['NFC controller', 2, 0, 'logic'], host: ['App on the processor', 3, 0, 'code'], net: ['Payment network', 0, 1, 'connection'], tag: ['Sticker with a tag', 1, 1, 'matter'], se: ['Secure element', 2, 1, 'logic'], bank: ['Bank', 0, 2, 'code'] },
      links: ['term<>coil: field', 'coil<>ctrl', 'ctrl<>host', 'ctrl<>se', 'term<>net: payment data', 'net<>bank', 'coil<>tag: field, when reading'],
    }, components: [
      { id: 'term', name: 'Terminal', purpose: 'Makes the field, names the amount and asks for a proof.', how: 'To the terminal, a phone looks like a card. It first asks which payment applications are there, and then chooses one.', technical: 'Commands and answers in the format of ISO/IEC 7816-4, over the transmission protocol of ISO/IEC 14443-4.', inputs: 'Amount, answer of the card', outputs: 'A request to the bank', connects: 'Phone and payment network', topic: 'nfc-rfid' },
      { id: 'coil', name: 'Phone coil', purpose: 'Catches the field, or makes one.', how: 'A flat coil near the top or in the middle of the back. A magnetic sheet behind it keeps the field away from the metal of the battery.', technical: 'Without this ferrite sheet, eddy currents in the battery would cancel most of the field.', inputs: 'Field or current', outputs: 'Current or field', connects: 'Terminal, sticker and controller', topic: 'capacitors-inductors', fails: 'Metal cases and magnetic plates for the car holder block it.' },
      { id: 'ctrl', name: 'NFC controller', purpose: 'Speaks the radio language, and decides where a message goes.', how: 'It has a list: this application belongs to the secure element, that one to an app.', technical: 'Routing by application identifier. As a card the phone usually shows a random identifier, a new one at each tap.', inputs: 'Signals of the coil', outputs: 'Messages', connects: 'Coil, secure element and processor', topic: 'nfc-rfid' },
      { id: 'se', name: 'Secure element', purpose: 'Keeps keys and calculates with them.', how: 'A separate small computer, built like the chip on a bank card. The operating system can ask it, and cannot read its keys.', technical: 'It can sit on the board or in the SIM. With some phones it works for a while even when the battery is nearly empty.', inputs: 'A question with a random number', outputs: 'A cryptographic answer', connects: 'Controller', topic: 'encryption-hardware' },
      { id: 'host', name: 'App on the processor', purpose: 'Can play the card itself.', how: 'On Android, an app may answer the terminal without a secure element. This is called host card emulation.', technical: 'The app must then protect its data by other means: keys that are valid only briefly, and storage guarded by hardware.', inputs: 'Messages of the terminal', outputs: 'Answers', connects: 'Controller', topic: 'mobile-security' },
      { id: 'net', name: 'Payment network', purpose: 'Finds the right bank and translates the stand-in number.', how: 'The number from the phone is valid only there. The network knows which real card belongs to it.', inputs: 'Requests of the shops', outputs: 'Requests to the bank', connects: 'Terminal and bank', topic: 'secure-communication' },
      { id: 'bank', name: 'Bank', purpose: 'Checks the proof and says yes or no.', how: 'It holds or derives the same key as the card, and calculates the code itself. If a counter in it was seen before, something is wrong.', inputs: 'Amount, code, counter', outputs: 'Approval', connects: 'Payment network', topic: 'key-management' },
      { id: 'tag', name: 'Sticker with a tag', purpose: 'Holds a few bytes for anybody who asks.', how: 'Here the phone is the reader. It gives the energy, and the sticker answers with a web address or a setting.', technical: 'Memory of some hundred bytes in the data exchange format of the NFC Forum. It can be locked against writing.', inputs: 'Field and question', outputs: 'Its content', connects: 'Phone coil', topic: 'nfc-rfid' },
    ] },
  ],
  system: [
    'A tag by itself is only a sign. Meaning comes from the system behind it: which door, which account, which box.',
    { type: 'mermaid', label: 'A flowchart for choosing a tag: first the distance, then whether money, access or a person depends on it, and from that the kind of tag and its protection.', caption: 'Two questions decide nearly everything: how far, and what happens if somebody pretends?', code: `flowchart TD
  A["What is to be read?"] --> B{"From how far?"}
  B -->|metres| C["Ultra high frequency,<br/>label with a number"]
  B -->|centimetres| D{"Does access or<br/>money depend on it?"}
  D -->|no| E["Simple NFC tag,<br/>locked against writing"]
  D -->|yes| F["Card with a key,<br/>question and answer"]
  C --> G["Data belongs into the<br/>database, not on the tag"]
  F --> H["Plan keys, loss<br/>and replacement"]` },
    'So plan the background first. Who issues cards, who withdraws them, how quickly does a door learn of it, and what happens when the network fails?',
  ],
  security: [
    'The question to ask of every system is: **what does the reader check?** If it checks only a number, it has recognised a card, and nothing has been proved.',
    { type: 'concepts', items: [
      { name: 'Why a number is weak', body: 'The identifier is normally sent in clear to every reader that asks, before any key is used. It is a name and not a password. Other devices can present the same name, so a door that opens for a number alone opens for a copy as well.' },
      { name: 'What helps', body: 'Cards with cryptography that has been examined in public, such as AES, a random question for each opening, and a different key in every card. If one card is opened in a laboratory, the others stay safe.' },
      { name: 'Passing it on', body: 'Two devices can carry the conversation between a card and a distant reader. This is called a relay. Limits on the answering time make it harder, and unlocking the phone or entering a PIN stops most of it.' },
      { name: 'Being recognised', body: 'A fixed number also identifies the person who carries the tag. Random identifiers at each tap, and labels that are switched off at the till, prevent tracking.' },
      { name: 'How it is noticed', body: 'The same card at two doors within a minute, a card that is used at night for the first time, a counter that goes backwards. All this stands in the log, if somebody reads it.' },
      { name: 'How it is repaired', body: 'Issue new cards, teach the readers the new method, and then **switch off the old one**. As long as readers accept both, the door is only as safe as the old card. For important doors, add a PIN.' },
    ] },
    ...technically('Android tells developers that a phone acting as a card should be expected to show a random identifier at every tap, and that readers must not use it for identification. A design that relies on the UID is therefore both weak and incompatible. NXP, the maker, states for its DESFire EV3 card mutual authentication with AES, an optional random identifier and a proximity check against relays, with a range of up to 10 cm. They protect only if the system uses them, with keys that are derived for each card and stored in the reader’s own secure element or on the controller, not in the reader housing on the outside wall. The bus between reader and controller needs encryption too. Check only systems that you own or have been asked in writing to check, and do so by documents, settings and logs first.'),
  ],
  takeaways: [
    'A passive tag gets its energy from the reader: near by from a magnetic field, further away from a radio wave.',
    'It answers by changing the load on the field, or by changing how it reflects the wave.',
    'The near field fades with the third power of the distance. Frequency and coil size decide the range.',
    'An identifier says which tag this is. It does not prove that the tag is genuine.',
    'A safe card holds a secret, never says it, and answers a new question each time.',
    'A short range is a help and no protection by itself. A system is as weak as the oldest method that it still accepts.',
  ],
  check: { questions: [
    ask('energy', 'choice', 'Where does a contactless bank card without a battery get the energy for its chip?',
      wrong('From a small store that is charged at the bank', 'There is none. The card is dead until it enters a field.'),
      right('From the changing magnetic field of the reader', 'The field induces a voltage in the coil of the card. Without the field, the chip stands still.'),
      wrong('From the warmth of your hand', 'That would be far too little, and the card also works when it lies in a plastic holder.')),
    ask('answer', 'concept', 'The card has no transmitter. How does the reader hear its answer?',
      wrong('The card sends a radio wave of its own at another frequency', 'It generates no carrier. It only changes the one that is there.'),
      wrong('The reader switches its field off and listens', 'Without the field the card would have no energy to answer.'),
      right('The card changes its load, and the reader feels that in its own coil', 'Both coils are coupled. What the card draws from the field acts back on the reader.')),
    ask('old-readers', 'scenario', 'A company has given everybody new cards with AES. So that visitors with old fobs can still enter, the readers go on accepting the bare serial number. How safe are the doors now?',
      right('As safe as with the old fobs', 'Whoever wants to get in uses the weaker way. The new cards help only when the old method is switched off.'),
      wrong('As safe as the new cards', 'The new cards are strong, but nobody is forced to show one.'),
      wrong('Half as safe as before', 'Nothing got worse. The company has paid for something that does not work yet.')),
    ask('warehouse', 'scenario', 'A warehouse wants to count 300 cartons on a trolley while it rolls through a gate. Which kind of tag fits?',
      wrong('NFC at 13.56 MHz', 'Its range is a matter of centimetres. Somebody would have to touch each carton.'),
      right('Labels in the ultra high range, around 900 MHz', 'They are read from some metres away, and the standard has a method for many tags at once.'),
      wrong('Capsules at 125 kHz', 'They are slow and reach only a few centimetres. Their strength is that water hardly disturbs them.')),
    ponder('hotel', 'practice', 'You are to choose a card system for the doors of a small office. Which questions do you put to the supplier?', 'What does the reader check: a serial number, or a proof with a key? Which published method is used, and does each card have its own key? Do the readers still accept older cards, and can that be switched off? Where are the keys kept, inside the building or in the housing outside? How quickly does every door learn that a card has been lost, and what happens when the network is down? Is there a log, and who sees it? How are readers updated, and for how long? For the server room I would also ask for a PIN or a second factor.'),
    ponder('range-proof', 'concept', 'A colleague says: “The card works only within 4 cm, so nobody can attack it from a distance.” What do you answer?', 'The 4 cm are the distance at which this reader gives this card enough energy. A larger coil with more current reaches somewhat further, and listening to a running conversation works from much further away than powering the card. Researchers have done it over metres. Two devices can also relay the conversation over any distance. So the range makes attacks more difficult, because somebody must come close at the right moment, but it is no proof. Safety comes from the exchange itself: a secret that never leaves the card, a new question each time, a limit on the answering time, and an action by the owner for important things.'),
  ] },
  related: [
    { label: 'Contactless cards', to: '/visualizations/nfc-and-rfid', why: 'Move and turn a card in the field, and watch it wake.' },
    { label: 'Hold a card to a reader', to: '/lab/wireless/nfc-coupling', why: 'Find the distance and the angle at which the chip falls asleep.' },
    { label: 'Read a tag from afar', to: '/lab/wireless/rfid-range', why: 'The power budget of a tag that reflects.' },
    { label: 'Filters and resonance', to: '/learn/filters-and-resonance', why: 'Why card and reader are tuned to the same frequency.' },
    { label: 'Symmetric encryption', to: '/learn/symmetric-encryption', why: 'What AES does with the random number and the key.' },
    { label: 'Will it reach? Antennas and range', to: '/learn/antennas-and-range', why: 'The sums for everything beyond the near field.' },
  ],
  references: [
    cite('nistRfid', 'Kinds of tags, frequencies and ranges, coupling and backscatter, cloning, and proof by challenge and response.'),
    cite('ecmaNfc', 'Carrier frequency, limits of the field strength, and load modulation at a sixteenth of the carrier.'),
    cite('stNfcAntenna', 'Reader and tag as coupled coils, and why the tag is tuned to the carrier.'),
    cite('nfcForum', 'Range and data rates of NFC, its modes, and tags for phones.'),
    cite('hce', 'Host card emulation, routing between app and secure element, and random identifiers.'),
    cite('gs1Gen2', 'Passive tags at 860 to 930 MHz that get their energy from the reader’s signal and answer by backscatter.'),
    cite('desfire', 'The maker’s statements about AES, random identifiers and the proximity check of one card.'),
    cite('emvContactless', 'A security code that is valid for a single payment.'),
  ],
} satisfies Lesson
