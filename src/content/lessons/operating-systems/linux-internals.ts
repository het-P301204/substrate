import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'linux-internals',
  intro: {
    what: 'Linux is a [[kernel]]: the program that shares out a machine. What people install and call “a Linux” is a **distribution**, which adds libraries, services, tools and a way to install more.',
    why: 'Every part of it is public, and the running kernel shows its state as readable files. There is no better system for looking at how an operating system really works.',
    problem: 'A newcomer sees a hundred folders with short names and a black window that waits. The parts make sense once you know who put each of them there, and for whom.',
    where: 'On most servers and in the cloud, in Android phones, routers, televisions and small boards, and on desktops.',
    engineer: 'Whoever looks after servers, builds devices or uses containers works with this map every day. Knowing where the truth about a system is kept saves hours of guessing.',
  },
  simple: [
    { type: 'statement', text: 'An engine is not a car. Linux is the engine, and a distribution is a car built around it.' },
    'An engine alone takes you nowhere. Somebody has to add a chassis, seats, a dashboard and a manual. Different makers build very different cars around the same engine: a van, a sports car, a tractor. In the same way, Debian, Fedora, Ubuntu and Android all use the Linux [[kernel]], and look and feel quite different.',
    'Now imagine that the car had a **glass bonnet**. While driving, you could look at every part, read its temperature, and see which one works hardest. That is what makes Linux special for learners. The kernel shows itself as folders and files. You read them with the same commands as a shopping list.',
    'Some of these files are not on any drive. The moment you open one, the kernel writes the answer: how much memory is free **now**, which programs run **now**. Close it and open it again, and the answer has changed.',
    'You do not need to know all the folders. Four kinds are enough to begin: programs, settings, your own things, and the windows into the kernel.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Kernel', body: 'Shares out processor, memory and devices, and keeps programs apart. One file, started by the [[bootloader]].', term: 'kernel' },
      { name: 'Distribution', body: 'Kernel, libraries, tools, services and a package system, put together, tested and kept up to date by a group or a company.' },
      { name: 'Shell', body: 'The program that reads your commands. It is an ordinary program, not a part of the kernel.' },
      { name: 'Everything is a file', body: 'Devices, settings and the state of the kernel can be opened, read and sometimes written like files.' },
      { name: 'Mounting', body: 'Hanging the [[file-system]] of a drive into the one big tree of folders. There are no drive letters.' },
      { name: 'Root', body: 'Two meanings: the top folder, written `/`, and the user who may do everything.' },
    ] },
    '**The hierarchy of folders** is nearly the same on every Linux system. It is sorted by purpose and not by program:',
    { type: 'code', language: 'text', title: 'A map of the tree', code: '/bin, /usr/bin   programs for everybody\n/etc             settings of this machine, as text\n/home            one folder for each person\n/root            home of the administrator\n/var             what grows: logs, databases, queues\n/tmp             for a short time only\n/boot            the kernel and what starts it\n/lib             shared libraries and kernel modules\n/dev             devices\n/proc, /sys      windows into the running kernel\n/run             notes since the last start', notes: [
      { line: 1, text: 'On many current systems `/bin` is only a pointer to `/usr/bin`.' },
      { line: 2, text: 'To copy the character of a machine, copy this folder. To repair a machine, look here first.' },
      { line: 10, text: 'These have no place on the drive. The kernel makes up the contents when somebody asks.' },
    ] },
  ],
  inside: [
    '**The kernel** is one program with many departments. Each has its own corner in the tree through which it can be watched. Follow three simple commands and see which department answers.',
    { type: 'walk', title: 'Looking into a running kernel', diagram: {
      label: 'A shell and tools above the kernel. Three special file systems, proc, sys and dev, connect them with the scheduler, memory, device drivers and hardware.',
      nodes: { you: ['Shell', 2, 0, 'code'], proc: ['/proc', 1, 1, 'connection'], sys: ['/sys', 2, 1, 'connection'], dev: ['/dev', 3, 1, 'connection'], sched: ['Processes and memory', 1, 2, 'code'], model: ['List of devices', 2, 2, 'code'], drv: ['Drivers', 3, 2, 'code'], hw: ['Hardware', 3, 3, 'machines'] },
      links: ['you>proc', 'you>sys: read', 'you>dev', 'proc<>sched', 'sys<>model', 'dev<>drv', 'model<>drv', 'drv<>hw'],
    }, steps: [
      { title: 'You ask', body: 'You type `cat /proc/meminfo`. `cat` is a tiny program that opens a file and prints it. It has no idea that this file is special.', at: ['you', 'proc'] },
      { title: 'The kernel answers', body: 'There is no such file on any drive. The kernel notices that somebody reads it, counts its memory, and writes the lines on the spot.', technical: 'The request passes through the [[vfs|virtual file system]], which finds that `/proc` belongs to the proc file system. Its read function calls into memory management.', at: ['proc', 'sched'] },
      { title: 'One folder for each process', body: 'In `/proc` every running program has a folder named after its number. Inside are its command line, its open files and its memory.', technical: '`/proc/PID/status` is the readable summary, `maps` lists its memory areas, `fd` holds one link for each open file. `/proc/self` always points to the process that is reading.', at: ['proc', 'sched'] },
      { title: 'The devices as a tree', body: '`/sys` shows the same machine in another order: every device, every bus and every driver has a folder, and links show who belongs to whom.', technical: 'sysfs creates a directory for each object that the driver model registers. A file there usually holds a single value, such as the size of a drive or the state of a battery.', at: ['sys', 'model'] },
      { title: 'The devices themselves', body: '`/dev` is not about devices, it **is** the way to them. Reading from the file of a mouse gives you its movements.', technical: 'A device file contains only a type and two numbers. The major number selects the driver, the minor number tells that driver which of its devices is meant.', at: ['dev', 'drv', 'hw'] },
      { title: 'Writing works as well', body: 'Some files can be changed, and the kernel obeys at once. That takes administrator rights, and is a good reason to try it only on a machine you can lose.', technical: 'Files below `/proc/sys` are the settings of the running kernel. They return to their old values at the next start, unless a file in `/etc` sets them again.', at: ['proc', 'sys', 'model'] },
    ] },
    'Try it. These commands only read:',
    { type: 'code', language: 'bash', title: 'Four windows', code: '$ grep -E "MemTotal|MemAvailable" /proc/meminfo\nMemTotal:       16201388 kB\nMemAvailable:   11873204 kB\n$ cat /proc/self/comm\ncat\n$ cat /sys/class/net/eth0/mtu\n1500\n$ ls -l /dev/null\ncrw-rw-rw- 1 root root 1, 3 Dec 25 09:12 /dev/null', notes: [
      { line: 2, text: 'Example output. Your figures will differ, and differ again a second later.' },
      { line: 5, text: 'The process that reads its own name is `cat`, so the answer is “cat”.' },
      { line: 9, text: 'The `c` means a device that is read character by character. `1, 3` are the major and minor numbers, where a size would stand for an ordinary file.' },
    ] },
  ],
  deep: [
    ...simply(
      '**How do you get new programs?** Not by searching the web for an installer. A distribution has a store of tested **packages**, and one command fetches a program with everything it needs. The same command later updates all programs together, the kernel included.',
      '**Who starts all the background helpers?** The first program that the kernel starts. On most distributions it is called systemd. It reads a list of descriptions, one for each service, and starts what is needed in a sensible order. If a service falls over, it can start it again.',
      '**Can you change the kernel?** Yes, in two ways. Parts of it, called **modules**, can be added and removed while it runs, for example when you plug in a new device. And since all the source text is public, anybody can build a kernel of their own. Hardly anybody has to, but it is a wonderful way to see how it is made.',
    ),
    ...technically(
      '**Kernel and modules.** The kernel image contains what is needed to start. The rest lies as modules in `/lib/modules`, one folder for each version. When a device reports its numbers, the system finds the module whose table matches and loads it. `lsmod` lists the loaded ones. A module runs with all rights of the kernel, and has to fit its version exactly.',
      '**Building a kernel, in outline.** The kernel’s own guide does it in four steps. In a virtual machine, with about 12 GB free:',
      { type: 'code', language: 'bash', title: 'For a virtual machine only: your own kernel', code: 'git clone --depth 1 -b master \\\n  https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git ~/linux/\ncd ~/linux/\nyes "" | make localmodconfig\nmake -j $(nproc --all)\nsudo make modules_install install', notes: [
        { line: 1, text: 'Fetches the newest source only, without its history.' },
        { line: 4, text: 'Writes the file `.config`: thousands of questions, answered with “only what this machine uses right now”. That is why the build is short.' },
        { line: 5, text: 'Compiles C files to object files and links them, on all processor cores at once.' },
        { line: 6, text: 'Copies modules, kernel and boot entry into place. The old kernel stays in the menu, which is your way back. With secure boot, an unsigned kernel will not start.' },
      ] },
      '**One tree out of many file systems.** `findmnt` shows what is mounted where. A drive partition, a memory-only folder such as `/run`, a network share and `/proc` are all file systems, and all sit behind the same functions: open, read, write, close.',
      '**Shared libraries.** Nearly every program uses the C library, which turns `printf` or `fopen` into [[system-call|system calls]]. It is not part of the kernel. Android and Alpine Linux use another one than Debian, which is why a program built for one may not run on the other, although the kernel would accept it.',
      '**How much waiting does the cache save?** The kernel keeps file contents in otherwise unused RAM, the **page cache**. The average time for a read then depends on how often it is lucky:',
      { type: 'formula', tex: 't = h\\,t_{ram} + (1-h)\\,t_{drive}', inputs: [
        { symbol: 'h', name: 'share found in the page cache', unit: '', min: 0, max: 0.999, value: 0.9, step: 0.001 },
        { symbol: 't_ram', name: 'time to copy 4 KB from RAM', unit: 's', min: 2e-7, max: 2e-6, value: 5e-7, log: true },
        { symbol: 't_drive', name: 'time to read 4 KB from the drive', unit: 's', min: 5e-5, max: 1.5e-2, value: 1e-4, log: true },
      ], result: { symbol: 't', name: 'average time of a read', unit: 's', of: (v) => v.h * v.t_ram + (1 - v.h) * v.t_drive }, say: (v, t) => `${Math.round(v.t_drive / t)} times faster than without the cache. ${v.t_drive > 5e-3 ? 'With a hard disk, even a few misses decide everything.' : 'The starting values resemble a solid-state drive.'} This is why Linux seems to have so little free memory: it lends it to the cache, and takes it back when programs need it.` },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Server', body: 'No screen and no desktop, only a kernel, some services and a network. Updates come from the package store, and logs tell what happened at night.', to: '/how-things-work/rack-server' },
      { title: 'Raspberry Pi', body: 'A complete distribution on a memory card. If you ruin it, write the card again. There is no better place to learn.', to: '/how-things-work/single-board-computer' },
      { title: 'Router', body: 'Linux with one small box of tools instead of hundreds of programs, in a few megabytes of flash.', to: '/how-things-work/wifi-router' },
      { title: 'Android', body: 'The same kernel, and almost nothing else from this page. It has its own libraries, its own first program and its own idea of users.', to: '/learn/android-internals' },
      { title: 'Containers', body: 'A container shares the kernel and brings its own files. That is why a Debian container runs on a Fedora machine.', to: '/learn/containers' },
    ] },
    'A case study takes a whole system apart in the same order, with evidence for each statement: [[kernel]], libraries, services, packages. You find it under “How things work”.',
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts of a Linux distribution from the kernel at the bottom to desktop and tools at the top.',
      nodes: { tools: ['Shell and tools', 0, 0, 'code'], apps: ['Desktop or server programs', 1, 0, 'machines'], pkg: ['Package system', 2, 0, 'code'], systemd: ['First process: systemd', 0, 2, 'code'], services: ['Services', 1, 1, 'code'], log: ['Journal', 2, 1, 'connection'], libc: ['Libraries', 1, 2, 'code'], modules: ['Modules', 2, 3, 'code'], kernel: ['Kernel', 1, 3, 'code'] },
      links: ['kernel>systemd: starts', 'systemd>services', 'services>log', 'services>libc', 'libc>kernel: system calls', 'modules>kernel', 'pkg>apps: installs', 'apps<>services', 'tools>apps'],
    }, components: [
      { id: 'kernel', name: 'Kernel', purpose: 'Shares the machine out and keeps programs apart.', how: 'One program with all rights, reached only through system calls, interrupts and exceptions.', technical: 'Monolithic with loadable modules. `uname -r` prints its version.', inputs: 'Requests from programs, signals from devices', outputs: 'Processes, files, network', connects: 'Hardware and libraries', common: 'The same source for a watch and a supercomputer', topic: 'kernel-architecture' },
      { id: 'modules', name: 'Modules', purpose: 'Add abilities while the kernel runs.', how: 'Mostly drivers and file systems. They are loaded when a device or a drive needs them.', inputs: 'A device that was found', outputs: 'A driver inside the kernel', connects: 'The kernel', common: 'From dozens to a few hundred', topic: 'device-drivers' },
      { id: 'libc', name: 'Libraries', purpose: 'Give programs ready-made functions.', how: 'Many programs use the same copy in memory. An update of the library repairs all of them.', technical: 'The C library, glibc or musl, contains the wrappers for system calls.', inputs: 'Function calls', outputs: 'System calls', connects: 'Programs and kernel', topic: 'system-calls' },
      { id: 'systemd', name: 'First process: systemd', purpose: 'Starts, watches and stops everything else.', how: 'It reads descriptions called **units**, works out what depends on what, and starts as much as possible at the same time.', technical: 'Eleven types of unit: services, sockets, timers, mounts and others. Each service gets its own control group, so that all of its processes can be found, limited and ended together.', inputs: 'Unit files', outputs: 'Running services', connects: 'Kernel and services', common: 'Most distributions. A few use something simpler', topic: 'os-startup' },
      { id: 'services', name: 'Services', purpose: 'Work in the background.', how: 'Network, sound, printing, remote access, web server. Each is a process or a few, without a window.', technical: '`systemctl status ssh` shows state, processes and the last lines of the log. It only reads.', inputs: 'Settings in `/etc`', outputs: 'Something other programs can use', connects: 'systemd, programs, journal', topic: 'process-management' },
      { id: 'log', name: 'Journal', purpose: 'Remembers what happened.', how: 'Services and the kernel write messages, and each is stored with time and sender.', technical: '`journalctl -u ssh --since today` reads only one service. Older programs also write text files below `/var/log`.', inputs: 'Messages', outputs: 'Answers to “since when?”', connects: 'Services and you', topic: 'linux-terminal' },
      { id: 'pkg', name: 'Package system', purpose: 'Installs, updates and removes software completely.', how: 'A package lists its files and what it needs. The tool fetches the rest, checks signatures, and remembers every file it placed.', technical: 'Debian and Ubuntu use `apt`, Fedora uses `dnf`, Alpine uses `apk`. `dpkg -S /usr/bin/env` or `rpm -qf /usr/bin/env` says which package owns a file.', inputs: 'Signed packages', outputs: 'Programs that fit together', connects: 'The distribution’s store', topic: 'linux-terminal' },
      { id: 'apps', name: 'Desktop or server programs', purpose: 'What you wanted the computer for.', how: 'Even the desktop is a set of ordinary programs. If it crashes, the system below goes on.', inputs: 'You, or the network', outputs: 'Work done', connects: 'Services and libraries', topic: 'app-to-hardware' },
      { id: 'tools', name: 'Shell and tools', purpose: 'Look at and change the system with words.', how: 'Small programs that each do one thing and can be joined.', inputs: 'Your commands', outputs: 'Text', connects: 'Everything, mostly through `/proc` and `/sys`', common: 'bash, zsh and the tools of the next lesson', topic: 'linux-terminal' },
    ] },
  ],
  system: [
    '**Networking** shows how the parts work together. A network card has a driver in the kernel. Above it, the kernel itself speaks Ethernet, IP and TCP. A program sees none of that: it opens a **socket**, which behaves like a file, and reads and writes.',
    { type: 'mermaid', label: 'The path of a web request through a Linux system: program, socket, TCP, IP, driver, network card, with a service that sets addresses.', caption: 'Data takes the path through the kernel. The network service only sets it up.', code: `flowchart TB
  P["Program<br/>opens a socket"] --> T["TCP: order,<br/>repeat what is lost"]
  T --> R["IP: which way?<br/>routing table, firewall"]
  R --> D["Driver"]
  D --> N["Network card"]
  S["Network service<br/>addresses, Wi-Fi"] -.->|sets up| R` },
    ...technically('`ip address` and `ip route` show what is set, and `ss -t` lists connections. All three ask the kernel through a special socket called netlink, and only read. Firewall rules sit in the same path, in a part of the kernel called nftables.'),
    'The start of all this is told in the lesson on how a computer boots: the firmware starts the bootloader, the bootloader the kernel, the kernel the first process, and the first process everything you see.',
  ],
  security: [
    '**Users and groups** are the oldest protection. The kernel knows only numbers: each person has one, and so does each service. Every file belongs to one user and one group, and carries three sets of rights: for its owner, for its group, and for everybody else.',
    { type: 'concepts', items: [
      { name: 'Root', body: 'User number 0 passes nearly every check. Work as an ordinary user, and borrow these rights for single commands with `sudo`.' },
      { name: 'Services with their own user', body: 'A web server that runs as its own user can read its web pages, but not your letters. If it is taken over, the damage is limited.' },
      { name: 'Capabilities', body: 'The power of root is divided into pieces. A program that only needs to open a low network port can get that one piece.' },
      { name: 'Stricter rules', body: 'SELinux and AppArmor add rules that even root has to follow: this service may touch these files and nothing else.' },
      { name: 'Updates', body: 'One command updates everything from signed packages. It is the most effective protection on this list.' },
    ] },
    ...technically('A process carries its identity with it: `grep -E "Uid|Gid|CapEff" /proc/self/status` prints user, group and effective capabilities. For an ordinary user, the last line is all zeros. [[namespace|Namespaces]] go a step further and change what a process can **see**. Containers are built from them.'),
  ],
  takeaways: [
    'Linux is a kernel. A distribution adds libraries, services, tools and packages, and makes a system out of it.',
    'Folders are sorted by purpose: settings in /etc, people in /home, growing things in /var.',
    '/proc, /sys and /dev are windows into the running kernel, not files on a drive.',
    'systemd starts and watches services, and the journal remembers what they said.',
    'Work as an ordinary user. Root is for single commands, and experiments belong in a virtual machine.',
  ],
  check: { questions: [
    ask('distro', 'choice', 'Two computers run Debian and Fedora. What do they have in common?',
      right('The Linux kernel and many of the same programs, put together differently', 'Versions, package system and default settings differ, and so do the people who maintain them.'),
      wrong('Nothing, they are different operating systems', 'They feel different, but share the kernel, and most programs run on both once they are built for them.'),
      wrong('Everything, only the colours differ', 'Package formats, update rhythm and many choices are different.')),
    ask('proc', 'concept', 'You read /proc/meminfo twice, and get different numbers, although nobody edited the file. Why?',
      wrong('The drive is failing', 'The file is not on a drive.'),
      right('The kernel writes its content anew each time somebody reads it', 'It is a view of the kernel’s own books at this moment.'),
      wrong('Another program keeps saving it', 'No program writes it. The answer comes from the kernel itself.')),
    ask('full', 'scenario', 'A server reports that its drive is full. Users say that they have stored nothing new. Where do you look first?',
      wrong('/etc, because settings grow', 'Settings are small text files. They hardly ever grow.'),
      wrong('/proc, because it contains large files', 'Its files look large or empty, but take no room on the drive at all.'),
      right('/var, because logs, databases and queues live there', 'It is the place for things that grow by themselves. A service that writes thousands of error messages can fill a drive overnight.')),
    ponder('files', 'concept', 'What is the advantage of showing devices and kernel data as files, instead of inventing special commands for each?', 'Every tool that can read text can then read the kernel: searching, filtering and comparing need nothing new. Programs in any language can use it without a library. Permissions work in the same way as for other files. And a human can look at it with the simplest command there is. The price is that programs have to take text apart again, and that not everything fits the idea well: a network connection or a graphics card needs more than read and write.'),
    ponder('explore', 'practice', 'On a Linux system, or a virtual machine, find out in five minutes: the kernel version, the name of the distribution, how long it has been running, and the name of process number 1.', 'Kernel: `uname -r`. Distribution: `cat /etc/os-release`. Running time: `uptime`, which reads /proc/uptime. First process: `cat /proc/1/comm`, usually “systemd”. In a container the last answer is something else, often the name of the application, because a container has its own process number 1. All four commands only read.'),
  ] },
  related: [
    { label: 'Linux tools, and what they do inside', to: '/learn/linux-tools', why: 'Thirteen commands that read what this lesson describes.' },
    { label: 'Inspect Linux processes', to: '/systems/projects/inspect-processes', why: 'Follow one program through /proc.' },
    { label: 'A Linux system', to: '/how-things-work/case-studies/linux-system', why: 'A distribution, taken apart with sources.' },
    { label: 'Embedded Linux', to: '/learn/embedded-linux', why: 'The same parts, chosen one by one for a small device.' },
  ],
  references: [
    cite('manHier', 'What belongs into which folder.'),
    cite('kernelProc', 'The /proc file system and the folder of each process.'),
    cite('kernelSysfs', 'One directory for each kernel object.'),
    cite('kernelLkmpg', 'Major and minor numbers of device files, and modules.'),
    cite('manSystemd', 'Units and their eleven types.'),
    cite('manCapabilities', 'Privileged and unprivileged processes, and the division of root’s power.'),
    cite('kernelBuild', 'The steps of building a kernel, and the room it needs.'),
    cite('manJournalctl', 'Reading the journal by service and time.'),
  ],
} satisfies Lesson
