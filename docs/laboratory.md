# The Engineering Lab

[Back to the overview](../README.md)

Fourteen laboratories at `/lab`, 123 experiments, and an open bench in each. Everything is in `src/labs/`. The engines are plain TypeScript without React, so they can be tested alone.

| Folder | What it holds |
|---|---|
| `engine/` | Boards as plain data (`board.ts`), the board editor, the inspector, undo, and `Workbench.tsx`, which saves, exports and restores |
| `circuit-simulator/` | Modified nodal analysis with Newton's method, and a damped trapezoidal rule for time |
| `electronics/`, `instruments/` | Parts and symbols; multimeter, oscilloscope, waveforms and measurements |
| `digital-logic/` | Gates and clocked parts that settle after every change |
| `cpu-simulator/` | S16, a 16-bit teaching processor, with its assembler. `ops` in `cpu.ts` is the instruction set and its documentation |
| `riscv/` | RV32IM, the real 32-bit RISC-V with multiplication: assembler, decoder and processor in `riscv.ts`. A test compares its machine code with that of LLVM |
| `microcontroller/` | `language.ts` compiles a small part of Arduino-style C++ to instructions, `machine.ts` runs them, `micro.ts` joins the pins to the circuit simulator |
| `networking/` | Frames, ARP, IP, ICMP, UDP, TCP, DHCP, DNS, NAT, VLANs with trunks, spanning tree and firewall rules, followed step by step |
| `internet/` | Ten scenes with one calculation each: `web.ts` (HTTP, TLS), `line.ts` (loss, delay, TCP or UDP), `services.ts` (tunnels, balancer, data centre), `bgp.ts`, `wifi.ts`. IPv6 comes from `src/lib/ip.ts`. Several drawings use the same models |
| `wireless/`, `hardware-security/` | Formulas and checks in `model.ts`, scenes and their settings in `scenes.ts` |
| `defence/` | Seventeen desks with invented evidence: `files.ts` (hashes, ciphers, a tiny program, a firmware image), `logs.ts`, `settings.ts`, `trust.ts`. `inside` in `scenes.ts` names settings that are chosen in the picture itself |
| `system/` | Six benches about memory and scheduling: `model.ts` (cache, address translation, page replacement, scheduler, times of the memory levels), `scenes.ts`, `SystemBench.tsx` |
| `iot/`, `robotics/` | MQTT-style messages over a drawn system; a two-wheeled robot with the same language as the microcontroller |
| `experiments/` | `rooms.ts` (the fourteen labs), `catalogue.ts` (one line per experiment), `texts/` (one file per lab, loaded when opened. The newer network experiments are in `texts/more/`), `play.ts` (works through an experiment without a screen) |
| `code-editor/`, `persistence/` | CodeMirror with our own compilers behind it; saving, and checking of files |

- **An experiment** is data. Each step has a `when` that looks at what the simulation reports, so a step ticks itself when it is really done.
- **Add one:** a line in `catalogue.ts`, an entry in `texts/<lab>.ts`, and a short script in `experiments.test.ts` that works through it. The tests refuse an experiment whose steps cannot be finished.
- **Code typed by the learner never reaches JavaScript.** There is no `eval` and no `Function`. Programs are compiled to a fixed list of instructions for a virtual machine that has its own clock, stack and limits, and stops after a set amount of work in each frame.
- **Files and saved work are checked** part by part before they are used (`persistence/files.ts`).
- **Saved work** lies in this browser under the key `substrate-lab`, apart from the rest. `persistence/storage.ts` is the one place to change if a server should keep it one day.

What each simulation leaves out is said on every lab and experiment page. In short: no heat or tolerances in circuits, no gate delays, no caches, pipelines or privilege levels in the two processors (caches have benches of their own), no interrupts or exact timing in the microcontroller, no congestion or checksums in the network, and estimates instead of measurements in radio.
