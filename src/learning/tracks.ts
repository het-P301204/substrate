/** The fifteen paths that come with the app. Each is a list of modules, and the order inside comes from the prerequisites, never from memory. */
import { allBefore, assumed, domains, getTopic, lessonsIn, subjects, topicsIn, type Level, type StratumId, type Topic } from '@/content'
import { builtIn, experiments, type BuiltIn } from './catalogue'
import type { Track } from './types'

/** A whole subject is written `*subject`, everything else is a topic. */
type Part = [title: string, objective: string, parts: string]
interface Source { id: string; name: string; tone: StratumId; about: string; objectives: string[]; completion: string[]; parts: Part[] }

const spread = (parts: string) => parts.split(' ').flatMap((p) => (p.startsWith('*') ? subjects.find((s) => s.id === p.slice(1))!.chapters.flatMap((c) => c.topics.map((t) => t.id)) : [p]))
/** Puts modules in their order. A topic that something earlier needs is moved forward to where it is needed. */
export function arrange(modules: Track['modules']): Track['modules'] {
  const all = new Set(modules.flatMap((m) => m.topics)), placed = new Set<string>()
  return modules.map((m) => {
    const topics: string[] = [], place = (id: string) => {
      if (placed.has(id)) return
      placed.add(id)
      for (const p of getTopic(id)!.prerequisites) if (all.has(p.topic)) place(p.topic)
      topics.push(id)
    }
    m.topics.forEach(place)
    return { ...m, topics }
  }).filter((m) => m.topics.length)
}

const levels: Record<Level, string> = { 1: 'Beginnings', 2: 'Foundations', 3: 'In depth', 4: 'At the edge' }
const goals: Record<Level, string> = { 1: 'Explain the first ideas in your own words', 2: 'Use the basics without looking them up', 3: 'Work on real problems, and say why your solution holds', 4: 'Follow current engineering, and judge its trade-offs' }
const everything: Track['modules'] = ([1, 2, 3, 4] as Level[]).flatMap((level) => domains.map((d) => ({ title: `${levels[level]}: ${d.name}`, objective: goals[level], topics: topicsIn(d.id).filter((t) => t.level === level).map((t) => t.id) }))).filter((m) => m.topics.length)

const sources: Source[] = [
  {
    id: 'complete-electronics', name: 'Complete Electronics Beginner to Advanced', tone: 'matter',
    about: 'From a single charge to a board that you designed, had made, and powered from a battery.',
    objectives: ['Predict currents and voltages in a circuit before you build it', 'Choose parts from their datasheets', 'Design a switching stage, a filter and a power supply', 'Lay out a board that works the first time, or find out why it does not'],
    completion: ['Design a small circuit from a requirement, and explain every part on it', 'Measure it with a multimeter or oscilloscope, and explain each difference from your calculation', 'Bring one board from schematic to a finished file for the factory'],
    parts: [
      ['Charge, voltage and current', 'Predict what a simple circuit does', '*electricity'],
      ['The parts on every board', 'Name each part and say what it is there for', '*components'],
      ['Measuring and calculating', 'Check a circuit on paper and on the bench', '*practical-electronics'],
      ['Designing circuits', 'Turn a requirement into a circuit', '*circuit-design'],
      ['Power', 'Supply a device from the wall or from a battery', '*power-engineering'],
      ['Boards', 'Lay out a board that can be made', '*pcb-engineering'],
    ],
  },
  {
    id: 'computer-hardware', name: 'Computer Hardware Engineering', tone: 'logic',
    about: 'Everything inside the case: the parts of a computer, how they are wired together, and how they are powered, cooled and brought up.',
    objectives: ['Name every large part on a motherboard and what it talks to', 'Follow data from a disk to the processor and back', 'Read the specification of a computer critically', 'Narrow down a hardware fault'],
    completion: ['Draw the block diagram of your own computer from what its tools report', 'Explain the start of a computer up to the first program of the operating system', 'Compare two machines for one purpose, with reasons'],
    parts: [
      ['Electricity you need', 'Read voltages, currents and signals', 'units-prefixes electric-charge conductors-insulators voltage-current-resistance ohms-law power-energy ac-dc resistors-potentiometers capacitors-inductors semiconductor-materials diodes-transistors analog-digital-signals multimeters-oscilloscopes'],
      ['From switches to logic', 'Explain how switches add and remember', 'number-bases number-conversions data-representation boolean-algebra logic-gates truth-tables combinational-circuits multiplexers sequential-circuits clock-signals flip-flops-registers'],
      ['The processor', 'Follow one instruction', 'what-is-a-computer evolution-of-computing source-to-machine-code cpu-architecture alu-control-unit cpu-registers instruction-sets fetch-decode-execute risc-cisc arm-x86'],
      ['Memory and storage', 'Explain why there are so many kinds of memory', 'ram-rom main-memory cache-memory storage-systems hdd-ssd nand-flash sata nvme raid storage-controllers'],
      ['The board', 'Trace the connections of a mainboard', 'bus-architecture motherboards-chipsets system-on-chip bios-uefi boot-sequence power-regulation switching-converters pcb-fundamentals'],
      ['Faster machines', 'Say what makes one processor faster than another', 'cpu-pipelines modern-processors parallel-processing gpu-architecture multicore-systems'],
      ['Machines that never stop', 'Describe what is different in a server', 'server-hardware server-cpu-memory cooling-power'],
    ],
  },
  {
    id: 'computer-architecture', name: 'Computer Architecture', tone: 'logic',
    about: 'How a processor is built, instructed and made fast, from the first logic gate to several cores that share memory.',
    objectives: ['Build an arithmetic unit from gates', 'Write and trace small assembly programs', 'Explain pipelines, caches and virtual memory with numbers', 'Judge claims about the speed of a processor'],
    completion: ['Trace ten instructions by hand, with every register', 'Calculate the average memory access time of a cache', 'Explain why two cores can disagree about memory, and what prevents it'],
    parts: [
      ['Numbers', 'Represent anything as bits', '*numbers-and-data'],
      ['Logic', 'Build circuits that decide', 'boolean-algebra logic-gates truth-tables combinational-circuits multiplexers encoders-decoders'],
      ['Memory and time', 'Build circuits that remember', '*sequential'],
      ['The machine', 'Name the parts of a computer', '*computing-foundations'],
      ['The processor', 'Trace a program', '*processor'],
      ['Memory', 'Explain the hierarchy', '*memory'],
      ['Speed', 'Explain overlap, guessing and parallel work', '*performance'],
      ['The platform', 'Explain how the parts start as one machine', '*platform'],
      ['Your own processor', 'Describe how a processor becomes a chip', 'fpga risc-v asic'],
    ],
  },
  {
    id: 'os-internals', name: 'Operating Systems Internals', tone: 'code',
    about: 'What happens between your program and the hardware: processes, memory, files, drivers, and how Linux, Windows, Android and iOS solve the same problems.',
    objectives: ['Follow a system call from the program into the kernel and back', 'Explain scheduling, locking and paging with examples', 'Use the tools of a system to see what it is doing', 'Compare four real systems fairly'],
    completion: ['Read the list of processes on your own system and explain ten of them', 'Finish the scheduler, or the memory manager, and test it', 'Explain a deadlock, and how to rule it out'],
    parts: [
      ['The machine below', 'Explain what a kernel has to share', 'what-is-a-computer cpu-architecture cpu-registers instruction-sets fetch-decode-execute ram-rom source-to-machine-code'],
      ['Starting up', 'Tell the story from power button to login', '*startup'],
      ['The kernel', 'Explain how one machine serves many programs', '*kernel'],
      ['Hardware and software', 'Explain interrupts and drivers', '*hardware-software'],
      ['Memory in depth', 'Follow an address to its page', 'cache-memory virtual-memory'],
      ['Real systems', 'Compare Linux, Windows, Android and iOS', '*real-systems'],
      ['Systems inside systems', 'Explain machines and containers', 'virtualization hypervisors containers'],
    ],
  },
  {
    id: 'networking-complete', name: 'Networking from Fundamentals to Advanced', tone: 'connection',
    about: 'From two computers on one cable to routes between companies: addresses, switching, routing, services, and how to find a fault.',
    objectives: ['Plan the addresses of a small company', 'Explain what a switch, a router and a firewall each decide', 'Read a packet capture', 'Find a network fault in an orderly way'],
    completion: ['Design a network with three subnets and explain every rule', 'Repair the broken network in the lab without help', 'Tell the whole story of one click, layer by layer'],
    parts: [
      ['The first network', 'Explain packets, layers and local networks', 'networking-fundamentals lan-wan-pan network-performance ethernet network-media mac-addresses modems-routers access-points'],
      ['Numbers for addresses', 'Read and write binary', 'number-bases number-conversions'],
      ['Addresses and names', 'Give out addresses and look up names', '*addressing'],
      ['Conversations', 'Explain how data arrives complete and private', 'tcp-udp http-https application-protocols tls quic'],
      ['Directing traffic', 'Decide where a packet goes, and whether it may', 'routing-switching dynamic-routing vlans nat firewalls vpn-tunnelling'],
      ['Without cables', 'Set up and judge a wireless network', 'em-waves frequency-wavelength signal-propagation wifi-standards wifi-communication'],
      ['Services and places', 'Explain where answers come from', 'servers web-infrastructure network-architecture data-centres cdn cloud-infrastructure'],
      ['The whole internet', 'Explain how networks find each other', 'internet-backbone bgp-routing data-across-internet'],
      ['Running a network', 'Watch, repair and automate', '*running-networks'],
      ['Protecting a network', 'Notice and limit attacks', 'cybersecurity-basics network-defence'],
    ],
  },
  {
    id: 'internet-infrastructure', name: 'Internet Infrastructure Engineering', tone: 'connection',
    about: 'The machinery behind every website: names, routes, data centres, caches and systems that survive failure.',
    objectives: ['Explain who runs the parts of the internet, and how they agree', 'Design a website that survives the loss of one machine', 'Explain anycast, caches and load balancing', 'Read routing between networks'],
    completion: ['Draw the path of a request to a site with a content delivery network', 'Design a load-balanced site and list what still can fail', 'Explain one public outage from its published report'],
    parts: [
      ['Network basics', 'Address and deliver a packet', 'networking-fundamentals lan-wan-pan ethernet mac-addresses ip-addressing ipv4-ipv6 subnetting arp dhcp dns'],
      ['Conversations', 'Explain the protocols under the web', 'tcp-udp http-https tls quic application-protocols'],
      ['Routes', 'Explain how networks find each other', 'routing-switching dynamic-routing network-architecture internet-backbone bgp-routing data-across-internet fiber-optics'],
      ['Machines and buildings', 'Describe a data centre from rack to roof', 'servers server-hardware server-cpu-memory data-centres data-centre-architecture cooling-power raid nas-san'],
      ['Virtual machines and containers', 'Share machines safely', '*virtualisation'],
      ['Close to the user', 'Shorten the way to the answer', 'web-infrastructure cdn cloud-infrastructure edge-computing'],
      ['Surviving failure', 'Design for the day when something breaks', '*resilience'],
      ['Running it', 'Watch and change a network without surprises', 'network-performance network-operations network-automation software-defined-networking'],
    ],
  },
  {
    id: 'embedded-engineering', name: 'Embedded Systems Engineering', tone: 'code',
    about: 'Small computers with one job: pins, sensors, C close to the hardware, real-time systems, and firmware that can be tested.',
    objectives: ['Choose a microcontroller for a task and defend the choice', 'Write C that controls registers safely', 'Connect sensors over serial buses', 'Structure firmware so that it can be tested and repaired'],
    completion: ['Finish one device from idea to tested firmware', 'Explain a timing problem using a timer, an interrupt and a task', 'Find a bug on a board with a debugger or a logic analyser'],
    parts: [
      ['Electronics you need', 'Connect a part without breaking it', 'units-prefixes electric-charge conductors-insulators voltage-current-resistance ohms-law power-energy resistors-potentiometers series-parallel capacitors-inductors semiconductor-materials diodes-transistors relays-switches analog-digital-signals multimeters-oscilloscopes'],
      ['Bits and registers', 'Read and set single bits', 'number-bases number-conversions data-representation logic-gates clock-signals flip-flops-registers'],
      ['Microcontrollers', 'Know the families and choose', '*microcontrollers'],
      ['The physical world', 'Measure and move', '*physical-world'],
      ['Serial buses', 'Let chips talk to each other', '*serial-buses'],
      ['C for hardware', 'Write programs that touch registers', '*embedded-programming'],
      ['Firmware', 'Build software that runs for years', '*firmware'],
      ['Power and boards', 'Make it a product', 'power-regulation battery-systems iot-power pcb-fundamentals pcb-design'],
      ['Trust', 'Update a device without opening it to others', 'cybersecurity-basics firmware-security secure-boot ota-updates'],
    ],
  },
  {
    id: 'iot-engineering', name: 'IoT Engineering', tone: 'machines',
    about: 'Devices that measure, send and are looked after for years: sensors, radio, messages, the cloud, power and security.',
    objectives: ['Choose a radio for a device from range, speed and power', 'Design the messages between device and cloud', 'Estimate how long a battery lasts', 'Plan updates and the end of life of a device'],
    completion: ['Build, or simulate, a sensor that reports to a dashboard', 'Write down who could attack it, and what you did about it', 'Explain what happens to it when the internet is away'],
    parts: [
      ['What the Internet of Things is', 'Name the parts of a connected device', '*iot-foundations'],
      ['The device', 'Read a sensor with a small computer', 'what-is-embedded mpu-vs-mcu esp32 mcu-platforms gpio adc-dac timers-interrupts clocks-sleep-dma sensor-integration actuators uart spi i2c'],
      ['Radio', 'Choose how it talks', 'em-waves frequency-wavelength signal-propagation antennas wifi-standards bluetooth zigbee thread cellular-networks nfc-rfid'],
      ['Networks and messages', 'Get data to where it is needed', 'networking-fundamentals ip-addressing tcp-udp dns http-https tls *connecting'],
      ['Real devices', 'Take apart what you already own, on paper', '*smart-devices'],
      ['Data and power', 'Run it for years', 'battery-systems edge-computing iot-cloud-integration iot-power'],
      ['A long life', 'Update, protect and retire it', 'ota-updates iot-lifecycle cybersecurity-basics cryptography-basics device-identity iot-security'],
    ],
  },
  {
    id: 'robotics-automation', name: 'Robotics and Automation', tone: 'machines',
    about: 'Machines that sense, decide and move: motors, control loops, planning, and the controllers that run factories.',
    objectives: ['Choose motors and drivers', 'Tune a control loop and say why it is stable', 'Describe the position of an arm or a wheeled robot', 'Explain what a programmable logic controller does'],
    completion: ['Make the robot in the lab follow a line without oscillating', 'Explain each term of a PID controller with an example', 'Describe the safety of a machine near people'],
    parts: [
      ['Electricity and motors', 'Drive a motor safely', 'units-prefixes electric-charge voltage-current-resistance ohms-law power-energy diodes-transistors analog-digital-signals'],
      ['The parts of a robot', 'Name body, muscles and senses', '*robot-parts'],
      ['The small brain', 'Read sensors and set outputs', 'what-is-embedded mpu-vs-mcu gpio adc-dac timers-interrupts pwm sensor-integration actuators i2c can-bus'],
      ['Control', 'Reach a goal and stay there', '*robot-control'],
      ['Autonomy', 'Let it find its way', '*robot-autonomy'],
      ['The factory', 'Explain how a production line is controlled', '*industrial industrial-networking'],
      ['What comes next', 'Judge new robots soberly', 'machine-learning-basics edge-ai advanced-autonomy advanced-robotics'],
    ],
  },
  {
    id: 'hardware-security', name: 'Hardware Security Engineering', tone: 'logic',
    about: 'Trust that begins in a chip: roots of trust, secure boot, keys in hardware, and how to test the protection of devices that you own.',
    objectives: ['Draw the trust boundaries of a device', 'Explain a chain of trust from the first instruction', 'Choose where a key should live', 'Plan an authorised assessment and report it well'],
    completion: ['Write a threat model for one device you own', 'Design a secure boot and update process, with its recovery', 'Write an assessment report that a manufacturer could act on'],
    parts: [
      ['Principles', 'Think in assets, attackers and borders', 'cybersecurity-basics hardware-security attack-surfaces hardware-threat-modelling risk-governance'],
      ['Machines below', 'Know what you protect', 'cpu-architecture instruction-sets fetch-decode-execute ram-rom bus-architecture system-on-chip bios-uefi boot-sequence what-is-embedded mpu-vs-mcu uart spi i2c'],
      ['Cryptography', 'Choose the right tool, and use it rightly', 'number-bases data-representation cryptography-basics symmetric-encryption public-key-cryptography hashing-passwords key-management'],
      ['Trusted hardware', 'Begin trust in a chip', '*trusted-hardware'],
      ['Firmware and memory', 'Protect what runs first', '*firmware-memory'],
      ['Physical attacks', 'Know what physical access changes', '*physical-security'],
      ['Devices in the field', 'Keep products safe for years', 'iot-security ota-updates supply-chain-security'],
    ],
  },
  {
    id: 'cybersecurity', name: 'Cybersecurity Engineering', tone: 'connection',
    about: 'Protecting systems and organisations: foundations, cryptography, networks, applications, the cloud, and what to do when something happens anyway.',
    objectives: ['Judge risk and choose measures that fit it', 'Recognise the common flaws of applications and repair them', 'Read logs and captures as evidence', 'Lead a calm response to an incident'],
    completion: ['Work through all nine incidents of the security section', 'Harden one system of your own and prove the change', 'Write a risk register for a small organisation'],
    parts: [
      ['Principles', 'Say what is protected, from whom, and why', 'cybersecurity-basics attack-surfaces hardware-security hardware-threat-modelling threat-intelligence risk-governance'],
      ['Networks you protect', 'Follow traffic before judging it', 'networking-fundamentals ip-addressing subnetting dns tcp-udp http-https tls routing-switching nat vlans firewalls vpn-tunnelling'],
      ['Systems you protect', 'Know what normal looks like', 'operating-system-basics kernel-architecture user-kernel-space process-management file-systems linux-terminal os-security'],
      ['Cryptography', 'Choose and use it rightly', 'cryptography-basics symmetric-encryption public-key-cryptography hashing-passwords key-management post-quantum'],
      ['Networks and platforms', 'Harden what is exposed', 'network-hardware-security network-defence secure-communication linux-security windows-security mobile-security'],
      ['Applications', 'Find and repair flaws in your own code', 'application-security web-vulnerabilities software-supply-chain'],
      ['Organisations and the cloud', 'Protect many systems at once', 'virtualization containers cloud-infrastructure cloud-security enterprise-security iot-security supply-chain-security'],
      ['Practice', 'Assess, watch, respond', '*security-practice'],
    ],
  },
  {
    id: 'firmware-reversing', name: 'Firmware Reverse Engineering', tone: 'code',
    about: 'Reading firmware that you may read, to understand and to protect it: file formats, assembly, tools, and honest reports.',
    objectives: ['Take a firmware image apart without running it', 'Read simple functions in assembly', 'Find risky settings and describe their repair', 'Stay inside what law and permission allow'],
    completion: ['Analyse a firmware that you built yourself and find what you put in', 'Write a report with evidence, impact and repair', 'Explain what your analysis cannot show'],
    parts: [
      ['Permission and purpose', 'Say what you may examine, and why', 'cybersecurity-basics hardware-security attack-surfaces hardware-threat-modelling'],
      ['Bytes', 'Read a file without its program', 'number-bases number-conversions data-representation'],
      ['The processor', 'Read what it reads', 'what-is-a-computer source-to-machine-code cpu-architecture cpu-registers instruction-sets fetch-decode-execute risc-cisc arm-x86 assembly-programming'],
      ['Programs and memory', 'Recognise a stack, a heap and a pointer', 'c-language c-memory embedded-c system-calls process-management memory-management'],
      ['Embedded devices', 'Know where firmware lives', 'what-is-embedded mpu-vs-mcu uart spi i2c firmware-vs-software bootloaders firmware-development embedded-linux'],
      ['Protection', 'Recognise what guards an image', 'cryptography-basics hashing-passwords root-of-trust secure-boot memory-protection jtag-swd debug-security'],
      ['Analysis', 'Examine and report', 'firmware-security uefi-security software-reverse-engineering hardware-reverse-engineering malware-analysis defensive-analysis security-assessment'],
    ],
  },
  {
    id: 'cloud-infrastructure', name: 'Cloud and Infrastructure Engineering', tone: 'connection',
    about: 'Servers, storage, virtual machines, containers and clusters, and how to run them so that nobody notices a failure.',
    objectives: ['Explain what a cloud really consists of', 'Design storage and networks for a service', 'Run a service on several machines', 'Watch, automate and secure it'],
    completion: ['Draw an architecture for a small service, with costs and failures in mind', 'Run a load-balanced site on virtual machines or containers', 'Explain what happens when each part of it fails'],
    parts: [
      ['Linux and systems', 'Feel at home on a server', 'operating-system-basics kernel-architecture process-management file-systems linux-terminal linux-internals system-performance'],
      ['Networks', 'Connect machines on purpose', 'networking-fundamentals ip-addressing subnetting dns dhcp tcp-udp http-https tls routing-switching nat firewalls vlans vpn-tunnelling'],
      ['Storage', 'Keep data through the loss of a disk', '*storage'],
      ['Servers and buildings', 'Know what is under the cloud', 'servers *servers-facilities data-centres'],
      ['Virtualisation', 'Share one machine among many', '*virtualisation'],
      ['Cloud', 'Build with services', 'network-architecture web-infrastructure cloud-infrastructure cloud-architecture'],
      ['Resilience', 'Survive failure', 'redundancy high-availability distributed-systems'],
      ['Operation', 'Watch and automate', 'network-operations network-automation software-defined-networking'],
      ['Security', 'Protect what you run', 'cybersecurity-basics linux-security cloud-security'],
    ],
  },
  {
    id: 'post-quantum', name: 'Post-Quantum Cryptography Foundations', tone: 'logic',
    about: 'Why today’s public keys have an expiry date, what the new standards do differently, and how an organisation changes over.',
    objectives: ['Explain what a quantum computer would and would not break', 'Tell key exchange, signature and encryption apart', 'Name the new standards and their trade-offs', 'Plan a migration, beginning with an inventory'],
    completion: ['Explain “harvest now, decrypt later” to somebody without a technical background', 'List where public keys are used in one system that you know', 'Finish the migration project, with its order and reasons'],
    parts: [
      ['Bits and numbers', 'Be at home in binary', 'number-bases number-conversions data-representation'],
      ['Security first', 'Say what cryptography is for', 'cybersecurity-basics cryptography-basics'],
      ['The tools of today', 'Choose and use them rightly', 'symmetric-encryption hashing-passwords public-key-cryptography key-management'],
      ['Where keys are used', 'Find public keys in real systems', 'networking-fundamentals tcp-udp http-https tls secure-communication root-of-trust secure-boot device-identity'],
      ['Quantum computers', 'Judge claims about them', 'quantum-computing'],
      ['The new standards', 'Plan the change', 'post-quantum'],
    ],
  },
  { id: 'engineering-mastery', name: 'Complete Engineering Mastery', tone: 'machines', about: 'All twelve domains, from the first charge to systems at the edge of what is possible. A journey of years, to be taken in any number of pauses.', objectives: ['Move through every layer of technology, from matter to machines', 'See how each domain depends on the others', 'Build something real in every domain that you care about'], completion: ['Explain how one device you use works, down to its charges', 'Finish a project in each of the five layers', 'Teach one topic of every domain to somebody else'], parts: [] },
]
export const tracks: Track[] = sources.map(({ parts, ...rest }) => ({ ...rest, modules: arrange(parts.length ? parts.map(([title, objective, p]) => ({ title, objective, topics: spread(p) })) : everything) }))
export const getTrack = (id: string) => tracks.find((t) => t.id === id)
export const topicsOf = (t: Track) => t.modules.flatMap((m) => m.topics)
/** What a track expects and does not teach. */
export const expected = (t: Track): Topic[] => assumed(topicsOf(t))

/** Experiments whose main topic is one of these. */
export const practiceFor = (topics: string[]) => { const ids = new Set(topics); return experiments.filter((e) => ids.has(e.topics[0])) }
/** Projects whose topics are all taught in these topics, or before them. */
export function projectsFor(topics: string[]): BuiltIn[] {
  const ids = new Set(topics), known = new Set([...topics, ...topics.flatMap((t) => [...allBefore(t)])])
  return builtIn.filter((p) => ids.has(p.topics[0]) && p.topics.every((t) => known.has(t))).sort((a, b) => a.level - b.level || a.hours - b.hours)
}
/** Minutes, all of them estimates: the lessons that exist, the lessons that are planned, experiments, and up to eight projects. */
export function effort(t: Track) {
  const ids = topicsOf(t), written = ids.flatMap((x) => lessonsIn(x)).reduce((n, l) => n + l.minutes, 0), planned = ids.reduce((n, x) => n + getTopic(x)!.minutes, 0)
  return { written, planned, practice: practiceFor(ids).reduce((n, e) => n + e.minutes, 0), projects: projectsFor(ids).reduce((n, p) => n + p.hours * 60, 0) }
}
export const levelRange = (t: Track): [Level, Level] => { const all = topicsOf(t).map((x) => getTopic(x)!.level); return [Math.min(...all) as Level, Math.max(...all) as Level] }
