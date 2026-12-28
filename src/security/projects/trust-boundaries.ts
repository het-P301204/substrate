import { cite } from '@/content/sources'
import { need, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'trust-boundaries',
  objective: 'Take a device with six parts, find out which part believes which, draw the lines at which trust changes, and put exactly one check on every line that needs one.',
  prerequisites: [need('Threat modelling', '/learn/threat-modelling'), need('Roots of trust', '/learn/roots-of-trust'), need('Experiment: model the threats to a sensor', '/lab/defence/model-a-sensor'), need('Table: chips that keep keys', '/security/tables#trusted-chips'), need('How messages pass between chips', '/visualizations/serial-buses')],
  setup: ['Paper, and a pen in a second colour for the lines of trust.', 'Later the threat model workspace, to keep the result.', 'The device, invented: a valve that closes the water when a sensor feels a leak, and that can be closed from a phone.'],
  safety: 'Nothing is built here. A real valve in a real pipe can do harm when it closes at the wrong moment, so experiments belong on paper first.',
  requirements: ['Every arrow in the drawing has an answer to: what does the receiver believe, and why?', 'Each line of trust has a name, and one check that stands on it.', 'The check happens on the side that would suffer.', 'There is an answer for the case that a check fails: what does the device do then?', 'Safety works without the network: a leak closes the valve even if everything else is silent.'],
  architecture: {
    label: 'The main controller in the middle. Sensor and valve on one side, radio, flash and secure element on the other. The world begins behind the radio.',
    nodes: { sensor: ['Leak sensor on a cable', 0, 0, 'matter'], valve: ['Valve controller with motor', 0, 1, 'machines'], main: ['Main controller', 1, 0, 'code'], flash: ['Flash with the program', 1, 1, 'matter'], radio: ['Radio chip, own firmware', 2, 0, 'connection'], se: ['Secure element', 2, 1, 'logic'], world: ['Wi-Fi, cloud, phone', 3, 0, 'connection'] },
    links: ['sensor>main: wet or dry', 'main>valve: close, open', 'flash>main: program', 'main<>radio: messages', 'main<>se: “sign this”', 'radio<>world'],
    frames: [{ name: 'Inside the case', from: [0, 0], to: [2, 1] }],
  },
  steps: [
    { title: 'Ask each arrow what is believed', text: 'Begin on the left. The main controller hears “dry” and believes it. Why? Because the cable is short? Because nobody would do that? Write down the true reason, even if it is embarrassing. Do it for all six arrows before you compare.', output: `Who believes      Whom, what               Reason today               Good enough?
Main controller   sensor: "dry"            it is the only one         no: a cut cable is dry too
Valve controller  main: "open"             same board                 only with a limit
Main controller   flash: this program      it lies there              no: flash can be exchanged
Main controller   radio: "from the cloud"  the radio says so          no: the radio has met strangers
Main controller   secure element: "signed" chip answers on the bus    yes, if a server checks it
Cloud             device: "I am valve 17"  it knows the number        no: a number is no proof` },
    { title: 'Draw the lines', text: 'A line of trust runs wherever the reason changes. The case is one line, and people stop there too often. Look at the radio chip: it stands inside the case, but it reads every message that a stranger sends, and its firmware comes from another company. So the second line runs between radio and main controller, in the middle of the board.' },
    { title: 'Put one check on each line', text: 'This is the finished answer. Compare the last column with yours: what happens when the check says no?', output: `Line                      Check, and where               If it fails
A  world | radio          encrypted Wi-Fi, at the radio  no connection, the valve works on
B  radio | main           signature, counter and end     message ignored, counted,
                          time of each command, at the   reported after ten
                          main controller
C  flash | main           signature of the program, at   old version starts, or
                          every start, in ROM            valve closes and stays
D  sensor | main          resistor at the far end, in    "cable broken" counts as wet
                          the sensor: a cut cable is
                          not the same as dry
E  main | valve           hardware limit: a wet sensor   closes, whatever the
                          closes, without any program    program says
F  device | cloud         signature by the secure        cloud ignores the message
                          element, at the cloud` },
    { title: 'Find the check that is too much', text: 'More checks are not better. Somebody proposes to encrypt the bus between main controller and secure element as well. Ask what it would stop: a person with the case open and wires on the board. This person can turn the valve by hand. The proposal costs work and stops nobody who matters here. For a payment terminal the answer would be different. Write one sentence for each check that you refuse.' },
    { title: 'Play three attackers through', text: 'Walk through your drawing three times. **A neighbour within reach of the Wi-Fi** is stopped at A, or at the latest at B. **Somebody who has taken over the radio chip** sits behind A, and can only send commands that fail at B, or keep silent. **Somebody with a new flash chip and a soldering iron** fails at C. If one of them passes two lines without a check, a line is missing.' },
    { title: 'Enter it in the workspace', text: 'Open the threat model workspace, and enter six parts, six lines and the checks. For each line write one threat that remains although the check works. For B it is delay. A genuine “open” is held back and delivered an hour later. The counter does not notice, because the valve has never seen this message. Only the end time does, and within that time the delay still works. How long should it be, and where does the valve get its clock?' },
  ],
  explanation: [
    'Trust is a decision, and usually nobody made it. Two chips on one board believe each other because it was convenient. The drawing makes such decisions visible, and only then can they be judged.',
    'The check belongs to the side that would suffer. If the radio promises that it has checked everything, the main controller knows nothing at all. It only knows that the radio says so.',
    'Line E is the most important, although it has nothing to do with attackers. The wet sensor closes the valve through a simple circuit. Whatever goes wrong in the program, in the radio or in the cloud, the kitchen stays dry. Safety should never depend on a chain of trust.',
  ],
  tests: [
    test('Cut the sensor cable, on paper.', 'The device reports a broken cable and treats it as wet. If your drawing says “dry”, line D has no check.'),
    test('Let the radio chip send “open” a thousand times.', 'Every message fails at B, and the device reports it. The valve does not move.'),
    test('Switch the internet off, and spill water.', 'The valve closes. No line on the way needs a network.'),
    test('Ask for each check: which side does it?', 'It is always the receiver of the message.'),
  ],
  result: 'One drawing with six lines of trust, a check on each, and a short list of checks that you decided against.',
  report: ['What the device does, and what must never happen.', 'The drawing with parts, arrows and lines of trust.', 'The table of beliefs before the review.', 'The table of checks, with the behaviour when one fails.', 'Checks that were refused, each with a reason.', 'What remains, and who has accepted it.'],
  real: ['Many products put radio and main program on the same chip. Then line B runs inside the chip, and only its hardware can guard it. Look for the words “trusted execution” in its documents.', 'A real safety device follows standards of its own, and is tested by others. This page does not replace that.', 'Lines move. An update adds a function for guests, and suddenly there is a line through the app. Draw again whenever something is added.'],
  checked: 'A worked example on paper for an invented device. The three attackers were played through on the drawing. Nothing was built.',
  improvements: ['Add a second phone that may only read. Where does the new line run?', 'Replace the leak sensor on a cable by one with a radio, and find out what has to be added.', 'Draw the lines of trust for a device that you know well, such as your router.', 'Mark each check with the date on which somebody last tested it.'],
  references: [cite('owaspThreat', 'Threat modelling step by step, with trust boundaries in the drawing.'), cite('stride', 'Six kinds of threats to ask for at each line.'), cite('threatManifesto', 'What good threat modelling values, and what it avoids.'), cite('saltzer', 'Principles of protection from 1975 that still hold, such as asking at every access.')],
} satisfies SecurityProject
