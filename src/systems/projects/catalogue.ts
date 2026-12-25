import type { SystemProjectLevel, SystemProjectPlace, SystemProjectSummary } from '../types'

type Row = [id: string, title: string, level: SystemProjectLevel, place: SystemProjectPlace, tool: string, hours: number, summary: string, topics: string[], see?: string]
const rows: Row[] = [
  ['assembly-program', 'A first assembly program', 'beginner', 'browser', 'RISC-V bench', 2, 'Find the largest number in a list, with nothing but registers and jumps.', ['assembly-programming', 'instruction-sets'], '/lab/assembly/riscv-first-program'],
  ['binary-memory', 'Look at bytes in memory', 'beginner', 'computer', 'Python', 2, 'Numbers, text and records, taken apart into the bytes they are made of.', ['data-representation', 'number-conversions'], '/visualizations/memory-bytes'],
  ['cpu-by-hand', 'Be the processor', 'beginner', 'browser', 'Paper and the S16 bench', 2, 'Execute a program by hand, one cycle at a time, and then let the simulation check you.', ['fetch-decode-execute', 'cpu-registers'], '/lab/computer-architecture/run-a-program'],
  ['scheduling-by-hand', 'Schedule four jobs', 'beginner', 'browser', 'Paper and a drawing', 2, 'Predict who waits how long under five rules, and find the job list that makes each rule look bad.', ['cpu-scheduling', 'process-management'], '/visualizations/process-scheduling'],
  ['inspect-processes', 'Inspect Linux processes', 'beginner', 'linux', 'A Linux terminal', 2, 'Follow one program from its start to its end, using only files and tools that look and never change anything.', ['linux-terminal', 'process-management'], '/visualizations/context-switch'],
  ['syscalls-in-c', 'Talk to the kernel in C', 'intermediate', 'linux', 'C on Linux', 4, 'Copy a file with four system calls, then watch the program ask.', ['system-calls', 'file-systems'], '/visualizations/system-call'],
  ['explore-virtual-memory', 'Explore virtual memory', 'intermediate', 'linux', 'C on Linux', 4, 'Two processes, one address, two different values. And memory that costs nothing until you touch it.', ['virtual-memory', 'memory-management'], '/visualizations/address-translation'],
  ['toy-file-system', 'A file system in a file', 'intermediate', 'computer', 'Python', 8, 'Superblock, bitmap, inodes and directories, in an image of 64 kilobytes.', ['file-systems', 'storage-systems'], '/visualizations/file-system-map'],
  ['toy-cpu', 'A toy processor in software', 'intermediate', 'computer', 'Python', 8, 'An emulator that runs real RISC-V machine code, in 100 lines.', ['fetch-decode-execute', 'risc-v'], '/visualizations/instruction-explorer'],
  ['boot-stages', 'Investigate how your computer boots', 'intermediate', 'computer', 'Tools of your system', 3, 'Collect the evidence for every stage, from the firmware’s settings to the first process.', ['boot-sequence', 'os-startup', 'bios-uefi'], '/visualizations/boot-process'],
  ['tiny-scheduler', 'A small scheduler', 'advanced', 'computer', 'Python', 8, 'Tasks that give up the processor, a queue with priorities, sleeping, and a cure for starvation.', ['cpu-scheduling', 'synchronization'], '/visualizations/process-scheduling'],
  ['memory-manager', 'A small memory manager', 'advanced', 'computer', 'C', 10, 'Your own malloc and free: headers, splitting, joining, and tests that try to break it.', ['memory-management', 'c-memory'], '/visualizations/stack-and-heap-map'],
  ['kernel-module', 'A kernel module, in a machine you can throw away', 'advanced', 'linux', 'C in a virtual machine', 6, 'Twenty lines that run with all rights, a file under /proc, and a safe way back.', ['kernel-architecture', 'linux-internals', 'device-drivers'], '/visualizations/kernel-and-user-space'],
  ['system-monitor', 'A system monitor', 'advanced', 'linux', 'Python on Linux', 6, 'Processor, memory, pressure and the busiest programs, calculated from what the kernel shows.', ['system-performance', 'linux-terminal'], '/visualizations/resource-management'],
  ['os-simulator', 'An operating system in miniature', 'advanced', 'computer', 'Python', 14, 'Processes, scheduler, paging, system calls and a disk with a queue, working together in one simulation.', ['operating-system-basics', 'memory-management', 'cpu-scheduling'], '/visualizations/kernel-and-user-space'],
]
export const systemProjects: SystemProjectSummary[] = rows.map(([id, title, level, place, tool, hours, summary, topics, see], i) => ({ id, number: i + 1, title, level, place, tool, hours, summary, topics, see, difficulty: level === 'beginner' ? 2 : level === 'intermediate' ? 3 : 4 }))
export const systemLevels: Record<SystemProjectLevel, { name: string; about: string }> = {
  beginner: { name: 'Beginner', about: 'Look closely, predict, and check. Four of the five need only this app and Python.' },
  intermediate: { name: 'Intermediate', about: 'Write small programs that talk to the kernel, or that imitate one part of a computer.' },
  advanced: { name: 'Advanced', about: 'Build the parts of an operating system in small, and learn why the real ones are large.' },
}
export const systemPlaces: Record<SystemProjectPlace, { name: string; about: string }> = {
  browser: { name: 'In this app', about: 'Needs nothing else.' },
  computer: { name: 'On any computer', about: 'Needs a free tool, such as Python or a C compiler.' },
  linux: { name: 'On Linux', about: 'Needs a Linux system. A virtual machine is best, because you can throw it away.' },
}
const byId = new Map(systemProjects.map((x) => [x.id, x]))
export const getSystemProject = (id: string) => byId.get(id)
export const systemProjectHref = (x: Pick<SystemProjectSummary, 'id'>) => `/systems/projects/${x.id}`
export const systemProjectsOn = (topic: string) => systemProjects.filter((x) => x.topics.includes(topic))
