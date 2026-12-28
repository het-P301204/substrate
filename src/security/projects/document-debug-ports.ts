import { cite } from '@/content/sources'
import { need, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'document-debug-ports',
  objective: 'Find every maintenance door of an invented door sensor in the board explorer, describe what each one allows, and write a policy that says who may use it at each stage of the device’s life.',
  prerequisites: [need('Drawing: the board explorer', '/visualizations/board-explorer'), need('Security of an embedded device', '/learn/embedded-device-security'), need('Experiment: close the workshop door', '/lab/hardware-security/debug-ports'), need('Table: buses and ports of a device', '/security/tables#device-buses'), need('Finding faults in hardware', '/learn/debugging-hardware')],
  setup: ['The board explorer in this app. Its board does not exist, so you can say everything about it.', 'Paper for one register and one policy.', 'No tools and no device.'],
  safety: 'The board is invented. The same list can be made for a device of your own by looking at it without power. Do not connect anything to a device that belongs to somebody else.',
  requirements: ['All 14 parts are visited, and each is asked: can somebody speak with the device here?', 'For every door: what it is, where it is, what it allows today, and how you know.', 'Doors that are needed later are separated from doors that were only needed while building.', 'The policy has one column for each stage of life, and no empty field.', 'For each closed door there is an answer to: “and how do we repair it then?”'],
  architecture: {
    label: 'The microcontroller stands in the middle. Three doors with contacts lead to it, buses run between the chips, and one way goes through the air.',
    nodes: { usb: ['USB connector', 0, 0, 'connection'], uart: ['UART test points, with labels', 0, 1, 'connection'], swd: ['SWD pads', 0, 2, 'connection'], mcu: ['Microcontroller with radio', 1, 1, 'machines'], flash: ['External flash', 2, 0, 'matter'], se: ['Secure element', 2, 1, 'matter'], temp: ['Temperature sensor', 2, 2, 'matter'], air: ['Antenna', 1, 0, 'connection'], button: ['Button', 1, 2, 'matter'] },
    links: ['usb<>mcu', 'uart<>mcu', 'swd<>mcu', 'mcu<>flash', 'mcu<>se', 'mcu<>temp: I2C', 'air<>mcu', 'button>mcu'],
  },
  steps: [
    { title: 'Walk round the board', text: 'Open the board explorer and choose each part in turn. Ask three questions: do signals leave the board here, can signals enter, and does the part answer to somebody it cannot recognise? Voltage regulator, crystal and LED are finished quickly. Write down also what you ruled out, and why.' },
    { title: 'Write the register', text: 'One line for each door. The column “how we know” keeps you honest: seen, read in the documents, or assumed.', output: `No  Door                Allows today                       How we know
1   UART test points    messages, and an open console      explorer: weakness
2   SWD pads            stop, read and change everything   explorer: weakness
3   Flash bus           reading program and settings       explorer: weakness
4   USB connector       power and data; a new program?     explorer: data wires connected
5   Radio, antenna      pairing, data, updates             assumed, to be asked
6   Button              pairs; 10 s deletes all settings   explorer
7   I2C bus             false temperatures                 deduced from the drawing
8   Battery connector   switching off                      seen

Ruled out: regulator, crystal, LED (no information enters), secure element
(its bus is a door, but it only answers with signatures), reed switch
(a magnet from outside can fool it: a question for the threat model).` },
    { title: 'Ask who needs which door, and when', text: 'A door that nobody ever needs is closed for good. One that is needed gets a lock. Go through the life of the device and name real people: the developer at the desk, the tester at the end of the line, the technician at the customer’s, the person who examines returned devices, and whoever finds the sensor in a bin.' },
    { title: 'Write the policy', text: 'This is the finished table. “Asks” means that the device wants proof of identity before it opens, for example a signed answer that is only valid for this one device.', output: `Door        Desk    Factory      Shipped          Repair (returned)      End of life
UART        open    open         off              asks, then messages    off
SWD         open    open         locked           asks, then wipes keys  locked
Flash bus   open    encrypted    encrypted        encrypted              key destroyed
USB         open    open         power only       asks, signed programs  power only
Radio       open    test keys    signed updates   signed updates         unpaired
Button      open    tested       pairs, wipes     as shipped             wipes settings
I2C bus     open    tested       values checked   as shipped             nothing to do
Battery     open    tested       loss reported    as shipped             taken out
Who closes  nobody  last tester  -                repair centre          owner` },
    { title: 'Turn each “locked” into a test', text: 'A policy that nobody checks is a wish. Write for each closed door how the last tester at the factory proves it, and what the tester sees. “SWD: the probe can neither stop the chip nor read its memory.” “UART: no text during the start.” “Flash: the first bytes are not the known beginning of our program.” Devices that fail do not leave the building.' },
    { title: 'Answer the question that will be asked', text: 'Somebody from support will say: then we can never look into a broken device again. The honest answer has two parts. A device can be opened by proof of identity, and then loses its keys, so that it can be examined but no longer be mistaken for a trusted one. And some devices will indeed stay closed. Decide which of both you want before the first complaint arrives.' },
  ],
  explanation: [
    'Maintenance doors are not mistakes. Nobody could build or test a device without them. The mistake is that nobody decided what happens to them afterwards.',
    'Removing the label or the connector only delays somebody for some minutes. A door is closed when the chip itself refuses. The first is tidiness, the second is protection.',
    'Three weaknesses on this board support each other. An encrypted flash helps little if the debug port gives everything from the running chip. That is why the policy treats doors as a group, and why they are closed in the same step.',
  ],
  tests: [
    test('Compare your register with the board explorer.', 'The three planted weaknesses are lines 1 to 3. If you have fewer than eight lines, look again at the parts that belong to the user.'),
    test('Cover the policy, and ask: may a technician at the customer’s read messages?', 'The answer follows from the table: no, the device has to be returned.'),
    test('Read the column “Shipped” from top to bottom.', 'No field says “open”.'),
    test('Ask what somebody learns who finds this sensor in a bin.', 'With the policy: nothing about the network, because settings were wiped and the key was destroyed. Today: program and settings, in readable form.'),
  ],
  result: 'A register with eight doors, a policy for five stages of life, and a list of tests for the end of the production line.',
  report: ['Picture of the board with a number at each door.', 'The register, with a source for each line.', 'The three weaknesses, their effect alone and together.', 'The policy for each stage of life.', 'The factory test for each closed door.', 'What is no longer possible after closing, and who agreed to that.'],
  real: ['On a real board, test points often carry no names, and several look alike. Finding out what they are takes measuring, and is only for your own device.', 'Chips differ in what “locked” means. Some can be opened again by wiping everything, some never. Read it in the datasheet of your chip.', 'The European standard for connected things in the home asks that debug interfaces are disabled or protected, and that unnecessary hardware interfaces are not exposed.', 'Locks of chips have been overcome in laboratories. The policy lowers the risk, and one key for each device keeps the damage small.'],
  checked: 'The register was written for the invented board of the explorer, from its list of parts and its planted weaknesses. The lines marked as assumed or deduced are examples of such marks. Nothing was connected or measured.',
  improvements: ['Add a column with the costs of each lock at the factory, in seconds and cents.', 'Write the message that the device sends to its owner when somebody opens it for repair.', 'Do the same for a device of your own with a published teardown, only from its pictures.', 'Transfer the ways in into the threat model workspace, as entry points.'],
  references: [cite('etsi303645', 'Provisions on debug interfaces and unnecessary physical interfaces (5.6).'), cite('nistIr8259a', 'A basic set of abilities that a connected device should have.'), cite('cweHwView', 'A public list of hardware weaknesses, with debug and test problems as a group of their own.'), cite('nist800193', 'Protecting firmware, and recovering it when protection fails.')],
} satisfies SecurityProject
