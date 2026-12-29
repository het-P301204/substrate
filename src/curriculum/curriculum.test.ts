import { describe, expect, it } from 'vitest'
import { devices, glossary, labs, lessons } from '@/content'
import { connect } from '@/lib/atlas'
import { search, searchIndex } from '@/lib/search'
import { upgrade } from '@/lib/store'
import { availability, filterTopics, isReady, moduleStatus, readyNext, type Progress } from '@/lib/topics'
import {
  abbreviations, allBefore, assumedBy, dependencies, domain, domains, formerDomains, getDomain, getTopic, lessonPlans, lessonsOf, paths, relations, shortFormsIn, strata, subjects,
  subjectsIn, threads, topic, topics, topicsIn, topicsInPath, topicsOf, unlocks, type DomainId,
} from '.'

/** The syllabus as requested, word for word. Every item must exist in its domain. */
const syllabus: Record<DomainId, string> = {
  electronics: 'Electricity and electrical charge; Voltage, current and resistance; AC and DC; Ohm’s law; Power and energy; Conductors and insulators; Series and parallel circuits; Capacitors and inductors; Diodes and transistors; Resistors and potentiometers; Relays and switches; Analog and digital signals; Multimeters and oscilloscopes; Circuit analysis; Power supplies and voltage regulation; PCB fundamentals',
  'digital-logic': 'Binary, decimal and hexadecimal; Number systems and conversions; Bits, bytes and data representation; Boolean algebra; Logic gates; Truth tables; Combinational circuits; Sequential circuits; Flip-flops and registers; Counters; Multiplexers and demultiplexers; Encoders and decoders; Clock signals; Finite state machines; Digital circuit design',
  'computer-architecture': 'What is a computer?; Evolution of computing; CPU architecture; ALU and control unit; Registers; Instruction sets; Fetch-decode-execute cycle; RISC and CISC; CPU pipelines; Cache memory; RAM and ROM; Virtual memory; Storage systems; GPU architecture; Parallel processing; Bus architecture; Motherboards and chipsets; BIOS and UEFI; Boot sequence; System-on-Chip architecture; ARM and x86 architectures',
  embedded: 'What is an embedded system?; Microprocessor versus microcontroller; Arduino architecture; ESP32 architecture; Raspberry Pi architecture; STM32; GPIO; ADC and DAC; Timers and interrupts; PWM; UART; SPI; I2C; CAN bus; Sensor integration; Actuators; Firmware development; RTOS fundamentals; Embedded Linux; Debugging and programming hardware',
  'operating-systems': 'What happens when a computer starts?; Bootloaders; Kernel architecture; User space and kernel space; Device drivers; Process management; Memory management; File systems; Interrupt handling; System calls; Hardware abstraction layers; Linux internals; Windows architecture; Android architecture; Firmware versus software; How applications communicate with hardware',
  networking: 'Networking fundamentals; LAN, WAN and PAN; Ethernet; MAC addresses; IP addressing; IPv4 and IPv6; Subnetting; ARP; DNS; DHCP; TCP and UDP; HTTP and HTTPS; TLS; Routing and switching; VLANs; NAT; Firewalls; Wi-Fi standards; Bluetooth; Zigbee; Thread; Cellular networks; Fiber optics; Modems and routers; Access points; Network architecture; Servers; Data centres; Content delivery networks; Cloud infrastructure; Internet backbone; How data travels across the internet',
  iot: 'What is IoT?; IoT architecture; Sensors and actuators; Smart home ecosystems; Smartwatches; Fitness trackers; Smart TVs; Smart speakers; Smart cameras; Smart appliances; Wearable technology; Device-to-device communication; Device-to-cloud communication; MQTT; CoAP; Matter; Home automation; Edge computing; Cloud integration; Power management; OTA firmware updates; IoT device lifecycle',
  robotics: 'Robotics fundamentals; Robot anatomy; Mechanical systems; Motors and servos; Motor drivers; Sensors; Encoders; Control systems; PID control; Kinematics; Robot movement; Microcontroller-based robots; Autonomous systems; Computer vision; SLAM fundamentals; ROS and ROS 2; Industrial automation; PLC fundamentals; Human-machine interfaces',
  wireless: 'Electromagnetic waves; Frequency and wavelength; Amplitude and phase; Modulation; Antennas; RF fundamentals; Radio communication; Wi-Fi communication; Bluetooth communication; NFC and RFID; GPS and GNSS; Cellular architecture; Signal propagation; Interference; Spectrum allocation; Wireless security',
  security: 'Hardware security fundamentals; Attack surfaces; Secure boot; Trusted Platform Module; Hardware security modules; Root of trust; Firmware security; BIOS/UEFI security; Memory protection; Side-channel attack concepts; Fault injection concepts; JTAG and SWD security; Debug interface security; IoT security; Network hardware security; Secure communication; Hardware supply-chain security; Device identity; Encryption hardware; Defensive hardware analysis; Hardware threat modelling',
  infrastructure: 'HDD and SSD architecture; NAND flash; NVMe; SATA; RAID; NAS and SAN; Server hardware; CPU and memory in servers; Storage controllers; Virtualization; Hypervisors; Containers; Kubernetes fundamentals; Data centre architecture; Cooling and power infrastructure; Redundancy; High availability; Distributed systems; Cloud architecture',
  emerging: 'AI hardware; GPU computing; Neural processing units; FPGA; ASIC; RISC-V; Quantum computing fundamentals; Neuromorphic computing; Advanced semiconductor manufacturing; Chip fabrication; Nanotechnology; Edge AI; Autonomous systems; Advanced robotics; Next-generation wireless technologies',
}
/** Three items appear under two domains in the syllabus. Their second home has a more exact name. */
const renamed: Record<string, string> = {
  'iot/Sensors and actuators': 'Sensors and actuators in connected devices', 'robotics/Sensors': 'Robot sensors', 'emerging/Autonomous systems': 'Autonomous systems at scale',
}
const journeys = ['Understand a computer from zero', 'How a smartphone works', 'How a smartwatch works', 'Build your first IoT device', 'Understand Wi-Fi from hardware to internet', 'How the internet actually works', 'How a CPU executes instructions', 'Build a robot from scratch', 'Understand Raspberry Pi and embedded Linux', 'Hardware security engineer roadmap', 'Understand servers and data centres', 'How a smart home works', 'Build your own connected device', 'From transistor to modern processor']

const unique = (ids: string[]) => expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])

describe('coverage', () => {
  it('has twelve domains, lettered A to L, in five layers', () => {
    expect(domains.map((d) => d.letter).sort().join('')).toBe('ABCDEFGHIJKL')
    for (const layer of strata) expect(domains.some((d) => d.stratum === layer.id)).toBe(true)
  })
  it.each(Object.entries(syllabus))('%s covers every item of the syllabus', (id, items) => {
    const names = topicsIn(id as DomainId).map((t) => t.name)
    for (const item of items.split('; ')) expect(names).toContain(renamed[`${id}/${item}`] ?? item)
  })
  it('has the fourteen learning paths that were asked for, and one each for hardware, systems, network and security engineers', () => {
    expect(paths.map((p) => p.name).sort()).toEqual([...journeys, 'Become a hardware engineer', 'Become a computer systems engineer', 'Become a network engineer', 'Become a security engineer'].sort())
  })
})

describe('hierarchy', () => {
  it('has stable, unique ids and no topic taught twice', () => {
    unique(subjects.map((s) => s.id)); unique(topics.map((t) => t.id)); unique(lessonPlans.map((l) => l.id))
    unique(topics.map((t) => t.name.toLowerCase())); unique(subjects.map((s) => s.name.toLowerCase()))
    for (const { id } of [...subjects, ...topics]) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })
  it('gives every domain several subjects, and every subject all eight stages', () => {
    for (const d of domains) expect(subjectsIn(d.id).length).toBeGreaterThanOrEqual(3)
    for (const s of subjects) expect([...new Set(topicsOf(s).flatMap(lessonsOf).map((l) => l.stage))].sort(), s.id).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })
  it('keeps the stages in order inside each topic', () => {
    for (const t of topics) {
      const order = lessonsOf(t).map((l) => l.stage)
      expect(order, t.id).toEqual([...order].sort())
    }
  })
  it('fills in every field of every lesson', () => {
    const ids = new Set(lessonPlans.map((l) => l.id))
    for (const l of lessonPlans) {
      expect(getTopic(l.topic)?.domain, l.id).toBe(l.domain)
      expect(l.minutes, l.id).toBeGreaterThanOrEqual(8)
      expect(l.minutes, l.id).toBeLessThanOrEqual(25)
      expect(l.objectives[0], l.id).toMatch(/^[A-Z][a-z]+ .*[^.]$/)
      for (const text of [l.title, l.application, l.security, ...l.completion]) expect(text.length, l.id).toBeGreaterThan(5)
      for (const id of l.prerequisites) expect(ids.has(id), id).toBe(true)
      for (const id of l.related) expect(getTopic(id), `${l.id} > ${id}`).toBeTruthy()
    }
  })
  it('calls a lesson available only when it has been written', () => {
    const open = lessonPlans.filter((l) => l.status === 'available')
    expect(open.map((l) => l.content).sort()).toEqual(lessons.map((l) => l.id).sort())
    for (const l of open) expect(lessons.find((x) => x.id === l.content)).toMatchObject({ domain: l.domain, minutes: l.minutes })
  })
})

describe('prerequisites', () => {
  it('exist, give a reason and never loop', () => {
    for (const t of topics) {
      for (const p of t.prerequisites) {
        expect(getTopic(p.topic), `${t.id} > ${p.topic}`).toBeTruthy()
        expect(p.why, t.id).toMatch(/^[A-Za-z].{12,}[^.]$/)
      }
      expect(allBefore(t.id).has(t.id), t.id).toBe(false)
    }
    const visit = (id: DomainId, trail: string[]): void => {
      expect(trail).not.toContain(id)
      for (const next of domain(id).prerequisites) visit(next, [...trail, id])
    }
    for (const d of domains) visit(d.id, [])
  })
  it('set the level: never easier than what is needed, never a sudden jump', () => {
    for (const t of topics) {
      const hardest = Math.max(1, ...t.prerequisites.map((p) => topic(p.topic).level))
      expect(t.level, t.id).toBeGreaterThanOrEqual(hardest)
      expect(t.level - hardest, t.id).toBeLessThanOrEqual(1)
      if (t.level === 4) expect(allBefore(t.id).size, t.id).toBeGreaterThanOrEqual(12)
    }
  })
  it('come earlier on the page than the topics that need them', () => {
    const order = new Map(topics.map((t, i) => [t.id, i]))
    for (const d of dependencies) if (topic(d.from).domain === topic(d.to).domain) expect(order.get(d.from)!, `${d.from} before ${d.to}`).toBeLessThan(order.get(d.to)!)
  })
})

describe('knowledge graph', () => {
  it('leads somewhere: every thread is a chain of real dependencies', () => {
    expect(threads).toHaveLength(6)
    for (const t of threads) t.topics.forEach((id, i) => { if (i) expect(allBefore(id).has(t.topics[i - 1]), `${t.topics[i - 1]} > ${id}`).toBe(true) })
  })
  it('draws a relation between domains only where topics back it up', () => {
    unique(relations.map((r) => [r.from, r.to].sort().join()))
    const joined = new Set(topics.flatMap((t) => [...t.prerequisites.map((p) => p.topic), ...t.related].flatMap((id) => [`${topic(id).domain}/${t.domain}`, `${t.domain}/${topic(id).domain}`])))
    for (const r of relations) expect(joined.has(`${r.from}/${r.to}`), `${r.from} ${r.verb} ${r.to}`).toBe(true)
    for (const d of domains) for (const id of d.prerequisites) expect(connect(d.id, id)!.links.length, `${id} > ${d.id}`).toBeLessThanOrEqual(2)
  })
  it('knows what a topic opens up', () => {
    expect(unlocks('logic-gates').map((t) => t.id)).toContain('truth-tables')
  })
})

describe('learning paths', () => {
  it.each(paths.map((p) => [p.id, p] as const))('%s is complete and in a workable order', (_, path) => {
    const ids = topicsInPath(path)
    unique(ids); unique(path.modules.map((m) => m.id))
    expect(new Set(path.modules.map((m) => m.domain)).size).toBeGreaterThanOrEqual(2)
    expect(path.objectives.length).toBeGreaterThanOrEqual(3)
    expect(path.completion.length).toBeGreaterThanOrEqual(2)
    for (const m of path.modules) expect(m.topics.some((id) => getTopic(id)!.domain === m.domain), m.id).toBe(true)
    ids.forEach((id, i) => { for (const early of allBefore(id)) expect(ids.indexOf(early), `${early} before ${id}`).toBeLessThan(i) })
    if (path.group === 'start') expect(assumedBy(path)).toEqual([])
  })
})

describe('language', () => {
  it('explains every short form it uses', () => {
    const text = JSON.stringify([strata, domains, subjects, paths, threads, relations])
    // Ids and keywords are not shown as prose.
    const prose = text.replace(/"(id|keywords|letter|topic|content|domain|subject|chapter)":("[^"]*"|\[[^\]]*\])/g, '')
    expect(shortFormsIn(prose).filter((form) => !abbreviations[form])).toEqual([])
  })
})

describe('search and filters', () => {
  it.each([
    ['ohms law', 'topic-ohms-law'], ['fetch decode', 'topic-fetch-decode-execute'], ['random access memory', 'topic-ram-rom'], ['pulse width', 'topic-pwm'], ['robotics', 'domain-robotics'],
    ['internet of things', 'domain-iot'], ['docker', 'topic-containers'], ['smart home', 'path-smart-home'], ['inside the kernel', 'subject-kernel'], ['one job, done well', 'plan-asic.one-job'],
    ['how does a cpu work?', 'topic-cpu-architecture'], ['what is a transistor', 'topic-diodes-transistors'], ['buffer overflow', 'topic-memory-protection'],
  ])('“%s” finds %s', (query, id) => {
    expect(search(query).slice(0, 6).map((e) => e.id)).toContain(id)
  })
  it('finds every topic by its own name, and never marks a planned lesson as readable', () => {
    for (const t of topics) expect(search(t.name).slice(0, 5).map((e) => e.id), t.name).toContain(`topic-${t.id}`)
    for (const e of searchIndex) if (e.id.startsWith('plan-')) { expect(e.kind).toBe('Planned lesson'); expect(e.href).toMatch(/^\/learn\/[a-z-]+\/[a-z0-9-]+#/) }
  })
  it('filters by domain, level, time, prerequisites, status and text together', () => {
    expect(filterTopics({}, {})).toHaveLength(topics.length)
    expect(filterTopics({ domain: 'iot' }, {}).every((t) => t.domain === 'iot')).toBe(true)
    expect(filterTopics({ level: 4 }, {}).every((t) => t.level === 4)).toBe(true)
    expect(filterTopics({ length: 'short' }, {}).every((t) => t.minutes < 45)).toBe(true)
    expect(filterTopics({ needs: 'none' }, {}).every((t) => !t.prerequisites.length)).toBe(true)
    expect(filterTopics({ status: 'available' }, {}).map((t) => t.id).sort()).toEqual([...new Set(lessons.map((l) => l.topic))].sort())
    expect(filterTopics({ domain: 'networking', level: 3, text: 'virtual lan' }, {}).map((t) => t.id)).toEqual(['vlans'])
  })
  it('unlocks a topic when its prerequisites are understood', () => {
    const progress: Progress = { 'units-prefixes': 'done', 'electric-charge': 'done' }
    expect(isReady(topic('voltage-current-resistance'), progress)).toBe(false)
    progress['conductors-insulators'] = 'done'
    expect(isReady(topic('voltage-current-resistance'), progress)).toBe(true)
    expect(readyNext(progress)[0].prerequisites.length).toBeGreaterThan(0)
    expect(filterTopics({ status: 'completed' }, progress)).toHaveLength(3)
  })
  it('separates planned, available and completed', () => {
    expect(availability(topic('ohms-law'), {})).toBe('planned')
    expect(availability(topic('wifi-communication'), {})).toBe('available')
    expect(availability(topic('ohms-law'), { 'ohms-law': 'done' })).toBe('completed')
    expect(moduleStatus(['ohms-law', 'gpio'], { 'ohms-law': 'done' })).toBe('started')
    expect(moduleStatus(['ohms-law'], { 'ohms-law': 'done' })).toBe('done')
  })
})

describe('the rest of the app', () => {
  it('uses the new domains everywhere', () => {
    for (const x of [...glossary, ...labs, ...lessons, ...devices.flatMap((d) => d.parts)]) expect(getDomain(x.domain), x.id).toBeTruthy()
    for (const l of labs) expect(getTopic(l.topic)?.domain, l.id).toBe(l.domain)
    for (const id of Object.values(formerDomains)) expect(getDomain(id)).toBeTruthy()
    for (const id of Object.keys(formerDomains)) expect(getDomain(id)).toBeUndefined()
  })
  it('carries saved progress, bookmarks and notes over from Phase 1', () => {
    const now = upgrade({
      modules: { charge: 'done', wifi: 'started' },
      bookmarks: [{ href: '/explore/physics?concept=waves', title: 'Electromagnetic waves', type: 'concept' }, { href: '/explore/electricity', title: 'Electricity and electronics', type: 'domain' }, { href: '/lab/logic', title: 'Logic gates', type: 'lab' }],
      notes: [{ id: 'n', body: 'keep me', updated: 1, about: { href: '/explore/ai-systems', title: 'AI-enabled physical systems', type: 'domain' } }],
    })
    expect(now.topics).toEqual({ 'voltage-current-resistance': 'done', 'wifi-communication': 'started' })
    expect(now.bookmarks).toEqual([{ href: '/learn/electronics', title: 'Foundations of electronics', type: 'domain' }, { href: '/lab/logic', title: 'Logic gates', type: 'lab' }])
    expect(now.notes[0]).toMatchObject({ body: 'keep me', about: { href: '/learn/emerging' } })
  })
})
