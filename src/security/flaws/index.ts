import { cite } from '@/content/sources'
import type { Reference } from '@/content/types'
import type { Flaw } from '../types'
import { flawList } from './catalogue'

const page = (title: string, publisher: string, url: string) => (supports: string): Reference => ({ title, publisher, url, supports })
const heartbleedAdvisory = page('OpenSSL security advisory of 7 April 2014', 'OpenSSL', 'https://openssl-library.org/news/secadv/20140407.txt')
const heartbleedPage = page('The Heartbleed Bug', 'Codenomicon', 'https://heartbleed.com/')
const boothole = page('There’s a hole in the boot', 'Eclypsium', 'https://eclypsium.com/blog/theres-a-hole-in-the-boot/')
const sbat = page('UEFI shim bootloader, revocation by generation (SBAT)', 'shim project', 'https://github.com/rhboot/shim/blob/main/SBAT.md')
const krack = page('Key reinstallation attacks: breaking WPA2 by forcing nonce reuse', 'KU Leuven', 'https://www.krackattacks.com/')
const log4shell = page('Mitigating Log4Shell and other Log4j-related vulnerabilities', 'CISA', 'https://www.cisa.gov/news-events/cybersecurity-advisories/aa21-356a')
const log4j = page('Apache Logging Services, security', 'Apache Software Foundation', 'https://logging.apache.org/security.html')
const xzReport = page('Backdoor in upstream xz/liblzma leading to SSH server compromise', 'oss-security mailing list', 'https://www.openwall.com/lists/oss-security/2024/03/29/4')
const xzProject = page('XZ Utils backdoor', 'XZ Utils project', 'https://tukaani.org/xz-backdoor/')
const blacksmith = page('Blacksmith: Rowhammer in the frequency domain', 'ETH Zurich', 'https://comsec.ethz.ch/research/dram/blacksmith/')
const bitlocker = page('BitLocker countermeasures', 'Microsoft Learn', 'https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/countermeasures')

const flaw = (id: string, about: Omit<Flaw, 'id' | 'name' | 'year' | 'kind' | 'line' | 'topic'>): Flaw => ({ ...flawList.find((x) => x.id === id)!, ...about })

/** Documented flaws, each on the same points. Principles and repairs, never a recipe. */
export const flaws: Flaw[] = [
  flaw('spectre-bounds', {
    numbers: ['CVE-2017-5753'],
    affected: 'Nearly every fast processor that guesses ahead. The Linux documentation names lines of Intel, AMD, IBM and Apple, the higher ARM and MIPS processors, and adds “most other high performance CPUs”.',
    feature: 'Branch prediction. While a check is still being worked out, the processor guesses its result and carries on. If the guess was wrong, it throws the results away.',
    weakness: 'What was thrown away has already been through the [[cache]]. A value that the program should never have touched decides which line was loaded, and that can be found out later by timing.',
    boundary: 'The border inside one program, such as a sandbox for foreign code, and the border between a program and the kernel when the kernel checks a number that the program handed over.',
    impact: 'Memory can be read that a check was meant to protect. Nothing is changed or destroyed. The attacker needs to run code on the machine, or to make a suitable piece of existing code run with chosen values.',
    mitigation: ['Compilers and kernels force the index into its range even while guessing, or put a barrier behind the check. In Linux this is done place by place.', 'Browsers keep each website in a process of its own, so that there is less to find in the same memory.', 'Secrets are kept out of processes that run foreign code.'],
    remains: 'There is no switch that turns it off. The kernel’s own documentation says that protection is added case by case, without a guarantee that every place is covered.',
    status: 'Still relevant. It follows from the way in which fast processors work, so new processors have it too, and software goes on carrying the repair.',
    see: '/visualizations/speculation-trace',
    references: [cite('spectre', 'The original paper, with both variants.'), cite('kernelSpectre', 'Affected processors, repairs in Linux, and what is not guaranteed.')],
  }),
  flaw('spectre-branch', {
    numbers: ['CVE-2017-5715'],
    affected: 'The same wide range of fast processors as variant 1. How serious it is differs much from one model to the next.',
    feature: 'Prediction of indirect jumps, whose target is only known when it has been read from memory. The processor remembers where a jump went last time.',
    weakness: 'On affected processors, this memory of jumps could be trained by one program and used by another, or by the kernel. The kernel then guesses its way into a piece of code that somebody else has chosen.',
    boundary: 'Between programs, between program and kernel, and between virtual machines on one computer.',
    impact: 'Confidential memory of the kernel, of another program or of a neighbouring machine can be read slowly, by somebody who may already run code there.',
    mitigation: ['Retpolines: a way of writing indirect jumps that leads the guess into a harmless loop.', 'Enhanced IBRS, a mode of newer processors that keeps the predictions of different privileges apart. Linux prefers it where it exists.', 'Clearing the predictor when switching between programs or machines that do not trust each other.', 'Microcode and firmware updates that bring the necessary instructions.'],
    remains: 'In later research, the history of branches could still influence the kernel in spite of the newer hardware mode. Linux has a protection of its own against this, called BHI. More variants may follow.',
    status: 'Repaired in many layers, and watched. On Linux, the files below `/sys/devices/system/cpu/vulnerabilities/` say what the running machine does about it.',
    see: '/visualizations/speculation-trace',
    references: [cite('spectre', 'How the training of predictions works in principle.'), cite('kernelSpectre', 'Retpolines, enhanced IBRS and branch history injection.')],
  }),
  flaw('meltdown', {
    numbers: ['CVE-2017-5754'],
    affected: 'Intel processors with out-of-order execution of the time. The authors also succeeded on one processor by Samsung, and ARM named its Cortex-A75. They did not succeed on processors by AMD.',
    feature: 'Out-of-order execution. The processor works on later instructions before it knows whether an earlier one is allowed.',
    weakness: 'On affected processors, a forbidden read delivered its value to the following instructions before the refusal took effect. The refusal came, but a trace was left in the [[cache]].',
    boundary: 'The most important border in a computer: between a program and the kernel, whose memory was mapped into every program and only marked as forbidden.',
    impact: 'An ordinary program could read the memory of the kernel, and through it much of the memory of the whole machine. In the paper, up to 503 KB a second.',
    mitigation: ['Page table isolation: while a program runs, the kernel’s memory is hardly mapped at all. What is not there cannot be guessed. In Linux it is called PTI, and began as KAISER.', 'Processors in which the check comes before the value is passed on.', 'Updates of the operating system, which switch the protection on by themselves where it is needed.'],
    remains: 'Changing the tables at each entry into the kernel costs time, more for programs that call it often. Processors with process context identifiers lose less. A few small pieces of the kernel must stay visible.',
    status: 'Closed by updates since 2018. Newer processors report that they are not affected. An old machine without updates still is.',
    see: '/visualizations/speculation-trace',
    references: [cite('meltdown', 'The original paper, with affected processors and measured speeds.'), cite('pti', 'How Linux separates the tables, and what it costs.')],
  }),
  flaw('data-sampling', {
    numbers: ['CVE-2018-12126', 'CVE-2018-12127', 'CVE-2018-12130', 'CVE-2019-11091'],
    affected: 'A wide range of Intel processors. According to the Linux documentation, processors of AMD and other makers do not have this flaw, nor do Intel models that report it as repaired.',
    feature: 'Small buffers inside the core, which hold data on its way to and from memory, and can hand it on at once.',
    weakness: 'When a load runs into trouble, an affected processor could pass on, while guessing, whatever happened to lie in such a buffer, even if it belonged to somebody else.',
    boundary: 'Programs, kernel and virtual machines that share a core, one after another or at the same time through simultaneous multithreading.',
    impact: 'Scraps of foreign data can be sampled. The attacker cannot choose an address, and has to collect much and sort it afterwards.',
    mitigation: ['The kernel clears the buffers before it hands the core back to a program or a virtual machine. This needs new microcode.', 'Simultaneous multithreading is switched off, or the two halves of a core only get work that trusts each other.', 'Processors without the flaw.'],
    remains: 'With multithreading on, a neighbour on the same core may still see something. Whether to switch it off is a decision about risk and speed. With old microcode, the kernel can only try its best.',
    status: 'Repaired by updates on affected machines. It was the first of several flaws around such buffers, and more recent ones have protections of their own in Linux.',
    see: '/learn/cpu-vulnerabilities',
    references: [cite('intelSpec', 'Affected processors, the four CVE numbers, and the repairs in Linux.'), cite('hwVuln', 'The list of related flaws that the kernel knows.')],
  }),
  flaw('rowhammer', {
    numbers: ['CVE-2021-42114'],
    affected: 'DRAM, the main memory of nearly every computer. In the study of 2014, 110 of 129 modules showed errors, among them all from 2012 and 2013. The CVE number belongs to a study of 2021, in which all 40 tested DDR4 modules could be made to err.',
    feature: 'Very small memory cells, very close together. Each is a tiny capacitor that loses its charge, and is therefore refreshed again and again, usually within 64 ms.',
    weakness: 'Opening and closing one row very often disturbs its neighbours. If their cells lose too much charge before the next refresh, bits turn over.',
    boundary: 'The separation of memory between programs. The tables that guard it lie in the same memory, and are nothing but bits there.',
    impact: 'Data changes that nobody wrote. Researchers have shown that this can lead from a wrong bit to more rights. Without intention, it is rare.',
    mitigation: ['Memory with error correction repairs single wrong bits, and reports them.', 'Memory chips watch for rows that are opened too often, and refresh their neighbours. This is called target row refresh (TRR).', 'More frequent refreshing, at the price of speed and power.', 'New generations of memory with better counting.'],
    remains: 'Error correction gives up when several bits in one word are wrong. The study of 2021 found patterns that the protection in DDR4 did not notice. A module cannot be patched, only replaced.',
    status: 'Open in principle, and made much harder in practice. New modules get new protections, and research keeps testing them.',
    see: '/visualizations/rowhammer-rows',
    references: [cite('rowhammerCacm', 'The first broad study, with 129 modules, causes and remedies.'), blacksmith('All 40 tested DDR4 modules, and the CVE number.')],
  }),
  flaw('cold-boot', {
    numbers: [],
    affected: 'Computers with DRAM whose disk encryption keeps the key in memory while the machine is on or asleep. The study of 2008 showed it for BitLocker, FileVault and other programs of that time.',
    feature: 'Main memory that has to be refreshed all the time, and was believed to be empty as soon as the power is gone.',
    weakness: 'It fades slowly. At normal temperature, the machines in the study kept something for about 2.5 to 35 seconds, and cooled memory kept it for much longer.',
    boundary: 'Between a locked or sleeping computer and a person who holds it in their hands.',
    impact: 'Someone with the machine in front of them could recover the key of an encrypted drive, and with it all files. It needs physical access within a short time.',
    mitigation: ['Switch the computer off, or let it hibernate, before it leaves your sight. Sleep is not enough.', 'Ask for a PIN before the key is released at all. Microsoft recommends this together with the TPM for such cases.', 'Firmware that clears memory at the start, and settings that do not allow starting from foreign media.', 'Processors that encrypt all of memory with a key that never leaves the chip.'],
    remains: 'A key that is in use has to be somewhere. As long as the machine is awake, its owner’s absence is the risk.',
    status: 'Known, and part of the threat models of drive encryption. How well a particular computer is protected depends on its firmware, its settings and its habits.',
    see: '/security/tables#physical-threats',
    references: [cite('coldboot', 'The study of 2008, with measured times and countermeasures.'), bitlocker('What Microsoft recommends against keys that remain in memory.')],
  }),
  flaw('boothole', {
    numbers: ['CVE-2020-10713'],
    affected: 'The bootloader GRUB2 in nearly all versions signed until then. Because its signature was accepted almost everywhere, computers with Secure Boot were concerned even if they used no GRUB2 at all.',
    feature: '[[secure-boot|Secure Boot]] checks the signature of a bootloader. The bootloader then reads its settings from a text file, `grub.cfg`, which is usually not signed.',
    weakness: 'GRUB2 did not check the length of what it read from this file. Too long an entry could overwrite its memory, before the operating system had even begun.',
    boundary: 'Between a signed, trusted program and an unsigned file that it trusted without looking.',
    impact: 'Somebody with administrator rights could run code before the system starts, and stay there after a new installation, although Secure Boot was on.',
    mitigation: ['New versions of GRUB2 and of the small loader before it, signed again.', 'The old versions go onto the list of forbidden programs in the firmware, called dbx.', 'In this order: a computer whose bootloader is forbidden before it was renewed does not start any more.', 'Revoking by generation instead of by single file, an idea called SBAT that came out of this case.'],
    remains: 'A signature says who made a program, and nothing about its mistakes. The list in the firmware is small: this one case filled about a third of the room that is typically available.',
    status: 'Repaired in current systems. A computer whose list of forbidden programs was never updated still accepts the old bootloaders.',
    see: '/learn/firmware-and-secure-boot',
    references: [boothole('The report of those who found it, with CVE number, conditions and repair.'), sbat('How much room the revocation took, and the new way to do it.')],
  }),
  flaw('krack', {
    numbers: ['CVE-2017-13077', 'CVE-2017-13078', 'CVE-2017-13079', 'CVE-2017-13080', 'CVE-2017-13081', 'CVE-2017-13082', 'CVE-2017-13084', 'CVE-2017-13086', 'CVE-2017-13087', 'CVE-2017-13088'],
    affected: 'The handshake of WPA2, and with it nearly every Wi-Fi device of the time, whatever its maker. Mostly the joining device, not the access point.',
    feature: 'Four messages with which device and access point agree on a fresh key. Radio loses messages, so the third one may be sent again.',
    weakness: 'A device that received the third message again installed the same key again, and began to count its packets from the start. A number that must be used only once was then used twice.',
    boundary: 'Between the devices of a protected network and everybody within reach of its radio.',
    impact: 'Packets could be decrypted, and in some set-ups changed. The Wi-Fi password itself was not revealed. The attacker had to be near.',
    mitigation: ['Updates that install a key only once. They work together with devices that have none.', 'Encryption above the Wi-Fi, such as HTTPS or a VPN, still protected the content.', 'Changing the password did not help, since it was never lost.'],
    remains: 'Devices that no longer receive updates keep the flaw. In many homes these are cameras, plugs and old phones.',
    status: 'Repaired by updates since it became public in 2017. The case is remembered because the mistake was in the standard itself, and correct implementations had it too.',
    see: '/learn/wifi-security-and-troubleshooting',
    references: [krack('The explanation by those who found it, with all CVE numbers and answers to questions.'), cite('wpa3', 'What came after WPA2.')],
  }),
  flaw('heartbleed', {
    numbers: ['CVE-2014-0160'],
    affected: 'OpenSSL 1.0.1 up to 1.0.1f, and an early test version of 1.0.2. Older branches did not have the flaw.',
    feature: 'The heartbeat, a small extension of TLS. One side sends a few bytes and their number, and the other returns them, to show that the connection lives.',
    weakness: 'The number was believed. If a message claimed to be longer than it was, the answer was filled up with whatever lay behind it in memory. One comparison was missing.',
    boundary: 'Between a server and anybody who can connect to it, before any login. It also worked in the other direction, from server to client.',
    impact: 'Up to 64 KB of memory with each answer, as often as somebody asked. In it could be passwords, content, and the private key of the server. Usually no log showed it.',
    mitigation: ['Update to 1.0.1g, which adds the check.', 'Then new keys and new certificates, and the old ones revoked.', 'Only after that new passwords, and an end to all open sessions.'],
    remains: 'What was read cannot be called back. Traffic recorded earlier could be opened with a stolen key, unless every connection had used [[forward-secrecy]].',
    status: 'Repaired in April 2014, two years after the first affected version. Only very old systems can still have it. The lesson about lengths that are believed is still current.',
    see: '/learn/tls-and-certificates',
    references: [heartbleedAdvisory('The missing check, affected versions, and the repair.'), heartbleedPage('What could leak, and the order in which to recover.')],
  }),
  flaw('log4shell', {
    numbers: ['CVE-2021-44228'],
    affected: 'Log4j, a library for writing logs in Java programs, versions 2.0-beta9 to 2.14.1. It was built into a great many products, often without their users knowing.',
    feature: 'Log4j could replace certain expressions in a text by a value. One of them, JNDI, was able to fetch that value from another server.',
    weakness: 'The replacement was also done in the text that was only meant to be written down. Whoever could get a text into the log, a user name for example, could make the server fetch and start something.',
    boundary: 'Between text from strangers and commands to the program. A log entry was taken for an instruction.',
    impact: 'Foreign code could run on the server, without a login. Apache gave it the highest score, 10.0. Authorities in several countries reported that it was being exploited.',
    mitigation: ['Update. The first repair, 2.15.0, was not complete, and further versions followed within days. The advice of December 2021 was 2.17.0 or newer.', 'Find out where the library is at all. Those who had a list of the parts in their software were quicker.', 'Servers that may not open connections to the outside cannot fetch anything.', 'Search the logs for traces from the time before the update.'],
    remains: 'Programs that nobody maintains any more, and copies hidden inside other archives. An update closes the hole, but does not remove an intruder who was already there.',
    status: 'Repaired in the library since December 2021. Old installations are still found, so it belongs on every list of things to check.',
    see: '/learn/injection-flaws',
    references: [log4shell('Affected versions, repairs and advice, by authorities of five countries.'), log4j('The entry of the makers, with the score, and the later corrections.'), cite('cisaKev', 'The catalogue of flaws that are known to be exploited.')],
  }),
  flaw('xz', {
    numbers: ['CVE-2024-3094'],
    affected: 'The release archives of XZ Utils 5.6.0 and 5.6.1, a tool for compression that is part of nearly every Linux system. They had reached test versions of some distributions, and hardly any stable one.',
    feature: 'Open source projects are often kept alive by one or two people, and are glad about help. Their finished archives may contain more than the public source.',
    weakness: 'A helper who had been given the right to publish put a hidden change into the archives. A part of it was missing in the public source, and the rest was disguised as test files.',
    boundary: 'Between a project and all who build on it. On some systems the login service SSH loaded this library indirectly, although it needs no compression.',
    impact: 'On such systems, the changed library reached into the check of a key at login. According to the authorities, this may have allowed access by strangers.',
    mitigation: ['Go back to a version without the change, such as 5.4.6, as CISA advised.', 'Compare the finished archive with the public source, or build from the source yourself.', 'Do not load libraries into a login service that it does not need.', 'Support small projects on which much depends, with time and money.'],
    remains: 'Trust that is built up over years is hard to test with a tool. It was found because one developer wondered why logins took half a second longer.',
    status: 'Found and made public in March 2024, before the affected versions had spread widely. The project removed them, and its founder took over again.',
    see: '/learn/software-supply-chain',
    references: [cite('xzAdvisory', 'Affected versions, and the advice to go back.'), xzReport('The first report, with what was observed.'), xzProject('The statement of the project itself.')],
  }),
]
export * from './catalogue'
