import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'roots-of-trust',
  intro: {
    what: 'A [[root-of-trust]] is the part of a system that everything else relies on, and that nothing else can check. Usually it is a small piece of hardware that keeps a key, does a few things with it, and never hands it out.',
    why: 'Software can be read, copied and changed. If the only secret lies in software, then whoever gets in has everything. A chip that says “I will use the key for you, but you cannot have it” changes the outcome.',
    problem: 'There are four families of such chips, with overlapping names and glossy brochures. They protect against different people. Choosing by the name leads to a safe that has its back open.',
    where: 'In the TPM of your laptop, the secure element of a bank card, the enclave of a phone, and the locked cabinet in which a certificate authority keeps its signing key.',
    engineer: 'You will decide where a product keeps its key, or you will have to explain why a key was in a file. For both you need to know what each family can do, what it costs, and where its protection ends.',
  },
  simple: [
    { type: 'statement', text: 'A notary keeps a seal in a safe. You bring papers. The notary looks at them, stamps them, and gives them back. You never touch the seal.' },
    'That is what all these chips do. The key is **born** in the chip. It works in the chip. And if the chip breaks, the key dies with it. Even the company that sold it cannot read it out.',
    'Four kinds of notary have different offices.',
    'The **bank card** has the smallest. A tiny chip, a few functions, built so that even somebody with a laboratory finds it hard. It is called a **[[secure-element|secure element]]**.',
    'The **laptop** has a clerk with a notebook, the **[[tpm|TPM]]**. While the computer starts, everything that runs is written down in the notebook, and no line can be crossed out. The clerk hands over the key of the drive only if the notebook reads as usual.',
    'The **phone** has a second small computer behind a wall, with its own system. The big one, with all the apps, can ask it for things: is this the right finger, please open this file. If an app takes over the big computer, the small one still does not talk.',
    'The **bank and the certificate authority** have a machine in a guarded room, the **hardware security module**, HSM for short. It signs thousands of times a second, it needs two people with cards to change anything, and it erases its keys if someone opens the case.',
    'None of them can tell whether you **ought** to sign the paper. If somebody sits at your unlocked laptop, the notary stamps whatever they bring.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Root of trust', body: 'What you must believe without a check. Keep it small, simple, and hard to change.', term: 'root-of-trust' },
      { name: 'TPM', body: 'A standardised chip, or a part of another chip, for keys and for measurements of the start.', term: 'tpm' },
      { name: 'Secure element', body: 'A separate chip made to withstand somebody who holds it in their hands.', term: 'secure-element' },
      { name: 'Trusted execution environment (TEE)', body: 'A protected area on the main processor. Programs in it are walled off from the normal system.', term: 'trusted-execution' },
      { name: 'Secure Enclave', body: 'Apple’s name for a separate processor inside its chips, which uses an encrypted area of the main memory.' },
      { name: 'HSM', body: 'A hardware security module: a tested machine for the keys of an organisation.' },
      { name: 'Sealing', body: 'Locking a secret so that it opens only while the machine is in a certain state.' },
      { name: 'Attestation', body: 'A signed statement about what has been started, for somebody far away.', term: 'attestation' },
    ] },
    'Here they are side by side. The most useful column is the one about whom each keeps out.',
    { type: 'table', id: 'trusted-chips' },
    'Why does a wait after wrong guesses matter so much? Because people choose short codes. A chip that counts and slows down makes six digits usable. Without it, they would fall in the blink of an eye.',
    { type: 'formula', tex: 't = \\frac{10^{n}}{2}\\,w', inputs: [
      { symbol: 'n', name: 'digits of the code', unit: '', min: 4, max: 10, value: 6, step: 1 },
      { symbol: 'w', name: 'average time for each try', unit: 's', min: 1e-6, max: 3600, value: 0.08, log: true },
    ], result: { symbol: 't', name: 'average time to find it', unit: 's', of: (v) => (10 ** v.n / 2) * v.w }, say: (v, t) => { const d = t / 86400; return `${t < 120 ? `${t < 1 ? 'Less than a second' : `${Math.round(t)} seconds`}` : d < 1 ? `About ${(t / 3600).toFixed(1)} hours` : d < 730 ? `About ${Math.round(d)} days` : `About ${Math.round(d / 365.25).toLocaleString('en-GB')} years`}. ${v.w < 1 ? 'Calculating alone is no obstacle here. A chip that stops after ten wrong tries is one.' : 'The wait does the work, and no longer code is needed.'}` } },
  ],
  inside: [
    'The TPM is the member of the family whose documents anybody can read. So let us follow it. A laptop starts, and the key of its drive has to be found.',
    { type: 'walk', title: 'A key that depends on the past', diagram: {
      label: 'Firmware, boot program and kernel each report the next stage to the registers of the TPM. The TPM opens the sealed drive key only if the registers have the expected value, and signs a report for a server.',
      nodes: { fw: ['Firmware', 0, 0, 'code'], boot: ['Boot program', 1, 0, 'code'], kernel: ['Kernel', 2, 0, 'code'], reg: ['Registers', 1, 1, 'matter'], sealed: ['Sealed key', 0, 1, 'matter'], sign: ['Signing key', 2, 1, 'matter'], drive: ['Encrypted drive', 0, 2, 'connection'], server: ['Company server', 3, 1, 'machines'] },
      links: ['fw>boot', 'boot>kernel', 'fw>reg: measures', 'boot>reg', 'kernel>reg', 'reg>sealed', 'sealed>drive: key', 'reg>sign', 'sign>server: signed report'],
      frames: [{ name: 'Inside the TPM', from: [0, 1], to: [2, 1] }],
    }, steps: [
      { title: 'An empty notebook', body: 'At power-on the registers hold zeros. The first program, which cannot be changed easily, begins to write.', technical: 'Platform configuration registers, PCRs. Those for the start, numbers 0 to 15, are reset only together with the platform. A few others serve testing and a later, protected start.', at: ['fw', 'reg'] },
      { title: 'Measure, then start', body: 'Each stage takes the fingerprint of the next one and reports it. Then it starts it. Nothing is refused here.', technical: 'Measured boot. The register cannot be set, only extended: new = H(old ‖ measurement).', at: ['fw', 'boot', 'reg'] },
      { title: 'One value for the whole story', body: 'At the end the register holds a value that depends on every stage and on the order. Another kernel gives another value.', at: ['boot', 'kernel', 'reg'] },
      { title: 'Ask for the key', body: 'The key of the drive was locked with the condition “only if the register says this”. If it does, the TPM opens it.', technical: 'Unsealing under a policy. Windows does this with BitLocker. The policy may ask for a PIN as well, and too many wrong ones start a delay.', at: ['reg', 'sealed', 'drive'] },
      { title: 'Something is different', body: 'After a firmware update the value no longer fits. The TPM keeps silent, and the computer asks for the recovery number.', technical: 'Good update programs announce the change: they pause the seal, or seal against the new expected value in advance.', at: ['fw', 'reg', 'sealed'] },
      { title: 'Report to somebody far away', body: 'A server sends a random number. The TPM signs it together with the registers. The server now knows what this laptop started, and can refuse it.', technical: 'Attestation: a quote over PCRs and a nonce, signed by a key that was certified for this TPM. The nonce proves that the report is fresh.', at: ['reg', 'sign', 'server'] },
    ] },
    { type: 'code', language: 'python', title: 'A register that can only be extended', code: `import hashlib

def extend(register, component):
    """The only way to change the register: hash the old value together with something new."""
    return hashlib.sha256(register + hashlib.sha256(component).digest()).digest()

def measure(parts):
    register = bytes(32)
    for part in parts:
        register = extend(register, part)
    return register.hex()[:16]

good = [b"firmware 1.4", b"bootloader 7", b"kernel 6.12"]
print("as expected   ", measure(good))
print("other kernel  ", measure([b"firmware 1.4", b"bootloader 7", b"kernel 6.13"]))
print("other order   ", measure([b"bootloader 7", b"firmware 1.4", b"kernel 6.12"]))
print("one more part ", measure(good + [b"kernel 6.12"]))`, notes: [
      { line: 5, text: 'There is no function for “set” and none for “undo”. A program that starts later cannot erase what was reported before it.' },
      { line: 8, text: 'Zeros after power-on.' },
      { line: 14, text: 'Prints 8f6c1492c4129569. The key of the drive would be tied to this value.' },
      { line: 15, text: 'Prints 8e8fb87cb9855586. One digit in one version number, and nothing fits any more.' },
      { line: 16, text: 'Prints 1d3363d6d57c6874. The same three parts in another order are another story.' },
    ] },
  ],
  deep: [
    ...simply(
      '**Can the chip be broken?** With a laboratory, weeks and money, sometimes. That is why a good design never relies on one chip for all devices. Each has a key of its own. Whoever opens one has opened one.',
      '**The weak spot is often beside the chip.** The notary may be honest, and the messenger who carries the opened key across the corridor may be stopped. On a laptop, the drive key travels from the chip to the processor. If the chip is a separate part on the board, someone with the open laptop and the right tools can listen there. A PIN at the start helps, because without it the chip says nothing at all. In many newer machines the function sits inside the processor, and there is no corridor.',
      '**Does a TPM watch me?** It cannot see what you do. It holds measurements and keys, and signs what a program asks it to sign. A company may use this to let only its own healthy laptops into its network. Whether anybody else may ask for such a report is a question for rules, and not for the chip.',
      { type: 'expand', title: 'My board says fTPM. Is that worse?', text: 'It means that the TPM runs as protected firmware on the processor, and not as a chip of its own. The functions are the same. There is no line on the board to listen to, which is an advantage. On the other hand, it shares its silicon with everything else and gets its repairs with firmware updates. For a laptop both kinds are a good choice, as long as the updates are installed.' },
    ),
    ...technically(
      '**Three roots, not one.** The Trusted Computing Group separates a root of trust for **measurement**, the first code that measures, one for **storage**, which keeps values and keys, and one for **reporting**, which signs. The TPM is the second and the third. The first is code in the firmware or the processor. If that is changed, an honest TPM signs a false story.',
      '**A TEE divides one processor.** Arm’s TrustZone gives each access a mark, secure or not, and memory and peripherals obey it. OP-TEE is an open system for the secure side, and it also separates its trusted applications from each other. What it shares with the normal side, caches and timing above all, is a possible [[side-channel]]. See [side channels and faults](/learn/side-channels-and-faults).',
      '**A separate processor goes further.** Apple documents the Secure Enclave as a subsystem with its own boot ROM, its own AES engine with countermeasures against power analysis, encrypted memory, and a root key fused into the chip that not even its own software can read. A further chip counts the attempts at a passcode.',
      '**Open silicon.** OpenTitan publishes the design of a root of trust down to the circuits. That proves nothing about a single chip that you hold, but many can look for errors. Its ROM is kept “as simple as possible”, as its documents say, and its second stage can be updated, since it is signed.',
      '**An HSM is about people as much as about circuits.** FIPS 140-3 defines four levels. The higher ones ask for evidence of tampering, then for a reaction to it, then for protection against unusual voltage and temperature. In operation, an HSM brings roles, a quorum of cards, a log and a backup that only another HSM can read.',
      '**Small devices.** A [[microcontroller]] without a TPM can derive its identity from a secret in the chip and a hash of its first code. This is the idea of DICE. If the code changes, the identity changes too, and a server notices. It needs hardly any extra hardware.',
      '**What a certificate means.** “Certified” refers to a certain product, version and level, tested against a certain list. Read the list. A module can be certified for correct algorithms at level 1 and promise nothing at all against somebody with a probe.',
    ),
  ],
  world: [
    'A worked case with an invented company. Northwind Bakery loses a delivery laptop. The drive was encrypted, and the key sealed in the TPM. Can everybody relax?',
    { type: 'concepts', items: [
      { name: 'What was known', body: 'The laptop starts without asking for anything until the sign-in screen. The seal is tied to a normal start. It was switched off when it was lost.' },
      { name: 'What follows', body: 'Taking out the drive is useless. Starting another system is useless too, since the measurement differs. An ordinary thief gets hardware.' },
      { name: 'What remains', body: 'The TPM opens the key on every normal start, whoever presses the button. A person with special equipment could try to listen on the board, or attack the running system before anybody has signed in.' },
      { name: 'What was changed', body: 'For the two laptops with pay slips a PIN before the start. For all others the measure was good enough. The company writes down this decision, together with who accepted the rest of the [risk](/learn/risk-and-governance).' },
    ] },
    { type: 'examples', items: [
      { title: 'Bank card', body: 'The chip answers a challenge from the terminal with a key that only it has. A copied number is not enough for that.', to: '/learn/public-key-cryptography' },
      { title: 'Smartphone', body: 'Finger, face and passcode are checked behind the wall. The main system learns yes or no.', to: '/security/cases/smartphone' },
      { title: 'Smart lock', body: 'A secure element for well under the price of a coffee keeps the identity, so that a lock taken from one door says nothing about the others.', to: '/how-things-work/smart-lock' },
      { title: 'A data centre', body: 'New servers prove their firmware before they are given work. The report comes from a chip on the board.', to: '/how-things-work/rack-server' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'What is inside a chip that keeps keys: a narrow door for commands, a small processor, a key memory, random numbers, a crypto unit, counters, sensors, and a certificate from the maker.',
      nodes: { door: ['Command door', 0, 1, 'connection'], cpu: ['Small processor', 1, 1, 'logic'], keys: ['Key memory', 2, 0, 'matter'], crypto: ['Crypto unit', 2, 1, 'logic'], random: ['Random source', 2, 2, 'matter'], counter: ['Counters', 1, 0, 'logic'], sensor: ['Sensors', 1, 2, 'matter'], cert: ['Maker’s certificate', 3, 0, 'code'], host: ['Main system', 0, 0, 'machines'] },
      links: ['host<>door', 'door<>cpu', 'cpu<>counter', 'cpu<>crypto', 'keys>crypto', 'random>crypto', 'sensor>cpu: stop', 'cert<>keys'],
      frames: [{ name: 'The chip', from: [1, 0], to: [2, 2] }],
    }, components: [
      { id: 'host', name: 'Main system', purpose: 'Asks for favours.', how: 'It is large, it is changed often, and it is not trusted by the chip.', inputs: 'Wishes of programs', outputs: 'Commands', connects: 'Command door', topic: 'os-security' },
      { id: 'door', name: 'Command door', purpose: 'The only way in.', how: 'A short list of commands. None of them is “give me the key”.', technical: 'For a separate chip this is a bus such as SPI or I²C. Encrypt the sessions, or a probe on the bus reads along.', inputs: 'Commands', outputs: 'Results', connects: 'Main system', topic: 'attack-surfaces' },
      { id: 'cpu', name: 'Small processor', purpose: 'Checks whether the command is allowed.', how: 'Is the PIN right? Do the registers fit? May this key sign?', inputs: 'A command', outputs: 'Work for the crypto unit, or a refusal', connects: 'All parts of the chip', topic: 'root-of-trust' },
      { id: 'keys', name: 'Key memory', purpose: 'Keeps the secrets through power loss.', how: 'Readable for the crypto unit and for nobody else.', technical: 'Some chips do not store the root at all, and derive it at each start from tiny differences in the silicon.', inputs: 'Keys that were born here', outputs: 'Nothing to the outside', connects: 'Crypto unit', topic: 'encryption-hardware' },
      { id: 'crypto', name: 'Crypto unit', purpose: 'Signs, encrypts, compares.', how: 'Built to take the same time and hide its power consumption, whatever the key is.', inputs: 'Key and data', outputs: 'A signature or an opened value', connects: 'Processor', topic: 'side-channels' },
      { id: 'random', name: 'Random source', purpose: 'Lets keys be born inside.', how: 'Noise from the circuit is turned into bits and tested.', inputs: 'Physical noise', outputs: 'Unpredictable bits', connects: 'Crypto unit', topic: 'encryption-hardware' },
      { id: 'counter', name: 'Counters', purpose: 'Remember what must never go back.', how: 'Wrong tries, and the lowest version that may be started.', technical: 'Monotonic counters. They must survive a power cut in the middle of a step.', inputs: 'Events', outputs: 'A limit', connects: 'Processor', topic: 'secure-boot', fails: 'If wrong tries are counted only after the comparison, cutting the power in between avoids the count. Good chips count first.' },
      { id: 'sensor', name: 'Sensors', purpose: 'Notice unusual conditions.', how: 'Voltage, clock, temperature, light. If something is off, the chip stops or erases.', inputs: 'The surroundings', outputs: 'An alarm', connects: 'Processor', topic: 'fault-injection' },
      { id: 'cert', name: 'Maker’s certificate', purpose: 'Proves that this is a real chip.', how: 'The maker signed the public key of this chip in the factory. Otherwise a program could pretend to be one.', inputs: 'A public key', outputs: 'A claim that can be checked', connects: 'Servers that ask', topic: 'device-identity' },
    ] },
  ],
  system: [
    'A root of trust is where chains end. A certificate ends at a root in your trust store. A start ends at code in a ROM. An encrypted drive ends at a key in a chip. In each case you can ask the same three questions: who put it there, who can change it, and how would I notice?',
    'The chip works with its surroundings. The [firmware](/learn/firmware-and-secure-boot) must measure honestly. The board must not lead the secret across an open bus. The operating system has to allow only the right program to ask. A company needs a server that reads the reports and acts on them. If one of these is missing, you have an excellent chip that nobody listens to.',
    ...simply('You can look at your own computer. On Windows, press the Windows key, type `tpm.msc` and press Enter. A window shows whether there is a TPM, whether it is ready, and which version it has. Look, and leave the button for clearing alone: it erases keys that you may need.'),
    ...technically('On Windows, `Get-Tpm` in an administrator’s PowerShell shows the state. On Linux, `/sys/class/tpm/tpm0/pcr-sha256/` lists the registers on current kernels, and only for reading. When you choose a part for a product, begin with the attacker. Remote only: a protected area on the main chip may do. Somebody with the device in hand: a secure element. Your own signing key, which opens every device: an HSM and two people.'),
  ],
  security: [
    'A small threat model. What is worth protecting: the key and the honesty of the measurements. From whom: software that has taken over the system, a thief with the device, a patient person with a laboratory, and an insider at the place where keys are loaded. What remains: the chip does what a permitted program asks, even if that program was deceived.',
    { type: 'concepts', items: [
      { name: '1. Let the key be born in the chip', body: 'A key that was loaded from outside has existed elsewhere.' },
      { name: '2. Tie its use to a condition', body: 'A PIN, a finger, a normal start, or two people with cards.' },
      { name: '3. One key for each device', body: 'Then a broken chip is a loss, and no disaster.' },
      { name: '4. Protect the way to the chip', body: 'Encrypted sessions on the bus, and parts that cannot simply be moved to another board.' },
      { name: '5. Plan its death', body: 'Chips break and get lost. What was locked needs a second way that is no easier than the first.' },
      { name: '6. Keep its firmware up to date', body: 'Such chips have had flaws too, among them weak key generation. The maker must be able to repair them, and you must install the repair.' },
    ] },
    'How would you notice that something is wrong? Laptops that suddenly ask for a recovery number without an update having run. Reports to the server with unknown values. A device that shows up with the identity of another one. Treat the first as a question and the third as an alarm.',
  ],
  takeaways: [
    'A root of trust is believed and not checked. So it must be small, simple and hard to change.',
    'All these chips use keys for others and never hand them out.',
    'Secure element: against someone who holds it. TPM: measurements and sealed keys. TEE and enclave: a walled area in a phone or chip. HSM: the keys of an organisation.',
    'A measured register can only be extended. Its value tells the whole start, in order.',
    'Sealing ties a key to a state. Attestation tells this state to somebody else.',
    'The chip cannot judge whether a request is wise. Rights, PINs and logs do that.',
  ],
  check: { questions: [
    ask('rt-refuse', 'concept', 'A laptop with a TPM starts a changed boot program. What does the TPM do at that moment?',
      wrong('It stops the start', 'It has no power to do so. Refusing is the work of secure boot in the firmware.'),
      right('It records another value, and later keeps the sealed key', 'It measures and does not judge. The changed value has its effect when someone asks for the key or for a report.'),
      wrong('It repairs the boot program', 'It has no copy and no way to write one.')),
    ask('rt-pick', 'choice', 'A company signs the firmware for all its products with one key. Where should that key live?',
      wrong('In the TPM of the chief developer’s laptop', 'One lost or broken laptop, and nobody can sign any more. And one person alone could sign anything.'),
      wrong('In a secure element in every product', 'The products need only the public key. The signing key has no business there.'),
      right('In an HSM, with two people for each release', 'It cannot be copied, its use is logged, and it can be backed up into a second module.')),
    ask('rt-code', 'scenario', 'A phone has a code of six digits. Why is that acceptable, when a file encrypted with six digits would be opened at once?',
      wrong('Because phones use a longer cipher', 'The cipher is the same. The weak point is the number of possible codes.'),
      right('Because each try has to go through a chip that counts and slows down', 'The file can be copied and tried a million times on other machines. The chip cannot be copied.'),
      wrong('Because nobody would try a million codes', 'A program would, in seconds, if nothing held it back.')),
    ponder('rt-roots', 'practice', 'Find the roots of trust of your own computer: what do you believe without a check when it starts, when it opens the drive, and when it opens a website?', 'At the start: the first code in the firmware chip or processor, and the maker’s key in it. For the drive: the TPM with its key, or my password. For a website: the list of root certificates in the browser or the system. Behind all three: the makers who delivered them, and the updates that can change them. The list is short, which is good. Everything else can be checked from there.'),
    ponder('rt-sensor', 'scenario', 'You build 5,000 sensors that will hang on street lamps. An idea is on the table: one shared secret in the program, protected by “encrypted firmware”. What do you propose?', 'Anyone can take one down from a lamp. A shared secret would then open all 5,000. Better: each sensor makes its own key pair in a secure element or in a protected area of the chip, and the factory registers only the public key. The server can then block a single stolen device. The firmware needs a signature, and encrypted firmware is an extra at most. Cost: a small part for each device and one more step in the factory. Gain: a stolen sensor remains one stolen sensor.'),
  ] },
  related: [
    { label: 'Secure or measured?', to: '/visualizations/measured-boot', why: 'Five stages, a chip that remembers, and a server that decides.' },
    { label: 'Lock a key to the software', to: '/lab/hardware-security/tpm-sealing', why: 'Extend a register, seal a key, change one version number.' },
    { label: 'Find the root of trust', to: '/lab/hardware-security/root-of-trust', why: 'Put the key in the wrong place, and lose what it protects.' },
    { label: 'Design a root of trust', to: '/security/projects/root-of-trust-design', why: 'Where the first key lives, and what happens when it is lost.' },
    { label: 'Motherboards and buses', to: '/learn/motherboards-and-buses', why: 'The road between the chip and the processor.' },
  ],
  references: [
    cite('tpmBrief', 'What a TPM stores, and that it does not control which software runs.'),
    cite('msTpm', 'How Windows uses it, and what happens after too many wrong tries.'),
    cite('secureEnclave', 'A separate processor with its own boot ROM and a fused key.'),
    cite('optee', 'An open system for the secure side of TrustZone.'),
    cite('opentitanSecure', 'An open root of trust, and why its ROM is kept simple.'),
    cite('fips140', 'Four levels of protection for modules with keys.'),
  ],
} satisfies Lesson
