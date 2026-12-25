import type { Lab } from './types'

export const labs: Lab[] = [
  {
    id: 'logic', name: 'Logic gates', domain: 'digital-logic', topic: 'logic-gates',
    question: 'What can you decide with a few switches?',
    summary: 'Flip inputs, watch signals travel, and see every gate’s truth table light up as you go.',
    tryThis: ['Find the two gates whose tables are exact opposites of each other.', 'Open the half adder and make both outputs change with one switch.', 'In the multiplexer, use “select” to choose which input reaches the output.'],
  },
  {
    id: 'circuit', name: 'Simple circuit', domain: 'electronics', topic: 'ohms-law',
    question: 'Why does an LED need a resistor?',
    summary: 'Change voltage and resistance, and watch current, brightness and heat respond.',
    tryThis: ['Lower the voltage until the LED goes out. It stops well before zero.', 'Find a resistance that keeps the current near 10 mA at 9 V.', 'Reduce the resistance and watch how quickly the current climbs.'],
  },
  {
    id: 'signal', name: 'Signal scope', domain: 'electronics', topic: 'analog-digital-signals',
    question: 'What does a computer miss between samples?',
    summary: 'Shape a waveform, sample it, and see when the digital copy stops telling the truth.',
    tryThis: ['Set the sample rate just above twice the frequency. The shape barely survives.', 'Drop below twice the frequency and look for a slow wave that is not really there.', 'Add noise, then see whether more samples help you find the signal.'],
  },
  {
    id: 'cpu', name: 'Inside a processor', domain: 'computer-architecture', topic: 'fetch-decode-execute',
    question: 'What happens in a single step of a program?',
    summary: 'Step through a tiny program and follow each value between memory, registers and the ALU.',
    tryThis: ['Step slowly and name the stage before you read it.', 'Watch the program counter when the jump is taken.', 'Predict the final value in memory before the program halts.'],
  },
  {
    id: 'packet', name: 'Packet journey', domain: 'networking', topic: 'data-across-internet',
    question: 'Who can read your message on the way?',
    summary: 'Send a message across the internet, unwrap its layers, and see what each hop can read.',
    tryThis: ['Turn encryption off and check what the café router sees.', 'Watch which addresses change at each hop, and which stay the same.', 'Turn encryption on. The addresses are still visible. Why must they be?'],
  },
  {
    id: 'motherboard', name: 'Motherboard explorer', domain: 'computer-architecture', topic: 'motherboards-chipsets',
    question: 'What is everything on this board for?',
    summary: 'Turn a motherboard in your hands, pick a component, and see what it talks to.',
    tryThis: ['Find the parts closest to the processor. Why might they need to be close?', 'Follow the path from storage to processor.', 'Select the voltage regulators and look at where they sit.'],
  },
]

/** Named here so the bench can show what is coming without a dead link. */
export const plannedLabs = [
  { name: 'Breadboard', summary: 'Place parts and wires freely, then power them up.' },
  { name: 'Filter designer', summary: 'Combine resistors and capacitors to shape a signal.' },
  { name: 'Bus analyser', summary: 'Read I²C and SPI traffic one bit at a time.' },
]

export const getLab = (id: string) => labs.find((lab) => lab.id === id)
