# 3. Curriculum inventory

29 December 2026, version 1.0.0. [All reports](README.md)

**In short:** the structure of the curriculum is complete. **Its lessons are not:** 181 of 1,193 are written (15%), for 166 of 306 topics (54%). The app marks every other lesson as planned. No domain is finished.

## By domain

| Domain | Topics | Topics with a lesson | Lessons written | Lessons planned | Questions | State |
|---|---:|---:|---:|---:|---:|---|
| Foundations of electronics | 30 | 17 (57%) | 18 | 98 | 52 | Partially complete, broad |
| Digital electronics and logic | 15 | 5 (33%) | 6 | 48 | 20 | Partially complete, a first way in |
| Computer architecture | 26 | 17 (65%) | 18 | 89 | 52 | Partially complete, broad |
| Embedded systems and microcontrollers | 29 | 18 (62%) | 19 | 92 | 59 | Partially complete, broad |
| Operating systems and hardware | 23 | 18 (78%) | 19 | 79 | 52 | Partially complete, broad |
| Networking and internet infrastructure | 43 | 30 (70%) | 34 | 130 | 110 | Partially complete, broad |
| Wireless communication and radio | 16 | 5 (31%) | 5 | 64 | 35 | Partially complete, a first way in |
| Storage, servers and infrastructure | 19 | 6 (32%) | 6 | 74 | 34 | Partially complete, a first way in |
| Hardware security and cybersecurity | 47 | 35 (74%) | 41 | 112 | 135 | Partially complete, broad |
| Internet of Things and smart devices | 23 | 6 (26%) | 6 | 86 | 32 | Partially complete, a first way in |
| Robotics and automation | 19 | 4 (21%) | 4 | 73 | 25 | Partially complete, a first way in |
| Advanced emerging technologies | 16 | 5 (31%) | 5 | 67 | 30 | Partially complete, a first way in |
| **All** | **306** | **166 (54%)** | **181** | **1,012** | **636** | **Partially complete** |

Every topic without a lesson still has a page: what it is about, what it needs and unlocks, where it is used, what threatens it, and how to know that one has understood it. Many are also covered by handbook entries, tables, protocols, tools, experiments and visualizations.

## Everything else that is written

| Kind | Number |
|---|---:|
| Visualizations, each linked to at least one lesson | 133 |
| Laboratories and experiments | 14 and 123 |
| Devices, stories, comparisons of pairs | 33, 9, and any two devices |
| Case studies of products and systems | 26 |
| Projects | 85 (20 hardware, 15 systems, 22 networks, 28 security) |
| Handbook entries, design exercises | 67, 8 |
| Comparison tables, explained tools, protocols | 71, 83, 53 |
| Faults to find, incidents, known flaws | 9, 9, 11 |
| Glossary terms, sources | 394, 1,206 |
| Paths | 18 by question, 15 by profession |
| Items in the syllabuses of the four fields, each with a page | 1,932 |

## Checks of the structure

All of these are tests that run with `npm test`, and all pass:

- Domains hold subjects, subjects chapters, chapters topics, and topics lessons.
- Every prerequisite exists, has a reason, and is not harder than what needs it. There are no circles.
- Paths contain only topics that exist, in an order that respects prerequisites.
- No topic exists twice, and none is without a place.
- Every lesson has both explanations, at least one diagram, a visualization, security, questions of four kinds, related lessons and sources, and its reading time fits its text.

## Technical validation

**What was done in this phase**

- 122 of the 164 older lessons were read in full by two independent reviewers: 65 about electronics, logic, computers and embedded systems, and 57 about operating systems, networks, infrastructure and IoT, with all 394 glossary terms. 55 findings, all worked through.
- The 17 new lessons were written with opened sources, and read by three other reviewers, who calculated the numbers again: 39 findings, all corrected.
- All 33 devices, 9 stories and 20 case studies were compared with their sources and with each other. All findings that were accepted are in.
- Every formula in a lesson is calculated by a test at both ends of its sliders. Models of visualizations and laboratories are compared with textbook results.

**What was not done**

- **No human expert has read any of it.** Writers and reviewers are artificial intelligence. Separate reviewers find many errors, and can share a mistake.
- The 41 lessons on security, and one of the 34 on networks, were reviewed when they were written and not read again in full in this phase.
- The reviewers of the older lessons did not open the comparison tables, visualizations and projects that the lessons lead to. Those have their own tests and earlier reviews.
- Difficulty and prerequisites are checked for contradictions by tests, and were only skimmed by the reviewers.
- Some sources could not be opened by a program (OSHA, Cisco on IEC 62443), or cost money (IEEE 2883, ISO 10218, ISO 13849). Statements that rest on them were checked against other pages, as the reviewers noted.
- Facts about products and standards are those of December 2026. They age.

So no lesson is marked as "validated" in the app. The page About says how the texts came about.

## The written lessons

Minutes are reading time. **New** marks lessons of this phase.

<details><summary><strong>Foundations of electronics</strong>: 18 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| What is electricity? | Electricity and electrical charge | 20 | 2 |
| Understanding voltage, current and resistance | Voltage, current and resistance | 20 | 2 |
| What is a semiconductor? | Semiconductor materials | 20 | 1 |
| What is a transistor? | Diodes and transistors | 20 | 3 |
| Inside a MOSFET, and on to CMOS | Diodes and transistors | 20 | 3 |
| Kirchhoff’s laws: what goes in must come out | Circuit analysis | 20 | 2 |
| Voltage regulators: burn it off or chop it up | Power supplies and voltage regulation | 20 | 1 |
| From schematic to circuit board | PCB fundamentals | 20 | 2 |
| How to read a datasheet | Datasheets and choosing parts | 20 | 2 |
| Designing a transistor switch | Transistor circuits | 20 | 2 |
| Op-amps and comparators | Operational amplifiers and comparators | 20 | 1 |
| Filters and resonance | Filters and resonance | 20 | 2 |
| Protecting a circuit | Grounding and circuit protection | 20 | 2 |
| Placing and routing a board | Placing and routing a board | 20 | 1 |
| Signals, noise and heat on a board | Signals, noise and heat on a board | 20 | 2 |
| How circuit boards are made | Making and assembling a board | 20 | 2 |
| Buck, boost and everything between | Switching converters | 20 | 1 |
| Charging, protecting and budgeting a battery | Battery systems | 20 | 2 |

</details>

<details><summary><strong>Digital electronics and logic</strong>: 6 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| Understanding binary | Binary, decimal and hexadecimal | 20 | 2 |
| Negative numbers and two’s complement | Number systems and conversions | 18 | 2 |
| Floating point: fractions in binary | Number systems and conversions | 20 | 1 |
| Text, structures and byte order in memory | Bits, bytes and data representation | 20 | 2 |
| How logic gates work | Logic gates | 20 | 4 |
| Circuits that remember: from latch to register file | Flip-flops and registers | 20 | 2 |

</details>

<details><summary><strong>Computer architecture</strong>: 18 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| What is a computer? | What is a computer? | 20 | 2 |
| From gears to chips: a short history | Evolution of computing | 20 | 2 |
| What is a CPU? | CPU architecture | 20 | 3 |
| From gates to an ALU | ALU and control unit | 20 | 4 |
| Instruction sets: the contract with software | Instruction sets | 20 | 2 |
| How a CPU executes instructions | Fetch-decode-execute cycle | 20 | 2 |
| Assembly language: three dialects | Assembly language | 22 | 2 |
| The stack and function calls | Assembly language | 22 | 1 |
| Pipelines and hazards | CPU pipelines | 23 | 1 |
| Out of order, and back in order | Out-of-order processors | 22 | 1 |
| Inside a GPU | GPU architecture | 22 | 1 |
| What is RAM? | RAM and ROM | 20 | 2 |
| Memory technologies compared | DRAM, DDR and memory channels | 21 | 2 |
| How caches work | Cache memory | 20 | 2 |
| Multicore, coherence and NUMA | Many cores, one memory | 21 | 2 |
| Virtual memory and page tables | Virtual memory | 21 | 2 |
| Motherboards, chipsets and PCI Express | Motherboards and chipsets | 22 | 2 |
| BIOS, UEFI and the way to a bootloader | BIOS and UEFI | 21 | 2 |

</details>

<details><summary><strong>Embedded systems and microcontrollers</strong>: 19 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| What is a microcontroller? | Microprocessor versus microcontroller | 20 | 4 |
| Choosing a microcontroller | Choosing a microcontroller platform | 20 | 2 |
| Pins, pull-ups and floating inputs | GPIO | 20 | 2 |
| Timers and interrupts, step by step | Timers and interrupts | 20 | 2 |
| How sensors work | Sensor integration | 20 | 2 |
| Accuracy, noise and calibration | Sensor integration | 20 | 2 |
| Motors, relays and the driver in between | Actuators | 20 | 3 |
| UART, SPI or I2C? | I2C | 20 | 1 |
| How the CAN bus decides who goes first | CAN bus | 20 | 2 |
| C for microcontrollers | C for microcontrollers | 22 | 1 |
| Pointers and memory | Pointers, structures and memory | 22 | 2 |
| Registers, volatile and shared data | Registers, volatile and bits | 22 | 2 |
| C++ for embedded systems | C++ on small chips | 20 | 1 |
| From source code to firmware | Firmware development | 20 | 1 |
| What an RTOS does | RTOS fundamentals | 23 | 2 |
| The pieces of an embedded Linux system | Embedded Linux | 20 | 2 |
| Debugging hardware: a method, not a guess | Debugging and programming hardware | 20 | 2 |
| The architecture of firmware | Firmware architecture | 20 | 2 |
| Testing hardware and firmware | Testing hardware and firmware | 20 | 2 |

</details>

<details><summary><strong>Operating systems and hardware</strong>: 19 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| What is an operating system? | What is an operating system? | 22 | 2 |
| How a computer boots | What happens when a computer starts? | 20 | 2 |
| Inside a kernel: monolithic, micro or hybrid | Kernel architecture | 22 | 2 |
| System calls: through the door and back | System calls | 22 | 2 |
| Processes and threads | Process management | 22 | 2 |
| Scheduling: who runs next? | CPU scheduling | 22 | 3 |
| Locks, races and deadlocks | Synchronization and deadlock | 22 | 2 |
| Stack, heap and memory leaks | Memory management | 22 | 1 |
| Paging, swapping and page replacement | Memory management | 23 | 2 |
| How file systems work | File systems | 23 | 2 |
| Interrupts and exceptions in a kernel | Interrupt handling | 22 | 2 |
| Device drivers: how software reaches hardware | Device drivers | 25 | 2 |
| Linux internals | Linux internals | 23 | 2 |
| Windows internals | Windows architecture | 23 | 2 |
| Android internals | Android architecture | 22 | 2 |
| iOS internals | iOS architecture | 22 | 2 |
| Linux tools, and what they do inside | Working in a Linux terminal | 23 | 2 |
| Finding the bottleneck | Performance and bottlenecks | 22 | 2 |
| Operating system security, layer by layer | Operating system security | 23 | 3 |

</details>

<details><summary><strong>Networking and internet infrastructure</strong>: 34 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| What is a computer network? | Networking fundamentals | 23 | 1 |
| Layers and envelopes | Networking fundamentals | 23 | 1 |
| Bandwidth, latency and loss | Network performance | 24 | 1 |
| Cables, fibre and radio | Cables, fibre and equipment | 24 | 2 |
| Inside a home network | Modems and routers | 22 | 2 |
| IPv4 addresses | IP addressing | 22 | 1 |
| IPv6 from the first digit | IPv4 and IPv6 | 23 | 1 |
| Subnetting, bit by bit | Subnetting | 21 | 1 |
| How a name is looked up | DNS | 23 | 1 |
| TCP in depth | TCP and UDP | 24 | 2 |
| HTTP and the web | HTTP and HTTPS | 22 | 2 |
| The languages of applications | Application protocols | 22 | 1 |
| TLS and certificates | TLS | 25 | 1 |
| UDP and QUIC | QUIC and HTTP/3 | 22 | 1 |
| How a switch works | Routing and switching | 23 | 1 |
| How a router chooses | Routing and switching | 25 | 2 |
| Routers that talk to each other | Dynamic routing | 21 | 1 |
| VLANs, trunks and spanning tree | VLANs | 25 | 1 |
| NAT, ICMP and MTU | NAT | 22 | 1 |
| Firewalls and segments | Firewalls | 22 | 1 |
| VPNs and tunnels | VPNs and tunnels | 23 | 1 |
| A Wi-Fi network in depth | Wi-Fi standards | 23 | 2 |
| Wi-Fi security, and Wi-Fi that fails | Wi-Fi standards | 22 | 1 |
| How a website works | Web infrastructure | 23 | 1 |
| The network inside a data centre | Data centres | 24 | 2 |
| CDNs and streaming | Content delivery networks | 23 | 1 |
| Networks in the cloud | Cloud infrastructure | 23 | 1 |
| How the internet is built | Internet backbone | 23 | 2 |
| BGP and global routing | BGP and global routing | 23 | 1 |
| What happens when a device connects to the internet? | How data travels across the internet | 20 | 5 |
| Watching a network | Monitoring and troubleshooting | 24 | 1 |
| Finding the fault | Monitoring and troubleshooting | 23 | 1 |
| Networks written as data | Network automation | 24 | 1 |
| Software-defined networks | Software-defined networks | 23 | 1 |

</details>

<details><summary><strong>Wireless communication and radio</strong>: 5 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| What a radio wave is **New** | Electromagnetic waves | 25 | 1 |
| Will it reach? Antennas and range **New** | Signal propagation | 25 | 2 |
| How Wi-Fi works | Wi-Fi communication | 20 | 4 |
| A card with no battery: NFC and RFID **New** | NFC and RFID | 25 | 1 |
| How a mobile network works **New** | Cellular architecture | 25 | 1 |

</details>

<details><summary><strong>Storage, servers and infrastructure</strong>: 6 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| Inside a hard disk and an SSD **New** | HDD and SSD architecture | 25 | 2 |
| RAID: living through a dead drive **New** | RAID | 25 | 1 |
| Inside a server **New** | Server hardware | 25 | 2 |
| Virtual machines and hypervisors | Hypervisors | 22 | 2 |
| Containers: a process with blinkers on | Containers | 22 | 2 |
| Distributed systems | Distributed systems | 23 | 1 |

</details>

<details><summary><strong>Hardware security and cybersecurity</strong>: 41 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| What is cybersecurity? | Cybersecurity basics | 25 | 1 |
| Designing secure hardware | Hardware security fundamentals | 20 | 2 |
| A computer as an attack surface | Attack surfaces | 25 | 1 |
| Threat modelling | Hardware threat modelling | 24 | 2 |
| Knowing how attackers work | Threat intelligence | 24 | 1 |
| Risk, controls and standards | Risk and governance | 25 | 1 |
| Encryption with one key | Symmetric encryption | 24 | 1 |
| Two keys that belong together | Public-key cryptography | 24 | 2 |
| Hashes, and how to store a password | Hashes, codes and passwords | 24 | 1 |
| The life of a key | Keys and their lives | 24 | 2 |
| After the quantum computer | Post-quantum cryptography | 25 | 1 |
| Chips that keep a secret | Root of trust | 24 | 2 |
| Firmware and secure boot | Secure boot | 24 | 2 |
| Reading a firmware image | Firmware security | 25 | 2 |
| When a processor gives something away | Processor vulnerabilities | 25 | 2 |
| Leaks and faults | Side-channel attack concepts | 24 | 1 |
| Reading a board you have never seen | Reading unknown hardware | 24 | 2 |
| Testing the security of a device | Defensive hardware analysis | 22 | 1 |
| Security of an embedded device | IoT security | 24 | 2 |
| The security life of a connected device | IoT security | 24 | 2 |
| Attacks, and what stops them | Network attacks and defences | 24 | 1 |
| Noticing an attack on the network | Network attacks and defences | 25 | 2 |
| Security before there is a chip | Hardware supply-chain security | 25 | 2 |
| Security in the cloud | Cloud security | 25 | 1 |
| Containers and Kubernetes, locked down | Cloud security | 25 | 2 |
| The security of a company | Enterprise security | 25 | 2 |
| Identity as the new border | Enterprise security | 25 | 1 |
| Linux, locked down | Linux security | 25 | 2 |
| Windows, from sign-in to log | Windows security | 25 | 1 |
| Phones: a room for every app | Mobile security | 25 | 2 |
| Building software that holds | Secure software development | 25 | 1 |
| The ten most critical risks | Secure software development | 25 | 1 |
| When data becomes a command | Vulnerabilities of applications | 25 | 1 |
| Nobody asked whose it is | Vulnerabilities of applications | 25 | 2 |
| What your software is made of | Software supply chain | 25 | 1 |
| Testing with permission | Security assessment | 24 | 1 |
| Reading a program without its source | Reading binaries | 25 | 2 |
| Understanding malware, safely | Malware analysis | 25 | 2 |
| The people who watch | Security operations | 24 | 1 |
| When it has happened | Incident response | 25 | 1 |
| What a computer remembers | Digital forensics | 25 | 1 |

</details>

<details><summary><strong>Internet of Things and smart devices</strong>: 6 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| Networks for small devices | IoT architecture | 23 | 2 |
| How a smartwatch communicates with a smartphone | Smartwatches | 20 | 3 |
| MQTT: a notice board for machines **New** | MQTT | 25 | 2 |
| Smart homes, Matter and Thread **New** | Matter | 25 | 4 |
| Networks for machines | Industrial networks | 23 | 1 |
| Near or far: edge computing **New** | Edge computing | 25 | 2 |

</details>

<details><summary><strong>Robotics and automation</strong>: 4 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| Sense, plan, act: how a robot works **New** | Robotics fundamentals | 25 | 4 |
| PID control: now, so far, next | PID control | 20 | 1 |
| From angles to a place: arms and wheels **New** | Kinematics | 25 | 2 |
| PLCs: the computers that run factories **New** | PLC fundamentals | 25 | 1 |

</details>

<details><summary><strong>Advanced emerging technologies</strong>: 5 lessons</summary>

| Lesson | Topic | Minutes | Visualizations |
|---|---|---:|---:|
| How a machine learns **New** | Machine learning basics | 25 | 1 |
| Hardware for artificial intelligence **New** | AI hardware | 25 | 2 |
| How chips are made, layer by layer | Chip fabrication | 20 | 2 |
| Inside an FPGA **New** | FPGA | 25 | 2 |
| Quantum computing without the myths **New** | Quantum computing fundamentals | 25 | 1 |

</details>

