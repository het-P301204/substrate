import { cite } from '@/content/sources'
import { need, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'review-a-board',
  objective: 'Review the design of an invented board before it is made. Seven weak points are hidden in one page of design notes. Find them, say what each could lead to, and propose the cheapest change.',
  prerequisites: [need('Designing secure hardware', '/learn/designing-secure-hardware'), need('How boards are laid out', '/learn/pcb-layout'), need('Reading a board you have never seen', '/learn/hardware-reverse-engineering'), need('Protecting a circuit', '/learn/protecting-a-circuit'), need('Drawing: the board explorer', '/visualizations/board-explorer')],
  setup: ['The design notes on this page, printed or copied.', 'A pen, and one hour without interruption.', 'The board explorer, to see what such parts look like on a board.'],
  safety: 'Drives for doors and gates can injure people. This is an exercise on paper, and no plan to build from.',
  requirements: ['Each finding names the line of the notes it comes from.', 'Each says what could happen, to whom, and what is needed for it.', 'Each has a proposal and a rough price: a line in the drawing, a part for some cents, or a new design.', 'At least one finding is about safety, and not about an attacker.', 'You also write down two things that are good, and should stay.'],
  architecture: {
    label: 'An invented garage door opener. Outside the garage are a wall button and a radio remote control. Inside are the controller, the relay and the motor.',
    nodes: { wall: ['Wall button, outside', 0, 0, 'matter'], remote: ['Remote control', 0, 1, 'connection'], usb: ['USB socket at the edge', 0, 2, 'connection'], mcu: ['Microcontroller', 1, 1, 'code'], flash: ['External flash', 1, 0, 'matter'], debug: ['Debug header', 1, 2, 'connection'], relay: ['Relay and driver', 2, 1, 'machines'], end: ['Switch “door closed”', 2, 0, 'matter'], motor: ['Motor', 3, 1, 'machines'] },
    links: ['wall>mcu', 'remote>mcu', 'usb<>mcu', 'flash<>mcu', 'debug<>mcu', 'mcu>relay', 'relay>motor', 'end>mcu'],
  },
  steps: [
    { title: 'Read the design notes twice', text: 'The first time only to understand what the board does. The second time with a pen. The seven weak points are ordinary: nobody was careless, and everything works on the desk.', output: `GD-1, design notes, version 0.8

 1  Microcontroller M1 with built-in radio, clocked by a 40 MHz crystal.
 2  Program and settings lie in the external flash F1, 4 MB, in plain form.
 3  The settings hold the key that all remote controls of a customer share.
 4  M1 has 128 kB of protected storage. It is not used yet.
 5  Debug header J1, 10 pins, fitted on all boards. "Needed for service."
 6  USB socket at the edge of the board, reachable through a slot in the case.
    Power, and update of the program over the start-up loader of the chip.
 7  Wall button: 5 m of cable from outside, directly to pin P4 of M1.
 8  P4 is also read at power-on: low means "start the loader".
 9  Relay driver Q1 is switched by pin P7. The pin floats until the program runs.
10  Switch S1 reports "door closed". Closed contact = door is closed.
11  A watchdog restarts M1 if the program stops answering.
12  The motor stops at a current limit, set by a resistor, without the program.
13  All unused pins are set to outputs.` },
    { title: 'Look first at what is reachable', text: 'Draw a line round everything that a person can touch without opening the garage: the wall button and its cable. Then round everything reachable from inside with the case closed: the USB socket. Then the rest. Every note that crosses the first line deserves the most time.' },
    { title: 'Write your findings, then compare', text: 'Do not scroll on before you have at least five.', output: `No  Notes   Weak point                          What can happen
1   7       5 m of cable without protection     lightning nearby or a spark destroys M1
2   7, 8    The outside button chooses the      power failure while the button is held:
            start mode                          the board waits for a program, no door
3   9       The relay pin floats at the start   the door may move at every power-on
4   10      A cut wire looks like "open"        the program never sees "closed"; it may
                                                move a closed door, or report nonsense
5   2, 3, 4 Shared key in plain form, although  whoever reads one flash chip has the key
            protected storage is there          of all remote controls of this customer
6   5       Debug header on every board         everybody inside with the case open has
                                                the program, the key and full control
7   6       Program can be exchanged through a  a visitor with five minutes puts a program
            slot, without any check             of their own into the opener` },
    { title: 'Propose the cheapest change for each', text: 'Now, before anything is made, most changes cost a line in the drawing. The same changes after ten thousand boards cost a recall.', output: `No  Change                                                        Price now
1   Series resistor and protection diode at the plug              a few cents
2   Another pin for the button; P4 stays inside, with a resistor  one line
3   Resistor that holds the relay off until the program runs      under a cent
4   A switch with two contacts, or a resistor at the switch,      some cents
    at the far end of the cable, so that open, closed and
    "cable broken" are three values
5   Key into the protected storage of M1; one key for each        work, no part
    remote control, so that one can be removed
6   Pads in place of the header, and the port locked at the       cheaper than before
    end of the factory test
7   Start-up loader accepts signed programs only                  work at the factory` },
    { title: 'Sort by harm, not by cleverness', text: 'Number 3 comes first. It needs no attacker, it happens after every power cut, and a moving door can hurt somebody. Then 7 and 6 together, because each makes the other worthless if it stays. The key follows, then 2, 4 and 1. Is your order different? Write down the reason. A review is a conversation, and the order is the part that people argue about.' },
    { title: 'Write down what is good', text: 'Notes 11 and 12 should be praised. The current limit works without a program, so no mistake in the software can crush anybody with full force. The watchdog brings a stopped program back. If a review only lists faults, the next designer removes good things to save money, because nobody said that they matter.' },
  ],
  explanation: [
    'Most weak points stand between two notes. Note 7 is harmless, and so is note 8. Together they let a button in the street decide how the computer starts. That is why a review reads the whole page, and not each line for itself.',
    'A signal should fail towards the safe side. A broken wire, a floating pin and an empty battery are all inputs that will come one day. Ask of each one what the device then believes.',
    'Security and safety meet on the same board. A strong signature on the program does not stop a relay that clicks at power-on, and a resistor does not stop a foreign program. The board needs both.',
  ],
  tests: [
    test('Count your findings.', 'Five or more of the seven is good for a first review. The one most often missed is number 2.'),
    test('For each finding, name the note.', 'Every one points to a line. A finding without a place cannot be repaired.'),
    test('Apply your changes to the notes, and review again.', 'No new weak point appears. Check note 13: is the pin that is now free still set to a safe state?'),
    test('Ask of the changed board: what does the door do in the first second after power returns?', 'Nothing, whatever the program does.'),
  ],
  result: 'A review with seven findings, each with place, effect, price and rank, and a corrected version of the design notes.',
  report: ['Name and version of the reviewed design, date, and who took part.', 'What is reachable from where, as a small drawing.', 'Findings in the order of harm, each with its notes, effect and proposal.', 'What is good and must stay.', 'The corrected notes, version 0.9.', 'Questions that the designers have to answer.'],
  real: ['A real review has the schematic and the layout. Then you also find test points, long lines, missing separations and parts that are no longer made.', 'Door drives fall under safety rules with tests by others. A review for security comes in addition.', 'There are more than seven things to say about this board. For example, nobody has written how a genuine command from the remote control differs from a recorded one.', 'Reviews are cheap at version 0.8, and unpopular at version 1.0. The date matters more than the method.'],
  checked: 'A worked example on paper. The notes, the board and the prices in words are invented. The seven findings were checked against the notes line by line. Nothing was built.',
  improvements: ['Write an eighth weak point into the notes, and give them to a friend.', 'Answer the question about recorded commands. The experiment “Prove who you are” helps.', 'Turn your findings into a list of questions that fits on one page, for the next board.', 'Review the invented door sensor of the board explorer in the same way.'],
  references: [cite('esdLayout', 'Where protection against sparks belongs on a board.'), cite('etsi303645', 'Debug interfaces, stored secrets and signed updates in devices for the home.'), cite('cweHwView', 'Known kinds of weaknesses in hardware, as a list to ask along.'), cite('psaCertified', 'A framework that goes from threats to a tested device.')],
} satisfies SecurityProject
