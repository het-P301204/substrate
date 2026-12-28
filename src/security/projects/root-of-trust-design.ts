import { cite } from '@/content/sources'
import { need, shell, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'root-of-trust-design',
  objective: 'Design the root of trust for a connected door sensor: what is fixed in the chip, which keys exist, who may use them, and how the design survives six bad days. Write it down so that a colleague can attack it.',
  prerequisites: [need('Roots of trust', '/learn/roots-of-trust'), need('Managing keys', '/learn/managing-keys'), need('Experiment: find the root of trust', '/lab/hardware-security/root-of-trust'), need('Drawing: secure or measured?', '/visualizations/measured-boot'), need('Project: a secure boot, in small', '/security/projects/secure-boot-model')],
  setup: ['Paper for one drawing and two tables.', 'Python 3, for one short program without any library.', 'The product, invented: a door sensor for shops, 20,000 pieces a year, ten years in use, updates over the radio. It has a microcontroller with one-time fuses, an external flash chip and a secure element.'],
  requirements: ['The first check and the value that it compares with cannot be changed after the factory.', 'The key that is used every week is not the key that everything rests on.', 'No single person can sign with the highest key.', 'The design has an answer to each of the six bad days, and says what it costs.', 'Every fuse that is burnt is listed, with the reason.'],
  architecture: {
    label: 'In the safe: two root keys. At the build server: a product key signed by a root. In the device: fuses with two fingerprints, ROM, and a secure element with the device’s own key.',
    nodes: { r1: ['Root key 1, in two safes', 0, 0, 'logic'], r2: ['Root key 2, in a third place', 0, 1, 'logic'], product: ['Product key, in a signing device', 1, 0, 'logic'], build: ['Build server', 2, 0, 'code'], fuses: ['Fuses: two fingerprints, counters', 1, 1, 'matter'], rom: ['ROM: first check', 2, 1, 'machines'], fw: ['Loader and program in flash', 3, 1, 'code'], se: ['Secure element: identity of the device', 3, 2, 'matter'] },
    links: ['r1>product: signs', 'r1>fuses: fingerprint', 'r2>fuses: fingerprint', 'product>build', 'build>fw: signed image', 'fuses>rom', 'rom>fw: checks', 'fw<>se: “sign this”'],
  },
  steps: [
    { title: 'Write down what must be believed without proof', text: 'A root of trust is what nobody checks. So the list should be short. Try it for the door sensor before you look at the answer.', output: `Believed without proof                Why there is no way round it
1  ROM code of the chip               it runs first
2  Fuses hold what was burnt          the first check compares with them
3  The secure element keeps its key   it has to live somewhere
4  The factory burnt the right value  the device cannot notice a wrong one
5  Two people guard the root key      a signature does not say who asked for it` },
    { title: 'Compare four designs on six bad days', text: 'The program turns each design into six facts, and derives from them what happens. It is short enough to argue with. Change a rule if you disagree, and write down why.', code: source('what_if.py', `"""Six bad days for four designs of a root of trust. The answers follow from the design, not from an opinion."""
from dataclasses import dataclass


@dataclass
class Design:
    name: str
    in_silicon: bool         # is the first check, with its key, unchangeable?
    roots: int               # fingerprints of root keys in each device
    can_revoke: bool         # may a device cross out one of them?
    product_keys: bool       # a second level, so that the root key stays in the safe
    copies: int              # of the private root key, in different buildings
    people: int              # how many must be present to use it


DESIGNS = [
    Design("A  key in the bootloader", False, 1, False, False, 1, 1),
    Design("B  one key in silicon", True, 1, False, False, 1, 1),
    Design("C  root and product key", True, 1, False, True, 2, 2),
    Design("D  two roots, revocable", True, 2, True, True, 2, 2),
]

GOOD, HARD, LOST = "carry on", "replace devices", "trust is gone"


def product_key_stolen(d):
    if not d.product_keys:
        return root_key_stolen(d)                          # it is the same key
    return GOOD + ", new product key"                      # the root signs a new one, the old number is too low


def root_key_stolen(d):
    return GOOD + ", second root" if d.roots > 1 and d.can_revoke else LOST


def root_key_destroyed(d):                                 # a fire in one building
    if d.copies > 1:
        return GOOD + ", other copy"
    return GOOD + ", second root" if d.roots > 1 else HARD + " in the end"    # no update can ever be signed again


def one_person_turns(d):                                   # somebody who may use the root key wants to do harm
    return GOOD + ", needs a second person" if d.people > 1 else root_key_stolen(d)


def flash_rewritten(d):                                    # somebody with a cable, and time
    return GOOD + ", program refused" if d.in_silicon else LOST


def root_key_too_weak(d):                                  # in fifteen years
    return GOOD + ", second root" if d.roots > 1 and d.can_revoke else HARD + " in time"


DAYS = [product_key_stolen, root_key_stolen, root_key_destroyed, one_person_turns, flash_rewritten, root_key_too_weak]

if __name__ == "__main__":
    for design in DESIGNS:
        answers = [day(design) for day in DAYS]
        print(f"{design.name}: {sum(a.startswith(GOOD) for a in answers)} of {len(DAYS)} days survived")
        for day, answer in zip(DAYS, answers):
            print(f"   {day.__name__.replace('_', ' '):<20} {answer}")`, [
      ['return root_key_stolen(d)', 'Without a second level, the key of every day is the highest key.'],
      ['if d.roots > 1 and d.can_revoke else LOST', 'A second fingerprint alone does not help. The device must also be able to cross out the first.'],
      ['return GOOD + ", needs a second person"', 'Nobody has to be a villain. The rule also protects against somebody who is tricked.'],
      ['# in fifteen years', 'Methods get old as well. A device with a long life needs a place for a new one.'],
    ]) },
    { title: 'Read the table', text: 'From A to D, each design adds one or two things. Which addition buys the most days?', code: shell('Run', 'python what_if.py'), output: `A  key in the bootloader: 0 of 6 days survived
   product key stolen   trust is gone
   root key stolen      trust is gone
   root key destroyed   replace devices in the end
   one person turns     trust is gone
   flash rewritten      trust is gone
   root key too weak    replace devices in time
B  one key in silicon: 1 of 6 days survived
   product key stolen   trust is gone
   root key stolen      trust is gone
   root key destroyed   replace devices in the end
   one person turns     trust is gone
   flash rewritten      carry on, program refused
   root key too weak    replace devices in time
C  root and product key: 4 of 6 days survived
   product key stolen   carry on, new product key
   root key stolen      trust is gone
   root key destroyed   carry on, other copy
   one person turns     carry on, needs a second person
   flash rewritten      carry on, program refused
   root key too weak    replace devices in time
D  two roots, revocable: 6 of 6 days survived
   product key stolen   carry on, new product key
   root key stolen      carry on, second root
   root key destroyed   carry on, other copy
   one person turns     carry on, needs a second person
   flash rewritten      carry on, program refused
   root key too weak    carry on, second root` },
    { title: 'Decide, and pay', text: 'D survives everything on the list. It also needs three storage places, a yearly exercise, and a factory that burns two values. For a lamp, C may be the better answer. For a door sensor with ten years of life, this is the finished decision.', output: `Decision for the door sensor: D

Fuses, burnt at the end of the factory test, then locked
  fingerprint of root 1       checked by ROM
  fingerprint of root 2       unused until root 1 is crossed out
  debug port closed
  boot over the cable closed
Fuses that stay burnable, because they are needed later
  cross-out bit for each root  only a signed order may burn it
  counter of loader versions   starts at 1, can only rise

Keys
  root 1      made on a computer without network, two copies in two banks,
              opened by two of three people, used about once a year
  root 2      made the same day, stored in a third place, never used so far
  product     in a signing device at the build server, signs every release,
              replaced every two years by a loader signed with root 1
  device      made inside the secure element at the factory, never leaves it` },
    { title: 'Write the plan for the day it happens', text: 'A plan that is written on the day itself is a bad plan. One page for “product key stolen” and one for “root 1 stolen” are enough.', output: `Product key stolen
 1  Stop the signing device. Note the time.
 2  Bring two of the three people and root 1 together (within 48 hours).
 3  Make a new product key. Sign a loader with a higher version that names it.
 4  Send this loader to all devices. Watch how many have it.
 5  Devices that are switched off still believe the old key: tell their owners.

Root 1 stolen
 1  As above, but with root 2, and an order to cross out root 1.
 2  Be faster than the thief: until a device has received the order,
    it believes both of you.
 3  Make root 3? There is no fuse left for it. Say so in the report.` },
    { title: 'Let somebody attack the paper', text: 'Give the design to another person, with one task: name a day that it does not survive. Usually it is the factory. Who checks that the fuses contain your value, and not somebody else’s? Add a test at the end of the line that reads the fingerprint back, and compares it on a second computer.' },
  ],
  explanation: [
    'A root of trust moves a problem to a place where it is small. The question “is this program of four megabytes genuine?” becomes “are these 32 bytes the right ones?”. That can be guarded with a fuse, a safe and two people.',
    'Levels exist because use is danger. A key that signs each week lies near a network, has a password that somebody knows, and gets backups. A key that signs once a year can live in the dark.',
    'Being able to cross out a key is worth as much as the key. A design that assumes that nothing is ever stolen is only as good as its first bad day.',
  ],
  tests: [
    test('Run `what_if.py`.', '0, 1, 4 and 6 days survived for A, B, C and D.'),
    test('Give design D only one person.', 'It still survives six days, because the second root catches it. Look at the text of the answer: it now costs a root key.'),
    test('Give design B a second copy of its key.', 'Two days instead of one: the fire in one building is survived. The stolen key is not.'),
    test('Add a seventh day: “the factory burns a wrong value”.', 'None of the four designs answers it. You need another field, such as `read_back`, and a step at the factory.'),
    test('Ask a colleague which fuses are burnt, and why.', 'They find every answer in your report within five minutes.'),
  ],
  result: 'A design on two pages with a list of what is believed without proof, a comparison with three simpler ones, and two plans for bad days.',
  report: ['The list of what is believed without proof, with the reason for each line.', 'The drawing with every key, its place and its keepers.', 'The four designs, and why this one was chosen for this product.', 'All fuses, with value, moment of burning and who checks it.', 'The plans for a stolen product key and a stolen root key.', 'What the design does not solve, above all the factory and devices that are switched off.'],
  real: ['Many chips offer room for one or a few fingerprints, and some for none. Read the documentation before you design. The ESP32 stores one.', 'A signing device that never gives its key away is called a hardware security module. It costs money, and somebody who knows it.', 'The model knows only yes and no. In reality, a design survives a day for 95% of the devices, and the rest is work.', 'The secure element is a chip of another company. Its own root of trust is not yours, and you can only read its certificate.'],
  checked: 'The program was run with Python 3.12, and the output is the real one. The changes of designs B and D were tried as well. The design itself is a worked example on paper for an invented product.',
  improvements: ['Add the price of every design, and draw days survived against euros.', 'Design the ceremony in which the root keys are made: who is in the room, what is filmed, what is destroyed.', 'Replace “crossed out” by a certificate with an end date, and find out what the device needs to know for it. It needs the time.', 'Plan for a method that withstands quantum computers. Its public keys and signatures are larger: is there room?'],
  references: [cite('nist800193', 'What a root of trust for update, detection and recovery has to do.'), cite('nist80057', 'The life of a key, from its making to its end, and what to do when it is known to others.'), cite('tcgDice', 'Another way to give a small device an identity that is tied to its program.'), cite('espSecureBoot', 'What a real chip stores in its fuses.')],
} satisfies SecurityProject
