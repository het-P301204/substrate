import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'how-a-computer-boots',
  intro: {
    what: 'Booting is what happens between pressing the power button and seeing something useful. A series of programs start one another, each a little more capable than the last, until the operating system is in charge.',
    why: 'When the power comes on, RAM is empty and the processor knows nothing. The operating system is on the drive, but reading a drive takes a program, and there is no program running yet.',
    problem: 'It is the problem of lifting yourself up by your own bootstraps, which is where the word comes from. The answer is to begin with something tiny and permanent that needs nothing, and let it fetch the next thing.',
    where: 'In every computer, phone, television, router and car. A microcontroller does it in milliseconds, and a large server may take several minutes.',
    engineer: 'When a machine will not start, knowing the stages tells you where to look. They also matter for security, because whoever controls an early stage controls everything after it.',
  },
  simple: [
    { type: 'statement', text: 'A caretaker opens a theatre in the morning. The first person in has only a key and a torch.' },
    'The caretaker finds the light switch by memory, because it is always in the same place. With the lights on, they can check that the building is safe: no water on the floor, the heating works. Then they open the door for the **stage manager**, who knows where the scenery is kept and starts putting it up. When the stage is ready, the **director** arrives, and from then on the director decides everything.',
    'A computer starts in the same way. The caretaker is a small program that is built into the machine, called **firmware**. The stage manager is the **[[bootloader]]**. The director is the **operating system**, or more exactly its core, the [[kernel]].',
    'Each one knows just enough to do its job and to let the next one in. And notice that the caretaker has to be there **before** anything else, in a place that never changes. That is why firmware lives in a chip of its own and not on the drive.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Firmware', body: 'The program stored on the main board that runs first. On most PCs it follows a standard called [[uefi|UEFI]], and older ones had a BIOS.', term: 'firmware' },
      { name: 'Reset', body: 'The moment when the processor forgets everything and starts from one fixed address.' },
      { name: 'Self-test', body: 'A quick check that the processor, memory and other essentials respond.' },
      { name: 'Bootloader', body: 'A small program on the drive that finds the operating system and loads it into RAM.', term: 'bootloader' },
      { name: 'Kernel', body: 'The core of the operating system. Once it runs, it manages everything else.', term: 'kernel' },
      { name: 'First process', body: 'The first ordinary program that the kernel starts. It starts all the others.' },
    ] },
    'There is a pattern here that turns up all over engineering. Each stage has a **smaller job and fewer needs** than the next. The first needs no RAM and no drive. The last needs everything, and by then everything is ready.',
  ],
  inside: [
    { type: 'walk', title: 'From button to login', diagram: {
      label: 'Power, processor, firmware chip, memory, drive with a bootloader and kernel, and finally services and the login screen.',
      nodes: { power: ['Power supply', 0, 0, 'matter'], cpu: ['Processor', 1, 0, 'logic'], firmware: ['Firmware chip', 2, 0, 'code'], ram: ['RAM', 1, 1, 'connection'], drive: ['Drive', 2, 1, 'connection'], loader: ['Bootloader', 2, 2, 'code'], kernel: ['Kernel', 1, 2, 'code'], init: ['First process', 0, 2, 'code'], login: ['Login screen', 0, 1, 'machines'] },
      links: ['power>cpu: steady', 'firmware>cpu: first code', 'cpu<>ram', 'drive>loader', 'loader>kernel: starts', 'kernel>init', 'init>login'],
    }, steps: [
      { title: 'Power settles', body: 'You press the button. The power supply starts and waits until its voltages are steady. Only then does it let the processor go.', technical: 'A “power good” signal is held back until the rails are within tolerance. On a laptop, a small microcontroller called the embedded controller manages this, and it was awake all along.', at: ['power', 'cpu'] },
      { title: 'The first instruction', body: 'The processor always begins at the same address. The board is wired so that this address leads to the firmware chip.', technical: 'An x86 processor fetches its first instruction from physical address 0xFFFFFFF0, 16 bytes below the top of the 4 GB range, where the firmware is mapped.', at: ['cpu', 'firmware'] },
      { title: 'Wake the memory', body: 'RAM does not work by itself. The firmware has to find out which modules are fitted and tune the connection to them. Until then, it makes do with a small space inside the processor.', technical: 'Cache is used as temporary RAM while the memory controller is “trained”: it adjusts timing for each data line until reads are reliable. After a hardware change this can take many seconds.', at: ['cpu', 'firmware', 'ram'] },
      { title: 'Check and prepare', body: 'The firmware looks for a screen, a keyboard and drives, and wakes each one. If something essential is missing, it says so with beeps, lights or a message.', technical: 'This is the power-on self-test, followed by enumerating devices on PCI Express and USB.', at: ['firmware', 'cpu', 'drive'] },
      { title: 'Find something to start', body: 'The firmware has a list: try this drive first, then that one. It loads the bootloader from the first that works.', technical: 'UEFI reads a file from the EFI system partition, a small area with a simple file system. If secure boot is on, it checks the file’s signature first.', at: ['firmware', 'drive', 'loader'] },
      { title: 'Load the kernel', body: 'The bootloader copies the kernel into RAM, hands it some notes about the machine, and jumps to it. The bootloader’s job is over.', technical: 'On Linux, it passes a command line and an [[initramfs|initial RAM file system]] with the drivers needed to reach the real disk.', at: ['loader', 'kernel', 'ram'] },
      { title: 'The kernel takes over', body: 'It sets up memory protection, starts the other processor cores, finds its drivers, and starts the very first ordinary program.', technical: 'It builds page tables, installs interrupt handlers, initialises the scheduler, mounts the root file system and starts process number 1.', at: ['kernel', 'init'] },
      { title: 'Services, then you', body: 'The first program starts all the rest: network, sound, screen. When enough of it is ready, you see the login screen. Some things quietly continue in the background.', technical: 'On most Linux systems this is systemd, which starts units in parallel, following their dependencies.', at: ['init', 'login'] },
    ] },
  ],
  deep: [
    ...simply(
      'Why was starting so slow on old computers and so quick on new ones? Mostly the drive. Starting up means reading thousands of small files. An old hard disk had to move a mechanical arm for each one. A solid-state drive has nothing to move.',
      'And sometimes your computer is not really starting at all. **Sleep** keeps the RAM powered, so waking is instant. Some systems also save a copy of the kernel’s memory to the drive when you shut down, and read it back next time. That is why “restart” can fix problems that “shut down” does not: it really does begin from nothing.',
      { type: 'expand', title: 'Is it the same on a phone?', text: 'The idea is the same, and the names differ. The first code is built into the main chip itself and can never be changed. It checks the next stage, which checks the next, up to the kernel and the system. If a check fails, the phone refuses to start or shows a warning.' },
    ),
    ...technically(
      'Start-up time is a sum of stages, and measuring them beats guessing. On a Linux system:',
      { type: 'code', language: 'bash', title: 'Where did the time go?', code: '$ systemd-analyze\nStartup finished in 6.1s (firmware) + 1.4s (loader)\n  + 2.0s (kernel) + 5.2s (userspace) = 14.7s\n\n$ systemd-analyze blame | head -3\n3.1s NetworkManager-wait-online.service\n1.2s apt-daily.service\n0.6s dev-nvme0n1p2.device', notes: [
        { line: 2, text: 'Example figures. Each stage is reported separately, so you can see which one to work on.' },
        { line: 3, text: 'Here firmware and services are the largest. A faster kernel would barely be noticed.' },
        { line: 6, text: 'This service waits until the network is up. If nothing at start-up needs the network, it can be switched off.' },
      ] },
      'Because services start in parallel, the total is not the sum of their times but the length of the longest chain of dependencies. That is the same reasoning as the longest path through a logic circuit.',
      { type: 'formula', tex: 't = N\\left(t_{seek} + \\frac{s}{B}\\right)', inputs: [
        { symbol: 'N', name: 'separate pieces to read', unit: '', min: 1000, max: 50000, value: 10000, log: true },
        { symbol: 't_seek', name: 'time to find each piece', unit: 's', min: 2e-5, max: 2e-2, value: 1e-2, log: true },
        { symbol: 's', name: 'size of each piece', unit: 'B', min: 4e3, max: 1e6, value: 3e4, log: true },
        { symbol: 'B', name: 'reading speed', unit: 'B/s', min: 1e8, max: 7e9, value: 1.5e8, log: true },
      ], result: { symbol: 't', name: 'time to read them all, one by one', unit: 's', of: (v) => v.N * (v.t_seek + v.s / v.B) }, say: (v) => `${Math.round((100 * v.t_seek) / (v.t_seek + v.s / v.B))}% of that is spent finding things. The starting values resemble a hard disk. Set the finding time to 80 µs and the speed to 3 GB/s for a solid-state drive.` },
      '**Secure boot** turns the chain of handovers into a chain of checks. The firmware holds public keys and verifies the signature of the bootloader, which verifies the kernel, and so on. **Measured boot** adds evidence: each stage records a hash of the next in a security chip, the Trusted Platform Module (TPM), so that a key can be released only if everything was as expected.',
    ),
    { type: 'compare', id: 'hdd-ssd' },
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Laptop', body: 'Its firmware also decides what happens when you open the lid, how the battery charges, and whether an unknown USB stick may start the machine.', to: '/how-things-work/laptop' },
      { title: 'Smartphone', body: 'Many Android phones keep two copies of the system. An update is written to the copy that is not in use, and the phone switches over at the next start. If the new one fails, it goes back.', to: '/how-things-work/smartphone' },
      { title: 'Smart TV', body: 'It often looks off while it is only asleep, because starting from nothing would take too long for someone who wants the news.', to: '/how-things-work/smart-tv' },
      { title: 'Server', body: 'Many have a second tiny computer on the board that is always on. An administrator can use it to start, stop and repair the server from another continent.' },
      { title: 'Car', body: 'Some things must work within moments of switching on, such as the reversing camera. They start first, on their own small systems, while the entertainment screen takes its time.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The programs that take part in starting a PC, and where each of them is stored.',
      nodes: { rom: ['Firmware', 0, 0, 'code'], settings: ['Settings and keys', 0, 1, 'connection'], esp: ['Boot partition', 1, 0, 'connection'], loader: ['Bootloader', 1, 1, 'code'], kernel: ['Kernel', 2, 1, 'code'], initrd: ['Starter kit', 2, 0, 'code'], init: ['First process', 2, 2, 'code'], services: ['Services', 1, 2, 'code'] },
      links: ['settings>rom', 'rom>esp', 'esp>loader', 'loader>kernel', 'initrd>kernel', 'kernel>init', 'init>services'],
    }, components: [
      { id: 'rom', name: 'Firmware', purpose: 'Runs first and prepares the machine.', how: 'Stored in a chip on the main board, so it is there even with no drive fitted.', technical: 'UEFI firmware runs in phases: security, early initialisation, driver execution, and boot device selection. It sits in a flash chip of 16 to 32 MB connected by SPI.', inputs: 'Power', outputs: 'Working RAM and devices, and a running bootloader', connects: 'Every device on the board', common: 'UEFI on PCs, a boot ROM on phones', topic: 'bios-uefi' },
      { id: 'settings', name: 'Settings and keys', purpose: 'Remember your choices.', how: 'Which drive to try first, the fan profile, the password, and whose signatures to trust.', technical: 'UEFI variables in the same flash chip. The secure boot databases list the keys that are allowed and those that have been revoked.', inputs: 'Your changes in the setup screen', outputs: 'Decisions for the firmware', connects: 'The firmware', common: 'Reached by pressing a key at start-up', topic: 'bios-uefi' },
      { id: 'esp', name: 'Boot partition', purpose: 'A place both sides can read.', how: 'A small part of the drive in a simple format that the firmware understands.', technical: 'The EFI system partition, formatted as FAT. Bootloaders are ordinary files in it.', inputs: 'Files written by the operating system', outputs: 'The bootloader', connects: 'Firmware and bootloader', common: '100 to 500 MB', topic: 'file-systems' },
      { id: 'loader', name: 'Bootloader', purpose: 'Finds and starts the operating system.', how: 'Shows a menu if there are several systems. Loads the kernel into RAM and jumps to it.', inputs: 'A configuration file', outputs: 'A running kernel', connects: 'Boot partition and kernel', common: 'Windows Boot Manager, GRUB, systemd-boot', topic: 'bootloaders' },
      { id: 'initrd', name: 'Starter kit', purpose: 'What the kernel needs before it can reach the real drive.', how: 'If the drive is encrypted, the program that asks for your password cannot be on that drive. It is in here.', technical: 'An initramfs: a compressed archive unpacked into RAM, with drivers and a small script or program.', inputs: 'Built when the system is updated', outputs: 'Access to the real file system', connects: 'The kernel', common: 'Linux. Windows loads its boot drivers in a similar way', topic: 'os-startup' },
      { id: 'kernel', name: 'Kernel', purpose: 'Takes charge.', how: 'Sets up the rules that every other program has to live by.', inputs: 'Notes from the bootloader', outputs: 'Memory, processes, files and devices for everyone', connects: 'All hardware and all programs', common: 'Linux, Windows NT, XNU on Apple devices', topic: 'kernel-architecture' },
      { id: 'init', name: 'First process', purpose: 'Starts all other programs.', how: 'Works through a list, starting whatever can start at the same time.', technical: 'Process number 1. If it ever stops, a Linux kernel stops too.', inputs: 'A list of services', outputs: 'Running services', connects: 'The kernel and the services', common: 'systemd, launchd, the Session Manager on Windows', topic: 'os-startup' },
      { id: 'services', name: 'Services', purpose: 'The background helpers.', how: 'Network, sound, printing, updates, and the login screen itself.', inputs: 'Instructions from the first process', outputs: 'A system you can use', connects: 'You', common: 'From dozens to hundreds', topic: 'process-management' },
    ] },
  ],
  system: [
    'Starting up touches almost every part of a computer in turn, which makes it a good map of how they depend on one another.',
    { type: 'mermaid', label: 'A flowchart of the boot stages with a check before each handover, and a recovery path if a check fails.', caption: 'With secure boot, each stage checks the next before letting go. The weakest check decides how strong the chain is.', code: `flowchart TB
  A["Firmware<br/>built into the board"] --> C1{"Signature valid?"}
  C1 -->|yes| B["Bootloader"]
  C1 -->|no| X["Stop, or start recovery"]
  B --> C2{"Signature valid?"}
  C2 -->|yes| K["Kernel"]
  C2 -->|no| X
  K --> I["First process,<br/>services, login"]` },
    'The [[cache]] stands in for RAM at first. The firmware prepares the [[bus|buses]]. The drive supplies the kernel. The kernel sets up memory and [[interrupt|interrupts]]. Only then can the network, and with it the rest of the world, come in.',
  ],
  security: [
    'Whatever runs first can lie to everything that runs later. That makes the first moments of a computer’s day the most sensitive.',
    { type: 'concepts', items: [
      { name: 'Hidden below the system', body: 'Harmful code in the firmware survives a new drive and a fresh installation, and the operating system cannot see it. Install firmware updates from the maker, and only from there.' },
      { name: 'Starting something else', body: 'With a machine in hand, someone could start it from their own USB stick and read the drive. Disk encryption makes what they find useless.' },
      { name: 'Checking each step', body: '[[secure-boot|Secure boot]] refuses to run software without a valid signature. It rests on a [[root-of-trust]] that cannot be changed.' },
      { name: 'Broken updates', body: 'Losing power halfway through a firmware update could leave a machine that never starts again. Good designs keep a second copy to fall back on.' },
    ] },
    ...technically('NIST’s guidelines for platform firmware describe three duties: **protect** firmware from unauthorised change, **detect** when it has been corrupted, and **recover** to a known good state. Many boards now contain a separate security chip that checks the main firmware before the processor is even released from reset.'),
  ],
  takeaways: [
    'Booting is a relay. Each program starts the next, and each is more capable than the last.',
    'The first code lives in a chip on the board, because RAM is empty and the drive cannot be read yet.',
    'The order is: power, firmware, bootloader, kernel, first process, services.',
    'Solid-state drives made starting fast, because nothing has to move to find thousands of small files.',
    'Whoever controls an early stage controls the later ones, so each stage should check the next.',
  ],
  check: { questions: [
    ask('why-firmware', 'choice', 'Why can the operating system not simply start by itself?',
      wrong('It is too large to run', 'It runs perfectly well once it is in RAM. The question is how it gets there.'),
      right('It is on the drive, and something has to run first to read the drive', 'That something is firmware, stored in a chip that the processor can reach at once.'),
      wrong('The processor needs to be warmed up', 'It works from the first instant that its power is steady.')),
    ask('order', 'choice', 'Which order is right?',
      right('Firmware, bootloader, kernel, first process', 'Each one loads and starts the next.'),
      wrong('Bootloader, firmware, first process, kernel', 'The bootloader is on the drive, and only firmware can read it at that point.'),
      wrong('Kernel, firmware, bootloader, first process', 'The kernel arrives late. Everything before it exists to get it into RAM.')),
    ask('stuck', 'scenario', 'A PC shows the maker’s logo, and then “no bootable device found”. Which stage has failed?',
      wrong('The power supply', 'The machine is running and drawing on the screen, so power is fine.'),
      wrong('The kernel', 'It has not been loaded yet. The firmware could not find a bootloader.'),
      right('The firmware found no bootloader', 'Check that the drive is connected and seen by the firmware, that the order of drives is right, and that no empty USB stick is plugged in.')),
    ponder('restart', 'concept', 'Why does turning a device off and on again so often fix it?', 'Over days of running, programs collect small mistakes: memory that was never given back, a connection stuck halfway, two parts that disagree about the state of something. Restarting empties RAM and goes through the same well-tested sequence every time. The device ends up in a known, clean state. The mistake in the program is still there, so it may come back.'),
    ponder('time-it', 'practice', 'Time your own computer from the button to the login screen, and note what you see on the way. Which stages can you recognise?', 'Typically: a blank screen while power settles and memory is prepared, a maker’s logo while the firmware works, a spinner or text while the bootloader and kernel load, then the login screen. On Windows, the start-up tab in the task manager shows how long the firmware took, as “last BIOS time”.'),
  ] },
  related: [
    { label: 'Motherboard explorer', to: '/lab/motherboard', why: 'Find the parts that wake up in this lesson.' },
    { label: 'Desktop PC', to: '/how-things-work/desktop-pc', why: 'Press the power button and follow the first seconds.' },
  ],
  references: [
    cite('intelSdm', 'The address of the first instruction on x86 processors.'),
    cite('uefi', 'The standard that PC firmware follows.'),
    cite('linuxBoot', 'What a bootloader hands to the Linux kernel.'),
    cite('systemdBoot', 'How services start after the kernel.'),
    cite('msSecureBoot', 'How secure boot checks signatures on Windows PCs.'),
    cite('verifiedBoot', 'The same idea on Android phones.'),
    cite('nist193', 'Protect, detect and recover, as duties for firmware.'),
  ],
} satisfies Lesson
