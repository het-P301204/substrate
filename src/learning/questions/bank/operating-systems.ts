import type { BankQuestion, Choice } from '../../types'

const right = (text: string, why: string): Choice => ({ text, why, right: true })
const wrong = (text: string, why: string): Choice => ({ text, why })

export default [
  /* ---- What it is ---- */
  {
    id: 'bank:operating-system-basics.kernel-work', topic: 'operating-system-basics', lesson: 'what-is-an-operating-system', level: 1, form: 'multi',
    prompt: 'Which of these jobs does the kernel do itself?',
    answers: [
      right('Deciding which program runs next on a core', 'Sharing out the processor is one of its main tasks.'),
      right('Checking whether a program may open a file', 'Every request for a file passes through it, and it keeps the rules.'),
      wrong('Drawing the icons on the desktop', 'The desktop is an ordinary program on top. A server runs without one.'),
      wrong('Finding spelling mistakes in a letter', 'That is the work of the text program, or of a library it uses.'),
    ],
    why: 'The kernel shares the machine and guards the borders. Whatever a program can do with its own memory alone, it does without the kernel.',
  },
  {
    id: 'bank:operating-system-basics.first-with-rights', topic: 'operating-system-basics', lesson: 'what-is-an-operating-system', level: 1, form: 'diagram', right: 'kernel',
    prompt: 'You save a document. The request travels from left to right. Which is the first box that runs with full rights over the hardware?',
    diagram: { label: 'The way of a saved document from an editor to the drive', nodes: { app: ['Text editor', 0, 0, 'code'], lib: ['Library', 1, 0, 'code'], kernel: ['Kernel', 2, 0, 'logic'], drv: ['Driver', 3, 0, 'logic'], disk: ['Drive', 4, 0, 'matter'] }, links: ['app>lib: call', 'lib>kernel: request', 'kernel>drv: blocks', 'drv>disk: orders'] },
    why: 'Editor and library run in user mode and may only ask. The system call leads into the kernel, where the processor allows everything. In most systems the driver then runs there as well, but it is not the first.',
  },
  /* ---- Startup ---- */
  {
    id: 'bank:os-startup.relay', topic: 'os-startup', lesson: 'how-a-computer-boots', level: 2, form: 'order',
    prompt: 'Put the stages from the button to the login screen in order.',
    items: ['The firmware runs from a chip on the board', 'Main memory is made ready', 'The bootloader is read from the drive', 'The kernel is copied into memory and started', 'The kernel starts the first process', 'Services start, and the login screen appears'],
    why: 'Each stage needs what the one before prepared. Without memory there is no place for the bootloader, without the bootloader no kernel, and only the kernel can start processes.',
  },
  {
    id: 'bank:os-startup.ninety-seconds', topic: 'os-startup', lesson: 'how-a-computer-boots', level: 2, form: 'trouble',
    prompt: 'A Linux computer with an SSD used to start in 15 seconds. Since last week it takes 90.',
    tests: [{ do: 'Look at the time the firmware needs', shows: '4 seconds, as before' }, { do: 'Watch the drive light during the wait', shows: 'Dark for more than a minute' }, { do: 'List the chain of services that took longest', shows: 'One waits 75 seconds for a network folder on a server that was switched off last week' }],
    answers: [
      wrong('The drive has become slow', 'It has nothing to do for most of the time.'),
      wrong('The firmware searches for something to start', 'It finishes after 4 seconds.'),
      right('A service waits for something that no longer exists', 'Everything that depends on this folder has to wait with it, until the time limit is reached.'),
    ],
    why: 'Services start side by side, so the longest chain of dependencies sets the time. Removing the folder from the start, or allowing the system to go on without it, brings the 15 seconds back.',
  },
  /* ---- Kernel ---- */
  {
    id: 'bank:kernel-architecture.designs', topic: 'kernel-architecture', lesson: 'kernel-architecture', level: 2, form: 'match',
    prompt: 'What describes each of these best?',
    pairs: [['Monolithic kernel', 'Drivers and file systems run inside it with full rights'], ['Microkernel', 'Drivers are ordinary processes that send messages'], ['Hybrid kernel', 'A loose word for designs that mix both ideas'], ['Kernel module', 'A piece of kernel that is loaded while the system runs']],
    why: 'The designs differ in what runs with full rights. A module is not a design. It makes a monolithic kernel flexible, but once loaded it has the same rights as the rest.',
  },
  {
    id: 'bank:kernel-architecture.always-busy', topic: 'kernel-architecture', lesson: 'kernel-architecture', level: 2, form: 'truefalse', right: false,
    prompt: 'A kernel is a program that runs beside all others the whole time and watches what they do.',
    why: 'A kernel reacts. It runs when a program calls it, when a device or the clock interrupts, or when an instruction fails. In between, the processor belongs entirely to the programs.',
  },
  /* ---- System calls ---- */
  {
    id: 'bank:system-calls.there-and-back', topic: 'system-calls', lesson: 'system-calls', level: 2, form: 'order',
    prompt: 'A program writes a line of text. Put the steps of the system call in order.',
    items: ['The library puts number and arguments into registers', 'A special instruction raises the privilege level and jumps', 'The kernel saves the registers of the program', 'The number leads to a function in a table', 'The arguments are checked', 'The text is written', 'The result goes into a register and the level is lowered'],
    why: 'The program can only prepare and knock. From the special instruction on, the kernel decides what runs. It checks before it works, because the arguments come from somebody it must not trust.',
  },
  {
    id: 'bank:system-calls.collect', topic: 'system-calls', lesson: 'system-calls', level: 2, form: 'blanks',
    prompt: 'A program writes one million characters. A system call costs 200 nanoseconds.',
    text: 'With one call for each character, the calls alone take ___ milliseconds. With a buffer of 4,000 characters, ___ calls are enough.', gaps: [['200'], ['250']],
    why: 'A million times 200 ns are 0.2 seconds. Collected in portions of 4,000 it takes 1,000,000 / 4,000 = 250 calls, and their cost disappears. That is why libraries collect output first.',
  },
  {
    id: 'bank:system-calls.bench', topic: 'system-calls', lesson: 'system-calls', level: 2, form: 'lab', experiment: 'riscv-system-call',
    prompt: 'Ask the system on the RISC-V bench to print a text. What has to stand in which register before the special instruction?',
    why: 'The number of the call and its arguments lie in agreed registers, because nothing else is passed on. The instruction itself is always the same. What is wanted, only the registers say.',
  },
  /* ---- Processes ---- */
  {
    id: 'bank:process-management.slice-over', topic: 'process-management', lesson: 'processes-and-threads', level: 2, form: 'diagram', right: 'queue',
    prompt: 'A thread is calculating, and its time slice ends before it has finished. In which state is it next?',
    diagram: { label: 'The states of a thread and the ways between them', nodes: { fresh: ['New', 0, 0], queue: ['Ready', 1, 0, 'connection'], run: ['Running', 3, 0, 'machines'], wait: ['Waiting', 2, 1, 'matter'], end: ['Ended', 4, 0] }, links: ['fresh>queue', 'queue>run: gets a core', 'run>queue: time is up', 'run>wait: needs a device', 'wait>queue: it has arrived', 'run>end'] },
    why: 'It could go on at once if it had a core, so it queues again. Waiting is for threads that lack something else, such as data from a drive.',
  },
  {
    id: 'bank:process-management.shared', topic: 'process-management', lesson: 'processes-and-threads', level: 2, form: 'multi',
    prompt: 'What do two threads of the same process share?',
    answers: [
      right('The heap', 'What one allocates, the other can use through its address.'),
      right('The open files', 'They belong to the process.'),
      right('The global variables', 'There is one copy for the whole process, which is why they need locks.'),
      wrong('The stack', 'Each thread has its own, because each is in the middle of other function calls.'),
      wrong('The program counter', 'Each thread is at its own place in the code.'),
    ],
    why: 'Threads share the place and differ in where they are. Memory and files belong to the process. Registers and stack belong to the thread.',
  },
  {
    id: 'bank:process-management.preview', topic: 'process-management', lesson: 'processes-and-threads', level: 3, form: 'scenario',
    prompt: 'You plan a server that handles 5,000 connections. Most of them wait for the network nearly all the time, and all of them need the same table in memory. Which plan fits best?',
    answers: [
      wrong('One process for each connection', 'Safe, but the table would have to be shared by special means, and 5,000 processes cost much memory.'),
      right('A few threads that share the table and serve many waiting connections each', 'Waiting costs nothing, a few threads keep the cores busy, and all see the same table.'),
      wrong('One thread for all, which waits for each connection in turn until it answers', 'A single slow connection would hold up the other 4,999.'),
      wrong('As many threads as connections, each asking again and again whether data has come', 'Asking without a pause keeps all cores busy with nothing.'),
    ],
    why: 'Threads fit where data is shared, and processes where faults must be kept apart. Because the connections mostly wait, the number of threads can follow the cores and not the connections.',
  },
  /* ---- Scheduling ---- */
  {
    id: 'bank:cpu-scheduling.averages', topic: 'cpu-scheduling', lesson: 'cpu-scheduling', level: 3, form: 'blanks',
    prompt: 'Three jobs of 6, 3 and 1 milliseconds arrive together, in this order. One core serves them, without interruption.',
    text: 'First come, first served gives an average wait of ___ ms. Shortest first gives ___ ms, rounded to one decimal.', gaps: [['5', '5.0'], ['1.7', '1.67']],
    why: 'In the order of arrival they wait 0, 6 and 9 ms, on average 5. Shortest first, the waits are 0, 1 and 4 ms, on average 5 / 3. The work is the same, only the waiting differs.',
  },
  {
    id: 'bank:cpu-scheduling.weakness', topic: 'cpu-scheduling', lesson: 'cpu-scheduling', level: 3, form: 'match',
    prompt: 'What is the typical weakness of each way of sharing a processor?',
    pairs: [['First come, first served', 'One long job at the front makes everybody wait'], ['Least remaining time first', 'A long job may never get its turn'], ['Taking turns with a very short slice', 'Much of the time goes into switching'], ['Cooperative switching', 'One program that never gives way stops all others']],
    why: 'Every rule serves one aim and pays with another. That is why real systems mix them: they take turns, prefer those who have just waited, and lift everybody up from time to time.',
  },
  {
    id: 'bank:cpu-scheduling.same-work', topic: 'cpu-scheduling', lesson: 'cpu-scheduling', level: 3, form: 'truefalse', right: true,
    prompt: 'Changing the order of the jobs can shorten the average wait, although the processor has just as much to calculate as before.',
    why: 'If a short job goes first, it delays the long one a little. If the long one goes first, it delays the short one a lot. The sum of the work is fixed, and the sum of the waiting is not.',
  },
  /* ---- Locks ---- */
  {
    id: 'bank:synchronization.conditions', topic: 'synchronization', lesson: 'locks-and-deadlocks', level: 3, form: 'multi',
    prompt: 'Which of these must all be true before a deadlock can happen?',
    answers: [
      right('A thread keeps what it has while it waits for more', 'This is called hold and wait.'),
      right('Nobody can take a lock away from its holder', 'Otherwise the circle could be broken from outside.'),
      right('The waiting threads form a circle', 'Each waits for something that the next one holds.'),
      wrong('The computer has more than one core', 'One core is enough. The threads only have to be interrupted at the wrong moment.'),
      wrong('The threads belong to different processes', 'Threads of one process can block each other just as well.'),
    ],
    why: 'Together with mutual exclusion, these make the four conditions. If you prevent any one of them, no deadlock can arise. A fixed order for taking locks prevents the circle.',
  },
  {
    id: 'bank:synchronization.silent', topic: 'synchronization', lesson: 'locks-and-deadlocks', level: 3, form: 'trouble',
    prompt: 'A program with several threads stops reacting now and then, and never recovers by itself.',
    tests: [{ do: 'Look at its use of the processor', shows: 'It stays at 0%' }, { do: 'Look at what thread 1 is doing', shows: 'It sleeps, waiting for lock B, and holds lock A' }, { do: 'Look at what thread 2 is doing', shows: 'It sleeps, waiting for lock A, and holds lock B' }],
    answers: [
      wrong('The threads politely give way to each other for ever', 'In such a livelock they would keep running and use the processor.'),
      wrong('A thread is caught in an endless loop', 'Then one core would be fully busy.'),
      right('The two threads are in a deadlock', 'Each holds what the other needs, and both sleep.'),
    ],
    why: 'No processor time and two threads that wait for each other’s lock are the signature of a deadlock. If both functions take lock A before lock B, the circle cannot close.',
  },
  {
    id: 'bank:synchronization.serial-part', topic: 'synchronization', lesson: 'locks-and-deadlocks', level: 3, form: 'blanks',
    prompt: 'A quarter of the work of a program happens inside one lock. The rest can be shared among threads.',
    text: 'With three cores the program runs ___ times as fast. More cores can never make it more than ___ times as fast.', gaps: [['2', 'two'], ['4', 'four']],
    why: 'With three cores, 0.25 + 0.75 / 3 = 0.5 of the time remains, so it is twice as fast. The quarter inside the lock always runs one after the other, and 1 / 0.25 = 4 is the limit.',
  },
  {
    id: 'bank:synchronization.check-again', topic: 'synchronization', lesson: 'locks-and-deadlocks', level: 3, form: 'short',
    prompt: 'A thread takes work from a queue and sleeps while the queue is empty. Why does it look at the queue again after it was woken, although somebody has just put work in?',
    model: 'Between the signal and the moment at which the thread really runs, another thread may have taken the work. The thread first has to get the lock back, and until then anything can happen to the queue. Some systems also wake a thread without a signal. So being woken only means that it is worth looking, and the check belongs in a loop, while the lock is held.',
    must: ['Another thread may have been quicker', 'The lock has to be taken again before the check', 'So the condition is tested in a loop'],
    why: 'A condition variable carries no work and gives no promise. Only the state of the queue counts, looked at while the lock is held.',
  },
  /* ---- Stack and heap ---- */
  {
    id: 'bank:memory-management.lives', topic: 'memory-management', lesson: 'stack-and-heap', level: 3, form: 'match',
    prompt: 'Where does each of these live in a C program?',
    pairs: [['A counter that must survive from start to end', 'Static memory'], ['A loop variable inside a function', 'Stack'], ['A picture whose size is known only when it is opened', 'Heap']],
    why: 'Ask how long it lives. As long as the program: static. As long as the call: stack. As long as somebody decides, with a size known only while running: heap.',
  },
  {
    id: 'bank:memory-management.leak', topic: 'memory-management', lesson: 'stack-and-heap', level: 3, form: 'blanks',
    prompt: 'A server forgets to give back 200 bytes with every request, and handles 50 requests a second.',
    text: 'It loses ___ MB in an hour, and ___ MB in a day. Count a megabyte as a million bytes.', gaps: [['36'], ['864']],
    why: '50 × 200 bytes are 10,000 bytes a second. Times 3,600 that makes 36 MB, and times 24 again 864 MB. A leak that nobody notices in a test fills a server within days.',
  },
  {
    id: 'bank:memory-management.corrupts', topic: 'memory-management', lesson: 'stack-and-heap', level: 3, form: 'multi',
    prompt: 'Which of these mistakes with heap memory can damage other data of the program?',
    answers: [
      right('Writing past the end of a block', 'The next block, or the notes of the allocator, lie right behind it.'),
      right('Writing to a block after it was given back', 'Its place may already belong to something else.'),
      right('Giving the same block back twice', 'It can then be handed out to two users at once.'),
      wrong('Never giving a block back', 'That wastes memory and can end in a shortage, but it changes no other data.'),
    ],
    why: 'Three of the four classic mistakes write where something else lives, and the failure often shows up much later in another place. A leak only takes room.',
  },
  /* ---- Paging ---- */
  {
    id: 'bank:memory-management.major-fault', topic: 'memory-management', lesson: 'paging-and-swapping', level: 3, form: 'order',
    prompt: 'A program touches a page that was moved to the drive, and no frame is free. Put the steps in order.',
    items: ['The processor finds no valid entry and calls the kernel', 'The kernel checks that the address belongs to the program', 'A victim is chosen and saved, if it was changed', 'The page is read from the drive', 'The entry in the page table is filled in', 'The same instruction runs again'],
    why: 'First it has to be clear that the access is allowed. The new page needs a frame before it can be read, and the entry may only become valid when the content is there. Repeating the instruction hides everything from the program.',
  },
  {
    id: 'bank:memory-management.rare-faults', topic: 'memory-management', lesson: 'paging-and-swapping', level: 3, form: 'blanks',
    prompt: 'An access to memory takes 0.1 microseconds. One in a thousand accesses causes a page fault that takes 100 microseconds.',
    text: 'The average access takes about ___ microseconds, which is about ___ times as long as without faults.', gaps: [['0.2', '0.1999'], ['2', '1.999']],
    why: '0.999 × 0.1 + 0.001 × 100 is almost exactly 0.2. A single fault among a thousand accesses doubles the average, because it is a thousand times slower.',
  },
  {
    id: 'bank:memory-management.more-is-worse', topic: 'memory-management', lesson: 'paging-and-swapping', level: 3, form: 'truefalse', right: true,
    prompt: 'With the rule “first in, first out”, a program can have more page faults after it was given more memory.',
    why: 'This is Belady’s anomaly. The rule looks at the age of a page and not at its use, so more frames can change the order of the victims for the worse. “Least recently used” cannot behave like that.',
  },
  /* ---- File systems ---- */
  {
    id: 'bank:file-systems.inode', topic: 'file-systems', lesson: 'how-file-systems-work', level: 2, form: 'multi',
    prompt: 'What stands in the inode of a file?',
    answers: [
      right('Its size', 'Without it nobody would know where the last block ends.'),
      right('Its owner and the rights to it', 'They belong to the file, whatever name leads to it.'),
      right('The places of its blocks', 'That is how the content is found.'),
      wrong('Its name', 'The name stands in the directory, next to the number of the inode.'),
      wrong('The folder in which it lies', 'A file can appear in several folders, so its inode does not name one.'),
    ],
    why: 'The inode holds everything about the file except its name. This is why renaming is quick, and why one file can have several names.',
  },
  {
    id: 'bank:file-systems.journal', topic: 'file-systems', lesson: 'how-file-systems-work', level: 3, form: 'order',
    prompt: 'A file grows by one block on a file system whose journal records only metadata. Put the writes in order.',
    items: ['The new data block goes to its place', 'Copies of inode and bitmap go into the journal', 'A small commit record completes the entry', 'Inode and bitmap are written to their real places'],
    why: 'The data goes first, so that no inode ever points at old garbage. Until the commit is written, the entry does not count. After it, the change can be repeated from the journal, even if the power fails in the middle of the last step.',
  },
  {
    id: 'bank:file-systems.delete', topic: 'file-systems', lesson: 'how-file-systems-work', level: 2, form: 'truefalse', right: false,
    prompt: 'When a file is deleted, the file system first overwrites its content with zeros.',
    why: 'Deleting removes the line in the directory and marks the blocks as free. The content stays until something else needs the place, or until an SSD erases it in the background. Whoever wants it unreadable has to encrypt the drive.',
  },
  /* ---- Interrupts ---- */
  {
    id: 'bank:interrupt-handling.ways-in', topic: 'interrupt-handling', lesson: 'interrupts-and-exceptions', level: 3, form: 'match',
    prompt: 'What is the right word for each event?',
    pairs: [['A program asks for the size of a file', 'System call'], ['An instruction touches a page that is not there', 'Exception'], ['The network card reports a packet', 'Interrupt'], ['The kernel looks by itself whether packets have come', 'Polling']],
    why: 'Ask who caused it. A system call is meant by the program, an exception happens to it, and an interrupt comes from somebody else. With polling nothing enters from outside, because the kernel goes and looks.',
  },
  {
    id: 'bank:interrupt-handling.packet', topic: 'interrupt-handling', lesson: 'interrupts-and-exceptions', level: 3, form: 'order',
    prompt: 'A packet arrives for a program that is asleep. Put the events in order.',
    items: ['The network card puts the packet into memory and signals', 'A core finishes its instruction and notes where it was', 'A table leads to the handler of the driver', 'The quick half tells the card that it was heard', 'The later half checks and sorts the packet', 'The waiting program becomes ready'],
    why: 'The core stops at a point from which the program can go on later as if nothing had happened, normally between two instructions. The quick half does only what cannot wait, because it blocks others. The program can become ready only once the later half knows to whom the packet belongs.',
  },
  {
    id: 'bank:interrupt-handling.load', topic: 'interrupt-handling', lesson: 'interrupts-and-exceptions', level: 3, form: 'blanks',
    prompt: 'A device sends 20,000 interrupts a second, and handling one takes 5 microseconds.',
    text: 'That takes ___ percent of one core. If the device reports only every tenth event, it is ___ percent.', gaps: [['10', 'ten'], ['1', 'one']],
    why: '20,000 × 5 microseconds are 0.1 seconds in every second. With one interrupt for ten events it is a tenth of that, not counting the work for the events themselves. The price is that some events wait a little longer.',
  },
  /* ---- Drivers ---- */
  {
    id: 'bank:device-drivers.who-writes', topic: 'device-drivers', lesson: 'device-drivers', level: 3, form: 'diagram', right: 'nic',
    prompt: 'A packet arrives, and DMA is used. Which box writes the content of the packet into memory?',
    diagram: { label: 'A processor, memory, a network card and an interrupt controller', nodes: { cpu: ['Processor', 0, 0, 'code'], ram: ['Memory', 2, 0, 'logic'], nic: ['Network card', 2, 1, 'connection'], ctrl: ['Interrupt controller', 0, 1, 'logic'] }, links: ['cpu<>ram: reads later', 'cpu>nic: gives orders', 'nic>ram: data', 'nic>ctrl: done', 'ctrl>cpu: interrupt'] },
    why: 'With direct memory access, the device moves the data itself. The processor only said beforehand where the data may go, and is told when it is there. In the meantime it runs other programs.',
  },
  {
    id: 'bank:device-drivers.plug-in', topic: 'device-drivers', lesson: 'device-drivers', level: 3, form: 'order',
    prompt: 'You plug in a USB drive. Put the events in order.',
    items: ['The bus notices that something was plugged in', 'The device names its maker, its model and its kind', 'The kernel looks for a driver whose list fits', 'The driver sets the device up', 'The driver reports a new drive to the system', 'The file system on it is recognised and a folder appears'],
    why: 'Nobody can choose a driver before the device has said what it is. Blocks can be read only once the driver has set the device up, and only then can anybody look for a file system in them.',
  },
  /* ---- Linux ---- */
  {
    id: 'bank:linux-internals.folders', topic: 'linux-internals', lesson: 'linux-internals', level: 3, form: 'match',
    prompt: 'Where do you look on a Linux system?',
    pairs: [['Settings of the system', '/etc'], ['Logs and databases that keep growing', '/var'], ['Files of the people who use it', '/home'], ['What the kernel says about running processes', '/proc'], ['The ways to the devices themselves', '/dev']],
    why: 'Linux sorts by purpose and not by program. /proc and /dev are no folders on a drive: the kernel answers there, when somebody reads or writes.',
  },
  {
    id: 'bank:linux-internals.no-module', topic: 'linux-internals', lesson: 'linux-internals', level: 3, form: 'trouble',
    prompt: 'After an update and a restart, a Linux laptop has no Wi-Fi. The driver was installed by hand last year.',
    tests: [{ do: 'List the PCI devices', shows: 'The Wi-Fi card is there' }, { do: 'List the loaded modules', shows: 'The module of the card is missing' }, { do: 'Compare the folders in /lib/modules', shows: 'The module lies in the folder of the old kernel version only' }],
    answers: [
      wrong('The card is broken', 'It answers on the bus and names itself.'),
      right('The module does not exist for the new kernel version', 'A module has to fit its kernel exactly, and nobody has built this one again.'),
      wrong('The module is loaded, but the network is badly configured', 'It is not in the list of loaded modules.'),
    ],
    why: 'Modules that come with the distribution are updated together with the kernel. One that was added by hand has to be built again. Starting the old kernel from the boot menu shows quickly that this is the cause.',
  },
  /* ---- Windows ---- */
  {
    id: 'bank:windows-architecture.words', topic: 'windows-architecture', lesson: 'windows-internals', level: 3, form: 'match',
    prompt: 'What is each of these in Windows?',
    pairs: [['Registry', 'A database of settings, arranged like folders'], ['Handle', 'A number for an object, valid in one process'], ['Access token', 'The badge that says who a process acts for'], ['Service', 'A program without a window that Windows starts and watches']],
    why: 'The four meet when a file is opened. The process shows its token, the token is compared with the rights of the object, and if it fits, the process gets a handle. Settings and services stand in the background.',
  },
  {
    id: 'bank:windows-architecture.handle-elsewhere', topic: 'windows-architecture', lesson: 'windows-internals', level: 3, form: 'truefalse', right: false,
    prompt: 'If one process has opened a file and its handle is the number 44, any other process can use the number 44 to reach the same file.',
    why: 'A handle is a line in the table of one process. In another process the same number means something else, or nothing. If a handle is to be shared, the kernel has to make a new one for the other process.',
  },
  {
    id: 'bank:windows-architecture.commit', topic: 'windows-architecture', lesson: 'windows-internals', level: 3, form: 'blanks',
    prompt: 'A Windows computer has 16 GB of RAM and a page file of 8 GB that cannot grow. 20 GB are committed.',
    text: 'The commit limit is ___ GB, so programs can be promised ___ GB more.', gaps: [['24'], ['4', 'four']],
    why: 'The limit is RAM and page file together, a little less in practice. Whether the promised memory was ever touched does not matter. That is why a request can fail while there is still free RAM.',
  },
  /* ---- Android ---- */
  {
    id: 'bank:android-architecture.photo', topic: 'android-architecture', lesson: 'android-internals', level: 3, form: 'order',
    prompt: 'An Android app opens the camera. Put the steps in order.',
    items: ['The app calls a function of the framework', 'Binder carries the request to the camera service', 'The service checks the permission of the app', 'The service calls the camera HAL', 'The HAL sets up the sensor through the driver'],
    why: 'The check happens in the service, outside of the app, so the app cannot skip it. Only an allowed request reaches the part that the maker of the phone wrote.',
  },
  {
    id: 'bank:android-architecture.zygote', topic: 'android-architecture', lesson: 'android-internals', level: 3, form: 'multi',
    prompt: 'Android makes each new app process as a copy of Zygote. What follows from that?',
    answers: [
      right('Apps start faster', 'What all apps need is already loaded.'),
      right('Pages that nobody changes exist in memory only once', 'They are shared until somebody writes to them.'),
      wrong('All apps run as the same Linux user', 'After dividing, each process gets the user number of its app.'),
      wrong('One app can read what another writes to its memory', 'The first write makes a private copy of the page.'),
    ],
    why: 'Copy-on-write makes the copy cheap in time and memory. The separation between the apps stays, because user number and label are changed right after the division, and changed pages are private.',
  },
  /* ---- iOS ---- */
  {
    id: 'bank:ios-architecture.chain', topic: 'ios-architecture', lesson: 'ios-internals', level: 3, form: 'order',
    prompt: 'Put the chain of trust of an iPhone in order, from the first link to the last.',
    items: ['Boot ROM, burned into the chip', 'iBoot', 'The kernel XNU', 'Services of the system', 'A signed app in its sandbox'],
    why: 'Each link checks the next one before it runs. The first cannot be checked by anybody, so it is made unchangeable. The apps come last and get the fewest rights.',
  },
  {
    id: 'bank:ios-architecture.published', topic: 'ios-architecture', lesson: 'ios-internals', level: 3, form: 'multi',
    prompt: 'What can you look up in material that Apple itself publishes?',
    answers: [
      right('The states through which an app passes', 'They belong to the documentation for developers.'),
      right('Large parts of the source text of the kernel', 'XNU is published as part of Darwin.'),
      right('How the chain of checks at the start works', 'The security guide describes it.'),
      wrong('How the system weighs apps against one another when it has to end some', 'The kernel source shows the mechanism. How the layers above it rate each app is not published, and can change.'),
      wrong('The source text of the frameworks for the screen', 'Their use is documented, their inside is not.'),
    ],
    why: 'With a closed system it matters to know where the documentation ends. Interfaces, kernel source and security design are public. Many rules and frameworks can only be observed from outside.',
  },
  {
    id: 'bank:ios-architecture.swipe', topic: 'ios-architecture', lesson: 'ios-internals', level: 3, form: 'truefalse', right: false,
    prompt: 'Swiping away all apps in the overview saves battery, because suspended apps go on calculating.',
    why: 'A suspended app stays in memory and gets no processor time at all. Starting it from nothing later usually takes more energy than waking it. The system removes suspended apps by itself when it needs the memory.',
  },
  /* ---- Linux tools ---- */
  {
    id: 'bank:linux-terminal.which-tool', topic: 'linux-terminal', lesson: 'linux-tools', level: 3, form: 'match',
    prompt: 'Which tool answers which question?',
    pairs: [['Who uses the most processor time right now?', 'top'], ['What did the kernel say about the USB stick?', 'dmesg'], ['Which files does this program try to open?', 'strace'], ['How much memory could still be handed out?', 'free -h'], ['Which drives and partitions are there?', 'lsblk']],
    why: 'Each tool asks one part of the kernel. top and free read /proc, lsblk reads /sys, dmesg prints the kernel’s own messages, and strace watches the system calls of a single program.',
  },
  {
    id: 'bank:linux-terminal.load', topic: 'linux-terminal', lesson: 'linux-tools', level: 3, form: 'blanks',
    prompt: 'A server has 8 cores. `uptime` shows a load average of 12, and in `top` one program stands at 250 in the column `%CPU`.',
    text: 'There are ___ threads running or waiting for each core, and the program keeps ___ cores busy.', gaps: [['1.5'], ['2.5']],
    why: '12 / 8 = 1.5, so more work is there than the cores can do at once, or something waits for a drive. In top, 100 means one whole core, so 250 stands for two and a half.',
  },
  {
    id: 'bank:linux-terminal.shell', topic: 'linux-terminal', lesson: 'linux-tools', level: 3, form: 'order',
    prompt: 'You type `ls` and press Enter. Put the events in order.',
    items: ['The shell splits the line into words', 'It finds the program in its list of folders', 'It makes a copy of itself', 'The copy is replaced by the program', 'The program prints its text and ends', 'The shell shows a new prompt'],
    why: 'Starting a program replaces the process that asks for it. The shell therefore sends a copy ahead and waits. If it asked itself, it would be gone when the program ends.',
  },
  /* ---- Performance ---- */
  {
    id: 'bank:system-performance.queue', topic: 'system-performance', lesson: 'performance-engineering', level: 3, form: 'blanks',
    prompt: 'Requests stay for 40 milliseconds in a server, and 300 arrive each second. A drive behind it needs 10 milliseconds for each access and is 80% busy.',
    text: 'On average ___ requests are inside the server. An access to the drive takes about ___ milliseconds, waiting included.', gaps: [['12'], ['50']],
    why: 'Little’s law: 300 × 0.04 = 12. For the drive, the simple queue gives 10 / (1 − 0.8) = 50. Four fifths of that time is waiting, although the drive still seems to have room.',
  },
  {
    id: 'bank:system-performance.after-five-minutes', topic: 'system-performance', lesson: 'performance-engineering', level: 3, form: 'trouble',
    prompt: 'A thin laptop converts films. The first one goes quickly. After five minutes every film takes almost twice as long.',
    tests: [{ do: 'Look at the memory', shows: 'Plenty available, no pages moving to the drive' }, { do: 'Look at who uses the processor', shows: 'Only the converter, as at the start' }, { do: 'Watch clock rate and temperature', shows: 'From 4.2 down to 2.3 GHz, at 97 °C' }],
    answers: [
      wrong('Memory has run short', 'There is plenty, and nothing is being moved.'),
      wrong('Another program has started in the background', 'The converter has the processor for itself.'),
      right('The processor slows itself down because of the heat', 'It protects itself by lowering the clock when the case cannot get rid of more heat.'),
    ],
    why: 'This is thermal throttling. A short test on a cold machine measures something that the laptop cannot keep up. For long work, measure after it has warmed up.',
  },
  {
    id: 'bank:system-performance.nearly-full', topic: 'system-performance', lesson: 'performance-engineering', level: 3, form: 'truefalse', right: false,
    prompt: 'As long as a drive is not busy 100% of the time, requests hardly have to wait for it.',
    why: 'Requests come irregularly, so queues form long before. In the simple model, a drive that is 90% busy takes ten times as long for each request as an idle one. Above about 70% waiting climbs steeply.',
  },
  /* ---- Security ---- */
  {
    id: 'bank:os-security.walls', topic: 'os-security', lesson: 'os-security', level: 3, form: 'match',
    prompt: 'What does each protection prevent or notice?',
    pairs: [['Memory marked “no execute”', 'Data being run as instructions'], ['Random addresses', 'Knowing in advance where code lies'], ['Stack canary', 'Returning through an overwritten address'], ['Sandbox', 'A hijacked part reaching files and devices'], ['Salt', 'Equal passwords looking equal in the list']],
    why: 'Each wall answers another step of an attack. None is perfect alone, but an intruder has to overcome all of them, and most failures end in a crash and not in a takeover.',
  },
  {
    id: 'bank:os-security.open-drive', topic: 'os-security', lesson: 'os-security', level: 3, form: 'truefalse', right: false,
    prompt: 'An encrypted drive also protects your files from a harmful program that runs while you are logged in.',
    why: 'While you work, the drive is unlocked, and the program reads your files with your rights. Encryption helps when the device is lost or stolen while it is switched off. Against programs, few rights, updates and backups help.',
  },
  {
    id: 'bank:os-security.few-rights', topic: 'os-security', lesson: 'os-security', level: 3, form: 'multi',
    prompt: 'Which decisions follow the principle of least privilege?',
    answers: [
      right('A web server runs as a user of its own that can read only its pages', 'If it is taken over, the rest of the system stays closed.'),
      right('You work with an ordinary account and become administrator for single tasks', 'A mistake or a bad program then has only your rights.'),
      wrong('All services share one account, so that rights are easy to keep in view', 'Whoever takes over one service then holds the rights of all.'),
      wrong('A viewer for pictures gets access to the camera, in case it is needed later', 'Rights in reserve help nobody except an intruder.'),
    ],
    why: 'Each part should have the rights that it needs for its work today, and no more. This does not prevent mistakes. It limits what a mistake can reach.',
  },
] satisfies BankQuestion[]
