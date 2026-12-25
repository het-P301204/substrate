import { cite } from '@/content/sources'
import type { CompareTable } from '../types'
import { tableList } from './catalogue'

const table = (id: string, head: string, rows: string[], note: string, references: CompareTable['references'] = []): CompareTable =>
  ({ ...tableList.find((t) => t.id === id)!, note, references, head: head.split(' | '), rows: rows.map((r) => r.split(' | ')) })

/** Each table once. Lessons show them with a `table` block, and /systems/tables shows them all. */
export const tables: CompareTable[] = [
  table('instruction-sets',
    'Instruction set | Style | Length of an instruction | General registers | Memory is reached by | Who may build it | Where you meet it', [
      'x86-64 | CISC outside, simple steps inside | 1 to 15 bytes | 16, of 64 bits | many instructions, not only loads and stores | Intel and AMD, by agreement | PCs, most servers',
      'ARM64 (AArch64) | RISC | always 4 bytes | 31, of 64 bits | loads and stores only | anyone with a licence from Arm | phones, tablets, many laptops and servers',
      'RISC-V | RISC, with extensions | 4 bytes, or 2 for the compressed ones | 31, of 32 or 64 bits, and one that is always zero | loads and stores only | anyone. The specification is open | microcontrollers, controllers inside other chips, teaching',
    ], 'It compares the 64-bit forms and leaves out the registers for fractions and vectors. An instruction set says nothing about speed: that depends on the processor behind it.', [cite('rv32i', 'Registers and instruction formats of RISC-V.'), cite('armCalls', 'The registers of ARM64.'), cite('x64Windows', 'The registers of x86-64.')]),
  table('memory-kinds',
    'Memory | A bit is | Keeps it without power | Speed, roughly | Where it is used | Its price', [
      'SRAM | a loop of six transistors | no | about a nanosecond | registers, caches | six transistors for every bit',
      'DRAM, sold as DDR | a charge in a tiny capacitor | no, and it must be refreshed | 50 to 100 ns to the first byte | main memory of PCs and servers | a controller, and refreshing all the time',
      'LPDDR | the same, tuned for low voltage | no | similar | phones and thin laptops | usually soldered, so it cannot be extended',
      'HBM | the same, stacked and very wide | no | similar delay, many times the bandwidth | accelerators and some graphics cards | expensive, and built into the package',
      'GDDR | the same, tuned for bandwidth | no | similar delay, high bandwidth | graphics cards | more heat for each bit',
      'NOR flash | charge caught in a transistor | yes | reads like slow RAM, writes very slowly | firmware chips | larger cells than NAND',
      'NAND flash | charge caught in a transistor | yes | about 50 µs to read a page | SSDs, phones, memory cards | is erased in large blocks, and wears out',
      'EEPROM | charge caught in a transistor | yes | milliseconds to write a byte | settings in small devices | small',
      'Mask ROM | a connection that is there or not | yes | like NOR flash | the very first code in a chip | can never be changed',
    ], 'The speeds are orders of magnitude. They differ between products and generations.', [cite('drepper', 'How SRAM and DRAM are built and why they differ in speed.'), cite('flashWear', 'Pages, blocks and wear of NAND flash.'), cite('micronHbm', 'What stacked memory is made for.')]),
  table('processor-kinds',
    'Processor | Built for | Cores | Strong at | Weak at', [
      'CPU | short answers to any question | a few, each very clever | decisions, waiting for others, one thing after another | millions of equal sums',
      'GPU | huge amounts of equal work | thousands of simple ones, working in groups | pictures, simulations, training neural networks | work where every step depends on the last',
      'NPU | the few operations that neural networks need | grids of multipliers | recognising speech and pictures with little energy | almost everything else',
    ], 'The word “core” means different things in the three rows, so their numbers cannot be compared.', [cite('cudaModel', 'How work is arranged on a GPU.'), cite('googleTpu', 'A grid of multipliers for neural networks, and its limits.')]),
  table('connections',
    'Connection | Shape | Speed of one common version | Who uses it | Good to know', [
      'PCI Express 4.0 | 1, 4, 8 or 16 lanes | about 2 GB/s for each lane, in both directions at once | graphics cards, SSDs, network cards | each generation doubles the speed, and old and new work together at the lower one',
      'NVMe | a language, spoken over PCI Express | that of its lanes, often four | SSDs in M.2 slots | not a cable and not a slot',
      'SATA 3 | one cable for each drive | 6 Gbit/s, about 550 MB/s in use | hard disks, older SSDs | made for drives that turn',
      'USB 3.2 Gen 2 | a cable you can pull out at any time | 10 Gbit/s | everything outside the case | the shape of the plug does not tell the speed',
      'USB4 and Thunderbolt | a USB-C cable that carries several languages | 40 Gbit/s | docks, fast drives, screens | can carry PCI Express, so the system must check what it lets in',
      'I²C, SPI | a few traces on the board | kilobits to some megabits a second | sensors, firmware chip, fan control | see the lesson about serial buses',
    ], 'Rates are those of one named version. A real transfer reaches a little less.', [cite('pciSig', 'Generations and speeds of PCI Express.'), cite('sataIo', 'Names and rates of SATA.'), cite('usb4', 'What USB4 can carry.')]),
  table('os-kinds',
    'Kind | Its first aim | What it gives up for that | Examples', [
      'Desktop | react at once to the person in front of it | efficiency, and it runs far more than you need | Windows 11, macOS, Linux with a desktop',
      'Server | serve many, for months without a break | a screen and comfort | Linux distributions for servers, Windows Server',
      'Mobile | make the battery last, and keep apps apart | freedom: apps may be stopped at any time | Android, iOS',
      'Embedded | do one job in a device with little memory | variety | Linux built for one device, Zephyr',
      'Real-time | meet every deadline, not only on average | throughput | FreeRTOS, QNX, VxWorks',
      'Distributed | make many computers look like one | simplicity, because parts fail while others go on | mostly research systems. Cluster software does a similar job on top of other systems',
      'Network | share files, printers and accounts in a network | nothing today, because every system has taken over its functions | Novell NetWare, historically',
      'Hypervisor | share one machine among whole systems | some speed | VMware ESXi, Hyper-V, Xen, KVM in Linux',
    ], 'The kinds overlap. Linux appears in most of them, and a phone also has real-time systems in its radio.', [cite('whatisOs', 'Kinds of operating systems and their tasks.'), cite('qnxMicro', 'What a real-time system puts first.'), cite('msHyperV', 'A hypervisor beneath the operating system.')]),
  table('kernel-kinds',
    'Design | Inside the kernel | Outside | A driver crashes | The price | Examples', [
      'Monolithic | everything: scheduler, memory, file systems, drivers | only programs | often the whole system | every line must be trusted | Linux, FreeBSD',
      'Microkernel | only messages, address spaces and scheduling | drivers and file systems, as processes | that process is started again | more messages and more switching | QNX, seL4, MINIX 3',
      'Hybrid | the most used services, in clear layers | some services and drivers | depends on where it runs | a compromise in both respects | Windows NT, XNU',
    ], '“Hybrid” is a description, not an exact term. Linux can load drivers while running, and can run some in user space, but stays monolithic.', [cite('msComponents', 'What runs in the Windows kernel.'), cite('appleKernel', 'Mach and BSD in one kernel.'), cite('sel4White', 'What a microkernel contains, and why.')]),
  table('scheduling-rules',
    'Rule | Next is | Takes the core away | Good at | Bad at', [
      'First come, first served | whoever has waited longest | no | simplicity | one long job makes everyone wait',
      'Shortest job first | the job with the least work | no | the lowest average wait, if all are there at the start | you must know the length, and long jobs can starve',
      'Shortest remaining time | the job with the least work left | yes | short average wait, also for late arrivals | the same, and more switching',
      'Round robin | everyone in turn, for one time slice | yes | quick first answers | finishing times, when all jobs are long',
      'Priority | the most important one | usually | urgent work | the unimportant can starve, unless their priority rises with waiting',
      'Fair share, as in Linux | whoever has had less than their share | yes | mixed work with weights | explaining it in one sentence',
    ], 'Real systems mix these rules, and also decide on which of many cores a task runs.', [cite('ostepScheduling', 'The classic rules and how they are compared.'), cite('ostepFeedback', 'Priorities that change with behaviour.'), cite('kernelEevdf', 'How current Linux chooses.')]),
  table('file-systems',
    'File system | At home in | Largest file | Survives a power cut by | Special | Not for', [
      'FAT32 | everything that has a card slot | 4 GB, less one byte | nothing. It may need a check | every device can read it | large films, and files that need owners',
      'exFAT | cards and USB drives | far more than any drive | nothing. It may need a check | large files, read by nearly all systems | a system drive',
      'NTFS | Windows | up to 8 PB, depending on the cluster size | a journal for its own records | permissions, compression, encryption | cameras and televisions, which often cannot write it',
      'ext4 | Linux | 16 TB with the usual 4 KB blocks | a journal | mature and simple to repair | snapshots',
      'XFS | large Linux servers | 8 EB | a journal for its own records | many writers at once, very large files | it cannot be made smaller',
      'Btrfs | Linux | 16 EB in theory, 8 in Linux | never writing over old data | snapshots, checksums, several drives | databases, without some care',
      'APFS | Apple devices | 8 EB in theory | never writing over old data | snapshots, copies that cost no space, encryption | hard disks, where it is slow',
    ], 'Sizes are the limits of the formats, in rounded figures. A file system is a way of keeping books. It is not the drive: the same drive can carry any of them.', [cite('msFsCompare', 'Limits and functions of FAT32, exFAT and NTFS.'), cite('msNtfs', 'Largest volumes and files in NTFS.'), cite('btrfsLimits', 'Largest file in Btrfs.'), cite('ext4Blocks', 'Block groups and size limits of ext4.'), cite('kernelXfs', 'XFS in Linux.'), cite('appleApfs', 'Snapshots, clones and space sharing in APFS.')]),
  table('driver-paths',
    'Device | It hangs on | It reports by | Data moves by | The driver turns it into', [
      'Keyboard | USB, Bluetooth, or a small controller in a laptop | a report every few milliseconds, when asked | small USB transfers | key events with a code and a time',
      'Mouse | USB or Bluetooth | the same | small USB transfers | movements and buttons',
      'Graphics card | PCI Express | an interrupt, when work is finished | command lists and pictures in shared memory, by DMA | functions for drawing and calculating',
      'SSD | PCI Express, with NVMe | an interrupt for finished commands | queues in RAM, by DMA | numbered blocks, on which a file system sits',
      'Network card | PCI Express or USB | an interrupt, then polling while traffic is heavy | rings of buffers in RAM, by DMA | packets for the network stack',
      'Sound | a codec on the board, or USB | an interrupt when part of a buffer has been played | a ring of samples, by DMA | a stream that must never run dry',
      'USB stick | USB | through the USB controller | blocks, wrapped in USB transfers | numbered blocks again',
      'Sensor in a phone | I²C or SPI, often behind a small sensor hub | a line that goes low when data is ready | a few bytes, over the bus | measurements with units and times',
      'Peripheral in a microcontroller | addresses inside the chip | an interrupt | registers, sometimes DMA | functions of a small library',
    ], 'Typical ways. A device of the same kind can be connected differently.', [cite('kernelInput', 'How key presses reach programs in Linux.'), cite('kernelNapi', 'Interrupts and polling for network cards.'), cite('nvme', 'Queues in memory for SSDs.'), cite('kernelSound', 'Buffers and periods for sound.')]),
  table('isolation',
    'Way | What is shared | Starts in | Needs | The wall is | Good for', [
      'Process | kernel, files, network, list of processes | milliseconds | almost nothing | address spaces and permissions | every program',
      'Container | the kernel | well under a second | the files of its image | the same kernel, showing less | many services on one machine',
      'Virtual machine | the hardware, through a hypervisor | seconds, or less if it is very small | a kernel and system of its own | the hypervisor and the processor | another operating system, or programs you do not trust',
      'Separate computer | nothing, or a network | minutes | a machine | a gap of air | what must not share anything',
    ], 'Times are orders of magnitude. The wall is only as good as its settings.', [cite('nistContainers', 'What containers share, and what follows from that.'), cite('manNamespaces', 'What a namespace hides.'), cite('nistHypervisor', 'What a hypervisor has to separate.')]),
  table('page-rules',
    'Rule | Gives up | Good at | Bad at | Used', [
      'Optimal | the page that is needed again last | the fewest faults possible | it has to know the future | as a yardstick',
      'First in, first out | the page that came first | simplicity | throws out old pages that are used all the time | rarely, alone',
      'Least recently used | the page not touched for longest | most programs, because they repeat themselves | a loop slightly larger than memory, and it is costly to keep exact | in approximations',
      'Clock | the next page without a mark | nearly as good as the rule above, and cheap | the same loop | the idea behind most real systems',
    ], 'Real systems keep several lists, treat file pages and program data differently, and read ahead.', [cite('ostepReplace', 'The rules, and how they compare.'), cite('kernelMm', 'How Linux gives memory back.')]),
  table('firmware-kinds',
    'Point | BIOS, with MBR | UEFI, with GPT', [
      'Finds the system by | running the first 512 bytes of a drive | reading a file from the EFI system partition',
      'Largest drive to start from | 2 TB | more than you can buy',
      'Partitions | four main ones | 128 in the usual layout, with a second copy of the table',
      'Processor mode at the start | 16 bits, as in 1981 | 32 or 64 bits',
      'Checks what it starts | no | signatures, if secure boot is on',
      'Remembers what to start | an order of drives | named entries, each with a path to a file',
    ], 'UEFI firmware could imitate a BIOS for years, which is why both names are still used. New PCs mostly no longer do.', [cite('uefi', 'The standard of UEFI.'), cite('msGpt', 'GPT, protective MBR and size limits.')]),
]
const byId = new Map(tables.map((t) => [t.id, t]))
export const getTable = (id: string) => byId.get(id)
