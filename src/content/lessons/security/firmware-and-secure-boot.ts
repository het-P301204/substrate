import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'firmware-and-secure-boot',
  intro: {
    what: '[[firmware|Firmware]] runs before everything else and stays when everything else is replaced. [[secure-boot|Secure boot]] is a chain of checks: each program verifies the next one before it hands over, from the first instruction to the kernel.',
    why: 'Whoever controls the first program controls what all later ones see. A virus scanner that starts tenth cannot catch something that started second. A protection has to begin before the thing it protects against.',
    problem: 'Each stage can be checked by the one before it. Who checks the first? And what if the check is correct, but the approved program has a flaw?',
    where: 'In PCs, phones, routers, cars, televisions and every serious embedded device. The names differ and the pattern is the same.',
    engineer: 'You will meet this as a user whose Linux does not start, as an administrator who has to roll out firmware, or as a designer who decides what a chip may run for the next fifteen years. A mistake here locks out either too few people or too many.',
  },
  simple: [
    { type: 'statement', text: 'A theatre before the show. The caretaker opens the door for the manager, after a look at their face. The manager lets in the stage crew and checks their passes. The crew checks the actors.' },
    'Nobody checks everyone. Each checks only the next. If the caretaker is honest and every check is done, then only the right people are on stage. If one of them waves somebody through, everything after that is worth nothing.',
    'That is how a device starts. The first program is built into the chip and cannot be exchanged. It looks at the seal on the second. If the seal is genuine, the second may run, and looks at the seal on the third. And so on, up to the system that you see.',
    'The seal is a [[digital-signature]]. The maker makes it with a secret key. The device knows only the matching public key, and that is enough for checking.',
    'Now the limits, because they are as important as the idea. The seal says **who approved** a program. It does not say that the program is free of errors. If the caretaker knows only faces from last year, somebody who was dismissed since then still gets in. So a device also needs a list of those who are no longer welcome.',
    'And there must be a way out when things go wrong. If an update breaks off in the middle, the device should start the old version again, and not turn into a paperweight. Good devices keep two copies and never overwrite the one that works.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Boot ROM', body: 'The first code. It is part of the silicon and cannot be changed, neither by an attacker nor by the maker.' },
      { name: 'SPI flash', body: 'The small memory chip on the board in which the firmware of a PC lies. It can be written, or there would be no updates.' },
      { name: 'Secure boot', body: 'Checks the seal and refuses what does not fit.', term: 'secure-boot' },
      { name: 'Measured boot', body: 'Refuses nothing. It records in a chip what was started, so that somebody can judge later.', term: 'measured-boot' },
      { name: 'Verified boot', body: 'The same idea carried on into the running system: each block that is read from the drive is checked.' },
      { name: 'Rollback protection', body: 'Refuses versions that are older than a mark, even with a genuine seal.', term: 'rollback-protection' },
      { name: 'Revocation', body: 'A list of programs and keys that must no longer be accepted.' },
      { name: 'Persistence', body: 'The ability of something harmful to survive a restart, a new installation, or even a new drive.', term: 'persistence' },
    ] },
    'Three kinds of protected start are often mixed up. The table keeps them apart.',
    { type: 'table', id: 'boot-protections' },
    'How a PC finds its bootloader, and what the EFI partition is for, is told in [UEFI and bootloaders](/learn/uefi-and-bootloaders). Here we look at the same road with one question at each step: what is checked, by whom, with which key?',
  ],
  inside: [
    { type: 'walk', title: 'Who checks whom', diagram: {
      label: 'A chain from processor fuses over firmware in flash, boot manager, bootloader and kernel to drivers. Lists of allowed and forbidden programs lie in the firmware. A TPM records each stage.',
      nodes: { fuse: ['Fuses in the processor', 0, 0, 'matter'], fw: ['Firmware in flash', 1, 0, 'code'], loader: ['Bootloader', 2, 0, 'code'], kernel: ['Kernel', 3, 0, 'code'], pk: ['Platform key', 0, 1, 'matter'], db: ['Allowed list', 1, 1, 'logic'], dbx: ['Forbidden list', 2, 1, 'logic'], drivers: ['Drivers', 3, 1, 'code'], tpm: ['TPM', 1, 2, 'matter'] },
      links: ['fuse>fw: checks', 'fw>loader: checks', 'loader>kernel: checks', 'kernel>drivers: checks', 'pk>db: may change', 'db<>fw', 'dbx>loader: first', 'db>tpm: recorded'],
    }, steps: [
      { title: 'Before the firmware', body: 'In many processors a small program inside the chip checks the first part of the firmware. The fingerprint of the maker’s key is burnt into fuses.', technical: 'Without this step the chain begins in rewritable flash, and somebody who can write there owns all that follows. Whether it is active depends on the maker of the computer. `fwupdmgr security` on Linux reports it.', at: ['fuse', 'fw'] },
      { title: 'Two lists', body: 'The firmware holds a list of keys and programs that may start, and a list of those that may not. The second list wins.', technical: 'The databases db and dbx. The standard demands that dbx is searched first, and that any match prevents the start.', at: ['fw', 'db', 'dbx'] },
      { title: 'Who may change the lists?', body: 'One key belongs to the owner of the platform, usually the maker of the PC. It approves the keys that may change the lists.', technical: 'Platform Key (PK) above Key Exchange Keys (KEK) above db and dbx. Microsoft’s KEK allows Windows updates to add entries to dbx.', at: ['pk', 'db'] },
      { title: 'The bootloader', body: 'Its seal is checked against both lists. Then it runs, and checks the kernel.', technical: 'PCs that are certified for Windows trust Microsoft’s certificates. For Linux a small first program, called shim, is signed there and brings the key of the distribution with it.', at: ['fw', 'loader', 'kernel'] },
      { title: 'And the drivers', body: 'A driver has all the rights of the kernel. So the kernel checks its seal too, before it loads it.', technical: 'Driver signing in Windows, signed modules in Linux. A signed driver with a flaw is a well-known way in, and Windows blocks a list of such drivers.', at: ['kernel', 'drivers'] },
      { title: 'Meanwhile, somebody takes notes', body: 'Each stage also reports the fingerprint of the next one to the TPM. That is the measured boot, and it runs beside the checks.', technical: 'See [roots of trust](/learn/roots-of-trust) for registers, sealed keys and reports to a server.', at: ['tpm', 'fw'] },
    ] },
    'The same chain can be built in thirty lines. This model has real signatures and an invented device. Paste it into the console of your browser.',
    { type: 'code', language: 'javascript', title: 'A start with seal and version', code: `const alg = { name: 'ECDSA', namedCurve: 'P-256' }, how = { name: 'ECDSA', hash: 'SHA-256' }, bytes = (s) => new TextEncoder().encode(s)
const maker = await crypto.subtle.generateKey(alg, false, ['sign', 'verify']), stranger = await crypto.subtle.generateKey(alg, false, ['sign', 'verify'])
const image = async (name, version, by) => { const body = \`\${name} v\${version}\`; return { name, body, seal: await crypto.subtle.sign(how, by.privateKey, bytes(body)) } }
const fuses = { trusted: maker.publicKey, oldest: 3 }

async function start(chain) {
  for (const x of chain) {
    if (!(await crypto.subtle.verify(how, fuses.trusted, x.seal, bytes(x.body)))) return \`stop at \${x.name}: wrong seal\`
    const version = Number(x.body.match(/v(\\d+)/)[1])
    if (version < fuses.oldest) return \`stop at \${x.name}: version \${version} is too old\`
  }
  return 'running ' + chain.at(-1).body
}
const loader = await image('loader', 3, maker), kernel = await image('kernel', 5, maker)
console.log(await start([loader, kernel]))
console.log(await start([loader, { ...kernel, body: 'kernel v5 with a surprise' }]))
console.log(await start([loader, await image('kernel', 5, stranger)]))
console.log(await start([loader, await image('kernel', 2, maker)]))`, notes: [
      { line: 4, text: 'What cannot be changed later: the maker’s public key, and the oldest version that is still accepted.' },
      { line: 9, text: 'The version is read from the sealed text itself. If it stood beside the seal, anybody could write a higher number there.' },
      { line: 15, text: 'Prints: running kernel v5.' },
      { line: 16, text: 'Prints: stop at kernel: wrong seal. The content was changed after sealing.' },
      { line: 17, text: 'The same answer. The seal is perfect, and from the wrong person.' },
      { line: 18, text: 'Prints: stop at kernel: version 2 is too old. The seal is genuine, and that is not enough.' },
    ] },
  ],
  deep: [
    ...simply(
      '**Why is firmware such an attractive place?** Imagine a burglar who moves into the walls. You change the locks, repaint, buy new furniture. They are still there. Firmware lies in a chip on the board. A new system on a new drive does not touch it. Such cases are rare, because they are difficult. They have been found, though, and that is why makers protect the chip against writing.',
      '**What can you do?** Install firmware updates. On Windows most of them come with the ordinary updates, on Linux through a service named fwupd. Leave secure boot on. Set a password for the firmware settings if others have access to the computer. That is nearly all, and it is a lot.',
      '**And if I want my own system?** On PCs that are certified for Windows, secure boot can be told to trust other bootloaders, and can be switched off. Common Linux systems start with it switched on. On phones and game consoles it is often the maker alone who decides. Who holds the keys is a question of technology, and just as much one of ownership.',
      { type: 'expand', title: 'What is this message about expiring certificates?', text: 'The certificates that Microsoft issued for secure boot in 2011 began to expire in June 2026, and are replaced by newer ones from 2023. A computer that was not updated does not stop starting because of that. It can no longer receive new entries for the lists, and in time new bootloaders will not fit any more. The answer is the usual one: install updates, including those for the firmware.' },
    ),
    ...technically(
      '**What each check misses.** It is worth knowing by heart:',
      { type: 'concepts', items: [
        { name: 'A signed program with a flaw', body: 'In 2020 the flaw [BootHole](/security/flaws#boothole) was found in GRUB. The loader was genuine, and read its unsigned settings carelessly. Every signed copy in the world had to be put on the forbidden list.' },
        { name: 'A list without news', body: 'dbx helps only on machines that get its updates. And it is a small memory, which fills up.' },
        { name: 'A stolen key', body: 'In 2022 private keys leaked with which a PC maker signed firmware for the check in the processor (Intel Boot Guard). This is not the platform key from above. Its fingerprint is in fuses and cannot be exchanged in the field, so affected machines keep trusting it.' },
        { name: 'Settings that nobody signed', body: 'Command lines, environment variables, configuration files. If they change what a program does, they belong under the seal.' },
        { name: 'The time after the check', body: 'What was correct when it was loaded can be changed in memory later. That is the job of [memory protection](/explore/security/memory-protection), and of verified boot for what is read afterwards.' },
      ] },
      '**The flash chip.** The firmware lies in an SPI chip with 16 or 32 megabytes in many PCs, and 64 in some newer ones. Three protections belong together: the chipset lets only a protected mode write to it, certain areas are locked early at each start, and an update is checked before the lock is opened. SP 800-147 asks for exactly this: updates only by an authenticated way, and no way around it.',
      '**Updates.** An update is a file with a manifest: for which device, which version, which fingerprint, signed. The order of steps decides whether a power cut is harmless:',
      { type: 'mermaid', label: 'States of a firmware update with two slots: write, verify, switch, try, confirm, or return to the old version.', caption: 'With two slots, one of them can be started at any moment.', code: `stateDiagram-v2
  [*] --> RunningA
  RunningA --> WriteB: update arrives
  WriteB --> WriteB: power cut, begin again
  WriteB --> VerifyB: complete
  VerifyB --> RunningA: seal wrong, discard
  VerifyB --> TryB: seal right, restart
  TryB --> RunningA: no sign of life
  TryB --> RunningB: self-test passed
  RunningB --> [*]: raise the oldest version` },
      'The counter of the oldest version is raised last. If it were raised before the self-test, a faulty new version and a forbidden old one would face each other, and the device would have nothing to start.',
      'How large must the second slot be, and how long does the device wait? Try your own numbers:',
      { type: 'formula', tex: 't = \\frac{s}{r} + \\frac{s}{w} + \\frac{s}{h}', inputs: [
        { symbol: 's', name: 'size of the firmware', unit: 'MB', min: 0.1, max: 64, value: 1.5, log: true },
        { symbol: 'r', name: 'speed of the radio', unit: 'MB/s', min: 0.0005, max: 10, value: 0.05, log: true },
        { symbol: 'w', name: 'speed of writing to flash', unit: 'MB/s', min: 0.02, max: 5, value: 0.1, log: true },
        { symbol: 'h', name: 'speed of hashing', unit: 'MB/s', min: 0.5, max: 200, value: 10, log: true },
      ], result: { symbol: 't', name: 'time for one update', unit: 's', of: (v) => v.s / v.r + v.s / v.w + v.s / v.h }, say: (v, t) => `${t < 120 ? `${t.toFixed(1)} seconds` : t < 7200 ? `${Math.round(t / 60)} minutes` : `${(t / 3600).toFixed(1)} hours`} in all. The check itself takes ${(v.s / v.h).toFixed(2)} seconds of it. Leaving it out would save this time, and give up the protection.` },
      '**Recovery.** SP 800-193 names three principles: protect, detect, **recover**. A server may hold a third, unchangeable copy that can always be started and fetches a good version. A light bulb needs at least a first stage that never gets overwritten.',
      '**On a small chip** the chain is shorter. The ESP32 in its newer version checks the bootloader in ROM with RSA-3072 and a fingerprint of the key in fuses, and the bootloader then checks the application. The boot ROM of Arm’s reference firmware works the same way, with a hash of the first public key held by the hardware.',
    ),
  ],
  world: [
    'A worked case with an invented company. On a Monday, 9 of the 60 ovens of Northwind Bakery’s customers do not start any more. They had received version 2.4 during the night.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'The devices blink, and restart every eight seconds. The service laptop reads from the serial port: “image 2.4 valid, starting”, then nothing. After three tries: “image 2.3 refused, too old”.' },
      { name: 'What it was', body: 'Version 2.4 crashed on ovens with an older sensor. The way back existed, but the update program had already raised the counter of the oldest version, before the first start.' },
      { name: 'The repair', body: 'A version 2.4.1, brought by a technician over the service port. It was signed, so the lock did not have to be opened for it.' },
      { name: 'What would have prevented it', body: 'Raising the counter only after a successful self-test, a trial on five ovens of each kind before the rest, and a test that switches off the power at every step of the update.' },
    ] },
    'No attacker appears in this story. That is typical. Most harm around protected starts comes from their own rules, applied in the wrong order.',
    { type: 'examples', items: [
      { title: 'A phone', body: 'It checks from the ROM up to the last file of the system. If a block is changed, it is not read.', to: '/how-things-work/smartphone' },
      { title: 'A streaming box', body: 'Here the chain also protects the contracts of film studios, against the owner of the box. It is the same technology with another aim.', to: '/how-things-work/streaming-box' },
      { title: 'A home router', body: 'Many run for years without an update. If yours no longer gets any, no signature protects it from known flaws.', to: '/how-things-work/wifi-router' },
      { title: 'An electric car', body: 'Dozens of controllers with signed software, updated together or not at all.', to: '/how-things-work/electric-car' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Parts of a safe start in a device: boot ROM, fuses, bootloader, two slots, version counter, recovery, update service with signing key, and a watchdog.',
      nodes: { rom: ['Boot ROM', 0, 0, 'matter'], fuse: ['Fuses', 0, 1, 'matter'], loader: ['Bootloader', 1, 0, 'code'], a: ['Slot A', 2, 0, 'code'], b: ['Slot B', 2, 1, 'code'], counter: ['Oldest version', 1, 1, 'logic'], dog: ['Watchdog', 1, 2, 'machines'], rescue: ['Rescue system', 0, 2, 'code'], service: ['Update service', 3, 1, 'connection'], sign: ['Signing key', 3, 0, 'matter'] },
      links: ['fuse>rom: key', 'rom>loader', 'loader>a', 'loader>b', 'counter>loader', 'dog>counter', 'sign>service', 'service>b: update'],
      frames: [{ name: 'The device', from: [0, 0], to: [2, 2] }],
    }, components: [
      { id: 'rom', name: 'Boot ROM', purpose: 'The first link.', how: 'Runs after each reset, checks the bootloader, and jumps to it.', technical: 'An error in it stays for the life of the chip. So it does as little as possible.', inputs: 'Reset', outputs: 'A checked bootloader', connects: 'Fuses, flash', topic: 'root-of-trust', fails: 'If the seal is wrong, it stops or waits for a rescue over a cable.' },
      { id: 'fuse', name: 'Fuses', purpose: 'Remember whom to trust.', how: 'Tiny bits that can be written once.', technical: 'Room for more than one key allows a change of keys. The first ESP32 has a place for one, the ESP32-S3 for up to three.', inputs: 'A fingerprint, in the factory', outputs: 'The same, for ever', connects: 'Boot ROM', topic: 'secure-boot' },
      { id: 'loader', name: 'Bootloader', purpose: 'Chooses a slot and checks it.', how: 'It can be replaced itself, so it is kept small and is seldom changed.', inputs: 'Two slots, a counter', outputs: 'A running application', connects: 'Boot ROM and slots', topic: 'bootloaders' },
      { id: 'a', name: 'Slot A', purpose: 'Holds the version that works.', how: 'It is never written while it is in use.', inputs: 'An earlier update', outputs: 'The running system', connects: 'Bootloader', topic: 'ota-updates' },
      { id: 'b', name: 'Slot B', purpose: 'Receives the new version.', how: 'Written, checked, tried. After success the two change their roles.', technical: 'Costs twice the memory. The alternative is a small rescue system that fetches the rest.', inputs: 'An update', outputs: 'The next system', connects: 'Update service', topic: 'ota-updates' },
      { id: 'counter', name: 'Oldest version', purpose: 'Refuses what is outdated.', how: 'A number that can only grow.', inputs: 'A confirmed new version', outputs: 'A limit', connects: 'Bootloader', topic: 'secure-boot', fails: 'Raised too early, it closes the way back.' },
      { id: 'dog', name: 'Watchdog', purpose: 'Notices that nothing happens.', how: 'A timer that restarts the device unless the program reports in time.', inputs: 'Signs of life', outputs: 'A reset', connects: 'Bootloader', topic: 'timers-interrupts' },
      { id: 'rescue', name: 'Rescue system', purpose: 'Is there when both slots fail.', how: 'Small, read-only, and able to fetch a signed version.', technical: 'It must check signatures as well, or it is the easiest way in.', inputs: 'A cable or a network', outputs: 'A good slot', connects: 'Update service', topic: 'firmware-security' },
      { id: 'service', name: 'Update service', purpose: 'Brings new versions to thousands of devices.', how: 'In waves: five devices, then five per cent, then all.', inputs: 'A signed file', outputs: 'Downloads, and reports of success', connects: 'Slot B', topic: 'ota-updates' },
      { id: 'sign', name: 'Signing key', purpose: 'Says yes in the name of the maker.', how: 'In a hardware module, used by two people together.', inputs: 'A tested version', outputs: 'A seal', connects: 'Update service', topic: 'hsm', fails: 'If it is stolen, every device accepts the thief’s program.' },
    ] },
  ],
  system: [
    'A protected start has a purpose beyond itself. The key of the encrypted drive is released only after a normal start. A company lets a laptop into its network only if its report is clean. A maker can promise that a stolen device is worth little. All of this leans on the same chain.',
    'It also leans on things outside the device: on a signing key that is well kept, on a build system that signs only what was reviewed, and on somebody who still writes updates in year eight. The [software supply chain](/learn/software-supply-chain) is the continuation of this lesson to the left of the first box.',
    ...simply('Look at your own computer. On Windows, type `msinfo32` into the search and open it. The line “Secure Boot State” says On or Off. Another line, “BIOS Version/Date”, shows how old your firmware is. If it is several years old, look for an update on the page of the maker, and only there.'),
    ...technically('`Confirm-SecureBootUEFI` in an administrator’s PowerShell answers True or False. On Linux, `mokutil --sb-state` and `fwupdmgr security` look at the same matters and change nothing. For your own product, write one page: which key checks which stage, who can change it, which input is not covered by a signature, and what happens at each step if the power fails. Then hand the page to somebody who was not involved.'),
  ],
  security: [
    'A small threat model. What is worth protecting: that only approved code runs, and that the device can always be repaired. From whom: malware with full rights that wants to survive, somebody with a few minutes at the device, a careless update, a thief of keys. What remains: flaws in approved code, until it is on the forbidden list.',
    { type: 'concepts', items: [
      { name: '1. Begin in hardware', body: 'If the first check lies in rewritable memory, the chain hangs in the air.' },
      { name: '2. Check everything that changes behaviour', body: 'Code, settings, command line, start-up pictures. A picture decoder in the firmware is code that reads foreign data.' },
      { name: '3. Lock the flash early', body: 'And open it only for an update that has already been checked.' },
      { name: '4. Keep a way back', body: 'Two slots or a rescue system. Raise the counter last.' },
      { name: '5. Keep the lists fresh', body: 'Firmware updates and new entries in dbx belong into the ordinary update plan.' },
      { name: '6. Compare', body: 'Collect the versions and measurements of all your devices. One that differs from its nineteen siblings deserves a look.' },
    ] },
    'How is a harmful change in the firmware noticed? By reports from the TPM that do not fit. By a comparison of the flash content with the file of the maker. By settings that changed without a reason, such as secure boot being off. If you suspect one, do not reinstall and hope. Take the device off the network, and use the maker’s own way of writing the firmware anew, or replace the board.',
  ],
  takeaways: [
    'Each stage checks the next. The first is checked by nobody, so it must be small and unchangeable.',
    'A seal proves who approved a program. It does not prove that the program is good.',
    'Secure boot refuses, measured boot records, verified boot goes on checking while the system runs.',
    'Forbidden lists and version counters deal with genuine programs that are no longer safe.',
    'A good update can be interrupted at any point. The oldest allowed version is raised at the very end.',
    'Firmware survives a new system and a new drive. Update it, and take unexplained changes seriously.',
  ],
  check: { questions: [
    ask('fb-first', 'concept', 'Why must the first stage be unchangeable, although this means that its errors stay for ever?',
      wrong('Because ROM is faster than flash', 'Speed plays no part here. The first stage is tiny.'),
      right('Because nothing comes before it that could notice a change', 'Every later stage has a predecessor that checks it. The first has none.'),
      wrong('Because the law demands it', 'Some rules ask for a protected start, but this follows from the logic of the chain.')),
    ask('fb-hole', 'choice', 'A signed bootloader has a serious flaw. The maker has published a corrected version. Is a computer with secure boot now safe?',
      wrong('Yes, because old versions lose their signature', 'A signature does not disappear. The old file still fits the old key.'),
      wrong('Yes, as soon as the corrected version is installed', 'An attacker could bring the old, genuine file along and start that one.'),
      right('Only when the old version is on the forbidden list as well', 'Then it is refused in spite of its genuine seal.')),
    ask('fb-order', 'scenario', 'An update program writes the new version, raises the oldest allowed version, restarts, and then runs a self-test. What can happen?',
      right('If the new version fails, the old one is refused, and nothing is left to start', 'The counter closes the way back too early. It belongs after the self-test.'),
      wrong('Nothing, since the new version was signed', 'The signature says who approved it. It can still crash on this device.'),
      wrong('The device loses its key', 'The keys are not touched by an update.')),
    ponder('fb-page', 'practice', 'Take a device that you know, or the ovens of the bakery, and write down for each stage of its start: who checks it, with which key, and what would not be noticed.', 'For the oven, for example. ROM: checked by nobody, unchangeable. An error in it would stay. Bootloader: checked by the ROM with the key whose fingerprint is in the fuses. Not noticed: a flaw in a signed bootloader. Application: checked by the bootloader, and its version compared with the counter. Not noticed: a crash on older hardware. Settings such as the address of the server: checked by nobody. That is a gap: whoever can write them can send the oven to another server. They should be signed, or the server should have to prove its name.'),
    ponder('fb-off', 'scenario', 'A colleague switched off secure boot on a company laptop because a tool did not start. What do you say, and what do you do?', 'Ask first which tool it is and what it is needed for. With secure boot off, anything can put itself before the system, and the sealed drive key may no longer be released, so that a recovery number is asked for. Look for a signed version of the tool, or run it in a virtual machine. If it is really needed, use a separate computer without company data. Then switch secure boot on again, check that the state is reported centrally, and talk about how people can ask for such a tool next time.'),
  ] },
  related: [
    { label: 'Start only what you trust', to: '/lab/hardware-security/secure-boot', why: 'Follow the chain, and break it at each link.' },
    { label: 'Update without risk', to: '/lab/hardware-security/firmware-update', why: 'Four troubles, and the answer to each.' },
    { label: 'Secure or measured?', to: '/visualizations/measured-boot', why: 'One refuses, the other writes down.' },
    { label: 'A secure boot, in small', to: '/security/projects/secure-boot-model', why: 'Build four stages with real signatures.' },
    { label: 'From source to firmware', to: '/learn/from-source-to-firmware', why: 'How the file came about that is checked here.' },
  ],
  references: [
    cite('espSecureBootS3', 'Room for up to three keys, each of which can be withdrawn.'),
    cite('uefiSecure', 'Platform key, exchange keys, allowed and forbidden lists.'),
    cite('msBoot', 'The four protections in the start of Windows, and what an owner may change.'),
    cite('msSecureBoot', 'The certificates of 2011, which began to expire in June 2026.'),
    cite('nist800193', 'Protect, detect and recover.'),
    cite('nist800147', 'Authenticated updates and protected flash.'),
    cite('lvfsHsi', 'Which protections of the firmware can be checked, and the platform keys that leaked in 2022.'),
    cite('espSecureBoot', 'The same chain on a small chip.'),
  ],
} satisfies Lesson
