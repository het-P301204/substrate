import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'kirchhoff-laws',
  intro: {
    what: 'Two short rules. At any joint in a circuit, what flows in must flow out. Around any loop, the voltages gained and lost add up to zero. With these and Ohm’s law you can work out every current and voltage in a circuit.',
    why: 'Ohm’s law describes one resistor. Real circuits have several paths, several parts and sometimes several batteries. You need a rule for the joints and a rule for the loops.',
    problem: 'Guessing works for two resistors. With three branches and two supplies, intuition fails, and even the direction of a current can surprise you. A method that always works is worth more than talent.',
    where: 'On paper, before a board is ordered. In every circuit simulator, which does nothing but apply these rules thousands of times. And at the bench, where a sum that does not come out right points to the fault.',
    engineer: 'These laws are how you check. If the measured currents at a joint do not add up, there is a path you have not drawn, and that path is usually the bug.',
  },
  simple: [
    { type: 'statement', text: 'Water in pipes, and a walk in the hills. That is all you need for both laws.' },
    '**The first law is about joints.** Where one pipe splits into two, the water that arrives must leave. It cannot pile up, and it cannot vanish. If 60 litres a minute arrive and 36 go left, then 24 go right. Electric charge behaves the same way. At every joint, the currents coming in equal the currents going out.',
    '**The second law is about loops.** Go for a walk in the hills and return to where you started. However you went, you have climbed exactly as much as you have come down. Voltage is like height. A battery lifts you up, and every part you pass through takes you down a bit. Back at the start, the ups and downs must cancel.',
    'That sounds almost too obvious to be useful. The power comes from using both at once. The loops tell you how the voltage is shared, the joints tell you how the current is shared, and there is only one set of numbers that satisfies both.',
    'And it works in reverse. If you measure a circuit and the numbers do **not** add up, nature has not made a mistake. You have missed a path, or a part is not what its label says.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Node', body: 'A place where parts are joined. Everything connected by plain wire is one node, however far it stretches, because it is all at the same voltage.' },
      { name: 'Branch', body: 'The way from one node to another through one part. All of a branch carries one current.' },
      { name: 'Loop', body: 'Any round trip through the circuit that ends where it began.' },
      { name: 'Current law', body: 'At every node, currents in and currents out are equal. Charge is not made, lost or stored there.', term: 'current' },
      { name: 'Voltage law', body: 'Around every loop, the rises and the drops cancel.', term: 'voltage' },
      { name: 'Reference', body: 'One node that you call zero volts. All other voltages are measured from it. It is usually drawn as ground.' },
    ] },
    'Here is a small circuit to carry through the lesson. A 12 volt battery feeds an 80 ohm resistor. After it, the path splits into two branches, one of 200 ohms and one of 300 ohms, which meet again and return to the battery.',
    'The two branches side by side act like a single resistor of 120 ohms. With the 80 in front that makes 200 ohms in all, so the battery supplies 12 / 200 = 0.06 amps, or 60 milliamps. The first resistor takes 80 × 0.06 = 4.8 volts. That leaves 7.2 volts for the branches: 36 milliamps through the one, 24 through the other.',
    'Now check. **Joint:** 36 + 24 = 60. **Loop:** 12 up, 4.8 down, 7.2 down, back to zero. Both laws hold, so the answer is right. Get into the habit of this last line. It takes ten seconds and catches most mistakes.',
  ],
  inside: [
    'Two supplies in one circuit are where guessing ends. Here a 12 volt and a 5 volt source feed the same load, each through 100 ohms. How much does each deliver?',
    { type: 'walk', title: 'Two sources, one load', diagram: {
      label: 'A 12 volt source and a 5 volt source each lead through a 100 ohm resistor to a shared joint, from which a 200 ohm load leads to ground.',
      nodes: { v1: ['12 V source', 0, 0, 'matter'], r1: ['100 Ω', 1, 0, 'matter'], node: ['Joint', 1, 1, 'connection'], r2: ['100 Ω, second', 1, 2, 'matter'], v2: ['5 V source', 0, 2, 'matter'], load: ['Load, 200 Ω', 2, 1, 'machines'], ground: ['Ground', 2, 2] },
      links: ['v1>r1', 'r1>node: 52 mA', 'node>r2: 18 mA', 'r2>v2', 'node>load: 34 mA', 'load>ground'],
    }, steps: [
      { title: 'Name what you do not know', body: 'Everything hangs on one number: the voltage at the joint. Call it V. Ground is zero.', technical: 'This is **nodal analysis**. One unknown voltage for each node except the reference, and one equation for each.', at: ['node', 'ground'] },
      { title: 'Write each current', body: 'Ohm’s law gives them. From the first source comes (12 − V) / 100. From the second (5 − V) / 100. Into the load goes V / 200.', technical: 'Write every current with a chosen direction, even if you are unsure. A wrong guess shows up as a minus sign, not as a wrong answer.', at: ['r1', 'r2', 'load'] },
      { title: 'Use the joint', body: 'What comes in must go out: (12 − V) / 100 + (5 − V) / 100 = V / 200. One equation, one unknown. V is 6.8 volts.', technical: 'In general V = (V₁/R₁ + V₂/R₂) / (1/R₁ + 1/R₂ + 1/R₃). It is a weighted average of the sources, in which the load pulls towards zero.', at: ['node', 'r1', 'r2', 'load'] },
      { title: 'Go back to the currents', body: '12 volts minus 6.8, over 100 ohms, is 52 milliamps. The load takes 34. And the second source: 5 minus 6.8 is **minus** 1.8, so minus 18 milliamps.', at: ['v1', 'r1', 'load'] },
      { title: 'Read the minus sign', body: 'The 5 volt source is not helping. Current flows **into** it. If it is a battery, it is being charged. If it is a small regulator, it may not like that at all.', technical: 'Most linear regulators can only supply current, not absorb it. Their output is pushed up instead, and everything else on that supply sees too much voltage.', at: ['r2', 'v2'] },
      { title: 'Check', body: 'Joint: 52 in, 34 and 18 out. First loop: 12 − 5.2 − 6.8 = 0. Second loop: 5 + 1.8 − 6.8 = 0. Done.', at: ['node', 'v1', 'v2', 'load'] },
    ] },
    'Did you expect a supply to be fed backwards? Hardly anyone does the first time. That is the reason for a method.',
  ],
  deep: [
    ...simply(
      'There is a recipe for any circuit, however tangled:',
      { type: 'concepts', items: [
        { name: '1. Mark the nodes', body: 'Go over each piece of plain wire with one colour. Every colour is one voltage.' },
        { name: '2. Choose zero', body: 'Usually the minus of the battery.' },
        { name: '3. Write one line for each other node', body: 'Currents in equal currents out, with Ohm’s law for each resistor.' },
        { name: '4. Solve, then check a loop', body: 'Use a loop you have not used yet. If it closes, you are done.' },
      ] },
      'Often you can shorten it. Parts in a row carry the same current, and parts side by side have the same voltage, so you can replace them by one before you start.',
      { type: 'expand', title: 'What about a wire? Does it really use no voltage?', text: 'A real wire has a little resistance. A metre of ordinary hook-up wire has a few hundredths of an ohm. At milliamps you will never notice. At 10 amps those hundredths cost tenths of a volt, and a long thin cable to a motor can lose a volt or more. Then you draw the wire as a small resistor, and the laws work again.' },
    ),
    ...technically(
      'The equation from the walk, to play with. Watch the sign of the second current as you change the load.',
      { type: 'formula', tex: 'V = \\frac{V_1/R_1 + V_2/R_2}{1/R_1 + 1/R_2 + 1/R_3}', inputs: [
        { symbol: 'V_1', name: 'first source', unit: 'V', min: 0, max: 24, step: 0.5, value: 12 },
        { symbol: 'R_1', name: 'resistance from the first source', unit: 'Ω', min: 1, max: 10000, value: 100, log: true },
        { symbol: 'V_2', name: 'second source', unit: 'V', min: 0, max: 24, step: 0.5, value: 5 },
        { symbol: 'R_2', name: 'resistance from the second source', unit: 'Ω', min: 1, max: 10000, value: 100, log: true },
        { symbol: 'R_3', name: 'load', unit: 'Ω', min: 1, max: 100000, value: 200, log: true },
      ], result: { symbol: 'V', name: 'voltage at the joint', unit: 'V', of: (v) => (v.V_1 / v.R_1 + v.V_2 / v.R_2) / (1 / v.R_1 + 1 / v.R_2 + 1 / v.R_3) }, say: (v, x) => { const a = ((v.V_1 - x) / v.R_1) * 1000, b = ((v.V_2 - x) / v.R_2) * 1000; return `The first source gives ${a.toFixed(1)} mA, the second ${b.toFixed(1)} mA, and the load takes ${((x / v.R_3) * 1000).toFixed(1)} mA. ${a < -0.05 || b < -0.05 ? 'A minus sign means that current flows into that source.' : 'Both help.'}` } },
      'Written for all nodes at once, this becomes a matrix equation **G v = i**. G holds the conductances: on the diagonal the sum of everything connected to a node, and off the diagonal minus the conductance between two nodes. A circuit simulator builds this matrix and solves it. For diodes and transistors it replaces each by its tangent and repeats until nothing changes. For capacitors and coils it does so again at each small step in time. The circuit lab in this app works exactly like that.',
      'The dual method uses loops. Choose a circulating current in each window of the circuit and write the voltage law for each. Take whichever gives fewer equations.',
      { type: 'expand', title: 'Thévenin: one source and one resistor', text: 'Seen from two terminals, any network of sources and resistors behaves like a single voltage source with a single series resistor. Measure the open voltage, then the current through a known load, and you have both. In the walk above, the two sources without the load look like 8.5 V behind 50 Ω. Connect 200 Ω and you get 8.5 × 200 / 250 = 6.8 V, as before. This is the quickest way to see what a load will do to a measurement or a divider.' },
      { type: 'note', title: 'When the laws need care', text: 'They assume that the circuit is small compared with the wavelength of its signals, and that no changing magnetic field passes through the loop. At high speed charge does pile up for a moment, in what is called stray capacitance, and loops pick up voltage from their surroundings. You keep the laws and add small capacitors and coils to the drawing, until it describes what is really there.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'House wiring', body: 'The switch that trips when you touch a live wire uses the current law. It compares the current that leaves with the current that returns. If about 30 milliamps are missing, they are flowing through something that is not the circuit, perhaps you.' },
      { title: 'Laptop', body: 'Its charging circuit measures the current from the adapter and the current into the battery. The difference is what the computer is using at this moment.', to: '/how-things-work/laptop' },
      { title: 'Phone battery gauge', body: 'It adds up the current that flows in and out over days. What went in and did not come out must still be there.', to: '/how-things-work/smartphone' },
      { title: 'A voltage monitor', body: 'Two resistors and a microcontroller read a 12 volt battery. The loop law gives the values, and the joint law shows the error that the measurement itself adds.', to: '/engineering/projects/voltage-monitor' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The example circuit: a battery, a first resistor, a joint, two branches and a return path that is the reference.',
      nodes: { battery: ['12 V battery', 0, 1, 'matter'], first: ['80 Ω resistor', 1, 0, 'matter'], node: ['Joint', 2, 0, 'connection'], left: ['200 Ω branch', 1, 1, 'matter'], right: ['300 Ω branch', 2, 1, 'matter'], ground: ['Reference, 0 V', 1, 2] },
      links: ['battery>first: 60 mA', 'first>node', 'node>left: 36 mA', 'node>right: 24 mA', 'left>ground', 'right>ground', 'ground>battery: 60 mA'],
    }, components: [
      { id: 'battery', name: 'Battery', purpose: 'Lifts the charge up by 12 volts.', how: 'The only rise in both loops. Whatever it gives must be used up on the way round.', technical: 'A real battery has internal resistance. Draw it as one more small resistor in series, and its voltage sags under load just as it does in reality.', inputs: 'Current at minus', outputs: 'Current at plus', connects: 'The first resistor and the reference', common: 'Anything from a coin cell to a car battery', topic: 'voltage-current-resistance' },
      { id: 'first', name: 'First resistor', purpose: 'Carries the whole current.', how: 'It is in series with everything else, so all 60 milliamps pass through it, and it takes 4.8 volts.', inputs: '60 mA', outputs: 'The same 60 mA', connects: 'Battery and joint', common: 'In real life often a cable or a fuse', topic: 'series-parallel' },
      { id: 'node', name: 'Joint', purpose: 'Splits the current.', how: 'It sits at 7.2 volts. Nothing is stored here, so the sum of the branches is what came in.', technical: 'The current divides in inverse proportion to the resistance: 60 × 300 / 500 = 36 mA into the 200 Ω branch.', inputs: '60 mA', outputs: '36 mA and 24 mA', connects: 'Three parts', common: 'On a board, a whole area of copper', topic: 'circuit-analysis' },
      { id: 'left', name: '200 ohm branch', purpose: 'The easier way.', how: 'Less resistance, so more current: 7.2 / 200 is 36 milliamps.', inputs: '7.2 V across it', outputs: '36 mA', connects: 'Joint and reference', topic: 'ohms-law' },
      { id: 'right', name: '300 ohm branch', purpose: 'The harder way.', how: 'The same voltage and more resistance: 24 milliamps. Not zero. Current takes every path, not only the easiest.', inputs: '7.2 V across it', outputs: '24 mA', connects: 'Joint and reference', topic: 'ohms-law' },
      { id: 'ground', name: 'Reference', purpose: 'The place from which voltages are counted.', how: 'Called zero because you say so. The currents meet again here and go back to the battery.', technical: 'Choosing another reference shifts all voltages by the same amount and changes no current.', inputs: '36 mA and 24 mA', outputs: '60 mA', connects: 'Everything that returns', common: 'Usually the minus side, drawn as ground', topic: 'circuit-protection' },
    ] },
  ],
  system: [
    'The laws turn into a way of finding faults. You know what the numbers should be, so each measurement either confirms a part of the circuit or accuses it.',
    { type: 'mermaid', code: 'flowchart TD\n  A[Calculate the voltage at each node] --> B[Measure the same nodes]\n  B --> C{Do they agree?}\n  C -- yes --> D[The fault is elsewhere]\n  C -- no --> E[Add up the drops around that loop]\n  E --> F{Do they reach the supply?}\n  F -- no --> G[Something in the loop was not measured: a bad joint or a wire]\n  F -- yes --> H[Compare the currents at the joint]\n  H --> I[Missing current shows a path that is not in the drawing]', label: 'A flowchart for finding a fault by comparing calculated and measured voltages and currents', caption: 'Work from the drawing to the board, never the other way round.' },
    'In the example circuit, suppose you measure 9 volts at the joint instead of 7.2. Then only 3 volts are left across the first resistor, so 37.5 milliamps flow, not 60. A branch of 200 ohms would take 45 at 9 volts, which is already too much. The 300 ohm branch alone takes 30. Neither fits exactly, but 9 volts over 37.5 milliamps is 240 ohms. Something has changed its value, and you know in which half of the circuit to look.',
  ],
  security: [
    'A sum that does not close is a warning. Good systems listen to it.',
    { type: 'concepts', items: [
      { name: 'Leakage through people', body: 'A residual-current device switches off when the outgoing and the returning current differ. It is the most direct use of the current law, and it saves lives.' },
      { name: 'Worst case, not typical case', body: 'Resistors are allowed to differ from their label, common ones by 1 or 5 percent. Work a safety limit through with every part at its worst end. The loop still has to close there.' },
      { name: 'Hidden branches', body: 'An electricity meter that is bypassed, or a chip soldered to a board as an implant, draws current that the design does not explain. Comparing totals finds it.' },
      { name: 'Feeding backwards', body: 'A device that is switched off can be powered through its signal wires, because current finds a way into the supply through the inputs of a chip. It then behaves strangely and may be damaged.' },
    ] },
  ],
  takeaways: [
    'Currents into a joint equal the currents out of it.',
    'Around any loop, the voltage rises and drops add up to zero.',
    'Name the unknown voltages, write one equation for each joint, solve, and check a loop.',
    'A minus sign means that the current flows the other way. It is information, not an error.',
    'When measured numbers do not add up, there is a path or a part that you have not drawn.',
  ],
  check: { questions: [
    ask('joint', 'choice', 'Three wires meet. One brings 2 A, another brings 0.5 A. What does the third do?',
      right('It carries 2.5 A away', 'Nothing can pile up at a joint, so what comes in must go out.'),
      wrong('It carries 1.5 A away', 'Both currents flow in, so they add. You would subtract if one of them flowed out.'),
      wrong('You need the resistance to know', 'Not at all. The current law does not care what the parts are.')),
    ask('loop', 'choice', 'A 9 V battery feeds three parts in a row. Two of them take 2 V and 3.5 V. What is left for the third?',
      wrong('9 V, because each part gets the full voltage', 'That is true for parts side by side, not in a row.'),
      right('3.5 V', 'The drops must add up to the 9 volts of the battery: 9 − 2 − 3.5.'),
      wrong('Nothing, it is at the end', 'Voltage is not used up in order. All parts of the loop share it at once.')),
    ask('sags', 'scenario', 'An LED strip gets 12 V at the supply, but you measure only 10.8 V at the strip, 5 metres away. The current is 2 A. What does the loop law tell you?',
      wrong('The supply is broken', 'It delivers its 12 volts. They are lost on the way.'),
      wrong('The meter must be wrong', 'It could be, but the loop law gives you a simpler explanation first.'),
      right('The cable takes 1.2 V, so it has 0.6 ohms in all', 'The missing voltage must be across the wires, there and back. Thicker wire cures it. In heat, that cable turns 2.4 watts into nothing useful.')),
    ponder('energy', 'concept', 'The first law says that charge is conserved. What would the second law say if you put it as a rule about energy?', 'Voltage is energy per charge. If you carry a charge once round a loop and return to the start, it has the same energy as before, so everything the source gave it was handed over to the parts on the way. The voltage law is conservation of energy for one round trip. If the sum were not zero, you could walk a charge round and round and gain energy for nothing.'),
    ponder('try-node', 'practice', 'In the circuit with two sources, change the load from 200 ohms to 50 ohms. Find the voltage at the joint and all three currents. Then check a loop.', 'V = (12/100 + 5/100) / (1/100 + 1/100 + 1/50) = 0.17 / 0.04 = 4.25 V. The first source gives (12 − 4.25) / 100 = 77.5 mA, the second (5 − 4.25) / 100 = 7.5 mA, and the load takes 4.25 / 50 = 85 mA. The joint closes: 77.5 + 7.5 = 85. The loop closes: 5 − 0.75 − 4.25 = 0. With the heavier load the second source helps after all.'),
  ] },
  related: [
    { label: 'Series and parallel circuits', to: '/visualizations/series-parallel', why: 'Both laws at work, with every voltage and current shown.' },
    { label: 'Build a voltage divider', to: '/lab/electronics/voltage-divider', why: 'Measure what you have calculated, and see what a load does to it.' },
    { label: 'Calculate a voltage divider', to: '/engineering/design/voltage-divider', why: 'The most common use of the loop law, with real resistor values.' },
  ],
  references: [
    cite('resistivity', 'Why real wires have resistance, and how much copper has.'),
    cite('crcw', 'The tolerance that real chip resistors are sold with.'),
  ],
} satisfies Lesson
