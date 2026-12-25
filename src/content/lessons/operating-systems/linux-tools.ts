import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'linux-tools',
  intro: {
    what: 'A handful of small programs that answer questions about a running Linux system: which programs run, what they wait for, which devices are there, and what the kernel has complained about.',
    why: 'A computer that is slow or stuck does not explain itself. These tools ask the [[kernel]], which knows, and print the answer as text.',
    problem: 'There are many tools, their output is dense, and the same number can be harmless or alarming. The skill is not to know all options, but to ask the right question first.',
    where: 'On nearly every Linux system, from a memory card in a Raspberry Pi to a server on another continent, reached through a terminal.',
    engineer: 'On a server without a screen, these commands are your eyes. And since each of them reads something the kernel offers, learning the tools means learning the kernel.',
  },
  simple: [
    { type: 'statement', text: 'A doctor does not begin with an operation. First come a few simple questions, a thermometer and a stethoscope.' },
    'Each instrument answers one question. A thermometer cannot tell you about your lungs, and a stethoscope does not measure fever. A good doctor starts with the quick ones, and takes the expensive instruments only when the quick ones point somewhere.',
    'The tools of a Linux system are used in the same way. One shows who is working. One shows how much memory is left. One lists the devices, and one lets you listen to a single program and hear everything it asks for.',
    'You type their names into a **terminal**, a window for text. Behind it waits the **shell**, a program that reads your line, finds the right tool, starts it, and shows you what it says. The words look strange because they were made to be short: `ps` stands for “process status”, `ls` for “list”.',
    'And here is the comforting part: all the tools in this lesson only **look**. Used as shown here, they change nothing, so you can try them as often as you like.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Terminal', body: 'The window. It sends your keys to a program, and draws the letters that come back. Once it was a real device with a keyboard and paper.' },
      { name: 'Shell', body: 'The program in that window. It prints a prompt, reads a line, takes it apart into words, and starts what the first word names.' },
      { name: 'Command', body: 'A program with options. Options begin with a dash and change what it does: `free -h` prints sizes for humans.' },
      { name: 'Process', body: 'A running program with a number, the PID. Most tools want this number to know whom you mean.', term: 'process' },
      { name: 'Pipe', body: 'The sign `|`. The output of the left program becomes the input of the right one.' },
      { name: 'Manual', body: '`man ps` opens the description of `ps`. Leave it with the key `q`.' },
    ] },
    'Thirteen tools, sorted by question:',
    { type: 'code', language: 'text', title: 'Which tool for which question?', code: 'Who is running?              ps, top, htop\nIs there enough memory?      free, vmstat\nWhat is it waiting for?      vmstat, top\nWhich drives are there?      lsblk\nWhich devices are inside?    lspci\nWhich devices are plugged in? lsusb\nWhat did the kernel say?     dmesg\nWhat did the services say?   journalctl\nWhat is this program asking? strace, ltrace\nWhere does the time go?      perf', notes: [
      { line: 1, text: '`ps` takes one photograph. `top` and `htop` show a film.' },
      { line: 9, text: '`strace` listens at the door to the kernel, `ltrace` at the door to the libraries.' },
    ] },
  ],
  inside: [
    'What happens between Enter and the answer? Quite a lot, and it is the same for every command.',
    { type: 'walk', title: 'You type “ps”', diagram: {
      label: 'Keyboard and terminal, the shell, a copy of the shell that becomes the tool ps, the proc file system and the kernel.',
      nodes: { terminal: ['Terminal', 0, 0, 'machines'], shell: ['Shell', 1, 0, 'code'], child: ['New process', 2, 0, 'code'], tool: ['ps', 2, 1, 'code'], proc: ['/proc', 1, 1, 'connection'], kernel: ['Kernel', 1, 2, 'code'] },
      links: ['terminal<>shell: your line', 'shell>child: copy', 'child>tool: becomes', 'proc>tool: text', 'kernel>proc', 'tool>terminal: output'],
    }, steps: [
      { title: 'The line arrives', body: 'The terminal passes your keys on. When you press Enter, the shell gets the whole line and splits it into words.', technical: 'The kernel’s terminal driver collects the line and handles Backspace. The shell expands variables and patterns such as `*` before any program sees them.', at: ['terminal', 'shell'] },
      { title: 'Where is ps?', body: 'The shell looks through a list of folders for a program with this name.', technical: 'The list is the variable `PATH`. `command -v ps` prints what it found. A few commands, such as `cd`, are built into the shell, because a separate process could not change the shell’s own folder.', at: ['shell'] },
      { title: 'A copy of itself', body: 'The shell asks the kernel to double it. Now there are two shells, and the second one is only there to turn into something else.', technical: 'The system call `fork`. Memory is shared until somebody writes, so the copy costs little.', at: ['shell', 'child'] },
      { title: 'It becomes ps', body: 'The copy asks the kernel to replace its content by the program `ps`. It keeps its number, its folder and its connection to the terminal.', technical: 'The system call `execve`. Because open files are kept, the shell can redirect output to a file before this step, and the tool never notices.', at: ['child', 'tool'] },
      { title: 'ps reads folders', body: '`ps` has no special rights. It goes through the numbered folders in `/proc`, reads a few lines from each, and arranges them into a table.', technical: 'Mainly `/proc/PID/stat`, `status` and `cmdline`. For each opened file, the kernel writes the answer at that moment.', at: ['tool', 'proc', 'kernel'] },
      { title: 'Text appears', body: 'The table goes to the terminal. `ps` ends, and the shell, which has been waiting, prints a new prompt.', technical: 'The shell waits with `waitpid` and receives the exit status. `echo $?` prints it: 0 means that all went well.', at: ['tool', 'terminal', 'shell'] },
    ] },
    ...technically(
      'A shell is, at its heart, these few lines in a loop:',
      { type: 'code', language: 'c', title: 'Starting a program, as a shell does', code: '#include <stdio.h>\n#include <sys/wait.h>\n#include <unistd.h>\n\nint main(void) {\n    char *words[] = { "ls", "-l", NULL };\n    pid_t child = fork();\n    if (child == 0) {\n        execvp(words[0], words);\n        perror("exec");\n        _exit(127);\n    }\n    int status;\n    waitpid(child, &status, 0);\n    printf("ended with %d\\n", WEXITSTATUS(status));\n}', notes: [
        { line: 7, text: 'After this line there are two processes. In the new one, `fork` returned 0. In the old one, it returned the number of the new one.' },
        { line: 9, text: 'If this works, it never returns: the program after it is no longer there.' },
        { line: 10, text: 'We only get here if the program was not found. 127 is what shells report in that case.' },
        { line: 14, text: 'The parent sleeps until the child ends. With `&` at the end of a command, a shell skips this wait.' },
      ] },
    ),
  ],
  deep: [
    ...simply(
      'Three outputs are worth learning to read. In all of them, look for one thing first.',
      { type: 'code', language: 'text', title: 'free -h: look at “available”', code: '        total   used   free  shared  buff/cache  available\nMem:     15Gi  4.1Gi  1.2Gi   310Mi        10Gi       11Gi\nSwap:   4.0Gi     0B  4.0Gi', notes: [
        { line: 2, text: 'Only 1.2 GB are “free”, and yet all is well: 11 GB are available. The kernel uses spare memory to remember files, and gives it back when programs need it.' },
        { line: 3, text: 'Swap is room on the drive for pages that have not been used for long. Used swap is no problem in itself. Constant traffic to and from it is.' },
      ] },
      '**top** shows the busiest programs first. Look at the column `%CPU`. One hundred means one whole core, so a program can show 400 on a machine with many cores. `q` ends it. **htop** shows the same with colours and bars, and lets you scroll.',
      '**dmesg** prints what the kernel has said since it started: devices that were found, and devices that failed. If you plug something in and nothing happens, the last lines tell you what the kernel thinks about it. On many systems this needs administrator rights.',
      '**When the computer is slow**, ask in this order: Is somebody using all the processor time (`top`)? Is memory running out (`free -h`)? Is everything waiting for a drive (`vmstat 1`, column `wa`)? Has a device complained (`dmesg`)? One of these four is the answer most of the time.',
    ),
    ...technically(
      '**Where each tool gets its answer.** `ps`, `top`, `htop`, `free` and `vmstat` read `/proc`. `lsblk` reads `/sys` and the database of device names. `lspci` reads the configuration space of each PCI device through `/sys`, and `lsusb` the descriptors of USB devices. `dmesg` reads the kernel’s ring buffer, and `journalctl` the files of the journal service. `strace` uses the debugging interface of the kernel. `perf` programs counters inside the processor.',
      '**vmstat** is the best first look, because it shows processor, memory and drive in one line per second:',
      { type: 'code', language: 'text', title: 'vmstat 1 on a machine that waits for its drive', code: 'procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------\n r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu\n 1  0      0 812344  91200 9120344    0    0     4    20  310  520  3  1 96  0  0  0\n 0  5      0 803112  91208 9121880    0    0 98304    12 1904 3120  2  4 31 63  0  0\n 1  6      0 801876  91208 9122410    0    0 97280     0 1877 3098  1  4 28 67  0  0', notes: [
        { line: 2, text: '`r`: threads that run or want to. `b`: threads blocked by input or output. `si`, `so`: swap traffic. `cs`: context switches. `wa`: time in which the processor was idle because it waited for a drive.' },
        { line: 3, text: 'The first line is an average since the start of the machine. Ignore it.' },
        { line: 4, text: 'Example figures. Five threads are blocked, about 100 MB come from the drive each second, and the processor waits 63% of the time. More processor power would change nothing.' },
      ] },
      '**Load average.** `uptime` and `top` print three numbers: the average count of threads that were running, ready to run, or blocked in an uninterruptible wait, over 1, 5 and 15 minutes. It only means something in relation to the number of cores:',
      { type: 'formula', tex: 'q = \\frac{L}{n}', inputs: [
        { symbol: 'L', name: 'load average', unit: '', min: 0, max: 64, value: 6, step: 0.5 },
        { symbol: 'n', name: 'logical processors (nproc)', unit: '', min: 1, max: 32, value: 8, step: 1 },
      ], result: { symbol: 'q', name: 'load for each processor', unit: '', of: (v) => v.L / v.n }, say: (v, q) => (q < 0.7 ? 'Room to spare.' : q <= 1 ? 'Well used. Short peaks will have to wait.' : `On average ${(v.L - v.n).toFixed(1)} threads are waiting. If vmstat shows a high “r”, they wait for a processor. If it shows a high “b”, they wait for a drive or a network, and more cores will not help.`) },
      '**strace** answers “why does it not find its file?” better than any guess. Here it shows only the opening of files:',
      { type: 'code', language: 'text', title: 'strace -e trace=openat cat /etc/hostname', code: 'openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3\nopenat(AT_FDCWD, "/lib/x86_64-linux-gnu/libc.so.6", O_RDONLY|O_CLOEXEC) = 3\nopenat(AT_FDCWD, "/etc/hostname", O_RDONLY) = 3\nraspberry\n+++ exited with 0 +++', notes: [
        { line: 1, text: 'Example output. The name of the call, its arguments, and after the equals sign its result: here the number of the opened file.' },
        { line: 3, text: 'If the file were missing, this line would end in `= -1 ENOENT (No such file or directory)`. That is what you search for.' },
      ] },
      '`strace -c` counts calls and time instead. `ltrace` does the same for functions of shared libraries. Both slow the program down considerably, because it stops at every call. Do not leave them attached to a busy server.',
      '**perf** looks at where processor time goes. `perf stat ./program` prints cycles, instructions and cache misses. `perf record` with `perf report` takes samples many times a second and lists the functions in which it found the program. If the hottest function is in the kernel, the program asks for too much. If it is your own, you know which one to improve.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A server that answers slowly', body: '`vmstat 1` shows a high `wa`. `lsblk` shows that database and backup lie on the same drive. The backup runs at noon. Moving it to the night costs nothing.', to: '/how-things-work/rack-server' },
      { title: 'A USB device that stays silent', body: '`lsusb` shows whether the bus sees it at all. If it does and nothing works, the driver is missing. If it does not, try the cable first.', to: '/learn/device-drivers' },
      { title: 'A service that will not start', body: '`journalctl -u name -e` jumps to its last words. Very often they say exactly which file or port is the problem.', to: '/systems/tools#journalctl' },
      { title: 'A Raspberry Pi with a restless light', body: '`dmesg` mentions too low a voltage. No program is at fault, the power supply is.', to: '/how-things-work/single-board-computer' },
      { title: 'A container that disappears', body: 'The kernel log says that a process was ended because its group had used up its memory. The limit was too small, or the program leaks.', to: '/learn/containers' },
    ] },
    'All of them have the same pattern: look at the whole first, then at the part that stands out, and change one thing.',
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Groups of tools, and the place in the system each group reads from.',
      nodes: { who: ['ps, top, htop', 0, 0, 'code'], proc: ['/proc', 1, 0, 'connection'], mem: ['free, vmstat', 2, 0, 'code'], dev: ['lsblk, lspci, lsusb', 0, 1, 'code'], sys: ['/sys and device lists', 1, 1, 'connection'], log: ['dmesg, journalctl', 2, 1, 'code'], msgs: ['Messages', 3, 1, 'connection'], trace: ['strace, ltrace', 0, 2, 'code'], calls: ['Calls of one process', 1, 2, 'connection'], perf: ['perf', 2, 2, 'code'], counters: ['Counters in the processor', 3, 2, 'logic'] },
      links: ['proc>who', 'proc>mem', 'sys>dev', 'msgs>log', 'calls>trace', 'counters>perf'],
    }, components: [
      { id: 'who', name: 'ps, top, htop', purpose: 'Show who is running.', how: '`ps aux` lists every process once. `top` and `htop` repeat it every few seconds, busiest first.', technical: 'The letter under STAT or S is the state: R runs or is ready, S sleeps, D waits for a device and cannot be interrupted, T is stopped, Z has ended but was not collected by its parent.', inputs: 'The numbered folders of /proc', outputs: 'A table of processes', connects: '/proc', common: 'Needs no special rights', topic: 'process-management' },
      { id: 'proc', name: '/proc', purpose: 'Shows processes, memory and processor time.', how: 'The kernel writes each answer when the file is read.', inputs: 'A read', outputs: 'Text', connects: 'The kernel and the tools', topic: 'linux-internals' },
      { id: 'mem', name: 'free, vmstat', purpose: 'Show memory, swap, drives and processor in short.', how: '`free -h` is one look. `vmstat 1` prints a line each second until you stop it with Ctrl and C.', technical: '`free` reads /proc/meminfo. “Available” is the kernel’s own estimate of what new programs could use without swapping.', inputs: '/proc/meminfo, /proc/stat, /proc/vmstat', outputs: 'A few columns', connects: '/proc', topic: 'system-performance' },
      { id: 'dev', name: 'lsblk, lspci, lsusb', purpose: 'List drives, built-in devices and USB devices.', how: '`lsblk` draws drives with their partitions as a tree. `lspci -k` adds the driver that holds each device.', inputs: '/sys and the devices’ own descriptions', outputs: 'A list with names', connects: '/sys', topic: 'device-drivers' },
      { id: 'sys', name: '/sys and device lists', purpose: 'Hold what the kernel knows about devices.', how: 'One folder for each device. A small database turns maker numbers into names.', inputs: 'What enumeration found', outputs: 'Values, one in each file', connects: 'Drivers and tools', topic: 'hardware-abstraction' },
      { id: 'log', name: 'dmesg, journalctl', purpose: 'Let you read what was said earlier.', how: '`dmesg` prints the messages of the kernel, `journalctl` those of kernel and services together.', technical: '`journalctl -b -1` shows the start before the current one, if the journal is kept on the drive. `-p err` shows only errors, `--since "10 min ago"` only recent ones.', inputs: 'Ring buffer, journal files', outputs: 'Lines with times', connects: 'Messages', topic: 'linux-terminal' },
      { id: 'msgs', name: 'Messages', purpose: 'Keep the history.', how: 'The kernel keeps a ring of limited size, so old messages are overwritten. The journal copies them to files.', inputs: 'Kernel and services', outputs: 'History', connects: 'Log tools' },
      { id: 'trace', name: 'strace, ltrace', purpose: 'Let you listen to one program.', how: '`strace` prints every request to the kernel, `ltrace` every call into a library.', technical: 'You can start a program under it, or attach to one of your own with `-p PID`. Tracing the processes of others needs administrator rights, and on some systems, such as Ubuntu, so does attaching to your own.', inputs: 'A command or a process', outputs: 'One line for each call', connects: 'One process', topic: 'system-calls' },
      { id: 'calls', name: 'Calls of one process', purpose: 'The conversation of a program with the outside.', how: 'Whatever a program wants from files, network or devices has to pass here.', inputs: 'A running program', outputs: 'Requests and results', connects: 'Program and kernel', topic: 'system-calls' },
      { id: 'perf', name: 'perf', purpose: 'Shows where the time goes.', how: 'It counts events in the processor, or looks many times a second which function is running.', technical: '`perf stat`, `perf top`, `perf record`, `perf report`. Many systems allow ordinary users to measure only their own programs.', inputs: 'A command, or the whole system', outputs: 'Counts, or a list of functions', connects: 'Counters', topic: 'system-performance' },
      { id: 'counters', name: 'Counters in the processor', purpose: 'Count what happens inside.', how: 'Cycles, finished instructions, cache misses, wrong guesses at branches. They run in hardware and cost almost nothing.', inputs: 'Execution', outputs: 'Numbers', connects: 'perf', topic: 'cpu-pipelines' },
    ] },
  ],
  system: [
    'The tools form a funnel. Begin with the ones that see everything roughly, and end with the ones that see one thing exactly.',
    { type: 'mermaid', label: 'A decision flowchart for a slow Linux system, from vmstat to the tool that fits the finding.', caption: 'A first path through a slow system. Each answer points to the next question.', code: `flowchart TB
  A["Slow. Run vmstat 1"] --> B{"What stands out?"}
  B -->|us high| C["top: which program?<br/>perf: which function?"]
  B -->|sy high| D["strace -c: which calls?"]
  B -->|wa and b high| E["Which drive, which program?<br/>lsblk, top, dmesg"]
  B -->|si and so high| F["free, top: who uses the memory?"]
  B -->|all quiet| G["Waiting for the network<br/>or for a lock: strace -p"]` },
    'Every tool here is an ordinary program that uses the [[system-call|system calls]] and files of the earlier lessons. You could write a small `ps` yourself. The project “A system monitor” does.',
  ],
  security: [
    'Tools that look are harmless. The same terminal also holds commands that are not.',
    { type: 'concepts', items: [
      { name: 'Root only when needed', body: 'Try without `sudo` first. Most of these tools show enough. As root, a typing mistake can delete a system.' },
      { name: 'Never paste what you cannot read', body: 'A line from a web page runs with all your rights. Read every word of it first, and look up what you do not know.' },
      { name: 'What others can see', body: 'On many systems every user can see the command lines of all processes. A password typed as an option is then visible in `ps`. Good programs ask for it or read it from a file.' },
      { name: 'Traces contain secrets', body: 'The output of `strace` can contain texts, file names and keys. Look through it before you send it to anybody.' },
      { name: 'Unknown programs', body: 'If you find a process you do not know, look first: where is its file (`ls -l /proc/PID/exe`), and to which package does it belong? Most of the time it is part of the system.' },
    ] },
  ],
  takeaways: [
    'The terminal is the window, the shell reads your line, and each tool is a separate program.',
    'The shell starts a program by copying itself, and the copy becomes the program.',
    'Most tools only read /proc and /sys and arrange what the kernel says.',
    'For a slow system: vmstat, top, free and dmesg come first, strace and perf later.',
    'Look at “available” memory and not at “free”, and compare load with the number of cores.',
  ],
  check: { questions: [
    ask('free-low', 'choice', '`free -h` shows 300 MB free and 9 GB available. What does it mean?',
      wrong('The memory is nearly full, and programs will soon fail', 'That would show as a low number under “available”.'),
      right('All is well: most of the used memory is a file cache that can be given back', 'The kernel fills spare memory with file contents, because empty memory is of no use to anybody.'),
      wrong('A program has a leak', 'A leak would lower “available” steadily. The two numbers here say nothing of the kind.')),
    ask('exec', 'concept', 'Why does a shell make a copy of itself before it starts a program?',
      right('Because starting a program replaces the process that asks for it', 'Without the copy, the shell would be gone, and nobody would be there to print the next prompt.'),
      wrong('To have a backup if the program crashes', 'The copy does not stay. It becomes the program.'),
      wrong('Because two programs run faster than one', 'The shell just waits meanwhile.')),
    ask('wa', 'scenario', 'A server is slow. `vmstat 1` shows us 3, sy 4, id 25, wa 68, and b between 5 and 8. What would help?',
      wrong('A faster processor', 'The processor is idle or waiting for 93% of the time.'),
      wrong('More programs, to use the idle time', 'They would queue at the same narrow place.'),
      right('Less work for the drive, or a faster drive', 'Several threads are blocked by input and output. Find out who reads or writes so much, and whether that could wait, be cached or move elsewhere.')),
    ponder('strace', 'concept', 'A program says only “cannot open configuration”. How does strace help, although you have no source text of the program?', 'The program can only open files through the kernel, and strace shows each of these requests with its full path and its result. Look for the last `openat` with a result of −1 before the message. The path tells you where the program is looking, which is often not where you put the file. The error name tells you why: ENOENT means that it is not there, EACCES that the rights are missing. The kernel sees what really happens, whatever the program prints.'),
    ponder('five', 'practice', 'On a Linux system, answer with one command each: which process uses the most memory, how many processors are there, and what was the last thing the kernel said?', '`ps aux --sort=-%mem | head -3` sorts by memory, and the first line below the heading is the largest. `nproc` prints the number of logical processors. `dmesg | tail -3`, on many systems with `sudo` in front, prints the last messages. If dmesg refuses, `journalctl -k -n 3` asks the journal for the same. All of them only read.'),
  ] },
  related: [
    { label: 'Tools and what they do inside', to: '/systems/tools', why: 'Each tool on its own, to look things up.' },
    { label: 'Inspect Linux processes', to: '/systems/projects/inspect-processes', why: 'Use them on a program of your own.' },
    { label: 'Performance engineering', to: '/learn/performance-engineering', why: 'What to do with the numbers.' },
    { label: 'Where is the bottleneck?', to: '/visualizations/resource-management', why: 'Load a machine until something gives.' },
  ],
  references: [
    cite('manPs', 'What ps shows, and the state letters.'),
    cite('manTop', 'The summary and the columns of top.'),
    cite('manFree', 'Free and available memory, read from /proc/meminfo.'),
    cite('manVmstat', 'All columns of vmstat, and its first line.'),
    cite('manLsblk', 'Where lsblk reads its information.'),
    cite('manLspci', 'What lspci shows with and without special rights.'),
    cite('manDmesg', 'The ring buffer of the kernel.'),
    cite('manJournalctl', 'Filters for the journal.'),
    cite('manStrace', 'The form of a trace, with name, arguments and result.'),
    cite('manLtrace', 'Tracing calls into libraries.'),
    cite('manPerfStat', 'Counting events while a command runs.'),
    cite('manFork', 'How a process is doubled.'),
  ],
} satisfies Lesson
