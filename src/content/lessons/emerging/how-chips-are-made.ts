import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'how-chips-are-made',
  intro: {
    what: 'A chip is not assembled from parts. All its transistors and wires are made at once, in place, by printing patterns on a disc of silicon and changing the material wherever the pattern allows. This is repeated hundreds of times, layer on layer.',
    why: 'Nobody could solder a billion switches. Printing does not care how many there are. A picture with a thousand transistors and one with a billion take the same exposure, and that is the secret of why computing became cheap.',
    problem: 'The features are far smaller than dust, smaller than the light we see by. Each layer has to land on the last one within a few nanometres, and a single speck can ruin a chip.',
    where: 'In a few dozen very large factories, called fabs. The most advanced chips come from a handful of them, and practically every device in this app depends on their work.',
    engineer: 'Size, price, speed, heat and even delivery times of a chip come from how it is made. If you know the process, you understand why large chips are dear, why old chips stay in production for decades, and why a design cannot simply be moved to another factory.',
  },
  simple: [
    { type: 'statement', text: 'Think of a cake with a hundred layers, decorated with stencils, in the cleanest kitchen on Earth.' },
    'You begin with a plate: a perfectly round, perfectly flat disc of silicon, called a [[wafer]]. Then, for every layer, you do much the same thing.',
    'Spread a thin film over the whole plate. Cover it with a light-sensitive varnish. Shine light through a **stencil**, so that the varnish changes only where the light falls. Wash away the changed parts. Now part of the film is bare. **Etch** it: a gas eats away whatever is not covered. Strip off the rest of the varnish. The film has the shape of the stencil. Next layer.',
    'Some rounds do not remove anything but **add an impurity**. Ions are shot into the bare places, and there the silicon becomes n-type or p-type. That is how the islands of a transistor are made. Later rounds fill tiny trenches with copper, and these are the wires.',
    'At the end there are hundreds of identical chips on one plate. Each is tested. The good ones are cut out and packed, and the bad ones are thrown away. The share of good ones is called the **yield**, and it decides whether the factory earns or loses money.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Wafer', body: 'A slice of a single silicon crystal, today mostly 300 millimetres across and less than a millimetre thick.', term: 'wafer' },
      { name: 'Deposition', body: 'Growing or laying down a thin film, from a gas or a vapour. Sometimes one layer of atoms at a time.' },
      { name: 'Photolithography', body: 'Printing with light. It decides how small things can be.', term: 'photolithography' },
      { name: 'Resist', body: 'The light-sensitive varnish. It protects what lies below it from the etch.' },
      { name: 'Etching', body: 'Removing what is not covered, with a reactive gas or a liquid.' },
      { name: 'Implantation', body: 'Shooting charged atoms into the silicon to [[doping|dope]] it exactly where you want.' },
    ] },
    'All this happens in a clean room. The air is filtered so thoroughly that it holds thousands of times fewer particles than the air in a hospital. The people are packed from head to foot, not to protect them from the chips, but the chips from them. Wafers travel in closed boxes, moved by robots on rails under the ceiling.',
    'It takes patience. A modern chip goes through thousands of single steps, and from the bare wafer to the finished chip more than three months can pass. A mistake in the first week may show up only in the last.',
  ],
  inside: [
    'One round through the loop, in which the gate of a transistor gets its shape.',
    { type: 'walk', title: 'One layer', diagram: {
      label: 'A cycle of deposition, resist coating, exposure through a mask, development, etching or implanting, stripping and inspection, returning to the start for the next layer.',
      nodes: { film: ['Lay a film', 0, 0, 'matter'], resist: ['Coat with resist', 1, 0, 'matter'], expose: ['Expose', 2, 0, 'connection'], develop: ['Develop', 2, 1, 'connection'], etch: ['Etch or implant', 1, 1, 'logic'], strip: ['Strip the resist', 0, 1, 'matter'], flat: ['Polish flat', 0, 2, 'matter'], inspect: ['Inspect', 1, 2, 'code'], next: ['Next layer', 2, 2, 'machines'] },
      links: ['film>resist', 'resist>expose', 'expose>develop', 'develop>etch', 'etch>strip', 'strip>flat', 'flat>inspect', 'inspect>next'],
    }, steps: [
      { title: 'A film', body: 'The wafer goes into a chamber, and a thin layer grows on it: an insulator, a semiconductor or a metal.', technical: 'Chemical vapour deposition lets gases react on the hot surface. Atomic layer deposition does it in cycles that each add one atomic layer. The gate insulator is made this way.', at: ['film'] },
      { title: 'A varnish', body: 'A drop of resist falls on the spinning wafer and spreads into a film of even thickness. A short baking makes it firm.', at: ['resist'] },
      { title: 'A picture', body: 'Light passes a mask, which holds the pattern several times enlarged. A lens or mirrors shrink it onto the wafer. The machine exposes one field, moves on, and does the next.', technical: 'Deep ultraviolet at 193 nm serves most layers, and extreme ultraviolet at 13.5 nm the finest. Air and glass absorb EUV, so it works in vacuum and with mirrors only.', at: ['resist', 'expose'] },
      { title: 'It appears', body: 'A liquid washes away the resist where light fell. The film below lies open there.', technical: 'With positive resist the exposed part dissolves. With negative resist it is the part that stays.', at: ['develop'] },
      { title: 'Cut, or dope', body: 'A plasma, a glowing reactive gas, eats straight down into the open film. Or, for a doping step, ions are shot into the bare silicon.', technical: 'Dry etching works mainly downwards, wet etching in all directions, so fine structures need the first. After implantation the wafer is heated for an instant, which repairs the crystal and lets the dopants take their places.', at: ['etch'] },
      { title: 'Clean and flat', body: 'The resist is burned off. After many layers the surface is polished, because the next picture is sharp only on a perfectly flat ground.', technical: 'The depth of focus is far less than a micrometre. Chemical-mechanical polishing made chips with many wiring layers possible.', at: ['strip', 'flat'] },
      { title: 'Look, and go on', body: 'Measuring machines check size and position. If something is off by nanometres, the next wafer is corrected. Then the loop starts again.', at: ['inspect', 'next'] },
    ] },
    'The first dozens of rounds build the transistors. They are called the front end. The rest, sometimes more than ten layers of copper, connects them. In a modern processor there are tens of kilometres of wire on an area the size of a fingernail.',
  ],
  deep: [
    ...simply(
      'Where does the wafer come from? From sand, but not from the beach. Very pure quartz is melted with carbon to give raw silicon. That is turned into a gas, distilled like brandy, and turned back into silicon. Then it is melted, and a small seed crystal is dipped in and drawn out slowly while turning. The melt freezes onto it, atom by atom in the same order, and a **single crystal** as tall as a person hangs from the seed. It is sawn into slices and polished until they are mirrors.',
      'Why do large chips cost so much more? Imagine ten specks of dust falling on a sheet of stamps. With small stamps you lose ten out of a thousand. With large ones, ten out of fifty. Chips are the same. Twice the area does not cost twice as much but more, because fewer of them survive.',
      'That is why makers now build a processor from several small chips, side by side in one package. If one is bad, you throw away little.',
      { type: 'expand', title: 'What happens to the chips that are only a little bad?', text: 'They are often sold with the bad part switched off. A processor with eight cores, one of which failed, may become a cheaper model with six. Large memories contain spare rows that are connected in place of faulty ones. You own chips like that, and they are perfectly good.' },
    ),
    ...technically(
      'Resolution follows the Rayleigh criterion, smallest feature = k₁ λ / NA, with the wavelength λ, the opening of the optics NA, and a process factor k₁ that cannot go below 0.25. At 193 nm, a film of water between lens and wafer raises NA to 1.35, so one exposure prints lines of about 40 nm. Finer patterns need several exposures for one layer, or EUV with 13.5 nm and an NA of 0.33.',
      'Yield, in its simplest model, supposes that fatal defects fall at random:',
      { type: 'formula', tex: 'Y = e^{-A \\cdot D_0}', inputs: [
        { symbol: 'A', name: 'area of one chip, in cm²', unit: '', min: 0.05, max: 8, step: 0.05, value: 1 },
        { symbol: 'D', name: 'fatal defects for each cm²', unit: '', min: 0.02, max: 1, step: 0.01, value: 0.1 },
        { symbol: 'W', name: 'price of a finished wafer, in thousands', unit: '', min: 1, max: 20, step: 0.5, value: 10 },
      ], result: { symbol: 'Y', name: 'share of good chips', unit: '%', of: (v) => 100 * Math.exp(-v.A * v.D) }, say: (v, y) => { const gross = Math.max(1, Math.floor((Math.PI * 15 * 15) / v.A - (Math.PI * 30) / Math.sqrt(2 * v.A))), good = (gross * y) / 100; return `A 300 mm wafer holds about ${gross.toLocaleString('en-GB')} of these. Around ${Math.round(good).toLocaleString('en-GB')} work, so each good one costs about ${((v.W * 1000) / good).toFixed(good > 500 ? 2 : 0)} before testing and packaging.`; } },
      'Try 6 cm², the size of a large graphics chip: the yield falls to 55%, and a good chip costs about twelve times as much as one of 1 cm², not six.',
      'The **transistor** itself is made in a fixed order. Trenches filled with oxide separate the devices. Wells are implanted, p-type for one kind of transistor and n-type for the other. The gate insulator and a gate are formed, and source and drain are implanted with the gate as their own stencil, so that they line up with it automatically. Since then the channel has been raised into fins, and in the newest generation into stacked sheets with the gate all around.',
      '**Wiring** uses the damascene method. Copper cannot be etched well, so a trench is etched into an insulator, lined with a barrier that keeps copper out of the silicon, filled by electroplating, and polished flat. The lowest layers are the finest. The top ones are thick and carry power.',
      { type: 'expand', title: 'What does “5 nanometre” stand for?', text: 'For a generation, not for a length. Up to about the turn of the century the number was the length of the gate. Today no part of a “5 nm” transistor measures 5 nm. The distance from gate to gate is about ten times that. If you want to compare processes, ask how many transistors fit on a square millimetre.' },
      { type: 'note', title: 'Old does not mean obsolete', text: 'A microcontroller, a power transistor or a sensor needs no finest lines. They are made with coarser, paid-off processes from 40 up to several hundred nanometres, which are cheap, robust, and tolerate 5 volts or 60. Most chips in a car are of this kind.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'Its main chip comes from the newest process. The chips beside it, for power, radio and audio, come from much older ones, because they have other jobs.', to: '/how-things-work/smartphone' },
      { title: 'Camera sensors', body: 'A picture sensor is a chip too. The wafer is ground so thin from the back that light can enter from there, where no wires are in the way.', to: '/engineering/handbook/camera-sensor' },
      { title: 'Motion sensors', body: 'The same etching machines carve tiny weights and springs from silicon. An accelerometer is mechanics made by chip makers.', to: '/engineering/handbook/accelerometer' },
      { title: 'A processor, taken apart', body: 'What is under the metal lid is one of these small pieces, turned upside down on thousands of solder bumps.', to: '/visualizations/processor-model' },
    ] },
  ],
  parts: [
    'The road of a wafer through the factory and out of it.',
    { type: 'explorer', diagram: {
      label: 'From crystal and wafer through mask, scanner, etcher, implanter and metal layers to wafer test, dicing and packaging, and final test.',
      nodes: { crystal: ['Crystal and wafer', 0, 0, 'matter'], mask: ['Mask', 2, 0, 'code'], scanner: ['Scanner', 1, 0, 'connection'], etcher: ['Etcher', 2, 1, 'logic'], implanter: ['Implanter', 1, 1, 'logic'], metal: ['Copper layers', 0, 1, 'matter'], probe: ['Wafer test', 0, 2, 'code'], package: ['Cut and package', 1, 2, 'machines'], final: ['Final test', 2, 2, 'code'] },
      links: ['crystal>scanner', 'mask>scanner', 'scanner>etcher', 'etcher>implanter', 'implanter>metal', 'metal>probe', 'probe>package', 'package>final'],
    }, components: [
      { id: 'crystal', name: 'Crystal and wafer', purpose: 'The ground everything stands on.', how: 'Drawn from the melt as one crystal, sawn, ground and polished.', technical: 'The usual method is named after Jan Czochralski. A foreign atom among billions is already too many in some places.', inputs: 'Purified silicon', outputs: 'Flat, clean discs', connects: 'The first machine of the fab', common: '300 mm for new fabs, 200 mm and less for older ones', topic: 'chip-fabrication' },
      { id: 'mask', name: 'Mask', purpose: 'Holds the picture of one layer.', how: 'A plate with the pattern, usually four times enlarged. A chip needs dozens of them.', technical: 'The pattern is deliberately distorted, so that the picture comes out right after the light has blurred it. A set for a leading process costs millions, which is why small series use older ones.', inputs: 'The layout from the designers', outputs: 'Light and shadow', connects: 'The scanner', topic: 'chip-fabrication' },
      { id: 'scanner', name: 'Scanner', purpose: 'Prints.', how: 'It shrinks the picture and exposes field after field, aligned to the layers below within a few nanometres.', technical: 'EUV light comes from droplets of tin that a laser turns into plasma, tens of thousands of times a second.', inputs: 'Mask, light, coated wafer', outputs: 'An exposed resist', connects: 'Coating before it, developing after it', common: 'The dearest machine in the building', topic: 'advanced-semiconductor-manufacturing' },
      { id: 'etcher', name: 'Etcher', purpose: 'Transfers the picture into the film.', how: 'A plasma removes what the resist does not cover, almost straight down.', technical: 'Its skill is to stop. It must eat one material and leave the next one alone.', inputs: 'Patterned resist', outputs: 'A patterned film', connects: 'Between lithography and cleaning', topic: 'chip-fabrication' },
      { id: 'implanter', name: 'Implanter', purpose: 'Makes n-type and p-type.', how: 'It accelerates ions of boron, phosphorus or arsenic and shoots them into the wafer. The voltage sets the depth, and the time sets the amount.', inputs: 'Ions', outputs: 'Doped regions', connects: 'A short heating afterwards', topic: 'semiconductor-materials' },
      { id: 'metal', name: 'Copper layers', purpose: 'Joins the transistors.', how: 'Layer on layer of trenches filled with copper, and small vertical plugs between them.', technical: 'In the newest chips the wires cost more delay than the transistors. Some makers now lead the power in from the back of the wafer.', inputs: 'Finished transistors', outputs: 'A circuit', connects: 'Every transistor to its neighbours', common: '3 layers in a simple chip, 10 to 20 in a processor', topic: 'chip-fabrication' },
      { id: 'probe', name: 'Wafer test', purpose: 'Finds the bad ones early.', how: 'Fine needles touch each chip and run a quick check. The result is a map of the wafer.', technical: 'Built-in test circuits do most of the work, because no needle can reach the inside.', inputs: 'A finished wafer', outputs: 'A map of good and bad', connects: 'Packaging takes only the good ones', topic: 'hardware-testing' },
      { id: 'package', name: 'Cut and package', purpose: 'Makes it something you can solder.', how: 'A saw separates the chips. Each is glued or soldered to a base, connected with fine wires or bumps, and sealed.', inputs: 'Good chips', outputs: 'The black square you know', connects: 'Your circuit board', common: 'From three legs to several thousand contacts', topic: 'pcb-manufacturing' },
      { id: 'final', name: 'Final test', purpose: 'Keeps the promise of the datasheet.', how: 'Each packaged chip is tested once more, often hot and cold, and sorted by speed.', technical: 'This is where the minimum and maximum columns of a [[datasheet]] come from.', inputs: 'Packaged chips', outputs: 'Parts for sale', connects: 'The distributor', topic: 'component-datasheets' },
    ] },
  ],
  system: [
    'A chip passes through many hands. Few companies do all of it themselves.',
    { type: 'mermaid', code: 'flowchart LR\n  A[Design company:\\nwhat the chip does] --> B[Design software and\\nready-made blocks]\n  B --> C[Layout file]\n  C --> D[Mask shop]\n  D --> E[Fab]\n  W[Wafer maker] --> E\n  M[Machine makers] --> E\n  E --> F[Packaging and test]\n  F --> G[Device maker]', label: 'The chain from the design company through masks, fab and packaging to the device maker, with suppliers of wafers and machines', caption: 'A company that designs but does not manufacture is called fabless. One that manufactures for others is a foundry.' },
    'This explains some things that look strange from outside. A shortage lasts for months, because a chip that is started today arrives in a quarter of a year. A design cannot be moved quickly to another factory, because each has its own rules for how close two lines may be. And if one kind of machine comes from a single company in the world, everybody waits for that company.',
    'If you want to go through the process yourself, it is not out of reach. Shared wafers, on which many small designs travel together, have brought the price of a first simple chip down from hundreds of thousands to a few hundred.',
  ],
  security: [
    'Whoever makes a chip could in principle change it, and nobody can check billions of transistors by eye.',
    { type: 'concepts', items: [
      { name: 'Fragile supply', body: 'A large share of the most advanced chips comes from very few places. An earthquake, a fire or a conflict there stops factories all over the world. Several states now pay to have fabs built at home.' },
      { name: 'Trust in the maker', body: 'A hidden change in the layout is conceivable and very hard to find. Critical buyers use certified factories, compare samples with the design under a microscope, and split the work between several firms.' },
      { name: 'Overproduction and rejects', body: 'More chips can be made than were ordered, and failed ones can leave by the back door. They turn up as counterfeits. An identity burned into each chip helps to recognise them.' },
      { name: 'Ageing', body: 'Current slowly pushes copper atoms along the finest wires until one breaks. Designers limit the current and calculate for a certain lifetime. A chip run hotter than planned lives shorter.' },
    ] },
  ],
  takeaways: [
    'All transistors of a layer are made at once, by printing. That is why more of them hardly cost more.',
    'The loop is always the same: film, resist, light, develop, etch or implant, clean, inspect.',
    'Light sets the size. Extreme ultraviolet has a wavelength of 13.5 nanometres.',
    'Large chips are dear out of proportion, because fewer survive the random defects.',
    'The number in a process name is a generation, not a measurement.',
    'Making a chip takes months and depends on a chain of very few companies.',
  ],
  check: { questions: [
    ask('why-cheap', 'choice', 'Why does a chip with a million transistors not cost a thousand times as much as one with a thousand?',
      right('They are all printed in the same steps', 'The cost is paid for the wafer and its steps. How much is drawn in the picture hardly matters.'),
      wrong('Small transistors need less silicon, and silicon is expensive', 'The raw silicon is a small part of the cost. The processing is what you pay for.'),
      wrong('A robot places them faster than a human could', 'Nothing is placed. The transistors are formed inside the silicon itself.')),
    ask('resist', 'choice', 'What is the resist for?',
      wrong('It becomes the insulator between the wires', 'It is removed completely after each round. The insulators are separate films.'),
      right('It carries the pattern and protects what lies below it', 'The etch or the ions reach only the places where the resist was washed away.'),
      wrong('It makes the silicon conduct', 'That is done by doping, with atoms such as phosphorus or boron.')),
    ask('split', 'scenario', 'A company plans a processor of 8 cm² on one piece of silicon. An engineer proposes four pieces of 2 cm² in one package. At 0.1 defects per cm², what is gained?',
      wrong('Nothing. The total area is the same', 'It is, but a defect then ruins only a quarter as much.'),
      right('The yield rises from about 45% to about 82%', 'Of the large ones, more than half would be scrap. Of the small ones, fewer than one in five. Joining them costs something, but far less.'),
      wrong('The transistors become smaller', 'The process is the same. Only the size of the pieces changes.')),
    ponder('vacuum', 'concept', 'Why can machines for extreme ultraviolet light not use lenses, or even air?', 'At a wavelength of 13.5 nanometres almost every material absorbs light, glass and air included. A lens would simply be black, and a few millimetres of air would weaken the beam. So the whole path lies in vacuum, and mirrors with dozens of very thin layers reflect the light, each losing about a third of it. After ten or so mirrors only a few percent are left, which is one reason why the light source has to be so strong.'),
    ponder('stencils', 'practice', 'Make a chip layer at home: paper, tape as the resist, a stencil and a spray or stamp pad. Do two layers that must fit on each other. What was the hardest part?', 'Nearly everyone finds that the shapes are easy and the alignment is hard. If the second layer is off by a millimetre, a “wire” misses its “contact”. That is exactly the problem of the scanner, which must hit the layers below within a few nanometres, dozens of times. You will also notice why the makers print small alignment marks at the edge, and why dust or a crease under the tape spoils one spot and leaves the rest intact.'),
  ] },
  related: [
    { label: 'What is a semiconductor?', to: '/learn/what-is-a-semiconductor', why: 'What doping does, before you shoot ions at a wafer.' },
    { label: 'Inside a MOSFET, and on to CMOS', to: '/learn/inside-a-mosfet', why: 'What the finished structures do.' },
    { label: 'How circuit boards are made', to: '/learn/how-boards-are-made', why: 'The same idea of printing and etching, several thousand times larger.' },
  ],
  references: [
    cite('chipSteps', 'The steps of the loop, wavelengths from 365 to 13.5 nm, 300 mm wafers, and more than three months of production.'),
    cite('lithography', 'How a pattern is shrunk and printed field by field.'),
  ],
} satisfies Lesson
