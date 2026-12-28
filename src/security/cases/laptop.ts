import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { SecurityCase } from '../types'

export default {
  id: 'laptop',
  intro: [
    ...simply('A laptop is left on a train. What does the finder get? With a good answer it is a thing worth some hundred euros. With a bad one it is ten years of mail, tax papers and the key to the company.'),
    ...technically('The question joins almost all layers: firmware, TPM, disk encryption, kernel, sign-in and identity. The example is a typical Windows laptop with a TPM. On Linux and macOS the parts have other names and similar tasks.'),
    'How such a computer starts is told in [a scenario](/how-things-work/scenarios/laptop-boot). A real one is examined in [a case study](/how-things-work/case-studies/rog-strix-g15).',
  ],
  diagram: {
    label: 'The start of a laptop from the firmware to the person, with the TPM that measures and the encrypted drive.',
    nodes: { fw: ['UEFI firmware', 0, 0, 'code'], loader: ['Bootloader', 1, 0, 'code'], kernel: ['Kernel', 2, 0, 'code'], person: ['Sign-in', 3, 0, 'machines'], tpm: ['TPM', 0, 1, 'connection'], drive: ['Encrypted drive', 1, 1, 'logic'], ram: ['RAM with the key', 2, 1, 'logic'], account: ['Account in the cloud', 3, 1, 'connection'] },
    links: ['fw>loader: checks', 'loader>kernel: checks', 'kernel<>person', 'fw>tpm: measures', 'tpm>drive: releases key', 'drive<>ram: data', 'kernel<>ram', 'person<>account'],
    frames: [{ name: 'Before Windows runs', from: [0, 0], to: [1, 1] }],
  },
  layers: [
    { name: 'Firmware (UEFI)', role: 'The first program. It starts the parts and looks for a system.', protects: 'the list of keys for Secure Boot', trusts: 'the chip in which it is stored', weak: 'It is rarely updated, and nobody sees it.', control: 'Updates through Windows Update or the maker. A password for the settings on company devices.', to: '/learn/firmware-and-secure-boot' },
    { name: 'TPM', role: 'A small chip, or a protected part of the processor, that remembers how the computer started.', protects: 'the key of the drive', trusts: 'the measurements of the firmware', weak: 'It gives the key to anybody who starts this laptop in the usual way. It does not know who is sitting there.', control: 'An additional PIN before the start, for devices with much on them.', to: '/lab/hardware-security/tpm-sealing' },
    { name: 'Encrypted drive', role: 'Everything on it is unreadable without the key.', protects: 'your files when the drive is taken out', trusts: 'the TPM, and the recovery key', weak: 'The recovery key opens everything. It is often stored in an account or lies in a drawer.', control: 'Know where it is. In a company it belongs in the directory, with a record of who read it.', to: '/learn/managing-keys' },
    { name: 'Memory', role: 'Holds what is being worked on, and the key of the drive.', protects: 'nothing by itself', trusts: 'that nobody touches it', weak: 'As long as the laptop is on or asleep, the key lies in memory. Researchers showed in 2008 that memory keeps its contents for seconds to minutes without power.', control: 'Switch off or hibernate before travelling, with a PIN before the start.', to: '/security/flaws#cold-boot' },
    { name: 'Kernel and rights', role: 'Separates programs and people.', protects: 'the system from the programs that you start', trusts: 'signed drivers', weak: 'A faulty driver runs with all rights.', control: 'Work without administrator rights. Leave the list of forbidden drivers switched on.', to: '/learn/windows-security' },
    { name: 'Person and account', role: 'Signs in with PIN, face or password.', protects: 'mail, files in the cloud, other computers', trusts: 'what the person knows or has', weak: 'Whoever has the cloud account does not need the laptop.', control: 'A PIN or a passkey that is tied to this device, and a second factor for the account.', to: '/learn/identity-and-access' },
  ],
  boundaries: [
    { between: 'Firmware and bootloader', guard: 'Secure Boot: only signed programs may start.' },
    { between: 'TPM and the rest', guard: 'The key is released only when the measurements are the same as before. That is called sealing.' },
    { between: 'Drive and outside world', guard: 'Encryption. A drive taken out is a box of random numbers.' },
    { between: 'USB and Thunderbolt', guard: 'Devices ask for access to memory. A separate unit (IOMMU) limits what they can reach, if firmware and system use it.' },
    { between: 'User and administrator', guard: 'The question on the dark screen. It makes people stop and think. Whoever always says “Yes” is not stopped by it.' },
  ],
  threats: [
    { threat: 'The laptop is stolen while it is switched off', kind: 'Information disclosure', at: 'Encrypted drive', likely: 3, harm: 5, control: 'Encryption with TPM and PIN. Then only the device is lost.' },
    { threat: 'It is stolen while asleep, with the lid closed', kind: 'Information disclosure', at: 'Memory', likely: 3, harm: 3, control: 'Hibernate instead of sleep after a short time.' },
    { threat: 'A false sign-in page takes the password of the cloud account', kind: 'Spoofing', at: 'Person and account', likely: 5, harm: 5, control: 'Passkeys. Encryption does not help here at all.' },
    { threat: 'A program from a mail runs with your rights', kind: 'Elevation of privilege', at: 'Kernel and rights', likely: 4, harm: 4, control: 'No administrator rights, updates, protection program, and copies of the files.' },
    { threat: 'Somebody changes the bootloader while the laptop is in a hotel room', kind: 'Tampering', at: 'Firmware (UEFI)', likely: 1, harm: 5, control: 'Secure Boot refuses it, and the TPM notices that something has changed.' },
    { threat: 'The drive breaks', kind: 'Denial of service', at: 'Encrypted drive', likely: 3, harm: 4, control: 'A copy that you have restored once as a test. Without the recovery key, no workshop can rescue an encrypted drive, and even with it a broken one is often lost.' },
    { threat: 'Nobody finds the recovery key after a firmware update', kind: 'Denial of service', at: 'TPM', likely: 2, harm: 4, control: 'Look for it today, not then.' },
  ],
  weaknesses: [
    { name: 'Convenience before the start', text: 'Most laptops unlock the drive without asking anybody. This protects a drive that is taken out. Against somebody who has the whole laptop, only the sign-in is left.' },
    { name: 'A forgotten old device', text: 'The previous laptop lies in a cupboard, without encryption, with all files up to 2021.' },
    { name: 'An encrypted drive that nobody has checked', text: 'Encryption can be paused, for example for a firmware update, and stay paused. One look at the settings tells.' },
    { name: 'The layer that nobody updates', text: 'Windows updates itself. Firmware, docking station and drive often do not, and they start before everything else.' },
  ],
  recommendations: [
    { who: 'If you have one', list: ['Look whether the drive is encrypted, and where the recovery key is.', 'Install firmware updates.', 'Work with an account without administrator rights.', 'A copy of the files that is not permanently connected.', 'Switch off or hibernate when you travel.'] },
    { who: 'If you look after many', list: ['Encryption with a PIN for devices that leave the house.', 'Recovery keys in the directory, and every reading of one recorded.', 'A baseline of settings instead of settings by hand.', 'A procedure for losses: lock the account, end the sessions, erase the device.'] },
  ],
  references: [cite('msBitlocker', 'How TPM and PIN work together, and what is missing without a TPM.'), cite('msTpm', 'Measuring the start, and keys that never leave the chip.'), cite('uefiSecure', 'How Windows checks each stage of the start.'), cite('coldboot', 'Memory that keeps its contents after the power is gone.'), cite('msUac', 'What the question on the dark screen does.'), cite('nist800193', 'Protecting firmware, noticing changes, and repairing them.')],
} satisfies SecurityCase
