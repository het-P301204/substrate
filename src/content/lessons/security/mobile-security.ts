import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'mobile-security',
  intro: {
    what: 'A phone runs hundreds of apps by strangers next to your messages, photos and bank account. This lesson compares how Android and iOS keep them apart: a room for each app, questions before each right, signatures on the code, and keys that never leave a chip.',
    why: 'The phone knows where you are, whom you talk to and how you pay. It is also the thing you are most likely to lose. Few computers have to stand up to both, and few do it as well.',
    problem: 'People either trust a phone completely or not at all. Both are wrong. The walls are strong, and some of the doors are in your hands: permissions, updates, the source of apps, and the code on the lock screen.',
    where: 'In every smartphone and tablet, in watches that work the same way, and in companies that let their mail onto private phones.',
    engineer: 'App makers decide what is stored, how it is protected, and which rights they ask for. Companies decide which devices may see their data. Both build on what the system offers, so both have to know where its protection ends.',
  },
  simple: [
    { type: 'statement', text: 'Think of a large house of flats. Every tenant has a key to one flat. If you want something from another flat, you ring the concierge, and the concierge asks the person who lives there.' },
    'An app is a tenant. It has a small area for its files, and it cannot enter any other. A game does not see the messages of the messenger. It does not even learn that they exist. This separation is called a **sandbox**, and the kernel of the phone enforces it, whether the app is honest or not.',
    'The concierge is the system. An app that wants your contacts asks the system, the system asks you, and you say yes or no. You may change your mind later. For the camera, the microphone and the location you can often say “only this once” or “only while I use the app”.',
    'Who made the app? Each one carries a **signature**, a proof by calculation that it comes from a certain maker and has not been changed since. An update is accepted only from the same maker. So nobody can replace your banking app with a copy of their own.',
    'Finally there is a small safe. Your fingerprint, the keys to your files and the keys to your payments lie in a separate part of the chip. The big system may ask this part to do something. It never gets the keys themselves. This is why a phone that was lost while locked is usually a lost phone, and not a lost diary.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Sandbox', body: 'An area in which a program sees only its own files and memory.', term: 'sandbox' },
      { name: 'Permission', body: 'A right that goes beyond the sandbox. The sensitive ones need your consent while the app is running.' },
      { name: 'Entitlement', body: 'The same idea on Apple’s systems, for special abilities. It is part of the signature, so an app cannot add one later.' },
      { name: 'App signing', body: 'The maker signs the app, and the phone checks it before installing and starting it.', term: 'code-signing' },
      { name: 'Verified start', body: 'Each stage of the start checks the next. Android calls it Verified Boot, Apple a secure boot chain.' },
      { name: 'Hardware keystore', body: 'Keys that can be used and not read, because they live outside the main system.' },
      { name: 'Attestation', body: 'A signed statement by the chip: this key lies in hardware, and this phone started a genuine system.', term: 'attestation' },
      { name: 'Device management', body: 'A company sets rules for phones, installs its apps, and can erase its data. MDM for short.' },
    ] },
    { type: 'table', id: 'phone-protections' },
    'The walls inside each system are described in the lessons on [Android](/learn/android-internals) and [iOS](/learn/ios-internals). Here the question is what they stop, and what they leave to you.',
  ],
  inside: [
    'You install a torch app from a store. It is a poor one: it would like to know much more than it needs. Watch who answers each of its wishes.',
    { type: 'walk', title: 'A curious torch app', diagram: {
      label: 'Two apps in their sandboxes, the system services between them, the kernel below, and a separate security chip.',
      nodes: { torch: ['Torch app', 0, 0, 'code'], svc: ['System services', 1, 0, 'code'], you: ['You', 2, 0, 'machines'], chat: ['Messenger', 3, 0, 'code'], kernel: ['Kernel', 1, 1, 'code'], files: ['Files of the messenger', 3, 1, 'machines'], safe: ['Security chip', 2, 1, 'logic'] },
      links: ['torch<>svc: request', 'svc<>you: question', 'torch>kernel: opens a file', 'chat<>files', 'svc>kernel', 'safe<>files: keys'],
      frames: [{ name: 'Trust boundary: the app', from: [0, 0], to: [0, 0] }, { name: 'Trust boundary: the messenger', from: [3, 0], to: [3, 1] }],
    }, steps: [
      { title: 'Installation', body: 'The phone checks the signature, and gives the app a room of its own.', technical: 'Android ties the signing certificate to a user number. On iOS, the code needs a signature that goes back to a certificate issued by Apple, and the app gets a folder at a random place.', at: ['torch', 'svc'] },
      { title: 'It wants the light', body: 'That is its job. The system switches the light on for it.', technical: 'An app never touches the hardware. It asks a service, and the service decides.', at: ['torch', 'svc'] },
      { title: 'It wants your contacts', body: 'The phone shows a question. A torch does not need contacts, so you say no. The app has to live with it.', technical: 'Since Android 6.0, dangerous permissions are asked for while the app runs. An app that is well written still works after a no.', at: ['torch', 'svc', 'you'] },
      { title: 'It wants the messages', body: 'It asks the kernel for the file directly, and tries to get round the concierge. The answer is no, and there is no question on the screen, because there is nothing to ask.', technical: 'Different user numbers, and a set of SELinux rules for each app. On iOS, the rules of the sandbox. There is no permission in either system that opens the private files of another app.', at: ['torch', 'kernel', 'files'] },
      { title: 'It wants the bank’s key', body: 'Even if the kernel were taken over, the key would not be there. It lies in the chip.', technical: 'A program that controls the kernel may be able to *use* a key while the phone is unlocked. It still cannot copy it. That is a real difference: the harm ends when the program is gone.', at: ['kernel', 'safe'] },
      { title: 'What it did get', body: 'Access to the internet, and a rough idea of your model, language and time zone. That is enough for advertising, and no wall will stop it.', technical: 'On Android, network access is granted without a question. Unique hardware numbers have been closed to ordinary apps since Android 10.', at: ['torch', 'svc'] },
    ] },
    'The app was not harmless. It was contained. The last step remains, and the best answer to it is to remove the app.',
  ],
  deep: [
    ...simply(
      '**Is a six-digit code enough?** A stranger who holds your iPhone cannot take out the storage and guess on a fast computer, because the code is mixed with a number that is fixed in the chip. They have to guess on the phone, and there each attempt takes about 80 milliseconds of calculation. Six digits are a million possibilities. At that speed alone they would be through in a day.',
      'That is why the chip adds waiting times: a minute after a few mistakes, then more, then hours. After ten wrong attempts the phone locks up completely or, if you chose it, erases itself. With letters and numbers instead of digits, the calculation alone would take years. Because you usually unlock with a finger or your face, a longer code costs you little.',
      '**What happens when the phone is locked?** Some files are closed again a few seconds later. Others stay open from the first time you unlock it after a restart, because the phone needs them, for example to show who is calling. So a phone that has been restarted and not yet unlocked gives away least.',
      '**Where do bad apps come from?** Stores check apps, and find a lot, not everything. On Android you can also install from elsewhere. Then you are the one who checks. A message that urges you to install an app “for your parcel” or “for your bank’s security” is the most common trick, and it needs no hole in the system at all.',
    ),
    ...technically(
      '**Guessing a code, worked out.** Apple calibrates the calculation so that one attempt takes about 80 ms, and mixes the code with a key that is fused into the chip. Without the waiting times, trying everything would take:',
      { type: 'formula', tex: 't = A^{L}\\,d', inputs: [
        { symbol: 'A', name: 'different characters', unit: '', min: 10, max: 62, value: 36, step: 1 },
        { symbol: 'L', name: 'length', unit: '', min: 4, max: 12, value: 6, step: 1 },
        { symbol: 'd', name: 'time for one attempt', unit: 's', min: 0.01, max: 1, value: 0.08, step: 0.01 },
      ], result: { symbol: 't', name: 'time to try everything', unit: 's', of: (v) => v.A ** v.L * v.d }, say: (_, t) => `${t < 7200 ? `About ${Math.round(t / 60)} minutes.` : t < 172800 ? `About ${Math.round(t / 3600)} hours.` : t < 3.156e7 ? `About ${Math.round(t / 86400)} days.` : t < 3.156e13 ? `About ${Number((t / 3.156e7).toPrecision(2)).toLocaleString('en-GB')} years.` : 'More than a million years.'} On average half of it is enough. The waiting times that the chip enforces come on top, and make short codes usable at all.` },
      '**What is really isolated.** On Android, the separation by user number came first. SELinux was added with version 5.0, a filter for system calls with 8.0, and since version 9 apps that target it get SELinux rules each for itself. That is [[defence-in-depth|defence in depth]] in the literal sense: to break out, one has to get past all of them, which usually means a hole in the kernel. On iOS, sandbox rules, entitlements and mandatory signing work together, and pages that are writable and executable at once are kept for the browser engine.',
      '**Two kinds of signing.** On Android, the certificate may be made by the developer. It proves *the same maker as before*, not *who*. The store and its checks give the name. Since version 7.0, the signature covers the whole package and not only the files in it. On iOS, the certificate comes from Apple, which checks the identity of the developer. Companies can sign apps for their own staff, and such a profile is a door that deserves attention.',
      '**Keys in hardware, with grades.** Android’s Keystore keeps keys outside the app, usually in the trusted execution environment of the processor. A StrongBox is a separate secure chip, which many phones have and many do not. The app can ask where its key lies, and it should ask for an attestation, so that the server need not believe the phone’s word. On iOS the Keychain stores small secrets, and private keys can be created inside the [[trusted-execution|Secure Enclave]], from which they never come out.',
      { type: 'code', language: 'kotlin', title: 'An app of your own: a key that needs your finger, and cannot be read', code: 'val spec = KeyGenParameterSpec.Builder("notes", PURPOSE_ENCRYPT or PURPOSE_DECRYPT)\n    .setBlockModes(BLOCK_MODE_GCM)\n    .setEncryptionPaddings(ENCRYPTION_PADDING_NONE)\n    .setKeySize(256)\n    .setUserAuthenticationRequired(true)\n    .setInvalidatedByBiometricEnrollment(true)\n    .build()\n\nKeyGenerator.getInstance(KEY_ALGORITHM_AES, "AndroidKeyStore").run {\n    init(spec)\n    generateKey()\n}', notes: [
        { line: 1, text: 'The key has a name and two allowed uses. The app only ever holds the name.' },
        { line: 2, text: 'An authenticated mode: it hides, and it notices changes.' },
        { line: 5, text: 'Whoever holds the unlocked phone still needs your finger for this key.' },
        { line: 6, text: 'If somebody adds a new finger, the key becomes useless.' },
        { line: 9, text: 'Shortened, not compiled here. The secret is created in the keystore and never appears in the app’s memory.' },
      ] },
      '**Classes of files.** iOS gives each file a key of its own and a class. *Complete protection*: the key is discarded about ten seconds after locking. *Until first unlock*: open from the first unlocking after a restart, and the default for apps by other makers. An app with health data should choose the first, and accept that it cannot read them while the phone is locked. Android has two areas, one that opens with your code and one that is open before it, for alarms and calls.',
      '**Managed phones.** On a private phone, a company should get a *work profile* or managed apps: a second area with its own apps and keys, which it can erase, while photos and private messages stay out of its sight. On a company’s phone, it can manage everything. Ask which of the two it is before you agree.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Paying with the phone', body: 'The shop gets a substitute for the card number and a code that is valid for this one payment. It never sees the real number. Where the substitute is kept depends on the phone: in a secure chip, or in protected software.', to: '/how-things-work/smartphone' },
      { title: 'A watch', body: 'The same rules on a smaller screen. It stays unlocked as long as it is on your wrist.', to: '/how-things-work/smartwatch' },
      { title: 'A doctor’s practice', body: 'Staff read mail on private phones, in a work profile. When somebody leaves, only the profile is erased.' },
      { title: 'An old phone in a drawer', body: 'It still works, and no longer gets repairs. As a music player without accounts it is fine, as a second factor for the bank it is not.' },
    ] },
    'A failure worked through, invented and typical. At Northwind Bakery an employee’s phone sent texts to every contact.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'Colleagues received a link to a “parcel app” from a number they knew.' },
      { name: 'What it was', body: 'The employee had received the same text, allowed installation from an unknown source, installed the app, and granted it access to messages and to the *accessibility* functions. No wall was broken. Every door was opened by hand.' },
      { name: 'What would have limited it', body: 'The refusal of either right. An app for parcels has no reason to read the screen of other apps.' },
      { name: 'What would have prevented it', body: 'Unknown sources switched off, which a company can require, and staff who may ask a silly question without being laughed at.' },
    ] },
  ],
  parts: [
    'A phone, from the chip to the app. Each layer trusts the one below it.',
    { type: 'explorer', diagram: {
      label: 'The security layers of a phone: chip and security processor at the bottom, verified start, kernel, services, sandboxed apps, and a company’s management at the side.',
      nodes: { app: ['App in its sandbox', 0, 0, 'code'], store: ['Store and signature', 1, 0, 'connection'], mdm: ['Device management', 2, 0, 'machines'], perm: ['Permissions', 0, 1, 'code'], svc: ['System services', 1, 1, 'code'], keys: ['Keystore, Keychain', 2, 1, 'logic'], kernel: ['Kernel', 1, 2, 'code'], boot: ['Verified start', 0, 2, 'code'], safe: ['Security chip', 2, 2, 'logic'] },
      links: ['store>app', 'mdm>store', 'app>perm', 'perm<>svc', 'svc<>keys', 'svc>kernel', 'boot>kernel', 'keys<>safe', 'safe>kernel: file keys'],
    }, components: [
      { id: 'app', name: 'App in its sandbox', purpose: 'Does one thing for you.', how: 'It sees its own files and asks for the rest.', technical: 'The OWASP standard for mobile apps, MASVS, lists what an app has to do itself: storage, cryptography, login, network, use of the platform, code, resilience and privacy.', inputs: 'Your taps, data', outputs: 'Requests to the system', connects: 'System services', topic: 'mobile-security', fails: 'It writes a token into a log or a shared folder, and the best sandbox no longer helps.' },
      { id: 'store', name: 'Store and signature', purpose: 'Says where an app comes from, and that it is unchanged.', how: 'The maker signs, the store checks, the phone verifies.', inputs: 'A package', outputs: 'An installed app, or a refusal', connects: 'App and system', topic: 'software-supply-chain' },
      { id: 'mdm', name: 'Device management', purpose: 'Lets a company protect its data on many phones.', how: 'It sets rules, installs apps, and can erase what is its own.', technical: 'It can demand a code, a recent version and encryption before mail is delivered, and can check the answer by attestation.', inputs: 'Rules', outputs: 'Settings and reports', connects: 'The system’s management functions', topic: 'enterprise-security', fails: 'Its own login is stolen. Then somebody can erase a thousand phones. It needs a second factor and few administrators.' },
      { id: 'perm', name: 'Permissions', purpose: 'Ask you before something sensitive is used.', how: 'By question, by setting, and by withdrawing rights that are not used.', inputs: 'A wish of the app', outputs: 'Yes, no, or only now', connects: 'You', topic: 'mobile-security' },
      { id: 'svc', name: 'System services', purpose: 'Do for apps what apps may not do.', how: 'They receive requests, check the sender and act.', inputs: 'Requests', outputs: 'Results', connects: 'Apps, kernel, hardware', topic: 'android-architecture' },
      { id: 'keys', name: 'Keystore, Keychain', purpose: 'Hold small secrets for apps.', how: 'The app gets a name for the key. The work is done elsewhere.', inputs: 'Data to encrypt or sign', outputs: 'The result', connects: 'Security chip', topic: 'key-management' },
      { id: 'kernel', name: 'Kernel', purpose: 'Enforces every wall above it.', how: 'User numbers, rules, filters, separate memory.', inputs: 'System calls', outputs: 'Allowed or refused', connects: 'Everything', topic: 'kernel-architecture', fails: 'A hole in it breaks the sandbox. That is why old phones without updates are the real risk.' },
      { id: 'boot', name: 'Verified start', purpose: 'Makes sure that this kernel is genuine.', how: 'Each stage checks the signature of the next, beginning with code that cannot be changed.', technical: 'Android also refuses versions older than the last one seen. This is called rollback protection.', inputs: 'Signed stages', outputs: 'A genuine system, or a warning', connects: 'Kernel', topic: 'secure-boot' },
      { id: 'safe', name: 'Security chip', purpose: 'Keeps keys and counts wrong attempts.', how: 'A small computer with its own memory and its own start.', technical: 'Apple’s Secure Enclave has a processor of its own and encrypts its memory. On Android it depends on the maker: a protected mode of the processor, or a separate chip.', inputs: 'Code, finger, face', outputs: 'File keys, signatures', connects: 'Kernel and keystore', topic: 'root-of-trust' },
    ] },
  ],
  system: [
    'The phone brings together what other lessons treat one at a time: a [root of trust](/learn/roots-of-trust), a chain of checks at the start, process separation, encryption with keys in hardware, and a supply chain with signatures. Hardly any laptop uses all of them so consistently.',
    { type: 'mermaid', label: 'From an unlock to an open file: the code or finger goes to the security chip, which releases the class key, which unwraps the key of the file.', caption: 'Without the code, the chain has no first link.', code: `flowchart LR
  C["Your code"] --> S["Security chip<br/>+ fused key"]
  F["Finger or face"] --> S
  S -- "too many errors" --> W["Wait, then lock"]
  S --> K["Class key"]
  K --> P["Key of one file"]
  P --> D["File"]` },
    'It also shows where protection of the device ends. A photo that is copied to a cloud is as safe as the account there. A message is as private as the phone of the person who receives it.',
  ],
  security: [
    'A small threat model. Worth protecting: messages, photos, the accounts that this phone can open, and your position.',
    { type: 'concepts', items: [
      { name: 'A finder or a thief', body: 'Stopped by the code, the encryption and the waiting times. Somebody who watched you type the code has everything. Remains: the value of the hardware.' },
      { name: 'A greedy app', body: 'Limited by the sandbox and by permissions. Remains: everything you granted, and what it learns through its own use.' },
      { name: 'A trick', body: 'You install or approve something yourself. Limited by the store and by warnings. This is the most common case.' },
      { name: 'A rare, expensive attack', body: 'A chain of unknown holes, aimed at single people such as journalists. Quick updates shorten its life. Apple offers a Lockdown Mode that switches off many functions for people at such risk.' },
    ] },
    'The controls, in the order in which you would take them:',
    { type: 'concepts', items: [
      { name: '1. Install updates', body: 'And before buying, look up how long they will come.' },
      { name: '2. A longer code', body: 'At least six digits, better letters and numbers. Shield it with your hand.' },
      { name: '3. One source of apps', body: 'And fewer apps. An app that is gone needs no rights.' },
      { name: '4. Look at the permissions twice a year', body: 'Location “always” and accessibility first.' },
      { name: '5. Switch on “find my phone”', body: 'Before it is lost. Afterwards it is too late.' },
      { name: '6. Reset it before you give it away', body: 'That throws away the keys, and what remains in the storage is noise.' },
    ] },
    'If you want to examine an app, take one of your own, or one that is made for practice. [MobSF](/security/toolkit#mobsf) reads the package without starting it, and shows which rights it asks for.',
  ],
  takeaways: [
    'Every app has a room of its own, and the kernel guards it. No permission opens the private files of another app.',
    'Permissions go through the system and through you. Most damage today comes from doors that were opened by hand.',
    'A signature says “same maker, unchanged”. On Android it does not say who the maker is.',
    'Keys in hardware can be used and not copied. That limits the harm even when the system is taken over.',
    'A short code is only as good as the waiting times. A longer one holds by itself.',
    'The kernel is the wall behind all walls, so a phone without updates loses them one by one.',
  ],
  check: { questions: [
    ask('files', 'concept', 'Which permission lets an app read the private files of your messenger?',
      wrong('“Files and media”', 'It covers shared photos, videos and documents, not the private area of another app.'),
      right('None', 'The systems have no such permission. An app can only read what the messenger itself hands out.'),
      wrong('“Notifications”', 'That one shows messages as they arrive, which is bad enough. The files stay closed.')),
    ask('sign', 'concept', 'What does the signature of an Android app prove by itself?',
      right('That it comes from the same maker as the installed version, and was not changed', 'The certificate may be home-made. Who the maker is, you learn from the store or not at all.'),
      wrong('That the app was checked for harmful code', 'Checking is the work of the store. A signature says nothing about intentions.'),
      wrong('That Google knows the maker', 'The system does not check the certificate against an authority.')),
    ask('code', 'scenario', 'Six digits are a million possibilities, and one attempt takes 80 ms. Why does a thief still not get in within a day?',
      wrong('Because the phone is encrypted with AES', 'Encryption is only as strong as the way to its key.'),
      right('Because the security chip enforces waiting times and then locks', 'The calculation alone would take about 22 hours. The delays make the difference.'),
      wrong('Because the code is stored in the cloud', 'It is not. It is mixed with a key inside the chip.')),
    ask('hw', 'choice', 'Harmful code has taken over the kernel of an unlocked phone. What can it do with a private key in the security chip?',
      wrong('Copy it to a server', 'The key never leaves the chip.'),
      wrong('Nothing at all', 'It may ask the chip to use the key, in the name of the app.'),
      right('Perhaps use it, as long as it stays on the phone', 'So a key that needs your finger for each use is better than one that is simply open.')),
    ponder('rights', 'practice', 'Open the list of permissions on your phone, and choose “location” or “microphone”. Go through the apps one by one. Which question do you ask for each, and what do you do with an app that you are not sure about?', 'For each app: which of its functions needs this, and would I miss that function? A map needs the position while you use it. A weather app is satisfied with a rough one, or with the name of a town. A game needs neither. “Always” is justified for very few, for example for finding a lost phone or for recording a run with the screen off. If you are unsure, withdraw the right. If something you want stops working, you see at which moment the right was needed, which tells you more than the list does. You can give it back in the settings. The phone does not always ask a second time. If it refuses to work without a right that has nothing to do with its purpose, remove it. The same round for contacts, notifications and accessibility takes five more minutes.'),
    ponder('company', 'scenario', 'Your employer wants to put its mail on your private phone, by an app that “manages the device”. Which questions do you ask before you say yes?', 'Is it a work profile or managed apps, or does the company manage the whole phone? What can it see: the list of private apps, the position, the version of the system? What can it erase: only its own area, or everything? What does it require: a longer code, updates, encryption? Those demands are reasonable, and good for you as well. What happens on the day you leave? The systems offer a separation, so a company that needs only its mail does not need control over the entire phone. If it does want that, a phone that belongs to the company is the cleaner solution for both sides.'),
  ] },
  related: [
    { label: 'Inside Android', to: '/learn/android-internals', why: 'User numbers, services and the start of an app in detail.' },
    { label: 'Inside iOS', to: '/learn/ios-internals', why: 'The sealed system volume, entitlements and app states.' },
    { label: 'A room for every app', to: '/visualizations/app-sandbox', why: 'Ask for contacts and files, and see who says no.' },
    { label: 'The security of a smartphone', to: '/security/cases/smartphone', why: 'Six layers, with threats and measures.' },
    { label: 'Four kinds of trusted chips', to: '/learn/roots-of-trust', why: 'What stands behind the security chip.' },
    { label: 'Lock a key to the software', to: '/lab/hardware-security/tpm-sealing', why: 'The same idea as a file key that depends on the state of the device.' },
    { label: 'JADX', to: '/security/toolkit#jadx', why: 'How an Android app of your own is read again.' },
  ],
  references: [
    cite('androidSandbox', 'User numbers, SELinux and system call filters, with the version that introduced each.'),
    cite('apkSigning', 'Certificates made by developers, the link between signature and user number, and signatures over the whole package.'),
    cite('verifiedBoot', 'The chain of checks at the start, and protection against older versions.'),
    cite('androidKeystoreDev', 'Keys that cannot be taken out, StrongBox, and keys that need the user.'),
    cite('applePasscodes', 'About 80 ms for each attempt, five and a half years for six letters and digits, and the waiting times.'),
    cite('appleClasses', 'When the key of a file is discarded, and which class apps get by default.'),
    cite('appleEnclave', 'A separate processor with its own start and encrypted memory.'),
    cite('nist800124', 'Managing phones in organisations, and what private devices need.'),
    cite('owaspMasvs', 'The areas that the maker of an app is responsible for.'),
  ],
} satisfies Lesson
