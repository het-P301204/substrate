import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'symmetric-encryption',
  intro: {
    what: 'Symmetric [[encryption]] uses one key for both directions. Whoever has the key can lock and unlock. Everybody else sees noise.',
    why: 'It is fast enough for everything: a whole disk, a film, each packet on your Wi-Fi. Nearly all the data that is encrypted anywhere is encrypted this way.',
    problem: 'The locks themselves have been examined for decades, and they hold. Trouble comes from how they are used: the same number twice, a change that nobody notices, a pattern that shines through.',
    where: 'Inside every web page with `https`, on the drives of phones and laptops, in Wi-Fi, bank cards, car keys and backups.',
    engineer: 'You will hardly ever write a cipher, and you should not. You will often choose one, set its options and store its by-products. Those three decisions are what this lesson is about.',
  },
  simple: [
    { type: 'statement', text: 'Two people have the same key to the same box. One puts a letter in and locks it. The other opens it. The carrier in between sees a box.' },
    'That is the entire idea. The box is a public design that anybody may study. The **key** is the only secret: a number so long that nobody can try them all. With 128 [[bit|bits]] there are about 340 billion billion billion billion of them.',
    'The box itself has one weakness, and it is easy to see. Imagine a machine that turns each word into another word, always the same way. “Bread” always becomes “lamp”. You cannot read the letter. But you notice that “lamp” appears on every line, and that Monday’s letter looks just like Tuesday’s. You learn something without opening anything.',
    'So a good box never does the same thing twice. Each time, a fresh number is stirred in. It is called a [[nonce]], from “number used once”. It travels openly on the outside of the box. It does not have to be secret. It must only never be used again with the same key.',
    'And one more thing. Someone who cannot read a letter can still damage it, or change a part of it. So the box gets a **seal**, made with the key. If even one bit was changed on the way, the seal does not fit, and the letter is thrown away unread.',
    'Key, fresh number, seal. If you remember those three, you can judge most uses of encryption that you will meet.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Plaintext and ciphertext', body: 'What goes in, and what comes out. Both have about the same length, so the length itself is not hidden.' },
      { name: 'Block cipher', body: 'Locks one block of fixed size. For [[aes|AES]] this is 16 bytes, whatever the length of the key.', term: 'block-cipher' },
      { name: 'Stream cipher', body: 'Makes an endless row of random-looking bytes from the key, and mixes it with the data byte by byte.' },
      { name: 'Mode', body: 'The rule for using a block cipher on more than one block. It decides whether patterns show.' },
      { name: 'Nonce', body: 'A number that is used only once with the same key. Some modes call it an initialisation vector, IV for short.', term: 'nonce' },
      { name: 'Authentication tag', body: 'The seal: usually 16 bytes, calculated from the key and the whole message.' },
      { name: 'Authenticated encryption', body: 'Hiding and sealing in one step. This is what you want by default.', term: 'authenticated-encryption' },
    ] },
    'Two methods carry nearly everything today. **AES** is a [[block-cipher|block cipher]]. It was made a standard in 2001 after a public contest, and most processors have instructions for it. **ChaCha20** is a stream cipher. It is quick in plain software, which helps small devices without those instructions.',
    { type: 'table', id: 'ciphers' },
    'How large is a key space? Move the sliders. Each further bit doubles the work, which is why nobody attacks a good cipher by trying.',
    { type: 'formula', tex: 't = \\frac{2^{n}}{2\\,r}', inputs: [
      { symbol: 'n', name: 'length of the key', unit: 'bits', min: 40, max: 256, value: 128, step: 1 },
      { symbol: 'r', name: 'keys tried each second', unit: '', min: 1e6, max: 1e21, value: 1e18, log: true },
    ], result: { symbol: 't', name: 'average time to find it', unit: 's', of: (v) => 2 ** v.n / (2 * v.r) }, say: (v, s) => { const y = s / 31557600; return y < 1 / 365 ? `Less than a day. A key of ${v.n} bits is no protection against such a machine.` : y < 100 ? `About ${y < 2 ? 'a year or less' : `${Math.round(y)} years`}. Too little for a secret that has to last.` : y < 1.4e10 ? 'Longer than anybody will wait, but not beyond reach of a faster machine.' : `More than the age of the universe, which is about 14 billion years. Trying keys is not how this one gets broken.` } },
  ],
  inside: [
    'What happens to a message on its way through the most common method, AES in Galois/Counter Mode (GCM)? The machine never pushes your text through AES. It uses AES to make a mask, and lays the mask over the text.',
    { type: 'walk', title: 'One message, locked and sealed', diagram: {
      label: 'The sender combines key, nonce and message into ciphertext and tag. These cross an open network to a receiver who has the same key.',
      nodes: { key: ['Key', 0, 0, 'matter'], nonce: ['Nonce', 0, 1, 'logic'], text: ['Message', 0, 2, 'code'], mask: ['AES makes a mask', 1, 1, 'logic'], mix: ['Mix', 1, 2, 'logic'], seal: ['Seal', 1, 3, 'logic'], wire: ['Open network', 2, 2, 'connection'], check: ['Receiver checks', 3, 2, 'code'], key2: ['Same key', 3, 1, 'matter'] },
      links: ['key>mask', 'nonce>mask', 'mask>mix', 'text>mix', 'mix>seal', 'mix>wire: ciphertext', 'seal>wire: tag', 'wire>check', 'key2>check'],
      frames: [{ name: 'Trusted: the sender', from: [0, 0], to: [1, 3] }, { name: 'Trusted: the receiver', from: [3, 1], to: [3, 2] }],
    }, steps: [
      { title: 'A fresh number', body: 'The sender takes a nonce that this key has never seen.', technical: 'GCM works best with 96 bits. Either a counter, or a random value from the system’s generator. NIST recommends to support only this length.', at: ['nonce'] },
      { title: 'The mask', body: 'AES encrypts a small counter: nonce and 1, nonce and 2, and so on. The results look random. Set in a row, they are the mask.', technical: 'Counter mode. Each block of 16 bytes is independent, so many can be worked on at once. Only the encrypting direction of AES is needed, on both sides.', at: ['key', 'nonce', 'mask'] },
      { title: 'Lay it over', body: 'Mask and text are combined bit by bit. Where the mask has a 1, the bit of the text is turned over.', technical: 'Exclusive or. Applying the same mask again gives the text back, which is exactly why the same mask must never cover two texts.', at: ['mask', 'text', 'mix'] },
      { title: 'The seal', body: 'A second calculation with the key goes over the whole result and gives 16 bytes.', technical: 'GHASH, a polynomial over a field with 2¹²⁸ elements, masked with one more AES block. It also covers “associated data”: a header that stays readable but must not be changed.', at: ['mix', 'seal'] },
      { title: 'On the open road', body: 'Nonce, ciphertext and tag travel together. A listener learns that something was sent, when, and how long it was.', at: ['wire'] },
      { title: 'First check, then read', body: 'The receiver calculates the seal. Only if it fits does the text come out. If not, there is an error and nothing else.', technical: 'Libraries must not hand out plaintext before the tag has been verified. When a stream is too long for that, it is cut into pieces that are sealed one by one.', at: ['check', 'key2'] },
    ] },
    'Inside AES itself a block goes through 10, 12 or 14 rounds, depending on the length of the key. Each round exchanges bytes by a fixed table, shifts rows, mixes columns and adds a part of the key. Only the last one leaves out the mixing of columns. After two rounds every byte of the result depends on every byte of the block.',
  ],
  deep: [
    ...simply(
      'Why is the nonce such a big thing? Suppose the bakery sends two payments, and by mistake covers both with the same mask. A listener lays the two encrypted messages over each other. The mask cancels out. What is left shows exactly **where the two messages differ**. If they know one message, they know the other as well. The cipher was perfect. The number was used twice.',
      'You can see it with a short program. It encrypts `PAY 100 EUR` and `PAY 900 EUR` with the same key and the same counter, and combines the two results. The output is `0 0 0 0 8 0 0 0 0 0 0`. Ten characters are the same, the fifth is different. No key was needed to find that out.',
      'And why is the seal such a big thing? Turn over one bit of the encrypted text, and the same bit of the opened text turns over. Someone who knows that a digit stands in fifth place could change the amount without ever reading it. With a seal, the bank’s computer says: refused.',
      { type: 'expand', title: 'Is 256 bits twice as safe as 128?', text: 'It is much more than twice in numbers, and hardly more in practice. Nobody can try 2¹²⁸ keys. A longer key helps against ideas that do not exist yet, among them [quantum computers](/learn/post-quantum-cryptography). It does not help against a key that is written in a configuration file. Spend your care there.' },
    ),
    ...technically(
      '**How many messages for one key?** With random 96-bit nonces, two of them will be equal sooner than one expects, as with birthdays in a school class. After q messages the probability is about q² divided by 2⁹⁷. NIST demands that it stay at or below 2⁻³², which gives the well-known limit of 2³² messages for each key:',
      { type: 'formula', tex: 'p \\approx \\frac{q^{2}}{2^{97}}', inputs: [
        { symbol: 'q', name: 'messages with one key', unit: '', min: 1e3, max: 1e15, value: 4294967296, log: true },
      ], result: { symbol: 'p', name: 'chance that a nonce appeared twice', unit: '', of: (v) => v.q ** 2 / 2 ** 97 }, say: (v) => (v.q <= 2 ** 32 ? `${v.q.toExponential(1)} messages are within the limit. Change the key before you reach 4.3 billion.` : `${v.q.toExponential(1)} messages are too many for one key. Change it earlier, or use a method with a longer nonce.`) },
      'A counter avoids the problem as long as nobody resets it. Two machines with the same key, or a virtual machine that was restored from a snapshot, can start the same counter again. Give each sender its own key, or a fixed part in the nonce that belongs to it alone.',
      '**What repetition costs in GCM.** It is worse than in plain counter mode. Two messages under one nonce reveal their difference, and they also give away the value from which the seals are made. From then on forged messages may pass. NIST calls the rule “crucial”.',
      '**Methods that forgive.** XChaCha20-Poly1305, as in the library libsodium, has a nonce of 192 bits, so random ones are safe for any practical number. AES-GCM-SIV derives its mask from the message and only shows whether two messages were equal.',
      '**The old combinations.** Cipher block chaining (CBC) mixes each block with the one before. It hides patterns, needs an unpredictable IV and has no seal. Used without a separate check, it has led to flaws in which error messages gave the text away. Electronic codebook (ECB) has no chaining at all: equal blocks give equal results. Use neither in anything new.',
      '**Limits by size.** ChaCha20 as in RFC 8439 can cover 256 GB for each nonce, because its counter has 32 bits. GCM stops at just under 64 GB for each message.',
      '**Disks are special.** A sector has no room for a nonce and a tag. AES-XTS therefore ties each block to its position. It hides well and notices no change. That is why a [verified start](/learn/firmware-and-secure-boot) is needed beside it.',
    ),
    { type: 'code', language: 'javascript', title: 'AES-GCM in your browser’s console', code: `const text = (s) => new TextEncoder().encode(s)
const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
const iv = crypto.getRandomValues(new Uint8Array(12))
const box = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: text('order 17') }, key, text('24 rolls, 6 a.m.'))
const open = async (data, label) => {
  try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: text(label) }, key, data)) }
  catch (e) { return 'refused: ' + e.name }
}
console.log(box.byteLength)                  // 32
console.log(await open(box, 'order 17'))     // 24 rolls, 6 a.m.
const bent = new Uint8Array(box.slice(0)); bent[0] ^= 1
console.log(await open(bent, 'order 17'))    // refused: OperationError
console.log(await open(box, 'order 18'))     // refused: OperationError`, notes: [
      { line: 2, text: 'The browser makes the key. `false` means that no program can read it out, only use it.' },
      { line: 3, text: '12 bytes are 96 bits. A new nonce for each message, from the system’s random generator.' },
      { line: 4, text: 'The label stays readable, and it is sealed along with the message. A box for order 17 cannot pass as one for order 18.' },
      { line: 9, text: '16 characters became 32 bytes: 16 of ciphertext and 16 of tag.' },
      { line: 12, text: 'One bit was turned over. There is no half-correct text and no hint about what was wrong.' },
    ] },
  ],
  world: [
    'A worked case with an invented company. Northwind Bakery sends its daily sales from the shops to the office, encrypted with AES-GCM. The program counts its nonces from 1 and keeps the counter in memory.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'Nothing. No error, no alarm. An auditor compared stored messages and found the same nonce at the beginning of 31 different files.' },
      { name: 'What it was', body: 'The computer in the shop is switched off each evening. The program began again at 1 every morning, with the same key. So the first message of each day was covered with the same mask.' },
      { name: 'What it cost', body: 'Two sales reports laid over each other show where the numbers differ, and the seal can no longer be trusted. The old files had to be treated as readable.' },
      { name: 'What would have prevented it', body: 'A random nonce for each message: 40 messages a day for 30 years are 438,000, far below 4.3 billion. Or a library that chooses the nonce by itself. And a test that starts the program twice and compares.' },
    ] },
    { type: 'examples', items: [
      { title: 'A web page', body: 'Once two sides have agreed on keys, [TLS](/learn/tls-and-certificates) sends everything in records sealed with AES-GCM or ChaCha20-Poly1305.', to: '/learn/tls-and-certificates' },
      { title: 'A lost laptop', body: 'BitLocker encrypts the drive with AES. The thief has the hardware, and not the recipes.', to: '/security/cases/laptop' },
      { title: 'Your Wi-Fi', body: 'WPA2 and WPA3 use AES for each frame. In 2017 a flaw called KRACK made devices use a nonce again.', to: '/security/flaws#krack' },
      { title: 'A sensor', body: 'A small [[microcontroller]] often has a unit for AES in the chip, so that a coin cell lasts in spite of encryption.', to: '/how-things-work/iot-sensor' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'What belongs to one encrypted message: the random generator, the key and its store, the nonce, the library, the ciphertext with its tag, the readable label, and the place where they are kept.',
      nodes: { random: ['Random generator', 0, 0, 'matter'], store: ['Key store', 1, 0, 'matter'], lib: ['Library', 1, 1, 'code'], nonce: ['Nonce', 0, 1, 'logic'], label: ['Readable label', 0, 2, 'code'], data: ['Your data', 2, 0, 'code'], box: ['Ciphertext and tag', 1, 2, 'connection'], place: ['File or network', 2, 2, 'connection'] },
      links: ['random>nonce', 'random>store: once', 'store>lib', 'nonce>lib', 'data>lib', 'lib>box', 'label>box: sealed too', 'box>place'],
      frames: [{ name: 'Must be trusted', from: [0, 0], to: [2, 1] }],
    }, components: [
      { id: 'random', name: 'Random generator', purpose: 'Makes keys and nonces that nobody can guess.', how: 'The system collects noise from the hardware and feeds a generator with it.', technical: 'Use `crypto.getRandomValues`, `secrets` in Python or `getrandom` in Linux. The ordinary `random` of a language is made for games and can be predicted.', inputs: 'Physical noise', outputs: 'Unpredictable bytes', connects: 'Key and nonce', topic: 'encryption-hardware' },
      { id: 'store', name: 'Key store', purpose: 'Keeps the only secret.', how: 'A chip, the system’s key store or a service in the cloud. Programs use the key there.', inputs: 'A key at its birth', outputs: 'Permission to use it', connects: 'Library', topic: 'key-management' },
      { id: 'nonce', name: 'Nonce', purpose: 'Makes each message different.', how: 'It is stored beside the ciphertext, in the open.', inputs: 'Random bytes or a counter', outputs: 'A different mask each time', connects: 'Library', common: '12 bytes', topic: 'symmetric-encryption', fails: 'Used twice with one key, it uncovers both messages.' },
      { id: 'label', name: 'Readable label', purpose: 'Says what the message is for, and cannot be changed.', how: 'It is part of the seal and not of the secret.', technical: 'Associated data. Put in what the receiver needs to know anyway: version, sender, record number. This stops a valid box from being moved to another place.', inputs: 'Facts about the message', outputs: 'A seal that fits only here', connects: 'Ciphertext', topic: 'symmetric-encryption' },
      { id: 'data', name: 'Your data', purpose: 'What is worth hiding.', how: 'Its length shows. If the length says too much, pad it.', inputs: 'Files, packets, rows of a database', outputs: 'Bytes', connects: 'Library', topic: 'cryptography-basics' },
      { id: 'lib', name: 'Library', purpose: 'Does the calculation correctly and without leaking.', how: 'It uses the instructions of the processor, and takes the same time whatever the key is.', technical: 'Choose one that offers “seal” and “open” and no list of modes, for example libsodium. Web Crypto warns that its functions are low-level and easy to misuse.', inputs: 'Key, nonce, data, label', outputs: 'A sealed box', connects: 'Everything here', topic: 'symmetric-encryption' },
      { id: 'box', name: 'Ciphertext and tag', purpose: 'Can be shown to anybody.', how: 'Without the key it is noise, and a change is noticed.', inputs: 'The library’s result', outputs: 'As many bytes as the data, plus 16', connects: 'File or network', topic: 'symmetric-encryption' },
      { id: 'place', name: 'File or network', purpose: 'Carries the box. It need not be trusted.', how: 'It can lose, repeat or delay a message. The seal does not notice a repetition.', technical: 'Against repeats, number the messages and let the receiver keep count.', inputs: 'The box', outputs: 'Hopefully the same box', connects: 'The receiver', topic: 'secure-communication' },
    ] },
  ],
  system: [
    'One key for two people leaves one question open: how did both get it? Over a network this is the work of [public-key methods](/learn/public-key-cryptography), which agree on a fresh key in the open. After that, symmetric encryption takes over, because it is far faster. Almost every secure connection is such a pair.',
    'On one machine there is nobody to agree with. There the question is where the key sleeps while the machine is off. A password can be turned into a key, slowly and with a [salt](/learn/hashing-and-passwords). A chip can keep it. And large systems keep keys for keys, which is the subject of [managing keys](/learn/managing-keys).',
    'Speed comes from below. A modern processor has instructions that do one round of AES at a time, so that encrypting is often quicker than reading the drive. You met such special units in [how a processor executes instructions](/learn/how-a-cpu-executes-instructions). They have a second advantage: a lookup in a table can leave traces in a [cache](/learn/how-caches-work), and the instruction has no table.',
    ...technically('A program chooses by circumstances. Hardware support for AES: AES-GCM. A small processor without it: ChaCha20-Poly1305, which consists of additions, rotations and exclusive or, and therefore takes the same time for every key without special care. Randomly chosen nonces in very large numbers: a method with a longer nonce.'),
  ],
  security: [
    'A small threat model. What is protected: the content, and that it is unchanged. From whom: anybody who can read or alter the storage or the network. What remains: they still see length, time and partner, and they can delete a message or send an old one again.',
    'Controls, in the order in which they pay off:',
    { type: 'concepts', items: [
      { name: '1. Take authenticated encryption', body: 'Choose AES-GCM or ChaCha20-Poly1305 through a well-known library. Never build your own, and never combine a cipher and a check yourself.' },
      { name: '2. Let the library choose the nonce', body: 'If you must do it, take random bytes from the system, and store them with the message.' },
      { name: '3. One key, one purpose', body: 'A key for backups does not encrypt messages. A key for each sender rules out that two of them count the same numbers.' },
      { name: '4. Treat “refused” as an event', body: 'A wrong tag means damage or an attempt. Log it, show no details to the sender, and look when it happens often.' },
      { name: '5. Plan the change', body: 'Write a version number in front of each message, so that key and method can be replaced later.' },
    ] },
    'How is trouble noticed? By comparing stored nonces for repetitions, by searching code for “ECB” and for fixed IVs, and by a test that turns over one bit and expects an error. All three can run automatically.',
    ...technically('Reviews of code look for a few signs: a constant IV, a key made directly from a password, the plain random generator, decrypted data used before the check, and a comparison of tags that stops at the first difference. [Semgrep](/security/toolkit#semgrep) finds most of these with rules.'),
  ],
  takeaways: [
    'One key locks and opens. The design is public, and only the key is secret.',
    'A cipher needs a mode. Good modes make each message different with a nonce that is never used twice with one key.',
    'Hiding is not sealing. Authenticated encryption does both, and refuses a message with one changed bit.',
    'Random nonces of 96 bits are safe for about four billion messages with one key. Then change the key.',
    'Length, time and partner stay visible, and old messages can be sent again unless you number them.',
    'Use a proven library with a simple interface. The mistakes happen around the cipher, not inside it.',
  ],
  check: { questions: [
    ask('sym-pattern', 'concept', 'A picture is encrypted block by block, always in the same way, with a strong key. You can still recognise the outline. Why?',
      wrong('The key is too short', 'With a longer key the outline would be just as visible.'),
      right('Equal blocks give equal results, so the arrangement of the areas survives', 'This is the mode ECB. The content of each block is hidden, and the pattern of equal blocks is not.'),
      wrong('Pictures cannot be encrypted', 'To the cipher they are bytes like any others. In a good mode the result looks like noise.')),
    ask('sym-tag', 'choice', 'What does the tag of AES-GCM tell the receiver?',
      wrong('That the message is new', 'An old message has a correct tag too. Against repeats you need a number or a time.'),
      wrong('Which person sent it', 'It shows that somebody with the key made it. If five people have the key, it may be any of them.'),
      right('That the message was made with this key and has not been changed since', 'The tag is calculated from the key and every bit of the message and the label.')),
    ask('sym-restart', 'scenario', 'A device counts its nonces from zero after each restart and keeps its key for years. What do you change first?',
      right('The nonce: random for each message, or a counter that survives a restart', 'The repetition uncovers messages and seals. Both changes remove it.'),
      wrong('The length of the key, from 128 to 256 bits', 'The same mask would still be used twice.'),
      wrong('The cipher, from AES to ChaCha20', 'RFC 8439 has the same rule: a nonce must not be repeated for the same key.')),
    ponder('sym-count', 'practice', 'A shop system sends 50 messages a second with one key and random nonces of 96 bits. How long may it keep the key, and what do you suggest?', 'The limit is 2³², about 4.29 billion messages. 4.29 billion divided by 50 is 85.9 million seconds, or 2.7 years. A monthly change leaves a wide margin: 50 × 2.6 million seconds are about 130 million messages. Better still, let each till have its own key, so that a stolen one opens little.'),
    ponder('sym-design', 'scenario', 'You store medical notes in a table, one encrypted field for each patient. Which three things go into the label (associated data), and what does that prevent?', 'The number of the patient, the name of the field, and the version of the format. They stay readable, and they are sealed. Then nobody with access to the table can copy the note of one patient into the row of another: the box is genuine, but its label no longer fits, and opening it fails.'),
  ] },
  related: [
    { label: 'One cipher, three modes', to: '/visualizations/cipher-modes', why: 'See the outline shine through in one mode, and disappear in the others.' },
    { label: 'Encryption or hashing?', to: '/lab/defence/encrypt-or-hash', why: 'Five jobs, and the right tool for each.' },
    { label: 'The cryptography workshop', to: '/security/crypto', why: 'Real AES-GCM in your browser, with one bit to turn over.' },
    { label: 'Two keys that belong together', to: '/learn/public-key-cryptography', why: 'How two strangers get the same key.' },
    { label: 'Understanding binary', to: '/learn/understanding-binary', why: 'What exclusive or does to a bit.' },
  ],
  references: [
    cite('fips197', 'Block size, key sizes and rounds of AES.'),
    cite('nist80038d', 'GCM, its nonces, its limits, and why a nonce must not be repeated.'),
    cite('nist80038a', 'The older modes, including the electronic codebook.'),
    cite('rfcChacha', 'ChaCha20-Poly1305, with its limit of 256 GB for each nonce.'),
    cite('webCrypto', 'The browser’s functions, with a warning about their pitfalls.'),
    cite('libsodium', 'A library with safe defaults.'),
  ],
} satisfies Lesson
