import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'windows-system',
  intro: [
    ...simply('Windows 11 looks new. Below the surface it is a descendant of Windows NT, which appeared in 1993. Since then nearly everything has been replaced, but one promise stayed: programs that people depend on should go on working. Much of what seems odd about Windows is the price of that promise.'),
    ...technically('Microsoft does not publish the source of the kernel, but documents its structure for people who write drivers and programs: managers in the kernel, a layer for hardware, subsystems in user mode. From those pages a reliable outline can be drawn. Where the documents end, this study ends too.'),
  ],
  facts: [
    { title: 'Structure', list: [
      { name: 'First version of this line', value: 'Windows NT 3.1, 27 July 1993', evidence: 'verified', source: 1 },
      { name: 'In kernel mode', value: 'The kernel, managers for memory, processes, input and output and more, drivers, and the hardware abstraction layer', evidence: 'verified', source: 2 },
      { name: 'What the kernel itself does', value: 'Basic things only, such as choosing threads and passing on interrupts', evidence: 'verified', source: 3 },
      { name: 'Is it a microkernel?', value: 'No. Microsoft says that the word does not apply to it', evidence: 'verified', source: 3 },
      { name: 'Hardware abstraction layer', value: 'Hides the differences between boards from the rest of the system', evidence: 'verified', source: 4 },
      { name: 'Windows and text on the screen', value: 'Partly handled in kernel mode since NT 4.0', evidence: 'verified', source: 5, note: 'From an older book on Microsoft’s site. It was done for speed.' },
    ] },
    { title: 'Editions and support', list: [
      { name: 'New versions', value: 'One a year, in the second half', evidence: 'verified', source: 6 },
      { name: 'Corrections', value: 'On the second Tuesday of each month. Each contains all earlier ones', evidence: 'verified', source: 6 },
      { name: 'Support for one version', value: '24 months for Home and Pro, 36 for Enterprise and Education', evidence: 'verified', source: 6 },
      { name: 'What Windows 11 demands', value: 'A 64-bit processor with two cores, 4 GB of memory, UEFI able to use secure boot, and a TPM 2.0', evidence: 'verified', source: 7 },
    ] },
    { title: 'Old programs', list: [
      { name: '32-bit programs', value: 'Run on 64-bit Windows through a layer called WOW64', evidence: 'verified', source: 8 },
      { name: '16-bit programs', value: 'Do not run on 64-bit Windows', evidence: 'verified', source: 8 },
      { name: 'Programs for Intel and AMD on an Arm PC', value: 'Are translated block by block while they run, and the result is kept for the next time', evidence: 'verified', source: 9 },
      { name: 'Drivers on an Arm PC', value: 'Are not translated. They have to be made for Arm', evidence: 'verified', source: 9 },
    ] },
    { title: 'Linux inside Windows', list: [
      { name: 'WSL 2', value: 'A real Linux kernel in a small virtual machine that is looked after for you', evidence: 'verified', source: 10 },
      { name: 'Who builds that kernel', value: 'Microsoft, from the public source', evidence: 'verified', source: 10 },
      { name: 'WSL 1, the earlier way', value: 'Translated Linux system calls, without a Linux kernel', evidence: 'verified', source: 10 },
      { name: 'Speed gain in unpacking an archive', value: 'Up to 20 times', evidence: 'claim', source: 10, note: 'Microsoft, about an early version of WSL 2 against WSL 1.' },
    ] },
    { title: 'A wall behind the kernel', list: [
      { name: 'Virtualization-based security', value: 'The hypervisor keeps a separate area that the normal kernel cannot reach', evidence: 'verified', source: 11, note: 'The design assumes that the kernel may have been taken over.' },
      { name: 'Memory integrity', value: 'Decides in that area which code may run in the kernel', evidence: 'verified', source: 12 },
      { name: 'Is it on in your PC?', value: 'On many new Windows 11 devices by default. It depends on hardware and drivers', evidence: 'verified', source: 12 },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'The outline that Microsoft’s documents give. The managers in the kernel are drawn as one box. In reality they are many, and they call each other directly.', drawing: {
    label: 'Programs, services and the Linux subsystem in user mode, system libraries below them, then the kernel with its managers and drivers, the hardware layer, and a hypervisor with a protected area.',
    nodes: { app: ['Program', 0, 0, 'machines'], old: ['32-bit program with WOW64', 1, 0, 'machines'], service: ['Services', 2, 0, 'code'], ntdll: ['System libraries', 1, 1, 'code'], exec: ['Managers in the kernel', 1, 2, 'code'], drivers: ['Drivers', 2, 2, 'code'], kernel: ['Kernel', 0, 2, 'code'], hal: ['Hardware abstraction layer', 2, 3, 'code'], secure: ['Protected area', 3, 2, 'connection'], hw: ['Hardware', 3, 3, 'matter'] },
    links: ['app>ntdll', 'old>ntdll', 'service>ntdll', 'ntdll>exec: system calls', 'exec<>kernel', 'exec<>drivers', 'exec>hal', 'drivers>hw', 'hal<>hw', 'secure>drivers: may it run?'],
    frames: [{ name: 'Kernel mode', from: [0, 2], to: [2, 3] }],
  } },
  lessons: [
    { title: 'Never break the old program', blocks: [
      ...simply('A company has a program for its warehouse. The firm that wrote it no longer exists. If the next Windows did not run it, the company would not buy the next Windows. So Windows carries layers whose only task is to look like an earlier time.'),
      ...technically('The layers are visible. A 32-bit program sees its own system folder and its own part of the registry. A program that asks for the version of Windows is told the number of Windows 8, unless it declares that it knows newer ones. And applying a compatibility setting changes what single functions answer, without touching the program.'),
      { type: 'concepts', items: [
        { name: 'The gain', body: 'Decades of software, tools and knowledge remain useful.' },
        { name: 'The price', body: 'Old interfaces have to be kept, tested and protected. Every one of them is something an attacker can try.' },
      ] },
    ] },
    { title: 'Three systems, one question', blocks: [
      ...simply('Who may change the system? In Linux, the answer lies in public: you, if you want to. In iOS, only Apple. Windows stands in between. You can install drivers and services of your own, but the kernel accepts only drivers that carry a valid signature.'),
      ...technically('That makes drivers the sensitive point. They run with full rights and come from hundreds of companies. Microsoft’s answer goes in two directions: more drivers in user mode, and a check of kernel code from a place that a compromised kernel cannot reach.'),
      { type: 'examples', items: [{ title: 'Windows internals', body: 'Executive, registry, services, and how they work together.', to: '/learn/windows-internals' }, { title: 'User space and kernel space', body: 'Let a driver crash in three designs.', to: '/visualizations/kernel-and-user-space' }, { title: 'A Linux system', body: 'The same question, answered in public.', to: '/how-things-work/case-studies/linux-system' }] },
    ] },
    { title: 'Check it on your own PC', blocks: [
      'All of these only look.',
      { type: 'concepts', items: [
        { name: 'Version', body: 'Press the Windows key and R, and type `winver`. Compare the version with Microsoft’s list, and see how long it will be supported.' },
        { name: 'Old programs', body: 'In Task Manager, add the column “Platform” or “Architecture” to the details. You will be surprised how many 32-bit programs are running.' },
        { name: 'The protected area', body: 'Open Windows Security, then “Device security” and “Core isolation”. There it says whether memory integrity is on. If not, it names the driver in the way.' },
      ] },
    ] },
  ],
  unknown: [
    { what: 'The source of the kernel', why: 'It is not public. Debug symbols, documents and observation let researchers describe much of it, but those descriptions are not Microsoft’s.' },
    { what: 'The numbers of the system calls', why: 'They change between versions and are not documented on purpose. Programs are meant to use the libraries, never the calls themselves.' },
    { what: 'What your PC maker added', why: 'Drivers and services from the maker belong to a new PC as well, and are rarely described anywhere.' },
  ],
  references: [cite('windowsNt30', 'The date of the first Windows NT.'), cite('msComponents', 'User mode, kernel mode and the managers.'), cite('msKernelLib', 'What the kernel in the narrow sense does.'), cite('msHal', 'The layer for hardware.'), cite('windowsNtBook', 'Structure of Windows NT, and the move of graphics into the kernel.'), cite('windows11Releases', 'Versions, rhythm and support.'), cite('windows11Needs', 'What a PC must have.'), cite('wow64', '32-bit and 16-bit programs.'), cite('windowsArm', 'Translation on Arm PCs.'), cite('msWsl', 'Two ways to run Linux programs.'), cite('msVbs', 'An area that the kernel cannot reach.'), cite('msSecureKernel', 'Checking kernel code from outside, and where it is switched on.')],
} satisfies CaseStudy
