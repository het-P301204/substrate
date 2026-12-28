import type { BankQuestion } from '../../types'

const right = (text: string, why: string) => ({ text, why, right: true as const })
const wrong = (text: string, why: string) => ({ text, why })

export default [
  // How chips are made
  { id: 'bank:chip-fabrication.one-layer', topic: 'chip-fabrication', lesson: 'how-chips-are-made', level: 3, form: 'order', prompt: 'Put one round through the factory in order, with a resist whose exposed part dissolves.',
    items: ['A thin film is laid on the wafer', 'Light-sensitive resist is spread over it', 'Light shines through or off the mask onto the resist', 'The exposed resist is dissolved', 'The bare parts of the film are etched away', 'The rest of the resist is removed'],
    why: 'The resist carries the picture from the mask to the film. It must be open in the right places before the etch, and gone before the next film.' },
  { id: 'bank:chip-fabrication.tools', topic: 'chip-fabrication', lesson: 'how-chips-are-made', level: 3, form: 'match', prompt: 'What does each step do to the wafer?',
    pairs: [['Deposition', 'adds a thin film'], ['Photolithography', 'prints a pattern into the resist'], ['Etching', 'takes away what is not covered'], ['Implantation', 'shoots atoms into the silicon to change how it conducts'], ['Polishing', 'makes the surface flat for the next picture']],
    why: 'Adding, printing, removing and doping are repeated for each layer. Without a flat surface the next picture would be out of focus.' },
  { id: 'bank:chip-fabrication.yield', topic: 'chip-fabrication', lesson: 'how-chips-are-made', level: 3, form: 'blanks', prompt: 'In the simplest model the share of good chips is e to the power of −(area × defects per area).',
    text: 'A chip of 2 cm² is made with 0.1 fatal defects per cm². About ___ per cent of the chips are good. Round to a whole number.', gaps: [['82', '81.9']],
    why: 'Area times defects is 0.2, and e to the power of −0.2 is 0.819. With 6 cm² it would be only 55 per cent, which is why large chips are dear out of proportion.' },
  { id: 'bank:chip-fabrication.name', topic: 'chip-fabrication', lesson: 'how-chips-are-made', level: 3, form: 'truefalse', prompt: 'In a “5 nm” process, the gate of a transistor is 5 nanometres long.', right: false,
    why: 'The number names a generation. Since about the turn of the century it no longer measures any part, and the distance from gate to gate is about ten times larger.' },
  { id: 'bank:chip-fabrication.save-the-rest', topic: 'chip-fabrication', lesson: 'how-chips-are-made', level: 3, form: 'multi', prompt: 'Random defects cannot be avoided completely. Which ideas save money although some defects remain?',
    answers: [right('Build a processor from several small chips in one package', 'A defect then costs one small piece and not the whole processor.'), right('Sell a chip with eight cores and one bad core as a smaller model', 'The bad part is switched off, and the rest is in order.'), right('Give a memory spare rows', 'They take the place of faulty ones after the test.'), wrong('Make the chip larger, so that a defect matters less', 'A larger chip is hit more often, and then all of it is lost.'), wrong('Test only one chip on each wafer', 'Defects fall at random, so one chip says nothing about its neighbours. Bad ones would be packed and sold.')],
    why: 'All good ideas make the piece smaller that a single defect can spoil, or keep something in reserve for it.' },
  { id: 'bank:chip-fabrication.exposure', topic: 'chip-fabrication', lesson: 'how-chips-are-made', level: 3, form: 'diagram', prompt: 'Since this morning the lines come out too wide on every wafer. Film, resist, picture, developing and etch are the same as yesterday. In which box would you look first?', right: 'scanner',
    diagram: { label: 'A wafer goes through deposition, resist coating, the scanner with its mask, developing, etching and inspection, and then back to deposition for the next layer.', nodes: { film: ['Deposition', 0, 0, 'matter'], coat: ['Resist coating', 1, 0, 'matter'], scanner: ['Scanner', 2, 0, 'matter'], mask: ['Mask', 2, 1, 'code'], develop: ['Developing', 3, 0, 'matter'], etch: ['Etching', 4, 0, 'matter'], check: ['Inspection', 4, 1, 'logic'] }, links: ['film>coat', 'coat>scanner', 'mask>scanner: picture', 'scanner>develop: exposed resist', 'develop>etch', 'etch>check', 'check>film: next layer'] },
    why: 'Light prints the picture, and focus and dose of the exposure decide how wide each line becomes. All later steps only copy what the resist shows. A fault in the mask would have been there yesterday as well.' },
  { id: 'bank:chip-fabrication.shortage', topic: 'chip-fabrication', lesson: 'how-chips-are-made', level: 3, form: 'short', prompt: 'A product stops because one chip is sold out worldwide. Why can the factory not simply make more by next week, and why can another factory not take over quickly?',
    model: 'A wafer goes through hundreds or thousands of steps, and more than three months can pass before the finished chip leaves the factory. So whatever is started today arrives in a quarter of a year. Another factory has its own rules for distances and layers, so the design has to be adapted and new masks have to be made first.', must: ['a chip takes months from start to finish', 'each factory has rules of its own', 'new masks or a changed design are needed'],
    why: 'Time in the factory and the tie between a design and one process explain why shortages last for months.' },

  // Topics that have no lesson yet
  { id: 'bank:fpga.when', topic: 'fpga', level: 3, form: 'multi', prompt: 'What speaks for an FPGA, and against a chip of your own?',
    answers: [right('You need only two hundred pieces', 'Masks and development of a chip of your own cost far more than the parts.'), right('The function may still change after delivery', 'A new configuration can be loaded, while a finished chip stays as it is.'), wrong('You need ten million pieces at the lowest price', 'In such numbers a chip of your own is cheaper for each piece.'), wrong('Every microwatt counts', 'The switchable connections of an FPGA need more area and power than fixed wiring.')],
    why: 'An FPGA buys freedom and a quick start, and pays with area, power and price for each piece.' },
  { id: 'bank:risc-v.open', topic: 'risc-v', level: 3, form: 'truefalse', prompt: 'RISC-V is an open instruction set, so every processor that uses it has an open design.', right: false,
    why: 'What is open is the description of the instructions. A company may build a closed processor that carries them out, and others publish their design as well.' },
  { id: 'bank:quantum-computing.faster', topic: 'quantum-computing', level: 4, form: 'truefalse', prompt: 'A large quantum computer would make ordinary programs, such as a word processor, much faster.', right: false,
    why: 'It has an advantage only for certain problems with a structure that it can use, such as finding a period. For everyday programs it would offer nothing.' },
] satisfies BankQuestion[]
