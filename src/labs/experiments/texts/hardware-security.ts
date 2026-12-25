import { cite } from '@/content/sources'
import { ask, ponder, right, wrong } from '@/content/write'
import type { Settings } from '../../engine/types'
import { experiment, see } from '../write'

const start = (scene: string, set: Settings = {}) => ({ scene, set })

export default [
  experiment<'security'>({
    id: 'firmware-integrity', sim: 'security', start: start('integrity', { method: 'none' }), solution: start('integrity', { method: 'signature', fixes: true, text: 'pump: on when level < 20; off when level > 99' }),
    intro: 'A pump in a water tank switches off at 80 per cent. Somebody changes one number in its program, to 99. The device looks the same, and starts the same, and one day the tank overflows. How could the pump notice that it is no longer itself?',
    background: ['Firmware is the program inside a device. It is just a row of bytes, and can be changed like any other.', 'A checksum or a hash turns any amount of data into a short number. If the data changes, the number almost always changes too.', 'A signature is a number that only the owner of a secret key can make, and that everyone can check.'],
    objectives: ['Tell accidents from attacks', 'See what a hash can and cannot do', 'Understand what a signature adds'],
    parts: ['A device with a short program that you can edit', 'Three ways of checking it'],
    steps: [
      { text: 'Change the number 80 to 99. The device compares nothing, and notices nothing.', when: (r) => r.changed === true && r.method === 'none' && r.found === false },
      { text: 'Let the device compare a checksum. The change is found.', when: (r) => r.changed === true && r.method === 'crc' && r.found === true },
      { text: 'But whoever can change the program can also change the stored checksum. Switch that on.', when: (r) => r.changed === true && r.method === 'crc' && r.fixes === true && r.found === false },
      { text: 'Try the hash with the same attack. Is it any better?', when: (r) => r.changed === true && r.method === 'hash' && r.fixes === true && r.found === false },
      { text: 'Now the signature.', when: (r) => r.changed === true && r.method === 'signature' && r.fixes === true && r.found === true },
    ],
    explanation: [
      'A checksum finds accidents: a flipped bit, a broken transfer. It was never meant to stop somebody who does it on purpose. A hash such as SHA-256 is much stronger, because nobody knows how to find a second text with the same hash. But that does not help if the attacker simply calculates a new hash for the new text, and puts it in the place of the old one.',
      'A signature is a hash that has been locked with a private key. The device holds the public key, and can check with it, but cannot sign. So the attacker can replace the signature, but has none that fits.',
      'That leaves one question: how does the device know that its public key is the right one? If the attacker could replace that too, everything would be lost. This is what the experiment about the root of trust is about.',
    ],
    simplified: 'The program is one line of text. The hash is real SHA-256. The key is only 64 bits long, and could be broken in moments. Real keys are at least 2,048 bits long, or 256 bits with elliptic curves.',
    challenges: [
      { text: 'Bring back the original text exactly, and check that every method accepts it.', when: (r) => r.changed === false && r.method === 'signature' },
      { text: 'Change only a capital letter or add a space, with the hash as the method. How many of its 64 digits change?', when: (r) => r.changed === true && r.method === 'hash' && r.fixes === false },
    ],
    questions: [
      ask('q1', 'choice', 'What can a hash alone not protect against?', right('Somebody who can change both the data and the stored hash', 'The new hash fits the new data perfectly.'), wrong('A single flipped bit', 'It finds even the smallest change.'), wrong('A broken download', 'It finds that as well.')),
      ask('q2', 'scenario', 'A website offers a program, and beside it its SHA-256 hash. Somebody has broken into the website. How much is the hash worth?', right('Nothing, since the intruder can replace both', 'It would have to come from another place, or be signed.'), wrong('It protects fully', 'Only against damage on the way to you.'), wrong('It shows who made the program', 'A hash does not carry a name.')),
      ponder('q3', 'concept', 'Why does the device not simply keep the secret key itself?', 'Because then anyone who takes one device apart could sign whatever they like for all others. With a public key there is nothing to steal: it may be known to everybody.'),
    ],
    see: [see('Find the root of trust', '/lab/hardware-security/root-of-trust', 'Who protects the key?')],
    sources: [cite('nist193', 'Protecting, detecting and recovering firmware.')],
  }),
  experiment<'security'>({
    id: 'secure-boot', sim: 'security', start: start('boot'), solution: start('boot', { verify: true, changed: '2', resigned: true }),
    intro: 'When you switch on a device, a small program starts a larger one, and that one a larger one still. If one link in this chain is bad, everything after it is bad too, and an ordinary virus scanner, which starts much later, may never see it. Secure boot lets each link check the next before it hands over.',
    background: ['The first code lies in the chip itself, and cannot be changed. It is called the boot ROM.', 'Each stage checks the signature of the next with the public key of the maker.', 'If a check fails, the device does not go on.'],
    objectives: ['Follow a chain of trust', 'See what happens with and without checks', 'Know what secure boot does not do'],
    parts: ['A device with four stages', 'One stage that you can tamper with'],
    steps: [
      { text: 'Without any checks, tamper with the bootloader. The device starts, and seems perfectly normal.', when: (r) => r.verify === false && r.changed === 1 && r.running === true },
      { text: 'Switch on the checks. Where does the chain stop now?', when: (r) => r.verify === true && r.changed === 1 && r.running === false },
      { text: 'Let the attacker sign the change with a key of their own.', when: (r) => r.verify === true && Number(r.changed) >= 1 && r.resigned === true && r.running === false },
      { text: 'Tamper with the application instead. How far does the device get?', when: (r) => r.verify === true && r.changed === 3 },
    ],
    explanation: [
      'Trust runs in one direction only. The boot ROM checks the bootloader, the bootloader checks the operating system, and that checks the application. Each stage is only as trustworthy as everything before it.',
      'That is why a changed bootloader without checks is so bad. It starts first, and decides what all the others get to see. It can hide itself from the operating system, and survives when you install that anew.',
      'Secure boot answers one question: is this the code the maker signed? It does not ask whether that code is good. A signed program with a hole in it is started without hesitation. So secure boot needs updates, and a way of refusing old versions.',
    ],
    simplified: 'The device simply stops. A real one should then start a recovery system, or an untouched older copy. On computers, the owner can also add keys of their own, so that they may run a system of their choice.',
    challenges: [
      { text: 'Set everything so that the device runs, and is what the maker built, with all checks on.', when: (r) => r.verify === true && r.safe === true },
      { text: 'Switch the checks off, tamper with the application only, and compare with a changed bootloader. Which one is worse, and why?', when: (r) => r.verify === false && r.changed === 3 },
    ],
    questions: [
      ask('q1', 'choice', 'Why can the boot ROM not be checked by anybody?', right('Nothing runs before it. It has to be right from the start', 'That is why it is as small as possible, and lies in a part of the chip that cannot be rewritten.'), wrong('It is encrypted', 'It often is not, and that would not help here.'), wrong('It checks itself', 'A changed program would report that all is well.')),
      ask('q2', 'scenario', 'After an update, a device refuses to start, and says “signature invalid”. What do you think of first?', right('A damaged or incomplete update', 'Far more often than an attack, it is an accident. The check has done its job in both cases.'), wrong('A hardware fault in the screen', 'It is showing you a clear message.'), wrong('The device is too old for signatures', 'It just checked one.')),
      ponder('q3', 'concept', 'Who should decide which keys a device accepts?', 'If only the maker decides, the owner is protected, and also locked out: they cannot install anything else, not even when the maker has given up the device. If the owner can add keys, they are free, and somebody with physical access might be too. Different devices choose differently.'),
    ],
    see: [see('How a computer boots', '/learn/how-a-computer-boots', 'The same stages in a PC.')],
    sources: [cite('msSecureBoot', 'Secure boot on PCs.'), cite('verifiedBoot', 'A chain of checks on Android devices.')],
  }),
  experiment<'security'>({
    id: 'root-of-trust', sim: 'security', start: start('root'), solution: start('root', { place: 'fuses', attack: 'code and key' }),
    intro: 'The device checks the code with a key. Good. And who checks the key? If it lies beside the code, an attacker replaces both, and the check says: everything is in order. Somewhere the chain must hang on a nail that nobody can pull out.',
    background: ['A root of trust is something a device has to believe, because nothing stands behind it.', 'Chips have tiny fuses that can be burnt once, and never again be changed.', 'A key is long. Its hash is short, and is enough to recognise it.'],
    objectives: ['See why the place of a key matters', 'Understand what fuses are for', 'Follow a check of a key by its fingerprint'],
    parts: ['A device whose public key is in flash memory', 'The option to burn its fingerprint into the chip'],
    steps: [
      { text: 'Let the attacker replace only the code. The signature no longer fits, and the device stops.', when: (r) => r.place === 'flash' && r.attack === 'code' && r.starts === false },
      { text: 'Now they replace the code and the key. What does the device say?', when: (r) => r.place === 'flash' && r.attack === 'code and key' && r.fooled === true },
      { text: 'Burn the fingerprint of the right key into the chip, and try the same attack.', when: (r) => r.place === 'fuses' && r.attack === 'code and key' && r.starts === false },
    ],
    explanation: [
      'In the second step every check passed. The signature was genuine, and the key fitted. It was just the wrong key. A check is only as good as what it compares with.',
      'With the fingerprint in the fuses, the device first asks: is this the key I was born with? The key itself may lie in ordinary memory. If somebody replaces it, its hash changes, and the two no longer agree.',
      'Something that cannot be changed also cannot be repaired. If the maker loses the private key, no new software can ever be signed. If somebody steals it, all devices are open. So chips often have room for several fingerprints, and fuses with which one of them can be declared invalid.',
    ],
    simplified: 'The fuses are perfectly safe here. In reality, chips can also be read or disturbed at the very moment of the check. Some of that takes a laboratory, and some does not. And what is learnt from one device may work on all others of its kind. That is why good chips defend themselves against it.',
    challenges: [
      { text: 'Show that the protected device still starts its own, untouched code.', when: (r) => r.place === 'fuses' && r.attack === 'none' && r.starts === true },
    ],
    questions: [
      ask('q1', 'choice', 'Why is the hash of the key burnt in, and not the whole key?', right('It is much shorter, and cannot be forged either', 'Fuses take up space. 256 bits are enough, however long the key is.'), wrong('Because the key is secret', 'A public key may be known to everyone.'), wrong('Because the hash can be changed later', 'Fuses cannot be changed. That is the point.')),
      ask('q2', 'scenario', 'A maker uses the same test key for its prototypes and for the devices it sells. What could happen?', right('Whoever has the test key can sign software for every device sold', 'Test keys lie around on many computers. This has really happened, more than once.'), wrong('The devices start more slowly', 'The key does not change the speed.'), wrong('Nothing, a key is a key', 'What counts is who has it.')),
      ponder('q3', 'concept', 'What do you yourself trust without being able to check it, when you buy a phone?', 'The maker of the chip, the maker of the phone, everybody who worked on its software, and the way it took to you. Hardware makes the list shorter, and never empty. That is why the supply chain is a topic of its own.'),
    ],
    see: [see('Start only what you trust', '/lab/hardware-security/secure-boot', 'The chain that hangs on this nail.')],
    sources: [cite('nist193', 'Roots of trust for firmware.')],
  }),
  experiment<'security'>({
    id: 'device-identity', sim: 'security', start: start('identity'), solution: start('identity', { method: 'unique', attack: 'opened' }),
    intro: '“I am sensor 7, and it is 21 degrees.” The server cannot see who is speaking. It could be sensor 7, a neighbour with a laptop, or a recording from yesterday. How can a device prove who it is, without giving away the very thing that proves it?',
    background: ['A name is not a proof. Everybody can say it.', 'With challenge and response, the server asks a question that is new each time, and only the holder of a secret can answer it.', 'It matters whether all devices share one secret, or each has its own.'],
    objectives: ['Tell apart saying and proving', 'Understand why the question must be new', 'See what one stolen device can do'],
    parts: ['A server and a sensor', 'Three ways to sign in', 'Three kinds of impostors'],
    steps: [
      { text: 'The device just says its name. Let an impostor say it too.', when: (r) => r.method === 'name' && r.attack === 'copy' && r.accepted === true },
      { text: 'Give all devices a shared secret. Now the name is not enough.', when: (r) => r.method === 'shared' && r.attack === 'copy' && r.accepted === false },
      { text: 'The next impostor has recorded an answer from yesterday. Does that help?', when: (r) => r.method !== 'name' && r.attack === 'replay' && r.accepted === false },
      { text: 'The third one bought a sensor, took it apart, and read the secret. How many devices can they be now?', when: (r) => r.method === 'shared' && r.attack === 'opened' && r.reach === 'all' },
      { text: 'Give every device a secret of its own, and look again.', when: (r) => r.method === 'unique' && r.attack === 'opened' && r.reach === '1' },
    ],
    explanation: [
      'The secret itself never travels. The device mixes it with the question, and sends only the result. From that, nobody can work back to the secret, as long as it is long and random. And as the question is different each time, an old answer is worthless.',
      'The shared secret looks practical, since every device can be made the same. But then the safety of all depends on the weakest of them, and the devices are out in the world, in the hands of strangers. With separate secrets, one opened device costs you one device, and the server can block it.',
      'Many devices go one step further, and use a pair of keys. The private key is created in a protected part of the chip, and never leaves it. The maker signs the public one. Then the server does not even have to store secrets.',
    ],
    simplified: 'The mixing is done with SHA-256 in a simple way. Real protocols use tested constructions such as HMAC, or signatures. They also check the server, so that the device does not talk to an impostor either.',
    challenges: [
      { text: 'Check that the real sensor still gets in with its own secret.', when: (r) => r.method === 'unique' && r.attack === 'none' && r.accepted === true },
    ],
    questions: [
      ask('q1', 'choice', 'Why does the server ask a different question each time?', right('So that a recorded answer is of no use', 'An answer only fits its own question.'), wrong('To test whether the device is fast', 'Speed plays no part.'), wrong('To make the secret longer', 'The secret stays the same.')),
      ask('q2', 'scenario', 'Thousands of cameras leave the factory with the same password. One of them is read. What now?', right('All of them are open, and each owner would have to change something', 'This has happened on a large scale. Many countries now forbid shared default passwords.'), wrong('Only this one camera is affected', 'The password is the same everywhere.'), wrong('The maker can change it from afar', 'Only if the cameras can be updated, and are switched on.')),
      ponder('q3', 'concept', 'The secret must be inside the device. How can it be kept there?', 'In a part of the chip that uses the key, but never gives it out: a secure element, or a TPM. Some chips do not store a key at all, but derive it from tiny differences between their transistors, which appear anew at every start.'),
    ],
    see: [see('Close the workshop door', '/lab/hardware-security/debug-ports', 'How a secret could be read.')],
    sources: [cite('etsiIot', 'No universal default passwords in consumer devices.')],
  }),
  experiment<'security'>({
    id: 'tpm-sealing', sim: 'security', start: start('tpm'), solution: start('tpm', { two: 'bootloader 4' }),
    intro: 'Your laptop’s disk is encrypted, and yet it starts without asking for the key. Take the disk out and put it into another computer, and it is unreadable. Something in there knows whether the computer is still the same. It is a small chip with a strange kind of memory: one that can only move forward.',
    background: ['A TPM is a security chip. It holds registers that cannot be set, only extended.', 'Extending means: new value = hash of the old value and the new measurement.', 'A key can be sealed to a value. The chip gives it out only while the register holds that value.'],
    objectives: ['Extend a register by measuring', 'See why the order matters', 'Know when a sealed key stays locked'],
    parts: ['A TPM with one register', 'Three pieces of software that are measured at the start', 'A sealed disk key'],
    steps: [
      { text: 'The three pieces are the original ones, and the key is released. Now change “bootloader 3” to “bootloader 4”.', hint: 'Edit the second field.', when: (r) => r.open === false && r.changed === true && r.reordered === false },
      { text: 'Bring back the original. The key is there again.', when: (r) => r.open === true && r.changed === false },
      { text: 'Now swap the first and the second. The same three pieces, in another order.', hint: 'The first field becomes “bootloader 3”, and the second “firmware 1.8”.', when: (r) => r.open === false && r.reordered === true },
    ],
    explanation: [
      { tex: 'PCR_{new}=\\text{SHA-256}(PCR_{old}\\,\\|\\,\\text{SHA-256}(software))', where: [['PCR', 'platform configuration register'], ['\\|', 'one after the other']] },
      'Every value depends on the whole history. To reach the right value at the end, an attacker would have to measure exactly the same things in the same order. There is no command to set the register, and no way back, except a restart. And then it begins at zero, and measures again.',
      'The TPM does not stop anything. The start-up software does the measuring, piece by piece. The TPM only remembers, and guards the key. Secure boot refuses bad code. A TPM lets everything run, but keeps its secrets if something was different. The two work well together.',
      'You also see the inconvenient side. An honest update changes the value as well. So before an update, the system seals the key anew, to the value that it expects next. If that goes wrong, you will be asked for the recovery key. It is good to have one.',
    ],
    simplified: 'One register instead of 24, and texts instead of real software. The recovery key, and the wires between TPM and processor, on which a key can be overheard in some computers, are left out.',
    challenges: [
      { text: 'Change a single letter in the first piece. How much of the last value stays the same?', when: (r) => r.open === false && r.changed === true && r.reordered === false },
    ],
    questions: [
      ask('q1', 'choice', 'What can a program do with a register of the TPM?', right('Read it, and extend it', 'It cannot set it to a wanted value. That is the whole point.'), wrong('Set it to any value', 'Then any program could pretend to be the right one.'), wrong('Reset it to zero whenever it likes', 'The registers that measure the start are only reset by a restart.')),
      ask('q2', 'scenario', 'After a firmware update, a laptop asks for its recovery key. Has it been attacked?', right('Probably not. The measured values changed because the firmware did', 'The TPM cannot tell a good change from a bad one. If there was no update, look more closely.'), wrong('Yes, certainly', 'It only means that something is different.'), wrong('No, this happens at random', 'It always has a reason.')),
      ponder('q3', 'concept', 'Why is a TPM alone not enough if a thief takes the whole laptop?', 'It still stops the disk from being read elsewhere. But the computer itself is unchanged, so the TPM gives out the key and the system starts, up to the login screen. After that, everything depends on the password. That is why sensitive devices also ask for a PIN before the TPM releases the key.'),
    ],
    see: [see('How a computer boots', '/learn/how-a-computer-boots', 'What is measured, and when.')],
  }),
  experiment<'security'>({
    id: 'debug-ports', sim: 'security', start: start('debug'), solution: start('debug', { port: 'closed', encrypted: true }),
    intro: 'In the factory, every device has a door for its builders. Through a few tiny contacts they can stop the processor, look into its memory, and load new software. It is a wonderful tool. And if nobody locks it before the device is sold, it is a wonderful tool for everybody else as well.',
    background: ['JTAG and SWD are standard connections for testing and debugging a chip.', 'Whoever is connected there usually has full control.', 'Flash memory is often a separate chip that can be removed and read on its own.'],
    objectives: ['Judge what an open port gives away', 'See why two protections are needed together', 'Know what makers should do before the sale'],
    parts: ['A device with a debug port and a flash chip', 'Two settings that a maker can choose'],
    steps: [
      { text: 'The port is open, as in the factory. Count what is possible.', when: (r) => r.port === 'open' && r.got === 5 },
      { text: 'Encrypt the flash memory, and leave the port open. Does that help?', when: (r) => r.port === 'open' && r.encrypted === true && r.program === true },
      { text: 'Close the port for good, and take the encryption away. Which way is left?', when: (r) => r.port === 'closed' && r.encrypted === false && r.program === true },
      { text: 'Use both.', when: (r) => r.port !== 'open' && r.encrypted === true && r.program === false },
    ],
    explanation: [
      'With an open port, the chip itself is the traitor. It decrypts its memory as it always does, and shows what it reads to whoever is connected. With a closed port and no encryption, the attacker does not need the processor at all if the memory is a separate chip, as it is here. They read that instead.',
      'Two half protections are no protection here, because there are two ways to the same goal. That happens a lot in security: a wall is as high as its lowest place.',
      'Closing a port for good has a price. If a device comes back from a customer with a fault, the maker can no longer look inside. So many choose the middle way: the port opens only for somebody who can answer a cryptographic question, with a different key for every device.',
    ],
    simplified: 'You see results and not methods, and only on a made-up device. Trying this on devices that belong to others is against the law in many countries. On your own hardware, or with written permission, it is a respected profession.',
    challenges: [
      { text: 'Choose the setting for a maker who has to repair returned devices, and still wants to keep the program secret.', when: (r) => r.port === 'password' && r.encrypted === true },
    ],
    questions: [
      ask('q1', 'choice', 'Why is it not enough to leave the port off the plans, and unlabelled?', right('It can be found by looking and measuring', 'Something that is only hidden is not protected.'), wrong('Because plans are always public', 'Often they are not, and it does not matter.'), wrong('Because the port then works better', 'It works the same.')),
      ask('q2', 'scenario', 'You are designing a smart lock. When should the port be closed?', right('As the last step in the factory, and checked by a test', 'Before that, it is needed for testing. If it is forgotten, thousands of locks go out open.'), wrong('After the first complaint', 'By then the locks are on people’s doors.'), wrong('Never, it might be useful', 'It will be. The question is for whom.')),
      ponder('q3', 'concept', 'Why is it worse if the firmware contains a key that all devices share, than if it contains only the program?', 'The program can be studied, which costs the maker an advantage. A shared key opens all other devices as well. Whoever keeps no secrets in the firmware has less to lose when it is read.'),
    ],
    see: [see('Prove who you are', '/lab/hardware-security/device-identity', 'What a key that was read can be used for.')],
  }),
  experiment<'security'>({
    id: 'firmware-update', sim: 'security', start: start('update'), solution: start('update', { attack: 'old', signed: true, rollback: true, twoSlots: true }),
    intro: 'An update repairs holes. It is also the largest hole of all: a door through which completely new software can come into the device. And if the power fails in the wrong second, the device may never wake up again. A good update has an answer to each of these.',
    background: ['A file from the internet can be changed on its way.', 'An old version may be genuine, and still dangerous, because its holes are known.', 'Writing takes time. If it is interrupted, half a program is left.'],
    objectives: ['Match each protection with a trouble', 'Understand rollback', 'See why two slots save devices'],
    parts: ['A device with version 5, and an update to version 6', 'Four troubles, and three protections'],
    steps: [
      { text: 'Without any protection, let somebody change the file. The device installs it.', when: (r) => r.attack === 'changed' && r.harmed === true },
      { text: 'Find the protection that stops this. Check that it also stops a file from a stranger.', when: (r) => r.attack === 'fake' && r.signed === true && r.harmed === false },
      { text: 'Now somebody sends version 3: genuine, signed by the maker, and full of old holes. The signature does not help. What does?', when: (r) => r.attack === 'old' && r.signed === true && r.rollback === true && r.harmed === false },
      { text: 'Let the power fail while writing. Then try the same with the third protection: keep the old version.', when: (r) => r.attack === 'power' && r.twoSlots === true && r.broken === false },
      { text: 'With all three on, try every trouble once more. Finish with an update that runs without any.', when: (r) => r.attack === 'none' && r.signed === true && r.rollback === true && r.twoSlots === true && r.version === '6' },
    ],
    explanation: [
      'The signature says who made the file, and that it is unchanged. It says nothing about its age. The version check adds that. The device remembers the highest number it has ever had, in a place that cannot be turned back.',
      'With two slots, the new version is written beside the old one. Only when it is complete, checked, and has started once without trouble does it take over. If it fails, the device goes back to the old one by itself. That costs twice the memory, and saves a van full of technicians.',
      'And the most important protection is that there are updates at all. A device whose maker stopped after two years keeps every hole that is found later. When you buy one, ask how long it will be looked after.',
    ],
    simplified: 'The checks happen one after another, and always come to the right result. Real systems also protect the transfer, install updates in small groups first, and let the device report whether all went well.',
    challenges: [
      { text: 'Find a setting in which the signature is checked, and harm is still done.', when: (r) => r.signed === true && r.harmed === true },
    ],
    questions: [
      ask('q1', 'choice', 'Why is a genuine old version a danger?', right('Its holes have been published since', 'An attacker brings it back, and then uses what everybody already knows.'), wrong('Old signatures run out', 'The signature still fits. That is the trouble.'), wrong('Old versions are slower', 'Perhaps, but that is no danger.')),
      ask('q2', 'scenario', 'You are responsible for 50,000 devices on roofs. An update is ready. How do you begin?', right('With a small group, and a look at whether they report back', 'If something is wrong, you lose fifty and not all. Then go on in larger steps.'), wrong('With all at once, so that all are safe', 'A mistake would hit all of them, too.'), wrong('Not at all, they work', 'They work, with holes that everyone can read about.')),
      ponder('q3', 'concept', 'What happens if the private key with which updates are signed is stolen?', 'Then the thief can sign updates that every device accepts. So the key is kept in special hardware, several people have to agree before it is used, and devices have a second key with which the first can be declared invalid.'),
    ],
    see: [see('Check firmware integrity', '/lab/hardware-security/firmware-integrity', 'What a signature proves.')],
    sources: [cite('etsiIot', 'Keeping the software of consumer devices up to date.'), cite('nist193', 'Protected updates, and recovery.')],
  }),
  experiment<'security'>({
    id: 'threat-model', sim: 'security', start: start('threats'), solution: start('threats', { chosen: 'challenge,closed,twofactor,signed' }),
    intro: 'You are building a smart lock, and could protect it in a hundred ways. Money and time are enough for a few. Which ones? Whoever starts with the most exciting attack usually spends their money in the wrong place. Threat modelling is a calm way of finding out where it hurts.',
    background: ['First ask what is worth protecting, then how somebody could get at it.', 'Risk is how likely something is, times how much harm it does.', 'Every protection costs something, and lowers certain risks only.'],
    objectives: ['Read a table of threats', 'Spend a budget where it helps most', 'Accept that some risk remains'],
    parts: ['A made-up smart lock with six threats', 'Seven protections with a price', 'A budget of 6'],
    steps: [
      { text: 'Look for the two largest risks. Choose the protection that lowers the largest one, at a price of 1.', hint: 'A recorded radio signal: 4 × 5 = 20.', when: (r) => Number(r.cost) >= 1 && Number(r.after) <= Number(r.before) - 15 },
      { text: 'Spend at most 6 altogether, and bring the total risk to 45 or less.', when: (r) => Number(r.cost) <= 6 && Number(r.after) <= 45 },
      { text: 'Now bring the largest single risk down to 8 or less. You may spend up to 7. What does that change about your choice?', hint: 'A threat that you could ignore before is now the largest one left.', when: (r) => Number(r.cost) <= 7 && Number(r.worst) <= 8 },
    ],
    explanation: [
      'The fresh question for every opening costs 1, and takes 15 off the risk. Signed updates cost 3, and take off only 8. That does not make them unimportant, but it does put them later in the line. Without a table, you would have argued about it for hours.',
      'Notice the last two threats. An empty battery is not an attack, and leaves you standing in the rain. And against a crowbar no cryptography helps: the door itself is part of the system. A model that only looks at hackers misses half of life.',
      'The numbers are guesses, and that is all right. Their worth is that people have to say them out loud. If one says 2 and the other 5, you have found something that needs talking about.',
    ],
    simplified: 'The protections simply subtract. In reality they influence each other, and some create new risks: whoever locks themselves out with the second step will soon look for a way round it. The numbers are examples, and not data about real locks.',
    challenges: [
      { text: 'Reach a total risk of 30 or less with everything you like. How much does the last step cost, compared with the first?', when: (r) => Number(r.after) <= 30 },
      { text: 'Choose the larger logo as well. What is it called when something only looks safe?', hint: 'Security theatre.', when: (r) => r.wasted === true },
    ],
    questions: [
      ask('q1', 'choice', 'Threat A: likelihood 5, harm 2. Threat B: likelihood 2, harm 5. Which comes first?', right('Both are at 10, so the numbers alone do not decide', 'Then look at what the protection costs, and at whether the harm can be made good again.'), wrong('B, because harm always comes first', 'It can be a reason, but the simple formula does not say so.'), wrong('A, because it happens more often', 'It also hurts less.')),
      ask('q2', 'scenario', 'Your team wants to put all its money into protection against a laboratory that opens chips. What do you ask?', right('Who would do that for this lock, when the window is easier?', 'An attacker takes the cheapest way. Protect against people you really expect.'), wrong('Which laboratory it is', 'Interesting, but it does not help you decide.'), wrong('Nothing, more protection is always good', 'The money is then missing somewhere else.')),
      ponder('q3', 'practice', 'Name two things worth protecting, and one threat to each, for a camera in a flat.', 'For example: the pictures from inside, threatened by a guessed password. And the camera itself as part of the home network, threatened by an old hole that lets strangers use it against other devices. You could add: the knowledge of when nobody is at home.'),
    ],
    see: [see('Close the workshop door', '/lab/hardware-security/debug-ports', 'One of the protections in detail.')],
  }),
]
