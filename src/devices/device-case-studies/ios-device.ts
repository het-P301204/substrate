import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { CaseStudy } from '../types'

export default {
  id: 'ios-device',
  intro: [
    ...simply('iOS is a closed system. You cannot look into it as you can with Linux, and Apple does not let you change it. Still, more is known than you might think. Apple publishes a thick security guide, documents for everyone who writes apps, and even the source of the kernel’s core. Put side by side, they give a picture with clear edges.'),
    ...technically('Three kinds of source answer different questions: the Platform Security guide describes promises and mechanisms, the developer documents describe interfaces, and the open source release shows parts of the kernel. What lies between them is either observed by researchers or not known. This study keeps to the first three.'),
  ],
  facts: [
    { title: 'The kernel', list: [
      { name: 'Name', value: 'XNU, part of a system called Darwin, for macOS and iOS', evidence: 'verified', source: 1 },
      { name: 'Built from', value: 'Mach, parts of FreeBSD, and a framework for drivers in C++', evidence: 'verified', source: 1 },
      { name: 'Source', value: 'Published by Apple, for ARM64 and x86-64', evidence: 'verified', source: 1 },
      { name: 'What is missing in that source', value: 'Everything special to a device. You cannot build a system for your iPhone from it', evidence: 'principle' },
    ] },
    { title: 'Starting', list: [
      { name: 'First code', value: 'In a read-only memory made with the chip. It can never be changed', evidence: 'verified', source: 2 },
      { name: 'Every following stage', value: 'Must be signed by Apple, or the phone stops and waits to be restored', evidence: 'verified', source: 2 },
      { name: 'System files', value: 'Sealed with a tree of hashes since iOS 15. The check happens before the kernel starts, and whenever something is read', evidence: 'verified', source: 3 },
      { name: 'Going back to an older version', value: 'Only while Apple still signs it, and for each single device', evidence: 'verified', source: 4 },
    ] },
    { title: 'Apps', list: [
      { name: 'Signature', value: 'Required for all code that runs', evidence: 'verified', source: 5 },
      { name: 'Sandbox', value: 'Each app has a folder of its own, and reaches everything else only through services of the system', evidence: 'verified', source: 6 },
      { name: 'Special rights', value: 'Are written into the app and signed with it, so nobody can add one later', evidence: 'verified', source: 6 },
      { name: 'Working in the background', value: 'Only in the ways the system offers', evidence: 'verified', source: 6 },
    ] },
    { title: 'Secure Enclave', list: [
      { name: 'What it is', value: 'A small computer of its own inside the main chip, for keys and for Face ID or Touch ID', evidence: 'verified', source: 7 },
      { name: 'Its system', value: 'A version of the L4 microkernel, adapted by Apple', evidence: 'verified', source: 7 },
      { name: 'Its memory', value: 'A part of the normal memory, encrypted, so that the main processor cannot read it', evidence: 'verified', source: 7 },
      { name: 'Its source', value: 'Not published', evidence: 'unknown' },
    ] },
    { title: 'Spread', list: [
      { name: 'iPhones with iOS 26 in June 2026', value: '79%', evidence: 'verified', source: 8, note: 'Counted among devices that used the App Store on one day.' },
      { name: 'Of those from the last four years', value: '86%', evidence: 'verified', source: 8 },
    ] },
  ],
  diagram: { evidence: 'representative', caption: 'The layers that Apple’s documents name. Whether two boxes are really separate programs inside the system is often not said.', drawing: {
    label: 'An app on top of frameworks and system services, the XNU kernel with its three parts below them, the hardware, and the Secure Enclave beside it.',
    nodes: { app: ['App in its sandbox', 0, 0, 'machines'], fw: ['Frameworks', 1, 0, 'code'], services: ['System services', 2, 0, 'code'], bsd: ['BSD part', 0, 1, 'code'], mach: ['Mach', 1, 1, 'code'], iokit: ['Drivers', 2, 1, 'code'], hw: ['Camera, radio, display', 2, 2, 'matter'], enclave: ['Secure Enclave', 0, 2, 'connection'], cpu: ['Main processor', 1, 2, 'logic'] },
    links: ['app<>fw', 'fw<>services: request', 'services>iokit', 'bsd<>mach', 'mach<>iokit', 'mach<>cpu', 'iokit<>hw', 'enclave<>cpu: questions and answers'],
    frames: [{ name: 'XNU', from: [0, 1], to: [2, 1] }],
  } },
  lessons: [
    { title: 'What you can know about a closed system', blocks: [
      ...simply('Think of a safe in a bank. You may not see how the lock is built. But you can read what the bank promises, watch what happens when somebody tries the wrong key, and ask others who have tested it. All of that is knowledge. It is just not the same kind as having the plans.'),
      { type: 'concepts', items: [
        { name: 'Described by the maker', body: 'The security guide and the documents for developers. Reliable about purpose, silent about mistakes.' },
        { name: 'Visible in source', body: 'Large parts of the kernel. Reliable about what they show, but not proof that your phone runs exactly this.' },
        { name: 'Found by researchers', body: 'Often exact and sometimes outdated, because each version changes something. Apple lends special iPhones to approved researchers for this work.' },
      ] },
      ...technically('For your own notes, keep the three apart. A sentence such as “iOS does X” is worth little without the version and the kind of source.'),
    ] },
    { title: 'Closed or open: what is safer?', blocks: [
      ...simply('Closed does not mean safe, and open does not mean unsafe. A closed system can be updated everywhere at once, because one company decides. An open one can be checked by anybody. Both advantages are real.'),
      ...technically('iOS draws its strength from control over the whole chain: chip, first code, kernel, store. Updates reach most devices within months, as Apple’s own figures show. The price is that you cannot verify the claims yourself, cannot repair the system, and depend on one company for as long as you use the device.'),
      { type: 'examples', items: [{ title: 'iOS internals', body: 'How an app reaches the camera, layer by layer.', to: '/learn/ios-internals' }, { title: 'An Android device', body: 'The same tasks, shared by many companies.', to: '/how-things-work/case-studies/android-device' }, { title: 'A chain of trust', body: 'Change one link, and see who notices.', to: '/visualizations/secure-boot-chain' }] },
    ] },
    { title: 'Check it on your own iPhone', blocks: [{ type: 'concepts', items: [
      { name: 'Version and support', body: 'Under Settings, General, About you see the version. Compare it with Apple’s list of security updates. If your version is no longer in it, the device has stopped receiving corrections.' },
      { name: 'Special rights of an app', body: 'Under Privacy & Security you see which app may use camera, microphone and location. The system asks these questions, not the app.' },
      { name: 'What an app really used', body: 'Switch on the App Privacy Report there. After some days it shows which sensors and which servers each app has contacted.' },
    ] }] },
  ],
  unknown: [
    { what: 'How the parts of the system talk in detail', why: 'Services and their messages are not documented outside Apple. App developers see only the frameworks.' },
    { what: 'The software in the Secure Enclave', why: 'Apple describes its duties and its encryption. The code itself is not public.' },
    { what: 'How long a device will be supported', why: 'Apple usually supports iPhones for many years, but does not announce an end in advance on the pages used here.' },
  ],
  references: [cite('appleXnu', 'Parts of the kernel, in Apple’s own source.'), cite('appleBoot', 'The first code and the chain after it.'), cite('appleSignedVolume', 'How system files are sealed.'), cite('appleUpdates', 'Which versions can be installed, and why.'), cite('appleCodeSigning', 'Signatures for all apps.'), cite('appleSandbox', 'Sandbox, special rights and work in the background.'), cite('secureEnclave', 'The separate computer for keys.'), cite('iosUsage', 'How many devices use the newest version.'), cite('appleResearchDevice', 'iPhones for approved researchers.')],
} satisfies CaseStudy
