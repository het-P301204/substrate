import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { SecurityCase } from '../types'

export default {
  id: 'smartphone',
  intro: [
    ...simply('A phone knows where you sleep, whom you love and what you earn. It is lost in taxis and left on tables. That a finder usually gets nothing out of it is one of the great successes of security. It rests on six layers, and each one relies on the layer below.'),
    ...technically('The chain runs from a key in silicon through signed boot stages, a sandboxed kernel and hardware-backed key storage to permission prompts. Android and iOS solve the same tasks with different means. Where this page names a detail, it is documented by the maker. Where it says “typical”, it is a model.'),
    'How the parts of a phone work together is told in [the device page](/how-things-work/smartphone). The two systems are compared in [the table of protections](/security/tables#phone-protections).',
  ],
  diagram: {
    label: 'Six layers of a phone, from the key in the chip to the app, with the cloud beside them.',
    nodes: { chip: ['Key in the chip', 0, 2, 'matter'], boot: ['Checked start', 1, 2, 'logic'], kernel: ['Kernel', 1, 1, 'code'], vault: ['Vault for keys', 0, 1, 'connection'], store: ['Encrypted storage', 0, 0, 'logic'], app: ['App in its room', 1, 0, 'code'], ask: ['Permission', 2, 1, 'code'], cloud: ['Cloud copy', 2, 0, 'connection'] },
    links: ['chip>boot: starts', 'boot>kernel: checks', 'chip>vault: identity', 'vault<>kernel: keys', 'vault>store: unlocks', 'app<>kernel: requests', 'kernel<>ask: asks you', 'app<>cloud'],
    frames: [{ name: 'Guaranteed by the chip', from: [0, 1], to: [0, 2] }],
  },
  layers: [
    { name: 'Chip', role: 'Holds the first code and a secret that is different in every phone.', protects: 'the beginning of every later check', trusts: 'only the factory in which it was made', weak: 'A mistake in the first code can never be repaired by an update.', control: 'Keep this code as small as possible, and examine it before the chip is made.', to: '/learn/roots-of-trust' },
    { name: 'Start', role: 'Each stage checks the signature of the next one before it runs.', protects: 'the system against being replaced', trusts: 'the key in the chip', weak: 'An old version with a known hole is still correctly signed.', control: 'Refuse versions older than the one already installed. Android calls this rollback protection.', to: '/learn/firmware-and-secure-boot' },
    { name: 'Vault for keys', role: 'A separate processor, or a protected mode of the main one, that uses keys and never hands them out.', protects: 'the passcode, fingerprints and the keys of your files', trusts: 'its own small system', weak: 'A short passcode can be guessed if somebody may try often enough.', control: 'The vault counts the attempts itself, waits longer each time, and finally refuses.', to: '/learn/roots-of-trust' },
    { name: 'Kernel and rooms', role: 'Gives every app a room of its own, and decides about every request.', protects: 'one app from another', trusts: 'that the start was checked', weak: 'It is large. A hole in the kernel opens all rooms at once.', control: 'Second walls inside (SELinux on Android), smaller rights for system services, quick updates.', to: '/visualizations/app-sandbox' },
    { name: 'Storage', role: 'Keeps every file encrypted, with keys that depend on your passcode.', protects: 'your data when the phone is lost', trusts: 'the vault', weak: 'After the first unlock many files stay readable for the system, so that messages can arrive.', control: 'Files that need it are locked again with the screen. Switched off, the phone is better protected than locked.', to: '/learn/mobile-security' },
    { name: 'Apps and permissions', role: 'Ask you before they get camera, place or contacts.', protects: 'your decision', trusts: 'you', weak: 'After the tenth question people press “Allow” without reading.', control: 'Allow once, or only while the app is in use. Look through the list twice a year.', to: '/learn/mobile-security' },
  ],
  boundaries: [
    { between: 'App and kernel', guard: 'On Android, each app is a user of its own to the kernel. On iOS, all apps share one user, and a sandbox separates them. Every request goes through a system call that is checked.' },
    { between: 'Kernel and vault', guard: 'The kernel may ask for something to be decrypted or signed. It never gets the key itself.' },
    { between: 'Phone and computer', guard: 'A cable charges. Data flows only after the phone is unlocked and the computer has been accepted.' },
    { between: 'Phone and app shop', guard: 'Apps are signed. The shop examines them, which catches much and not everything.' },
    { between: 'Phone and cloud', guard: 'The line is encrypted. Whether the provider can read the copy depends on who holds the key.' },
  ],
  threats: [
    { threat: 'A thief watches the passcode being typed, then takes the phone', kind: 'Spoofing', at: 'Vault for keys', likely: 3, harm: 5, control: 'Use fingerprint or face in public. Switch on the extra protection against theft that both systems offer.' },
    { threat: 'A finder tries to read the storage', kind: 'Information disclosure', at: 'Storage', likely: 2, harm: 4, control: 'It is encrypted, and the keys do not leave the vault. A passcode of six digits or more completes it.' },
    { threat: 'An app collects contacts and places that it does not need', kind: 'Information disclosure', at: 'Apps and permissions', likely: 5, harm: 3, control: 'Refuse, and see whether the app works all the same. Usually it does.' },
    { threat: 'A false message leads to a copied sign-in page', kind: 'Spoofing', at: 'Browser', likely: 5, harm: 4, control: 'Passkeys, which only work with the real address.' },
    { threat: 'A chain of unknown holes is used against one chosen person', kind: 'Elevation of privilege', at: 'Kernel and rooms', likely: 1, harm: 5, control: 'Updates at once. For people at special risk both systems have a stricter mode that switches off much.' },
    { threat: 'An older system version is installed to bring back a hole', kind: 'Tampering', at: 'Start', likely: 1, harm: 4, control: 'Rollback protection refuses it.' },
    { threat: 'Somebody has your number moved to their own SIM card, and receives your codes by text message', kind: 'Spoofing', at: 'Mobile network', likely: 2, harm: 4, control: 'Second factors by app or key instead of text message. A PIN with the provider.' },
  ],
  weaknesses: [
    { name: 'The end of updates', text: 'Every phone has a date after which holes stay open. It is rarely printed on the box. A phone past that date still works, and that is why people keep it.' },
    { name: 'The person', text: 'All six layers obey whoever knows the passcode. Whoever talks you out of it needs no technology at all.' },
    { name: 'The copy in the cloud', text: 'The phone is locked, and the copy of it hangs on a mail address and a password. Protect that account as well as the phone.' },
    { name: 'Two processors that are often forgotten', text: 'Modem and Wi-Fi chip run software of their own, and are reachable by radio. Good designs treat them as strangers and let them see only small parts of the memory.' },
  ],
  recommendations: [
    { who: 'If you own one', list: ['A passcode with at least six digits, better letters.', 'Updates automatically, and a look at when they end.', 'Passkeys for the mail account and the cloud copy.', 'Before you sell it: erase it from the settings, which destroys the keys.'] },
    { who: 'If you build apps', list: ['Keep keys in the vault of the system, and never in a file of the app.', 'Ask for a permission at the moment in which it is needed, and say why.', 'Work even if the answer is no.'] },
    { who: 'If you look after phones of a company', list: ['A managed area for work, so that private things remain private.', 'A minimum version, and no access to mail below it.', 'A way to report a loss at any hour, without blame.'] },
  ],
  references: [cite('verifiedBoot', 'The chain from the hardware to the partitions, and rollback protection.'), cite('androidSandbox', 'Each app is a user of its own to the kernel.'), cite('androidKeystore', 'Keys that an app uses without ever seeing them.'), cite('appleEnclave', 'The separate processor, and counters that limit attempts.'), cite('dataProtection', 'Which files are readable when.'), cite('nist800124', 'Phones in companies: threats and measures.')],
} satisfies SecurityCase
