import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'ios-internals',
  intro: {
    what: 'iOS is the operating system of the iPhone. It is built on Darwin, a system whose core Apple publishes, with a kernel called XNU. Above it lie frameworks for apps, which Apple describes for developers but does not publish as source.',
    why: 'Apple makes the device, the chip and the system together, and decides which programs may run. That allows checks at every level, from the first instruction to the last app.',
    problem: 'Much is told about the inside of iOS, and a good part of it is guesswork. This lesson keeps to what Apple itself documents, and says clearly where the description ends.',
    where: 'On iPhones. The systems of iPad, Apple Watch, Apple TV and Mac share the same foundation.',
    engineer: 'It is the clearest example of a system in which trust is built into the hardware. And it teaches an important habit: to separate what is documented from what is only assumed.',
  },
  simple: [
    { type: 'statement', text: 'A museum with one entrance. Every exhibit is checked and sealed before it comes in, and stands behind its own glass.' },
    'At the entrance, each exhibit is examined. Only what carries the **seal of the house** is let in. In iOS, an exhibit is an app, and the seal is a digital signature. A program without a valid one is simply not started.',
    'Inside, each stands in its own **glass case**. It is there for visitors to use, but it cannot touch its neighbours. This is the sandbox. If an app wants something from outside its case, such as your photos or your location, a museum attendant asks you first.',
    'The building itself is checked every morning, too. The guard who unlocks the first door has never changed since the house was built. He checks the second guard, who checks the third, until the whole museum is open.',
    'And in the cellar is a **safe with its own guard**. He never leaves it, and he does not take orders from the museum. He answers only questions such as: “Was that the right fingerprint?” Yes, or no. This is the Secure Enclave.',
  ],
  fundamentals: [
    '**Darwin** is the foundation: a complete operating system of its own, without any surface. Apple publishes large parts of it as source text. It is made of old and proven pieces, brought together over decades.',
    { type: 'concepts', items: [
      { name: 'XNU', body: 'The kernel of Darwin. The name stands for “X is not Unix”. Apple calls it a hybrid kernel.', term: 'kernel' },
      { name: 'Mach', body: 'One root of XNU, from Carnegie Mellon University. It cares for memory, threads and messages between processes.' },
      { name: 'BSD', body: 'The other root, from the Unix family. It brings processes, users, files and networking.' },
      { name: 'I/O Kit', body: 'The part of XNU for drivers.' },
      { name: 'Framework', body: 'A library with everything that belongs to it. Apps are built from frameworks for windows, pictures, sound and so on.' },
      { name: 'Entitlement', body: 'A special right that is written into the signature of an app, for example to use a certain service.' },
    ] },
    'macOS stands on the same foundation. On a Mac, however, you can start any program and look around as you like. On an iPhone, only what is signed and allowed may run. The difference is not the kernel but the rules.',
  ],
  inside: [
    'How does an app reach the **hardware**, if it never touches it? Apple’s documents describe the ends of this way well, and the middle only in outline.',
    { type: 'walk', title: 'An app asks for a picture', diagram: {
      label: 'An app, a framework, a system process, the user’s consent, the kernel with its driver, the camera and its processor.',
      nodes: { app: ['App in its sandbox', 0, 0, 'machines'], fw: ['Camera framework', 1, 0, 'code'], daemon: ['System process', 2, 0, 'code'], consent: ['Your consent', 2, 1, 'machines'], kernel: ['XNU and driver', 3, 0, 'code'], isp: ['Image processor', 3, 1, 'logic'], cam: ['Camera sensor', 3, 2, 'machines'] },
      links: ['app>fw: function call', 'fw<>daemon: message', 'daemon<>consent: allowed?', 'daemon<>kernel', 'kernel<>isp', 'isp<>cam'],
    }, steps: [
      { title: 'A framework is asked', body: 'The app calls functions of the camera framework, called AVFoundation. That is the main documented way. Others, such as the ready-made camera screen of UIKit, also go through the system.', technical: 'Documented by Apple: the functions, their order, and the text that the app has to give as a reason.', at: ['app', 'fw'] },
      { title: 'Out of the glass case', body: 'The sandbox forbids the app to open the camera itself. The request goes to a part of the system outside.', technical: 'Apple documents that apps get access to other things “only by using services explicitly provided”. Which processes take part in detail is not documented.', at: ['fw', 'daemon'] },
      { title: 'You are asked', body: 'The first time, the system shows a question. It is drawn by the system, and the app cannot answer it for you.', at: ['daemon', 'consent'] },
      { title: 'Down into the kernel', body: 'If you agree, the system uses the driver to start the camera.', technical: 'Drivers are based on I/O Kit, whose design is documented. The camera driver itself is not published.', at: ['daemon', 'kernel'] },
      { title: 'A processor of its own', body: 'Raw data from the sensor goes to a special part of the chip, which makes a picture of it.', technical: 'Apple mentions image and motion coprocessors in its security guide, because their firmware is checked at the start as well. How the picture is calculated is not published.', at: ['kernel', 'isp', 'cam'] },
      { title: 'The picture arrives', body: 'The app receives the finished picture. In the meantime, a green dot has shown you that the camera is running.', at: ['isp', 'kernel', 'daemon', 'fw', 'app'] },
    ] },
    'Compare this with Android. The way is nearly the same: app, library, system process, kernel, device. Different is who writes the layers. With Apple, they all come from one house, so there is no need for a published interface to other makers’ hardware.',
  ],
  deep: [
    ...simply(
      '**The life of an app.** At any moment, an app is in one of a few states. In the **foreground**, it has your attention and most of the power. When you go home, it gets a moment to tidy up in the **background**. Then it is usually **suspended**: it is still in memory, but does nothing at all. If memory is needed, the system removes it without asking.',
      'That is why it makes little sense to swipe away all apps. A suspended app uses no processor time. Starting it from nothing takes more energy than waking it.',
      '**The start.** The first code is burned into the chip and can never be changed. It checks the next stage, which checks the kernel. If a check fails, the phone does not start normally, but asks to be connected to a computer.',
      '**Can the system files be altered?** No. They lie in an area that is only read, and each piece is compared with a fingerprint when it is used.',
    ),
    ...technically(
      '**App life cycle in terms of UIKit.** Since iOS 13, each instance of the surface is a **scene** with a state of its own: unattached, foreground inactive, foreground active, background, suspended. The system calls functions of the app at each change. On entering the background, an app has to finish important work and free memory. For longer work it must use the interfaces for background tasks. The table of states is documented, the exact rules by which the system chooses whom to end are not.',
      { type: 'code', language: 'swift', title: 'Two of the calls an app receives', code: 'func sceneWillResignActive(_ scene: UIScene) {\n    draft.save()\n}\n\nfunc sceneDidEnterBackground(_ scene: UIScene) {\n    cache.removeAll()\n}', notes: [
        { line: 1, text: 'The app is about to lose your attention, perhaps only for a notification.' },
        { line: 2, text: 'Save now. There may be no later chance, because a suspended app can be ended without another call.' },
        { line: 6, text: 'Free what can be built again. A small app is less likely to be ended.' },
      ] },
      '**XNU, a kernel from two worlds.** Mach was planned as a [[kernel|microkernel]] with file system and network as processes above it. In XNU, all these parts are linked into one address space, because calls inside one address space are much faster than messages. What remained of Mach are its ideas: tasks, threads, ports and messages. Many system services on Apple’s systems are reached by such messages.',
      '**The boot chain.** Boot ROM, then iBoot, then XNU, each verified with Apple’s keys. Devices with an A9 or older have one more stage. The processor of the mobile radio and the Secure Enclave have verified starts of their own.',
      '**A sealed system volume.** Since iOS 15, the system volume is protected by a tree of hashes. Each node holds the hashes of its children, and the hash at the root, the **seal**, is signed by Apple. To check one block, only the hashes on the way to the root are needed:',
      { type: 'formula', tex: 'd = \\left\\lceil \\frac{\\ln n}{\\ln k} \\right\\rceil', inputs: [
        { symbol: 'n', name: 'blocks of data', unit: '', min: 1000, max: 10000000, value: 3000000, log: true },
        { symbol: 'k', name: 'children of each node', unit: '', min: 2, max: 128, value: 64, step: 1 },
      ], result: { symbol: 'd', name: 'levels up to the root', unit: '', of: (v) => Math.ceil(Math.log(v.n) / Math.log(v.k) - 1e-9) }, say: (v, d) => `${d} hashes prove that one of ${Math.round(v.n).toLocaleString('en-GB')} blocks is genuine. Three million blocks of 4 KB are 12 GB. How many children a node has in Apple’s file system is not the point here, and the figure is only an example.` },
      '**Checked while running.** Newer chips add protections that the kernel itself cannot switch off after the start: memory with kernel code becomes read-only, and pointers carry a small signature, so that a forged return address is noticed. Apple lists in its security guide which chip has which.',
      { type: 'note', title: 'Documented, published, unknown', text: 'Documented for developers: frameworks, app life cycle, entitlements. Described in the security guide: boot chain, code signing, sandbox, Secure Enclave, Data Protection. Published as source: XNU and other parts of Darwin. Not published: most frameworks and drivers, the details of the sandbox rules, the software of the Secure Enclave, and how the system weighs apps against one another.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'iPhone', body: 'One maker for chip, system and store. That makes long support and tight checks possible, and leaves less freedom to the owner.', to: '/how-things-work/smartphone' },
      { title: 'Mac', body: 'Shares kernel and foundation. The rules are looser: other programs can be started after a question, and a terminal shows the Unix half of the system.', to: '/how-things-work/case-studies/apple-silicon' },
      { title: 'Apple Watch', body: 'The same foundation, with much stricter limits for background work.', to: '/how-things-work/smartwatch' },
      { title: 'A company phone', body: 'Companies can install their own apps, signed with a certificate that Apple issues to them. Even here, nothing runs without a signature.' },
      { title: 'A case study', body: 'Security guide, kernel source and developer documents, read side by side, statement by statement.', to: '/how-things-work/case-studies/ios-device' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The layers of iOS: apps on frameworks, system processes, the system library, the three parts of the XNU kernel, the hardware and the Secure Enclave.',
      nodes: { apps: ['Apps', 0, 0, 'machines'], daemons: ['System processes', 2, 0, 'code'], launchd: ['launchd', 3, 0, 'code'], ui: ['Frameworks for apps', 0, 1, 'code'], core: ['Core frameworks', 1, 1, 'code'], lib: ['System library', 2, 1, 'code'], mach: ['Mach part', 1, 2, 'code'], bsd: ['BSD part', 2, 2, 'code'], iokit: ['I/O Kit', 3, 2, 'code'], hw: ['Chip and devices', 3, 3, 'logic'], sep: ['Secure Enclave', 2, 3, 'connection'] },
      links: ['apps>ui', 'ui>core', 'core>lib', 'launchd>daemons: starts', 'daemons>lib', 'lib>bsd: system calls', 'lib>mach: messages', 'mach<>bsd', 'bsd<>iokit', 'iokit<>hw', 'hw<>sep'],
      frames: [{ name: 'XNU', from: [1, 2], to: [3, 2] }],
    }, components: [
      { id: 'apps', name: 'Apps', purpose: 'Do what you want.', how: 'Each is signed, and runs in its own sandbox with its own folder.', technical: 'All apps from the store run as the same user, called `mobile`. The wall between them is the sandbox, not the user number. In this, iOS differs from Android.', inputs: 'You', outputs: 'Calls to frameworks', connects: 'Frameworks', topic: 'ios-architecture' },
      { id: 'ui', name: 'Frameworks for apps', purpose: 'Give apps windows, buttons, camera and maps.', how: 'An app consists largely of calls into them. That is why apps look alike and age well.', inputs: 'Function calls', outputs: 'Requests to lower layers', connects: 'Apps, core frameworks', common: 'SwiftUI, UIKit, AVFoundation', topic: 'app-to-hardware' },
      { id: 'core', name: 'Core frameworks', purpose: 'Provide what all others need.', how: 'Texts, dates, files, network connections, pictures.', inputs: 'Calls from the layers above', outputs: 'Calls to the system library', connects: 'Frameworks and system library', common: 'Foundation, Core Graphics', topic: 'ios-architecture' },
      { id: 'lib', name: 'System library', purpose: 'Makes the step into the kernel.', how: 'It holds the C library and the wrappers for system calls and messages.', inputs: 'Function calls', outputs: 'System calls and messages', connects: 'User mode and XNU', topic: 'system-calls' },
      { id: 'daemons', name: 'System processes', purpose: 'Look after shared things.', how: 'Location, notifications, the home screen. Apps speak with them by messages.', technical: 'Instead of all rights, each gets only the entitlements it needs. Apple describes this principle, but not the full list.', inputs: 'Messages', outputs: 'Results', connects: 'Apps, kernel', topic: 'process-management' },
      { id: 'launchd', name: 'launchd', purpose: 'Is the first process.', how: 'The kernel starts it, and it starts all others when they are needed.', inputs: 'Descriptions of services', outputs: 'Running processes', connects: 'Kernel and system processes', topic: 'os-startup' },
      { id: 'mach', name: 'Mach part', purpose: 'Cares for memory, threads and messages.', how: 'Every process is a Mach task with threads. Messages go through ports, and who holds no port cannot send.', inputs: 'Requests for memory, messages', outputs: 'Mapped memory, delivered messages', connects: 'BSD part, system library', topic: 'kernel-architecture' },
      { id: 'bsd', name: 'BSD part', purpose: 'Brings files, users, processes and network.', how: 'Whoever knows Unix feels at home here.', inputs: 'System calls', outputs: 'Files, connections', connects: 'Mach part, I/O Kit', topic: 'kernel-architecture' },
      { id: 'iokit', name: 'I/O Kit', purpose: 'Carries the drivers.', how: 'Drivers are written in a limited form of C++ and match themselves to devices.', inputs: 'Requests, interrupts', outputs: 'Work for devices', connects: 'Kernel and hardware', topic: 'device-drivers' },
      { id: 'hw', name: 'Chip and devices', purpose: 'Do the work.', how: 'Processor cores, graphics, image processor, encryption engine and memory on one chip or close by.', inputs: 'Orders', outputs: 'Results', connects: 'I/O Kit, Secure Enclave', topic: 'system-on-chip' },
      { id: 'sep', name: 'Secure Enclave', purpose: 'Keeps keys, and checks face and finger.', how: 'A separate processor inside the chip, with its own start, its own memory protection and its own small system. The main processor can ask it, but cannot look inside.', technical: 'It runs an adapted L4 microkernel. It is designed to protect its data even if the main kernel is taken over.', inputs: 'Questions from the system', outputs: 'Yes, no, or the use of a key', connects: 'The main processor', topic: 'tpm' },
    ] },
  ],
  system: [
    'Everything in this lesson is held together by one chain of trust. It begins in hardware and does not end at the kernel.',
    { type: 'mermaid', label: 'A chain from the boot ROM through iBoot, kernel and system volume to signed apps in sandboxes, with a separate verified start of the Secure Enclave.', caption: 'Each arrow means “checks before it lets go”. The Secure Enclave has a chain of its own.', code: `flowchart TB
  R["Boot ROM<br/>part of the chip"] --> I["iBoot"]
  I --> X["XNU kernel"]
  X --> V["System volume<br/>seal checked"]
  X --> A["Apps<br/>signature checked"]
  A --> S["Sandbox<br/>and entitlements"]
  E["Secure Enclave<br/>boot ROM of its own"] --> O["Its own system"]` },
    'Whoever changes a single file of the system changes its hash, then the hash above it, and in the end the seal. The signature no longer fits, and the change is noticed.',
  ],
  security: [
    'Apple’s security guide describes the walls in detail. Four matter most.',
    { type: 'concepts', items: [
      { name: 'Code signing', body: 'All code that runs needs a signature that goes back to Apple. An app cannot load new code of its own from the internet, except in narrow cases such as the web browser.' },
      { name: 'Sandbox', body: 'Each app has a folder with a random name, and access to nothing else. For everything beyond that, it needs a service of the system, and often your consent.' },
      { name: 'Entitlements', body: 'Special rights are part of the signature, so an app cannot give itself more after the check.' },
      { name: 'Secure Enclave and Data Protection', body: 'Files are encrypted, each with a key of its own. These keys are protected by keys that depend on your passcode. Without the passcode, even someone who holds the storage chip can do nothing with it.' },
    ] },
    ...technically('Memory pages cannot be writable and executable at the same time. The exception is an entitlement for web engines. Apple’s own has it. Since iOS 17.4 in the European Union and iOS 26.2 in Japan, Apple also grants it to other browser engines that meet its conditions. Address randomisation covers the app and all libraries. Every one of these measures assumes that the others may fail.'),
    'What you can add yourself is simple: a longer passcode, updates without delay, and a critical look at the list of permissions.',
  ],
  takeaways: [
    'iOS stands on Darwin. Its kernel XNU joins Mach, BSD and I/O Kit in one address space.',
    'Apps are built from frameworks, and reach hardware only through services of the system.',
    'Only signed code runs, and each app lives in its own sandbox with declared rights.',
    'A chain of checks goes from the boot ROM to the last file of the system.',
    'Kernel source and security guide are public. Many frameworks, drivers and rules are not.',
  ],
  check: { questions: [
    ask('xnu', 'choice', 'Why does Apple call XNU a hybrid kernel?',
      wrong('Because it runs on Intel and on Arm processors', 'It does, but the word is about its structure.'),
      right('Because it combines Mach, planned as a microkernel, with large parts of BSD in one address space', 'The ideas of messages and tasks stayed, while files, network and drivers run inside the kernel for speed.'),
      wrong('Because one half is open and the other secret', 'That is a question of publishing, not of design.')),
    ask('suspend', 'concept', 'What does a suspended app do?',
      right('Nothing. It stays in memory, and gets no processor time', 'It can go on at once when you return, or be removed when memory is needed.'),
      wrong('It continues slowly in the background', 'Background work is something else, and has to be asked for.'),
      wrong('It has been closed and removed from memory', 'That can happen later, but is not what suspended means.')),
    ask('claim', 'scenario', 'An article explains in detail how iOS decides which app to end when memory is short, without a source. How do you treat this?',
      wrong('As fact, because it sounds plausible and exact', 'Exactness is no evidence. Apple describes the states, but not this decision.'),
      wrong('As false, because Apple says nothing about it', 'It may well be true. There is only no way to check it in the documentation.'),
      right('As an assumption: possible, but not documented, and it can change with any version', 'Good articles say how they know something, for example by measuring. Without that, nothing should be built on it.')),
    ponder('user', 'concept', 'On Android, every app is a user of its own. On iOS, all apps run as the same user. Is that less safe?', 'Not necessarily. The wall is only built in another place. On iOS, the kernel asks the rules of the sandbox at every access to files, services and devices, and these rules are tied to the identity in the signature of the app. The user number then hardly matters. Android uses the old separation of Linux users and adds SELinux rules above it. In both systems the kernel enforces the wall, and in both it is only as strong as the kernel and the rules. What counts is that several independent walls stand one behind the other.'),
    ponder('look', 'practice', 'If you have an iPhone or iPad: look in the settings under Privacy & Security for the App Privacy Report, and switch it on. If you do not, look up in Apple’s security guide what an entitlement is. What do you learn about the limits of an app?', 'The report lists for the last seven days which app used location, camera, microphone or contacts, and which internet addresses it contacted. Since the system writes it, an app cannot keep itself out. The guide says that entitlements are pairs of name and value, signed together with the app, and that they cannot be changed afterwards. Both show the same principle: the limits of an app are set and recorded outside of it.'),
  ] },
  related: [
    { label: 'An iOS device', to: '/how-things-work/case-studies/ios-device', why: 'Statement by statement, with its evidence.' },
    { label: 'Android internals', to: '/learn/android-internals', why: 'The other answer, with an open project below.' },
    { label: 'A chain of trust', to: '/visualizations/secure-boot-chain', why: 'Change one stage, and see who notices.' },
    { label: 'Inside a kernel', to: '/learn/kernel-architecture', why: 'Monolithic, micro and hybrid compared.' },
  ],
  references: [
    cite('appleXnu', 'What XNU consists of, in the words of its source repository.'),
    cite('appleKernel', 'Darwin, Mach, BSD and I/O Kit, as Apple described them for the Mac.'),
    cite('appleMach', 'Why the parts share one address space.'),
    cite('appleLife', 'Scenes, their states, and what an app has to do at each change.'),
    cite('appleBoot', 'Boot ROM, iBoot, kernel, and what happens if a check fails.'),
    cite('appleCodeSigning', 'Which code may run, and who signs it.'),
    cite('appleSandbox', 'Sandbox, entitlements, address randomisation and non-executable memory.'),
    cite('appleKernelIntegrity', 'Protections of the running kernel, by chip.'),
    cite('appleSignedVolume', 'The sealed system volume and its tree of hashes.'),
    cite('secureEnclave', 'Structure and tasks of the Secure Enclave.'),
    cite('dataProtection', 'A key for each file, and keys that depend on the passcode.'),
    cite('appleEngines', 'Which browser engines may make memory both writable and executable in the European Union.'),
    cite('appleEnginesJapan', 'The same permission in Japan.'),
  ],
} satisfies Lesson
