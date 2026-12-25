import type { SystemTool } from '../types'

type Row = [id: string, name: string, system: SystemTool['system'], question: string, topic: string]
/** One line for each tool, for search and links. What they do inside loads only with their page. */
const rows: Row[] = [
  ['ps', 'ps', 'linux', 'Which programs are running right now?', 'linux-terminal'],
  ['top', 'top', 'linux', 'Who is using the processor at this moment?', 'system-performance'],
  ['htop', 'htop', 'linux', 'The same, but easier to read?', 'linux-terminal'],
  ['lsblk', 'lsblk', 'linux', 'Which drives and partitions are there?', 'file-systems'],
  ['lspci', 'lspci', 'linux', 'What hangs on PCI Express, and which driver looks after it?', 'bus-architecture'],
  ['lsusb', 'lsusb', 'linux', 'What is plugged in over USB?', 'other-interfaces'],
  ['dmesg', 'dmesg', 'linux', 'What has the kernel said?', 'device-drivers'],
  ['journalctl', 'journalctl', 'linux', 'What happened, and when?', 'linux-terminal'],
  ['free', 'free', 'linux', 'Is there enough memory?', 'memory-management'],
  ['vmstat', 'vmstat', 'linux', 'Is the machine short of processor, memory or drive?', 'system-performance'],
  ['strace', 'strace', 'linux', 'What does a program ask the kernel for?', 'system-calls'],
  ['ltrace', 'ltrace', 'linux', 'Which library functions does a program call?', 'system-calls'],
  ['perf', 'perf', 'linux', 'Where does the time go?', 'system-performance'],
  ['task-manager', 'Task Manager', 'windows', 'What is running, and what is it using?', 'windows-architecture'],
  ['device-manager', 'Device Manager', 'windows', 'Which devices were found, and do they have a driver?', 'device-drivers'],
  ['resource-monitor', 'Resource Monitor', 'windows', 'Which program keeps the drive or the network busy?', 'system-performance'],
  ['event-viewer', 'Event Viewer', 'windows', 'What went wrong while nobody was looking?', 'windows-architecture'],
  ['process-explorer', 'Process Explorer', 'windows', 'Which program has this file open?', 'windows-architecture'],
  ['sysinternals', 'The Sysinternals tools', 'windows', 'What else can look inside Windows?', 'windows-architecture'],
]
export const toolList: Pick<SystemTool, 'id' | 'name' | 'system' | 'question' | 'topic'>[] = rows.map(([id, name, system, question, topic]) => ({ id, name, system, question, topic }))
export const hasTool = (id: string) => toolList.some((t) => t.id === id)
