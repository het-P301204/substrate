import { cite } from '@/content/sources'
import { need, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'hardware-assessment',
  objective: 'Build a framework with which you can examine any connected device that you are allowed to examine: permission, scope, bench, twelve checks, a scale for severity and a report. Then carry it out once, completely, on the invented door sensor.',
  prerequisites: [need('Testing the security of a device', '/learn/testing-hardware-security'), need('Project: every maintenance door', '/security/projects/document-debug-ports'), need('Project: review a board before it is made', '/security/projects/review-a-board'), need('Drawing: the board explorer', '/visualizations/board-explorer'), need('Table: instruments for looking at hardware', '/security/tables#bench-instruments'), need('How hardware is tested', '/learn/testing-hardware')],
  setup: ['The board explorer in this app, with its door sensor of 14 parts.', 'Paper for one form, one list and one report.', 'The threat model workspace, for the first check.'],
  safety: 'Examine only what belongs to you, or what its owner has permitted in writing. Opened devices can carry mains voltage and charged batteries: this framework is for devices that run on a few volts. A device on the bench is never connected to a network that somebody needs.',
  requirements: ['Without a signed permission and a scope, the first check does not begin.', 'All twelve checks have the same form: question, how, what is a pass, evidence.', 'A check may end with “pass”, “fail” or “not examined”. The third is never hidden.', 'Severity follows from a scale that was written before the first finding.', 'The report can be used by somebody who was not there.', 'It ends where a protection of a device begins to be broken. That is another job, with another permission.'],
  architecture: {
    label: 'Permission and scope lead to the bench. Twelve checks in four groups produce evidence. The scale turns it into findings, and the report goes to the owner. A retest closes the circle.',
    nodes: { permit: ['Permission and scope', 0, 0, 'logic'], bench: ['Isolated bench', 1, 0, 'machines'], paper: ['Checks 1 to 3: documents', 0, 1, 'code'], board: ['Checks 4 to 6: board', 1, 1, 'matter'], soft: ['Checks 7 to 9: program and keys', 2, 1, 'code'], out: ['Checks 10 to 12: radio, cloud, life', 3, 1, 'connection'], scale: ['Scale, written before', 1, 2, 'logic'], report: ['Report', 2, 2, 'logic'], retest: ['Retest', 3, 2, 'logic'] },
    links: ['permit>bench', 'paper>board', 'bench>board', 'board>soft', 'soft>out', 'scale>report', 'soft>report', 'report>retest'],
  },
  steps: [
    { title: 'Fill in the permission', text: 'One page, signed by the owner of the device and, if services are involved, by the owner of the service. The most useful line is the one about what is **not** allowed.', output: `Permission for an assessment

Device        door sensor, invented, 2 pieces, bought for this purpose
Owner         Northwind Bakery, signed by the management
Examined by   (name), from 4 to 15 January
Allowed       open the case, look, measure, read documents,
              read messages, examine the firmware file from the maker
Not allowed   break a protection of a chip, test the cloud of the maker,
              use the radio outside the bench room
Stop at once  if data of other customers appear, or a device gets hot
Results go to one person, encrypted. Nothing is published.
Emergency     (telephone number of the owner)` },
    { title: 'Set up the bench', text: 'A table with a mat against static charge, a supply with a current limit, a Wi-Fi of its own without a way to anywhere, a camera for each step, and a notebook with numbered pages. Two identical devices are better than one: the first is opened, the second stays as it was, for comparison.' },
    { title: 'Write the scale before you find anything', text: 'If the scale is written afterwards, it always fits the opinion. Two questions decide: what must somebody have for it, and what do they gain?', output: `                         one device            all devices of this kind
from the network         high                  critical
within radio reach       medium                high
case opened, minutes     medium                high
case opened, laboratory  low                   medium

One step up    if people can come to harm
One step down  if the owner notices it at once
No finding     only a matter of taste. Goes into "remarks".` },
    { title: 'Write the twelve checks', text: 'Three for documents, three for the board, three for program and keys, three for the world outside. This is the list, ready to be copied.', output: `No  Question                                             A pass is
 1  Is there a threat model, or can one be written?      assets, borders, five threats
 2  Are all parts known, with maker and state of supply? a list without "unknown"
 3  How long are updates promised, and by whom?          a date
 4  Which contacts and test points can be reached?       none with a function
 5  What do they say at the start?                       nothing that helps a stranger
 6  Is the debug port locked?                            the chip refuses
 7  Is the program checked at every start?               a changed one does not start
 8  Is the stored program unreadable?                    encrypted, key in the chip
 9  Where are the keys, and is each one unique?          protected, one for each device
10  Is every connection encrypted, and the other         both, also for updates
    side checked?
11  What answers over radio or network without a         nothing
    password, or with a known one?
12  What is left on the device after a reset?            no settings, no keys` },
    { title: 'Carry them out on the door sensor', text: 'Open the board explorer, and answer all twelve from what the board shows. It is no real device, so some answers have to be “not examined”. That is the exercise: resist the wish to guess.', output: `No  Result        Evidence
 1  pass          model written in the workspace, 6 threats
 2  pass          14 parts, all named in the explorer
 3  not examined  the maker does not exist, no promise to read
 4  FAIL          UART test points carry their names in print
 5  FAIL          console open, without any question for a password
 6  FAIL          SWD pads on the board, port not locked
 7  not examined  would need a running device
 8  FAIL          external flash not encrypted
 9  not examined  one key is in the secure element; whether others lie in
                  the flash is not shown
10  not examined  no traffic to look at
11  not examined  no radio or network to ask
12  not examined  would need a running device` },
    { title: 'Turn failures into findings', text: 'Checks 4 and 5 are one finding, because the label only makes the way to the console shorter. So four failures become three findings. Rate each by the scale, and then ask whether they are worse together.', output: `F1  The debug port is not locked                       high
    Needs    case open, minutes
    Effect   program and memory can be read and changed. If the program
             contains anything that is the same everywhere, all devices suffer.
    Repair   lock at the end of the factory test, prove it for every piece

F2  The external flash is readable                     high
    Needs    case open, minutes
    Effect   program and settings in plain form, the same program in all devices
    Repair   switch on flash encryption, with one key for each device

F3  The serial console is open and labelled            medium
    Needs    case open, minutes
    Effect   commands on this one device
    Repair   console off in the shipped program, label off in the next board

Together   F1 makes the repair of F2 worthless. Repair both in one step.` },
    { title: 'Write the report', text: 'Two pages, no more. The first has a summary for somebody who decides. This one is finished, and you may use its form.', output: `Assessment of a door sensor, summary

We examined two pieces for ten days, with the case open, without breaking
any protection. Twelve checks: 2 passed, 4 failed, 6 could not be answered
from the material that we had.

Whoever can open the case for some minutes can read and change the program.
From the network, we found nothing, but we could not examine the network.
That is no good news. It is missing news.

We advise: do not ship this state. Lock the debug port and encrypt the flash
before the next production, about two weeks of work. Then answer the six open
checks with a running device.

Good, and to be kept: there is a secure element, and all parts are known.` },
    { title: 'Plan the retest', text: 'A finding is closed when somebody has tried again, and not when somebody says that it was repaired. Write for each finding the test that will prove it, the person and the date. For `F1`: “On ten pieces taken from production, the probe can neither stop the chip nor read its memory.” And keep the framework. The next device takes half the time.' },
  ],
  explanation: [
    'Twelve equal checks make results comparable. You can say that this year’s model fails in two where last year’s failed in four. A clever single discovery cannot do that.',
    '“Not examined” is a result. A reader who does not see it believes that everything not mentioned is fine. Six open checks out of twelve are the most important message of this report.',
    'Permission and scope protect both sides. The owner knows what will happen, and you can prove afterwards that you did nothing else. In many countries, the difference between an assessment and an offence is this one page.',
  ],
  tests: [
    test('Count the results.', '2 passed, 4 failed, 6 not examined. Together twelve.'),
    test('Let somebody else rate `F1` to `F3` with your scale only.', 'They come to the same words. If not, the scale has a gap, and you improve the scale.'),
    test('Give the summary to somebody who knows nothing about chips, and ask: ship it or not?', 'They answer “no”, and can say why in one sentence.'),
    test('Look for a sentence in the report that has no evidence.', 'You find none, or you delete it.'),
    test('Use the framework on a device of your own, without opening it: checks 1, 2, 3, 10 and 11.', 'Half an hour, and at least one answer that you did not know. Often it is number 3.'),
  ],
  result: 'A framework of four pages that can be used again, and one complete report about an invented device.',
  report: ['Summary with a clear advice, on half a page.', 'Permission, scope, time, and what was not allowed.', 'The device: versions, parts, pictures, condition on arrival.', 'The scale, and the twelve checks with result and evidence.', 'Findings, each with needs, effect, repair and proof of repair.', 'What was not examined, and what it would take.', 'What is good and should stay.', 'Plan for the retest.'],
  real: ['Professional laboratories follow published schemes, and are themselves examined. This framework certifies nothing, and nobody.', 'A public scale such as CVSS makes findings comparable across companies. It asks more questions than two.', 'With a running device, half of the open checks take a day each, and need instruments and somebody who knows them.', 'If you find something in a product that others use, tell its maker first, and agree on a date before you speak about it.'],
  checked: 'A worked example on paper. The twelve answers come only from what the board explorer states about its invented board. The bench, the ten days and the owner are part of the example. No device was opened.',
  improvements: ['Turn the twelve checks into a form with room for pictures.', 'Rate the three findings with CVSS 4.0, and compare the order.', 'Write the checks 7, 10 and 12 out in detail for a device of your own with a published interface.', 'Add a thirteenth check for the packaging: could somebody have opened the device on its way to you?'],
  references: [cite('nist800115', 'Planning, carrying out and reporting a technical assessment, with a form for the rules.'), cite('owaspFstm', 'Stages for examining the firmware.'), cite('cvss4', 'A public scale for severity.'), cite('etsi303645', 'What a device for the home should fulfil, as a source for more checks.'), cite('cvdGuide', 'Telling a maker about a weakness.')],
} satisfies SecurityProject
