import { topics } from '../subjects'
import type { Dependency, Relation, Thread } from '../types'

/** Every topic-to-topic dependency, with its reason. Read from the topics, so it can never disagree with them. */
export const dependencies: Dependency[] = topics.flatMap((t) => t.prerequisites.map((p) => ({ from: p.topic, to: t.id, why: p.why })))

/** How whole domains feed each other. The atlas draws these. */
export const relations: Relation[] = [
  { from: 'electronics', to: 'digital-logic', verb: 'supplies the switches for' },
  { from: 'electronics', to: 'embedded', verb: 'connects the outside world to' },
  { from: 'electronics', to: 'wireless', verb: 'drives the antennas of' },
  { from: 'electronics', to: 'robotics', verb: 'powers the motors in' },
  { from: 'electronics', to: 'emerging', verb: 'is pushed to its limits by' },
  { from: 'digital-logic', to: 'computer-architecture', verb: 'is the building material of' },
  { from: 'digital-logic', to: 'networking', verb: 'provides the binary used by' },
  { from: 'digital-logic', to: 'emerging', verb: 'becomes custom silicon in' },
  { from: 'computer-architecture', to: 'embedded', verb: 'shrinks into' },
  { from: 'computer-architecture', to: 'operating-systems', verb: 'is shared out by' },
  { from: 'computer-architecture', to: 'infrastructure', verb: 'is multiplied by' },
  { from: 'computer-architecture', to: 'security', verb: 'anchors trust for' },
  { from: 'computer-architecture', to: 'emerging', verb: 'is reinvented by' },
  { from: 'embedded', to: 'operating-systems', verb: 'shows on a small scale the interrupts of' },
  { from: 'embedded', to: 'iot', verb: 'runs the devices of' },
  { from: 'embedded', to: 'robotics', verb: 'closes the control loop in' },
  { from: 'embedded', to: 'security', verb: 'creates the firmware protected by' },
  { from: 'operating-systems', to: 'infrastructure', verb: 'runs the servers in' },
  { from: 'operating-systems', to: 'security', verb: 'enforces the boundaries studied in' },
  { from: 'operating-systems', to: 'robotics', verb: 'hosts the software of' },
  { from: 'networking', to: 'wireless', verb: 'sends its packets over' },
  { from: 'networking', to: 'iot', verb: 'carries the messages of' },
  { from: 'networking', to: 'infrastructure', verb: 'connects the machines in' },
  { from: 'networking', to: 'security', verb: 'creates the exposure managed by' },
  { from: 'wireless', to: 'iot', verb: 'links the sensors of' },
  { from: 'wireless', to: 'emerging', verb: 'reaches higher bands in' },
  { from: 'security', to: 'iot', verb: 'protects' },
  { from: 'iot', to: 'emerging', verb: 'brings intelligence to the edge in' },
  { from: 'robotics', to: 'emerging', verb: 'gives a body to' },
]

export const threads: Thread[] = [
  {
    id: 'charge-to-processor', name: 'From charge to a processor', summary: 'How something you cannot see ends up running a program.',
    topics: ['electric-charge', 'voltage-current-resistance', 'diodes-transistors', 'logic-gates', 'cpu-architecture'],
  },
  {
    id: 'binary-to-computer', name: 'From binary to a computer', summary: 'Why counting in twos leads to a machine that calculates.',
    topics: ['number-bases', 'logic-gates', 'combinational-circuits', 'cpu-architecture'],
  },
  {
    id: 'chip-to-watch', name: 'From a small chip to a smartwatch', summary: 'How a one-job computer grows into something you wear.',
    topics: ['what-is-embedded', 'mpu-vs-mcu', 'iot-architecture', 'smartwatches'],
  },
  {
    id: 'address-to-internet', name: 'From an address to the internet', summary: 'How naming one device leads to connecting all of them.',
    topics: ['ip-addressing', 'routing-switching', 'network-architecture', 'internet-backbone'],
  },
  {
    id: 'firmware-to-drivers', name: 'From firmware to device drivers', summary: 'The relay of programs between pressing power and using a printer.',
    topics: ['firmware-vs-software', 'bootloaders', 'kernel-architecture', 'device-drivers'],
  },
  {
    id: 'voltage-to-robot', name: 'From a voltage to a robot', summary: 'How measuring something small becomes moving something real.',
    topics: ['voltage-current-resistance', 'analog-digital-signals', 'sensor-integration', 'microcontroller-robots'],
  },
]
