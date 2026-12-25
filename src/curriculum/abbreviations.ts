/** Every short form used in the curriculum, spelled out. A test fails if one is missing. */
export const abbreviations: Record<string, string> = {
  '2G': 'second generation (of mobile networks)', '3D': 'three-dimensional', '5G': 'fifth generation (of mobile networks)',
  AC: 'alternating current', ADC: 'analog-to-digital converter', AES: 'Advanced Encryption Standard', AI: 'artificial intelligence', ALU: 'arithmetic logic unit',
  AM: 'amplitude modulation', ARM: 'a family of processor designs, once short for Acorn RISC Machine', ARP: 'Address Resolution Protocol', ASIC: 'application-specific integrated circuit',
  BGP: 'Border Gateway Protocol', BIOS: 'basic input/output system',
  CAN: 'Controller Area Network', CDN: 'content delivery network', CISC: 'complex instruction set computer', CoAP: 'Constrained Application Protocol', CPU: 'central processing unit',
  DAC: 'digital-to-analog converter', DC: 'direct current', DHCP: 'Dynamic Host Configuration Protocol', DMA: 'direct memory access', DNS: 'Domain Name System',
  ECC: 'error-correcting code', FM: 'frequency modulation', FPGA: 'field-programmable gate array',
  FR: 'flame retardant (FR-4 is the usual material of circuit boards)', GHz: 'gigahertz, a billion cycles per second', GNSS: 'global navigation satellite system', GPIO: 'general-purpose input/output', GPS: 'Global Positioning System', GPU: 'graphics processing unit',
  HAL: 'hardware abstraction layer', HDD: 'hard disk drive', HDL: 'hardware description language', HSM: 'hardware security module', HTTP: 'Hypertext Transfer Protocol', HTTPS: 'Hypertext Transfer Protocol Secure',
  I2C: 'Inter-Integrated Circuit', IEEE: 'Institute of Electrical and Electronics Engineers', IMU: 'inertial measurement unit', IoT: 'Internet of Things', IP: 'Internet Protocol', IPv4: 'Internet Protocol version 4', IPv6: 'Internet Protocol version 6',
  JTAG: 'Joint Test Action Group', LAN: 'local area network', LED: 'light-emitting diode', LoRa: 'Long Range, a radio method for small messages over kilometres',
  MAC: 'media access control', MCU: 'microcontroller unit', MEMS: 'micro-electromechanical system', MHz: 'megahertz, a million cycles per second', MOSFET: 'metal-oxide-semiconductor field-effect transistor', MPU: 'microprocessor unit',
  MQTT: 'a publish-and-subscribe messaging protocol, once short for MQ Telemetry Transport',
  NAND: 'not-and: the opposite of AND', NAS: 'network-attached storage', NAT: 'network address translation', NFC: 'near-field communication', NPU: 'neural processing unit', NVMe: 'Non-Volatile Memory Express',
  OTA: 'over the air', PAN: 'personal area network', PCB: 'printed circuit board', PCIe: 'Peripheral Component Interconnect Express', PID: 'proportional, integral, derivative', PLC: 'programmable logic controller',
  PUE: 'power usage effectiveness', PUF: 'physically unclonable function', PWM: 'pulse-width modulation',
  RAID: 'redundant array of independent disks', RAM: 'random-access memory', RF: 'radio frequency', RFID: 'radio-frequency identification', RISC: 'reduced instruction set computer', ROM: 'read-only memory',
  ROS: 'Robot Operating System', RTOS: 'real-time operating system',
  SAN: 'storage area network', SATA: 'Serial ATA, where ATA is Advanced Technology Attachment', SBOM: 'software bill of materials', SIM: 'subscriber identity module', SLAM: 'simultaneous localisation and mapping',
  SoC: 'system on a chip', SPI: 'Serial Peripheral Interface', SSD: 'solid-state drive', SWD: 'Serial Wire Debug',
  TCP: 'Transmission Control Protocol', TLS: 'Transport Layer Security', TPM: 'Trusted Platform Module', TV: 'television',
  UART: 'universal asynchronous receiver-transmitter', UDP: 'User Datagram Protocol', UEFI: 'Unified Extensible Firmware Interface', USB: 'Universal Serial Bus',
  VLAN: 'virtual local area network', WAN: 'wide area network', WEP: 'Wired Equivalent Privacy', WPA3: 'Wi-Fi Protected Access 3', XOR: 'exclusive or: true when exactly one input is true',
}

/** Added with the first lessons. */
Object.assign(abbreviations, {
  '4G': 'fourth generation (of mobile networks)', '4K': 'a picture about 4,000 points wide', ACK: 'acknowledgement', ACPI: 'Advanced Configuration and Power Interface', ANCS: 'Apple Notification Center Service',
  ASCII: 'American Standard Code for Information Interchange', CCM: 'a way of encrypting and checking data together', CCMP: 'the encryption used by WPA2, built on AES', CMOS: 'complementary metal-oxide-semiconductor', CPI: 'cycles per instruction',
  CSI: 'Camera Serial Interface', CSMA: 'carrier-sense multiple access', DASH: 'Dynamic Adaptive Streaming over HTTP', DDR: 'double data rate', DDR4: 'fourth generation of double data rate memory', DDR5: 'fifth generation of double data rate memory',
  DRAM: 'dynamic random-access memory', EFI: 'Extensible Firmware Interface', FAT: 'File Allocation Table, a simple file system', FinFET: 'a transistor whose channel stands up like a fin', GATT: 'Generic Attribute Profile', GB: 'gigabyte, a billion bytes',
  GCMP: 'the encryption used by newer Wi-Fi, built on AES', GND: 'ground', HEVC: 'High Efficiency Video Coding', HLS: 'HTTP Live Streaming', IR: 'interagency report, when it names a NIST document', KB: 'kilobyte, a thousand bytes', LCD: 'liquid-crystal display', LE: 'Low Energy',
  LPDDR: 'low-power double data rate memory', LPDDR5: 'fifth generation of low-power double data rate memory', MB: 'megabyte, a million bytes', MIMO: 'multiple input, multiple output: several antennas at each end', MIPI: 'an alliance that defines connections inside phones',
  MPEG: 'Moving Picture Experts Group', NIST: 'National Institute of Standards and Technology', NOR: 'not-or: the opposite of OR', OFDMA: 'orthogonal frequency-division multiple access', OLED: 'organic light-emitting diode', PC: 'personal computer',
  PCI: 'Peripheral Component Interconnect', PIN: 'personal identification number', PVC: 'polyvinyl chloride, a plastic', SAE: 'simultaneous authentication of equals, the password exchange in WPA3', SRAM: 'static random-access memory', SSID: 'service set identifier, the name of a Wi-Fi network',
  SYN: 'synchronise, the first message of a TCP connection', TB: 'terabyte, a trillion bytes', TKIP: 'Temporal Key Integrity Protocol, now broken', UFS: 'Universal Flash Storage', UPnP: 'Universal Plug and Play', UTF: 'Unicode Transformation Format',
  VBUS: 'the power wire in a USB cable', WPA: 'Wi-Fi Protected Access', WPA2: 'Wi-Fi Protected Access 2', WPS: 'Wi-Fi Protected Setup', XNOR: 'exclusive nor: true when both inputs match',
})

/** Added with the device explorer. */
Object.assign(abbreviations, {
  '2D': 'two-dimensional', AA: 'a common battery size', AAC: 'Advanced Audio Coding', API: 'application programming interface', ARC: 'Audio Return Channel', ART: 'Android Runtime', ASIL: 'automotive safety integrity level', ATX: 'a standard size for PC boards',
  BSD: 'Berkeley Software Distribution, a family of operating systems', CC: 'configuration channel, a wire in USB-C', CEC: 'Consumer Electronics Control', CSS: 'Cascading Style Sheets', DMZ: 'demilitarised zone, a network between inside and outside', DOCSIS: 'Data Over Cable Service Interface Specification',
  DSI: 'Display Serial Interface', DSL: 'digital subscriber line', EDID: 'Extended Display Identification Data', EN: 'European Standard', ETSI: 'European Telecommunications Standards Institute', EU: 'European Union', FIFO: 'first in, first out: a waiting line in memory', GCM: 'a way of encrypting and checking data together',
  GDDR6: 'sixth generation of memory for graphics cards', HD: 'high definition', HDCP: 'High-bandwidth Digital Content Protection', HDMI: 'High-Definition Multimedia Interface', HTML: 'Hypertext Markup Language', I2S: 'Inter-IC Sound', I3C: 'an improved successor of I2C', IEC: 'International Electrotechnical Commission',
  IGBT: 'insulated-gate bipolar transistor', IOMMU: 'input-output memory management unit', IP68: 'sealed against dust and lasting immersion', IPsec: 'Internet Protocol Security', IS: 'intermediate system, the word for a router in the name IS-IS', ISO: 'International Organization for Standardization', KVM: 'Kernel-based Virtual Machine', LC3: 'Low Complexity Communication Codec',
  LIN: 'Local Interconnect Network', LPDDR4X: 'a low-voltage version of fourth-generation mobile memory', MDIO: 'Management Data Input/Output', MP: 'megapixel', NA: 'not available', NB: 'narrowband', NFS: 'Network File System', NUMA: 'non-uniform memory access', OS: 'operating system', OSPF: 'Open Shortest Path First',
  PDM: 'pulse-density modulation', PL: 'performance level', PMBus: 'Power Management Bus', QM: 'quality management, meaning no special safety level', QR: 'quick response, a square code', RPKI: 'Resource Public Key Infrastructure', RS: 'recommended standard', RSS: 'receive-side scaling', RT: 'ray tracing',
  SAS: 'Serial Attached SCSI', SBC: 'subband codec, when it is about sound', SDIO: 'Secure Digital Input Output', SECDED: 'single error correction, double error detection', SGMII: 'a serial link between network chips', SM: 'streaming multiprocessor', SMB: 'Server Message Block', SMBus: 'System Management Bus', TCAM: 'ternary content-addressable memory',
  UPS: 'uninterruptible power supply', URL: 'uniform resource locator, a web address', USB4: 'fourth generation of USB', UWB: 'ultra-wideband', VPN: 'virtual private network', VRM: 'voltage regulator module',
})

/** Added with the Engineering Lab. */
Object.assign(abbreviations, {
  BPSK: 'binary phase-shift keying', FSK: 'frequency-shift keying', HMAC: 'hash-based message authentication code', NPN: 'the order of the layers in a transistor: negative, positive, negative', OOK: 'on-off keying', PNP: 'the order of the layers in a transistor: positive, negative, positive', QoS: 'quality of service',
  RC: 'a resistor and a capacitor together', RMS: 'root mean square: the steady value that would heat just as much', SCL: 'serial clock', SDA: 'serial data', SHA: 'Secure Hash Algorithm', UHF: 'ultra-high frequency',
})

/** Words that look like short forms and are not: product names, instructions, values and logic operators. */
const names = new Set([
  'ESP32', 'STM32', 'AND', 'OR', 'NOT', 'ATA', 'ADD', 'LOAD', 'JNZ', 'DDRB', 'PORTB', 'CA', 'CV', 'M0', 'M1', 'NT', 'QUIC', 'GRUB', 'AVR', 'MIPS', 'XNU', 'AV1', 'IN', '6E', 'JavaScript', 'OpenWrt', 'StrongBox', 'DisplayPort',
  '1X', '32X3', '32Y1', '32Y1V', '6800H', '680M', 'A16', 'A53', 'A72', 'A76', 'AMD', 'BCM2712', 'C3', 'C6', 'CUDA', 'EtherCAT', 'EtherNet', 'GA10x', 'GET', 'GeForce', 'IBM', 'LoRaWAN', 'M4', 'M7', 'NVIDIA', 'OK', 'OpenBMC', 'PLUS', 'PROFINET', 'RDNA', 'RP1', 'RTX', 'TSMC', 'VII', 'VP9', 'VideoCore', 'WireGuard', 'X3', 'Y1',
  'ZERO', '002A', 'SOS', '5V', '0x3F', 'DARK', 'FFFF',
  'Base64', '74HC00', 'ATmega328P', 'RP2040', 'TMP36', '8425A', 'CA3F10', '0xFFFFFFF0',
])

/** Short forms found in some text, without repeats. */
export function shortFormsIn(text: string): string[] {
  const found = text.match(/\b[A-Z0-9][A-Za-z0-9]*[A-Z0-9][A-Za-z0-9]*\b/g) ?? []
  const forms = found.filter((w) => /[A-Z]/.test(w)).map((w) => (w.endsWith('s') && !abbreviations[w] ? w.slice(0, -1) : w))
  return [...new Set(forms)].filter((w) => !names.has(w)).sort()
}
