import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'windows-internals',
  intro: {
    what: 'Windows is an operating system built in clear layers: programs and services above, and below them, in kernel mode, a set of managers, a small kernel, drivers, and a layer that hides the differences between computers.',
    why: 'It has to run programs that are decades old on hardware that did not exist when they were written, for computers put together in countless ways. Layers are the way to change one part without breaking the others.',
    problem: 'Much of Windows is not visible. Its source is not public, and names such as “svchost” or “NT kernel” appear in Task Manager without any explanation. This lesson says what stands behind them, and where public documentation ends.',
    where: 'On most desktop and laptop computers, on many company servers, and in cash machines, shop tills and industrial controls.',
    engineer: 'Whoever supports Windows, writes drivers for it or protects a company network needs to know which layer an error message comes from, and with which tool to look at it.',
  },
  simple: [
    { type: 'statement', text: 'A large hotel has rooms for guests, and a part behind the doors marked “staff only”. Guests ring. They never go into the kitchen.' },
    'In front are the **guests**: your programs. Each has its own room and cannot get into the others. There are also **house staff** whom no guest sees, such as the night porter and the cleaners. On Windows they are called **services**. They work even when nobody is logged in.',
    'Behind the staff door are the departments. One keeps the list of everything that exists in the house. One gives out rooms. One takes orders and passes them to the kitchen or the laundry. Windows has such departments too, and they are called **managers**: for objects, for memory, for input and output.',
    'At the very bottom sits the **caretaker**. He decides who works next, and he answers the bells. This is the kernel in the narrow sense. And under him lies the building itself, which looks different in every town. So that the departments need not care, there is a thin layer that knows this particular building.',
    'All settings of the house are written in one large book. In Windows, it is called the **registry**.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'User mode', body: 'Where programs and services run. Each process has a private address space, and a crash harms only itself.' },
      { name: 'Kernel mode', body: 'Where the core runs. All code here shares one address space, so a mistake can bring everything down.', term: 'privilege-level' },
      { name: 'Service', body: 'A program without a window that Windows starts and watches. Many small ones share a host process called `svchost.exe`.' },
      { name: 'Registry', body: 'A database of settings, arranged like folders. It holds what files in /etc hold on Linux.' },
      { name: 'Object and handle', body: 'Files, processes, keys and many other things are **objects** in the kernel. A program never holds the object, only a number for it: the **handle**.' },
      { name: 'Access token', body: 'The badge that every process wears. It says who you are, which groups you belong to, and which special rights you have.' },
    ] },
    'Windows is often described as a **hybrid** design. Drivers, graphics and file systems run in kernel mode for speed, but in separate parts with clear borders. Microsoft itself notes that the word “microkernel” does not apply to it.',
  ],
  inside: [
    'Follow one double-click through the layers, until the text of a file is on the screen.',
    { type: 'walk', title: 'You open a text file', diagram: {
      label: 'A program, the Windows libraries, the entry into the kernel, object manager, I/O manager, drivers and the drive.',
      nodes: { app: ['Program', 0, 0, 'machines'], dll: ['Windows libraries', 1, 0, 'code'], entry: ['Kernel entry', 2, 0, 'code'], obj: ['Object manager', 3, 1, 'code'], io: ['I/O manager', 2, 1, 'code'], drv: ['Driver stack', 1, 1, 'code'], disk: ['Drive', 0, 1, 'machines'], kernel: ['Kernel: threads', 2, 2, 'code'] },
      links: ['app>dll', 'dll>entry: system call', 'entry>obj: name', 'entry>io', 'io<>drv: request packet', 'drv<>disk', 'io<>kernel'],
    }, steps: [
      { title: 'A process is born', body: 'The desktop asks for the program that belongs to text files. Windows creates a process for it: an address space, a badge, and one thread to begin with.', technical: '`CreateProcess` in one step does what Unix divides into fork and exec. The new process gets a copy of the user’s access token.', at: ['app', 'kernel'] },
      { title: 'A call to a library', body: 'The program wants its file. It calls a function of the Windows libraries, because those are the promise Microsoft makes to programs.', technical: '`CreateFileW` is in `kernel32.dll` and `kernelbase.dll`, and ends in `NtCreateFile` in `ntdll.dll`. The Windows API is documented and stable. The system call numbers beneath it are not, and change between versions.', at: ['app', 'dll'] },
      { title: 'Through the door', body: 'The last library function switches the processor to kernel mode at a fixed entrance.', technical: 'On x64 with the instruction `syscall`, with the number of the service in a register.', at: ['dll', 'entry'] },
      { title: 'Which thing is meant?', body: 'The object manager follows the name to the drive that holds the file. The badge is checked against the list of rights before the program gets anything: may this user read this file?', technical: 'Names such as `C:\\notes.txt` lead through links in the object namespace to a volume device. For a file, the file system driver makes the security check, because the access list is stored with the file. For objects such as processes and events, the object manager has it done.', at: ['entry', 'obj'] },
      { title: 'A request goes down', body: 'The I/O manager writes a small order form and hands it to the drivers: first the file system, then the drive.', technical: 'The form is an I/O request packet (IRP). It passes down the device stack, and each driver does its part or passes it on.', at: ['io', 'drv', 'disk'] },
      { title: 'Somebody else’s turn', body: 'While the drive works, the thread sleeps. The kernel gives the processor to another one.', technical: 'Threads have priorities from 0 to 31. The highest that is ready runs, and equals take turns.', at: ['io', 'kernel'] },
      { title: 'A number comes back', body: 'The program receives a handle, reads through it, and draws the text.', technical: 'The handle is an index into the process’s private table. The same number means something else in another process.', at: ['io', 'dll', 'app'] },
    ] },
    '**The Windows kernel** in the strict sense is only the lowest part: it schedules threads, routes [[interrupt|interrupts]] and keeps processors in step. Everything it does has to be fast and simple. The departments above it are called the **executive**. Both are in one file, `ntoskrnl.exe`.',
    '**Processes** own things: memory, handles, a badge. **Threads** do the work. A process without a thread does nothing, and Windows only ever schedules threads.',
  ],
  deep: [
    ...simply(
      '**Memory.** Every program is promised as much memory as it asks for, as long as Windows can keep the promise. It counts RAM and the **page file** together. The page file is a hidden file on the drive that takes in pages nobody has touched for some time. Task Manager calls the sum of all promises “committed”.',
      '**Power.** “Off” has several meanings. In **sleep**, the memory stays powered. In **hibernation**, the memory is written to the drive and the machine is really without power. Many newer laptops never sleep deeply: like a phone, they stay slightly awake and keep the network. And “shut down” usually saves the kernel for a quicker start, which is why “restart” is the more thorough of the two.',
      '**Starting.** The firmware starts the Windows Boot Manager, which starts the kernel with the first drivers. Then come the services and the login screen. The lesson on UEFI and bootloaders follows the first half of this.',
    ),
    ...technically(
      '**Memory management.** The **working set** of a process is the part of its address space that is in RAM at the moment. Touching a page outside it is a page fault: *soft* if the page is still in RAM somewhere, *hard* if it has to be read from the page file or a mapped file. When memory is short, the memory manager trims working sets. Trimmed pages stay in RAM for a while in transition, so a mistake is cheap.',
      'What really runs out first is often not RAM but the **commit limit**, the sum of RAM and page files. Private memory counts against it as soon as it is committed, whether it was ever touched or not:',
      { type: 'formula', tex: 'F = R + P - C', inputs: [
        { symbol: 'R', name: 'RAM', unit: 'GB', min: 4, max: 128, value: 16, step: 4 },
        { symbol: 'P', name: 'page files', unit: 'GB', min: 0, max: 64, value: 6, step: 1 },
        { symbol: 'C', name: 'committed so far', unit: 'GB', min: 1, max: 128, value: 14, step: 1 },
      ], result: { symbol: 'F', name: 'can still be promised', unit: 'GB', of: (v) => v.R + v.P - v.C }, say: (v, f) => (f <= 0 ? 'Impossible to exceed: requests for memory now fail, and programs that do not expect that crash.' : f < 2 ? 'Nearly nothing is left. The next large program may be refused, even if RAM looks free.' : v.C > v.R ? 'More is promised than there is RAM. That works as long as not everything is used at once.' : 'Everything promised would fit into RAM.') },
      '**Power management.** The I/O system has a power manager that sends power requests through the driver stacks. Windows maps its states to those of ACPI: S0 is working, S1 to S3 are kinds of sleep, S4 is hibernation, S5 is off. Machines with **Modern Standby** use a low-power idle state within S0 instead of S1 to S3. One driver that refuses to rest can keep the whole machine awake, and `powercfg /requests`, in an administrator’s prompt, names it.',
      '**Subsystem libraries.** The Windows API lives in DLLs that every process maps. A program for 32 bits runs on a 64-bit system through a thin translating layer. The Windows Subsystem for Linux, in its second version, does not translate at all: it starts a real Linux kernel in a small virtual machine.',
      { type: 'note', title: 'What is documented, and what is not', text: 'The Windows API, the driver interfaces, the file formats and the names of the main components are public. The source is not, and neither are many inner structures or the numbers of system calls. Books and tools by insiders describe a great deal more. Whoever builds on undocumented details must expect the next version to change them.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Desktop and laptop', body: 'Hundreds of processes run after login, most of them services. That is normal. What matters is whether one of them is busy without a reason.', to: '/how-things-work/desktop-pc' },
      { title: 'Company network', body: 'Accounts and rules live on central servers. The badge of a process then also lists groups that come from there.' },
      { title: 'Old programs', body: 'If a program asks for the Windows version of 2001, Windows can pretend. Such corrections for single programs are kept in a database.', to: '/how-things-work/case-studies/windows-system' },
      { title: 'Shop tills and machines', body: 'Special editions stay the same for many years, because a machine that is certified once should not change every month.' },
      { title: 'Games', body: 'The graphics driver has a small part in the kernel and a large one in the program. If it hangs, Windows can restart it: the screen goes black for a moment, and comes back.', to: '/learn/device-drivers' },
    ] },
    'Six tools show the layers of this lesson, from simple to thorough: Task Manager, Resource Monitor, Device Manager, Event Viewer, and from the Sysinternals collection above all **Process Explorer**. It shows which handles and libraries each process has open, and answers the old question “which program is holding this file?”.',
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The layers of Windows: programs and services on libraries in user mode; managers, drivers, kernel and hardware abstraction layer in kernel mode; and the registry.',
      nodes: { app: ['Programs', 0, 0, 'machines'], svc: ['Services', 1, 0, 'code'], dll: ['Windows libraries', 0, 1, 'code'], ntdll: ['Last step before the kernel', 1, 1, 'code'], io: ['I/O manager', 0, 2, 'code'], mem: ['Memory manager', 1, 2, 'code'], obj: ['Object manager', 2, 2, 'code'], conf: ['Configuration manager', 3, 2, 'code'], drv: ['Drivers', 0, 3, 'code'], kernel: ['Kernel', 1, 3, 'code'], reg: ['Registry', 3, 3, 'connection'], hal: ['HAL', 1, 4, 'code'] },
      links: ['app>dll', 'svc>dll', 'dll>ntdll', 'ntdll>io: system call', 'ntdll>mem', 'ntdll>obj', 'obj<>conf', 'conf<>reg', 'io<>drv', 'mem<>kernel', 'kernel<>hal', 'drv>hal'],
      frames: [{ name: 'Executive', from: [0, 2], to: [3, 2] }],
    }, components: [
      { id: 'app', name: 'Programs', purpose: 'Do what you want.', how: 'Each runs in its own process with a private address space.', inputs: 'You', outputs: 'Calls to libraries', connects: 'Windows libraries', topic: 'process-management' },
      { id: 'svc', name: 'Services', purpose: 'Work without a window, even before anybody logs in.', how: 'The **service control manager** keeps a database of them, and starts, stops and watches them.', technical: 'Some run from start to shutdown. Others are started by a trigger, such as a device that arrives, and stop again. The second kind saves power. Services run under accounts with limited rights where possible.', inputs: 'Settings in the registry, triggers', outputs: 'Network, printing, updates', connects: 'Programs and kernel', common: 'svchost.exe hosts many of them', topic: 'windows-architecture' },
      { id: 'dll', name: 'Windows libraries', purpose: 'Offer the Windows API.', how: 'Thousands of documented functions for files, windows, networks. Programs should use only these.', inputs: 'Function calls', outputs: 'Fewer, simpler calls', connects: 'Programs and ntdll', common: 'kernel32, user32, advapi32', topic: 'app-to-hardware' },
      { id: 'ntdll', name: 'Last step before the kernel', purpose: 'Makes the system calls.', how: 'A library called ntdll.dll. It puts a number into a register and switches to kernel mode.', inputs: 'Calls from the libraries', outputs: 'System calls', connects: 'User mode and kernel mode', topic: 'system-calls' },
      { id: 'obj', name: 'Object manager', purpose: 'Keeps the list of everything that exists.', how: 'Files, processes, events and keys are objects with a name, a type and an owner. It counts who still uses them.', technical: 'Microsoft names more than 25 types. Access is checked once, when a handle is opened, and the handle remembers what was allowed.', inputs: 'Names and handles', outputs: 'Objects, after a check', connects: 'All other managers', topic: 'windows-architecture' },
      { id: 'io', name: 'I/O manager', purpose: 'Brings requests to devices.', how: 'It packs each request into a packet and sends it down the stack of drivers. **Plug and Play** and power management belong to it.', technical: 'The Plug and Play manager asks bus drivers for their devices, assigns resources and loads the matching drivers.', inputs: 'Read, write, control', outputs: 'Request packets', connects: 'Drivers', topic: 'device-drivers' },
      { id: 'mem', name: 'Memory manager', purpose: 'Gives each process its address space.', how: 'It decides what is in RAM and what waits in the page file.', inputs: 'Requests, page faults', outputs: 'Mapped pages', connects: 'Kernel and drive', topic: 'memory-management' },
      { id: 'conf', name: 'Configuration manager', purpose: 'Is the kernel’s side of the registry.', how: 'It loads the registry’s files early in the start, because drivers and services are listed there.', inputs: 'Reads and writes of settings', outputs: 'Values', connects: 'Registry and object manager', topic: 'windows-architecture' },
      { id: 'reg', name: 'Registry', purpose: 'Holds settings of system, programs and users.', how: 'Arranged like folders: **keys** contain keys and **values**. Two are most important: one for the machine (HKLM) and one for the user (HKCU).', technical: 'It is stored in several files called hives, mostly in `System32\\config`, with one more in each user’s folder. Every key has its own access list. Look with `reg query`, and change only what you have understood, after an export.', inputs: 'Settings', outputs: 'Settings', connects: 'Configuration manager', topic: 'windows-architecture' },
      { id: 'drv', name: 'Drivers', purpose: 'Know the devices, and the file systems.', how: 'They sit in stacks and pass request packets on.', inputs: 'Request packets', outputs: 'Register accesses, results', connects: 'I/O manager, HAL, devices', topic: 'device-drivers' },
      { id: 'kernel', name: 'Kernel', purpose: 'Schedules threads and routes interrupts.', how: 'The lowest layer that is the same on all computers of one kind.', technical: 'Functions of this part begin with `Ke`, those of the I/O manager with `Io`, those of the object manager with `Ob`. In a crash report these letters tell you where you are.', inputs: 'Interrupts, waiting threads', outputs: 'Running threads', connects: 'Executive and HAL', topic: 'kernel-architecture' },
      { id: 'hal', name: 'HAL', purpose: 'Hides the differences between computers.', how: 'The hardware abstraction layer knows how this machine delivers interrupts and keeps time. Everything above asks it.', inputs: 'General requests', outputs: 'Accesses for this machine', connects: 'Kernel, drivers and hardware', topic: 'hardware-abstraction' },
    ] },
  ],
  system: [
    'The layers explain what you see in the tools. A program that hangs is a matter of user mode. A blue screen, black on newer versions, comes from kernel mode. A device with a yellow sign is a matter between Plug and Play manager and driver. A service that does not start leaves a trace in the event log.',
    { type: 'mermaid', label: 'A flowchart from the firmware to the desktop on Windows, with the parts that each stage starts.', caption: 'The start in outline. With secure boot and trusted boot, each stage checks the next.', code: `flowchart TB
  F["UEFI firmware"] --> B["Windows Boot Manager"]
  B --> L["OS loader<br/>kernel, HAL, first drivers"]
  L --> K["Kernel and executive start"]
  K --> S["Session Manager<br/>first process in user mode"]
  S --> V["Service control manager<br/>services"]
  S --> W["Login, then your desktop"]` },
    '**The event log** is the memory of the system. Services, drivers and programs write there what happened, with time, source and number. When something failed last night, begin there: Event Viewer, “Windows Logs”, “System”.',
  ],
  security: [
    'Every process wears a badge, and every object has a list of who may do what. Nearly all of Windows security is the comparison of these two.',
    { type: 'concepts', items: [
      { name: 'Access token', body: 'After login, Windows makes a token with your identity, your groups and your privileges. Every process you start gets a copy.' },
      { name: 'Two badges for administrators', body: 'Even an administrator normally works with a reduced token. For the full one, Windows asks first. That question is User Account Control. If it appears without a reason, say no.' },
      { name: 'Integrity levels', body: 'A second mark on each process: low, medium, high, system. A browser part that reads web pages runs at a low one, and cannot write to things of a higher one, even if they belong to you.' },
      { name: 'Memory integrity', body: 'Windows can use its [[hypervisor]] to protect even against its own kernel: checks of kernel code run in a separate, isolated environment. Many new devices have it switched on.' },
      { name: 'Checked start', body: 'Secure Boot, Trusted Boot and Measured Boot check the stages before anything harmful could hide there.' },
    ] },
    ...technically('**Virtualization-based security (VBS)** needs a 64-bit processor with virtualization and second-level address translation. Code pages in the kernel become executable only after they passed the check, and are then never writable. Secrets such as login credentials can be kept in the isolated part as well. `whoami /all` prints the token of your own shell, with groups, integrity level and privileges. It only reads.'),
  ],
  takeaways: [
    'Programs and services run in user mode, each on its own. Executive, kernel, drivers and HAL share kernel mode.',
    'The executive consists of managers: for objects, input and output, memory, processes and settings.',
    'The registry holds settings, services do the background work, and the event log remembers what happened.',
    'Processes own things and threads run. A handle is a number for an object, valid in one process only.',
    'Every process carries an access token, and every object has a list of rights. Security is comparing the two.',
  ],
  check: { questions: [
    ask('hal', 'choice', 'What is the hardware abstraction layer (HAL) for?',
      wrong('It draws windows and menus', 'That is the work of libraries, the window system and the graphics driver.'),
      right('It hides differences between computers from the kernel and the drivers', 'How interrupts arrive or time is kept varies from machine to machine. Everything above the HAL asks in one common way.'),
      wrong('It stores the settings of the hardware', 'Settings are stored in the registry.')),
    ask('svchost', 'scenario', 'Task Manager shows many processes called svchost.exe. A friend believes that this is a virus. What do you say?',
      right('Probably normal: it is a host process that contains services', 'Look at which services are inside, in the Services tab or in Process Explorer, and where the file lies. The real one is in System32 and signed by Microsoft.'),
      wrong('End them all, to be on the safe side', 'That would stop networking, sound or updates, and could make the system restart.'),
      wrong('One is normal, more than one is not', 'Services are divided among many host processes, so that a fault in one does not stop the others.')),
    ask('commit', 'concept', 'A program is refused memory, although Task Manager still shows free RAM. How can that be?',
      wrong('The RAM must be broken', 'Broken RAM shows as crashes and wrong data, not as a clean refusal.'),
      wrong('Free RAM is reserved for the kernel', 'The kernel takes what it needs, but does not keep all free memory back.'),
      right('The commit limit is reached: RAM and page file together are already promised', 'Windows counts promises and not use. A larger page file or fewer greedy programs would help.')),
    ponder('layers', 'concept', 'Why does Microsoft advise programs to use only the documented libraries, and not the system calls below them?', 'The libraries are a promise: a function documented there keeps its name and its meaning over decades. What lies below is an inner detail. Numbers and structures change between versions, sometimes with an update. A program that uses them directly works today and fails in a year, on computers of people who did nothing wrong. The layer in between gives Microsoft the freedom to rebuild the inside, and gives programs a long life. It is the same reason why a driver should not depend on the inner structures of the kernel.'),
    ponder('token', 'practice', 'On a Windows computer, open a command prompt and type `whoami /groups`. What do you learn about your own process?', 'The list shows every group in the token of this prompt, and among them a line “Mandatory Label” with the integrity level. In a normal window it is “Medium Mandatory Level”, even if you are an administrator. In a window started as administrator it is “High”. So being an administrator is not a property of you, but of the token that a process got. The command only reads and changes nothing.'),
  ] },
  related: [
    { label: 'Tools for Windows and Linux', to: '/systems/tools', why: 'Task Manager, Event Viewer, Process Explorer and others, one by one.' },
    { label: 'A Windows system', to: '/how-things-work/case-studies/windows-system', why: 'The documented structure, with sources for each statement.' },
    { label: 'User space and kernel space', to: '/visualizations/kernel-and-user-space', why: 'Let a driver crash in three designs.' },
    { label: 'BIOS, UEFI and the way to a bootloader', to: '/learn/uefi-and-bootloaders', why: 'What happens before Windows.' },
  ],
  references: [
    cite('msModes', 'User mode and kernel mode, and what a crash does in each.'),
    cite('msComponents', 'The main components in user and kernel mode.'),
    cite('msKernelLib', 'The tasks of the kernel in the narrow sense, and the remark about microkernels.'),
    cite('msObjectManager', 'Objects, their types and the tasks of the object manager.'),
    cite('msIoManager', 'Request packets, driver stacks, Plug and Play and power manager.'),
    cite('msHal', 'What the hardware abstraction layer hides.'),
    cite('msServices', 'The service control manager and trigger-started services.'),
    cite('msRegistry', 'The parts of the registry: keys, hives, access rights.'),
    cite('msScheduling', 'Priorities from 0 to 31 and taking turns.'),
    cite('msWorkingSet', 'Working sets, soft and hard page faults.'),
    cite('msPageFile', 'Page files and the commit limit.'),
    cite('msTokens', 'The contents of an access token.'),
    cite('msVbs', 'Virtualization-based security and memory integrity.'),
    cite('msPower', 'Power states of Windows and ACPI.'),
    cite('msBoot', 'Secure, trusted and measured boot.'),
    cite('msProcessExplorer', 'Handles and libraries of each process.'),
    cite('msWsl', 'WSL 2 runs a real Linux kernel.'),
  ],
} satisfies Lesson
