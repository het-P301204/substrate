/** Stories told on system diagrams: boxes, lines, and what travels along them. */
import { systemScene, tell, type Moment, type SystemState } from '../diagrams/SystemScene'
import { define, type SystemPlan } from '../types'

/* ---- A system call ---- */
type Ask = 'cached' | 'drive' | 'forbidden'
const callPlan: SystemPlan = {
  groups: [{ name: 'User mode', box: [12, 26, 190, 356] }, { name: 'Kernel mode', box: [222, 26, 440, 356] }, { name: 'Hardware', box: [682, 26, 166, 356] }],
  nodes: [
    { id: 'app', name: 'Program', at: [106, 106], size: [150, 66], tone: 'violet' }, { id: 'library', name: 'C library', at: [106, 286], size: [150, 66], tone: 'violet' }, { id: 'gate', name: 'Entrance', at: [318, 286], size: [150, 66], tone: 'amber' },
    { id: 'files', name: 'File layer', at: [318, 106], size: [150, 66], tone: 'cyan' }, { id: 'cache', name: 'Page cache', at: [558, 106], size: [150, 66], tone: 'mint' }, { id: 'driver', name: 'Driver', at: [558, 286], size: [150, 66], tone: 'cyan' }, { id: 'drive', name: 'Drive', at: [766, 286], size: [130, 66], tone: 'plain' },
  ],
  connections: [{ from: 'app', to: 'library' }, { from: 'library', to: 'gate', tone: 'amber' }, { from: 'gate', to: 'files' }, { from: 'files', to: 'cache' }, { from: 'cache', to: 'driver' }, { from: 'driver', to: 'drive' }],
}
export function calling(ask: Ask) {
  const m: Moment[] = [
    { text: 'The program calls read. That is an ordinary function in the C library, in the same memory and with the same rights.', at: ['app', 'library'], flows: ['violet app>library: read'], values: { app: 'wants 100 bytes', library: 'called' } },
    { text: 'The library puts the number of the call and its details into registers. Then it executes one special instruction.', at: ['library'], values: { library: 'number 0 in rax' } },
    { text: 'The processor changes to kernel mode and jumps to the one entrance that the kernel has set up. The program cannot choose another.', flows: ['amber library>gate: syscall'], values: { gate: 'saves registers', app: 'waits' } },
    { text: 'The kernel looks into its table: call 0 is read. It checks whether the file is open and whether the memory for the answer belongs to the program.', flows: ['amber gate>files: read'], values: { gate: 'table, row 0', files: 'checks' } },
  ]
  if (ask === 'forbidden') m.push({ text: 'The address for the answer does not belong to the program. The kernel refuses. It does not trust anything that comes through this door.', at: ['files', 'gate'], flows: ['rose files>gate: refused'], values: { files: 'not allowed' } }, { text: 'Back to user mode, with an error number in place of an answer. A careful program checks for it.', flows: ['rose gate>library: −14'], values: { gate: 'done', library: 'sets errno' } }, { text: 'read returns −1, and errno says EFAULT: bad address.', flows: ['rose library>app: −1'], values: { app: 'got −1' } })
  else {
    m.push({ text: 'Did somebody read this part of the file a moment ago? Then it is still in the page cache, in RAM.', flows: ['files>cache: look'], values: { cache: ask === 'cached' ? 'has it' : 'not here' } })
    if (ask === 'drive') m.push({ text: 'It is not there. The driver writes a command for the drive. The program sleeps, and the kernel lets another one run meanwhile.', flows: ['cache>driver: fetch'], values: { driver: 'sends a command', app: 'asleep' } }, { text: 'The drive needs about 100 microseconds, if it is an SSD. For the processor that is a very long time.', flows: ['driver>drive: read block'], values: { drive: 'reading' } }, { text: 'The drive writes the data straight into memory, and calls the processor with an interrupt.', flows: ['mint drive>driver: interrupt'], values: { drive: 'ready', driver: 'finished' } }, { text: 'Now the page cache has it, for this program and for the next one.', flows: ['mint driver>cache: 4 KB'], values: { cache: 'has it' } })
    m.push({ text: 'The kernel copies 100 bytes into the memory of the program.', flows: ['mint cache>files: data'], values: { files: 'copies' } }, { text: 'The processor changes back to user mode, right behind the special instruction.', flows: ['mint files>gate: 100', 'mint gate>library: 100'], values: { gate: 'done', library: 'returns' } }, { text: 'read returns 100. The program has the data, and never touched the drive.', flows: ['mint library>app: 100'], values: { app: 'has 100 bytes' } })
  }
  return tell(m)
}
export const systemCall = define<SystemState>({
  id: 'system-call', size: [860, 396], Scene: systemScene(callPlan),
  look: 'A program on the left, a drive on the right, and the kernel between them. The program wants 100 bytes from a file.',
  together: 'The program can only ask. One instruction changes the rights of the processor and the place where it goes on, both at the same moment. That is what makes the entrance safe.',
  change: ['Compare a file that was read before with one that has to be fetched.', 'Pass a wrong address, and see where it is noticed.'],
  limits: 'Numbers and names are those of Linux on x86-64. Other systems use other numbers. Many checks and layers inside the kernel are left out, and so is reading ahead.',
  parameters: [{ key: 'ask', name: 'The file', type: 'choice', value: 'cached', options: [['cached', 'Was read before'], ['drive', 'Is on the drive'], ['forbidden', 'Wrong address given']] }],
  model: { kind: 'frames', frames: (p) => calling(p.ask as Ask), pace: 2600 },
  components: [
    { id: 'app', name: 'Program', purpose: 'Wants something it cannot do by itself.', how: 'It runs in user mode. Instructions that touch hardware are forbidden there.', term: 'process', topic: 'user-kernel-space' },
    { id: 'library', name: 'C library', purpose: 'Makes the call look like an ordinary function.', how: 'It knows which number and which registers the kernel expects, so that programmers need not.', topic: 'system-calls' },
    { id: 'gate', name: 'Entrance', purpose: 'The only way in.', how: 'The kernel told the processor its address at start-up. The instruction syscall leads there and nowhere else.', term: 'system-call', security: 'If programs could choose the place, they could jump past the checks.', topic: 'system-calls' },
    { id: 'files', name: 'File layer', purpose: 'Offers the same functions for every kind of file system.', how: 'It checks rights, finds the file system in charge, and copies data to and from the program.', term: 'vfs', topic: 'file-systems' },
    { id: 'cache', name: 'Page cache', purpose: 'Keeps parts of files in RAM.', how: 'It uses memory that nobody needs at the moment, and gives it back at once when someone does.', topic: 'memory-management' },
    { id: 'driver', name: 'Driver', purpose: 'Speaks the language of the drive.', how: 'It turns “this block” into a command, and handles the interrupt when the answer is there.', topic: 'device-drivers' },
    { id: 'drive', name: 'Drive', purpose: 'Keeps the data without power.', how: 'It knows numbered blocks, no files and no names.', topic: 'storage-systems' },
  ],
  steps: [
    { title: 'To the entrance', text: 'From an ordinary function call to the change into kernel mode.', set: { ask: 'cached' }, frames: [0, 3] },
    { title: 'The quick way back', text: 'The data is still in RAM. The whole trip takes about a microsecond or less.', set: { ask: 'cached' }, frames: [4, -1] },
    { title: 'The long way', text: 'If the drive is needed, the program sleeps, and others work. Waiting costs no processor time.', technical: 'This is why a program that reads a lot can be slow although the processor is almost idle.', set: { ask: 'drive' }, frames: [4, -1] },
    { title: 'Refused', text: 'The kernel checks every address and every number. A wrong one gives an error, and nothing else happens.', set: { ask: 'forbidden' }, frames: [3, -1], offer: ['ask'] },
  ],
  legend: [{ tone: 'violet', mark: 'line', text: 'Call inside the program' }, { tone: 'amber', mark: 'line', text: 'Into the kernel' }, { tone: 'mint', mark: 'line', text: 'Answer' }, { tone: 'rose', mark: 'line', text: 'Refused' }],
})

/* ---- Three designs of a kernel ---- */
type Design = 'monolithic' | 'micro' | 'hybrid'
const parts: Record<Design, SystemPlan> = {
  monolithic: { groups: [{ name: 'User mode', box: [12, 24, 836, 100] }, { name: 'Kernel mode', box: [12, 142, 836, 150] }], nodes: [], connections: [] },
  micro: { groups: [{ name: 'User mode', box: [12, 24, 836, 188] }, { name: 'Kernel mode', box: [12, 230, 836, 88] }], nodes: [], connections: [] },
  hybrid: { groups: [{ name: 'User mode', box: [12, 24, 836, 100] }, { name: 'Kernel mode', box: [12, 142, 836, 176] }], nodes: [], connections: [] },
}
const spots: Record<Design, Record<string, [number, number]>> = {
  monolithic: { app: [160, 82], files: [330, 226], driver: [530, 226], core: [130, 226], memory: [730, 226], hardware: [430, 352] },
  micro: { app: [130, 118], files: [340, 118], driver: [550, 118], memory: [750, 118], core: [430, 278], hardware: [430, 366] },
  hybrid: { app: [160, 82], files: [330, 200], driver: [560, 82], core: [130, 260], memory: [730, 200], hardware: [430, 366] },
}
const kernelPlan = (p: Record<string, unknown>): SystemPlan => {
  const d = p.design as Design, at = spots[d], node = (id: string, name: string, tone: 'violet' | 'cyan' | 'amber' | 'mint' | 'plain', w = 160) => ({ id, name, at: at[id], size: [w, 56] as [number, number], tone })
  return { groups: parts[d].groups, nodes: [node('app', 'Program', 'violet'), node('files', 'File system', 'cyan'), node('driver', 'Driver', 'cyan'), node('memory', 'Memory manager', 'mint'), node('core', d === 'micro' ? 'Microkernel: messages, scheduling, memory maps' : 'Scheduler and entrance', 'amber', d === 'micro' ? 420 : 170), node('hardware', 'Hardware', 'plain', 420)],
    connections: d === 'micro' ? [{ from: 'app', to: 'core', path: 'M130 146L130 262L220 262' }, { from: 'core', to: 'files', path: 'M340 250L340 146' }, { from: 'core', to: 'driver', path: 'M550 250L550 146' }, { from: 'core', to: 'memory', path: 'M640 262L750 262L750 146' }, { from: 'core', to: 'hardware' }]
      : d === 'monolithic' ? [{ from: 'app', to: 'core', path: 'M130 110L130 198' }, { from: 'core', to: 'files' }, { from: 'files', to: 'driver' }, { from: 'driver', to: 'memory' }, { from: 'driver', to: 'hardware', path: 'M530 254L530 324' }]
      : [{ from: 'app', to: 'core', path: 'M130 110L130 232' }, { from: 'core', to: 'files', path: 'M215 260L330 260L330 228' }, { from: 'files', to: 'driver', path: 'M410 186L560 186L560 110' }, { from: 'files', to: 'memory', path: 'M410 212L650 212' }, { from: 'driver', to: 'hardware', path: 'M600 110L600 338' }] }
}
export function designing(design: Design, crash: boolean) {
  const micro = design === 'micro', hybrid = design === 'hybrid', m: Moment[] = [
    { text: { monolithic: 'Everything that serves programs runs in one large program with all rights: scheduler, file systems, drivers, memory.', micro: 'Only the least possible has all rights. File system and driver are ordinary processes, each in its own memory.', hybrid: 'The most used services have all rights. This driver is one of those that can run outside.' }[design], at: ['core', 'files', 'driver', 'memory'], values: { app: 'running', files: 'ready', driver: 'ready', memory: 'ready' } },
    { text: 'A program wants to read a file. It enters the kernel once.', flows: ['amber app>core: read'], values: { core: micro ? undefined : 'takes the call' } },
    ...(micro ? [{ text: 'The kernel only passes the message on. The file system is another process, so the core changes to it.', flows: ['core>files: message'], values: { files: 'working' } }, { text: 'The file system needs the driver. Another message, and another change.', flows: ['cyan files>core: message', 'core>driver: message'], values: { driver: 'working' } }] : [{ text: 'The file system is called like a function. No message, no change of memory.', flows: ['core>files: call'], values: { files: 'working' } }, { text: hybrid ? 'The driver runs outside, so here a message is needed.' : 'The driver is called like a function as well.', flows: [hybrid ? 'files>driver: message' : 'files>driver: call'], values: { driver: 'working' } }]),
  ]
  if (!crash && micro) m.push({ text: 'The driver sends the data back to the file system. That is the third message.', flows: ['mint driver>core: data', 'mint core>files: data'], values: { driver: 'ready', files: 'has the data' } })
  if (!crash) m.push({ text: micro ? 'The file system answers the program. Four messages were needed for one block of data. Good microkernels make each of them very fast.' : hybrid ? 'The answer comes back. The safe driver costs one message more.' : 'The answer comes back after a few function calls. That is the great advantage of this design.', flows: micro ? ['mint files>core: data', 'mint core>app: data'] : ['mint driver>files: data', 'mint files>core: data', 'mint core>app: data'], values: { app: 'has its data', files: 'ready', driver: 'ready' } })
  else m.push({ text: 'The driver has a mistake, and writes to an address that is not its own.', at: ['driver'], values: { driver: 'a mistake' } }, ...(design === 'monolithic' ? [{ text: 'It has all rights, so nobody can stop it. It may have damaged anything. The kernel can only halt the machine, before more is destroyed.', at: ['driver', 'files', 'core', 'memory', 'app'], values: { app: 'gone', files: 'uncertain', memory: 'uncertain', core: 'panic' }, off: ['app', 'files', 'driver', 'memory', 'core'] }, { text: 'Linux calls this a kernel panic, and Windows shows its stop screen. Smaller mistakes are sometimes survived, but the kernel is then no longer trustworthy.', at: ['core'] }] : [{ text: 'It is an ordinary process, so the processor stops it at once. Nobody else is touched.', at: ['driver'], values: { driver: 'ended' }, off: ['driver'] }, { text: 'The system starts the driver again. The program has waited a moment, or gets an error for this one request.', at: ['driver', 'app'], values: { driver: 'started again', app: 'still running', files: 'ready' }, off: [] }]))
  return tell(m)
}
export const kernelSpace = define<SystemState>({
  id: 'kernel-and-user-space', size: [860, 404], Scene: systemScene(kernelPlan),
  look: 'The same six parts in three arrangements. The upper area runs with few rights, the lower one with all of them.',
  together: 'What lies in kernel mode can call its neighbours quickly, and can also destroy them. What lies in user mode is protected, and has to send messages.',
  change: ['Change the design, and look which boxes move.', 'Let the driver crash in each design.', 'Count the messages that one request needs.'],
  limits: 'Six boxes in place of thousands of parts. Real systems are not pure: Linux can run some drivers in user mode, and Windows keeps many of its drivers in the kernel.',
  parameters: [{ key: 'design', name: 'Design', type: 'choice', value: 'monolithic', options: [['monolithic', 'Monolithic'], ['micro', 'Microkernel'], ['hybrid', 'Hybrid']] }, { key: 'crash', name: 'The driver has a mistake', type: 'switch', value: false }],
  model: { kind: 'frames', frames: (p) => designing(p.design as Design, p.crash as boolean), pace: 2600 },
  components: [
    { id: 'app', name: 'Program', purpose: 'Does what you want done.', how: 'It has its own memory and very few rights. Everything else it must ask for.', term: 'process', topic: 'user-kernel-space' },
    { id: 'core', name: 'Heart of the kernel', purpose: 'Decides who runs, and takes requests.', how: 'In every design it runs with all rights. In a microkernel it does little more than pass messages.', term: 'kernel', topic: 'kernel-architecture' },
    { id: 'files', name: 'File system', purpose: 'Turns names into blocks.', how: 'Inside the kernel it is fast. Outside it can be exchanged or started again.', term: 'file-system', topic: 'file-systems' },
    { id: 'driver', name: 'Driver', purpose: 'Speaks to one kind of device.', how: 'Most of the code in a large kernel is drivers, written by many people.', fails: 'It is the part that fails most often. Where it runs decides what else falls with it.', topic: 'device-drivers' },
    { id: 'memory', name: 'Memory manager', purpose: 'Shares out RAM.', how: 'It writes the page tables, on which every wall between programs depends.', security: 'Whoever controls the page tables controls everything.', topic: 'memory-management' },
    { id: 'hardware', name: 'Hardware', purpose: 'Does the work, and enforces the rules.', how: 'The processor itself refuses forbidden instructions and addresses. Without that, the line between the two areas would only be a request.', topic: 'cpu-architecture' },
  ],
  steps: [
    { title: 'All in one', text: 'In a monolithic kernel, a request runs through function calls. That is quick.', set: { design: 'monolithic' }, frames: [0, -1] },
    { title: 'One mistake, everything stops', text: 'The same design, with a mistake in the driver.', set: { design: 'monolithic', crash: true }, frames: [3, -1] },
    { title: 'As little as possible', text: 'In a microkernel the driver is a process. It falls, and is started again.', technical: 'QNX works like this in cars and medical devices. seL4 is so small that its correctness could be proven mathematically.', set: { design: 'micro', crash: true }, frames: [0, -1], offer: ['design', 'crash'] },
    { title: 'Something in between', text: 'Windows and the systems of Apple keep the most used services in the kernel, and move others out.', set: { design: 'hybrid', crash: true }, frames: [0, -1], offer: ['design', 'crash'] },
  ],
  legend: [{ tone: 'amber', mark: 'line', text: 'Into the kernel' }, { tone: 'cyan', mark: 'line', text: 'Call or message' }, { tone: 'mint', mark: 'line', text: 'Answer' }],
})

/* ---- Devices ---- */
type Device = 'keyboard' | 'drive' | 'network'
const what: Record<Device, { device: string; controller: string; layer: string }> = { keyboard: { device: 'Keyboard', controller: 'USB controller', layer: 'Input layer' }, drive: { device: 'SSD', controller: 'NVMe controller', layer: 'File layer' }, network: { device: 'Network cable', controller: 'Network card', layer: 'Network stack' } }
const devicePlan = (p: Record<string, unknown>): SystemPlan => { const d = what[p.device as Device]; return {
  groups: [{ name: 'User mode', box: [12, 24, 180, 356] }, { name: 'Kernel mode', box: [210, 24, 210, 356] }, { name: 'Hardware', box: [438, 24, 410, 356] }],
  nodes: [{ id: 'app', name: 'Program', at: [102, 102], size: [146, 66], tone: 'violet' }, { id: 'layer', name: d.layer, at: [314, 102], size: [170, 66], tone: 'cyan' }, { id: 'driver', name: 'Driver', at: [314, 290], size: [170, 66], tone: 'amber' }, { id: 'memory', name: 'RAM', at: [536, 102], size: [150, 66], tone: 'mint' }, { id: 'cpu', name: 'Processor', at: [536, 290], size: [150, 66], tone: 'violet' }, { id: 'controller', name: d.controller, at: [752, 196], size: [150, 70], tone: 'plain' }, { id: 'device', name: d.device, at: [752, 330], size: [150, 56], tone: 'plain' }],
  connections: [{ from: 'app', to: 'layer' }, { from: 'layer', to: 'driver' }, { from: 'layer', to: 'memory' }, { from: 'driver', to: 'cpu' }, { from: 'driver', to: 'memory', path: 'M399 270L430 270L430 126L461 126' }, { from: 'controller', to: 'memory', path: 'M752 161L752 102L611 102' }, { from: 'controller', to: 'cpu', path: 'M677 210L640 210L640 290L611 290' }, { from: 'device', to: 'controller' }],
} }
export function talking(device: Device) {
  const m: Record<Device, Moment[]> = {
    keyboard: [
      { text: 'A text editor waits for keys. It asked the kernel to be woken when one comes, and sleeps.', at: ['app', 'layer'], flows: ['violet app>layer: wait'], values: { app: 'asleep', driver: 'has a buffer ready' } },
      { text: 'You press A. The USB controller asks the keyboard for news about every eight milliseconds, or more often. Now there is some.', flows: ['device>controller: key 04'], values: { device: 'A is down', controller: 'got 8 bytes' } },
      { text: 'The controller writes the report into RAM, without help from the processor. That is direct memory access.', flows: ['mint controller>memory: report'], values: { memory: 'key 04' } },
      { text: 'Then it calls. The processor interrupts what it is doing and jumps to the driver.', flows: ['amber controller>cpu: interrupt', 'amber cpu>driver: run'], values: { cpu: 'in kernel mode', driver: 'called' } },
      { text: 'The driver reads the report, and turns the number of the key into an event that is the same for every keyboard.', flows: ['mint memory>driver: 04', 'cyan driver>layer: key A down'], values: { driver: 'translates', layer: 'key A, time' } },
      { text: 'The input layer hands it to whoever is in front. The editor wakes up. Which letter it is, depends on the layout you chose: that is decided up here, not in the keyboard.', flows: ['mint layer>app: A'], values: { app: 'shows “a”', cpu: 'back to work' } },
    ],
    drive: [
      { text: 'A program wants a part of a file that is not in RAM.', flows: ['violet app>layer: read'], values: { app: 'waits', layer: 'block 5120' } },
      { text: 'The driver writes a command into a queue in RAM: read block 5120, and put it at this address.', flows: ['cyan layer>driver: fetch', 'driver>memory: command'], values: { memory: 'command in the queue', driver: 'one command' } },
      { text: 'It rings the doorbell: it writes one number to an address that belongs to the controller and not to RAM. This is memory-mapped input and output.', flows: ['amber driver>cpu: write', 'amber cpu>controller: doorbell'], values: { controller: 'called' } },
      { text: 'The controller fetches the command by itself, and reads the flash memory. The processor does something else meanwhile.', flows: ['mint memory>controller: command', 'controller>device: read'], values: { controller: 'working', device: 'reading', cpu: 'runs others' } },
      { text: 'The data goes straight into RAM, where the driver wanted it. The processor did not touch a single byte.', flows: ['mint device>controller: 4 KB', 'mint controller>memory: 4 KB'], values: { memory: 'has the data', device: 'done' } },
      { text: 'One interrupt says: finished. The driver marks the request as done, and the program is woken.', flows: ['amber controller>cpu: interrupt', 'amber cpu>driver: run'], values: { driver: 'finished', layer: 'has it' } },
      { text: 'The program gets its data.', flows: ['mint memory>layer: data', 'mint layer>app: data'], values: { app: 'goes on' } },
    ],
    network: [
      { text: 'The driver has laid a ring of empty buffers into RAM and told the card where they are.', at: ['driver', 'memory'], flows: ['driver>memory: empty buffers'], values: { memory: '256 buffers', app: 'waits' } },
      { text: 'A packet arrives. The card checks it, and writes it into the next buffer by itself.', flows: ['device>controller: packet', 'mint controller>memory: 1500 bytes'], values: { controller: 'checks', memory: '1 full' } },
      { text: 'It calls the processor.', flows: ['amber controller>cpu: interrupt', 'amber cpu>driver: run'], values: { driver: 'called', cpu: 'in kernel mode' } },
      { text: 'Under heavy traffic there would be hundreds of thousands of calls in a second. So the driver switches the interrupts off, and looks into the ring by itself until it is empty.', flows: ['mint memory>driver: 12 packets'], values: { driver: 'polls', memory: '12 full' } },
      { text: 'The network stack looks at each packet: is it for us, for which program, and in the right order?', flows: ['cyan driver>layer: packets'], values: { layer: 'TCP, port 443', driver: 'empties the ring' } },
      { text: 'The ring is empty. Interrupts are switched on again, and the program gets its data.', flows: ['mint layer>app: data'], values: { app: 'goes on', driver: 'waits for a call', memory: '256 buffers' } },
    ],
  }
  return tell(m[device])
}
export const driverTalk = define<SystemState>({
  id: 'driver-communication', size: [860, 396], Scene: systemScene(devicePlan),
  look: 'A program, the kernel and three kinds of device. Follow a key press, a block from an SSD or a packet from the network.',
  together: 'The program knows only the layer above the driver. The driver knows its device. The device puts data into RAM by itself and calls the processor when there is something to do.',
  change: ['Compare the three devices. The boxes stay, and the order changes.', 'Look for the moments in which the processor is free.'],
  limits: 'One request at a time. Real systems have many under way, and more layers between program and driver. A keyboard in a laptop is often connected in another way.',
  parameters: [{ key: 'device', name: 'Device', type: 'choice', value: 'keyboard', options: [['keyboard', 'Keyboard'], ['drive', 'SSD'], ['network', 'Network card']] }],
  model: { kind: 'frames', frames: (p) => talking(p.device as Device), pace: 2800 },
  components: [
    { id: 'app', name: 'Program', purpose: 'Wants keys, files or messages.', how: 'It uses the same functions for every keyboard and every drive.', topic: 'app-to-hardware' },
    { id: 'layer', name: 'Layer of the kernel', purpose: 'Makes all devices of one kind look alike.', how: 'It offers events, files or connections, whatever the device may be.', topic: 'hardware-abstraction' },
    { id: 'driver', name: 'Driver', purpose: 'Knows one kind of device exactly.', how: 'It has a function for starting, one for requests, one for interrupts and one for removing the device.', security: 'It handles data from outside with high rights. A prepared USB device can try to confuse it.', topic: 'device-drivers' },
    { id: 'memory', name: 'RAM', purpose: 'The meeting place.', how: 'Driver and device agree on buffers there. Both can reach them without disturbing the other.', term: 'dma', topic: 'bus-architecture' },
    { id: 'cpu', name: 'Processor', purpose: 'Runs driver and program.', how: 'It is called by an interrupt, and is free the rest of the time.', term: 'interrupt', topic: 'interrupt-handling' },
    { id: 'controller', name: 'Controller', purpose: 'Does the fine work for the device.', how: 'A small processor of its own. The driver reaches it through addresses that lead to its registers and not to RAM.', term: 'mmio', security: 'It can write to RAM. An IOMMU limits it to the buffers it was given.', topic: 'bus-architecture' },
    { id: 'device', name: 'Device', purpose: 'Touches the outside world.', how: 'Keys, flash chips or a cable.', topic: 'what-is-embedded' },
  ],
  steps: [
    { title: 'A key press', text: 'From your finger to a letter: six steps, and all of them are over before you notice.', set: { device: 'keyboard' }, frames: [0, -1] },
    { title: 'A block from an SSD', text: 'The processor gives an order and rings a bell. Everything else happens without it.', technical: 'An NVMe drive can have tens of thousands of commands waiting in thousands of queues. So every core can have a queue of its own.', set: { device: 'drive' }, frames: [0, -1] },
    { title: 'A flood of packets', text: 'Interrupts are good when little happens. When much happens, looking for yourself is better. Network drivers change between the two.', set: { device: 'network' }, frames: [0, -1], offer: ['device'] },
  ],
  legend: [{ tone: 'violet', mark: 'line', text: 'Request' }, { tone: 'cyan', mark: 'line', text: 'Order, event' }, { tone: 'amber', mark: 'line', text: 'Interrupt, doorbell' }, { tone: 'mint', mark: 'line', text: 'Data' }],
})

/* ---- Starting ---- */
type Fault = 'none' | 'ram' | 'entry' | 'signature' | 'driver' | 'service'
const bootPlan: SystemPlan = {
  groups: [{ name: 'Firmware', box: [12, 26, 400, 160] }, { name: 'Bootloader', box: [430, 26, 418, 160] }, { name: 'Operating system', box: [12, 206, 836, 160] }],
  nodes: [
    { id: 'power', name: 'Power', at: [80, 106], size: [104, 66], tone: 'amber' }, { id: 'firmware', name: 'First code, memory', at: [206, 106], size: [116, 66], tone: 'cyan' }, { id: 'devices', name: 'Devices', at: [340, 106], size: [116, 66], tone: 'cyan' },
    { id: 'entry', name: 'Boot entry', at: [516, 106], size: [126, 66], tone: 'violet' }, { id: 'loader', name: 'Bootloader', at: [748, 106], size: [140, 66], tone: 'violet' },
    { id: 'kernel', name: 'Kernel', at: [748, 290], size: [140, 66], tone: 'mint' }, { id: 'root', name: 'Starter kit, real drive', at: [548, 290], size: [140, 66], tone: 'mint' }, { id: 'init', name: 'First process', at: [340, 290], size: [140, 66], tone: 'mint' }, { id: 'login', name: 'Login', at: [116, 290], size: [140, 66], tone: 'mint' },
  ],
  connections: [{ from: 'power', to: 'firmware' }, { from: 'firmware', to: 'devices' }, { from: 'devices', to: 'entry' }, { from: 'entry', to: 'loader' }, { from: 'loader', to: 'kernel' }, { from: 'kernel', to: 'root' }, { from: 'root', to: 'init' }, { from: 'init', to: 'login' }],
}
export function starting(fault: Fault) {
  const stop = (text: string, at: string, value: string): Moment => ({ text, at: [at], values: { [at]: value } }), m: Moment[] = [
    { text: 'You press the button. The power supply waits until its voltages are steady, and then lets the processor go.', at: ['power'], values: { power: 'steady' } },
    { text: 'The processor fetches its first instruction from a fixed address, which leads to the firmware chip. There is no RAM yet. The firmware has to set it up first.', flows: ['amber power>firmware: go'], values: { firmware: 'looks for RAM' } },
  ]
  if (fault === 'ram') return tell([...m, stop('No memory module answers. Without RAM there can be no picture either, so the board blinks a light or beeps. This is where you check whether the modules are pushed in all the way.', 'firmware', 'no RAM found')])
  m.push({ text: 'RAM works. The firmware wakes screen, keyboard and drives, and shows the logo of the maker. This is the power-on self-test.', flows: ['firmware>devices: wake'], values: { firmware: 'RAM ready', devices: 'found' } })
  if (fault === 'entry') return tell([...m, stop('The firmware goes through its list of boot entries. None leads to a file that exists. It says “no bootable device”. Either the drive is missing, or its entry is.', 'entry', 'nothing found')])
  m.push({ text: 'The firmware reads its list of boot entries. The first one names a file on the EFI system partition, a small part of the drive that it can read.', flows: ['violet devices>entry: list'], values: { entry: 'a path to a file' } })
  if (fault === 'signature') return tell([...m, stop('Secure boot is on. The signature of the bootloader does not match any key that the firmware trusts. It refuses to start it. That is what the check is for.', 'loader', 'not trusted')])
  m.push({ text: 'With secure boot, the signature is checked first. Then the firmware starts the bootloader. Its own work is nearly over.', flows: ['violet entry>loader: start'], values: { loader: 'genuine' } }, { text: 'The bootloader copies the kernel into RAM, together with a starter kit of drivers, and jumps to it. From here on, the operating system is in charge.', flows: ['violet loader>kernel: start'], values: { loader: 'done', kernel: 'sets up memory' } }, { text: 'The kernel sets up page tables, interrupts and the scheduler, and wakes the other cores. Then it needs the real drive.', at: ['kernel'], values: { kernel: 'running' } })
  if (fault === 'driver') return tell([...m, stop('The starter kit has no driver for this drive, or no key for it. The kernel cannot find its files. Linux then offers an emergency shell, and Windows stops with “inaccessible boot device”.', 'root', 'cannot read it')])
  m.push({ text: 'With the drivers of the starter kit, it reaches the real file system.', flows: ['mint kernel>root: mount'], values: { root: 'opened' } }, { text: 'The kernel starts the first ordinary program. That one starts all others, many at the same time.', flows: ['mint root>init: start'], values: { init: 'number 1' } })
  if (fault === 'service') m.push(stop('One service waits for a network that is not there. Others wait for it. After 90 seconds the system gives up on it and goes on. Slow starts often look like this.', 'init', 'waits 90 s'))
  m.push({ text: 'Network, sound, screen, and at last the login. The computer is ready, and the firmware is forgotten.', flows: ['mint init>login: ready'], values: { init: fault === 'service' ? 'one failed' : 'all started', login: 'waits for you' } })
  return tell(m)
}
export const bootProcess = define<SystemState>({
  id: 'boot-process', size: [860, 384], Scene: systemScene(bootPlan),
  look: 'Nine stations between the button and the login. The upper row belongs to the firmware and the bootloader, the lower one to the operating system.',
  together: 'Each station prepares exactly what the next one needs, and then hands over. So the place where a computer stops tells you what is missing.',
  change: ['Choose a fault, and guess where it stops before you look.', 'Compare what you would see on the screen each time.'],
  limits: 'A PC with UEFI. Phones and small computers have other names for the same stages. Many tasks run at the same time in reality, and sleeping or fast start-up skips some of them.',
  parameters: [{ key: 'fault', name: 'What goes wrong', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['ram', 'No memory'], ['entry', 'No boot entry'], ['signature', 'Wrong signature'], ['driver', 'Driver missing'], ['service', 'A service hangs']] }],
  model: { kind: 'frames', frames: (p) => starting(p.fault as Fault), pace: 2600 },
  components: [
    { id: 'power', name: 'Power', purpose: 'Makes steady voltages.', how: 'A signal called “power good” holds the processor back until then.', topic: 'power-regulation' },
    { id: 'firmware', name: 'First code, memory', purpose: 'Makes RAM usable.', how: 'It finds the modules and tunes the connection to each of them. Until then it works in the cache of the processor.', term: 'uefi', security: 'Whoever changes this code controls everything after it.', topic: 'bios-uefi' },
    { id: 'devices', name: 'Devices', purpose: 'Screen, keyboard and drives wake up.', how: 'The firmware has simple drivers of its own, enough to read a drive and draw a logo.', topic: 'boot-sequence' },
    { id: 'entry', name: 'Boot entry', purpose: 'Says what to start.', how: 'A short list in the firmware chip. Each entry has a name and a path to a file.', topic: 'bios-uefi' },
    { id: 'loader', name: 'Bootloader', purpose: 'Finds the kernel and starts it.', how: 'Windows Boot Manager, GRUB or systemd-boot. It can offer a choice between several systems.', term: 'bootloader', topic: 'bootloaders' },
    { id: 'kernel', name: 'Kernel', purpose: 'Takes over the machine.', how: 'From now on, its rules apply to every program.', term: 'kernel', topic: 'kernel-architecture' },
    { id: 'root', name: 'Starter kit and real drive', purpose: 'Bridge the gap to the files of the system.', how: 'The drivers for the drive cannot lie only on that drive. So the most important ones come along with the kernel.', term: 'initramfs', topic: 'os-startup' },
    { id: 'init', name: 'First process', purpose: 'Starts all services.', how: 'systemd on most Linux systems. Windows has the Session Manager, which starts the rest.', topic: 'os-startup' },
    { id: 'login', name: 'Login', purpose: 'Lets you in.', how: 'It is only a program as well, started like the others.', topic: 'os-security' },
  ],
  steps: [
    { title: 'Firmware', text: 'From steady power to a drive that can be read. Everything here works without an operating system.', set: { fault: 'none' }, frames: [0, 3] },
    { title: 'Bootloader', text: 'A small program between two worlds: started by the firmware, and it starts the kernel.', set: { fault: 'none' }, frames: [4, 5] },
    { title: 'Operating system', text: 'The kernel sets up its rules, finds its files and starts everything else.', set: { fault: 'none' }, frames: [6, -1] },
    { title: 'Where did it stop?', text: 'A black screen and beeps, a message from the firmware, a stop screen or endless waiting: each belongs to one station.', set: { fault: 'driver' }, frames: [5, -1], offer: ['fault'] },
  ],
  legend: [{ tone: 'amber', mark: 'line', text: 'Power' }, { tone: 'cyan', mark: 'line', text: 'Firmware' }, { tone: 'violet', mark: 'line', text: 'On the way to the kernel' }, { tone: 'mint', mark: 'line', text: 'Operating system' }],
})
