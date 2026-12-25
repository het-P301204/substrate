import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'processes-and-threads',
  intro: {
    what: 'A process is a program that is running, together with everything it needs: its own memory, its open files and its place in the code. A thread is one line of work inside a process. Every process has at least one.',
    why: 'You can open the same text editor three times. There is one program on the drive, but three independent things happening. The system needs a name for each of them, a record of its state, and a way to stop one without touching the others.',
    problem: 'A computer has a few cores and hundreds of processes. To share the cores, the system must be able to take a process off a core in the middle of a sentence, and put it back later, without the process ever finding out.',
    where: 'In every operating system with more than one program. When you open Task Manager, the list you see is a list of processes.',
    engineer: 'Whether to use several processes or several threads is one of the first decisions in the design of a server, a browser or a robot. It decides what is shared, what is fast, and what is left when one part crashes.',
  },
  simple: [
    { type: 'statement', text: 'A recipe is not a meal. A program is not a process.' },
    'A recipe lies in a drawer and does nothing. When somebody begins to cook from it, something new exists: a pot on the stove, a half-cut onion, a finger on line four. Two people can cook from the same recipe at the same time, in two kitchens. If one burns the soup, the other does not notice.',
    'The recipe is the **program**, a file on the drive. The cooking is a **[[process]]**. Its kitchen is its memory, and nobody else has a key to it.',
    'Now two people cook together in one kitchen, from one recipe. One cuts, the other stirs. They share the pots and the salt, and each has their own place in the recipe. These are **threads**. They work together easily, because everything is within reach. They can also get in each other’s way, for the same reason.',
    'What if there is only one pair of hands for ten kitchens? Then a cook works a little here, writes on a note “line four, soup on low heat, onion half cut”, runs to the next kitchen, reads the note there, and goes on. If the notes are complete, no meal can tell that the cook was ever away. That change is called a **[[context-switch]]**.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Program', body: 'Instructions and data in a file. It does nothing by itself.' },
      { name: 'Process', body: 'A running program with its own memory, open files and rights. Each has a number, its process ID.', term: 'process' },
      { name: 'Thread', body: 'One line of execution. It has its own registers and its own stack, and shares everything else with the other threads of its process.', term: 'kernel-thread' },
      { name: 'Process control block', body: 'The system’s file card for a process: number, state, saved registers, memory map, open files, owner, parent.' },
      { name: 'Context switch', body: 'Saving the state of one thread and loading that of another.', term: 'context-switch' },
      { name: 'Parent and child', body: 'A process is always started by another one. So all of them form a tree, with the first process at its root.' },
    ] },
    'What do threads share, and what not? **Shared:** the code, the global data, the heap, the open files. **Own:** the registers, among them the program counter, and the stack. Remember it like this: threads share the place, and differ in where they are and what they carry.',
    'Between processes, nothing is shared unless both sides ask for it. That is the wall that keeps a crash in one program from ruining another.',
    'Doing several things by switching quickly is called **multitasking**. Doing it with several threads in one program is **multithreading**. On a computer with several cores, some of them really run at the same instant.',
  ],
  inside: [
    'A process, or more exactly each of its threads, is always in one of a few states. In a program with one thread, the state of the thread is the state of the process.',
    { type: 'mermaid', label: 'The states of a thread: new, ready, running, waiting and ended, with the events that lead from one to the next.', caption: 'Waiting is the usual state. Most of the processes on your computer have been in it for minutes.', code: 'stateDiagram-v2\n  [*] --> Ready: created\n  Ready --> Running: chosen by the scheduler\n  Running --> Ready: its time is up\n  Running --> Waiting: asked for something slow\n  Waiting --> Ready: it has arrived\n  Running --> Ended: finished, or stopped\n  Ended --> [*]: the parent has read the result' },
    'There is no arrow from “waiting” to “running”. Whatever has arrived, a thread first has to stand in the queue again.',
    { type: 'walk', title: 'A context switch', diagram: {
      label: 'Thread A runs on a core. The clock interrupts, the kernel saves the registers in the record of A, the scheduler chooses B, and the registers of B are loaded.',
      nodes: { a: ['Thread A', 0, 0, 'machines'], core: ['Core and registers', 1, 0, 'logic'], b: ['Thread B', 2, 0, 'machines'], timer: ['Clock', 1, 1, 'matter'], cardA: ['Record of A', 0, 1, 'code'], sched: ['Scheduler', 1, 2, 'code'], cardB: ['Record of B', 2, 1, 'code'] },
      links: ['a>core: runs', 'core<>b', 'timer>core: interrupt', 'core>cardA: save', 'cardB>core: load', 'timer>sched'],
    }, steps: [
      { title: 'A is working', body: 'The core carries out instructions of A. Its registers hold A’s half-finished sums.', at: ['a', 'core'] },
      { title: 'The clock rings', body: 'Many times a second a timer interrupts. The processor stops A between two instructions and enters the kernel.', technical: 'The hardware saves only the most necessary things, such as the program counter. The entry code of the kernel saves the rest.', at: ['timer', 'core'] },
      { title: 'Write the note', body: 'All registers of A are saved in its record. Now A can stay away as long as it has to.', technical: 'On Linux the registers go onto the kernel stack of A, and its stack pointer into its record. Large vector registers are saved separately.', at: ['core', 'cardA'] },
      { title: 'Who is next?', body: 'The scheduler looks at the threads that are ready, and picks B.', at: ['sched'] },
      { title: 'Change the kitchen', body: 'If B belongs to another process, the core also gets another memory map. From now on the same addresses mean other places.', technical: 'A new page table address is written into a control register. Between two threads of one process this step is not needed, which makes that switch cheaper.', at: ['core', 'cardB'] },
      { title: 'Read the note', body: 'The registers of B are loaded, last of all the program counter. B continues with the instruction it was about to do. It does not know that it was away.', at: ['cardB', 'core', 'b'] },
    ] },
  ],
  deep: [
    ...simply(
      'Switching costs something, but less than you would think: about a millionth of a second or a few. The hidden cost is larger. The new thread finds the [[cache]] full of things that belong to the old one, and has to fetch its own again. That is why a system does not switch at every opportunity.',
      { type: 'formula', tex: 'share = \\frac{c}{s + c}', inputs: [
        { symbol: 's', name: 'length of a turn', unit: 's', min: 1e-5, max: 0.1, value: 0.004, log: true },
        { symbol: 'c', name: 'cost of a switch, with everything', unit: 's', min: 1e-6, max: 1e-4, value: 5e-6, log: true },
      ], result: { symbol: 'share', name: 'part of the time lost to switching', unit: '', of: ({ s, c }) => c / (s + c) }, say: (_, x) => `${(x * 100).toFixed(x < 0.01 ? 2 : 1)}% of the processor time goes into changing over. ${x < 0.02 ? 'Nobody will notice.' : 'That is too much. Make the turns longer.'}` },
      'Should a program use threads or processes? Take a browser. If all tabs were threads of one process, a crash in one would close them all. So browsers give tabs processes of their own, and pay with more memory. Inside each tab there are threads, because drawing the page and running its code need the same data.',
      { type: 'expand', title: 'How do processes talk, if there is a wall between them?', text: 'Through the system. One can write into a pipe from which the other reads. Both can open a connection, as if they were on two computers. Or they can ask for a piece of memory that both can see. When you copy text in one program and paste it in another, a small conversation of this kind takes place.' },
    ),
    ...technically(
      '**Creating a process** looks odd on Unix systems. A process calls `fork`, and suddenly there are two, identical except for the number that `fork` returned. The child then calls `exec`, which replaces its memory with a new program:',
      { type: 'code', language: 'c', title: 'Start a program and wait for it (Linux)', code: '#include <stdio.h>\n#include <sys/wait.h>\n#include <unistd.h>\n\nint main(void) {\n    pid_t child = fork();\n    if (child < 0) { perror("fork"); return 1; }\n    if (child == 0) {\n        execlp("ls", "ls", "-l", (char *)NULL);\n        perror("ls");\n        _exit(127);\n    }\n    int status;\n    waitpid(child, &status, 0);\n    printf("child %d ended\\n", (int)child);\n    return 0;\n}', notes: [
        { line: 6, text: 'Called once, returns twice: 0 in the child, the number of the child in the parent.' },
        { line: 9, text: 'On success this never returns, because the program that called it is gone.' },
        { line: 10, text: 'Reached only if the program could not be started.' },
        { line: 14, text: 'Reads the result. Until somebody does this, a finished child stays in the list as a “zombie”: a record without a process.' },
      ] },
      'The two steps are useful, because between them the child can change its own surroundings: redirect its output, give up rights, move to another folder. Copying the memory would be wasteful, so the pages are shared until someone writes. That is [[copy-on-write]], and the lesson on paging explains it. Windows takes the other way: `CreateProcess` builds a new process and loads the program in one call with many parameters.',
      '**Thread control blocks.** For each thread the kernel keeps a record with the saved registers or the place where they lie, a pointer to the kernel stack, state, priority and accounting. The [[process|process]] record holds what is common: address space, open files, owner, limits. Linux makes little difference between the two. Both are a `task_struct`, and a thread is a task that shares its address space and files with another.',
      'Some languages add a third level: **light threads** that the language’s own runtime switches, without the kernel. Go calls them goroutines, and others call them coroutines or virtual threads. A hundred thousand of them are no problem, because each needs only a few kilobytes and no trip into the kernel. The price: if one makes a blocking system call, the runtime has to take care that the others go on.',
      '**Communication between processes** comes in a few forms:',
      { type: 'concepts', items: [
        { name: 'Pipe', body: 'A stream of bytes in one direction, with a buffer in the kernel. If it is full, the writer waits, and if it is empty, the reader waits. This is what `|` does in a shell.' },
        { name: 'Socket', body: 'Both directions, and also between machines. The usual choice when there may be a second computer one day.' },
        { name: 'Shared memory', body: 'The same physical pages in two address spaces. The fastest way, because nothing is copied, and the most dangerous one, because you need locks.' },
        { name: 'Signal', body: 'A bare notice such as “end now” or “your child has ended”. It carries almost no data and can arrive between any two instructions.' },
      ] },
      'As a rule: messages first, shared memory only when measuring shows that copying is the bottleneck.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A browser', body: 'One process for the window, one for the network, one for the graphics, and one for most of the pages. A crashed page shows a sad face, and the rest goes on.' },
      { title: 'A phone', body: 'Each app runs in a process of its own, walled off from the others. When memory is short, the system ends those you have not looked at for a while.', to: '/how-things-work/smartphone' },
      { title: 'A web server', body: 'A few processes, one per core, and in each of them a loop or many threads that serve thousands of visitors.', to: '/how-things-work/rack-server' },
      { title: 'A container', body: 'Nothing but ordinary processes that see less of the system than others.', to: '/visualizations/container-isolation' },
      { title: 'An ESP32', body: 'Its tasks are threads without a wall. All of them share one memory, so one wild pointer can hit any of them.', to: '/learn/rtos-tasks' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A process with two threads. Code, data, heap and open files are shared. Each thread has its own registers and stack. The control block in the kernel records all of it.',
      nodes: { code: ['Code', 0, 0, 'code'], data: ['Data and heap', 1, 0, 'connection'], files: ['Open files', 2, 0, 'connection'], t1: ['Thread 1', 0, 1, 'machines'], t2: ['Thread 2', 2, 1, 'machines'], stacks: ['Two stacks', 1, 1, 'connection'], block: ['Control block', 1, 2, 'code'] },
      links: ['t1>code: runs', 't1>stacks', 't2>stacks', 't2>files', 'data<>stacks', 'block>stacks'],
      frames: [{ name: 'Address space of the process', from: [0, 0], to: [2, 1] }],
    }, components: [
      { id: 'code', name: 'Code', purpose: 'The instructions.', how: 'Loaded from the program file, and never changed while running. All threads run the same code, usually at different places in it.', technical: 'Mapped as readable and executable, but not writable. Several processes of the same program share the physical pages.', inputs: 'The file on the drive', outputs: 'Instructions for the core', connects: 'Every thread', topic: 'source-to-machine-code' },
      { id: 'data', name: 'Data and heap', purpose: 'What the program knows.', how: 'Global variables, and everything it has asked for while running. Every thread can read and change it, so changes need rules.', inputs: 'Writes from any thread', outputs: 'Reads for any thread', connects: 'All threads', common: 'The source of most threading mistakes', topic: 'synchronization' },
      { id: 'files', name: 'Open files', purpose: 'Connections to the outside.', how: 'A table of small numbers. Each stands for a file, a network connection or a pipe.', inputs: 'Results of opening', outputs: 'Numbers for read and write', connects: 'The kernel’s file layer', common: 'Often limited to about a thousand at first', topic: 'file-systems' },
      { id: 't1', name: 'Thread 1', purpose: 'One line of work.', how: 'It is nothing more than a set of registers and a stack. When it runs, they are in the core. When it does not, they are in the kernel’s record.', inputs: 'Time on a core', outputs: 'Progress', connects: 'Code, data and its own stack', topic: 'process-management' },
      { id: 't2', name: 'Thread 2', purpose: 'Another line of work, at the same time.', how: 'It may wait for a slow answer from the network while the first one keeps the window alive.', inputs: 'Time on a core', outputs: 'Progress', connects: 'The same data as thread 1', topic: 'process-management' },
      { id: 'stacks', name: 'Two stacks', purpose: 'Where each thread keeps its open function calls.', how: 'Each has a region of its own. Local variables live here, so they are private to the thread without any effort.', technical: 'Typically 8 MB reserved for each on Linux and 1 MB on Windows. Only touched pages cost memory.', inputs: 'Calls', outputs: 'Return addresses', connects: 'One thread each', topic: 'assembly-programming' },
      { id: 'block', name: 'Control block', purpose: 'The kernel’s memory of the process.', how: 'It lies in kernel space, where the process cannot reach it. Otherwise it could give itself more rights.', inputs: 'Every change of state', outputs: 'What the scheduler and all checks need', connects: 'Scheduler, memory manager', common: 'Some kilobytes for each thread', topic: 'kernel-architecture' },
    ] },
  ],
  system: [
    'Processes tie together nearly everything else in this domain. The scheduler deals out time to their threads. The memory manager gives each an address space. Files are opened in their name, and rights are checked against their owner.',
    'They also form a tree. The kernel starts the first one, that starts the services, one of those starts your desktop, and the desktop starts whatever you click on. If you look at `ps` or Process Explorer, you can walk up from any process to the root.',
    'When a process ends, by itself or by force, the kernel closes its files, frees its memory and tells its parent. That is why a program that forgets to clean up does no lasting harm, once it has ended.',
  ],
  security: [
    'The wall around a process is the most important safety device in your computer. A hostile web page has to break out of its process before it can do anything to the rest.',
    { type: 'concepts', items: [
      { name: 'Everything inherits', body: 'A child starts with the rights and open files of its parent. A program started by an administrator is an administrator too. So start as little as possible that way.' },
      { name: 'Separate the risky part', body: 'Put the code that reads strangers’ data into a process with few rights. If it is taken over, there is little to take.' },
      { name: 'Same user, thin wall', body: 'Two programs of the same user can often read each other’s files, and with a debugger even each other’s memory. Phones are stricter: on Android every app is a user of its own, and on iOS every app has a sandbox of its own.' },
    ] },
    ...technically('Pass data to a new program as a list of arguments, never as one line for a shell. A file name that contains a semicolon could otherwise become a second command. And close or mark every descriptor that the child should not have: on Linux with the flag `O_CLOEXEC` when opening.'),
  ],
  takeaways: [
    'A program is a file. A process is that program in action, with memory, files and rights of its own.',
    'Threads of one process share its memory. Each has its own registers and stack.',
    'A thread is running, ready or waiting. Most are waiting, and that costs nothing.',
    'A context switch saves one set of registers and loads another. The larger cost is the cold cache afterwards.',
    'Processes are separated and safe, threads are close and quick. Choose by what may fail and what must be shared.',
  ],
  check: { questions: [
    ask('shared', 'choice', 'Two threads belong to the same process. What does each of them have for itself?',
      wrong('The heap', 'It is shared. That is why two threads can work on the same list, and spoil it.'),
      right('Registers and a stack', 'They describe where a thread is and what it is doing, so each needs its own.'),
      wrong('The open files', 'A file opened by one thread can be read by the other.')),
    ask('state', 'concept', 'A thread waits for a block from the drive, and the block arrives. What happens to the thread first?',
      wrong('It runs at once', 'Another thread may be using the core. Arrival alone does not give anyone a core.'),
      right('It becomes ready, and joins those who want a core', 'The scheduler decides when it runs. It may be soon if the system favours threads that have just waited.'),
      wrong('It ends', 'Its work goes on from the place where it asked.')),
    ask('design', 'scenario', 'You write a program that opens documents from strangers and shows a preview. Where should the risky reading happen?',
      wrong('In a second thread of the main program', 'It shares all memory. A mistake in the reader could overwrite anything.'),
      wrong('In the main thread, very carefully', 'Care helps, but every large reader of complicated formats has had holes.'),
      right('In a separate process with few rights', 'If a document breaks the reader, only a process with nothing worth stealing is lost.')),
    ponder('overhead', 'concept', 'A turn lasts 4 milliseconds, and a switch costs 5 microseconds in all. How much time is lost? What if a turn lasted 50 microseconds?', '5 ÷ (4,000 + 5) is about 0.12%, which nobody notices. With turns of 50 microseconds it would be 5 ÷ (50 + 5), or about 9%. One eleventh of the processor would do nothing but change over. So turns should be long compared with the cost of a switch, and short compared with human patience.'),
    ponder('tree', 'practice', 'Find the parent of your browser’s processes, and the parent of that one, up to the first. Use `pstree` on Linux, Process Explorer on Windows, or Activity Monitor on a Mac.', 'You will typically see one browser process as the parent of many others. Above it is the desktop or the shell that started it, then a session process, and at the top the first process of the system: systemd, launchd, or on Windows a few early system processes. Notice how many processes one program can have, and that only one of them owns the window.'),
  ] },
  related: [
    { label: 'A context switch', to: '/visualizations/context-switch', why: 'Watch the registers go and come back.' },
    { label: 'Scheduling: who runs next?', to: '/learn/cpu-scheduling', why: 'How the next thread is chosen.' },
    { label: 'Locks, races and deadlocks', to: '/learn/locks-and-deadlocks', why: 'What goes wrong when threads share.' },
    { label: 'Inspect Linux processes', to: '/systems/projects/inspect-processes', why: 'Follow one from its start to its end.' },
  ],
  references: [
    cite('ostepProcess', 'What a process consists of, and its states.'),
    cite('ostepApi', 'fork, exec and wait, and why they are separate.'),
    cite('ostepThreads', 'What threads share, and what each has for itself.'),
    cite('ostepMechanism', 'The context switch, step by step, and its cost.'),
    cite('manFork', 'What a child inherits, and what not.'),
    cite('manPipe', 'How a pipe behaves when it is full or empty.'),
    cite('msProcesses', 'Processes and threads in Windows.'),
  ],
} satisfies Lesson
