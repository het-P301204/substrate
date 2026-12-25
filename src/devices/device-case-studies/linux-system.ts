import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'linux-system',
  intro: [
    ...simply('Nobody sells “the Linux”. There is a kernel, written by thousands of people. There are libraries, a first process, a shell and tens of thousands of programs, each with its own makers. A distribution collects them, makes them fit together, and gives the result a name. This study takes such a system apart along those seams.'),
    ...technically('Everything here can be checked in public: source code, build rules, release dates and even arguments between developers. The interesting question is therefore not what is inside, but who decides, how changes travel from a developer to your computer, and which boundaries are kept stable.'),
  ],
  facts: [
    { title: 'The kernel', list: [
      { name: 'Who releases it', value: 'Linus Torvalds releases the main line, and named maintainers look after the stable ones', evidence: 'verified', source: 1 },
      { name: 'Rhythm', value: 'A new version every 9 to 10 weeks', evidence: 'verified', source: 1 },
      { name: 'How a version comes about', value: 'Two weeks for new things, then six to ten weeks for corrections only', evidence: 'verified', source: 2 },
      { name: 'Long-term versions', value: 'Several, which receive corrections for years', evidence: 'verified', source: 1 },
      { name: 'Licence', value: 'GPL version 2, with a note that ordinary programs may use the kernel’s calls without coming under it', evidence: 'verified', source: 3 },
      { name: 'Languages', value: 'C, with some assembly, and Rust as an option', evidence: 'verified', source: 4 },
    ] },
    { title: 'Around the kernel', list: [
      { name: 'C library, glibc', value: 'Gives programs their basic functions, and makes the kernel’s calls for them', evidence: 'verified', source: 5, note: 'Begun around 1988, so it is older than Linux.' },
      { name: 'C library, musl', value: 'A smaller one with the same task', evidence: 'verified', source: 6 },
      { name: 'First process, systemd', value: 'Starts and watches everything else on most large distributions', evidence: 'verified', source: 7, note: 'Not on all of them. Alpine, for example, does without.' },
      { name: 'Shell, desktop, tools', value: 'Interchangeable, and different on each system', evidence: 'principle' },
    ] },
    { title: 'Debian 13, a large distribution', list: [
      { name: 'Packages', value: '69,830', evidence: 'verified', source: 8 },
      { name: 'Kernel', value: '6.12, a long-term version', evidence: 'verified', source: 8 },
      { name: 'Support', value: 'Five years', evidence: 'verified', source: 8 },
      { name: 'Processors', value: 'Several, among them RISC-V with 64 bits, for the first time officially', evidence: 'verified', source: 8 },
      { name: 'Who owns it', value: 'Nobody. It is a project of volunteers with a written social contract', evidence: 'verified', source: 9 },
    ] },
    { title: 'Other ways to put it together', list: [
      { name: 'Alpine', value: 'musl and BusyBox. A container needs no more than 8 MB', evidence: 'verified', source: 10 },
      { name: 'Arch', value: 'No versions at all. It is updated in small steps, all the time', evidence: 'verified', source: 11 },
      { name: 'What your server supplier changed', value: 'Many distributions keep kernels of their own, with corrections they chose themselves', evidence: 'verified', source: 1 },
      { name: 'Which one is best', value: 'Depends on who will look after it, and for how long', evidence: 'principle' },
    ] },
  ],
  diagram: { evidence: 'principle', caption: 'The seams of a Linux system. Every box comes from a different project. The distribution picks a version of each, builds them, and tests them together.', drawing: {
    label: 'Projects deliver the kernel, the C library, systemd and programs. The distribution turns them into signed packages, which a package manager installs on the computer, where the parts work on top of one another.',
    nodes: { up1: ['Kernel project', 0, 0, 'code'], up2: ['Libraries', 1, 0, 'code'], up3: ['systemd', 2, 0, 'code'], up4: ['Thousands of programs', 3, 0, 'code'], distro: ['Distribution: choose, build, sign', 1, 1, 'connection'], repo: ['Package server', 2, 1, 'connection'], apps: ['Programs and shell', 3, 2, 'machines'], libc: ['C library', 2, 2, 'code'], kernel: ['Kernel', 1, 2, 'code'], hw: ['Hardware', 0, 2, 'matter'] },
    links: ['up1>distro', 'up2>distro', 'up3>distro', 'up4>distro', 'distro>repo: signed packages', 'repo>libc: install', 'apps>libc', 'libc>kernel: system calls', 'kernel<>hw'],
    frames: [{ name: 'Your computer', from: [0, 2], to: [3, 2] }],
  } },
  lessons: [
    { title: 'The boundary that never moves', blocks: [
      ...simply('A program that was built twenty years ago can still run on today’s kernel. The kernel may change completely inside, but the way programs ask for something stays as it was. That is why so many different projects can fit together without talking to each other every day.'),
      ...technically('The system call interface is treated as stable, and additions are reviewed with the thought that they must be supported for ever. Inside the kernel there is no such promise: functions for drivers change from version to version. This is why drivers live in the kernel’s own source tree, and why modules kept outside it have to be built again for each kernel.'),
      { type: 'examples', items: [{ title: 'System calls', body: 'One request, through the door and back.', to: '/learn/system-calls' }, { title: 'Linux internals', body: 'A map of the running system.', to: '/learn/linux-internals' }] },
    ] },
    { title: 'New or steady?', blocks: [
      ...simply('One distribution changes a little every day. Another changes a lot, every two years, and stays calm in between. The first has the newest programs. The second has no surprises. For a server that nobody wants to think about, calm is worth more.'),
      ...technically('“Stable” means here that behaviour does not change, not that it never crashes. Corrections for security are carried back to the old versions. So a version number alone does not tell you whether a hole is closed. Ask the distribution’s own list, not the original project.'),
      { type: 'concepts', items: [
        { name: 'Long-term release', body: 'Servers, machines in a factory, computers of people who do not want to look after them.' },
        { name: 'Rolling release', body: 'Your own computer, new hardware, and if you like to understand what changes.' },
        { name: 'Minimal system', body: 'Containers and small devices. Less inside also means less to patch.' },
      ] },
    ] },
    { title: 'Check it on a system', blocks: [
      'These commands only read. The output is an example.',
      { type: 'code', language: 'bash', title: 'Who made this system?', code: '$ cat /etc/os-release | head -2\nPRETTY_NAME="Debian GNU/Linux 13 (trixie)"\nNAME="Debian GNU/Linux"\n$ uname -r\n6.12.48+deb13-amd64\n$ ps -p 1 -o comm=\nsystemd\n$ ldd --version | head -1\nldd (Debian GLIBC 2.41-12) 2.41', notes: [
        { line: 1, text: 'The distribution introduces itself in this file.' },
        { line: 4, text: 'The kernel’s version. What follows the plus sign was added by the distribution.' },
        { line: 6, text: 'The name of the first process.' },
        { line: 8, text: 'The version of the C library.' },
      ] },
      'Four answers from four projects. Together they are what people call “my Linux”.',
    ] },
  ],
  unknown: [
    { what: 'How many Linux systems there are', why: 'Nobody has to register. Every total is an estimate, and depends on whether phones, routers and televisions are counted.' },
    { what: 'What is in a device with “Linux inside”', why: 'Makers have to hand over the source of the kernel to their customers. Their own programs beside it can stay closed.' },
    { what: 'What firmware does below it', why: 'The files that many network and graphics chips load are finished programs without source. The kernel only passes them on.' },
  ],
  references: [cite('kernelReleases', 'Kinds of releases and who looks after them.'), cite('kernelProcess', 'How a kernel version comes about.'), cite('kernelLicence', 'The licence, and the exception for programs.'), cite('kernelLanguage', 'C, and Rust as an option.'), cite('glibc', 'What the usual C library offers, and its age.'), cite('musl', 'What a C library does, and a smaller one.'), cite('systemdSite', 'What systemd is for.'), cite('debian13', 'Numbers of a current large distribution.'), cite('debianAbout', 'A project without an owner.'), cite('alpine', 'A small distribution and its size.'), cite('archLinux', 'A distribution without versions.'), cite('kernelSyscalls', 'Why a new call has to be planned for ever.')],
} satisfies CaseStudy
