import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'device-drivers',
  intro: {
    what: 'A device driver is a piece of software that knows one kind of device. It turns a general wish of the operating system, such as “read this block” or “play these samples”, into the exact signals that this device understands.',
    why: 'There are thousands of keyboards, drives, cameras and network cards, and each speaks in its own way. No operating system could know them all from the start, and no application should have to.',
    problem: 'A driver has to find its device, set it up, give it work, notice when the work is done, and cope with the device being pulled out in the middle. All this at the speed of hardware, and usually with full rights.',
    where: 'In every system that has devices. Many drivers come with the operating system, some are installed when you plug something in, and a microcontroller program often contains its own.',
    engineer: 'When a device does not work, the driver is the place where hardware and software blame each other. Knowing what a driver does, and in which order, tells you which of them is right.',
  },
  simple: [
    { type: 'statement', text: 'A hotel reception takes wishes in one language. Behind it stand interpreters, one for each trade in the building.' },
    'Guests come to the reception and say what they need: “a taxi”, “more towels”, “a table for two”. They do not have to know the number of the taxi company, or in which language the kitchen works. The receptionist passes the wish to the right **interpreter**, and the interpreter knows exactly how to say it, to whom, and what the answer means.',
    'In a computer, the guests are your programs. The reception is the [[kernel]]. The interpreters are the **device drivers**. A program says “save this file”. The kernel works out which drive is meant, and the driver of that drive says it in the drive’s own words.',
    'This is why the same program can save to a hard disk, a memory card or a USB stick without noticing the difference. And it is why a new printer does nothing until the computer has found an interpreter for it.',
    'A good interpreter does something else that is easy to overlook: they do not stand beside the kitchen and wait. They pass on the order, go back to other work, and are **called** when the food is ready. Drivers do the same.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Device driver', body: 'Software that knows how to operate one kind of device, and offers it to the rest of the system in a common form.' },
      { name: 'Register', body: 'A small storage place inside a device. Writing to it gives an order, reading from it shows the state. For a driver, a device is mostly a handful of registers.', term: 'register' },
      { name: 'Bus', body: 'The connection that a device hangs on, such as PCI Express or USB. It also tells the system which devices are there.', term: 'bus' },
      { name: 'Enumeration', body: 'Going through a bus and asking every place: is anyone there, and who are you?' },
      { name: 'Interrupt', body: 'A signal from the device that says “I have something for you”, so that nobody has to keep asking.', term: 'interrupt' },
      { name: 'DMA', body: 'Direct memory access. The device puts its data into RAM by itself, while the processor does something else.', term: 'dma' },
    ] },
    'Every device looks similar from the driver’s side: a register for **commands**, one for the **state**, and a place for the **data**. What makes drivers difficult is not the idea but the details: the order of the steps, the waiting times, and everything that can go wrong.',
    { type: 'note', title: 'Driver and device are not the same thing', text: 'If you delete a driver, the device is still healthy. If you replace a broken device by an identical one, the same driver serves it. And one driver often serves several devices at once.' },
  ],
  inside: [
    'Follow a new USB drive from the moment you plug it in until a file is on it.',
    { type: 'walk', title: 'From the plug to the first file', diagram: {
      label: 'A device on a bus, the bus driver, the kernel’s list of devices, the device driver, RAM, the file system and a program.',
      nodes: { device: ['New device', 0, 0, 'machines'], bus: ['Bus driver', 1, 0, 'code'], core: ['Device manager in the kernel', 2, 0, 'code'], driver: ['Device driver', 2, 1, 'code'], ram: ['Buffer in RAM', 1, 1, 'connection'], fs: ['File system', 2, 2, 'code'], app: ['Program', 1, 2, 'code'] },
      links: ['device>bus: I am here', 'bus>core: name and number', 'core>driver: yours?', 'driver<>ram: buffer', 'device<>ram', 'fs>driver: blocks', 'app>fs: save'],
    }, steps: [
      { title: 'Somebody is there', body: 'The bus notices that something was plugged in, and tells its driver.', technical: 'USB hubs report a change on a port. On PCI Express, the system looks at every possible place during start-up, and hot-plug slots report changes later.', at: ['device', 'bus'] },
      { title: 'Who are you?', body: 'The device answers with two numbers: one for its maker, one for the model. It also says what kind of thing it is, for example “a drive”.', technical: 'This is **enumeration**. PCI devices carry vendor, device and class codes in their configuration space, USB devices in their descriptors. The system also learns how much address space and which interrupts the device wants, and assigns them.', at: ['bus', 'core'] },
      { title: 'Who can speak with it?', body: 'The kernel compares these numbers with the lists that all drivers have brought along. The first driver that fits is asked to take the device.', technical: 'This is **matching**. On Linux a driver exports a table of IDs, and its `probe` function is called for each device that matches and has no owner yet. A driver for a whole class, such as USB storage, matches the class code and not the model.', at: ['core', 'driver'] },
      { title: 'Setting it up', body: 'The driver switches the device on, asks for memory, and says which function should be called when the device has news.', technical: 'Enable the device, claim and map its registers, set the DMA mask, allocate shared buffers, register the interrupt handler, then switch the engines on. In this order, because a device that starts early would interrupt a driver that is not ready.', at: ['driver', 'device'] },
      { title: 'Reporting for duty', body: 'The driver tells the system: here is a new drive, with so many blocks. The [[file-system]] on it is recognised, and a new folder or drive letter appears.', technical: 'The driver registers with a subsystem: block, network, input, sound. From here on, the rest of the kernel sees only the common form.', at: ['driver', 'core', 'fs'] },
      { title: 'A program saves', body: 'The file system turns “this file” into “these blocks”, and hands them to the driver. The driver places the data in RAM and tells the device where to find it.', technical: 'The driver writes the bus address of the buffer and the command into the device’s registers, or into a queue in RAM, and rings a “doorbell” register.', at: ['app', 'fs', 'driver', 'ram'] },
      { title: 'The device fetches it alone', body: 'The device reads the data from RAM by itself. Meanwhile the processor runs other programs.', technical: 'DMA. An [[mmu|MMU]] for devices, the IOMMU, can translate and check every such access.', at: ['device', 'ram'] },
      { title: 'Done', body: 'The device sends an interrupt. The driver looks whether all went well, and wakes the program that was waiting.', technical: 'The handler acknowledges the interrupt, and the rest is usually done a little later, outside interrupt context. See the lesson on interrupts and exceptions.', at: ['device', 'driver', 'app'] },
    ] },
    'When devices can be added at any time and find their driver without your help, this is called **Plug and Play**. The bus does the asking, the kernel does the matching, and the driver only has to be good at one thing.',
  ],
  deep: [
    ...simply(
      '**How does a driver speak to the device at all?** Mostly through addresses. Certain addresses do not lead to RAM but to the device. Writing the number 1 to such an address may start a motor, and writing it to ordinary memory would only store a 1. This is called memory-mapped input and output.',
      'Older PCs also have a second set of numbers for devices only, called **ports**, with special instructions to reach them. A few old parts still use them.',
      '**Where does a driver live?** Most live inside the [[kernel]], because they need speed and access to hardware. The price is high: a mistake there can stop the whole computer. That is why systems move drivers out of the kernel where they can. A driver that runs like an ordinary program can crash without taking anything along, and is simply started again.',
      '**Why are there several drivers for one device?** Because each does one job. A USB headset needs one that knows USB, and one on top of it that knows sound. The lower one does not care what is transported, and the upper one does not care how.',
    ),
    ...technically(
      '**Memory-mapped I/O (MMIO).** The registers of a device appear in the physical address space. The kernel maps them into its own virtual space as uncached memory, and the driver reads and writes them with functions that keep the order and the width. The code below shows the oldest protocol of all, and it is complete:',
      { type: 'code', language: 'c', title: 'Sending text through two registers', code: '#include <stdint.h>\n\nstruct uart {\n    volatile uint32_t data;\n    volatile uint32_t status;\n};\n#define TX_READY (1u << 0)\n\nvoid uart_put(struct uart *dev, char c) {\n    while (!(dev->status & TX_READY)) { }\n    dev->data = (uint8_t)c;\n}\n\nvoid uart_print(struct uart *dev, const char *text) {\n    while (*text) uart_put(dev, *text++);\n}', notes: [
        { line: 3, text: 'The layout must match the device’s documentation exactly: data at offset 0, state at offset 4.' },
        { line: 4, text: '`volatile` forbids the compiler to skip or join accesses. On Linux, `readl` and `writel` do this and also care for the order.' },
        { line: 10, text: 'Polling: ask again and again until the device can take a byte. Simple, and a waste of time if the device is slow.' },
        { line: 11, text: 'This write is the command. There is no “send” function: storing the byte sends it.' },
      ] },
      '**Port-mapped I/O** exists on x86 only: a separate space of 65,536 ports, reached with the instructions `in` and `out`, which a program without privilege may not use. Old parts such as the keyboard controller are found there. New devices use MMIO.',
      '**A PCI driver in outline.** The kernel does the searching, and the driver fills in a form:',
      { type: 'code', language: 'c', title: 'The skeleton of a Linux PCI driver (shortened)', code: 'static const struct pci_device_id ids[] = {\n    { PCI_DEVICE(0x1234, 0x5678) },\n    { 0 }\n};\nMODULE_DEVICE_TABLE(pci, ids);\n\nstatic int demo_probe(struct pci_dev *dev, const struct pci_device_id *id) {\n    int err = pcim_enable_device(dev);\n    if (err) return err;\n    pci_set_master(dev);\n    return 0;\n}\n\nstatic void demo_remove(struct pci_dev *dev) { }\n\nstatic struct pci_driver demo = {\n    .name = "demo", .id_table = ids,\n    .probe = demo_probe, .remove = demo_remove,\n};\nmodule_pci_driver(demo);\nMODULE_LICENSE("GPL");', notes: [
        { line: 2, text: 'Made-up numbers for maker and model. The build writes this table into the module, so the system knows which file to load for which device.' },
        { line: 7, text: 'Called once for each matching device. Returning 0 means “mine”. An error leaves the device free for another driver.' },
        { line: 10, text: 'Allows the device to start transfers of its own, which is what DMA needs.' },
        { line: 14, text: 'Called when the device is pulled out or the driver is unloaded. Whatever `probe` switched on must be switched off, in reverse order. Here the function is empty, because the kernel itself undoes `pcim_enable_device`.' },
      ] },
      '**DMA needs three kinds of address.** The driver uses virtual ones, RAM has physical ones, and the device sees **bus addresses**. They may all differ. The kernel’s DMA functions hand the driver the pair it needs. Between device and RAM there can be an **IOMMU**, which translates and refuses: a device reaches only the pages that were mapped for it.',
      '**Interrupts can be too much of a good thing.** Suppose a network card reports every packet. At high rates, the processor does nothing else. So devices collect several events for each interrupt, and Linux switches to polling while traffic is heavy (NAPI). The share of one core that goes into handling is easy to estimate:',
      { type: 'formula', tex: 'u = \\frac{n}{b}\\, c', inputs: [
        { symbol: 'n', name: 'events per second', unit: '1/s', min: 100, max: 1000000, value: 200000, log: true },
        { symbol: 'b', name: 'events handled with one interrupt', unit: '', min: 1, max: 64, value: 1, step: 1 },
        { symbol: 'c', name: 'time for one interrupt', unit: 's', min: 5e-7, max: 1e-5, value: 3e-6, log: true },
      ], result: { symbol: 'u', name: 'share of one core', unit: '', of: (v) => (v.n / v.b) * v.c }, say: (v, u) => (u >= 1 ? 'More than one whole core only for being interrupted. The system would hardly do anything else.' : `${Math.round(u * 100)}% of one core goes into interrupts. ${v.b === 1 ? 'Raise the number of events for each interrupt, and watch it fall. The price is that the first event waits for the last.' : 'The first event of each group now waits for the others, so the delay grows.'}`) },
      '**Kernel or user space.** A **kernel driver** shares one address space with everything else in the kernel. Microsoft says it plainly: if a kernel-mode driver crashes, the entire operating system crashes. A **user-space driver** is a process. Windows offers the User-Mode Driver Framework (UMDF), whose drivers run in a host process and talk to the system through a small kernel part called the reflector. Linux has FUSE for file systems, libusb for USB devices, and VFIO for whole PCI devices behind an IOMMU. File system, display and print drivers cannot be UMDF drivers.',
      '**Layers.** In Windows, each device has a **device stack**: bus driver at the bottom, function driver above, filter drivers in between or on top. A request packet (IRP) travels down and its answer travels up. In Linux, the layers are subsystems: a USB stick passes through USB, the storage protocol, the block layer and the file system.',
    ),
    { type: 'table', id: 'driver-paths' },
  ],
  world: [
    'Most of the time you never see a driver. You meet them when something is installed, updated or broken.',
    { type: 'examples', items: [
      { title: 'Installing', body: 'A keyboard or a USB stick follows a published standard, so one driver from the system’s maker serves them all. A graphics card or a scanner needs its own, which comes through the system’s update service or from the manufacturer.', to: '/systems/tables#driver-paths' },
      { title: 'Updating', body: 'A driver update can bring speed, repair a crash or close a security hole. If everything works and no hole is known, there is no hurry. Take it from the system or the maker of the device, never from a site that promises to “update all drivers”.' },
      { title: 'Going back', body: 'If a new driver causes trouble, Windows can return to the previous one in Device Manager. On Linux, starting the previous kernel brings the previous drivers with it.', to: '/systems/tools#device-manager' },
      { title: 'A blue screen', body: 'On newer versions of Windows it is black. It is the system stopping itself on purpose, because something in the kernel can no longer be trusted. The message often names the file of a driver.', to: '/visualizations/kernel-and-user-space' },
      { title: 'Raspberry Pi', body: 'Its sensors hang on buses that cannot enumerate. A file called device tree tells the kernel what is connected, and where.', to: '/how-things-work/single-board-computer' },
    ] },
    ...technically('When a driver fails, collect facts before you change anything. On Linux, `lspci -k` shows which driver holds a device, and `dmesg` what it said while starting. On Windows, Device Manager shows a status code for the device, and Event Viewer the messages around the time of the fault.'),
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The layers between a program and a device: library, kernel interface, subsystem, driver, bus driver, device, with interrupt handling and memory for DMA beside them.',
      nodes: { app: ['Program and library', 0, 0, 'code'], calls: ['System call interface', 1, 0, 'code'], sub: ['Subsystem', 2, 0, 'code'], drv: ['Device driver', 2, 1, 'code'], irq: ['Interrupt handling', 1, 1, 'code'], busdrv: ['Bus driver', 2, 2, 'code'], iommu: ['IOMMU', 0, 2, 'logic'], dev: ['Device', 1, 2, 'machines'], mem: ['RAM', 0, 1, 'connection'] },
      links: ['app>calls', 'calls>sub', 'sub>drv', 'drv>busdrv', 'busdrv<>dev', 'dev>irq: done', 'irq>drv', 'dev<>iommu: DMA', 'iommu<>mem'],
    }, components: [
      { id: 'app', name: 'Program and library', purpose: 'Says what is wanted.', how: 'It asks for a file, a sound or a picture, and never for a device register.', inputs: 'You', outputs: 'Requests to the system', connects: 'The system call interface', common: 'Any application', topic: 'app-to-hardware' },
      { id: 'calls', name: 'System call interface', purpose: 'The only door into the kernel.', how: 'Checks the request and the rights of the program before anything else happens.', technical: 'For devices without a better form, Linux offers `ioctl`: a call with a number and a structure that only the driver understands.', inputs: 'Requests', outputs: 'Checked requests', connects: 'Programs and subsystems', topic: 'system-calls' },
      { id: 'sub', name: 'Subsystem', purpose: 'Makes all devices of one kind look the same.', how: 'There is one for drives, one for networks, one for sound, one for keyboards and mice.', technical: 'It also does what all drivers of a kind need: caching and ordering for drives, queues and protocols for networks. A driver fills in a table of functions.', inputs: 'Checked requests', outputs: 'Orders in a common form', connects: 'Interface and driver', common: 'Block, network, input, sound', topic: 'hardware-abstraction' },
      { id: 'drv', name: 'Device driver', purpose: 'Knows this device.', how: 'Translates an order into registers and buffers, and an interrupt back into “done” or “failed”.', technical: 'Main functions: probe, remove, start a request, handle an interrupt, suspend, resume.', inputs: 'Orders, interrupts', outputs: 'Register writes, results', connects: 'Subsystem, bus driver, device', common: 'One file, some hundred to many thousand lines', topic: 'device-drivers' },
      { id: 'busdrv', name: 'Bus driver', purpose: 'Finds devices and carries messages to them.', how: 'Asks every place on the bus who is there, and hands each device to a matching driver.', inputs: 'Signals of the bus', outputs: 'A list of devices', connects: 'Device and device driver', common: 'PCI Express, USB', topic: 'bus-architecture' },
      { id: 'dev', name: 'Device', purpose: 'Does the work.', how: 'Has registers for orders and state, and often a small computer of its own inside.', technical: 'Its firmware may be loaded by the driver at every start. That firmware is software too, and needs updates.', inputs: 'Orders and data', outputs: 'Data and interrupts', connects: 'Its bus', common: 'Keyboard, SSD, graphics card' },
      { id: 'irq', name: 'Interrupt handling', purpose: 'Brings the news to the right driver.', how: 'The processor stops what it was doing for a moment, and the kernel looks up who has to be told.', inputs: 'A signal from the device', outputs: 'A call to the driver', connects: 'Device and driver', topic: 'interrupt-handling' },
      { id: 'iommu', name: 'IOMMU', purpose: 'Decides which memory a device may touch.', how: 'It translates every address a device uses, and refuses those that were not agreed.', technical: 'Intel calls it VT-d, AMD calls it AMD-Vi, and Arm calls it SMMU. It is also what makes it possible to give a device to a virtual machine.', inputs: 'Addresses from devices', outputs: 'Allowed accesses to RAM', connects: 'Devices and RAM', topic: 'bus-architecture' },
      { id: 'mem', name: 'RAM', purpose: 'The meeting place for data.', how: 'The driver puts data there and tells the device where it is, or the other way round.', technical: 'Fast devices use rings: arrays of descriptors that driver and device work through one behind the other.', inputs: 'Data', outputs: 'Data', connects: 'Processor and IOMMU', topic: 'ram-rom' },
    ] },
  ],
  system: [
    'A driver is where three ideas from other lessons meet. It is reached by a [[system-call]], it is called back by an [[interrupt]], and it moves its data by [[dma|DMA]].',
    { type: 'mermaid', label: 'A sequence between program, kernel, driver and device for one read request, with other work running in between.', caption: 'One read. Between “start” and “done”, the processor belongs to other programs.', code: `sequenceDiagram
  participant P as Program
  participant K as Kernel
  participant D as Driver
  participant H as Device
  P->>K: read this file
  K->>D: read these blocks
  D->>H: address of a buffer, go
  Note over K: other programs run
  H-->>H: writes into RAM
  H->>D: interrupt, done
  D->>K: blocks are there
  K->>P: here are your bytes` },
    'In a microcontroller there is often no kernel in between, and the program writes the registers itself. The idea is the same, only the layers are missing. In a phone, there is one layer more: the hardware abstraction layer, which lets the maker keep device code out of the system.',
  ],
  security: [
    'A driver usually has the same rights as the kernel, and is written by somebody else. That makes it a favourite way in.',
    { type: 'concepts', items: [
      { name: 'Signatures', body: 'Windows loads a kernel driver only if it carries a valid signature, and new ones have to be signed by Microsoft’s developer centre. With secure boot, many Linux systems accept only signed modules. A signature says who made it and that nobody changed it. It does not say that it has no mistakes.' },
      { name: 'Old drivers with holes', body: 'A genuine, signed driver can contain a known hole. Windows therefore keeps a list of vulnerable drivers and can refuse them.' },
      { name: 'Devices that reach into memory', body: 'A device with DMA could read everything. An IOMMU limits it to the pages it was given. This matters most for sockets on the outside, where a stranger can plug something in.' },
      { name: 'Fewer rights', body: 'The best place for a driver is outside the kernel, if speed allows it. What it cannot reach, it cannot break.' },
      { name: 'Distrust of the device', body: 'A device can be broken or false. A driver must check lengths and numbers that come from it, as if they came from the internet.' },
    ] },
    'For you, three habits are enough: install drivers only from the system or the maker of the device, install security updates, and remove driver packages of devices you no longer own.',
  ],
  takeaways: [
    'A driver translates between the common language of the system and the private language of one device.',
    'The bus finds the device, the kernel finds the driver, and the driver sets the device up. That is Plug and Play.',
    'Orders go through registers, data goes through RAM by DMA, and “done” comes back as an interrupt.',
    'A crash in a kernel driver stops the whole system. A driver in user space can be started again.',
    'Take drivers only from the system or the maker, because a driver usually has every right there is.',
  ],
  check: { questions: [
    ask('match', 'choice', 'You plug in a device that the computer has never seen. How does it find the right driver?',
      right('The device names its maker, model or class, and the kernel compares that with the lists of its drivers', 'The bus asks, the device answers with numbers, and the driver whose table contains them is called.'),
      wrong('It tries all drivers until one works', 'That would be slow and dangerous, because a wrong driver would write to registers it does not understand.'),
      wrong('The device brings its driver along in a chip', 'It brings only numbers that identify it. For well-known kinds, the driver is already part of the system.')),
    ask('dma', 'concept', 'What does DMA save?',
      wrong('Memory, because no buffer is needed', 'A buffer in RAM is needed. It is the place where the device puts its data.'),
      right('Processor time, because the device moves the data itself', 'The processor only starts the transfer and is told when it is over. In between, it runs other programs.'),
      wrong('The driver, because the device talks to the program directly', 'The driver still sets up every transfer and checks the result.')),
    ask('usermode', 'scenario', 'A driver for a USB measuring device crashes. The program that uses it shows an error, and everything else goes on. What follows?',
      wrong('The driver runs in the kernel, and the kernel repaired it', 'Kernels do not repair a driver that has written to wrong addresses. They stop, because nothing can be trusted any more.'),
      wrong('The device is broken', 'Possible, but the calm around it says something about where the driver runs, not about the device.'),
      right('The driver runs in user space', 'It is an ordinary process with its own memory. When it ends, only its own work is lost, and it can be started again.')),
    ponder('order', 'concept', 'Why must a driver register its interrupt handler before it lets the device start working?', 'If the device starts first, it may finish something and raise an interrupt before anyone knows what to do with it. The interrupt is then lost, or the kernel sees one that nobody claims. When the driver later waits for “done”, it waits for ever. So everything that receives must be ready before anything can be sent. When shutting down, the order is reversed: first stop the device, then remove the handler.'),
    ponder('look', 'practice', 'Find out which driver serves your graphics card and your network card, and how old they are.', 'On Windows, open Device Manager, choose the device, then Properties and Driver: maker, date and version are listed there. On Linux, `lspci -k` prints for each device a line “Kernel driver in use”. A driver that came with the system has the age of the system or kernel. If you find a driver of a device you sold long ago, it can go.'),
  ] },
  related: [
    { label: 'From an app to a device', to: '/visualizations/driver-communication', why: 'Follow a key press, a file and a packet.' },
    { label: 'Registers and volatile', to: '/learn/registers-and-volatile', why: 'The same idea without a kernel in between.' },
    { label: 'Interrupts and exceptions in a kernel', to: '/learn/interrupts-and-exceptions', why: 'What happens between the signal and the driver.' },
    { label: 'A kernel module, in a machine you can throw away', to: '/systems/projects/kernel-module', why: 'Load twenty lines of your own into a kernel.' },
  ],
  references: [
    cite('msDrivers', 'What a driver is, and function, filter and software drivers.'),
    cite('msDeviceStacks', 'Enumeration by bus drivers, and drivers stacked for one device.'),
    cite('msPnp', 'What Plug and Play has to do.'),
    cite('msModes', 'A crash of a kernel-mode driver stops the whole system.'),
    cite('msUmdf', 'Drivers in user mode, their host process and what they cannot be.'),
    cite('msDriverSigning', 'Which drivers must be signed, and by whom.'),
    cite('kernelPci', 'Matching, probe and remove, and the order of setting up a device.'),
    cite('kernelDma', 'Virtual, physical and bus addresses, and the IOMMU.'),
    cite('kernelNapi', 'Interrupts and polling in the Linux network stack.'),
    cite('ostepDevices', 'State, command and data registers, polling, interrupts and DMA.'),
  ],
} satisfies Lesson
