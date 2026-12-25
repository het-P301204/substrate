import { numbers } from './numbers'
import { gateRules, type GateType } from '@/lib/logic'
import { define, type Values, type Visualization } from '../types'
import { adder, addition, choose, clocked, gate, gates, type AdderState, type Addition, type ChooseState, type Clocked, type ClockedKind, type GateState } from './models'
import { AdderScene, AdditionScene, ChooseScene, ClockedScene, GateScene } from './scenes'

const alike: Record<GateType, string> = {
  NOT: 'A “no smoking” lamp that is on whenever the engine is off.', AND: 'A press that starts only while both hands are on the buttons.', OR: 'A door bell with two buttons.', NAND: 'A warning that goes quiet only when both doors are shut.',
  NOR: 'A “room free” sign that is lit when neither sensor sees anyone.', XOR: 'A stair light with a switch at each end.', XNOR: 'A check whether two bits are the same.',
}
const logicGates = define<GateState>({
  id: 'logic-gates', size: [800, 330], Scene: GateScene,
  look: 'One logic gate with its inputs on the left and its output on the right. The table lists every possible case, and the current one is marked.',
  together: 'The inputs are signals that are either off, 0, or on, 1. The gate follows one fixed rule and gives a new signal. There is no memory: the same inputs always give the same output.',
  change: ['Flip an input, and another row of the table applies.', 'A small circle on the output reverses a gate: AND becomes NAND, OR becomes NOR.', 'XOR is on when the inputs differ. That is just what adding two bits needs.'],
  limits: 'The output answers at once here. A real gate needs some picoseconds to nanoseconds, and those delays decide how fast a processor can run.',
  parameters: [{ key: 'type', name: 'Gate', type: 'choice', value: 'AND', options: gates.map((g) => [g, g]) }, { key: 'a', name: 'Input A', type: 'switch', value: false }, { key: 'b', name: 'Input B', type: 'switch', value: false, when: (p) => p.type !== 'NOT' }],
  model: { kind: 'still', state: (p) => gate(p.type as GateType, p.a as boolean, p.b as boolean) },
  readings: (s) => [['Inputs', s.type === 'NOT' ? String(Number(s.a)) : `${Number(s.a)} and ${Number(s.b)}`], ['Output', String(Number(s.out))]],
  says: (s) => `${s.type}: ${gateRules[s.type].rule[0].toLowerCase()}${gateRules[s.type].rule.slice(1)} In daily life: ${alike[s.type][0].toLowerCase()}${alike[s.type].slice(1)}`,
  legend: [{ tone: 'mint', mark: 'dash', text: 'Signal is 1' }, { tone: 'plain', mark: 'line', text: 'Signal is 0' }],
  components: [
    { id: 'a', name: 'Input A', purpose: 'One of the questions.', how: 'In a chip, 1 is a voltage near the supply, and 0 a voltage near ground.', term: 'bit', topic: 'number-bases', now: (s) => (s.a ? 'On, 1' : 'Off, 0') },
    { id: 'b', name: 'Input B', purpose: 'The other question.', how: 'Every gate here except NOT has two inputs. NOT has one.', term: 'bit', topic: 'number-bases', now: (s) => (s.type === 'NOT' ? 'NOT has no second input' : s.b ? 'On, 1' : 'Off, 0') },
    { id: 'gate', name: 'Gate', purpose: 'Decides.', how: 'Inside are a few transistors that join the output either to the supply or to ground. The outline of the symbol says which rule it follows.', connects: 'Its output can feed the inputs of further gates.', fails: 'If one transistor is stuck, some rows of the table come out wrong.', term: 'logic-gate', topic: 'logic-gates', now: (s) => gateRules[s.type].rule },
    { id: 'output', name: 'Output', purpose: 'The answer.', how: 'One bit, worked out again whenever an input changes.', topic: 'boolean-algebra', now: (s) => (s.out ? 'On, 1' : 'Off, 0') },
    { id: 'table', name: 'Truth table', purpose: 'Describes the gate completely.', how: 'Two inputs have four combinations, and each row gives the output for one of them.', term: 'truth-table', topic: 'truth-tables' },
  ],
  steps: [
    { title: 'Both, or nothing', text: 'AND gives 1 only when both inputs are 1. Now only A is on, so the output stays 0. Switch on B as well.', set: { a: true }, lit: ['a', 'b', 'gate'], offer: ['a', 'b'] },
    { title: 'One is enough', text: 'OR gives 1 as soon as one input is 1. Both together also count.', set: { type: 'OR', a: true }, lit: ['gate', 'output'], offer: ['a', 'b'] },
    { title: 'The opposite', text: 'NOT has one input and turns it round. In symbols, the small circle stands for this reversal.', set: { type: 'NOT' }, lit: ['gate', 'output'], offer: ['a'] },
    { title: 'The gate that builds all others', text: 'NAND is an AND turned round. With enough NAND gates you can build every other gate, and so a whole computer.', set: { type: 'NAND', a: true, b: true }, lit: ['gate', 'table'], offer: ['a', 'b'] },
    { title: 'Different or not', text: 'XOR is on when its inputs differ. 0 + 1 is 1, and 1 + 1 ends in 0 with a carry: XOR gives exactly the last digit of a sum.', set: { type: 'XOR', a: true }, lit: ['gate', 'table'], offer: ['type', 'a', 'b'] },
  ],
})

const number = (key: string, name: string, value: number) => ({ key, name, type: 'range' as const, value, min: 0, max: 255, show: String })
const binaryAddition = define<Addition>({
  id: 'binary-addition', size: [760, 370], Scene: AdditionScene,
  look: 'Two numbers in binary, one above the other, as you would write them on paper. The result appears below, one column at a time.',
  together: 'Each column adds two bits and what was carried from its right. The result has two digits: one is written down, the other is carried to the left.',
  change: ['Many ones in a row make the carry run through many columns.', 'If the result is larger than 255, eight bits cannot hold it, and the last carry is lost.', 'Subtracting uses the same adder. The second number is flipped bit by bit, and 1 is added.'],
  limits: 'Here the columns follow one another so you can watch them. A real adder has a circuit for every column, all working at once, and faster ones work out the carries in advance.',
  parameters: [{ key: 'op', name: 'Do', type: 'choice', value: 'add', options: [['add', 'Add'], ['subtract', 'Subtract']] }, number('a', 'First number', 53), number('b', 'Second number', 39)],
  model: { kind: 'frames', frames: (p) => addition(p.a as number, p.b as number, p.op === 'subtract'), pace: 1300 },
  readings: (s) => [['In decimal', `${s.a} ${s.subtract ? '−' : '+'} ${s.b} = ${s.exact}`]],
  legend: [{ tone: 'violet', mark: 'fill', text: 'A 1 in a number' }, { tone: 'amber', mark: 'fill', text: 'A carried 1' }, { tone: 'mint', mark: 'fill', text: 'A 1 in the result' }],
  components: [
    { id: 'upper', name: 'First number', purpose: 'What we start with.', how: 'Each place is worth twice as much as the one to its right. Add up the places that hold a 1.', term: 'bit', topic: 'number-bases', now: (s) => `${s.a}` },
    { id: 'lower', name: 'Second number', purpose: 'What is added.', how: 'For a subtraction it is replaced by its two’s complement: all bits flipped, plus 1. Adding that is the same as taking the number away.', topic: 'number-conversions', now: (s) => (s.subtract ? `${s.b}, flipped to ${s.lower}` : `${s.b}`) },
    { id: 'carry', name: 'Carry', purpose: 'Hands a 1 to the next column.', how: '1 + 1 is 2, which is 10 in binary: write 0, carry 1. With a carry coming in it can also be 3, or 11.', topic: 'combinational-circuits', now: (s) => (s.column >= 0 && s.column < 8 ? (s.carries[s.column + 1] ? 'A 1 goes to the left' : 'Nothing is carried') : 'Between columns') },
    { id: 'column', name: 'Column', purpose: 'The place being worked on.', how: 'In a circuit, one full adder does the work of one column.', connects: 'It takes the carry from the right and passes one to the left.', topic: 'combinational-circuits' },
    { id: 'sum', name: 'Result', purpose: 'The answer, one bit for each column.', how: 'A processor also notes in a flag whether a carry was lost at the end.', fails: 'Programs that ignore a lost carry go on with a wrong number. Overflows like this have caused crashes and security holes.', term: 'byte', topic: 'data-representation' },
  ],
  steps: [
    { title: 'Start on the right', text: 'This is 53 + 39 in binary. Only four things can happen in a column: 0, 1, 2 or 3 ones come together.', frames: [0, 1], lit: ['upper', 'lower'] },
    { title: 'Carry on', text: 'Whenever two or three ones meet, a 1 moves to the next column. Watch it travel to the left.', frames: [1, -1] },
    { title: 'A long chain', text: 'In 127 + 1 the carry runs through seven columns. Every column has to wait for the one before. This is why simple adders are slow.', set: { a: 127, b: 1 }, frames: [0, -1] },
    { title: 'Too large', text: '200 + 100 is 300, and eight bits end at 255. The last carry falls off, and 44 remains. Nothing on the paper warns you.', set: { a: 200, b: 100 }, frames: [0, -1] },
    { title: 'Subtract by adding', text: 'To work out 53 − 39, flip all bits of 39, add 1, and add the result to 53. The machine needs no separate circuit for taking away.', technical: 'This is two’s complement: −n is stored as 2⁸ − n. The carry out of the top column is dropped.', set: { op: 'subtract' }, frames: [0, -1], offer: ['a', 'b'] },
  ],
})

const now = (id: string) => (s: AdderState) => `Gives ${Number(!!s.signals[id])}`
const adders = define<AdderState>({
  id: 'half-full-adder', size: [740, 350], Scene: AdderScene,
  look: 'A few gates that add. A half adder adds two bits. A full adder also adds the carry from the column to its right.',
  together: 'One group of gates works out the sum digit, another works out the carry. Join eight full adders in a chain, carry to carry, and you can add two bytes.',
  change: ['One 1 at the inputs: sum 1, carry 0.', 'Two of them: sum 0, carry 1.', 'All three, in the full adder: sum 1, carry 1. That is 3.'],
  limits: 'All gates answer at once here. In a chain of real adders the carry passes through two gates in every column, so the highest digit is ready last.',
  parameters: [{ key: 'kind', name: 'Circuit', type: 'choice', value: 'half', options: [['half', 'Half adder'], ['full', 'Full adder']] }, { key: 'a', name: 'A', type: 'switch', value: false }, { key: 'b', name: 'B', type: 'switch', value: false }, { key: 'c', name: 'Carry in', type: 'switch', value: false, when: (p) => p.kind === 'full' }],
  model: { kind: 'still', state: (p: Values) => adder(p.kind === 'full', { a: !!p.a, b: !!p.b, c: !!p.c }) },
  readings: (s) => [['Ones at the inputs', String(s.total)], ['Carry', String(Number(s.carry))], ['Sum', String(Number(s.sum))]],
  says: (s) => `${s.total} in binary is ${Number(s.carry)}${Number(s.sum)}. The carry is worth 2, the sum is worth 1.`,
  legend: [{ tone: 'mint', mark: 'dash', text: 'Signal is 1' }, { tone: 'plain', mark: 'line', text: 'Signal is 0' }],
  components: [
    { id: 'sum', name: 'XOR gate, the sum', purpose: 'Gives the last digit.', how: 'It is 1 when the inputs differ: 0 + 1 and 1 + 0 both end in 1.', term: 'logic-gate', topic: 'logic-gates', connects: 'In the full adder it also takes the carry from the right into account.', now: now('sum') },
    { id: 'carry', name: 'Carry gate', purpose: 'Gives the carry.', how: 'In the half adder it is an AND: only 1 + 1 carries. In the full adder it is an OR that joins the two ways in which a carry can come about.', term: 'logic-gate', topic: 'combinational-circuits', now: now('carry') },
    { id: 'x1', name: 'First XOR', purpose: 'Adds A and B, without the carry.', how: 'Only in the full adder. Its result meets the incoming carry in the second XOR.', topic: 'combinational-circuits', now: (s) => (s.full ? now('x1')(s) : 'Not in the half adder') },
    { id: 'a1', name: 'AND with the carry', purpose: 'Finds a carry made by the incoming one.', how: 'It is 1 when A and B differ and a carry comes in, so that the total is two.', topic: 'combinational-circuits', now: (s) => (s.full ? now('a1')(s) : 'Not in the half adder') },
    { id: 'a2', name: 'AND of A and B', purpose: 'Finds a carry made by A and B alone.', how: 'It is 1 when both are 1, whatever comes in.', topic: 'combinational-circuits', now: (s) => (s.full ? now('a2')(s) : 'Not in the half adder') },
  ],
  steps: [
    { title: 'Add two bits', text: 'One input is 1, so the answer is 1. The upper gate gives the sum, the lower one the carry. Switch on B as well, and the answer becomes 10, which is 2.', set: { a: true }, lit: ['sum', 'carry'], offer: ['a', 'b'] },
    { title: 'One plus one', text: 'XOR says 0, because the inputs are alike. AND says 1, because both are on. Together they read 10, the binary way of writing two.', set: { a: true, b: true }, lit: ['sum', 'carry'] },
    { title: 'What the half adder cannot do', text: 'In every column but the first there may be a third bit to add: the carry from the right. A full adder takes three inputs.', set: { kind: 'full', a: true, c: true }, lit: ['x1', 'sum'], offer: ['a', 'b', 'c'] },
    { title: 'Two ways to a carry', text: 'A carry appears if A and B are both 1, or if one of them is 1 and a carry comes in. Two AND gates look for the two cases, and an OR joins them.', technical: 'sum = A ⊕ B ⊕ C, and carry = (A ∧ B) ∨ (C ∧ (A ⊕ B)).', set: { kind: 'full', a: true, b: true, c: true }, lit: ['a1', 'a2', 'carry'], offer: ['a', 'b', 'c'] },
    { title: 'Chain them', text: 'The carry of one full adder goes into the next. Eight in a row add two bytes, 64 in a row add the numbers of a modern processor.', set: { kind: 'full', b: true, c: true }, lit: ['carry'] },
  ],
})

const multiplexer = define<ChooseState>({
  id: 'multiplexer', size: [700, 410], Scene: ChooseScene,
  look: 'A multiplexer with four inputs and one output. Two select bits choose which input gets through. It can also be turned round: one input, four outputs.',
  together: 'The select bits form a number from 0 to 3, and that number picks the path. The other inputs are ignored, whatever they do.',
  change: ['Change the select bits, and the path inside moves.', 'Change an input that is not chosen, and nothing happens at the output.', 'Each further select bit doubles the number of paths.'],
  limits: 'The inside is shown as a movable path. A real one is made of gates: each input goes into an AND with its own select pattern, and an OR joins them all.',
  parameters: [{ key: 'way', name: 'Direction', type: 'choice', value: 'mux', options: [['mux', 'Many to one'], ['demux', 'One to many']] }, { key: 's1', name: 'Select bit S1', type: 'switch', value: false }, { key: 's0', name: 'Select bit S0', type: 'switch', value: false },
    ...[true, false, true, false].map((value, n) => ({ key: `d${n}`, name: `Data ${n}`, type: 'switch' as const, value, when: (p: Values) => p.way === 'mux' })), { key: 'input', name: 'Input', type: 'switch', value: true, when: (p) => p.way === 'demux' }],
  model: { kind: 'still', state: (p) => choose(p.way as 'mux', [0, 1, 2, 3].map((n) => !!p[`d${n}`]), !!p.input, !!p.s1, !!p.s0) },
  readings: (s) => [['Chosen', String(s.at)], ['Output', s.way === 'mux' ? String(Number(s.out)) : s.outs.map(Number).join(' ')]],
  says: (s) => s.way === 'mux' ? `Select is ${s.at}, so the output follows D${s.at}, which is ${Number(s.data[s.at])}.` : `Select is ${s.at}, so the input reaches Y${s.at}. All other outputs are 0.`,
  legend: [{ tone: 'mint', mark: 'dash', text: 'Signal is 1' }, { tone: 'violet', mark: 'line', text: 'Select bit is 1' }],
  components: [
    { id: 'data', name: 'Data', purpose: 'The signals that want to get through.', how: 'They can change at any time. Only the chosen one matters.', topic: 'multiplexers', now: (s) => (s.way === 'mux' ? s.data.map(Number).join(' ') : String(Number(s.input))) },
    { id: 'select', name: 'Select bits', purpose: 'Say which path is open.', how: 'Two bits give four numbers, three bits give eight.', topic: 'multiplexers', now: (s) => `They say ${s.at}` },
    { id: 'box', name: 'Multiplexer', purpose: 'Joins one input to the output.', how: 'It compares the select bits with the number of each input, and lets only the match pass.', connects: 'In a processor, multiplexers choose which register goes to the ALU, and which result is kept.', topic: 'multiplexers', now: (s) => `Path ${s.at} is open` },
    { id: 'output', name: 'Output', purpose: 'Carries the chosen signal on.', how: 'It follows the chosen input as long as the select bits stay the same.', topic: 'combinational-circuits' },
  ],
  steps: [
    { title: 'Four want in', text: 'Four inputs share one output. The select bits are 00, so D0 has its turn. Flip another input: nothing happens.', lit: ['data', 'box'], offer: ['s1', 's0'] },
    { title: 'Choose another', text: 'Select is now 10, the number 2. The path moves to D2. This is how one wire can be shared by many.', set: { s1: true }, lit: ['select', 'box'], offer: ['s1', 's0'] },
    { title: 'The way back', text: 'Turned round, one input is sent to one of four outputs. With a demultiplexer at the far end, four conversations can share one line by taking turns.', set: { way: 'demux', s0: true }, lit: ['select', 'output'], offer: ['s1', 's0', 'input'] },
  ],
})

const clockedCircuits = define<Clocked>({
  id: 'clocked-circuits', size: [820, 410], Scene: ClockedScene,
  look: 'A circuit that remembers. Below it, a timing diagram grows from left to right: clock, input and output.',
  together: 'The input may change whenever it likes. Only at the moment when the clock rises does the flip-flop look at it, and keep what it sees until the next rise.',
  change: ['One flip-flop stores one bit. Four side by side, on the same clock, store a number: a register.', 'Feed the output plus 1 back to the input, and the register counts.'],
  limits: 'Edges are perfectly sharp and nothing takes time. A real flip-flop needs its input to be steady shortly before and after the edge, and its output follows a little later.',
  parameters: [{ key: 'kind', name: 'Circuit', type: 'choice', value: 'flipflop', options: [['flipflop', 'Flip-flop'], ['register', 'Register'], ['counter', 'Counter']] }],
  model: { kind: 'frames', frames: (p) => clocked(p.kind as ClockedKind), pace: 1100 },
  readings: (s) => [['Clock', s.clock ? 'high' : 'low'], ['Stored', String(s.rows.at(-1)!.q)]],
  legend: [{ tone: 'amber', mark: 'line', text: 'Clock' }, { tone: 'violet', mark: 'line', text: 'Waiting at the input' }, { tone: 'mint', mark: 'line', text: 'Stored, and at the output' }],
  components: [
    { id: 'input', name: 'Input', purpose: 'What could be stored next.', how: 'It has to be steady when the clock rises. At all other times it does not matter.', topic: 'flip-flops-registers' },
    { id: 'clock', name: 'Clock', purpose: 'Says when.', how: 'A regular pulse that goes to every flip-flop, so that all change at the same moment. A processor at 3 GHz has three billion rising edges a second.', term: 'clock', topic: 'clock-signals', now: (s) => (s.edge ? 'It has just risen' : 'Low, waiting') },
    { id: 'store', name: 'Flip-flops', purpose: 'Keep their bits between two edges.', how: 'Inside, two gates hold each other in place. That loop is what remembers.', connects: 'Registers, counters and the state of every digital machine are made of them.', fails: 'If the input changes exactly at the edge, the flip-flop can hesitate between 0 and 1 for a while.', term: 'register', topic: 'flip-flops-registers', now: (s) => `Holding ${s.rows.at(-1)!.q}` },
    { id: 'output', name: 'Output', purpose: 'Shows what is stored.', how: 'It changes only right after a rising edge.', topic: 'sequential-circuits' },
    { id: 'timing', name: 'Timing diagram', purpose: 'Shows what happened when.', how: 'Time runs to the right. The dotted lines mark rising edges: compare the input just before each line with the output just after it.', topic: 'sequential-circuits' },
  ],
  steps: [
    { title: 'Look only at the edge', text: 'The input changes several times. The output changes only when the clock rises, and takes the value that was waiting just before.', frames: [0, -1] },
    { title: 'Four bits at once', text: 'A register is a row of flip-flops with one clock. The whole number is taken over in the same instant, never half of it.', set: { kind: 'register' }, frames: [0, -1] },
    { title: 'Count', text: 'The output goes through an adder that adds 1, and back to the input. Each tick of the clock moves on by one. The program counter of a processor works like this.', technical: 'With four bits it counts from 0 to 15 and then begins again at 0.', set: { kind: 'counter' }, frames: [0, -1] },
  ],
})

export const visualizations: Visualization[] = [logicGates, binaryAddition, adders, multiplexer, ...numbers, clockedCircuits]
