import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'android-internals',
  intro: {
    what: 'Android is an operating system for devices you carry around. At the bottom is a Linux [[kernel]]. Above it come a layer for the hardware of each maker, a set of system services, a runtime that executes apps, and the apps themselves.',
    why: 'It has to run on thousands of different devices from hundreds of makers, keep dozens of apps from strangers apart, and do all that with one battery.',
    problem: 'Every phone has another camera, another chip, another screen. And every app is written by somebody you do not know. Android answers the first with a fixed layer between system and hardware, and the second with a separate user for each app.',
    where: 'On most smartphones in the world, on tablets, televisions, watches and car screens.',
    engineer: 'Its open part can be read by anybody. That makes it the best documented example of a modern mobile system, and shows where a maker’s own, unpublished part begins.',
  },
  simple: [
    { type: 'statement', text: 'An apartment house with a very strict caretaker. Each tenant has their own key, and nobody has a key for the machines in the basement.' },
    'Every app is a **tenant**. When it moves in, it gets a flat of its own with a new lock. It can do what it likes there, but it cannot enter the flat of another tenant, and it does not even see what is in there.',
    'The camera, the microphone and the location receiver are in the **basement**, and tenants have no key. If an app wants a picture, it rings the caretaker. The caretaker looks at a list: did the person who owns the phone allow this? Only then does he go down, take the picture, and bring it up.',
    'These caretakers are called **system services**, and there are many: one for the camera, one for location, one for notifications, one for calls. Apps talk to them all day long, through a kind of house telephone called **Binder**.',
    'And because each house has different machines, the caretakers do not operate them directly. The maker of the house provides a trained operator for each machine who understands a **fixed set of instructions**. That is why the same Android can move into very different houses.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Linux kernel', body: 'Shares out processor, memory and devices, as on a server. Android adds a few things of its own, among them Binder.', term: 'kernel' },
      { name: 'HAL', body: 'Hardware abstraction layer. For each kind of hardware, Android describes which functions there must be. The maker of the device writes what is behind them.' },
      { name: 'System service', body: 'A program that owns a resource and serves all apps, for example the camera or the list of notifications.' },
      { name: 'ART', body: 'The Android Runtime. It executes the code of apps and tidies up their memory.' },
      { name: 'Binder', body: 'The way in which processes call each other. An app calls a function, and the function runs in another process.' },
      { name: 'Permission', body: 'What you allow an app to use. It is checked by the service that owns the resource, not by the app.' },
    ] },
    'An app arrives as one file, an APK. It contains its program in a compact form that no processor understands directly, its pictures and texts, and a list of what it wants to use. Who made it is proven by a signature.',
  ],
  inside: [
    '**Binder** carries nearly every conversation in the system. Follow a single one: an app wants to take a photo.',
    { type: 'walk', title: 'From the button to the lens and back', diagram: {
      label: 'An app with its framework code, Binder in the kernel, the camera service, the camera HAL of the maker, the driver and the camera, and the service that knows the permissions.',
      nodes: { app: ['App with framework', 0, 0, 'machines'], binder: ['Binder in the kernel', 1, 0, 'connection'], service: ['Camera service', 2, 0, 'code'], perm: ['System server: permissions', 2, 1, 'code'], hal: ['Camera HAL', 3, 0, 'code'], drv: ['Driver in the kernel', 3, 1, 'code'], cam: ['Camera sensor', 3, 2, 'machines'] },
      links: ['app<>binder: call', 'binder<>service', 'service<>perm: allowed?', 'service<>hal: Binder', 'hal<>drv', 'drv<>cam'],
    }, steps: [
      { title: 'An ordinary function call', body: 'The app calls a function of the Android framework: open the camera. To the app it looks like any other function.', technical: 'Framework code runs inside the app’s own process. The object it calls is only a stand-in, a **proxy**.', at: ['app'] },
      { title: 'Packed into a parcel', body: 'The stand-in writes down which function is meant and with which values, and hands the parcel to the kernel.', technical: 'A **transaction** contains an identifier for the target node, one for the function, and a buffer with the arguments.', at: ['app', 'binder'] },
      { title: 'Delivered to another process', body: 'The kernel copies the parcel into the memory of the camera service and wakes one of its threads.', technical: 'Binder is a driver in the kernel. It also notes the user number of the caller. The caller cannot forge it, because the kernel writes it down.', at: ['binder', 'service'] },
      { title: 'May this app do that?', body: 'The service looks up whether you have allowed this app to use the camera. If not, the answer is no, whatever the app says.', at: ['service', 'perm'] },
      { title: 'On to the maker’s part', body: 'The service passes the wish on to the camera HAL. Everything from here on was written by the maker of the phone or of its chip.', technical: 'Since Android 8, HALs run in processes of their own and are called through Binder too. Their interfaces are described in AIDL, a small language for this purpose. A request contains all settings for one picture, and several can be on their way at once.', at: ['service', 'hal'] },
      { title: 'Down to the hardware', body: 'The HAL uses the driver to set up the sensor and start it. The picture is written to memory.', technical: 'Large buffers are not sent through Binder. The processes share a memory area and pass on only a handle to it.', at: ['hal', 'drv', 'cam'] },
      { title: 'All the way back', body: 'The answer returns by the same way, and the function that the app called is finished.', technical: 'Meanwhile a green dot has appeared in the corner of the screen. The system draws it, not the app.', at: ['cam', 'hal', 'service', 'binder', 'app'] },
    ] },
    'The same pattern repeats for location, sound, notifications and nearly everything else. Whoever has understood one of these calls has understood a large part of Android.',
  ],
  deep: [
    ...simply(
      '**Why do apps start so quickly?** Because they do not begin from zero. When the phone starts, Android prepares one process that has already loaded everything that all apps need. Its name is **Zygote**, the word for a fertilised egg cell. For each new app, it simply divides. The copy only has to load what is special about this app.',
      '**Why does an app begin again from the start, when you were in the middle of something?** Because an app does not decide how long it lives. If memory runs short, Android ends apps that you cannot see, the least important first. A well-made app saves its state in time and looks unchanged when you come back.',
      '**Who turns the app into instructions for this processor?** The runtime. Some parts it translates in advance, some while the app is running, and it remembers which parts are used often. That is why a new app can become a little faster after some days.',
    ),
    ...technically(
      '**ART: translating before, during and after.** An app’s code comes as DEX bytecode. ART can interpret it, translate hot methods while the app runs (JIT), and translate methods in advance with the tool `dex2oat` (AOT). It notes in a profile which methods matter, and compiles those while the phone is charging and idle. The result is a compromise between installation time, storage and speed.',
      '**Zygote and shared memory.** The Zygote process has the framework classes in memory. The system server asks it for a process, it forks, and the child changes its user number, its [[cgroup|control group]] and its SELinux label. Pages are shared until somebody writes to them ([[copy-on-write]]). With made-up but plausible figures:',
      { type: 'formula', tex: 'M = S + n\\,p', inputs: [
        { symbol: 'S', name: 'shared framework, once', unit: 'MB', min: 20, max: 200, value: 80, step: 10 },
        { symbol: 'n', name: 'processes started from Zygote', unit: '', min: 1, max: 100, value: 40, step: 1 },
        { symbol: 'p', name: 'own memory of each', unit: 'MB', min: 10, max: 300, value: 50, step: 10 },
      ], result: { symbol: 'M', name: 'memory in use', unit: 'MB', of: (v) => v.S + v.n * v.p }, say: (v) => `If every process loaded the framework for itself, it would be ${v.n * (v.S + v.p)} MB. Sharing saves ${(v.n - 1) * v.S} MB.` },
      '**Who has to go first?** Android sorts processes by what they mean to you at the moment. Highest are **foreground** processes, then **visible** ones, then those with a **running service**, and last **cached** ones, which only wait in case you return. They are ended from the bottom up. An app has no say in this, which is why long work must be announced to the system, for example as a scheduled job.',
      '**The kernel in two parts.** Since version 5.10, Android devices use a **generic kernel image** built by Google from the Linux kernel. The code for a particular chip comes as separate vendor modules, with a stable interface between the two. In this way the kernel can be updated without waiting for every maker.',
      '**Look for yourself.** With the developer tools, a phone and a cable, these commands only read:',
      { type: 'code', language: 'bash', title: 'A look from a computer, over USB', code: '$ adb shell ps -A -o USER,PID,PPID,NAME | grep -E "zygote|system_server|calculator"\nroot            712     1 zygote64\nsystem         1498   712 system_server\nu0_a143        9120   712 com.example.calculator\n$ adb shell getprop ro.build.version.release\n16', notes: [
        { line: 2, text: 'Example output. Zygote was started by process 1, called init.' },
        { line: 3, text: 'The process with most system services is a child of Zygote as well: its parent number is 712.' },
        { line: 4, text: '`u0_a143` is the user of this app: person 0, app 143. No other app has this number.' },
      ] },
      { type: 'note', title: 'Open and closed', text: 'The Android Open Source Project publishes the framework, ART, Binder, the services and the interfaces of the HALs. Not public are, as a rule, the maker’s HAL implementations, camera processing, the firmware of the radio, and Google’s own apps and services. What a page such as this can say about a phone ends there.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'Up to a hundred apps, but only a few of them in memory at the same time.', to: '/how-things-work/smartphone' },
      { title: 'Smart TV', body: 'The same system with another surface. Remote control instead of touch, and hardly any sensors.', to: '/how-things-work/smart-tv' },
      { title: 'Smartwatch', body: 'Here every wake-up counts. Apps get even less time in the background.', to: '/how-things-work/smartwatch' },
      { title: 'Different makers', body: 'The settings look different, the camera app is another one, and updates arrive at different times. Below the surface the structure is the same.', to: '/how-things-work/case-studies/android-device' },
      { title: 'Updates in parts', body: 'Some system parts can be updated like apps, through the store, without a new version of the whole system. The maker does not have to do anything for that.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The layers of Android from apps at the top to the Linux kernel at the bottom.',
      nodes: { apps: ['Apps', 0, 0, 'machines'], fw: ['Framework', 1, 0, 'code'], art: ['Android Runtime', 2, 0, 'code'], binder: ['Binder', 0, 1, 'connection'], sys: ['System services', 1, 1, 'code'], zygote: ['Zygote', 2, 1, 'code'], hal: ['HAL of the maker', 0, 2, 'code'], native: ['Native daemons and libraries', 1, 2, 'code'], init: ['init', 2, 2, 'code'], kernel: ['Linux kernel', 1, 3, 'code'] },
      links: ['apps>fw', 'art>fw: executes', 'fw>binder', 'binder<>sys', 'binder<>hal', 'zygote>art', 'init>zygote: starts', 'init>native', 'native<>kernel', 'hal>kernel: drivers', 'kernel>init'],
    }, components: [
      { id: 'apps', name: 'Apps', purpose: 'Do what you installed them for.', how: 'Each runs in a process of its own, under a user number of its own.', technical: 'An app is made of parts with entry points: screens (activities), services, receivers and providers. The system starts the part it needs.', inputs: 'You, notifications, events', outputs: 'Pictures, sound, requests', connects: 'The framework', topic: 'android-architecture' },
      { id: 'fw', name: 'Framework', purpose: 'Offers the Android API.', how: 'A large library of classes for windows, storage, network, camera. It runs inside the process of the app.', inputs: 'Function calls of the app', outputs: 'Calls to system services', connects: 'Apps, Binder', topic: 'app-to-hardware' },
      { id: 'art', name: 'Android Runtime', purpose: 'Executes the code of apps.', how: 'It translates bytecode into instructions for this processor and frees memory that nobody uses any more.', technical: 'Its garbage collector works mostly beside the running app, with one short pause.', inputs: 'DEX bytecode, profiles', outputs: 'Machine code', connects: 'Framework and Zygote', topic: 'android-architecture' },
      { id: 'zygote', name: 'Zygote', purpose: 'Is the parent of all apps.', how: 'It waits, already warm, and divides when an app is needed.', inputs: 'A request from the system server', outputs: 'A new process', connects: 'init, ART, all apps', topic: 'process-management' },
      { id: 'binder', name: 'Binder', purpose: 'Connects processes.', how: 'It delivers function calls from one process to another, and tells the receiver who is calling.', inputs: 'Transactions', outputs: 'Transactions', connects: 'Apps, services, HALs', topic: 'system-calls' },
      { id: 'sys', name: 'System services', purpose: 'Own what everybody wants to use.', how: 'Window, activities, notifications, location, camera. They check permissions and share things out.', technical: 'Many live together in the process `system_server`. Others, such as the one that composes the screen, are processes of their own.', inputs: 'Calls through Binder', outputs: 'Results, callbacks', connects: 'Apps, HALs', topic: 'android-architecture' },
      { id: 'hal', name: 'HAL of the maker', purpose: 'Makes this phone’s hardware look like any other.', how: 'Android prescribes the interface, the maker fills it in. A new version of Android can then use the old part.', technical: 'Interfaces are written in AIDL. The older language HIDL is deprecated.', inputs: 'Requests in the prescribed form', outputs: 'Work for the driver', connects: 'Services and kernel', topic: 'hardware-abstraction' },
      { id: 'native', name: 'Native daemons and libraries', purpose: 'Do the basic work below the services.', how: 'Written in C and C++, among them the C library and helpers for storage, logs and charging.', inputs: 'Requests', outputs: 'System calls', connects: 'Kernel and services', topic: 'linux-internals' },
      { id: 'init', name: 'init', purpose: 'Is the first process.', how: 'The kernel starts it, and it starts daemons and Zygote from lists.', inputs: 'Start scripts', outputs: 'A running system', connects: 'Kernel, Zygote, daemons', topic: 'os-startup' },
      { id: 'kernel', name: 'Linux kernel', purpose: 'Shares the hardware out, and keeps the walls up.', how: 'The walls between apps are the same as between the users of a server.', technical: 'A generic image plus vendor modules. It also contains the Binder driver and checks the storage during use.', inputs: 'System calls, interrupts', outputs: 'Processes, memory, devices', connects: 'All above and the hardware', topic: 'kernel-architecture' },
    ] },
  ],
  system: [
    'A phone start shows the order in which the layers depend on one another.',
    { type: 'mermaid', label: 'A flowchart of an Android start from the boot ROM through the bootloader and kernel to init, Zygote, system server and the home screen.', caption: 'Up to the kernel, each stage checks the next. From init on, the layers of this lesson appear one by one.', code: `flowchart TB
  R["Code in the chip"] --> B["Bootloader"]
  B -->|signature checked| K["Linux kernel"]
  K --> I["init"]
  I --> D["Native daemons, HALs"]
  I --> Z["Zygote"]
  Z --> S["System server<br/>system services"]
  S --> H["Home screen, then your apps"]` },
    'If you compare this with a Linux server, the lower half is the same, and the upper half is completely different: no shell, no package system for the user, no person as “user”. The idea of a user has been given a new purpose. On a server it separates people, and here it separates apps.',
  ],
  security: [
    'The **application sandbox** is the most important idea in Android, and it is built from several old and new walls.',
    { type: 'concepts', items: [
      { name: 'One user for each app', body: 'At installation, an app gets its own user number. The kernel keeps its files and processes apart from others, exactly as it separates people on a server. This holds for all code of the app, whatever language it was written in.' },
      { name: 'SELinux', body: 'A second set of rules that even privileged processes must follow. What is not expressly allowed is forbidden.' },
      { name: 'Fewer system calls', body: 'A filter blocks calls that apps do not need. What cannot be called cannot be misused.' },
      { name: 'Permissions', body: 'Camera, microphone, location and contacts need your consent. You can withdraw it. Camera, microphone and location can also be allowed only once.' },
      { name: 'Verified Boot', body: 'From the first code in the chip on, each stage checks the next. An older version with known holes is refused as well.' },
      { name: 'Encrypted files', body: 'Files are encrypted with keys that depend on your screen lock. A strong lock therefore protects more than the screen.' },
    ] },
    'For you this means: install apps from a source that checks them, look at the permissions from time to time, and pay attention to how long a phone gets updates before you buy it. An unlocked [[bootloader]] switches the first of these checks off.',
  ],
  takeaways: [
    'Android is a Linux kernel with its own layers above: HAL, services, runtime and apps.',
    'The HAL is a fixed interface. The maker fills it in, and the system above stays the same.',
    'Apps reach hardware only through system services, by calls through Binder.',
    'Zygote divides for each new app, and the system decides how long an app may live.',
    'Each app is its own Linux user. SELinux, filters and permissions strengthen this wall.',
  ],
  check: { questions: [
    ask('uid', 'choice', 'How does Android stop one app from reading the private files of another?',
      wrong('Apps promise it in the rules of the store', 'Rules do not stop a program. The kernel does.'),
      right('Each app is a separate user for the Linux kernel', 'Files belong to the user number of the app that made them, and the kernel refuses all others.'),
      wrong('All files are deleted when an app is closed', 'They stay. They are only out of reach for others.')),
    ask('binder', 'concept', 'What does Binder add that an app could not simply claim itself?',
      wrong('More speed than a normal function call', 'A call into another process takes longer than one inside a process.'),
      right('The kernel tells the service reliably who is calling', 'The user number comes from the kernel and not from the caller. Only then does a permission check make sense.'),
      wrong('Encryption of all messages', 'The messages do not leave the device, and the kernel delivers them directly.')),
    ask('return', 'scenario', 'You write a long text in an app, answer a call, take some photos, and come back. The app starts anew, and the text is gone. What happened?',
      wrong('The phone has too little storage', 'Storage is for files. Here main memory was short.'),
      wrong('The camera overwrote the memory of the app', 'It could not: each app has its own address space.'),
      right('Android ended the app in the background, and the app had not saved its state', 'That may happen at any time. A good app saves when it leaves the screen.')),
    ponder('hal', 'concept', 'Why does Android prescribe an interface for the HAL, instead of taking the makers’ drivers directly into the system?', 'A driver depends on one particular chip, and there are many. If the system above called each driver in its own way, every new version of Android would have to be adapted to every phone, and every phone to every version. A fixed interface divides the work: Google changes what is above, the maker looks after what is below, and as long as both keep to the interface, they can be updated separately. The price is that special abilities of a camera have to fit into the prescribed form, or are only available to the maker’s own app.'),
    ponder('permissions', 'practice', 'Open the settings of your phone and look for the privacy or permission overview. Which apps used the microphone or the location in the last 24 hours, and which of them surprise you?', 'On Android the list is under Settings, Privacy or “Security and privacy”, as a dashboard. It is made by the system services that own microphone and location, so an app cannot leave itself out. Typical surprises are weather apps with exact location, or a shopping app with access to contacts. Change such permissions to “only while using the app”, “ask every time” or “no”. If the app then really needs it, it will ask.'),
  ] },
  related: [
    { label: 'Smartphone, part by part', to: '/visualizations/smartphone-architecture', why: 'The same photo, from the side of the hardware.' },
    { label: 'An Android device', to: '/how-things-work/case-studies/android-device', why: 'Where the open project ends and the maker begins.' },
    { label: 'iOS internals', to: '/learn/ios-internals', why: 'Another answer to the same questions.' },
    { label: 'Linux internals', to: '/learn/linux-internals', why: 'The lower half of this system, seen on a server.' },
  ],
  references: [
    cite('androidArchitecture', 'The layers of the platform, from apps to kernel.'),
    cite('androidHal', 'Binderized HALs since Android 8, AIDL and the deprecated HIDL.'),
    cite('androidBinder', 'Proxy, node and transaction, step by step, with the camera as an example.'),
    cite('cameraHal', 'Requests to the camera, and several on their way at once.'),
    cite('androidArt', 'The runtime, DEX, translation in advance and garbage collection.'),
    cite('androidZygote', 'How app processes are created.'),
    cite('androidLifecycle', 'The order in which processes are ended when memory is short.'),
    cite('androidKernel', 'Generic kernel image and vendor modules.'),
    cite('androidSandbox', 'A user number for each app, system call filter, and the layers around it.'),
    cite('androidSelinux', 'Mandatory rules, also for privileged processes.'),
    cite('verifiedBoot', 'The chain of checks and protection against old versions.'),
    cite('fileEncryption', 'Encryption of files, tied to the user’s credentials.'),
  ],
} satisfies Lesson
