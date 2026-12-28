import type { FlawSummary } from '../types'

type Row = [id: string, name: string, year: number, kind: FlawSummary['kind'], line: string, topic: string]
const rows: Row[] = [
  ['spectre-bounds', 'Spectre, variant 1', 2018, 'processor', 'A check is passed by guessing, and the guess leaves a trace.', 'cpu-vulnerabilities'],
  ['spectre-branch', 'Spectre, variant 2', 2018, 'processor', 'Somebody else trains the guess.', 'cpu-vulnerabilities'],
  ['meltdown', 'Meltdown', 2018, 'processor', 'Kernel memory is read before the refusal arrives.', 'cpu-vulnerabilities'],
  ['data-sampling', 'Microarchitectural data sampling', 2019, 'processor', 'Leftovers in small buffers of the core.', 'cpu-vulnerabilities'],
  ['rowhammer', 'Rowhammer', 2014, 'memory', 'Reading one row flips bits in the next.', 'cpu-vulnerabilities'],
  ['cold-boot', 'Cold boot', 2008, 'memory', 'Memory forgets more slowly than one thinks.', 'memory-protection'],
  ['boothole', 'BootHole', 2020, 'firmware', 'A bootloader that reads its settings too trustingly.', 'secure-boot'],
  ['krack', 'KRACK', 2017, 'protocol', 'A Wi-Fi handshake that could be made to repeat a step.', 'wireless-security'],
  ['heartbleed', 'Heartbleed', 2014, 'software', 'One missing check, and a server sends back its memory.', 'secure-communication'],
  ['log4shell', 'Log4Shell', 2021, 'software', 'A log entry that was taken for a command.', 'web-vulnerabilities'],
  ['xz', 'The XZ Utils backdoor', 2024, 'supply chain', 'Two years of friendly help, and then a hidden change.', 'software-supply-chain'],
]
export const flawList: FlawSummary[] = rows.map(([id, name, year, kind, line, topic]) => ({ id, name, year, kind, line, topic }))
export const hasFlaw = (id: string) => flawList.some((x) => x.id === id)
