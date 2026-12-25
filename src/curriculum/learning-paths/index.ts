import { topic } from '../subjects'
import { assumed } from '../prerequisites'
import type { DomainId, LearningPath, PathModule } from '../types'

const m = (id: string, title: string, domain: DomainId, objective: string, topics: string[]): PathModule => ({ id, title, domain, objective, topics })

export const pathGroups: Record<LearningPath['group'], string> = {
  start: 'Start from nothing',
  things: 'Understand a thing you use',
  build: 'Build something',
  deep: 'Go deep',
}

/** Topics appear in the order they are studied. A topic never comes before something it needs. */
export const paths: LearningPath[] = [
  {
    id: 'computer-from-zero', name: 'Understand a computer from zero', group: 'start', tone: 'logic',
    promise: 'Begin with a single electric charge and finish with a machine that has just started up.',
    objectives: ['Explain how a voltage becomes a number, and a number becomes an action', 'Follow one instruction through a processor', 'Describe what each main part of a computer is for', 'Tell the story of start-up from power button to login screen'],
    completion: ['Draw a computer from memory, from transistor to operating system, and explain every arrow', 'Trace one instruction through the processor lab without help', 'Explain to a beginner what happens when they press the power button'],
    modules: [
      m('charge', 'Charge on the move', 'electronics', 'Predict what a simple circuit will do', ['units-prefixes', 'electric-charge', 'conductors-insulators', 'voltage-current-resistance', 'ohms-law', 'resistors-potentiometers']),
      m('switch', 'The silicon switch', 'electronics', 'Describe how a small voltage controls a current', ['semiconductor-materials', 'diodes-transistors']),
      m('numbers', 'Everything is a number', 'digital-logic', 'Represent numbers, text and pictures as bits', ['number-bases', 'number-conversions', 'data-representation']),
      m('decisions', 'Switches that decide', 'digital-logic', 'Build an adder from logic gates', ['boolean-algebra', 'logic-gates', 'truth-tables', 'combinational-circuits', 'multiplexers', 'encoders-decoders']),
      m('remember', 'Circuits that remember', 'digital-logic', 'Explain how a circuit holds a value between clock ticks', ['analog-digital-signals', 'sequential-circuits', 'clock-signals', 'flip-flops-registers', 'counters']),
      m('processor', 'One tick of a processor', 'computer-architecture', 'Trace one instruction from fetch to result', ['what-is-a-computer', 'source-to-machine-code', 'cpu-architecture', 'alu-control-unit', 'cpu-registers', 'instruction-sets', 'fetch-decode-execute']),
      m('memory', 'Fast, slow and permanent', 'computer-architecture', 'Compare the kinds of memory in a computer', ['ram-rom', 'storage-systems']),
      m('board', 'One board, one machine', 'computer-architecture', 'Explain how separate parts start up as one computer', ['bus-architecture', 'motherboards-chipsets', 'bios-uefi', 'boot-sequence']),
      m('system', 'Sharing the machine', 'operating-systems', 'Explain what an operating system does and why programs need one', ['firmware-vs-software', 'bootloaders', 'os-startup', 'kernel-architecture', 'user-kernel-space']),
    ],
  },
  {
    id: 'cpu-executes', name: 'How a CPU executes instructions', group: 'deep', tone: 'logic',
    promise: 'Slow a processor down until you can watch it think, then speed it up again.',
    objectives: ['Explain how readable code becomes machine code', 'Trace an instruction through registers, control unit and arithmetic', 'Explain how pipelines and caches make the same work faster'],
    completion: ['Write a five-instruction program and predict every register after each step', 'Explain a pipeline stall and a cache miss using your own example'],
    modules: [
      m('code', 'From words to numbers', 'computer-architecture', 'Match lines of code to machine instructions', ['what-is-a-computer', 'number-bases', 'number-conversions', 'data-representation', 'source-to-machine-code']),
      m('blocks', 'Blocks that calculate and remember', 'digital-logic', 'Explain how logic circuits add, choose and store', ['truth-tables', 'combinational-circuits', 'multiplexers', 'encoders-decoders', 'sequential-circuits', 'clock-signals', 'flip-flops-registers', 'counters']),
      m('inside', 'Inside the processor', 'computer-architecture', 'Name each part and its job', ['cpu-architecture', 'alu-control-unit', 'cpu-registers', 'instruction-sets']),
      m('cycle', 'Fetch, decode, execute', 'computer-architecture', 'Trace one instruction in full', ['fetch-decode-execute', 'risc-cisc', 'arm-x86']),
      m('faster', 'The same work, faster', 'computer-architecture', 'Explain overlap, guessing and caching', ['cpu-pipelines', 'ram-rom', 'cache-memory']),
    ],
  },
  {
    id: 'internet-works', name: 'How the internet actually works', group: 'start', tone: 'connection',
    promise: 'Follow one click from your finger to a distant server and back.',
    objectives: ['Explain how a message is cut up, addressed and delivered', 'Describe what DNS (the Domain Name System), TLS (Transport Layer Security) and routing each contribute', 'Explain who runs the parts of the internet and how they cooperate'],
    completion: ['Tell the full story of loading a web page, with every step in the right order', 'Use a route trace to explain where a delay comes from'],
    modules: [
      m('network', 'What a network is', 'networking', 'Explain packets, layers and protocols', ['what-is-a-computer', 'networking-fundamentals', 'lan-wan-pan', 'modems-routers']),
      m('numbers', 'Everything is a number', 'digital-logic', 'Explain how any message becomes bits', ['number-bases', 'number-conversions', 'data-representation', 'boolean-algebra']),
      m('signals', 'A bit on a wire', 'electronics', 'Explain how a changing voltage carries a bit', ['units-prefixes', 'electric-charge', 'conductors-insulators', 'voltage-current-resistance', 'analog-digital-signals']),
      m('addresses', 'Names and addresses', 'networking', 'Explain how a device gets an address and looks up a name', ['ip-addressing', 'ipv4-ipv6', 'dhcp', 'dns']),
      m('delivery', 'Finding the way', 'networking', 'Follow a packet across several routers', ['ethernet', 'mac-addresses', 'arp', 'routing-switching', 'tcp-udp', 'nat', 'firewalls']),
      m('private', 'A private conversation', 'security', 'Explain how two strangers agree on a secret in public', ['cryptography-basics', 'http-https', 'tls']),
      m('places', 'Where the answers live', 'networking', 'Describe what happens to a request at its destination', ['servers', 'fiber-optics', 'data-centres', 'cdn']),
      m('whole', 'The whole journey', 'networking', 'Tell the complete story of one click', ['subnetting', 'vlans', 'network-architecture', 'internet-backbone', 'data-across-internet']),
    ],
  },
  {
    id: 'transistor-to-processor', name: 'From transistor to modern processor', group: 'start', tone: 'matter',
    promise: 'Follow one idea, the switch, from a crystal to a chip with billions of them.',
    objectives: ['Explain how doped silicon becomes a switch', 'Build arithmetic and memory from switches', 'Describe how a modern chip is designed and made'],
    completion: ['Explain how a voltage on a gate ends up as the answer to a sum', 'Put the main steps of making a chip in order and explain each'],
    modules: [
      m('crystal', 'A deliberately impure crystal', 'electronics', 'Explain doping and junctions', ['electric-charge', 'conductors-insulators', 'semiconductor-materials']),
      m('switch', 'The silicon switch', 'electronics', 'Describe how a gate opens a channel', ['units-prefixes', 'voltage-current-resistance', 'ohms-law', 'resistors-potentiometers', 'diodes-transistors']),
      m('gates', 'From switches to sums', 'digital-logic', 'Build an adder from gates', ['number-bases', 'boolean-algebra', 'logic-gates', 'truth-tables', 'combinational-circuits', 'multiplexers']),
      m('memory', 'From switches to memory', 'digital-logic', 'Explain how a bit is held', ['analog-digital-signals', 'sequential-circuits', 'clock-signals', 'flip-flops-registers']),
      m('processor', 'A processor', 'computer-architecture', 'Name the parts of a processor and what each is built from', ['what-is-a-computer', 'evolution-of-computing', 'cpu-architecture', 'bus-architecture', 'motherboards-chipsets']),
      m('fabrication', 'Making it real', 'emerging', 'Describe how a chip is manufactured', ['chip-fabrication']),
      m('modern', 'The edge of what is possible', 'emerging', 'Explain what a new generation of chips changes', ['em-waves', 'advanced-semiconductor-manufacturing', 'nanotechnology']),
    ],
  },
  {
    id: 'smartphone', name: 'How a smartphone works', group: 'things', tone: 'machines',
    promise: 'Open the most complicated object you own, one layer at a time.',
    objectives: ['Explain what sits on a phone’s main chip', 'Describe how its radios divide the work', 'Explain how apps are kept apart and data is protected'],
    completion: ['Trace “take a photo and send it” through every layer of a phone', 'Explain which hardware protects a lost phone'],
    modules: [
      m('chip', 'A computer on one chip', 'computer-architecture', 'Name the blocks on a phone chip', ['parallel-processing', 'gpu-architecture', 'system-on-chip']),
      m('senses', 'Touch, motion and light', 'embedded', 'Explain how the phone senses the world', ['gpio', 'adc-dac', 'sensor-integration']),
      m('waves', 'Invisible connections', 'wireless', 'Explain how a wave carries data', ['em-waves', 'frequency-wavelength', 'amplitude-phase', 'antennas', 'modulation']),
      m('networks', 'Three networks at once', 'networking', 'Compare mobile, Wi-Fi and Bluetooth links', ['cellular-networks', 'access-points', 'wifi-standards', 'bluetooth']),
      m('system', 'Android, from kernel to app', 'operating-systems', 'Explain how apps share the hardware safely', ['process-management', 'file-systems', 'interrupt-handling', 'device-drivers', 'linux-internals', 'hardware-abstraction', 'android-architecture']),
      m('trust', 'If you lose it', 'security', 'Explain how hardware protects your data', ['hardware-security', 'cryptography-basics', 'root-of-trust', 'secure-boot', 'encryption-hardware']),
      m('learning', 'A phone that recognises you', 'emerging', 'Explain what a neural processor does', ['machine-learning-basics', 'cache-memory', 'ai-hardware', 'neural-processing-units']),
    ],
  },
  {
    id: 'smartwatch', name: 'How a smartwatch works', group: 'things', tone: 'machines',
    promise: 'Find out how a whole computer fits on a wrist and lasts the day.',
    objectives: ['Explain how a watch senses movement and heartbeat', 'Describe how it shares work with a phone', 'Explain how it survives on a tiny battery'],
    completion: ['Explain how a watch shows the time all day without emptying its battery', 'Trace a heartbeat from skin to graph'],
    modules: [
      m('small', 'A computer with one job', 'embedded', 'Tell a microcontroller from a microprocessor', ['what-is-embedded', 'mpu-vs-mcu', 'gpio', 'timers-interrupts']),
      m('senses', 'Sensing a body', 'embedded', 'Read a sensor and judge its accuracy', ['adc-dac', 'sensor-integration', 'pwm', 'actuators']),
      m('links', 'Staying in touch', 'networking', 'Explain how a watch and phone share data', ['networking-fundamentals', 'lan-wan-pan', 'modems-routers', 'bluetooth']),
      m('tracker', 'From sensor to step count', 'iot', 'Explain how movement becomes a number', ['what-is-iot', 'iot-architecture', 'iot-sensors-actuators', 'fitness-trackers']),
      m('chip', 'Everything on one chip', 'computer-architecture', 'Name the blocks of a watch chip', ['parallel-processing', 'gpu-architecture', 'system-on-chip']),
      m('watch', 'The whole watch', 'iot', 'Explain how the parts work as one', ['smartwatches', 'iot-power']),
      m('pay', 'Paying with your wrist', 'wireless', 'Explain how a watch acts as a bank card', ['frequency-wavelength', 'nfc-rfid']),
    ],
  },
  {
    id: 'wifi-to-internet', name: 'Understand Wi-Fi from hardware to internet', group: 'things', tone: 'connection',
    promise: 'Understand every step between pressing play and hearing music.',
    objectives: ['Explain how data is carried by a radio wave', 'Describe how devices share the air without shouting over each other', 'Follow a request from an access point to a distant server'],
    completion: ['Explain why Wi-Fi is slow in one room, and test your explanation', 'Trace a song from server to speaker'],
    modules: [
      m('waves', 'Fields that travel', 'wireless', 'Explain frequency, wavelength, amplitude and phase', ['em-waves', 'frequency-wavelength', 'amplitude-phase', 'signal-propagation']),
      m('carry', 'Making a wave carry data', 'wireless', 'Explain modulation and what an antenna does', ['antennas', 'modulation', 'interference']),
      m('home', 'The network at home', 'networking', 'Name each box and what it does', ['networking-fundamentals', 'lan-wan-pan', 'ethernet', 'modems-routers', 'access-points', 'wifi-standards']),
      m('wifi', 'Wi-Fi in the air', 'wireless', 'Explain how devices share a channel', ['wifi-communication']),
      m('safe', 'Private in public', 'security', 'Explain how wireless traffic is protected', ['cryptography-basics', 'rf-fundamentals', 'radio-communication', 'wireless-security']),
      m('beyond', 'Beyond the router', 'networking', 'Follow a request out to a server', ['ip-addressing', 'dns', 'tcp-udp', 'nat', 'http-https', 'servers']),
    ],
  },
  {
    id: 'smart-home', name: 'How a smart home works', group: 'things', tone: 'machines',
    promise: 'Know what happens between saying “lights off” and the room going dark.',
    objectives: ['Explain the job of each layer in a connected home', 'Compare the languages smart devices speak', 'Set up rules and protections you can trust'],
    completion: ['Draw your own home, or an imagined one, with every device, link and account', 'Explain which parts would still work without the internet'],
    modules: [
      m('things', 'Objects that go online', 'iot', 'Explain what makes an object part of the Internet of Things', ['what-is-iot', 'iot-architecture', 'iot-sensors-actuators']),
      m('links', 'Low-power networks', 'networking', 'Compare the short-range links used at home', ['bluetooth', 'ethernet', 'mac-addresses', 'ip-addressing', 'arp', 'routing-switching', 'zigbee', 'ipv4-ipv6', 'thread']),
      m('languages', 'Shared languages', 'iot', 'Explain how products from different makers cooperate', ['device-to-device', 'tcp-udp', 'nat', 'device-to-cloud', 'mqtt', 'matter']),
      m('devices', 'The devices themselves', 'iot', 'Explain what is inside four common products', ['smart-speakers', 'smart-cameras', 'smart-appliances', 'smart-tvs']),
      m('rules', 'A home that acts by itself', 'iot', 'Write rules that fail safely', ['smart-home-ecosystems', 'home-automation']),
      m('protect', 'Keeping it yours', 'security', 'Protect a home full of small computers', ['hardware-security', 'attack-surfaces', 'firewalls', 'iot-security']),
    ],
  },
  {
    id: 'servers-data-centres', name: 'Understand servers and data centres', group: 'things', tone: 'connection',
    promise: 'Visit the buildings where your photos live, and learn what keeps them running.',
    objectives: ['Explain how a server is built to survive failure', 'Describe how power, cooling and networks shape a building', 'Explain how one machine is shared by many customers'],
    completion: ['Follow a photo from your phone to the drives that hold it', 'Find the single points of failure in a small service and remove two'],
    modules: [
      m('answer', 'Computers that answer', 'networking', 'Explain what a server does', ['tcp-udp', 'servers']),
      m('storage', 'Where data rests', 'infrastructure', 'Compare drives and ways to combine them', ['hdd-ssd', 'cache-memory', 'storage-controllers', 'raid', 'file-systems', 'nas-san']),
      m('machine', 'Inside a server', 'infrastructure', 'Explain what makes a server different', ['server-hardware', 'parallel-processing', 'server-cpu-memory']),
      m('network', 'Joining thousands of machines', 'networking', 'Explain how data centres are connected', ['fiber-optics', 'data-centres', 'routing-switching', 'subnetting', 'vlans', 'firewalls', 'network-architecture']),
      m('building', 'The building', 'infrastructure', 'Follow power in and heat out', ['data-centre-architecture', 'cooling-power']),
      m('sharing', 'Many computers in one', 'infrastructure', 'Compare virtual machines and containers', ['virtual-memory', 'virtualization', 'hypervisors']),
      m('staying-up', 'Staying up', 'infrastructure', 'Design a service that survives a failure', ['redundancy', 'high-availability', 'cloud-infrastructure']),
    ],
  },
  {
    id: 'first-iot-device', name: 'Build your first IoT device', group: 'build', tone: 'code',
    promise: 'Go from a blinking light to a sensor that reports to your phone.',
    objectives: ['Wire and read a sensor safely', 'Write firmware that measures, sleeps and sends', 'Send readings to a service without exposing your network'],
    completion: ['Plan, and if you have the parts build, a sensor that reports a reading every ten minutes', 'Explain every wire and every message in your design'],
    modules: [
      m('circuit', 'Safe first circuits', 'electronics', 'Build a circuit without harming yourself or the parts', ['ohms-law', 'resistors-potentiometers', 'electrical-safety', 'analog-digital-signals']),
      m('board', 'Meet the board', 'embedded', 'Load a program that blinks a light', ['what-is-embedded', 'mpu-vs-mcu', 'arduino', 'relays-switches', 'gpio']),
      m('sense', 'Reading the world', 'embedded', 'Read and calibrate a sensor', ['adc-dac', 'sensor-integration', 'uart', 'spi', 'i2c']),
      m('firmware', 'Firmware that behaves', 'embedded', 'Structure a program that reacts and sleeps', ['timers-interrupts', 'firmware-development', 'esp32']),
      m('connect', 'Joining the network', 'networking', 'Explain how your device reaches the internet', ['networking-fundamentals', 'lan-wan-pan', 'modems-routers', 'ip-addressing', 'tcp-udp', 'nat']),
      m('report', 'Reporting home', 'iot', 'Publish a reading that a phone can show', ['what-is-iot', 'iot-architecture', 'device-to-cloud', 'mqtt']),
      m('protect', 'Before you leave it running', 'security', 'Check your own device against a short baseline', ['hardware-security', 'attack-surfaces', 'routing-switching', 'firewalls', 'iot-security']),
    ],
  },
  {
    id: 'connected-product', name: 'Build your own connected device', group: 'build', tone: 'machines',
    promise: 'Take a working prototype and make it something you could trust for years.',
    objectives: ['Move from a development board to your own circuit board', 'Design for battery life, updates and a long service', 'Give each device an identity and protect its firmware'],
    completion: ['Write a complete design for one product: circuit, firmware, connection, security and end of life', 'Explain what happens if an update fails halfway'],
    modules: [
      m('design', 'A circuit of your own', 'electronics', 'Take a schematic to a finished board', ['circuit-analysis', 'power-regulation', 'pcb-fundamentals']),
      m('parts', 'Choosing parts that last', 'iot', 'Choose sensors and actuators for a product', ['iot-sensors-actuators', 'iot-power']),
      m('debug', 'Bringing it to life', 'embedded', 'Find faults in a new board methodically', ['multimeters-oscilloscopes', 'hardware-debugging']),
      m('identity', 'A device that can prove itself', 'security', 'Give each unit its own identity', ['hardware-security', 'cryptography-basics', 'root-of-trust', 'device-identity']),
      m('protect', 'Firmware you can trust', 'security', 'Make sure only genuine firmware runs', ['bootloaders', 'secure-boot', 'attack-surfaces', 'firmware-security']),
      m('update', 'Updating from afar', 'iot', 'Design an update that cannot break the device', ['device-to-cloud', 'ota-updates']),
      m('life', 'A long and honest life', 'iot', 'Plan support, transfer and retirement', ['smart-home-ecosystems', 'iot-lifecycle']),
    ],
  },
  {
    id: 'robot-from-scratch', name: 'Build a robot from scratch', group: 'build', tone: 'machines',
    promise: 'From a spinning motor to a small robot that notices its surroundings.',
    objectives: ['Choose motors, drivers and sensors that suit each other', 'Use feedback to make movement accurate', 'Plan a complete robot and test it safely'],
    completion: ['Plan a line-following robot in full: parts, wiring, program, tests and stop button', 'Explain what each part of its control loop does'],
    modules: [
      m('idea', 'What a robot is', 'robotics', 'Describe any robot as a loop of sensing, planning and acting', ['robotics-fundamentals', 'robot-anatomy', 'mechanical-systems']),
      m('power', 'Power and safety', 'electronics', 'Supply motors without harming the electronics', ['power-energy', 'electrical-safety', 'series-parallel', 'ac-dc', 'capacitors-inductors', 'diodes-transistors']),
      m('brain', 'A small brain', 'embedded', 'Write a program that reads and controls pins', ['arduino', 'relays-switches', 'gpio', 'timers-interrupts', 'pwm']),
      m('muscles', 'Making it move', 'robotics', 'Drive a motor in both directions', ['motors-servos', 'motor-drivers', 'encoders']),
      m('senses', 'Making it notice', 'robotics', 'Choose and read sensors for a robot', ['adc-dac', 'sensor-integration', 'robot-sensors']),
      m('control', 'Measure, compare, correct', 'robotics', 'Tune a feedback loop', ['control-systems', 'pid-control', 'robot-movement']),
      m('whole', 'One small robot', 'robotics', 'Bring every part together', ['microcontroller-robots']),
    ],
  },
  {
    id: 'raspberry-pi-linux', name: 'Understand Raspberry Pi and embedded Linux', group: 'build', tone: 'code',
    promise: 'See what a small Linux computer does from power-on, then make it do your job.',
    objectives: ['Explain how a Raspberry Pi starts and what each part does', 'Describe how Linux shares and protects the machine', 'Outline how a custom Linux image is built'],
    completion: ['Explain every stage between power-on and a running program', 'List what you would remove from an image for a single-purpose device, and why'],
    modules: [
      m('board', 'The board', 'embedded', 'Tell a microprocessor board from a microcontroller board', ['what-is-embedded', 'mpu-vs-mcu', 'raspberry-pi']),
      m('start', 'From power to prompt', 'operating-systems', 'Follow the start-up sequence', ['firmware-vs-software', 'bootloaders', 'os-startup']),
      m('kernel', 'Inside the kernel', 'operating-systems', 'Explain how Linux shares the machine', ['kernel-architecture', 'user-kernel-space', 'system-calls', 'gpio', 'timers-interrupts', 'process-management', 'file-systems']),
      m('hardware', 'Reaching the hardware', 'operating-systems', 'Explain how a program controls a pin', ['interrupt-handling', 'device-drivers', 'linux-internals']),
      m('image', 'An image of your own', 'embedded', 'Outline how a small Linux system is built', ['firmware-development', 'embedded-linux']),
      m('network', 'On the network, safely', 'security', 'Protect a small networked computer', ['hardware-security', 'attack-surfaces']),
    ],
  },
  {
    id: 'hardware-security-roadmap', name: 'Hardware security engineer roadmap', group: 'deep', tone: 'connection',
    promise: 'Learn how devices are attacked in principle, so that you can design ones that hold.',
    objectives: ['Model threats before choosing defences', 'Explain how trust is built from silicon upwards', 'Describe physical attacks as concepts and design against them', 'Plan an authorised, isolated assessment of your own equipment'],
    completion: ['Write a threat model and defence plan for one device you own', 'Design a start-up and update process that survives a single fault', 'Write an assessment plan with permission, scope, isolation and reporting'],
    modules: [
      m('think', 'Thinking like a defender', 'security', 'Rank what could go wrong', ['hardware-security', 'attack-surfaces', 'hardware-threat-modelling', 'cryptography-basics']),
      m('build', 'Know what you protect', 'embedded', 'Explain how firmware is built and debugged', ['firmware-development', 'uart', 'multimeters-oscilloscopes', 'hardware-debugging']),
      m('trust', 'Trust from silicon up', 'security', 'Explain a chain of trust', ['root-of-trust', 'secure-boot', 'tpm', 'hsm', 'encryption-hardware', 'device-identity']),
      m('memory', 'Walls inside the machine', 'operating-systems', 'Explain how memory is separated', ['kernel-architecture', 'user-kernel-space', 'cache-memory', 'virtual-memory']),
      m('low-level', 'The lowest software', 'security', 'Protect firmware and memory', ['firmware-security', 'uefi-security', 'memory-protection']),
      m('board', 'What a board reveals', 'electronics', 'Read a board for its power, ports and test points', ['circuit-analysis', 'power-regulation', 'pcb-fundamentals']),
      m('physical', 'When someone holds the device', 'security', 'Explain physical attacks as concepts, and their defences', ['jtag-swd', 'debug-security', 'side-channels', 'fault-injection']),
      m('systems', 'Whole systems', 'security', 'Defend devices, networks and supply chains', ['secure-communication', 'supply-chain-security']),
      m('assess', 'Checking your own work', 'security', 'Plan an authorised, isolated assessment', ['defensive-analysis']),
    ],
  },
]

export const getPath = (id: string) => paths.find((p) => p.id === id)
export const topicsInPath = (path: LearningPath) => path.modules.flatMap((mod) => mod.topics)
export const pathsWith = (topicId: string) => paths.filter((p) => topicsInPath(p).includes(topicId))
export const minutesOf = (ids: string[]) => ids.reduce((sum, id) => sum + topic(id).minutes, 0)
/** What a path expects you to know already. Empty for paths that start from nothing. */
export const assumedBy = (path: LearningPath) => assumed(topicsInPath(path))
