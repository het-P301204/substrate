import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'uefi-and-bootloaders',
  intro: {
    what: '**UEFI** is the standard that the [[firmware]] of nearly every PC follows. It says how the firmware prepares the machine, where on a drive it looks for something to start, and how it checks that this is genuine. A **[[bootloader]]** is the small program it finds there.',
    why: 'The firmware is made by the maker of the board, the operating system by somebody else, and the drive is formatted by a third. Without an agreement between them, no computer would start.',
    problem: 'The firmware has to find one particular file on a drive it has never seen, written by a system it does not know. And it should notice if that file has been exchanged by someone with bad intentions.',
    where: 'In desktop PCs, laptops and servers with x86-64 or Arm processors. Phones and small boards follow the same idea with other rules.',
    engineer: 'You will be able to repair a computer that says “no bootable device”, install two systems side by side, and understand what secure boot does and does not promise.',
  },
  simple: [
    { type: 'statement', text: 'A new caretaker comes to an unknown house at dawn. Somewhere in it sleeps the director, who has to be woken. But in which room?' },
    'In the old days there was a crude rule. The caretaker opened the front door, read the **first line of the first page** of whatever lay there, and did what it said. If somebody had swapped the page, bad luck. That was the **BIOS**.',
    'The new rule is far better. Every house has a small **porter’s lodge** right behind the door, furnished the same way everywhere. In it lies a list with names: “the director is in room 12, and this is her photo”. The caretaker reads the list, compares the photo, and only then knocks.',
    'The lodge is a small partition on the drive, the **EFI system partition**. The list is kept by the firmware, in entries such as “Windows” or “Ubuntu”. And the photo is a digital signature. If it does not fit, the door stays shut. This check is called **secure boot**.',
    'The first one to be woken is often not the director at all, but an assistant who asks: “Which director today?” That is the bootloader’s menu, which you see if two systems live on one computer.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'BIOS and UEFI', body: 'The old and the new kind of PC firmware. Many people still say BIOS and mean UEFI.', term: 'uefi' },
      { name: 'Partition', body: 'A section of a drive that is treated like a drive of its own.' },
      { name: 'MBR and GPT', body: 'Two ways of writing down where the partitions are. MBR is from 1983, GPT belongs to UEFI.' },
      { name: 'EFI system partition', body: 'A small partition in the simple FAT format, which every firmware can read. Bootloaders are ordinary files in it.' },
      { name: 'Boot entry', body: 'A line in the memory of the firmware: a name, a partition, and the path to a file.' },
      { name: 'Bootloader', body: 'The program that loads the kernel, with everything it needs at the start.', term: 'bootloader' },
    ] },
    'A drive for a PC with Windows typically has four partitions: the EFI system partition with about 100 megabytes, a tiny reserved one, the large one with system and files, and a small one with tools for repair. Linux often adds a partition for `/boot` with its [[kernel|kernels]]. Such **boot partitions** exist for one reason: at this early moment, only simple things can be read.',
    { type: 'table', id: 'firmware-kinds' },
  ],
  inside: [
    { type: 'walk', title: 'From the firmware to a kernel', diagram: {
      label: 'Firmware phases, stored settings with boot entries and keys, the partition table, the EFI system partition with a bootloader, a configuration, and the kernel with its starter kit.',
      nodes: { early: ['Early phases', 0, 0, 'code'], drivers: ['Drivers and POST', 1, 0, 'code'], manager: ['Boot manager', 2, 0, 'code'], store: ['Entries and keys', 3, 0, 'connection'], gpt: ['Partition table', 1, 1, 'connection'], esp: ['EFI system partition', 2, 1, 'connection'], loader: ['Bootloader', 3, 1, 'code'], kernel: ['Kernel', 3, 2, 'code'] },
      links: ['early>drivers', 'drivers>manager', 'manager<>store', 'drivers>gpt: read', 'gpt>esp: where?', 'manager>esp: path', 'esp>loader: check, start', 'loader>kernel: load, jump'],
    }, steps: [
      { title: 'Work without memory', body: 'The first few kilobytes of the firmware run although no memory is ready yet. They check the rest of the firmware, and then wake the memory.', technical: 'The phases are called SEC (security), PEI (before the drivers) and, with memory available, DXE (driver execution).', at: ['early'] },
      { title: 'Load drivers, test the parts', body: 'Now the firmware loads small drivers of its own: for the screen, the keyboard, USB, drives. It tests the most important parts on the way. This is the power-on self-test (POST).', technical: 'In DXE, dozens of modules register services that others can find and use. Cards in slots can bring their own drivers, and these are checked as well.', at: ['drivers'] },
      { title: 'Read the list', body: 'The boot manager reads its entries and their order. Unless you press the key for the menu, it takes the first.', technical: 'The variables `Boot0000`, `Boot0001` and so on hold the entries, and `BootOrder` their sequence. They are kept in the flash chip of the board.', at: ['manager', 'store'] },
      { title: 'Find the partition', body: 'The entry names a partition by its number, which is unique in the whole world. So it does not matter into which socket the drive is plugged.', technical: 'A 128-bit GUID from the partition table. For a new drive or a USB stick there is no entry. Then the firmware looks for a file with a fixed name: `\\EFI\\BOOT\\BOOTX64.EFI`.', at: ['gpt', 'esp'] },
      { title: 'Check and start the file', body: 'The bootloader is loaded. If secure boot is on, its signature is checked first. Then it gets the processor.', technical: 'An EFI file is a program in the same format as Windows programs. It is called with a table of services: read files, draw on the screen, get memory.', at: ['esp', 'loader', 'store'] },
      { title: 'Load the kernel', body: 'The bootloader shows its menu, if there is one, loads the chosen kernel into memory, and hands it a few notes. Then it says goodbye to the firmware.', technical: 'The call is `ExitBootServices`. From then on, memory and devices belong to the kernel. Only a few runtime services of the firmware remain, such as reading the clock and changing variables.', at: ['loader', 'kernel'] },
    ] },
    'Bootloaders come in small and large. **systemd-boot** only shows a list of what lies in the EFI system partition. **GRUB** can read many file systems, has a language of its own, and is loaded in stages. **Windows Boot Manager** reads a small database, the boot configuration data, and starts the Windows loader from the system partition.',
  ],
  deep: [
    ...simply(
      'If a computer says that it finds nothing to start, the system on the drive is usually still intact. Only the way to it is lost. Perhaps the entry in the firmware was deleted, for example by a firmware update or by another system. Perhaps the drive has dropped out of the list, or the file in the EFI system partition is damaged. Repair programs write the file and the entry anew, and nothing of your data is touched.',
      'Do not delete the small partitions on a drive because they look useless. Without the 100 megabytes of the EFI system partition, the other thousand gigabytes do not start.',
      'And what does the firmware menu offer that you can use? The order of drives, a password, the switch for secure boot, the switch for virtual machines, and the behaviour of fans. Change one thing at a time, and write down what it was before.',
      { type: 'expand', title: 'Why did the old way have a limit of 2 terabytes?', text: 'The old table uses 32 bits for the number of a block on the drive. That makes about four billion blocks. With the usual 512 bytes each, it ends at 2 terabytes. In 1983, a drive had 10 megabytes, and nobody could imagine that this would ever be a problem. The new table uses 64 bits.' },
    ),
    ...technically(
      'The limit follows from the width of the block number and the size of a block:',
      { type: 'formula', tex: 'C = 2^{b} \\cdot s', inputs: [
        { symbol: 'b', name: 'bits for a block number', unit: '', min: 24, max: 64, value: 32, step: 1 },
        { symbol: 's', name: 'bytes in a block', unit: 'B', min: 512, max: 4096, value: 512, step: 512 },
      ], result: { symbol: 'C', name: 'largest drive that can be described', unit: 'B', of: (v) => 2 ** v.b * v.s }, say: (v, r) => `${r < 1e12 ? `${(r / 1e9).toPrecision(3)} GB. ` : r < 1e15 ? `${(r / 1e12).toPrecision(3)} TB. ` : 'More than any drive that will be built for a long time. '}${v.b === 32 ? 'This is the MBR. Blocks of 4,096 bytes would move the limit to about 17.6 TB, but many old systems could not start from such drives.' : v.b === 64 ? 'This is GPT.' : ''}` },
      '**GPT.** Block 0 still holds an MBR, with a single entry that covers the whole drive. It protects the drive from old tools that would think it empty. Block 1 is the GPT header with a checksum, followed by the entries: 128 of them in the usual layout, each 128 bytes. A second copy lies at the end of the drive. If one is damaged, the checksum shows it, and the other takes over.',
      { type: 'code', language: 'bash', title: 'Looking at the boot entries on Linux', code: '$ efibootmgr\nBootCurrent: 0001\nBootOrder: 0001,0000,2001\nBoot0000* Windows Boot Manager  HD(1,GPT,...)/\\EFI\\Microsoft\\Boot\\bootmgfw.efi\nBoot0001* ubuntu                HD(1,GPT,...)/\\EFI\\ubuntu\\shimx64.efi\nBoot2001* EFI USB Device', notes: [
        { line: 1, text: 'Without options, this only looks. It needs a system that was started by UEFI. The output is an example, shortened.' },
        { line: 3, text: 'The firmware tries 0001 first, and then the others.' },
        { line: 5, text: 'The path to a file in the EFI system partition. Here it is a small, signed first stage that checks and starts GRUB.' },
      ] },
      '**Windows.** The firmware starts `bootmgfw.efi`. This reads the boot configuration data and starts `winload.efi` from the system partition, which loads the kernel, the HAL and the drivers needed at the start. Microsoft calls the checks from here on Trusted Boot: every component is verified before it is loaded, and an early driver for malware protection can look at the drivers that follow.',
      '**Linux.** The bootloader loads two files: the kernel, and an [[initramfs]] with drivers and small programs. A kernel can also carry a stub that makes it an EFI program itself, so the firmware could start it directly. A **unified kernel image** packs kernel, initramfs and command line into one signed file, and leaves no gap that is not checked.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Two systems on one PC', body: 'Both put their loaders into the same EFI system partition, in folders of their own. Installing the second one no longer destroys the first, as was common with the BIOS.', to: '/how-things-work/desktop-pc' },
      { title: 'USB stick for installation', body: 'It has no boot entry, so the firmware looks for the file with the fixed name. That is why the same stick works in every PC.' },
      { title: 'Server', body: 'Many load their system over the network. The firmware asks a server for a file instead of a drive.', to: '/how-things-work/rack-server' },
      { title: 'Raspberry Pi', body: 'No UEFI. A program in a small memory chip on the board looks for files on the card or drive, and its maker documents each step.', to: '/how-things-work/case-studies/raspberry-pi-5' },
      { title: 'Virtual machine', body: 'It has UEFI firmware as well, as a file. The guest cannot tell the difference.', to: '/learn/virtual-machines' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'What takes part in starting a UEFI computer: firmware image, variables, key databases, TPM, drive with GPT, EFI system partition, boot loader and system partition.',
      nodes: { image: ['Firmware image', 0, 0, 'code'], variables: ['Variables', 1, 0, 'connection'], keys: ['Key databases', 2, 0, 'connection'], tpm: ['TPM', 0, 1, 'connection'], esp: ['EFI system partition', 1, 1, 'connection'], loader: ['Boot loader file', 2, 1, 'code'], gpt: ['GPT', 0, 2, 'connection'], root: ['System partition', 2, 2, 'code'], menu: ['Setup menu', 3, 0, 'machines'] },
      links: ['image<>variables', 'variables<>keys', 'image>tpm: notes', 'variables>esp: entry', 'esp>loader', 'gpt>esp', 'loader>root', 'menu<>keys', 'keys>loader: allowed?'],
    }, components: [
      { id: 'image', name: 'Firmware image', purpose: 'Prepares the machine and starts the rest.', how: 'A collection of modules in the flash chip of the board, in several phases.', technical: 'The maker signs updates. On many boards, a separate part of the processor or chipset checks the first module before it runs.', inputs: 'Power', outputs: 'Working hardware, a running loader', connects: 'Variables, TPM, devices', common: '16 to 32 MB', topic: 'bios-uefi' },
      { id: 'variables', name: 'Variables', purpose: 'Remember settings.', how: 'Small named values in the same chip: boot entries, their order, the language.', technical: 'Some can be changed from a running system, others only during start-up.', inputs: 'Changes by you or the system', outputs: 'Values', connects: 'Firmware and operating system', topic: 'bios-uefi' },
      { id: 'keys', name: 'Key databases', purpose: 'Say whom to trust.', how: 'One list of allowed signers, and one of what is forbidden.', technical: 'Four levels: PK, KEK, db and dbx. See the section on security.', inputs: 'Signed updates', outputs: 'Allowed or not', connects: 'Boot manager', topic: 'secure-boot' },
      { id: 'tpm', name: 'TPM', purpose: 'Keeps an honest diary.', how: 'Each stage hands it a fingerprint of the next before starting it. The diary can be added to, but not rewritten.', technical: 'Platform configuration registers, which can only be extended: new value = hash(old value, measurement). Disk encryption can tie its key to them.', inputs: 'Fingerprints', outputs: 'Proof, or a key that is released only if all is as expected', connects: 'Firmware and system', topic: 'tpm' },
      { id: 'gpt', name: 'GPT', purpose: 'Lists the partitions.', how: 'Start, end, type, name and a unique number for each. Kept twice.', inputs: 'Changes by a partitioning tool', outputs: 'The places of all partitions', connects: 'Firmware and system', topic: 'storage-systems' },
      { id: 'esp', name: 'EFI system partition', purpose: 'The place both sides can read.', how: 'A FAT file system with a folder for each system.', technical: 'A folder is just a convention. Nothing in FAT protects it, which is why the files need signatures.', inputs: 'Files from the operating system', outputs: 'Boot loaders', connects: 'Firmware and system', common: 'About 100 MB with Windows, often 500 MB with Linux', topic: 'file-systems' },
      { id: 'loader', name: 'Boot loader file', purpose: 'Starts the kernel.', how: 'An ordinary file that ends in .efi.', inputs: 'A configuration, or a choice from the menu', outputs: 'A running kernel', connects: 'EFI system partition and system partition', common: 'Windows Boot Manager, GRUB, systemd-boot', topic: 'bootloaders' },
      { id: 'root', name: 'System partition', purpose: 'Holds the operating system.', how: 'In a format that the firmware need not understand. By now, the loader or the kernel can read it.', inputs: 'Your files and programs', outputs: 'Kernel, drivers, services', connects: 'The loader', topic: 'file-systems' },
      { id: 'menu', name: 'Setup menu', purpose: 'Lets you decide.', how: 'Reached by a key at start-up, or from the running system.', inputs: 'Your choices', outputs: 'Changed variables', connects: 'Variables and keys', topic: 'bios-uefi' },
    ] },
  ],
  system: [
    'It helps to keep three owners apart. The **firmware** belongs to the board and knows hardware. The **bootloader** belongs to the system and knows where its kernel is. The **kernel** wants to be alone, and takes everything over. Each handover is also a change of responsibility.',
    { type: 'mermaid', label: 'Three lanes: firmware initialises hardware and picks an entry, the bootloader loads kernel and starter kit, the operating system starts drivers, services and login.', caption: 'Three owners, two handovers. If a start fails, find out who had the word last.', code: `flowchart LR
  subgraph F["Firmware"]
    A["Wake memory"] --> B["Test and find devices"] --> C["Choose boot entry"]
  end
  subgraph L["Bootloader"]
    D["Menu, configuration"] --> E["Load kernel<br/>and starter kit"]
  end
  subgraph O["Operating system"]
    G["Kernel"] --> H["First process,<br/>services, login"]
  end
  C --> D
  E --> G` },
    'Start-up in general, from the power button to the login, is told in the lesson about booting. Here we have looked at the middle of it through a magnifying glass.',
  ],
  security: [
    'Anyone who changes the bootloader controls the system before its protection is awake. Secure boot closes this gap with signatures.',
    { type: 'concepts', items: [
      { name: 'The list of the allowed (db)', body: 'Holds the certificates and fingerprints of loaders that may run. On most PCs this includes Microsoft’s, which also signs a small first loader for Linux.' },
      { name: 'The list of the banned (dbx)', body: 'Holds what was once allowed and turned out to be unsafe. It always wins over the first list, and has to be updated.' },
      { name: 'Who may change the lists', body: 'The key exchange keys (KEK) sign changes to both lists. The platform key (PK) belongs to the owner of the board and sits above them.' },
      { name: 'What it does not do', body: 'It checks who made the loader, not whether it is free of mistakes. And it encrypts nothing. Someone who takes out the drive can read it, unless it is encrypted.' },
    ] },
    ...technically(
      '**Secure boot** stops what is not allowed. **Measured boot** stops nothing, but records everything in the TPM. The two complement each other: BitLocker, for example, can have its key released only if the measurements match. That is why some systems ask for the recovery key after a firmware update. Nothing is broken. The diary simply reads differently.',
      'If secure boot rejects a system you want to use, do not just switch it off. Current distributions bring a signed loader, and you can add keys of your own to the list.',
    ),
  ],
  takeaways: [
    'UEFI firmware finds a system through boot entries: a name, a partition, and the path to a file.',
    'Bootloaders are ordinary files in the EFI system partition, which uses the simple FAT format.',
    'GPT keeps the list of partitions twice, with checksums, and has no 2-terabyte limit.',
    'Firmware prepares hardware, the bootloader loads the kernel, and the kernel takes over. Three owners, two handovers.',
    'Secure boot refuses loaders without a trusted signature. Measured boot records what was started.',
  ],
  check: { questions: [
    ask('esp-why', 'concept', 'Why does the EFI system partition use the old, simple FAT format?',
      wrong('Because it is faster than newer formats', 'Speed plays no part for a few small files.'),
      right('Because every firmware must be able to read it, whatever system is installed', 'It is the common ground between the maker of the board and the maker of the system.'),
      wrong('Because it can be encrypted', 'It is not encrypted. Its files are protected by signatures.')),
    ask('new-drive', 'choice', 'A USB stick with an installer starts on a PC that has never seen it. How does the firmware find the loader?',
      wrong('It searches the whole stick for programs', 'That could take long and find the wrong thing.'),
      right('It looks for a file with a fixed name in the EFI folder', 'Without an entry, it tries `\\EFI\\BOOT\\BOOTX64.EFI` on x86-64 machines.'),
      wrong('It runs the first 512 bytes of the stick', 'That was the way of the BIOS.')),
    ask('lost-entry', 'scenario', 'After a firmware update that reset all settings, a PC says “no bootable device”. The drive is listed in the firmware menu. What do you do first?',
      wrong('Install the system again', 'That is not needed. The system and all files are still there.'),
      wrong('Buy a new drive', 'It is recognised, so it is most likely fine.'),
      right('Restore the boot entry, with a repair tool or in the firmware menu', 'The entries were lost with the settings. The loader still lies in its partition.')),
    ponder('secure-limits', 'concept', 'A friend says: “I have secure boot, so nobody can read my laptop if it is stolen.” What do you answer?', 'Secure boot makes sure that only trusted loaders are started. It says nothing about who may read the drive. A thief can take the drive out and connect it to another computer, or start a perfectly legitimate, signed system from a stick. What helps against this is disk encryption, with the key guarded by the TPM and a password or PIN. Both together are strong: encryption protects the data, and secure boot protects the program that asks for your password.'),
    ponder('own-machine', 'practice', 'Find out how your own computer starts: does it use UEFI, is secure boot on, and how large is the EFI system partition? How would you go about it?', 'On Windows, the program “System Information” shows the BIOS mode (UEFI or Legacy) and the state of secure boot. “Disk Management” shows the partitions with their sizes; the one called EFI system partition is usually around 100 MB. On Linux, the folder /sys/firmware/efi exists only if UEFI was used, efibootmgr lists the entries, and lsblk shows the partitions. All of these only look. Do not change anything here just to try it out.'),
  ] },
  related: [
    { label: 'Start a computer', to: '/visualizations/boot-process', why: 'From the button to the login, with faults to try.' },
    { label: 'A chain of trust', to: '/visualizations/secure-boot-chain', why: 'Change one link, and see who notices.' },
    { label: 'How a computer boots', to: '/learn/how-a-computer-boots', why: 'The whole story, of which this is the middle.' },
    { label: 'Investigate how your computer boots', to: '/systems/projects/boot-stages', why: 'Collect the evidence on your own machine.' },
  ],
  references: [
    cite('uefi', 'The UEFI specification (boot manager, partition table, secure boot) and the PI specification (the phases).'),
    cite('msGpt', 'The protective MBR, partitions and the size of the EFI system partition.'),
    cite('msSecureBoot', 'The platform key, the key exchange keys and the two databases.'),
    cite('msBoot', 'Secure Boot, Trusted Boot and Measured Boot in Windows.'),
    cite('sdBoot', 'A small bootloader, and unified kernel images.'),
    cite('kernelInitrd', 'The initial file system in memory.'),
  ],
} satisfies Lesson
