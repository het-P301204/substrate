import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, shell, source, test } from './write'

export default {
  id: 'boot-stages',
  objective: 'Collect evidence for every stage of your own computer’s start, from the firmware to the first programs, without changing a single setting.',
  prerequisites: [need('How a computer boots', '/learn/how-a-computer-boots'), need('BIOS, UEFI and the way to a bootloader', '/learn/uefi-and-bootloaders'), need('Drawing: start a computer', '/visualizations/boot-process'), need('Tool: Event Viewer', '/systems/tools#event-viewer')],
  setup: ['The tools of your system are enough. Choose the steps for Windows, Linux or macOS.', 'A sheet with six rows: firmware, partition table, bootloader, kernel, first process, services. Each row gets a piece of evidence.', 'Some commands ask for administrator rights. Read each one before you run it.'],
  safety: 'Only look. Commands such as `bcdedit` and `efibootmgr` can also change what your computer starts, and a mistake there can leave you with a machine that does not start. Type them exactly as shown, without further options. Do not change anything in the firmware’s setup screen, and never remove a boot entry to see what happens. If your drive is encrypted, make sure you have the recovery key before you touch any setting at all.',
  steps: [
    { title: 'Windows: firmware and partitions', text: 'The first line shows whether Windows was started by UEFI. The table then lists the partitions: “System” is the EFI system partition, where the bootloader lies.', code: source('PowerShell', `$env:firmware_type
Get-Disk | Select-Object Number, PartitionStyle
Get-Partition | Select-Object DiskNumber, PartitionNumber, Type, Size`, [['firmware_type', 'UEFI, or Legacy for a BIOS.'], ['PartitionStyle', 'GPT belongs to UEFI, MBR to the BIOS.']], 'powershell') },
    { title: 'Windows: the start in the log', text: 'The kernel notes how it was started. Look for “boot type”: 0x0 is a full start, 0x1 a fast start, where a saved copy of the kernel’s memory was read back, and 0x2 waking from hibernation.', code: source('PowerShell', `Get-WinEvent -FilterHashtable @{
  LogName = 'System'
  ProviderName = 'Microsoft-Windows-Kernel-Boot'
} -MaxEvents 6 | Select-Object TimeCreated, Id, Message
powercfg /a`, [['Kernel-Boot', 'The part of the kernel that reports about the start.'], ['powercfg /a', 'Shows which kinds of sleep and fast start this computer knows.']], 'powershell') },
    { title: 'Windows: the first programs', text: 'Process 4 is called System: that is the kernel itself. It starts `smss`, the session manager. That starts `csrss` and `wininit`, and `wininit` starts `services` and `lsass`. The command only lists them. Process Explorer shows the numbers. In an administrator window, `bcdedit /enum` lists the boot entries, and `Confirm-SecureBootUEFI` answers True or False.', code: source('PowerShell', `Get-Process -Id 4
Get-Process smss, csrss, wininit, services, lsass, winlogon | Select-Object Id, Name`, [], 'powershell') },
    { title: 'Linux: firmware, entries and kernel', text: 'Four questions, four places. If the first directory does not exist, the machine was started by a BIOS, as many virtual machines are.', code: shell('Terminal', `ls /sys/firmware/efi && efibootmgr
lsblk -o NAME,SIZE,FSTYPE,MOUNTPOINTS
cat /proc/cmdline
sudo dmesg | head -n 15`, [['efibootmgr', 'Without options, it only lists the entries of the firmware, and the order in which it tries them.'], ['cmdline', 'The note that the bootloader handed to the kernel.'], ['dmesg', 'The first words of the kernel. Its version stands in the first line.']]) },
    { title: 'Linux: where the time went', text: 'The second command shows the longest chain of services that had to wait for each other. Only making that chain shorter makes the start faster.', code: shell('Terminal', `systemd-analyze
systemd-analyze critical-chain
ps -p 1 -o pid,comm,args
systemctl --failed`, [['ps -p 1', 'The first process. On most distributions it is systemd.'], ['--failed', 'Services that did not start. The best result is an empty list.']]), output: `Startup finished in 5.812s (firmware) + 1.207s (loader)
  + 2.344s (kernel) + 4.918s (userspace) = 14.281s` },
    { title: 'macOS: a short look', text: 'Apple’s firmware is not open to you, but some traces are visible. Hold down the power button of a Mac with Apple silicon while it starts, and you see the list of start volumes. Leave again without changing anything.', code: shell('Terminal', `sysctl kern.boottime kern.version
ps -p 1 -o pid,comm
system_profiler SPSoftwareDataType`, [['ps -p 1', 'The first process is called launchd.'], ['system_profiler', 'Among other things it shows the system version and whether system integrity protection is on.']]) },
    { title: 'Fill in the sheet', text: 'Write one piece of evidence into each row, and mark what you could not see. What the firmware did in the first second leaves hardly any trace that a running system can read. Note that as a result as well.' },
  ],
  explanation: ['A running system can look back only as far as somebody left a note. The firmware leaves its variables and some times. The bootloader leaves the command line. The kernel leaves its first messages. From then on, everything is logged.', 'Windows does not really start from nothing each time. With fast start, it writes the kernel’s memory to the drive when you shut down. “Restart” always makes a full start, and that is why it repairs more.', 'The times add up only roughly. Services start side by side, so the sum of their times is much more than the time you wait.'],
  tests: [test('Compare “shut down and start” with “restart” on Windows, and look at the boot type each time.', '0x1 and 0x0, if fast start is on.'), test('Compare the size of the “System” partition with your notes from the lesson.', 'Typically 100 to 500 MB.'), test('Find the version of the kernel in two places on Linux: `uname -r` and the first line of `dmesg`.', 'The same version.'), test('Measure the time from the button to the login screen with a watch.', 'A few seconds more than the tool says. The first moments, before the firmware begins to count, are missing.')],
  result: 'One page about your own machine, with evidence for each stage and honest gaps.',
  real: ['People who look after many computers collect this automatically and compare: a machine that suddenly starts differently deserves a look.', 'With measured boot, a security chip keeps fingerprints of each stage. Then the evidence can no longer be changed by the stages themselves.'],
  checked: 'The Windows commands that need no special rights were run on Windows 11. `bcdedit` and `Confirm-SecureBootUEFI` were only run far enough to see that they ask for administrator rights. The commands for Linux and macOS follow their manuals and were not run. The output of systemd-analyze is an example.',
  improvements: ['Do the same in a virtual machine, once with BIOS and once with UEFI, and compare.', 'Write a small script that collects the evidence into a text file. Run it again after the next large update.', 'Find out which entry under “Startup apps” costs the most, and decide whether you need it.'],
  references: [cite('msBoot', 'The stages of Windows, and who checks whom.'), cite('systemdBoot', 'The order in which services start.'), cite('linuxBoot', 'What a bootloader hands to the kernel.'), cite('uefi', 'Boot entries as the firmware keeps them.')],
} satisfies SystemProject
