import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'what-is-electricity',
  intro: {
    what: 'Electricity is the effect of [[charge|electric charge]]: a property built into the smallest pieces of matter. When charge sits still and builds up, you get static electricity. When it moves along in one direction, you get an electric [[current]].',
    why: 'Nobody invented charge. It was always there, holding atoms together. What people learned to do was separate it, push it along a path, and make it do work on the way.',
    problem: 'Energy is awkward to move. Coal has to be carried and hot water cools down. Electricity carries energy through a thin wire almost instantly, and can be turned into light, motion, heat or a signal at the far end.',
    where: 'In every device with a battery or a plug, and also in lightning, nerves and the click when you touch a car door in winter.',
    engineer: 'Every circuit, chip and radio is an arrangement for controlling where charge goes. If you can picture the charge, the rules that come later are common sense instead of formulas to memorise.',
  },
  simple: [
    { type: 'statement', text: 'Picture a pipe that is already full of marbles. Push one in at this end, and one pops out at the far end straight away.' },
    'A copper wire is like that pipe. It is not an empty tube waiting to be filled. It is packed with tiny things called [[electron|electrons]] from the moment it is made. A battery does not supply the electrons. It supplies the push.',
    'That is why a lamp comes on as soon as you press the switch, even though each electron only creeps along. No electron has to run from the switch to the lamp. They all start moving together, like the marbles.',
    'Two more facts complete the picture. The pipe has to be a loop, because marbles can only keep moving if there is somewhere for them to go. And the marbles are never used up. The same number come back to the battery as left it. What the lamp uses is their **energy**, not the electrons themselves.',
    { type: 'note', title: 'Where the picture stops being true', text: 'Marbles touch each other. Electrons do not. They push on one another across empty space, because each one carries charge. Keep the marbles for “already full” and “all at once”, and let go of the rest.' },
  ],
  fundamentals: [
    'Everything you can touch is made of atoms, and every atom has charge in it. These are the words you need.',
    { type: 'concepts', items: [
      { name: 'Positive and negative', body: 'Charge comes in two kinds. The same kinds push apart, and opposite kinds pull together. That one rule explains almost everything else in this lesson.', term: 'charge' },
      { name: 'Electron', body: 'A tiny particle with one unit of negative charge. Electrons are the outer part of every atom, so they are the part that can leave.', term: 'electron' },
      { name: 'Nucleus', body: 'The heavy centre of an atom, with positive charge. In a solid, it stays where it is.' },
      { name: 'Neutral', body: 'Having equal positive and negative charge. A wire with current in it is still neutral, because electrons enter one end as fast as they leave the other.' },
      { name: 'Conductor', body: 'A material, usually a metal, in which some electrons belong to no particular atom and can wander.', term: 'conductor' },
      { name: 'Insulator', body: 'A material in which every electron is held tightly, so charge cannot flow through it.', term: 'insulator' },
    ] },
    ...technically('Charge is measured in coulombs (C). One electron carries 1.602 × 10⁻¹⁹ C, a value that is now exact by definition because it is used to define the ampere. Turn that around and one coulomb is about 6.24 × 10¹⁸ electrons.'),
    { type: 'visual', visual: 'electron-wire', caption: 'A magnified sketch of a wire. The circles are atoms, which stay put. The small dots are electrons. Increase the push and watch for the lean, not the rush.' },
    ...simply('Try the plastic too. It is full of electrons as well, but each one is tied to its own atom. That is the whole difference between a [[conductor]] and an [[insulator]].'),
  ],
  inside: [
    'Follow what happens in the first instant after you close a switch in a simple torch.',
    { type: 'walk', title: 'Closing the switch', diagram: {
      label: 'A torch circuit: a battery, a switch and a lamp joined in a loop by wire.',
      nodes: { minus: ['Battery − side', 0, 1, 'matter'], wire: ['Wire', 0, 0, 'matter'], switch: ['Switch', 1, 0, 'logic'], lamp: ['Lamp', 2, 0, 'matter'], back: ['Return wire', 2, 1, 'matter'], plus: ['Battery + side', 1, 1, 'matter'] },
      links: ['minus>wire: electrons', 'wire>switch', 'switch>lamp', 'lamp>back', 'back>plus', 'plus>minus: lifted'],
    }, steps: [
      { title: 'Before', body: 'Chemistry inside the battery has piled up extra electrons on the − side and left too few on the + side. They want to get back together, but the switch is open and there is no path.', technical: 'The cell’s chemistry maintains a [[voltage|potential difference]]. With the loop open, charge has collected on the conductors until the field inside the metal is zero, so nothing moves.', at: ['minus', 'plus'] },
      { title: 'The switch closes', body: 'Two pieces of metal touch, and the loop is complete. The push from the battery now reaches all the way around.', technical: 'Closing the contact disturbs the balance. The change in electric field travels along the outside of the wires as an electromagnetic wave, at a good fraction of the speed of light.', at: ['wire', 'switch'] },
      { title: 'Everything moves at once', body: 'Electrons in every part of the loop feel the push and begin to drift, all at nearly the same moment.', technical: 'Surface charge rearranges until the field in the wire is steady. Free electrons everywhere accelerate, collide with the vibrating lattice, and settle at a constant average [[drift]] velocity.', at: ['minus', 'wire', 'switch', 'lamp', 'back', 'plus'] },
      { title: 'Energy is handed over', body: 'The lamp’s filament is thin and hard to get through. Electrons bump into its atoms, and the atoms shake harder. Shaking atoms are what we call heat, and hot enough metal glows.', technical: 'Collisions transfer kinetic energy to the lattice. In a filament the energy lost per coulomb is large, so it heats until it radiates visible light. A light-emitting diode (LED) skips the heat and releases energy as light directly.', at: ['lamp'] },
      { title: 'Back to the start', body: 'The electrons return to the + side with their energy spent. The battery’s chemistry lifts them back to the − side, ready to go around again.', technical: 'Inside the cell, chemical reactions do work on the charge and restore the separation. When the reactants run out, the cell can no longer do that work, and we call it flat.', at: ['back', 'plus', 'minus'] },
    ] },
    'Notice the inputs and outputs. Into the loop goes chemical energy from the battery. Out comes light and heat. The electrons are only the carriers in between.',
  ],
  deep: [
    ...simply(
      'How fast do electrons really move along a wire? Much slower than most people expect. In an ordinary lamp cable they drift less than a tenth of a millimetre each second. A snail would win easily.',
      'So why is a small drift enough? Because there are so many electrons. A piece of copper the size of a sugar cube has more free electrons than there are grains of sand on Earth, many times over. A huge crowd shuffling slowly still moves a lot of charge.',
      { type: 'expand', title: 'Which way does current flow?', text: 'Scientists chose the direction of current before anyone knew about electrons, and they guessed the other way round. So on every circuit diagram, current flows from + to −, while electrons in the wire go from − to +. It makes no difference to how circuits behave. Use the diagram’s direction, and remember the electrons when you want the picture.' },
    ),
    ...technically(
      'Drift velocity follows from counting. A wire of cross-section A with n free electrons per cubic metre, each carrying charge q, moves a current I when they drift at v:',
      { type: 'formula', tex: 'v = \\frac{I}{n\\,A\\,q}', inputs: [
        { symbol: 'I', name: 'current', unit: 'A', min: 0.01, max: 20, value: 1, log: true },
        { symbol: 'A', name: 'area of the wire', unit: 'mm²', min: 0.1, max: 10, value: 1, log: true },
      ], result: { symbol: 'v', name: 'drift velocity in copper', unit: 'm/s', of: ({ I, A }) => I / (8.3e28 * A * 1e-6 * 1.602e-19) }, say: (_, v) => `At that speed an electron needs ${v * 3600 > 1 ? `${(1 / v / 60).toFixed(0)} minutes` : `${(1 / v / 3600).toFixed(v < 1e-5 ? 0 : 1)} hours`} to travel one metre. The signal takes a few billionths of a second.` },
      'Here n is about 8.3 × 10²⁸ per cubic metre for copper, roughly one free electron for each atom. Compare three speeds in the same wire: random motion at around a million metres per second, drift at a fraction of a millimetre per second, and the signal at perhaps two thirds of the speed of light.',
      'The convention that current flows from positive to negative predates the discovery of the electron. It is kept because the equations work either way, and because in batteries, salty water and p-type [[semiconductor|semiconductors]] positive carriers really do contribute.',
      { type: 'expand', title: 'Is the energy inside the wire?', text: 'Not mostly. The energy travels in the electric and magnetic fields around the wire, and the wire guides it. This sounds like a curiosity until you design a fast circuit board, where the space between a signal trace and its return path decides whether the signal arrives intact.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'The touchscreen works with charge that hardly moves at all. A grid under the glass holds a small charge, and your finger pulls some of it aside. The phone measures the change.', to: '/how-things-work/smartphone' },
      { title: 'Laptop charger', body: 'Its cable carries a few amps. The two conductors sit side by side because charge that goes out must come back, so every power cable is a loop folded flat.', to: '/how-things-work/laptop' },
      { title: 'Laser printer', body: 'A drum is given static charge, and a laser removes it where the page should stay blank or be printed. Fine powder sticks only where the charge says so.' },
    ] },
  ],
  parts: [
    'Any circuit, however large, has the same few roles to fill. Here they are in a torch.',
    { type: 'explorer', diagram: {
      label: 'The parts of a torch and the loop they form. The insulation surrounds the loop and is not part of it.',
      nodes: { battery: ['Battery', 0, 1, 'matter'], wire: ['Wires', 1, 0, 'matter'], switch: ['Switch', 2, 0, 'logic'], lamp: ['Lamp', 2, 1, 'matter'], case: ['Insulation', 1, 2, 'machines'] },
      links: ['battery>wire', 'wire>switch', 'switch>lamp', 'lamp>battery: return wire', 'case>battery: surrounds', 'case>lamp: surrounds'],
    }, components: [
      { id: 'battery', name: 'Battery', purpose: 'Gives the push.', how: 'Two different materials and a chemical between them keep moving electrons to one side. It is a pump, not a tank of electrons.', technical: 'Reactions at the two electrodes hold a fixed potential difference, set by the chemistry: about 1.5 V for an alkaline cell and 3.7 V for lithium-ion. Capacity, in amp-hours, depends on how much material there is.', inputs: 'Chemical energy', outputs: 'A steady voltage', connects: 'Both ends of the loop', common: 'Alkaline, lithium-ion, lead-acid', topic: 'power-energy' },
      { id: 'wire', name: 'Wires', purpose: 'Give the charge an easy path.', how: 'Copper has a sea of loose electrons, so a small push is enough to move them.', technical: 'Copper’s resistivity is about 1.7 × 10⁻⁸ Ω·m. A metre of 1 mm² wire therefore has only about 0.017 Ω.', inputs: 'Current from the battery', outputs: 'The same current, slightly less voltage', connects: 'Every other part', common: 'Copper, aluminium, traces on a circuit board', topic: 'conductors-insulators' },
      { id: 'switch', name: 'Switch', purpose: 'Opens and closes the loop.', how: 'It moves two pieces of metal apart or together. An open loop stops the current everywhere, not only at the switch.', inputs: 'A finger, or a signal', outputs: 'A complete or broken path', connects: 'In line with the lamp', common: 'Push buttons, relays, and transistors with no moving parts', topic: 'relays-switches' },
      { id: 'lamp', name: 'Lamp', purpose: 'Turns the energy into something useful.', how: 'It is the part that is hard to get through. The effort of pushing charge through it becomes light and heat.', technical: 'Any part that takes energy from the circuit is called a load. The power it uses is its voltage multiplied by its current.', inputs: 'Current, with energy to give', outputs: 'Light and heat', connects: 'Between the switch and the return wire', common: 'LEDs, motors, heaters, chips', topic: 'power-energy' },
      { id: 'case', name: 'Insulation', purpose: 'Keeps charge where it belongs.', how: 'Plastic around the wires holds its electrons tightly, so current cannot take a shortcut through the case or through you.', technical: 'Every insulator has a breakdown strength. Air gives way at roughly 3 million volts per metre, and the result is a spark.', inputs: 'Nothing', outputs: 'Nothing, and that is its job', connects: 'Surrounds every conductor', common: 'PVC, rubber, glass, varnish', topic: 'conductors-insulators' },
    ] },
  ],
  system: [
    'The charge in your phone’s chip was set moving by a long chain of machines. At each stage the energy changes form, but the idea of a push around a loop stays the same.',
    { type: 'walk', title: 'From a power station to a chip', diagram: {
      label: 'A power station feeds the grid, the grid feeds a charger, the charger fills a battery, and the battery feeds a chip.',
      nodes: { station: ['Power station', 0, 0, 'matter'], grid: ['Grid', 1, 0, 'connection'], charger: ['Charger', 2, 0, 'matter'], battery: ['Phone: charging chip and battery', 2, 1, 'matter'], regulator: ['Voltage regulator', 1, 1, 'matter'], chip: ['Chip', 0, 1, 'logic'] },
      links: ['station>grid: high voltage', 'grid>charger: mains', 'charger>battery: 5 to 20 V', 'battery>regulator: 3.7 V', 'regulator>chip: about 1 V'],
    }, steps: [
      { title: 'Motion becomes a push', body: 'Steam, water or wind turns magnets past coils of wire. The moving magnetism pushes on the electrons in the coil.', at: ['station', 'grid'] },
      { title: 'The grid carries it', body: 'Energy travels at very high voltage, because the same energy then needs less current, and less current wastes less heat in the cables.', at: ['grid'] },
      { title: 'The charger tames it', body: 'Mains is far too strong for a phone, and it changes direction many times a second. The charger turns it into a small, steady push in one direction.', at: ['grid', 'charger'] },
      { title: 'The battery stores it', body: 'Charging runs the battery’s chemistry backwards. Energy is kept as chemicals, not as a pile of electrons.', at: ['charger', 'battery'] },
      { title: 'The chip spends it', body: 'A regulator lowers the push again to about a volt, and billions of tiny switches in the chip use it to move small amounts of charge about. That is computing.', at: ['battery', 'regulator', 'chip'] },
    ] },
  ],
  security: [
    'Electricity fails in a few familiar ways, and each has a familiar defence.',
    { type: 'concepts', items: [
      { name: 'Shock', body: 'Your body is mostly salty water, which conducts. Current through the chest can stop the heart. Keep to batteries and low voltages while you learn, and never open mains equipment.' },
      { name: 'Short circuit', body: 'A path with almost nothing in the way lets a very large current flow, and wires can get hot enough to start a fire. Fuses and breakers exist to cut the loop first.' },
      { name: 'Static discharge', body: 'A spark too small to feel can destroy a chip. People who handle bare electronics wear a wrist strap that lets charge leak away gently.' },
      { name: 'Loss of power', body: 'Cutting the supply is the simplest attack on any system. Alarms, locks and servers have batteries so that pulling a plug does not switch them off.' },
    ] },
    ...technically('For devices that hold secrets, the supply itself is an attack surface. A brief dip in voltage at the right moment can make a processor skip an instruction. Secure chips therefore include detectors that reset the device when its supply leaves the permitted range.'),
  ],
  takeaways: [
    'Charge is a property of matter. Electricity is what we call its effects, and current is charge on the move.',
    'A wire is already full of electrons. The battery provides the push, not the electrons.',
    'Charge flows only around a complete loop, and is never used up. Energy is what gets spent.',
    'Electrons drift slowly, but they all start together, so the effect arrives almost instantly.',
    'Conductors have loose electrons. Insulators do not. Circuits need both.',
  ],
  check: { questions: [
    ask('instant', 'choice', 'You press a switch and the lamp lights at once. Why?',
      right('Electrons all around the loop start moving together', 'The push reaches every part of the wire almost instantly. No electron has to make the whole journey first.'),
      wrong('Electrons travel at nearly the speed of light', 'The push does, but the electrons do not. They drift less than a millimetre each second.'),
      wrong('The lamp keeps a store of electrons for the start', 'A lamp has free electrons, as all metal does, but it holds no special reserve. The whole loop begins to move.')),
    ask('used-up', 'choice', 'What does a torch battery run out of?',
      wrong('Electrons', 'As many electrons return to the battery as leave it. The number inside hardly changes.'),
      right('Chemicals that can still react', 'The reaction is what lifts electrons from one side to the other. When it is finished, the push is gone.'),
      wrong('Charge', 'A flat battery is still full of charge, equally positive and negative. It has lost the ability to keep them apart.')),
    ponder('loop', 'concept', 'In your own words, why does a circuit need to be a loop?', 'Charge cannot pile up at the end of a wire for long, because the same kinds of charge push each other away. After the tiniest moment the pile would push back as hard as the battery pushes forward, and everything would stop. A loop gives charge somewhere to go, so it can keep moving.'),
    ask('bird', 'scenario', 'A bird sits on a single high-voltage wire and is unharmed. What protects it?',
      wrong('Its feet are good insulators', 'They are not. If the bird touched the wire and the pole together, it would be hurt.'),
      right('It touches only one point of the circuit', 'With nothing connecting it to a different point in the circuit, there is no difference to push charge through its body.'),
      wrong('Birds are too light to be affected', 'Weight has nothing to do with it. What matters is whether current has a path through the body.')),
    ponder('find-loop', 'practice', 'Look at a USB cable and a wall plug near you. Where is the loop?', 'Each has at least two power conductors: one for charge to leave by, and one for it to return. In a USB cable they are called VBUS and ground, and in a wall plug they are live and neutral. A third contact on a wall plug, the earth, is a safety path that normally carries nothing.'),
  ] },
  related: [
    { label: 'Simple circuit lab', to: '/lab/circuit', why: 'Close a loop yourself, and watch what more push does.' },
    { label: 'Smartphone', to: '/how-things-work/smartphone', why: 'Find the battery, and everything that lives on its charge.' },
  ],
  references: [
    cite('electronCharge', 'The exact charge of one electron.'),
    cite('driftVelocity', 'The number of free electrons in copper, and how slowly they drift.'),
    cite('resistivity', 'The resistivity of copper.'),
  ],
} satisfies Lesson
