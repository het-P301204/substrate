import { cite } from '@/content/sources'
import { need, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'key-storage-design',
  objective: 'Decide where a connected device keeps the key that proves its identity. Compare five places against four attackers, choose, and explain the decision to a customer without a single technical word that they do not know.',
  prerequisites: [need('Managing keys', '/learn/managing-keys'), need('Roots of trust', '/learn/roots-of-trust'), need('Experiment: prove who you are', '/lab/hardware-security/device-identity'), need('The cryptography workshop', '/security/crypto'), need('Table: chips that keep keys', '/security/tables#trusted-chips')],
  setup: ['Paper for one table and one letter.', 'The threat model workspace, if you want to keep the result.', 'The device, invented: the door sensor of the board explorer, 20,000 pieces a year, with a secure element. In the explorer it already keeps the key of the device. This project begins earlier, and assumes that the program does not use it yet.'],
  safety: 'Only places and attackers are compared. How a protected chip is opened in a laboratory is not part of this page, and is not needed for the decision.',
  requirements: ['For each place and each attacker, one of three answers: safe, can **use** the key, can **take** the key.', 'For every answer “take”, you say how many devices are affected.', 'The decision names what remains, and what happens on the day when a key is taken.', 'Every device has a key of its own.', 'The customer’s letter has at most 150 words.'],
  architecture: {
    label: 'The program on the microcontroller asks the secure element to sign a question from the server. The server knows the public half, and gives a pass for one day.',
    nodes: { server: ['Server: list of public keys', 0, 0, 'connection'], mcu: ['Program on the microcontroller', 1, 0, 'code'], se: ['Secure element: private key', 2, 0, 'logic'], flash: ['External flash, encrypted: Wi-Fi settings', 1, 1, 'matter'], fuses: ['Fuses: key for the flash', 2, 1, 'matter'], factory: ['Factory: reads the public half', 3, 0, 'machines'] },
    links: ['server<>mcu: question, answer, pass', 'mcu<>se: “sign this”', 'mcu<>flash', 'fuses>mcu', 'se>factory: public key'],
  },
  steps: [
    { title: 'Describe the attackers by what they have', text: 'Forget what they want for a moment. What matters for a key is what they hold in their hands.', output: `P  reads the program file, for example from the download page
F  has one device for an afternoon, and can read its memory chips
N  has got a program of their own onto the device, over the network
L  has a laboratory, some weeks, and a reason to spend money` },
    { title: 'Describe the five places', text: 'From the most careless to the most careful. Number 5 looks like cheating: the key is not there.', output: `1  in the program itself, the same for all devices
2  in a settings file in the external flash, one for each device
3  the same, but the flash is encrypted with a key in the fuses
4  in the secure element, made there, never leaves it
5  not on the device: the server keeps the key, the device gets a pass for a day` },
    { title: 'Fill in the table', text: 'Twenty fields. Do it alone first, and write a reason into each. The field that causes the most discussion is N against 4.', output: `Place                 P: file        F: afternoon     N: own program    L: laboratory
1  in the program     TAKE, all      TAKE, all        TAKE, all         TAKE, all
2  settings file      safe           TAKE, one        TAKE, one         TAKE, one
3  encrypted flash    safe           safe             TAKE, one         perhaps, one
4  secure element     safe           use, one         use, one          perhaps, one
5  pass for a day     safe           take the pass    take the pass     take the pass` },
    { title: 'Understand “use”', text: 'A foreign program on the device cannot read the key out of the secure element. It can ask for signatures, though, as long as it runs there, just as the genuine program does. After a repair, the key is still trustworthy. With place 3, it would have to be replaced. That is the whole difference between “use” and “take”, and it decides whether you visit the device or not.' },
    { title: 'See through number 5', text: 'A pass for a day is a fine thing: what is stolen soon becomes worthless. But how does the device get its first pass, and tomorrow the next one? It has to prove who it is, with a key. Number 5 does not answer the question. It makes the answer 4 better, because the important key is used once a day and not for every message.' },
    { title: 'Decide, and write down what remains', text: 'The finished decision for the door sensor.', output: `Decision
  Identity key       4: made in the secure element, one for each device
  Daily work         5: a pass for 24 hours, kept in working memory only
  Wi-Fi settings     3: encrypted flash
  Nothing secret     in the program file. It may be published tomorrow.

Costs
  The secure element is already on the board. New: 4 seconds at the factory
  for reading the public half, and a list at the server.

What remains
  A foreign program can act as this one sensor until it is removed.
  Repair: update, new start, old pass refused. The key stays.
  A laboratory may open one chip. Gain: one door sensor.

On the day a key is taken
  Remove this device from the list. All others work on.` },
    { title: 'Write the letter', text: 'A decision that you cannot explain has not been understood. Here is one possible version.', output: `Dear customer,

each of our sensors has a small safe inside. In it lies a key that was made
there and has never been anywhere else, not even with us. When your sensor
reports that a door is open, it proves with this key that it is really yours.

Could somebody break in? Whoever steals a sensor and has a laboratory might
open its safe one day. They would then hold the key of this one sensor. Tell
us that it is gone, and we remove it from the list. Your other sensors do not
notice anything.

What we need from you: keep the updates switched on, and tell us when a
sensor disappears.` },
  ],
  explanation: [
    'The most important column is the number of affected devices. A key that is the same everywhere turns one afternoon with one device into a problem for all customers. A key for each device keeps the damage as small as the theft.',
    'A place protects against some attackers, and never against all. The table prevents two favourite mistakes: buying an expensive chip against somebody who would come over the network, and hoping that encryption helps against a program that is allowed to read everything.',
    'A letter in plain words is a test of the design. Where you begin to talk around something, there is usually a gap in the table.',
  ],
  tests: [
    test('Read the column N from top to bottom.', 'Only place 4 keeps the key itself. The pass can be taken, but ends after a day.'),
    test('Exchange the device for a lamp without any account.', 'The decision becomes cheaper: place 3 is enough, or no key at all. Spending more would be a mistake, too.'),
    test('Exchange it for a payment terminal.', 'The attacker L is now realistic. Place 4 remains, and a case that notices being opened is added.'),
    test('Give the letter to somebody outside your profession, and ask what happens if a sensor is stolen.', 'They answer: I report it, and nothing else happens.'),
  ],
  result: 'A table with twenty reasons, a decision on half a page with its rest risk, and a letter that a customer understands.',
  report: ['What the key is for, and what somebody could do with it.', 'Four attackers and five places, each in one sentence.', 'The table, with a reason for each field.', 'The decision, its costs, and what remains.', 'The life of the key: made, used, removed.', 'The letter to the customer.'],
  real: ['Between microcontroller and secure element runs a bus. Some chips offer to encrypt it, so that a listener on the board learns nothing. Whether this is worth it depends on attacker F.', 'A secure element is a product with its own faults and updates. Ask its maker for certificates, and what exactly they cover.', 'In a real product the factory is an attacker’s place as well: it sees every device before you do.', 'Many microcontrollers have protected storage of their own. It lies between 3 and 4, and its documentation decides where exactly.'],
  checked: 'A worked example on paper for an invented device. The table was filled in and argued line by line. The times and costs are assumptions, and no chip was examined.',
  improvements: ['Add a sixth place, such as a silicon fingerprint, and fill in its line.', 'Try the signing in the cryptography workshop: what does the server need, and what does it never see?', 'Write down the steps of the factory for one device, and mark each moment at which a secret exists outside the chip.', 'Repeat the table for the key that signs your updates. It is never on the device, so other attackers count.'],
  references: [cite('nist80057', 'Protection of keys through their whole life, and what to do when one is taken.'), cite('etsi303645', 'No shared secrets in the program, and secure storage of important values.'), cite('nistIr8259a', 'An identity for each device as a basic ability.'), cite('fips1403', 'Requirements that tested cryptographic modules have to meet, including physical security.')],
} satisfies SecurityProject
