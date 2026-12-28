/** Skills are kept apart from lessons. Reading makes nobody able to do something, so each level asks for its own kind of proof. */
import { getTopic, lessonsIn } from '@/content'
import { getExperiment } from '@/labs/experiments/catalogue'
import { getBuiltIn } from './catalogue'
import { counts, covered, RECENT, type Records } from './progress'
import type { PortfolioProject, Skill, SkillEvidence, SkillGroup, SkillLevel } from './types'

export const skillGroups: Record<SkillGroup, string> = { electronics: 'Electronics', computers: 'Computer engineering', embedded: 'Embedded systems', networking: 'Networking', security: 'Cybersecurity', infrastructure: 'Infrastructure' }
const s = (group: SkillGroup, id: string, name: string, about: string, alone: string, topics: string, experiments = ''): Skill => ({ id, name, group, about, alone, topics: topics.split(' '), experiments: experiments ? experiments.split(' ') : [] })
export const skills: Skill[] = [
  s('electronics', 'circuit-analysis', 'Circuit analysis', 'Predict voltages and currents before anything is switched on.', 'You calculated a circuit that no lesson showed you, and your measurement agreed.', 'ohms-law series-parallel circuit-analysis', 'ohms-law voltage-divider rc-charging'),
  s('electronics', 'component-identification', 'Component identification', 'Recognise parts, read their markings, and find the right datasheet.', 'You named the parts of a real board and found the datasheets of the important ones.', 'resistors-potentiometers capacitors-inductors diodes-transistors component-datasheets', 'led-circuit transistor-switch'),
  s('electronics', 'pcb-basics', 'PCB fundamentals', 'Turn a schematic into a board that can be made.', 'You laid out a small board and it passed the rules of a manufacturer.', 'pcb-fundamentals pcb-design pcb-manufacturing'),
  s('electronics', 'measurement', 'Measurement', 'Measure voltage, current, resistance and signals, and know how far to trust the result.', 'You measured something on real hardware and explained the difference from what you expected.', 'multimeters-oscilloscopes analog-digital-signals circuit-analysis', 'waveforms rectifier'),
  s('electronics', 'circuit-debugging', 'Debugging', 'Find out why a circuit does not work, one question at a time.', 'You found a fault on a real circuit and can tell each step that led there.', 'circuit-analysis multimeters-oscilloscopes hardware-debugging circuit-protection', 'design-supply design-relay-driver'),
  s('computers', 'cpu-understanding', 'CPU architecture', 'Follow an instruction through a processor, and say what makes it fast or slow.', 'You explained the speed of a real program with the pipeline, the caches or the branches.', 'cpu-architecture fetch-decode-execute cpu-pipelines cache-memory', 'run-a-program loops-and-jumps simple-alu cache-hits cache-conflicts'),
  s('computers', 'assembly', 'Assembly', 'Read and write short programs in the language of the processor.', 'You wrote a function in assembly that no lesson showed you, and tested it.', 'instruction-sets assembly-programming', 'riscv-first-program riscv-loop riscv-function'),
  s('computers', 'memory-architecture', 'Memory architecture', 'Explain where data is, how it gets there, and what it costs.', 'You made a program faster by changing how it uses memory, and measured the difference.', 'ram-rom main-memory cache-memory virtual-memory', 'memory-and-pointers riscv-bytes cache-hits cache-conflicts address-translation memory-hierarchy-times'),
  s('computers', 'operating-systems', 'Operating systems', 'Explain processes, memory, files and system calls, and see them on a running system.', 'You explained the behaviour of a real program from what the tools of the system showed.', 'kernel-architecture process-management system-calls memory-management file-systems', 'riscv-system-call page-replacement cpu-scheduling-lab address-translation'),
  s('computers', 'hardware-troubleshooting', 'Hardware troubleshooting', 'Narrow down a fault in a computer without guessing.', 'You found out why a real machine did not work, and proved it.', 'motherboards-chipsets bios-uefi boot-sequence storage-systems'),
  s('embedded', 'microcontrollers', 'Microcontrollers', 'Choose a microcontroller and use its pins, timers and converters.', 'You built a device around a microcontroller without following a guide.', 'mpu-vs-mcu gpio timers-interrupts adc-dac pwm', 'blink read-button read-analog pwm-brightness'),
  s('embedded', 'embedded-c', 'Embedded C', 'Write C that controls hardware directly, and survives for a long time.', 'You wrote a driver or a module in C and tested it.', 'c-language c-memory embedded-c'),
  s('embedded', 'firmware-development', 'Firmware development', 'Structure, build, test and update the software of a device.', 'You finished firmware with a clear structure, tests and a way to update it.', 'firmware-development firmware-architecture hardware-testing', 'automation-rule'),
  s('embedded', 'sensor-integration', 'Sensor integration', 'Connect a sensor, read it correctly, and know its errors.', 'You connected a sensor from its datasheet alone.', 'sensor-integration i2c spi adc-dac', 'temperature-sensor show-readings'),
  s('embedded', 'rtos-basics', 'RTOS fundamentals', 'Split work into tasks that share a processor and never miss a deadline.', 'You designed tasks, priorities and queues for a device, and showed that they keep their time.', 'rtos synchronization timers-interrupts'),
  s('networking', 'addressing', 'IP addressing', 'Give out addresses and see at once which devices can reach each other.', 'You planned and set up the addresses of a real or virtual network.', 'ip-addressing ipv4-ipv6 dhcp', 'ip-addressing ipv6-addressing dhcp-assignment'),
  s('networking', 'subnetting', 'Subnetting', 'Divide a network into parts that fit.', 'You divided a network for a need of your own, with room to grow.', 'subnetting', 'subnetting longest-prefix'),
  s('networking', 'switching', 'Switching', 'Explain and set up what happens inside one local network.', 'You configured virtual networks on a switch, real or virtual.', 'ethernet mac-addresses vlans', 'switch-forwarding vlans spanning-tree'),
  s('networking', 'routing', 'Routing', 'Decide how packets find their way between networks.', 'You connected several networks and made them survive the loss of one link.', 'routing-switching dynamic-routing', 'router-forwarding multi-router'),
  s('networking', 'packet-analysis', 'Packet analysis', 'Read a capture and tell the story of a conversation.', 'You answered a question about your own network from a capture that you made.', 'tcp-udp http-https network-operations', 'tcp-handshake read-a-capture'),
  s('networking', 'network-troubleshooting', 'Network troubleshooting', 'Find a fault in an orderly way, from the cable to the service.', 'You repaired a real network problem and wrote down how.', 'network-operations dns routing-switching', 'broken-network loss-and-latency'),
  s('security', 'threat-modelling', 'Threat modelling', 'Say what could go wrong with a system before it does.', 'You wrote a threat model for a system of your own, and changed something because of it.', 'hardware-threat-modelling attack-surfaces', 'threat-model model-a-sensor'),
  s('security', 'vulnerability-assessment', 'Vulnerability assessment', 'Examine a system that you may examine, and report what matters.', 'You assessed a system that you own, or a lab made for it, and wrote the report.', 'security-assessment web-vulnerabilities risk-governance', 'assessment-steps insecure-settings'),
  s('security', 'reverse-engineering', 'Reverse engineering', 'Understand a program or a device without its plans.', 'You analysed a program or firmware that you are allowed to analyse, and described how it works.', 'software-reverse-engineering hardware-reverse-engineering firmware-security', 'benign-program read-a-firmware'),
  s('security', 'hardware-security', 'Hardware security', 'Design devices that notice and resist tampering.', 'You designed the protection of a device, with its limits.', 'hardware-security root-of-trust secure-boot side-channels', 'secure-boot root-of-trust debug-ports tpm-sealing'),
  s('security', 'incident-response', 'Incident response', 'Stay in order when something has happened: contain, understand, repair, learn.', 'You led an exercise or a real incident and wrote the timeline.', 'incident-response security-operations digital-forensics', 'siem-alert incident-timeline'),
  s('security', 'security-architecture', 'Security architecture', 'Arrange zones, identities and trust so that one mistake does not open everything.', 'You drew the architecture of a real or planned system and defended each border.', 'enterprise-security cloud-security network-defence', 'security-zones cloud-settings'),
  s('infrastructure', 'linux-administration', 'Linux administration', 'Look after a Linux system: users, services, files, logs, updates.', 'You set up a Linux machine for a purpose and kept it running.', 'linux-terminal linux-internals linux-security', 'linux-permissions privilege-borders'),
  s('infrastructure', 'cloud-architecture', 'Cloud architecture', 'Build a service from cloud parts, with failure and cost in mind.', 'You planned or ran a service in a cloud account of your own.', 'cloud-infrastructure cloud-architecture high-availability', 'load-balancing cloud-settings'),
  s('infrastructure', 'virtualization', 'Virtualization', 'Run several systems on one machine, and know what separates them.', 'You built a small lab of virtual machines or containers.', 'virtualization hypervisors containers'),
  s('infrastructure', 'monitoring', 'Monitoring', 'Measure what matters and be told before users notice.', 'You set up measurements and one alarm that is worth being woken for.', 'network-operations system-performance'),
  s('infrastructure', 'automation', 'Automation', 'Describe a change once, and have it made the same way every time.', 'You automated a task of your own, with a check and a way back.', 'network-automation containers cloud-infrastructure'),
]
const byId = new Map(skills.map((x) => [x.id, x]))
export const getSkill = (id: string) => byId.get(id)
export const skillLevels: Record<SkillLevel, { name: string; needs: string }> = {
  none: { name: 'Not started', needs: 'Finish a lesson about it.' },
  learning: { name: 'Learning', needs: 'Finish an experiment about it, or answer five questions, four of them right.' },
  practising: { name: 'Practising', needs: 'Do it once without a guide, and write down what you did.' },
  independent: { name: 'Independently performed', needs: 'Finish a project that uses it, and show it: a few words about the result, a picture or a link in your portfolio.' },
  demonstrated: { name: 'Demonstrated through a project', needs: 'Nothing more. Another project keeps it fresh.' },
}
export const levelOrder: SkillLevel[] = ['none', 'learning', 'practising', 'independent', 'demonstrated']

/** A finished project proves something only if there is something to see. A click on “finished” is not proof. */
export const shows = (p: PortfolioProject) => p.status === 'done' && (p.results.trim().length >= 30 || p.notes.trim().length >= 30 || p.images.length > 0 || p.links.length > 0)
export interface SkillProof { lessons: { id: string; done: boolean }[]; topics: { id: string; done: boolean }[]; experiments: { id: string; done: boolean }[]; answers: { total: number; right: number }; evidence: SkillEvidence[]; /** Finished projects that show it. */ projects: { id: string; name: string }[] }
export function proofOf(id: string, r: Records): SkillProof {
  const k = byId.get(id)!, own = new Set(k.topics), answers = [...r.attempts].sort((a, b) => b.at - a.at).flatMap((a) => a.responses).filter((x) => own.has(x.topic)).slice(0, RECENT), evidence = r.evidence.filter((e) => e.skill === id)
  // A project counts when the learner connected it, or when it is one of the app that teaches one of these topics first.
  const linked = new Set(evidence.map((e) => e.project)), projects = r.portfolio.filter((p) => shows(p) && (p.skills.includes(id) || linked.has(p.id) || (p.project && own.has(getBuiltIn(p.project)?.topics[0] ?? ''))))
  return { lessons: k.topics.flatMap((t) => lessonsIn(t).map((l) => ({ id: l.id, done: !!r.lessons[l.id]?.done }))), topics: k.topics.map((t) => ({ id: t, done: covered(getTopic(t)!, r) })), experiments: k.experiments.filter((e) => getExperiment(e)).map((e) => ({ id: e, done: !!r.runs[e]?.done })), answers: { total: answers.length, right: answers.reduce((n, x) => n + counts(x), 0) }, evidence, projects: projects.map((p) => ({ id: p.id, name: p.name })) }
}
/** The highest level whose proof is there. "Demonstrated" needs a finished project, and also some learning or practice: a project alone could be about something else. */
export function levelFrom(p: SkillProof): SkillLevel {
  const learnt = p.lessons.some((l) => l.done) || p.topics.some((t) => t.done), practised = p.experiments.some((e) => e.done) || (p.answers.total >= 5 && p.answers.right / p.answers.total >= 0.8)
  if (p.projects.length && (learnt || practised || p.evidence.length)) return 'demonstrated'
  if (p.evidence.length) return 'independent'
  if (practised) return 'practising'
  return learnt || p.answers.total > 0 ? 'learning' : 'none'
}
export const skillLevel = (id: string, r: Records): SkillLevel => (byId.has(id) ? levelFrom(proofOf(id, r)) : 'none')
export const skillLevelsNow = (r: Records) => new Map(skills.map((x) => [x.id, skillLevel(x.id, r)]))
/** Which skills a project of the app would show. */
export const skillsOfTopics = (topics: string[]) => skills.filter((x) => x.topics.some((t) => topics.includes(t)))
