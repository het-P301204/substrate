import { define, type Values, type Visualization } from '../types'
import { areas, bottleneck, filing, paging, plan, requests, switching, type Act, type Areas, type Bug, type FileState, type Job, type LoadState, type PageRule, type Paging, type Plan, type Rule, type Switching, type Work } from './models'
import { AreasScene, ContainerScene, FileScene, LoadScene, lookOut, PagingScene, SchedulingScene, sharingOf, SharingScene, SwitchScene, type Sharing } from './scenes'
import { bootProcess, driverTalk, kernelSpace, systemCall } from './stories'

const arrivals: Record<string, number[]> = { late: [0, 1, 2, 3], together: [0, 0, 0, 0], apart: [0, 6, 12, 18] }
const planned = (p: Values) => { const jobs: Job[] = (['a', 'b', 'c', 'd'] as const).map((k, i) => ({ name: k.toUpperCase(), arrives: arrivals[p.when as string][i], needs: p[k] as number, rank: [3, 1, 4, 2][i] })); return { ...plan(jobs, p.rule as Rule, p.slice as number, p.cost as number), jobs } }
const one = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2))
export const processScheduling = define<Plan & { jobs: Job[]; t: number }>({
  id: 'process-scheduling', size: [860, 396], Scene: SchedulingScene,
  look: 'Four jobs that share one core. A thick bar means that a job is running, a thin red one that it is ready but has to wait.',
  together: 'The rule decides who gets the core. The work is always the same, but the waiting is not. Dashed lines show when a job arrives.',
  change: ['Try all five rules on the same jobs, and compare the average wait.', 'Make job A very long and the others short.', 'Make the time slice small, and let each change cost something.'],
  limits: 'One core, and jobs that never wait for a drive or a person. The two rules that look for the shortest job know its length in advance, which a real system can only guess.',
  parameters: [
    { key: 'rule', name: 'Rule', type: 'choice', value: 'fcfs', options: [['fcfs', 'First come'], ['sjf', 'Shortest job'], ['srtf', 'Shortest rest'], ['rr', 'In turn'], ['priority', 'Priority']] },
    { key: 'slice', name: 'Time slice', type: 'range', value: 2, min: 1, max: 6, step: 1, show: (v) => String(v), when: (p) => p.rule === 'rr' }, { key: 'cost', name: 'Cost of a change', type: 'range', value: 0, min: 0, max: 2, step: 1, show: (v) => String(v) },
    { key: 'when', name: 'They arrive', type: 'choice', value: 'late', options: [['late', 'One after the other'], ['together', 'All at once'], ['apart', 'With pauses']] },
    ...([['a', 'A', 7], ['b', 'B', 2], ['c', 'C', 4], ['d', 'D', 1]] as const).map(([key, name, value]) => ({ key, name: `Work of job ${name}`, type: 'range' as const, value, min: 1, max: 12, step: 1, show: (v: number) => String(v) })),
  ],
  model: { kind: 'clock', length: (p) => planned(p).core.length, rate: 5, step: 1, show: (t) => String(Math.floor(t)), state: (p, t) => ({ ...planned(p), t }) },
  readings: (x) => [['Average wait', one(x.waits)], ['Until the first run', one(x.response)], ['Lost in changes', String(x.core.filter((c) => c === -2).length)]],
  components: [
    { id: 'chart', name: 'Four jobs', purpose: 'Show who runs and who waits.', how: 'Under “Priority”, B is the most important, then D, A and C.', term: 'scheduler', topic: 'cpu-scheduling' },
    { id: 'core', name: 'Core', purpose: 'Can do one job at a time.', how: 'A red piece is time that is lost in a change.', term: 'context-switch', topic: 'process-management' },
    { id: 'waits', name: 'Waiting time of each job', purpose: 'Tells who pays for the rule.', how: 'Time from arrival to the end, less the work itself. Beside it stands how long it took until the job ran for the first time.', fails: 'If short or important jobs keep arriving, a long or unimportant one can wait for ever. That is starvation.', topic: 'cpu-scheduling' },
    { id: 'averages', name: 'Averages', purpose: 'Compare the rules.', how: 'A server wants jobs done soon. A person wants a quick first reaction. No rule is best at both.', topic: 'cpu-scheduling' },
  ],
  steps: [
    { title: 'First come, first served', text: 'A came first and is long. Everybody else waits behind it, even D with its single unit.', set: { rule: 'fcfs' }, lit: ['chart', 'waits'] },
    { title: 'The shortest first', text: 'Once A is done, the shortest is taken each time. The average wait falls, because short jobs no longer stand behind long ones.', technical: 'If all jobs are there at the start, no rule without interruptions gives a lower average wait.', set: { rule: 'sjf' }, lit: ['averages'], offer: ['rule'] },
    { title: 'Everyone in turn', text: 'After two units, the next one gets the core. Everybody starts soon. A finishes later, but nobody is stuck.', set: { rule: 'rr', slice: 2 }, lit: ['chart', 'averages'], offer: ['slice', 'cost'] },
    { title: 'When changing costs something', text: 'With slices of one unit and one unit lost at each change, the core spends much of its time with changing.', technical: 'Real time slices are some milliseconds long, and a change costs microseconds. That is far less than one per cent.', set: { rule: 'rr', slice: 1, cost: 1 }, lit: ['core'], offer: ['slice', 'cost'] },
  ],
  legend: [{ tone: 'violet', mark: 'fill', text: 'Job A' }, { tone: 'cyan', mark: 'fill', text: 'Job B' }, { tone: 'amber', mark: 'fill', text: 'Job C' }, { tone: 'mint', mark: 'fill', text: 'Job D' }, { tone: 'rose', mark: 'line', text: 'Waiting' }],
})

export const contextSwitch = define<Switching>({
  id: 'context-switch', size: [860, 356], Scene: SwitchScene,
  look: 'One core in the middle, and two programs beside it. Each has a card in memory with a copy of its registers.',
  together: 'A core has only one set of registers. To change programs, the kernel writes them to one card and fills them from the other. The program counter is one of them, so the core goes on in another place.',
  change: ['Compare two processes with two threads of one process. One step is missing.', 'Watch the address 1040: both processes use it, and mean different places.'],
  limits: 'Four registers in place of dozens, and invented values. Real kernels also change the kernel stack, and the registers for fractions and vectors.',
  parameters: [{ key: 'kind', name: 'Between', type: 'choice', value: 'processes', options: [['processes', 'Two processes'], ['threads', 'Two threads of one process']] }],
  model: { kind: 'frames', frames: (p) => switching(p.kind === 'threads'), pace: 2400 },
  readings: (x) => [['Mode of the core', x.mode === 'user' ? 'user mode' : 'kernel mode'], ['Page table', x.map.toUpperCase()]],
  components: [
    { id: 'core', name: 'The core', purpose: 'Runs one thread at a time.', how: 'What it is doing is completely described by its registers and its page table.', term: 'register', topic: 'cpu-registers' },
    { id: 'a', name: 'A and its control block', purpose: 'Keeps A alive while it is not running.', how: 'The kernel has such a record for every process and thread: registers, state, priority, open files and more.', term: 'process', topic: 'process-management' },
    { id: 'b', name: 'B and its control block', purpose: 'The same for B.', how: 'While B is running, its copy is out of date. It is written again at the next change.', topic: 'process-management' },
    { id: 'timer', name: 'Timer', purpose: 'Gives the kernel the core back.', how: 'It rings every few milliseconds. Without it, a program in an endless loop would keep the core for ever.', term: 'interrupt', topic: 'timers-interrupts' },
    { id: 'kernel', name: 'Kernel', purpose: 'Saves, chooses and loads.', how: 'It runs with all rights, for a few microseconds.', term: 'context-switch', topic: 'cpu-scheduling' },
    { id: 'map', name: 'Page table in use', purpose: 'Decides what addresses mean.', how: 'One register of the core points to it. Changing it changes the whole memory that a program sees.', term: 'page-table', security: 'B cannot reach the memory of A, because no entry of its table leads there.', topic: 'virtual-memory' },
  ],
  steps: [
    { title: 'A is interrupted', text: 'The timer rings, and the kernel saves what A was doing.', set: { kind: 'processes' }, frames: [0, 3] },
    { title: 'B takes over', text: 'Another page table, other registers, and B goes on where it was.', technical: 'The larger cost comes afterwards: caches and TLB are full of data that belongs to A.', set: { kind: 'processes' }, frames: [4, 7] },
    { title: 'And back', text: 'A gets everything back exactly as it was. It cannot tell that it was away.', set: { kind: 'processes' }, frames: [8, -1] },
    { title: 'Between threads', text: 'Threads share their memory, so the page table stays. That makes the change cheaper.', set: { kind: 'threads' }, frames: [0, -1], offer: ['kind'] },
  ],
  legend: [{ tone: 'violet', mark: 'fill', text: 'A' }, { tone: 'cyan', mark: 'fill', text: 'B' }, { tone: 'mint', mark: 'fill', text: 'User mode' }, { tone: 'rose', mark: 'fill', text: 'Kernel mode' }, { tone: 'amber', mark: 'line', text: 'Registers move' }],
})

export const pageReplacement = define<Paging>({
  id: 'page-replacement', size: [860, 392], Scene: PagingScene,
  look: 'A program asks for pages in a certain order. There is only room for a few. The table shows what was in memory after each request.',
  together: 'If a page is missing, it must be fetched, and that takes long. If memory is full, another page has to go. The rule decides which one, and a good choice is one that is not needed again soon.',
  change: ['Try the four rules on the same requests, and compare the faults.', 'Choose “Textbook” and first in, first out. With four places there are more faults than with three.', 'Choose “A loop”, and see how badly the usual rule does.'],
  limits: 'Pages are only read. A page that was changed must be written to the drive before its place can be used. Real systems look after millions of pages, and only approximate these rules.',
  parameters: [
    { key: 'rule', name: 'Who has to go', type: 'choice', value: 'lru', options: [['fifo', 'First in'], ['lru', 'Longest unused'], ['clock', 'Clock'], ['best', 'Best possible']] }, { key: 'size', name: 'Places in memory', type: 'range', value: 3, min: 2, max: 5, step: 1, show: (v) => String(v) },
    { key: 'list', name: 'The program', type: 'choice', value: 'usual', options: [['usual', 'Has favourites'], ['loop', 'A loop'], ['textbook', 'Textbook'], ['places', 'Moves on']] },
  ],
  model: { kind: 'frames', frames: (p) => paging(requests[p.list as string], p.size as number, p.rule as PageRule), pace: 1700 },
  readings: (x) => [['Faults', String(x.faults)], ['Hits', String(x.hits)]],
  components: [
    { id: 'requests', name: 'Requests', purpose: 'The pages that the program touches, in order.', how: 'Most programs come back to the same pages again and again. That is why these rules work at all.', topic: 'memory-management' },
    { id: 'memory', name: 'Places in memory', purpose: 'Hold the pages that can be used now.', how: 'With the clock rule, each has a mark. It is set when the page is used, and the hand takes it away.', term: 'page', topic: 'virtual-memory' },
    { id: 'victim', name: 'The page that has to go', purpose: 'Makes room.', how: 'If it was changed, it is written to swap or to its file first.', term: 'swap', topic: 'memory-management' },
    { id: 'table', name: 'What was where', purpose: 'Compare the whole run.', how: 'Each column is one moment. Red is a page that had to be fetched, green one that was there.', topic: 'memory-management' },
    { id: 'count', name: 'Page faults', purpose: 'The number that matters.', how: 'A fault that needs the drive can cost as much time as a hundred thousand accesses to RAM or more.', term: 'page-fault', fails: 'If nearly every access is a fault, the computer only moves pages and gets nothing done. That is called thrashing.', topic: 'system-performance' },
  ],
  steps: [
    { title: 'Filling up', text: 'At the beginning every page is new. These faults cannot be avoided.', set: { rule: 'lru' }, frames: [0, 3] },
    { title: 'The one that was not used for longest', text: 'What was not needed for a while is probably not needed soon. So page 7 stays, because it is used all the time.', set: { rule: 'lru' }, frames: [4, -1], offer: ['rule'] },
    { title: 'If one knew the future', text: 'The best choice is the page that is needed again last. No system can know that, but it shows how much better a rule could be.', set: { rule: 'best' }, frames: [0, -1], offer: ['rule'] },
    { title: 'More memory, more faults', text: 'With first in, first out and this order of requests, four places give ten faults, and three give nine. This was found in 1969 and is called Belady’s anomaly.', set: { rule: 'fifo', list: 'textbook', size: 4 }, frames: [0, -1], offer: ['size', 'rule'] },
  ],
  legend: [{ tone: 'violet', mark: 'fill', text: 'Asked for now' }, { tone: 'rose', mark: 'fill', text: 'Fault, fetched' }, { tone: 'mint', mark: 'fill', text: 'Hit' }, { tone: 'amber', mark: 'dot', text: 'Hand of the clock' }],
})

export const stackHeap = define<Areas>({
  id: 'stack-and-heap-map', size: [860, 400], Scene: AreasScene,
  look: 'A small program in C, line by line. Beside it are its stack, with one frame for each function, and its heap with sixteen places.',
  together: 'The stack looks after itself: a call adds a frame, and a return takes it away. The heap is your job. Whatever you take from it stays taken until you give it back.',
  change: ['Let the program forget to give memory back.', 'Use memory after it was given back.', 'Let a function call itself without end.'],
  limits: 'A heap of sixteen places. The stack is drawn from the top down, as it grows in memory. Real allocators keep notes beside each block, and use cleverer ways to find room.',
  parameters: [{ key: 'bug', name: 'The program', type: 'choice', value: 'none', options: [['none', 'In order'], ['leak', 'Forgets to give back'], ['after', 'Uses it afterwards'], ['deep', 'Calls itself for ever']] }],
  model: { kind: 'frames', frames: (p) => areas(p.bug as Bug), pace: 2600 },
  readings: (x) => [['Frames on the stack', String(x.stack.length)], ['Heap in use', `${x.heap.filter((b) => b.state !== 'free').reduce((s, b) => s + b.size, 0)} of 16`]],
  components: [
    { id: 'code', name: 'Program', purpose: 'Says what happens.', how: 'The line that has just run is marked.', topic: 'c-language' },
    { id: 'stack', name: 'Stack', purpose: 'Holds what belongs to a function call.', how: 'Variables, saved registers and the way back. Making room only means moving one register.', term: 'stack', fails: 'It has a limit, usually some megabytes. Behind it lies a page that nobody may touch.', topic: 'assembly-programming' },
    { id: 'heap', name: 'Heap', purpose: 'Holds what must outlive a function, or whose size is known only later.', how: 'malloc looks for a free piece that is large enough. free gives it back.', term: 'heap', security: 'If a block is used after it was given back, someone else’s data may lie there. Many attacks begin like that.', topic: 'memory-management' },
    { id: 'gap', name: 'Trouble', purpose: 'Says what has gone wrong.', how: 'Lost blocks, holes that are too small, pointers that lead to somebody else.', topic: 'memory-management' },
  ],
  steps: [
    { title: 'Frames come and go', text: 'A call puts a frame on the stack, and a return takes it away. Only the address of a block on the heap lies in the frame.', set: { bug: 'none' }, frames: [0, 5] },
    { title: 'Enough room, but in pieces', text: 'Twelve of sixteen places are free, and still there is no room for eight.', technical: 'This is external fragmentation. Allocators fight it by sorting blocks into sizes and by joining free neighbours.', set: { bug: 'none' }, frames: [6, -1] },
    { title: 'A leak', text: 'The address was only in the frame. With the frame it is gone, and the block can never be given back.', set: { bug: 'leak' }, frames: [0, -1] },
    { title: 'After giving back', text: 'Two pointers to one place. What one writes, the other reads.', set: { bug: 'after' }, frames: [0, -1], offer: ['bug'] },
  ],
  legend: [{ tone: 'violet', mark: 'fill', text: 'Frame on top, current line' }, { tone: 'cyan', mark: 'fill', text: 'Block in use' }, { tone: 'cyan', mark: 'dash', text: 'Given back' }, { tone: 'rose', mark: 'fill', text: 'Lost, or in trouble' }],
})

export const fileSystemMap = define<FileState>({
  id: 'file-system-map', size: [860, 384], Scene: FileScene,
  look: 'The records of a tiny file system: a directory with names, inodes with places, a map of free blocks, and twelve blocks of a drive.',
  together: 'A name leads to an inode, and the inode to the blocks. Three records have to agree, but a drive can only change them one after the other. The journal protects the moments in between.',
  change: ['Rename a file, and see how little changes.', 'Delete one, and look at its blocks.', 'Pull the plug while a file is being written, with and without the journal.'],
  limits: 'Twelve blocks with five letters each. Real blocks hold 4 KB, and a drive has hundreds of millions of them. Large files are noted as ranges, not block by block. An SSD moves its data around below this level.',
  parameters: [{ key: 'act', name: 'What happens', type: 'choice', value: 'write', options: [['write', 'Write a new file'], ['rename', 'Rename'], ['delete', 'Delete'], ['crash', 'Power cut while writing']] }, { key: 'journal', name: 'With a journal', type: 'switch', value: true, when: (p) => p.act === 'write' || p.act === 'crash' }],
  model: { kind: 'frames', frames: (p) => filing(p.act as Act, p.journal as boolean), pace: 2600 },
  readings: (x) => [['Files', String(x.names.length)], ['Free blocks', String(x.used.filter((u) => !u).length)]],
  components: [
    { id: 'names', name: 'Directory', purpose: 'Joins names to inodes.', how: 'A directory is itself a small file with a list in it.', topic: 'file-systems' },
    { id: 'inodes', name: 'Inodes', purpose: 'Describe one file each.', how: 'Size, owner, rights, times and the places of the blocks. Not the name: two names can lead to the same inode.', term: 'inode', topic: 'file-systems' },
    { id: 'map', name: 'Map of free blocks', purpose: 'Says where there is room.', how: 'One bit for each block.', fails: 'If it disagrees with the inodes, two files could be written over one another.', topic: 'file-systems' },
    { id: 'blocks', name: 'Blocks', purpose: 'Hold the content.', how: 'The drive knows only their numbers. What lies in them is known only by the records above.', security: 'A free block keeps its old content until it is used again. Only encryption reliably hides it.', topic: 'storage-systems' },
    { id: 'journal', name: 'Journal', purpose: 'Makes several changes count as one.', how: 'First note down everything, then do it, then cross it out. After a power cut, complete notes are done again, and incomplete ones are ignored.', term: 'journal', topic: 'file-systems' },
  ],
  steps: [
    { title: 'A new file', text: 'Find free blocks, write the content, and then change three records.', set: { act: 'write' }, frames: [0, -1] },
    { title: 'What deleting means', text: 'Name and inode are gone, and the blocks count as free. The picture is still there.', set: { act: 'delete' }, frames: [0, -1], offer: ['act'] },
    { title: 'The plug is pulled', text: 'Without a journal, the records contradict one another, and the whole drive has to be checked.', set: { act: 'crash', journal: false }, frames: [2, -1] },
    { title: 'With a journal', text: 'The note was complete, so the system only has to do what is written there.', technical: 'Most systems note only the records and not the content. Then the file exists after a crash, but what is in it may be old or empty, depending on the settings.', set: { act: 'crash', journal: true }, frames: [2, -1], offer: ['journal'] },
  ],
  legend: [{ tone: 'violet', mark: 'fill', text: 'First file' }, { tone: 'cyan', mark: 'fill', text: 'Second file' }, { tone: 'mint', mark: 'fill', text: 'New file' }, { tone: 'amber', mark: 'line', text: 'Just changed' }, { tone: 'plain', mark: 'dash', text: 'Free' }],
})

export const machineSharing = define<ReturnType<typeof sharingOf>>({
  id: 'machine-sharing', size: [860, 400], Scene: SharingScene, calm: true,
  look: 'Programs at the top, hardware at the bottom, and what lies between them in four arrangements.',
  together: 'The higher the wall begins, the lighter it is, and the more is shared below it. A container shares the kernel. A virtual machine has a kernel of its own and shares only the hardware.',
  change: ['Go through the four ways, and count the kernels.', 'Add more programs, and compare the memory that is needed beside them.'],
  limits: 'The amounts of memory are rough, typical values. Very small virtual machines need less. In a cloud, containers often run inside virtual machines, so that both walls count.',
  parameters: [{ key: 'kind', name: 'They run as', type: 'choice', value: 'process', options: [['process', 'Processes'], ['container', 'Containers'], ['vm2', 'Virtual machines on a PC'], ['vm1', 'Virtual machines on a server']] }, { key: 'count', name: 'How many', type: 'range', value: 3, min: 1, max: 5, step: 1, show: (v) => String(v) }],
  model: { kind: 'still', state: (p) => sharingOf(p.kind as Sharing['kind'], p.count as number) },
  readings: (x) => [['Kernels running', String(x.kernels)], ['Memory beside the programs', x.extra ? `about ${x.extra} MB` : 'nearly none']],
  components: [
    { id: 'app', name: 'Programs', purpose: 'What you really want to run.', how: 'They are the same in all four pictures, and usually cannot tell the difference.', topic: 'process-management' },
    { id: 'files', name: 'Files and libraries', purpose: 'What a program needs around it.', how: 'If each has its own, two programs can use different versions of the same library.', topic: 'containers' },
    { id: 'guest', name: 'Own kernel', purpose: 'Makes a virtual machine complete.', how: 'It can be another system than that of the host, for example Linux on Windows.', term: 'virtual-machine', topic: 'virtualization', now: (x) => (x.kind.startsWith('vm') ? `${x.count} of them` : 'There is none in this arrangement.') },
    { id: 'hypervisor', name: 'Hypervisor', purpose: 'Shares the hardware among several kernels.', how: 'It lets most instructions run directly, and catches only those that would affect others.', term: 'hypervisor', security: 'A way out of a virtual machine would be a hole in this program. So it is kept small.', topic: 'hypervisors', now: (x) => (x.kind.startsWith('vm') ? 'It keeps the machines apart.' : 'There is none in this arrangement.') },
    { id: 'host', name: 'Kernel of the host', purpose: 'Runs the real machine.', how: 'With containers it also keeps the programs apart. A mistake in it concerns all of them.', topic: 'kernel-architecture', now: (x) => (x.kind === 'vm1' ? 'There is none here. The hypervisor is alone on the hardware.' : 'One for the whole machine.') },
    { id: 'hardware', name: 'Hardware', purpose: 'Is there only once.', how: 'Processors have extra instructions and a second level of page tables to help hypervisors.', topic: 'cpu-architecture' },
  ],
  steps: [
    { title: 'Processes', text: 'The usual case. Everything is shared but the memory of each program.', set: { kind: 'process' }, lit: ['host', 'files'] },
    { title: 'Containers', text: 'Each program brings its own files, and sees only them. The kernel is still the same for all.', set: { kind: 'container' }, lit: ['files', 'host'], offer: ['kind'] },
    { title: 'Virtual machines on a PC', text: 'A program on your computer imitates a whole computer. Inside, another system can run. This is called type 2.', set: { kind: 'vm2' }, lit: ['guest', 'hypervisor', 'host'], offer: ['kind', 'count'] },
    { title: 'Virtual machines on a server', text: 'In data centres the hypervisor runs directly on the hardware. This is type 1.', technical: 'KVM does not fit the two types neatly: it turns the Linux kernel itself into a hypervisor.', set: { kind: 'vm1' }, lit: ['hypervisor', 'hardware'], offer: ['kind', 'count'] },
  ],
  legend: [{ tone: 'violet', mark: 'fill', text: 'Program' }, { tone: 'cyan', mark: 'fill', text: 'Files and libraries' }, { tone: 'amber', mark: 'fill', text: 'Kernel' }, { tone: 'rose', mark: 'fill', text: 'Hypervisor' }, { tone: 'plain', mark: 'dash', text: 'Wall of a container' }],
})

export const containerIsolation = define<ReturnType<typeof lookOut>>({
  id: 'container-isolation', size: [860, 396], Scene: ContainerScene, calm: true,
  look: 'What a web server can see of the machine it runs on. Each field belongs to one feature of the kernel, which can be switched on or off.',
  together: 'A container is not a thing. It is an ordinary process, for which the kernel hides some parts and counts others. Only all features together give the impression of a computer of its own.',
  change: ['Switch the walls on one by one, and read what the web server sees.', 'Leave out one of them. What could go wrong?'],
  limits: 'Names and numbers are examples. Linux has more kinds of namespace than these four, and a good container also has fewer capabilities and a filter for system calls.',
  parameters: [
    { key: 'pid', name: 'Own list of programs', type: 'switch', value: false }, { key: 'files', name: 'Own files', type: 'switch', value: false }, { key: 'net', name: 'Own network', type: 'switch', value: false }, { key: 'user', name: 'Own user numbers', type: 'switch', value: false }, { key: 'limit', name: 'Limit on memory', type: 'switch', value: false },
  ],
  model: { kind: 'still', state: (p) => lookOut({ pid: p.pid as boolean, net: p.net as boolean, files: p.files as boolean, user: p.user as boolean, limit: p.limit as boolean }) },
  readings: (x) => [['Namespaces', `${x.walls} of 4`], ['Limit', x.limit ? 'yes' : 'no']],
  components: [
    { id: 'pid', name: 'PID namespace', purpose: 'Hides other programs.', how: 'Inside, counting begins at 1 again. From outside, the same process has an ordinary large number.', term: 'namespace', topic: 'containers' },
    { id: 'files', name: 'Mount namespace', purpose: 'Gives the process its own tree of files.', how: 'The files come from the image. Whatever the process does, it cannot name a file that is not in its tree.', term: 'namespace', topic: 'containers' },
    { id: 'net', name: 'Network namespace', purpose: 'Gives it a network card and ports of its own.', how: 'So two web servers on one machine can both use port 80.', topic: 'network-architecture' },
    { id: 'user', name: 'User namespace', purpose: 'Makes root inside harmless outside.', how: 'Number 0 inside is an ordinary, large number outside.', security: 'Without it, root in the container is root on the machine if it ever gets out. Many systems leave it off by default.', topic: 'os-security' },
    { id: 'limit', name: 'Control group', purpose: 'Limits what it may use.', how: 'The kernel counts memory, processor time and more for the whole group, and stops it at the limit.', term: 'cgroup', fails: 'Without a limit, one leaking program can take the memory of all others.', topic: 'system-performance' },
    { id: 'kernel', name: 'The kernel', purpose: 'Does the hiding and the counting.', how: 'It is the same for all containers and for the host. That is why a container starts in a moment, and why its wall is thinner than that of a virtual machine.', topic: 'kernel-architecture' },
  ],
  steps: [
    { title: 'An ordinary process', text: 'The web server can list all programs and all files that its rights allow. Nothing is hidden.', set: {}, lit: ['pid', 'files'] },
    { title: 'Its own files and programs', text: 'Now it believes that it is number 1, and that the files of its image are all there is.', set: { pid: true, files: true }, lit: ['pid', 'files'] },
    { title: 'A container', text: 'With network, user numbers and a limit, the picture is complete.', technical: 'A runtime such as runc does exactly this: it creates the namespaces, joins a control group, changes the root of the file tree, and starts the program.', set: { pid: true, files: true, net: true, user: true, limit: true }, lit: ['kernel'], offer: ['pid', 'files', 'net', 'user', 'limit'] },
  ],
  legend: [{ tone: 'mint', mark: 'line', text: 'Own view' }, { tone: 'rose', mark: 'dash', text: 'Sees the whole machine' }, { tone: 'amber', mark: 'fill', text: 'Kernel' }],
})

export const resourceManagement = define<LoadState>({
  id: 'resource-management', size: [860, 384], Scene: LoadScene, calm: true,
  look: 'A computer with a processor, memory and a drive, and a number of programs that all want something. The bars show how busy each part is.',
  together: 'Each task needs some time on the processor and some on the drive. The part that is full first sets the pace for everything. If memory runs out, pages have to be fetched again and again, and the drive becomes the narrow place.',
  change: ['Add programs until the curve becomes flat. More of them bring nothing after that.', 'Replace the part that is not the narrow place, and see how little changes.', 'Give the machine too little memory, and then compare a hard disk with an SSD.'],
  limits: 'A model with two queues and average times, calculated with queueing theory. The times are chosen to be plausible. Real programs come in bursts, and real systems do several things at once.',
  parameters: [
    { key: 'work', name: 'The programs', type: 'choice', value: 'mixed', options: [['sums', 'Calculate a lot'], ['mixed', 'A little of everything'], ['files', 'Read many files']] }, { key: 'programs', name: 'How many', type: 'range', value: 6, min: 1, max: 24, step: 1, show: (v) => String(v) },
    { key: 'cores', name: 'Cores', type: 'range', value: 4, min: 1, max: 16, step: 1, show: (v) => String(v) }, { key: 'ram', name: 'Memory', type: 'range', value: 16, min: 4, max: 64, step: 4, show: (v) => `${v} GB` }, { key: 'fast', name: 'SSD in place of a hard disk', type: 'switch', value: true },
  ],
  model: { kind: 'still', state: (p) => bottleneck({ programs: p.programs as number, cores: p.cores as number, ram: p.ram as number, fast: p.fast as boolean, work: p.work as Work }) },
  readings: (x) => [['Tasks in a second', x.tasks < 10 ? x.tasks.toFixed(1) : String(Math.round(x.tasks))], ['Narrow place', x.narrow]],
  components: [
    { id: 'processor', name: 'Processor', purpose: 'Calculates.', how: 'At 100% every core is busy all the time, and new work only makes the line longer.', topic: 'cpu-scheduling' },
    { id: 'memory', name: 'Memory', purpose: 'Holds what the programs need now.', how: 'As long as everything fits, its size does not matter. As soon as it does not, it matters more than anything else.', term: 'swap', topic: 'memory-management' },
    { id: 'drive', name: 'Drive', purpose: 'Delivers files, and pages that did not fit.', how: 'A hard disk needs about ten milliseconds for each place it must move to. An SSD needs a fraction of one.', topic: 'hdd-ssd' },
    { id: 'narrow', name: 'The narrow place', purpose: 'Tells what to improve.', how: 'Only a better narrow place makes the whole faster. Then another part becomes the narrow one.', topic: 'system-performance' },
    { id: 'work', name: 'More programs, more work done?', purpose: 'Show where it stops growing.', how: 'The curve rises until one part is full. If memory runs out, it even falls.', topic: 'system-performance' },
    { id: 'answer', name: 'Throughput and waiting', purpose: 'The two numbers that people care about.', how: 'Past the bend, each further program adds only waiting time.', topic: 'system-performance' },
  ],
  steps: [
    { title: 'Room for more', text: 'Three programs on four cores. Nothing is full, and one more program would simply get its work done.', set: { programs: 3 }, lit: ['narrow', 'work'] },
    { title: 'The processor is full', text: 'With programs that calculate a lot, the cores are the narrow place. A faster drive would not help at all.', set: { work: 'sums', programs: 16 }, lit: ['processor', 'work'], offer: ['cores', 'fast'] },
    { title: 'Too little memory', text: 'Now not everything fits. Pages travel between RAM and drive, and the whole computer becomes slow, although the processor has almost nothing to do.', technical: 'This is thrashing. The curve falls with each further program. The cure is fewer programs or more memory.', set: { programs: 12, ram: 8, fast: false }, lit: ['memory', 'drive', 'work'], offer: ['ram', 'programs', 'fast'] },
    { title: 'Find it yourself', text: 'Which part would you replace here? Try each of them.', set: { work: 'files', programs: 12, fast: false }, lit: ['narrow'], offer: ['cores', 'ram', 'fast'] },
  ],
  legend: [{ tone: 'mint', mark: 'fill', text: 'Has room' }, { tone: 'amber', mark: 'fill', text: 'Busy' }, { tone: 'rose', mark: 'fill', text: 'Narrow place' }, { tone: 'cyan', mark: 'line', text: 'Tasks in a second' }],
})

export const visualizations: Visualization[] = [processScheduling, contextSwitch, pageReplacement, stackHeap, systemCall, kernelSpace, driverTalk, bootProcess, fileSystemMap, machineSharing, containerIsolation, resourceManagement]
