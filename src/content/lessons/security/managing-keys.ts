import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'managing-keys',
  intro: {
    what: 'Key management is everything that happens to a key besides calculating with it: how it is made, where it lives, who may use it, when it is replaced, and how it ends.',
    why: 'Good encryption moves the whole value of your data into a few bytes. Ten thousand documents are now as safe as one key. If that key lies in the same folder, you have added work and no protection.',
    problem: 'A key must be used all the time and must never be seen. It must not get lost, and copies are dangerous. It has to be changed, while old data still needs the old one. These wishes pull in different directions.',
    where: 'In phones, laptops, messengers, databases, clouds, cash machines, and at every maker who signs updates.',
    engineer: 'When encryption fails in practice, look at the keys first: in a repository, in a mail, in a backup, in the hands of someone who left two years ago. You prevent this with a drawing, before the first line of code.',
  },
  simple: [
    { type: 'statement', text: 'A hotel has two hundred rooms and one small safe behind the desk. In the safe lies the master key. The room keys hang on a board in a locked cupboard.' },
    'This hotel has understood key management. The guest gets a key for **one** room, for **three** days. If it is lost, one lock is changed. The key to the cupboard is held by the receptionist on duty. The master key comes out twice a year, and someone writes down when.',
    'Computers do the same. Each file, each phone, each conversation gets a key of its own. Those many small keys are locked with a larger one. The larger one lies in a place from which it cannot be taken: a chip, or a guarded service. Programs may say “open this for me”. They may not say “give me the key”.',
    'Why so complicated? Think of what happens when you want to change the lock. Without the cupboard, you would have to change two hundred doors. With it, you change **one** lock, on the cupboard, and all the room keys are safe again.',
    'Keys also have a life. They are born from pure chance. They work for a while. They retire, but the old letters still need them. In the end they are destroyed, and everything that was locked with them is gone for good. That last step is useful too: to erase a full disk in a second, erase its key.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Data key', body: 'Encrypts the actual data: one file, one record, one session. There are many of them.' },
      { name: 'Key encryption key (KEK)', body: 'Encrypts other keys and nothing else. There are few of them.' },
      { name: 'Root key', body: 'The top of the tree. It never leaves its hardware.' },
      { name: 'Envelope encryption', body: 'The data travels with its own key, which is locked by a key encryption key.' },
      { name: 'Entropy', body: 'How unpredictable a value is. A key of 256 bits made from a birthday has hardly more than 15.', term: 'entropy' },
      { name: 'Rotation', body: 'Replacing a key as a matter of routine, and at once when something has happened.', term: 'key-rotation' },
      { name: 'Key management service (KMS)', body: 'A service that holds keys and uses them on request, with rights and a log.' },
      { name: 'Escrow', body: 'A copy of a key in the hands of a third party, for emergencies. Every copy is one more way to lose it.' },
    ] },
    'NIST describes the life of a key in four phases: before use, in use, after use, destroyed. The third is the one that people forget. A key that may no longer **encrypt** may still be needed to **decrypt** old data for years. A program must therefore know with which key something was locked, and that is why a key has a name or a number that is stored with the data.',
    'How long should a key be used? The recommendation gives one to three years for a private signing key, and up to two for a symmetric key that encrypts data. These are starting points. How much data it protects, and how hard a change is, count as well.',
    'A change limits the damage. If a key was stolen and nobody noticed, everything until the next change is open:',
    { type: 'formula', tex: 'D = d\\,\\left(\\frac{T}{2} + r\\right)', inputs: [
      { symbol: 'd', name: 'records encrypted each day', unit: '', min: 10, max: 1e6, value: 2000, log: true },
      { symbol: 'T', name: 'time between two changes', unit: 'days', min: 1, max: 1095, value: 365, step: 1 },
      { symbol: 'r', name: 'time until a change is complete', unit: 'days', min: 0, max: 60, value: 5, step: 1 },
    ], result: { symbol: 'D', name: 'new records exposed after an unnoticed theft, on average', unit: 'records', of: (v) => v.d * (v.T / 2 + v.r) }, say: (v, x) => `About ${Math.round(x).toLocaleString('en-GB')} records are written before the stolen key stops being useful. ${v.T <= 90 ? 'A change this often must run by program.' : 'With a change every 30 days it would be about ' + Math.round(v.d * (15 + v.r)).toLocaleString('en-GB') + '.'}` },
  ],
  inside: [
    'Follow a photo on a phone, from the shutter to the locked drive. It passes through a tree of keys, and only its lowest leaves ever touch data. The description follows what Apple publishes about Data Protection, in simplified form.',
    { type: 'walk', title: 'A tree of keys', diagram: {
      label: 'A root key in the chip and the passcode together open class keys. A class key opens the key of a file. The file key opens the file on flash storage.',
      nodes: { root: ['Root key in the chip', 0, 0, 'matter'], code: ['Passcode', 1, 0, 'machines'], cls: ['Class key', 0, 1, 'logic'], photo: ['Photo', 2, 1, 'code'], filekey: ['File key', 1, 1, 'logic'], engine: ['AES engine', 1, 2, 'matter'], flash: ['Flash storage', 2, 2, 'connection'], app: ['App', 2, 0, 'code'] },
      links: ['root>cls: opens', 'code>cls', 'cls>filekey: locks', 'filekey>engine', 'photo>engine', 'engine>flash', 'app>photo'],
      frames: [{ name: 'Never leaves the secure part', from: [0, 0], to: [0, 1] }],
    }, steps: [
      { title: 'A key for one photo', body: 'The moment the file is created, the system makes a random key for it alone.', technical: '256 bits for each file. The engine that encrypts gets the key directly.', at: ['app', 'photo', 'filekey'] },
      { title: 'Lock the photo', body: 'A piece of hardware between memory and storage encrypts while writing. The app notices nothing.', at: ['photo', 'filekey', 'engine', 'flash'] },
      { title: 'Lock the key', body: 'The file key is itself locked with the key of a class, for example “only while the phone is unlocked”. The locked file key is stored with the file.', technical: 'Key wrapping. The stored form is useless without the class key.', at: ['cls', 'filekey', 'flash'] },
      { title: 'Two things open the class', body: 'The class key needs the code that you type and a number burnt into this one chip.', technical: 'Because the number cannot leave the chip, guesses at the code must be made on this phone. They cannot be moved to a hall full of faster machines.', at: ['root', 'code', 'cls'] },
      { title: 'You lock the screen', body: 'The class key is wiped from memory. The photo is still there, and nothing on the phone can open it until you unlock it again, with the code, a finger or your face.', at: ['cls', 'photo'] },
      { title: 'You erase the phone', body: 'Nobody overwrites 256 gigabytes. A few keys in a small, erasable place are wiped, and everything that depended on them becomes noise. The number burnt into the chip stays, and is useless alone.', technical: 'Called cryptographic erasure. It works only if everything had been encrypted from the first byte on.', at: ['cls', 'flash'] },
    ] },
    { type: 'code', language: 'javascript', title: 'An envelope, and a change of the master key, in the browser’s console', code: `const gcm = { name: 'AES-GCM', length: 256 }, fresh = () => crypto.getRandomValues(new Uint8Array(12))
const master = () => crypto.subtle.generateKey(gcm, false, ['wrapKey', 'unwrapKey'])
const wrap = async (key, by) => { const iv = fresh(); return { iv, box: await crypto.subtle.wrapKey('raw', key, by, { name: 'AES-GCM', iv }) } }
const unwrap = (w, by) => crypto.subtle.unwrapKey('raw', w.box, by, { name: 'AES-GCM', iv: w.iv }, gcm, true, ['encrypt', 'decrypt'])

let m = await master()
const data = await crypto.subtle.generateKey(gcm, true, ['encrypt', 'decrypt'])
const iv = fresh(), file = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, data, new TextEncoder().encode('Recipe: 1 kg of flour'))
let wrapped = await wrap(data, m)
console.log('stored next to the file:', wrapped.box.byteLength, 'bytes')

const next = await master()
wrapped = await wrap(await unwrap(wrapped, m), next); m = next
const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await unwrap(wrapped, m), file)
console.log(new TextDecoder().decode(plain))
await crypto.subtle.exportKey('raw', m).catch((e) => console.log('master key:', e.name))`, notes: [
      { line: 2, text: 'The master key may lock and unlock other keys. It may not touch data, and `false` says that it can never be read out.' },
      { line: 7, text: 'The data key. This one can be exported, because it has to be wrapped.' },
      { line: 10, text: 'Prints 48 bytes: 32 for the key and 16 for its seal. It may lie right beside the file.' },
      { line: 13, text: 'The change. Only 60 bytes are written anew: the 48 and a new nonce of 12. The file itself, whether 21 bytes or a terabyte, is not touched.' },
      { line: 15, text: 'Prints the recipe: the old file opens with the new master key.' },
      { line: 16, text: 'Prints `master key: InvalidAccessError`. The browser refuses to hand it out.' },
    ] },
  ],
  deep: [
    ...simply(
      'Where does a key live in ordinary life? In a **password manager**, your one good password opens a vault with hundreds of others. On a **laptop**, a small chip hands out the key of the drive only if the start looked normal. In a **messenger**, your phone makes a new key for nearly every message, and throws each away after use.',
      'What about the emergency? If the laptop’s chip breaks, the drive stays closed. So the system gives you a long recovery number when it starts to encrypt. Print it, or keep it in an account that you can reach without this laptop. Do not write it on the laptop.',
      'And what if the only person with the key falls ill? Companies split such power. Two people must act together, or three out of five hold a part each. It protects against theft and against holidays at the same time.',
      { type: 'expand', title: 'Does the provider have my key?', text: 'Ask this about any service that says “encrypted”. If you can set a new password after forgetting the old one and all your data is still there, then the provider can open it. That may be fine. If only you hold the key, nobody can help you when it is lost. Both are honest offers. You should know which one you have.' },
    ),
    ...technically(
      '**Where keys may live,** from weak to strong: in the source code, which means in every copy and in the history for ever; in an environment variable, which many programs and logs can see; in a file with narrow rights; in a secrets store that hands them out for an hour; in a key service that never hands them out; in an [HSM](/learn/roots-of-trust). Each step makes theft harder, and each leaves the same question: who may **use** it?',
      '**The last secret.** Every secrets store needs something to open it. If that is a password in a file, you have moved the problem. The way out is identity: the platform vouches for a machine or a workload, with a chip or a signed token that lives for minutes, and the store answers to that identity. See [cloud security](/learn/cloud-security).',
      '**Disk, database, field.** Disk encryption protects a stolen drive, and nothing while the system runs. Database encryption protects a copied file, and not against a query with valid rights. Encrypting single fields in the application protects even against the administrator of the database, and costs you searching and sorting. The question is always: at which point is the data open, and who stands there?',
      '**Rotation in two forms.** Changing the key encryption key means wrapping the small keys again, a matter of minutes. Changing the data keys means reading and writing all data. Do the first on a calendar. Do the second when a data key itself may have leaked. After a leak, note that a change protects only what comes later: what was copied stays readable.',
      '**Messages.** The Double Ratchet, used by Signal and others, derives a new key for every message and mixes in fresh key exchanges along the way. Stealing a phone’s current keys then opens neither the past, because those keys are gone, nor for long the future, because new secrets arrive.',
      '**Random numbers.** All of this begins with a good generator. A recommendation by NIST describes how to stretch a small amount of true randomness into as many bytes as needed. Take the generator of the system. Clones of a virtual machine are a known trap: two that start from the same frozen state may produce the same “random” keys.',
      '**Destruction** is harder than it sounds. Copies sit in backups, in memory dumps, in a swapped page on the drive. A key that has lived only inside hardware can be destroyed for certain. A key that was once in a file can only be declared dead.',
    ),
  ],
  world: [
    'A worked case with an invented company. Northwind Bakery encrypts its nightly backup “with AES-256”. After a fire they want to restore it.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'The backup was complete and undamaged, in another town. The script for restoring it asked for a key.' },
      { name: 'What it was', body: 'The key stood in a file on the server that had burned. The only copy lay inside the backup, encrypted with itself.' },
      { name: 'How it ended', body: 'A former administrator still had an old laptop with the script and the key. That saved the data, and it was a finding of its own: someone outside had been able to read all backups for two years.' },
      { name: 'What would have prevented it', body: 'A key service in another place, a sealed paper copy in two parts, a change when the administrator left, and a restore for practice twice a year. The practice would have found all of it.' },
    ] },
    { type: 'examples', items: [
      { title: 'A laptop on a train', body: 'The key of the drive is sealed in the TPM. Without the right start, and better still a PIN, the thief has a closed box.', to: '/security/cases/laptop' },
      { title: 'A key in a public project', body: 'It is found by programs that do nothing but search for such keys. In the watch room you lead the response.', to: '/security/soc/cloud-credentials' },
      { title: 'A payment terminal', body: 'Each device has its own key, and the keys for single payments are derived from it.' },
      { title: 'A server in a rack', body: 'A drive that is replaced may still hold readable data. If it was encrypted, deleting one key is enough.', to: '/how-things-work/rack-server' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Key management for one application: hardware root, key service with rules and log, identity, application, wrapped data keys and data, and a recovery copy in two parts.',
      nodes: { hsm: ['Hardware root', 0, 0, 'matter'], kms: ['Key service', 1, 0, 'logic'], rules: ['Who may use it', 2, 0, 'logic'], log: ['Log', 3, 0, 'connection'], recovery: ['Recovery copy', 0, 1, 'machines'], app: ['Application', 1, 1, 'code'], id: ['Identity', 2, 1, 'code'], wrapped: ['Wrapped data key', 0, 2, 'connection'], data: ['Encrypted data', 1, 2, 'connection'] },
      links: ['hsm<>kms', 'rules>kms', 'rules>log', 'recovery>hsm', 'app<>kms: open this', 'id>rules', 'app>id', 'app<>data', 'wrapped<>data'],
      frames: [{ name: 'Storage that nobody has to trust', from: [0, 2], to: [1, 2] }, { name: 'Key service', from: [0, 0], to: [3, 0] }],
    }, components: [
      { id: 'hsm', name: 'Hardware root', purpose: 'Holds the key above all others.', how: 'The key was born inside and cannot be read, only used.', technical: 'Tested against FIPS 140-3, which has four levels.', inputs: 'Wrapped keys', outputs: 'Opened ones, to the service only', connects: 'Key service', topic: 'hsm' },
      { id: 'kms', name: 'Key service', purpose: 'Does the work with keys for others.', how: 'It wraps, unwraps, signs and rotates, and never hands out the top keys.', inputs: 'Requests with an identity', outputs: 'An opened data key, or a refusal', connects: 'Applications', topic: 'key-management', fails: 'If it is down, nothing that is locked can be opened. Plan for that.' },
      { id: 'rules', name: 'Who may use it', purpose: 'Decides on each request.', how: 'This application, this key, only for opening, only from there.', technical: 'Separate the right to administer a key from the right to use it. Nobody should hold both.', inputs: 'Identity and purpose', outputs: 'Yes or no', connects: 'Key service and log', topic: 'enterprise-security' },
      { id: 'log', name: 'Log', purpose: 'Remembers every use.', how: 'Who, which key, when. It lies where users of the keys cannot change it.', inputs: 'Decisions', outputs: 'Entries, and an alarm when a key is used at an odd time', connects: 'The watch room', topic: 'security-operations' },
      { id: 'recovery', name: 'Recovery copy', purpose: 'For the day when all else is gone.', how: 'In two or more parts, in different places, with different people.', technical: 'A secret can be split so that any three of five parts restore it, and two reveal nothing.', inputs: 'The root, once', outputs: 'The root again', connects: 'Hardware root', topic: 'key-management', fails: 'An untested copy is a hope.' },
      { id: 'app', name: 'Application', purpose: 'Needs data keys for a moment.', how: 'It asks, uses the key, and wipes it from memory.', inputs: 'Encrypted data and its wrapped key', outputs: 'Plain data for the user', connects: 'Key service and storage', topic: 'application-security' },
      { id: 'id', name: 'Identity', purpose: 'Proves which application is asking.', how: 'A short-lived token from the platform, or a certificate.', inputs: 'What the platform knows about the program', outputs: 'A claim that can be checked', connects: 'The rules', topic: 'device-identity' },
      { id: 'wrapped', name: 'Wrapped data key', purpose: 'Travels with the data.', how: 'It is locked with a key encryption key, whose name stands beside it.', inputs: 'A data key', outputs: '48 bytes that are useless alone', connects: 'The data', topic: 'key-management' },
      { id: 'data', name: 'Encrypted data', purpose: 'What it is all about.', how: 'It can lie on cheap storage that nobody has to trust.', inputs: 'Files, records', outputs: 'The same, sealed', connects: 'Application', topic: 'symmetric-encryption' },
    ] },
  ],
  system: [
    'Key management ties the methods together. A key pair proves who is asking. A password hash opens a vault. A symmetric cipher does the bulk of the work. Hardware holds the top. If you draw the arrows between them, you often find a circle, such as the backup whose key was in the backup. Drawing it takes ten minutes.',
    'At power-on there is a similar circle. The system lies on an encrypted drive, so who opens the drive before the system runs? A small, readable first program asks the TPM, and the TPM checks what has been started so far. That is where this lesson meets [firmware and secure boot](/learn/firmware-and-secure-boot).',
    ...simply('For yourself, four steps are enough. Use a password manager with one long password. Switch on the encryption of your devices, and store the recovery number elsewhere. Lock the screen when you walk away. And tell somebody you trust where the recovery sheet is.'),
    ...technically('For a system, write a table with one row for each key: name, purpose, method and length, where it was made, where it lives, who may use it, who may replace it, how often, and what happens if it is lost or stolen. It is an inventory, and you will need it again when [algorithms have to be replaced](/learn/post-quantum-cryptography). If you cannot fill in a cell, you have found a task.'),
  ],
  security: [
    'A small threat model. What is worth protecting: the keys, their availability, and the record of who used them. From whom: thieves of hardware, readers of repositories and backups, former colleagues, and yourself on a careless day. What remains: whoever takes over an application that may use a key can use it too, until somebody notices.',
    { type: 'concepts', items: [
      { name: '1. Find the keys that are lying about', body: 'Scan projects and their history, mail attachments and shared folders. Replace whatever you find. Deleting it is not enough.' },
      { name: '2. Give every key one purpose', body: 'And different ones for testing and for real work.' },
      { name: '3. Move the top keys into a service or hardware', body: 'Then a stolen server holds nothing that lasts.' },
      { name: '4. Change by program', body: 'If a change needs a person at midnight, it will not happen. Practise it before you must.' },
      { name: '5. Watch the use', body: 'An alarm for ten thousand opened keys in an hour, when a hundred are normal, is worth more than another cipher.' },
      { name: '6. Test the way back', body: 'Restore a backup, with the recovery copy, on a machine that has never seen the key.' },
    ] },
    'What should make you suspicious? A key that is used from a new place. A key that has not been used for a year. Two systems with the same key. And any mail that contains one.',
    ...technically('If a key may be stolen: stop its use, replace it, find out from the log what was opened, re-encrypt what still has value, and tell those concerned. Write this order down in advance. The lesson on [incident response](/learn/incident-response) has the rest.'),
  ],
  takeaways: [
    'Encryption turns a large problem into a small one: the key. Then the small one has to be solved.',
    'Many data keys are locked by a few key encryption keys, and those by one root in hardware.',
    'With an envelope, changing the master key rewrites a few bytes and not the data.',
    'Old keys must still open old data. Store the name of the key with everything it locks.',
    'Programs should be allowed to use keys, not to see them. Rights and logs belong to each key.',
    'Losing a key is as bad as leaking it. Keep a recovery copy in parts, and practise with it.',
  ],
  check: { questions: [
    ask('mk-doormat', 'choice', 'A database is encrypted. The key stands in a settings file on the same server. Against whom does this help?',
      wrong('Against someone who takes over the server', 'They read the settings file first.'),
      right('Against someone who gets only a copy of the database file', 'For example from a lost backup, as long as the settings file is not in it.'),
      wrong('Against nobody at all', 'It is weak, but a lost copy of the database alone stays closed.')),
    ask('mk-rotate', 'concept', 'Why can a company with envelope encryption change its master key in minutes, though it stores 400 terabytes?',
      right('Only the small wrapped keys are locked anew', 'The data stays encrypted with its data keys. A few bytes for each file are rewritten.'),
      wrong('Because modern processors encrypt 400 terabytes in minutes', 'Reading that much from storage alone takes far longer.'),
      wrong('Because the old key is simply renamed', 'Then the old key would still open everything, and nothing would be gained.')),
    ask('mk-leaver', 'scenario', 'An administrator who knew the password of the secrets store leaves the company on friendly terms. What do you do?',
      wrong('Nothing, since there is no distrust', 'It is not about character. Their devices and notes can be stolen, and they no longer watch over them.'),
      wrong('Delete their account and leave the shared password as it is', 'They know the shared password, with or without an account.'),
      right('Remove the account, change what they knew, and end shared passwords', 'With personal identities, removing one account would have been enough.')),
    ponder('mk-life', 'practice', 'Draw the life of the key that encrypts your own backups: birth, home, use, change, end. Who may touch it at each point?', 'A possible answer. Birth: made at random by the backup program on my computer. Home: in the key store of the system, opened when I sign in, with a printed copy in a drawer at my parents’ house. Use: only by the backup program, at night. Change: each January, or at once if the computer is stolen. The old key is kept with a label until the last backup made with it has been deleted. End: remove it from the key store and tear up the paper. The weak point is usually easy to see now: often the copy is missing, or it lies on the same computer.'),
    ponder('mk-where', 'scenario', 'A team wants the application to encrypt the health data of customers so that not even the administrators of the database can read them. Where does encryption take place, who holds the keys, and what becomes harder?', 'In the application, before the data goes to the database. The keys lie in a key service, and only the identity of the application may use them, not the administrators of the database. Each use is logged. Searching inside encrypted fields becomes harder, as do sorting, statistics and finding faults. The administrators of the key service are now the powerful ones, so their rights should be split from those of the database.'),
  ] },
  related: [
    { label: 'Where to put the key', to: '/security/projects/key-storage-design', why: 'Five places, four attackers, one decision that you can explain.' },
    { label: 'Lock a key to the software', to: '/lab/hardware-security/tpm-sealing', why: 'A key that is released only after a normal start.' },
    { label: 'Chips that keep keys', to: '/security/tables#trusted-chips', why: 'TPM, secure element, enclave and HSM side by side.' },
    { label: 'How file systems work', to: '/learn/how-file-systems-work', why: 'Where deleted data stays, and why erasing a key is quicker.' },
    { label: 'Hashes, and how to store a password', to: '/learn/hashing-and-passwords', why: 'How a password becomes a key.' },
  ],
  references: [
    cite('nist80057', 'The phases of a key, and recommended periods of use.'),
    cite('dataProtection', 'A key hierarchy in a real product: file keys, class keys, hardware key.'),
    cite('nist80090a', 'Generators for random bits.'),
    cite('owaspSecrets', 'Storing, handing out and replacing secrets.'),
    cite('msBitlocker', 'Drive encryption with TPM, PIN and recovery password.'),
    cite('signal', 'New keys for every message.'),
  ],
} satisfies Lesson
