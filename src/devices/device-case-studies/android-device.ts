import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'android-device',
  intro: [
    ...simply('A phone with Android has at least three authors. Google leads the open project that contains the system. The maker of the chip supplies the kernel’s drivers and much of what touches the hardware. The maker of the phone adds its own look and its own apps. For years, updates got stuck between them. This study shows where the seams are, and what was done about them.'),
    ...technically('Android’s architecture documents are public and unusually open about past mistakes. The important ideas are the separation of system and vendor partitions, versioned interfaces between them, one generic kernel with modules for each chip, and system parts that can be updated alone.'),
  ],
  facts: [
    { title: 'What is open, and what is not', list: [
      { name: 'Android Open Source Project', value: 'The complete system, with source, for everybody', evidence: 'verified', source: 1 },
      { name: 'When the source appears', value: 'Twice a year since 2026', evidence: 'verified', source: 1 },
      { name: 'Google’s apps and services', value: 'Not part of it. They need a licence from Google', evidence: 'verified', source: 2 },
      { name: 'The name Android and the Play Store', value: 'Only for devices that meet the compatibility rules and pass the tests', evidence: 'verified', source: 3 },
      { name: 'The bootloader', value: 'Belongs to the maker, and is not public', evidence: 'verified', source: 4 },
    ] },
    { title: 'The seam between system and hardware', list: [
      { name: 'Project Treble', value: 'System and vendor parts lie in separate partitions and talk through stable interfaces', evidence: 'verified', source: 5, note: 'So the system can be replaced without touching the code for the hardware.' },
      { name: 'How it is tested', value: 'With a plain system image from the project, which must run on the device', evidence: 'verified', source: 6 },
      { name: 'How both sides agree', value: 'Each brings a list of what it offers and what it needs', evidence: 'verified', source: 7 },
    ] },
    { title: 'The kernel', list: [
      { name: 'Basis', value: 'Long-term versions of Linux, with additions for Android', evidence: 'verified', source: 8 },
      { name: 'Before', value: 'Every device had a kernel of its own. Corrections could arrive up to 18 months late', evidence: 'verified', source: 9 },
      { name: 'Now', value: 'One generic kernel for each processor architecture. Everything specific to a chip is in modules', evidence: 'verified', source: 9, note: 'Required for devices that ship with Android 12 or later and a kernel from 5.10.' },
      { name: 'What was found on Pixel phones', value: '90% of the reported kernel holes were already closed where the long-term corrections had been taken over', evidence: 'claim', source: 9 },
    ] },
    { title: 'Updates', list: [
      { name: 'Two copies of the system', value: 'An update goes into the one that is not running. If it does not start, the phone returns to the old one', evidence: 'verified', source: 10 },
      { name: 'Single parts', value: 'Some system components are updated through Google Play or by the maker, without a new system', evidence: 'verified', source: 11 },
      { name: 'Security bulletins', value: 'Published regularly, with the holes and their corrections', evidence: 'verified', source: 12 },
      { name: 'When your phone gets them', value: 'Decided by its maker', evidence: 'principle', note: 'Look for the promise on the maker’s page before you buy.' },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'Who supplies which part. The line between system and vendor is a fixed interface. The names of the maker’s parts differ from phone to phone.', drawing: {
    label: 'Apps on top of the Android framework and system services, a stable interface below them, then the vendor’s hardware layers and modules on a generic kernel, and the chip.',
    nodes: { apps: ['Apps', 0, 0, 'machines'], gms: ['Google’s services, licensed', 1, 0, 'connection'], framework: ['Framework and system services', 0, 1, 'code'], runtime: ['Runtime and libraries', 1, 1, 'code'], hal: ['Hardware layers of the maker', 0, 2, 'code'], modules: ['Modules for this chip', 1, 2, 'code'], gki: ['Generic kernel', 1, 3, 'code'], chip: ['Chip, camera, radio', 0, 3, 'matter'] },
    links: ['apps<>framework', 'gms<>apps', 'framework<>runtime', 'framework<>hal: stable interface', 'hal<>modules', 'modules<>gki: stable interface', 'gki<>chip'],
    frames: [{ name: 'Open project', from: [0, 1], to: [1, 1] }, { name: 'From the maker', from: [0, 2], to: [1, 2] }],
  } },
  lessons: [
    { title: 'Why updates used to take so long', blocks: [
      ...simply('Imagine a house where the pipes run through the furniture. To change a chair, you have to call the plumber. That was an old Android phone: a new system needed new drivers, the drivers came from the maker of the chip, and that company had long been working on the next one.'),
      ...technically('Treble cut the system in two with versioned interfaces. The generic kernel repeated the trick one layer below. A chip maker’s module now depends on a frozen list of kernel functions, not on one particular kernel. Both make updates possible. Neither makes a company deliver them.'),
      { type: 'examples', items: [{ title: 'Android internals', body: 'How a request travels through these layers.', to: '/learn/android-internals' }, { title: 'Kernel architecture', body: 'Why modules inside a kernel are both useful and risky.', to: '/learn/kernel-architecture' }] },
    ] },
    { title: 'Days until you are safe', blocks: [
      'A correction passes through several hands, and each adds some time.',
      { type: 'formula', tex: 'T = t_1 + t_2 + t_3', inputs: [{ symbol: 't_1', name: 'Android project or chip maker', unit: 'days', min: 0, max: 60, value: 20, step: 1 }, { symbol: 't_2', name: 'Phone maker builds and tests', unit: 'days', min: 5, max: 180, value: 45, step: 5 }, { symbol: 't_3', name: 'Rollout, and you press “install”', unit: 'days', min: 0, max: 60, value: 14, step: 1 }], result: { symbol: 'T', name: 'Days with a known hole', unit: '', of: (v) => v.t_1 + v.t_2 + v.t_3 }, say: ({ t_2 }, T) => (t_2 > T / 2 ? 'The middle link is the longest. That is the one Treble and the generic kernel are meant to shorten.' : 'Now the rest matters more. The last part is in your own hands.') },
      ...simply('The numbers are examples. What counts is that they add up, and that the hole is public during most of this time.'),
      ...technically('Updating single components through the store removes the middle link for those parts. That is the reason why the project moves more and more pieces into such modules.'),
    ] },
    { title: 'Check it on your own phone', blocks: [
      { type: 'concepts', items: [
        { name: 'Three dates', body: 'Under “About phone” and “Android version” you find the version, the date of the security update and that of the Google Play system update. Three supply chains, three dates.' },
        { name: 'The kernel', body: 'The kernel version is there as well. If it contains “android14” or similar, it follows the scheme of the generic kernel.' },
        { name: 'With a cable and the developer tools', body: 'The command `adb shell getprop ro.treble.enabled` answers `true` if system and vendor parts are separated. It only reads.' },
      ] },
    ] },
  ],
  unknown: [
    { what: 'What runs in the radio', why: 'The processor for the mobile network has a system of its own, supplied as a finished file.' },
    { what: 'What the maker changed', why: 'Changes to the kernel have to be published. Changes to the rest of the system do not.' },
    { what: 'How long corrections really take', why: 'Makers promise years of updates, but seldom say how many days lie between a bulletin and your phone.' },
  ],
  references: [cite('androidAosp', 'What the open project contains, and when source is published.'), cite('googleServices', 'What does not belong to it.'), cite('androidCompatibility', 'Rules for the name and the store.'), cite('androidBoot', 'The bootloader as a proprietary part.'), cite('androidPartitions', 'System and vendor partitions, and Project Treble.'), cite('androidGsi', 'The plain system image for tests.'), cite('androidVintf', 'Lists of what each side offers and needs.'), cite('androidKernel', 'Where the kernel comes from.'), cite('androidGki', 'Why kernels were fragmented, and how that ended.'), cite('androidAb', 'Two copies, and the way back.'), cite('androidMainline', 'Parts that are updated alone.'), cite('androidBulletins', 'Published security corrections.')],
} satisfies CaseStudy
