import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'testing-hardware',
  intro: {
    what: 'A test is a question with a known answer. You put something in, and compare what comes out with what should come out. Testing a device means asking many such questions, from a single line of code to a finished unit in an oven.',
    why: 'A fault that you find at your desk costs a few minutes. The same fault found by a customer costs a journey, a repair and some trust. Found in ten thousand devices, it can end a company.',
    problem: 'A device that works once, on your table, at 22 degrees, has only shown that it can work. It has not shown that it still works in frost, after a fall, with an almost empty battery, or when the thousandth one is built with parts from another supplier.',
    where: 'On the computer of the programmer, on the bench, in climate chambers and on shakers, and at the end of every production line.',
    engineer: 'No test finds everything, and every test costs something. The skill is to choose, for each possible fault, the earliest and cheapest test that would catch it, and to leave the expensive ones for what only they can show.',
  },
  simple: [
    { type: 'statement', text: 'Think of a bakery. You taste the dough, not only the bread. You bake one loaf before you bake a thousand. And somebody still looks at every loaf before it leaves the shop.' },
    'Those are three different tests. Tasting the dough finds a mistake early, when it is easy to correct. The trial loaf shows whether everything works **together**: the dough, the oven and the time. And the look at every loaf finds the one that fell on the floor, even though the recipe is perfect.',
    'Devices are tested in the same three ways. First the small parts, each by itself. Then the parts together, and in hard conditions. And finally every single unit, briefly, before it is packed.',
    'It matters **what** you test for. The first two ask: “is the design right?” They are done once, thoroughly, on a few units. The last asks: “was this one built correctly?” It is done on every unit and must take seconds.',
    'And a good test tries to break things. Showing that a door opens when you press the button proves little. What if two people press? What if the power fails halfway? What if somebody keeps it pressed for an hour?',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Unit test', body: 'Checks one small piece of code by itself, often on your own computer, in a thousandth of a second.' },
      { name: 'Integration test', body: 'Checks that pieces work together: driver with sensor, device with server.' },
      { name: 'Hardware in the loop', body: 'The real controller is connected to a computer that pretends to be the rest of the world.' },
      { name: 'Environmental test', body: 'Heat, cold, damp, shaking and falling, on purpose and under control.' },
      { name: 'Reliability test', body: 'Finds out how long something lasts, usually by making its life harder and therefore shorter.' },
      { name: 'Manufacturing test', body: 'A quick check of every unit at the end of the line.' },
      { name: 'Regression', body: 'Something that used to work and no longer does, because of a change elsewhere.' },
    ] },
    'The order matters. Many small, fast tests at the bottom, fewer in the middle, and only a handful of slow, expensive ones at the top. If a climate chamber finds a mistake in a calculation, the wrong tool did the job.',
  ],
  inside: [
    'Take a thermostat, and follow one possible fault after another to the place where it should be caught.',
    { type: 'walk', title: 'Which net catches which fish', diagram: {
      label: 'Tests in order of cost: unit test on a computer, integration on the bench, hardware in the loop, climate chamber, long-term test, end of the production line. All report to one record.',
      nodes: { unit: ['Unit test on a PC', 0, 0, 'code'], bench: ['Bench, parts together', 1, 0, 'machines'], hil: ['Simulated house', 2, 0, 'logic'], oven: ['Climate chamber', 2, 1, 'matter'], life: ['Long-term test', 1, 1, 'matter'], line: ['End of the line', 0, 1, 'machines'], record: ['Record', 1, 2, 'connection'] },
      links: ['unit>bench', 'bench>hil', 'hil>oven', 'oven>life', 'life>line', 'line>record', 'life>record'],
    }, steps: [
      { title: 'A wrong sign', body: 'The conversion from raw number to degrees is wrong below zero. A unit test on a PC finds it in a millisecond, with an input that stands for −5 °C.', technical: 'This works only if the calculation does not touch any hardware. Separate it from the code that reads the converter, and it can run anywhere.', at: ['unit'] },
      { title: 'A wrong wire', body: 'The code is right, but the sensor sits at another address. No test on a PC can know that. The first run on real hardware shows it.', at: ['bench'] },
      { title: 'A rare situation', body: 'The heating valve jams, just as the network fails, at three in the morning. You cannot wait for that. A computer pretends to be the house, and plays through dozens of such moments in an afternoon.', technical: 'This is hardware-in-the-loop testing. The controller is real, its sensors and actuators are simulated electrically. Tests can be repeated exactly and run without anybody present.', at: ['hil'] },
      { title: 'A cold cellar', body: 'At −10 °C the display is slow and the clock drifts. Only real cold shows this.', technical: 'Test at the limits of the range that you promise, and a little beyond, to know your margin. Test while the device is working, not only afterwards.', at: ['oven'] },
      { title: 'A tired joint', body: 'After hundreds of changes between warm and cold, a solder joint cracks. In a chamber, this takes weeks and not years.', technical: 'Materials expand by different amounts, and each cycle strains the joint a little. Humidity and a higher temperature speed up other kinds of ageing.', at: ['life'] },
      { title: 'A missing resistor', body: 'The design is perfect, but the machine left out one part on this unit. Every device spends twenty seconds in a test holder at the end of the line. This one is put aside.', technical: 'Spring-loaded pins touch the test points. The holder supplies power, measures currents and voltages, loads the firmware, runs the self-test, writes the serial number and calibrates the sensor.', at: ['line'] },
      { title: 'Remember everything', body: 'Each result is stored with the serial number. If fifty units come back next year, you can look up what they had in common.', at: ['record', 'line', 'life'] },
    ] },
    'No net caught what the others caught. That is the point. Leaving one out does not make the tests cheaper. It moves the fish to the next net, where it costs more.',
  ],
  deep: [
    ...simply(
      'How do you write a good test? Three simple rules help.',
      '**Write down the expected answer first.** If you look at the result and then decide that it seems right, you have not tested anything.',
      '**Test at the edges.** Most faults live at the borders: zero, one, the largest number, the empty list, the last day of February. The middle nearly always works.',
      '**When you find a fault, first write a test that shows it.** Then repair it. The test stays for ever and guards this place. That way the same fault never returns unnoticed.',
      'It is best if the small tests run by themselves, every time somebody changes something. A test that has to be started by hand is soon forgotten.',
      { type: 'expand', title: 'Can I ever say that it has no faults?', text: 'No. A test can show that a fault is there. It cannot show that none is left. What you can say is: we have checked these things, in this range, on this many units, and found nothing. That sentence is honest, and it is worth a lot.' },
    ),
    ...technically(
      'A **unit test** needs code without hardware. This one uses Unity, a small framework in plain C that runs on a PC as well as on an eight-bit chip:',
      { type: 'code', language: 'c', title: 'Testing a conversion at its edges', code: '/* 0.5 V at 0 °C, 10 mV per degree, answer in tenths of a degree */\nint16_t deci_degrees(uint16_t millivolts) {\n    return (int16_t)(millivolts - 500);\n}\n\nvoid test_freezing_point(void) {\n    TEST_ASSERT_EQUAL_INT16(0, deci_degrees(500));\n}\nvoid test_below_zero(void) {\n    TEST_ASSERT_EQUAL_INT16(-50, deci_degrees(450));\n}\nvoid test_broken_wire_is_not_a_temperature(void) {\n    reading_t r = read_checked(fake_adc_returning(0));\n    TEST_ASSERT_FALSE(r.valid);\n}', notes: [
        { line: 3, text: '10 mV are one degree, so 1 mV is a tenth. The result can be negative, so it is kept in a signed type.' },
        { line: 7, text: 'Expected value first, then the call. If it fails, the report says both.' },
        { line: 10, text: 'Below zero is an edge. A version that kept the result in an unsigned 16-bit variable would give 65,486 here.' },
        { line: 13, text: 'The converter is replaced by a stand-in that returns what the test needs. Real hardware could not be broken on command.' },
      ] },
      '**How many units must survive a test?** If you test N units and none fails, you may claim a reliability R with a confidence C, where N follows from this:',
      { type: 'formula', tex: 'N = \\frac{\\ln(1 - C)}{\\ln R}', inputs: [
        { symbol: 'R', name: 'share that should survive', unit: '%', min: 50, max: 99.9, value: 95, step: 0.1 },
        { symbol: 'C', name: 'how sure you want to be', unit: '%', min: 50, max: 99, value: 90, step: 1 },
      ], result: { symbol: 'N', name: 'units to test without a single failure', unit: '', of: (v) => Math.ceil(Math.log(1 - v.C / 100) / Math.log(v.R / 100) - 1e-9) }, say: (v, n) => `If ${n.toLocaleString('en-GB')} ${n === 1 ? 'unit survives' : 'units survive'}, you can say with ${v.C}% confidence that at least ${v.R}% of all units would. ${n > 100 ? 'For so high a claim, engineers usually test fewer units for several lifetimes.' : 'Three good prototypes prove much less than people think.'}` },
      'The formula explains why “we built five and they all work” says little: with 90% confidence it shows only that some 63% would.',
      '**Accelerated ageing.** Many chemical processes run faster when it is warm. The Arrhenius equation describes how much. It is powerful and easily misused: a factor is valid for one kind of failure, and too much heat causes failures that would never happen in real life.',
      '**Failures over a lifetime** often follow a curve like a bathtub. Many early ones from hidden production faults, then a long quiet time, then wear. Running each unit warm for some hours, a burn-in, brings the early ones forward into the factory.',
      '**Coverage in the factory.** An optical inspection finds missing and crooked parts. An electrical test with probes measures values. Boundary scan checks solder joints under chips that nobody can see. A functional test shows that the whole thing works. Each finds faults that the others miss, and the design has to provide for them: test points, a boundary-scan chain, a command that starts the self-test.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Car controllers', body: 'A test bench plays the part of the car. It simulates speeds, broken sensors and icy roads, thousands of cases every night.', to: '/how-things-work/electric-car' },
      { title: 'Smartwatch', body: 'Sweat, salt water, falls and a million presses of the button. Then the seal is checked again.', to: '/how-things-work/smartwatch' },
      { title: 'Smart lock', body: 'What happens when the battery dies with the bolt halfway? A good team asked before the customer did.', to: '/how-things-work/smart-lock' },
      { title: 'Your own project', body: 'Even a small device deserves five unit tests, one long run over a weekend, and a list for the first power-on.', to: '/engineering/projects/digital-thermometer' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A hardware-in-the-loop bench: a test computer runs scripts, simulates sensors and loads, supplies power, and records what the device under test does.',
      nodes: { script: ['Test script', 1, 0, 'code'], plant: ['Simulated world', 0, 0, 'logic'], record: ['Results', 2, 0, 'connection'], power: ['Controlled supply', 0, 2, 'matter'], dut: ['Device under test', 1, 1, 'machines'], load: ['Loads and faults', 2, 1, 'matter'], fake: ['Simulated sensors', 0, 1, 'machines'], net: ['Test network', 2, 2, 'connection'], probe: ['Debug probe', 1, 2, 'code'] },
      links: ['script>plant', 'script>record', 'plant>fake', 'fake>dut', 'power>dut', 'dut>load', 'probe<>dut', 'dut<>net'],
    }, components: [
      { id: 'script', name: 'Test script', purpose: 'Says what happens, and what should follow.', how: 'A list of actions with an expected answer for each. A computer goes through it without getting tired.', technical: 'Keep it with the source code, in the same version. A test that does not fit the firmware is worse than none.', inputs: 'Requirements', outputs: 'Pass or fail', connects: 'Everything on the bench', topic: 'hardware-testing' },
      { id: 'plant', name: 'Simulated world', purpose: 'Behaves like the house, the car or the machine.', how: 'If the controller heats, the simulated room gets warmer, as slowly as a real one.', technical: 'It must run in real time: each step calculated before the controller asks. Start with a simple model and check it against a real measurement.', inputs: 'What the device does', outputs: 'What its sensors should feel', connects: 'Sensors and loads', topic: 'control-systems' },
      { id: 'record', name: 'Results', purpose: 'Keep the evidence.', how: 'Which device, which firmware, which test, which numbers, when.', technical: 'Store measured values, not only pass or fail. A value that slowly moves towards its limit is an early warning.', inputs: 'Measurements', outputs: 'Trends and reports', connects: 'The script', topic: 'hardware-testing' },
      { id: 'power', name: 'Controlled supply', purpose: 'Gives good power, and bad on purpose.', how: 'Slowly falling, briefly interrupted, slightly too high.', technical: 'Cut the power at a random moment during a write to flash, a thousand times. This finds faults that nothing else finds.', inputs: 'Commands', outputs: 'A supply voltage', connects: 'The device', topic: 'power-regulation' },
      { id: 'dut', name: 'Device under test', purpose: 'Is the real thing.', how: 'The same board and firmware that will be sold. It should not notice that it is being tested.', inputs: 'Power, signals, messages', outputs: 'Reactions', connects: 'The bench', topic: 'firmware-architecture' },
      { id: 'load', name: 'Loads and faults', purpose: 'Replace motors and valves, and break things.', how: 'Resistors draw the current. Small relays open a wire or short it.', technical: 'Fault injection for safety: each single fault must lead to a safe state. List them, then try every one.', inputs: 'Outputs of the device', outputs: 'Currents to be measured', connects: 'The device', topic: 'relays-switches' },
      { id: 'fake', name: 'Simulated sensors', purpose: 'Tell the device what it should feel.', how: 'A voltage from a converter, or a small chip that answers like the real sensor.', technical: 'They can also show impossible values, frozen values, and silence.', inputs: 'Values from the simulated world', outputs: 'Electrical signals', connects: 'The device', topic: 'sensor-integration' },
      { id: 'net', name: 'Test network', purpose: 'Is the internet, with bad days.', how: 'Slow, broken off, or full of wrong answers, as the script demands.', inputs: 'Messages', outputs: 'Answers, or none', connects: 'The radio of the device', topic: 'device-to-cloud' },
      { id: 'probe', name: 'Debug probe', purpose: 'Loads firmware and reads what is inside.', how: 'It lets the script look at a variable or a crash report.', technical: 'Use it to load and to read, but not to stop the program during a timing test.', inputs: 'Commands', outputs: 'Memory and state', connects: 'The debug port', topic: 'hardware-debugging' },
    ] },
  ],
  system: [
    'A plan that fits on one page is often enough. For each requirement, name the test, the place and the limit.',
    { type: 'mermaid', label: 'Flow from requirement to unit, integration, simulated and environmental tests, to production test and field data, with a loop back to the requirements.', caption: 'Every test belongs to a requirement. A requirement without a test is a hope.', code: 'flowchart TD\n  R[Requirement: holds the room within 0.5 degrees] --> U[Unit test: calculation, on every change]\n  R --> I[Integration: real sensor and relay, every week]\n  R --> H[Simulated house: hard cases and failures, every night]\n  R --> E[Climate chamber: 0 to 40 degrees, each new design]\n  E --> P[Production: self-test and calibration, every unit]\n  P --> F[Reports from the field]\n  F -->|a new test for every surprise| R' },
    'Some tests are required by law or by customers: that a device does not disturb radios, that it does not catch fire, that it can be recycled. Find out early which apply. Changing a finished design to pass them is the most expensive test of all.',
  ],
  security: [
    'Security can be tested too, and testing itself can open a hole.',
    { type: 'concepts', items: [
      { name: 'Wrong on purpose', body: 'Send the device messages that are too long, too short, out of order or complete nonsense. It must neither crash nor obey.' },
      { name: 'Updates', body: 'Try an unsigned one, an old one, and one that is cut off in the middle. All three must be refused, and the device must still start.' },
      { name: 'The last test', body: 'Test commands, test keys and open debug ports must not leave the factory. The final step at the line checks that they are gone.' },
      { name: 'Keys in the factory', body: 'If each unit receives a key there, protect the station that hands them out. It is the most valuable machine in the building.' },
    ] },
    ...technically('Feeding a parser with millions of random or slightly damaged messages is called fuzzing. Because parsers are pure code, this runs on a PC at full speed, together with tools that report every read beyond the end of a buffer.'),
  ],
  takeaways: [
    'Choose for each possible fault the earliest and cheapest test that would find it.',
    'Unit tests check calculations, integration checks connections, simulation checks rare situations, chambers check the environment.',
    'Design tests ask whether the design is right. Production tests ask whether this unit was built correctly.',
    'Write down the expected result first, and test at the edges.',
    'A few units that survive prove less than they seem to.',
    'For every fault that escaped, add a test. And make sure that no test door stays open.',
  ],
  check: { questions: [
    ask('cheapest', 'choice', 'A calculation gives wrong results for negative temperatures. Which test should have found it?',
      wrong('The climate chamber', 'It would find it, but days later and at great cost.'),
      right('A unit test on a computer', 'The calculation needs no hardware. One test value below zero is enough.'),
      wrong('The test at the end of the line', 'There, the design should be proven long ago. That test looks for faults in the single unit.')),
    ask('line', 'scenario', 'One in two hundred units leaves the factory with a loose connector. The design has passed all tests. What is missing?',
      wrong('A longer test in the climate chamber with ten units', 'It checks the design. A mistake in assembly may not be among these ten.'),
      right('A quick functional test of every unit, perhaps with a little shaking', 'Assembly faults are different in each unit, so each unit must be checked.'),
      wrong('More unit tests of the software', 'They cannot see a connector.')),
    ask('hil', 'choice', 'What is real and what is simulated in a hardware-in-the-loop test?',
      right('The controller is real, the world around it is simulated', 'So you can play through dangerous and rare situations safely and repeat them exactly.'),
      wrong('Everything is simulated', 'That is a simulation of the model or the software, an earlier step.'),
      wrong('The world is real, the controller is simulated', 'That is also done, to try out ideas quickly, but it has another name: rapid prototyping.')),
    ponder('five', 'concept', 'Why do five working prototypes not prove that a product is reliable?', 'With five units and no failure, you can only say, with 90 per cent confidence, that at least about 63 per cent of all units would survive the same test. The five may also come from the same batch, be assembled with special care, and have been used gently. Later units will have other batches, other hands and harder lives. That is why larger numbers, longer times and accelerated tests are needed.'),
    ponder('plan', 'practice', 'Write a small test plan for a bicycle light: one unit test, one integration test, one environmental test and one production test.', 'Unit test: the function that chooses the mode after a button press goes through all modes and back to off, also after 1,000 presses. Integration: press the real button and measure the LED current in each mode. Environment: spray with water, then shake for an hour at minus ten degrees, with the light on. Production: in ten seconds, measure the current when off, the current when on, and the brightness of every unit.'),
  ] },
  related: [
    { label: 'Debugging hardware', to: '/learn/debugging-hardware', why: 'What to do when a test fails.' },
    { label: 'The engineering lifecycle', to: '/engineering/lifecycle', why: 'Where testing sits between assembly and deployment.' },
    { label: 'Update without risk', to: '/lab/hardware-security/firmware-update', why: 'Try to break an update, on a made-up device.' },
  ],
  references: [
    cite('unityTest', 'A test framework in plain C for small chips and computers.'),
    cite('hil', 'How a real controller is tested against a simulated world.'),
    cite('idfTests', 'Unit tests on the chip and on a computer, with stand-ins for hardware.'),
    cite('jtagIntro', 'Boundary scan for testing assembled boards.'),
  ],
} satisfies Lesson
