import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'os-security',
  intro: {
    what: 'An operating system decides who may do what on a computer. It does so with a row of walls: between hardware and software, kernel and programs, one program and the next, one person and another.',
    why: 'Every large program contains mistakes, and some of them can be used by others. Good security does not hope for programs without mistakes. It arranges things so that one mistake is not enough.',
    problem: 'From outside, all protections look alike: names, abbreviations, switches. To judge how safe a computer is, you need to know which wall stops which kind of mistake, and what lies behind it.',
    where: 'In every phone, computer and server. Many of these walls are switched on without your doing. Some need you: updates, a good password, encryption, and not clicking everything away.',
    engineer: 'Whoever writes software or runs systems decides daily how thick these walls are: which rights a service gets, what a container may see, when an update is installed.',
  },
  simple: [
    { type: 'statement', text: 'A castle did not trust its gate. It had a moat, a wall, a second wall, and a tower with a door halfway up.' },
    'The builders knew that any single wall can fall. A gate can be left open by mistake, a wall can crack. So they built several, **each of a different kind**. Whoever swam through the moat was wet and stood in front of a wall. Whoever climbed the wall stood in a yard, in full view.',
    'Your computer is built like that. A web page you open is a stranger. It is allowed into the outer yard, a program called a browser. If it finds a crack in the browser, it stands in a small walled corner of it. If it gets out of there, it is still only an ordinary program, and cannot touch the core. And if it managed even that and changed the system, the checks at the next start could still notice it.',
    'Castles were rarely taken by storm. More often, somebody **opened a door**. With computers it is the same. The most common ways in are an old, known crack that nobody repaired, a stolen password, and a person who was talked into something.',
    'So three things help more than all others: install updates, use long and different passwords, and stop for a moment when something wants to hurry you.',
  ],
  fundamentals: [
    '**The boundaries, from hardware to user.** Each layer relies on the one below it, and protects itself from the one above:',
    { type: 'concepts', items: [
      { name: 'Hardware', body: 'The processor knows at least two levels of rights, and checks every memory access. Without this, no wall above would hold.', term: 'privilege-level' },
      { name: 'Firmware', body: 'Runs first. [[secure-boot|Secure boot]] makes sure that only software with a valid signature follows.', term: 'firmware' },
      { name: 'Kernel', body: 'Has all rights, and decides about all others. Whoever controls it controls everything that is not protected by hardware.', term: 'kernel' },
      { name: 'Applications', body: 'Have only what the kernel gives them: memory of their own, and files their user may open. A **sandbox** gives them even less.' },
      { name: 'Users', body: 'Have rights to their files and not to those of others. The administrator is an exception that should stay rare.' },
    ] },
    '**Process isolation** is the wall you use most. Each [[process]] has its own address space. An address of another program simply does not exist for it, so it can neither read nor change anything there.',
    'Two principles run through everything. **Least privilege**: each part gets the rights it needs for its work, and no more. **Defence in depth**: several walls, of different kinds, so that they do not all fall to the same mistake.',
  ],
  inside: [
    'Follow a mistake from the outermost wall inwards. The example is general and deliberately without technical instructions: what matters is **what stops it** at each step.',
    { type: 'walk', title: 'What stands between a web page and your drive key?', diagram: {
      label: 'A hostile web page, the browser part that draws pages, its sandbox, the rest of the browser, the kernel, your files, and the security chip.',
      nodes: { page: ['Hostile web page', 0, 0, 'connection'], render: ['Part that draws pages', 1, 0, 'code'], box: ['Sandbox', 2, 0, 'connection'], main: ['Rest of the browser', 3, 0, 'code'], files: ['Your files', 3, 1, 'machines'], kernel: ['Kernel', 2, 1, 'code'], boot: ['Checked start', 1, 1, 'code'], tpm: ['Security chip', 1, 2, 'logic'] },
      links: ['page>render: data', 'render>box', 'box>main', 'box>kernel: few calls', 'main>files', 'kernel>files', 'boot>kernel', 'tpm<>boot: key only if unchanged'],
    }, steps: [
      { title: 'A mistake in the program', body: 'A page contains data that a part of the browser handles wrongly. It writes past the end of a piece of memory. In the past, this was often the end of the story.', at: ['page', 'render'] },
      { title: 'Data does not run', body: 'Suppose the data contains instructions. The processor refuses to run them, because this memory is marked as “data only”.', technical: '**Data execution prevention**: the no-execute bit in the page table entry. Windows calls it DEP. The stack, the heap and memory pools are not executable, and an attempt ends in an access violation.', at: ['render'] },
      { title: 'Where is everything?', body: 'Then an intruder would have to use instructions that are already there. But where they are changes, so a prepared address leads nowhere, and the program crashes.', technical: '**Address space layout randomisation** (ASLR). It holds only as long as no address leaks. A second mistake that reveals one weakens it.', at: ['render'] },
      { title: 'A small room', body: 'Suppose even that is overcome. This part of the browser has no rights: no files, no camera, no other programs.', technical: 'A sandbox made of low rights and a filter for system calls. Browsers draw pages in separate processes for exactly this reason.', at: ['render', 'box'] },
      { title: 'The kernel is hardened as well', body: 'The way out leads through the [[kernel]] or the rest of the browser. Few doors are open, and the kernel protects its own memory.', technical: 'Read-only code, random addresses for the kernel itself, no execution of user memory. See “Going deeper”.', at: ['box', 'kernel', 'main'] },
      { title: 'Rights still count', body: 'An intruder who acts as you can read your files, but not those of others, and cannot change the system. This is why you should not work as administrator.', at: ['main', 'files'] },
      { title: 'After the restart', body: 'If somebody changed the start of the system, the check notices it, or the security chip refuses the key of the drive.', technical: 'The TPM has recorded a hash of each stage. The key was sealed to the expected values.', at: ['boot', 'tpm', 'kernel'] },
    ] },
    'No wall in this list is perfect. Together they mean that several independent mistakes are needed at the same time. That is expensive, and rare.',
    { type: 'code', language: 'c', title: 'See address randomisation for yourself', code: '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int on_stack = 0;\n    int *on_heap = malloc(sizeof *on_heap);\n    if (!on_heap) return 1;\n    printf("code  %p\\n", (void *)main);\n    printf("stack %p\\n", (void *)&on_stack);\n    printf("heap  %p\\n", (void *)on_heap);\n    free(on_heap);\n}', notes: [
      { line: 8, text: 'Run it twice. On Linux, a program built in the usual way moves at every start. On Windows, the code stays in place until the next restart of the computer.' },
      { line: 9, text: 'Two runs on a Windows computer printed `0x7C83FFDB4` and `0x13E57FFCA4` here.' },
      { line: 10, text: 'And `0x203AB1310A0` and `0x18AE357DEF0` here. A fixed address in an attack would have been wrong both times.' },
    ] },
  ],
  deep: [
    ...simply(
      '**How does a computer check a password without knowing it?** It does not store the password, but a kind of fingerprint of it, called a **hash**. When you log in, it calculates the fingerprint of what you typed and compares. From the fingerprint nobody can calculate backwards.',
      'But one can **guess**, and try millions of words. That is why the calculation is made slow on purpose. For you, a tenth of a second does not matter. For somebody who has to try a billion words, it does.',
      '**What is a trusted corner?** Many phones and computers have a second, very small system beside the large one, or a chip of its own. It keeps keys, and does simple things with them. The large system can ask it, but cannot look inside. Even a hijacked kernel does not get the key.',
      '**What does encryption of the drive protect?** Your data when the device is lost, stolen or thrown away. It does not protect against a program that runs while you are logged in, because then the drive is open.',
    ),
    ...technically(
      '**Hardening a kernel.** The Linux documentation lists the principles. Reduce what can be attacked: fewer system calls, fewer modules. Strict memory rights: code is never writable, data never executable, tables of function pointers read-only after the start. Separation from user memory: the processor refuses to run user pages in kernel mode (SMEP on x86, PXN on Arm), and to read them by accident (SMAP, PAN). Random addresses for the kernel, KASLR. A **stack canary**: a secret value between local variables and return address, checked before a function returns.',
      '**Return addresses in hardware.** Newer processors keep a second, protected copy of return addresses, a shadow stack, or sign pointers with a key, so that a changed one is noticed.',
      '**Trusted execution.** Arm’s TrustZone divides the processor into a normal and a secure world. In the secure world runs a small system such as OP-TEE with a few trusted applications for keys and payments. Apple’s Secure Enclave is a separate processor for the same purpose. Windows uses its [[hypervisor]] to separate a small secure kernel from the ordinary one. All of them assume that the large kernel may be compromised.',
      '**Authentication.** For storing passwords, OWASP recommends Argon2id with at least 19 MiB of memory, two iterations and one thread. If it is not available: scrypt, and bcrypt only for old systems. These functions are slow **and** need memory, which makes parallel guessing expensive. Each password gets its own random **salt**, so that equal passwords do not look equal. NIST demands at least 15 characters where a password is the only factor, a check against lists of known passwords, and no rules about special characters. Better still are a second factor, or passkeys.',
      { type: 'formula', tex: 't = \\frac{A^{L}}{2\\,r}', inputs: [
        { symbol: 'A', name: 'different characters used', unit: '', min: 10, max: 94, value: 26, step: 1 },
        { symbol: 'L', name: 'length, chosen at random', unit: '', min: 4, max: 20, value: 10, step: 1 },
        { symbol: 'r', name: 'guesses per second', unit: '1/s', min: 10, max: 1e11, value: 1e10, log: true },
      ], result: { symbol: 't', name: 'average time to find it', unit: 's', of: (v) => v.A ** v.L / (2 * v.r) }, say: (v, t) => `${t < 60 ? 'Less than a minute.' : t < 7000 ? `About ${Math.round(t / 60)} minutes.` : t < 172800 ? `About ${Math.round(t / 3600)} hours.` : t < 3.156e7 ? `About ${Math.round(t / 86400)} days.` : t < 3.156e13 ? `About ${Math.round(t / 3.156e7).toLocaleString('en-GB')} years.` : 'More than a million years.'} Fast hashes allow billions of guesses per second on graphics cards, slow ones perhaps thousands. Each further character multiplies the time by ${v.A}. The sum holds only for random passwords: words and names are tried first.` },
      '**Disk encryption with a TPM.** The key of the drive is sealed to measurements of the start. If firmware and bootloader are as expected, the chip releases it. A PIN in addition protects a stolen device that starts by itself. Keep the recovery key somewhere else, or a repaired mainboard locks you out as well.',
      '**Mandatory rules.** Ordinary file rights are set by the owner. SELinux, AppArmor and the integrity levels of Windows add rules that no owner can change: this service may read these files, whoever starts it.',
    ),
  ],
  world: [
    '**Updates** are the least glamorous and most effective protection. When a hole becomes known and a repair exists, everybody can compare old and new and see where the hole was. From that day on, an unpatched system is an easier target than before.',
    { type: 'examples', items: [
      { title: 'A list of holes in use', body: 'The US agency CISA keeps a public catalogue of vulnerabilities that are known to be used in attacks. It contains well over a thousand entries, many of them for software for which an update had long existed. Companies use it to decide what to repair first.' },
      { title: 'Home computer', body: 'Switch on automatic updates for system, browser and router. Restart when it asks. An installed but not started update protects nothing.', to: '/how-things-work/laptop' },
      { title: 'Phone', body: 'Before you buy, look up how many years of updates the maker promises. Afterwards it still works, but its walls get no more repairs.', to: '/how-things-work/smartphone' },
      { title: 'Server', body: 'Updates are tried on a copy first, then installed step by step. A wrong update can do as much harm as an attack, so the way back is part of the plan.', to: '/how-things-work/rack-server' },
      { title: 'Machines in a factory', body: 'Often they cannot be updated without stopping production. Then the wall around them has to be better: a network of their own, and few ways in.', to: '/how-things-work/plc' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The protections of a system from the hardware at the bottom to the user at the top.',
      nodes: { login: ['Login', 0, 0, 'machines'], sandbox: ['Sandbox', 1, 0, 'code'], update: ['Updates', 2, 3, 'code'], rights: ['File rights', 0, 1, 'connection'], isolation: ['Process isolation', 1, 1, 'code'], random: ['Random addresses', 2, 1, 'code'], kernel: ['Kernel', 1, 2, 'code'], boot: ['Secure boot', 2, 2, 'code'], disk: ['Drive encryption', 0, 2, 'connection'], tpm: ['Security chip', 0, 3, 'logic'], cpu: ['Processor', 1, 3, 'logic'] },
      links: ['login>rights: who you are', 'sandbox>isolation', 'update>kernel: repairs', 'kernel>isolation', 'kernel>random', 'kernel>rights', 'boot>kernel', 'cpu>kernel: levels', 'tpm>disk: key', 'disk<>kernel'],
    }, components: [
      { id: 'cpu', name: 'Processor', purpose: 'Enforces the most basic rules.', how: 'It checks at every access: may this level of rights read, write or run this page?', inputs: 'Page tables, level of rights', outputs: 'Access or exception', connects: 'The kernel', topic: 'user-kernel-space' },
      { id: 'tpm', name: 'Security chip', purpose: 'Keeps keys, and remembers how the start went.', how: 'It releases a key only if the measurements are right.', technical: 'A Trusted Platform Module, separate or as part of the processor. It also helps to prove to others that a system started as expected.', inputs: 'Measurements', outputs: 'Keys, signatures', connects: 'Firmware and drive encryption', topic: 'tpm' },
      { id: 'boot', name: 'Secure boot', purpose: 'Keeps strangers out of the first moments.', how: 'Each stage checks the signature of the next.', inputs: 'Signed software', outputs: 'A genuine kernel', connects: 'Firmware and kernel', topic: 'secure-boot' },
      { id: 'kernel', name: 'Kernel', purpose: 'Decides every request.', how: 'All requests for files, memory and devices go through it. That makes it the best place for checks, and the best target.', inputs: 'System calls', outputs: 'Allowed or refused', connects: 'All programs', topic: 'kernel-architecture' },
      { id: 'isolation', name: 'Process isolation', purpose: 'Keeps programs apart.', how: 'Each has its own table of addresses. What is not in it does not exist for the program.', inputs: 'Page tables', outputs: 'Private memory', connects: 'Kernel, processor', topic: 'virtual-memory' },
      { id: 'random', name: 'Random addresses', purpose: 'Make prepared attacks miss.', how: 'Stack and heap lie somewhere else at each start. On Linux the libraries do too, and on Windows they move when the computer is restarted.', technical: 'More bits of randomness are possible with 64-bit addresses. Programs have to be built so that they can be moved.', inputs: 'Random numbers', outputs: 'A new layout', connects: 'Loader and kernel', topic: 'memory-protection' },
      { id: 'sandbox', name: 'Sandbox', purpose: 'Gives a program less than its user may do.', how: 'A viewer for pictures needs no network. So it does not get one.', technical: 'On Linux from namespaces, seccomp filters and capabilities, on Windows from restricted tokens and integrity levels, on phones as a rule for every app.', inputs: 'A list of what is needed', outputs: 'A smaller world', connects: 'Kernel', topic: 'containers' },
      { id: 'rights', name: 'File rights', purpose: 'Decide who may read and change what.', how: 'Every file has an owner and a list. Look at it once for your most important folder.', inputs: 'Identity', outputs: 'Allowed or refused', connects: 'Kernel, login', topic: 'file-systems' },
      { id: 'login', name: 'Login', purpose: 'Finds out who you are.', how: 'By something you know, have or are. Two of them together are far stronger than one.', inputs: 'Password, key, fingerprint', outputs: 'An identity for all your programs', connects: 'File rights', topic: 'os-security' },
      { id: 'disk', name: 'Drive encryption', purpose: 'Protects data on a device that is switched off.', how: 'Everything on the drive is unreadable without the key.', inputs: 'A key from the security chip or a password', outputs: 'Readable blocks', connects: 'Security chip, kernel', common: 'BitLocker, FileVault, LUKS', topic: 'encryption-hardware' },
      { id: 'update', name: 'Updates', purpose: 'Repair the walls.', how: 'They are signed, so that nobody can slip in a false one.', inputs: 'Signed packages', outputs: 'Fewer known holes', connects: 'Every layer', topic: 'firmware-security' },
    ] },
  ],
  system: [
    'A wall is only useful if you know what it does **not** stop. This table in the form of a drawing is worth more than a list of products.',
    { type: 'mermaid', label: 'A flowchart that connects five kinds of trouble with the protection that helps against each.', caption: 'Each kind of trouble has its own answer. No single box answers all of them.', code: `flowchart LR
  A["Mistake in a program"] --> A1["No-execute, random addresses,<br/>sandbox, updates"]
  B["Stolen password"] --> B1["Second factor,<br/>different passwords"]
  C["Lost laptop"] --> C1["Drive encryption"]
  D["Changed start"] --> D1["Secure boot, security chip"]
  E["You were deceived"] --> E1["Few rights, a pause,<br/>a backup"]` },
    'The last line matters most. Against files that were encrypted by a blackmailer, or deleted by mistake, only one thing helps for certain: a **backup** that is not connected to the computer.',
  ],
  security: [
    'How would you improve a computer of your own? In this order, because the first steps bring the most:',
    { type: 'concepts', items: [
      { name: '1. Updates', body: 'Automatic, for system, browser, apps and router.' },
      { name: '2. Backup', body: 'One copy that is not permanently connected. Try once whether you can really restore from it.' },
      { name: '3. Passwords', body: 'A password manager, a different long password everywhere, and a second factor for mail and money.' },
      { name: '4. Encryption', body: 'Switch it on for the drive, and keep the recovery key at another place.' },
      { name: '5. Fewer rights', body: 'An ordinary account for daily work. Take back permissions that an app does not need.' },
      { name: '6. Less software', body: 'What is not installed has no holes. Remove what you do not use.' },
    ] },
    ...technically('For a service on a server the same thinking gives: its own user, no write access to its own program files, only the capabilities it needs, limits for memory and processes, a filter for system calls, logs in another place. systemd offers all of this as a few lines in a unit file, and `systemd-analyze security` rates how much of it a service uses. It only reads.'),
    'Try settings on systems of your own, best in a virtual machine. Testing the systems of others without written permission is not practice, but an offence.',
  ],
  takeaways: [
    'Security is a row of different walls, so that one mistake is not enough.',
    'Each layer relies on the one below it: hardware, firmware, kernel, applications, users.',
    'No-execute memory and random addresses turn many takeovers into mere crashes.',
    'Passwords belong stored as slow, salted hashes. Length and a second factor help most.',
    'Updates close known holes, and a disconnected backup is the last wall. Both are up to you.',
  ],
  check: { questions: [
    ask('aslr', 'choice', 'What does address space layout randomisation do?',
      wrong('It encrypts the memory of a program', 'The content stays readable for the program. Only the places change.'),
      right('It puts code, stack and heap at unpredictable places', 'An attack that relies on a known address then hits something else, and the program usually crashes.'),
      wrong('It deletes memory when a program ends', 'The kernel clears pages before it gives them to another process, but that is a different protection.')),
    ask('lost', 'scenario', 'A laptop is stolen while it is switched off. The drive is encrypted, and the password is long. What can the thief do?',
      wrong('Read the files by putting the drive into another computer', 'Without the key, the drive contains only noise.'),
      wrong('Nothing, not even use the laptop', 'They can erase it and install a new system, unless the firmware is locked. The device is lost, the data is not.'),
      right('Sell the device or erase it, but not read the data', 'That is exactly what drive encryption is for. If the laptop had only been asleep, the case would be less clear.')),
    ask('hash', 'concept', 'Why is a slow calculation better for storing passwords than a fast one?',
      right('One login needs it once, and guessing needs it millions of times', 'The delay hardly matters to you, and multiplies the cost for someone who has to try many.'),
      wrong('A slow hash is longer and therefore safer', 'The length of the result does not matter here. The effort for each attempt does.'),
      wrong('It gives the user time to think', 'A pleasant idea, but it takes only a fraction of a second.')),
    ponder('admin', 'concept', 'You are the only person who uses your computer. Why should you still not work as administrator every day?', 'Because your programs act with your rights, and not only you. A page in the browser, a document from an email, a small tool from the internet: whatever goes wrong there can do everything that you can do. With an ordinary account, that means your own files, which is bad enough. With administrator rights, it also means the system itself: installing something that starts with every boot, switching off protections, hiding. The question “do you want to allow this?” is then your chance to stop. If you see it without having started anything, the answer is no.'),
    ponder('audit', 'practice', 'Check your own computer against the six steps of the security section. Which are already done, and what is the first one that is missing?', 'Typical results: updates are on, but the router has not had one for years. Look at its settings page. A backup exists, but is always plugged in, or nobody has ever tried to restore a file from it. The drive of a phone is encrypted by default, and that of an older laptop often is not. On Windows, look under “Device encryption” or BitLocker, on a Mac under FileVault. Do not do everything at once. Take the first missing step from the top, because the list is ordered by how much each one brings.'),
  ] },
  related: [
    { label: 'A chain of trust', to: '/visualizations/secure-boot-chain', why: 'Change a stage, and see who notices.' },
    { label: 'What a container can see', to: '/visualizations/container-isolation', why: 'Build a sandbox, one wall at a time.' },
    { label: 'Lock a key to the software', to: '/lab/hardware-security/tpm-sealing', why: 'What a TPM does when something changed.' },
    { label: 'Designing secure hardware', to: '/learn/designing-secure-hardware', why: 'The walls below the operating system.' },
  ],
  references: [
    cite('msDep', 'Memory that cannot be executed, and what happens if a program tries.'),
    cite('msAslr', 'Randomised addresses for programs, heaps and stacks.'),
    cite('kernelSelfProtection', 'How the Linux kernel protects its own memory.'),
    cite('seccomp', 'Reducing the system calls a process can make.'),
    cite('manCapabilities', 'Pieces of administrator power instead of all or nothing.'),
    cite('optee', 'A small secure system beside a large one.'),
    cite('secureEnclave', 'Keys that stay safe even if the main kernel is compromised.'),
    cite('msVbs', 'A hypervisor that protects a kernel from itself.'),
    cite('tpmBrief', 'Measurements, keys and attestation with a TPM.'),
    cite('owaspPasswords', 'Which function for storing passwords, with which settings.'),
    cite('nist63b', 'Length of passwords, lists of known ones, and second factors.'),
    cite('cisaKev', 'The catalogue of vulnerabilities that are used in attacks.'),
  ],
} satisfies Lesson
