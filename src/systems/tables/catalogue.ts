import type { CompareTable } from '../types'

type Row = [id: string, name: string, question: string, topic: string, words: string]
/** One line for each table, for search and links. The tables themselves, with their sources, load only where they are shown. */
const rows: Row[] = [
  ['instruction-sets', 'Three instruction sets', 'What differs between the processors of a PC, a phone and a teaching chip?', 'arm-x86', 'x86-64 ARM64 (AArch64) RISC-V'],
  ['memory-kinds', 'Kinds of memory', 'Why is there more than one?', 'main-memory', 'SRAM DRAM, sold as DDR LPDDR HBM GDDR NOR flash NAND flash EEPROM Mask ROM'],
  ['processor-kinds', 'CPU, GPU and NPU', 'Which one for which work?', 'gpu-architecture', 'CPU GPU NPU'],
  ['connections', 'How parts are connected', 'Which cable, slot or lane for which device?', 'bus-architecture', 'PCI Express 4.0 NVMe SATA 3 USB 3.2 Gen 2 USB4 and Thunderbolt I²C, SPI'],
  ['os-kinds', 'Eight kinds of operating system', 'What is each of them made for?', 'operating-system-basics', 'Desktop Server Mobile Embedded Real-time Distributed Network Hypervisor'],
  ['kernel-kinds', 'Three designs of a kernel', 'Who runs with full rights?', 'kernel-architecture', 'Monolithic Microkernel Hybrid'],
  ['scheduling-rules', 'Scheduling rules', 'Who runs next?', 'cpu-scheduling', 'First come, first served Shortest job first Shortest remaining time Round robin Priority Fair share, as in Linux'],
  ['file-systems', 'Seven file systems', 'Which format for which drive?', 'file-systems', 'FAT32 exFAT NTFS ext4 XFS Btrfs APFS'],
  ['driver-paths', 'Nine devices and their way in', 'How does the system talk to each of them?', 'device-drivers', 'Keyboard Mouse Graphics card SSD Network card Sound USB stick Sensor in a phone Peripheral in a microcontroller'],
  ['isolation', 'Process, container, virtual machine', 'How thick is the wall?', 'containers', 'Process Container Virtual machine Separate computer'],
  ['page-rules', 'Page replacement rules', 'Which page has to go?', 'memory-management', 'Optimal First in, first out Least recently used Clock'],
  ['firmware-kinds', 'BIOS and UEFI', 'What changed?', 'bios-uefi', 'Finds the system by Largest drive to start from Partitions Processor mode at the start Checks what it starts Remembers what to start'],
]
export const tableList: (Pick<CompareTable, 'id' | 'name' | 'question' | 'topic'> & { words: string })[] = rows.map(([id, name, question, topic, words]) => ({ id, name, question, topic, words }))
export const hasTable = (id: string) => tableList.some((t) => t.id === id)
