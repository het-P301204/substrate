import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'cpu-vulnerabilities',
  intro: {
    what: 'Some flaws sit below every program: in the way a processor guesses, or in the way memory cells sit next to each other. This lesson explains the best-known ones by the wall that each of them crosses, and by what was done about it.',
    why: 'The separation between programs, between kernel and programs, and between two customers of a cloud rests on promises made by hardware. When a promise has a gap, software above it cannot see the gap.',
    problem: 'In January 2018 the world learned of Meltdown and Spectre. No processor had calculated anything wrongly. Every rule in the manual was kept. And still a program could learn what it was forbidden to read.',
    where: 'In laptops, phones and above all in servers that run programs of many people side by side. A machine with a single purpose and a single owner has much less to fear.',
    engineer: 'You will rarely repair such a flaw yourself. But you decide which machines share strangers’ work, which updates are installed, and how much speed isolation is worth. For that you must know what the repair does and what it leaves.',
  },
  simple: [
    { type: 'statement', text: 'An assistant in an archive wants to be quick. You ask for a file. While the desk is still checking your permit, the assistant already fetches it. The permit is refused, the file goes back. But its place on the shelf is now without dust.' },
    'That is nearly the whole story. The assistant broke no rule: you never saw the file. Yet if you may walk along the shelf afterwards, you can see **which** file was touched. If the assistant can be made to fetch file 7 for one answer and file 8 for the other, then a clean spot tells you the answer.',
    'A modern processor works like this assistant. It is so fast that waiting would waste most of its time. So it guesses what comes next and begins. If the guess was wrong, it throws the result away. This is called [[speculation|speculative execution]]. The result is gone. A trace in the [[cache]] is not: what was fetched is now nearby, and what is nearby comes back faster. Somebody with a stopwatch can tell the difference.',
    'Three famous flaws use this or something like it.',
    { type: 'concepts', items: [
      { name: 'Meltdown', body: 'A program reaches for memory of the kernel. The refusal comes a moment too late, and the discarded value has left a trace.' },
      { name: 'Spectre', body: 'A program gets **another** program to guess wrongly, so that the other one touches its own secret and leaves the trace.', term: 'spectre' },
      { name: 'Rowhammer', body: 'Something quite different. Memory cells sit so close together that reading one row very often can disturb the row beside it. A bit falls over, although nobody wrote to it.', term: 'rowhammer' },
    ] },
    'Should you worry at home? A little, and only for a short time. The repairs came as updates, and they are switched on by themselves. The one thing asked of you is to install them. For somebody who runs programs of strangers on one machine, as a cloud does, it is a question that never quite goes away.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Privilege level', body: 'The rank at which code runs. The kernel may touch everything, a program only its own memory.', term: 'privilege-level' },
      { name: 'Architecture and microarchitecture', body: 'The first is what the manual promises: registers, memory, results. The second is how a certain chip keeps the promise: caches, buffers, guesses. The flaws live in the second.' },
      { name: 'Branch prediction', body: 'A small memory of which way a program usually turns, so that the processor can go on before it knows.', term: 'branch-prediction' },
      { name: 'Transient instruction', body: 'An instruction that was carried out on a wrong guess and then undone. Its results never become official.' },
      { name: 'Side channel', body: 'A way in which a secret shows in time, power or sound and not in the output.', term: 'side-channel' },
      { name: 'Cache timing', body: 'Data in the cache arrives in a few nanoseconds, data from main memory needs many times that. The difference can be measured by any program with a good clock.' },
      { name: 'Trust boundary', body: 'The line that should have held: between program and kernel, between two programs, between a guest and its host.', term: 'trust-boundary' },
      { name: 'Microcode', body: 'A layer inside many processors that can be updated, and with it some behaviour of the chip.' },
    ] },
    'You know the machinery already from the lessons on caches and on out-of-order execution. Here is the arithmetic that explains why nobody simply switched the guessing off. A processor at 4 GHz makes four ticks in a nanosecond. A trip to main memory takes, as a typical figure, 80 nanoseconds: 320 ticks. A processor that waited at each open question would stand still most of the day.',
  ],
  inside: [
    'Follow the principle once, with a made-up processor and in slow motion. The walk names what happens and where the repairs take hold. It is a drawing of an idea and no recipe.',
    { type: 'walk', title: 'A guess, taken back, and what stays', diagram: {
      label: 'A program without rights stands next to a program or kernel with a secret. Between them are the boundary, the predictor, the guessing core and the shared cache.',
      nodes: { low: ['Program without rights', 0, 0, 'code'], check: ['Check of rights', 1, 0, 'logic'], secret: ['Protected memory', 2, 0, 'matter'], predictor: ['Predictor', 0, 1, 'logic'], core: ['Core, ahead of time', 1, 1, 'machines'], cache: ['Shared cache', 2, 1, 'matter'], official: ['Official result', 1, 2, 'code'] },
      links: ['low>check: asks', 'check<>secret: guards', 'low>predictor: experience', 'predictor>core: guess', 'secret>core: value', 'core>cache: trace', 'core>official: only if allowed'],
      frames: [{ name: 'Shared by both sides', from: [0, 1], to: [2, 1] }],
    }, steps: [
      { title: 'The line that should hold', body: 'Protected memory belongs to the kernel or to another program. A check of rights stands before it.', technical: 'Page tables carry a bit for each page that says whether user code may touch it. The check is done for each access.', at: ['low', 'check', 'secret'] },
      { title: 'The core does not wait', body: 'The answer to a question is still on its way. The predictor says: usually it is yes. So the core goes ahead.', technical: 'Conditional branches and indirect jumps are predicted from history. Several programs in turn use the same tables.', at: ['predictor', 'core'] },
      { title: 'Something is touched too early', body: 'In this short time the core works with a value that it will not be allowed to keep.', technical: 'In Meltdown the refusal itself comes late, after the value has already been passed on. In Spectre the access is permitted to the victim, but the correct program would never have made it.', at: ['secret', 'core'] },
      { title: 'A trace', body: 'Depending on the value, one or another piece of memory is fetched into the cache.', technical: 'This is the step that turns a value into a place. Without it there would be nothing to see.', at: ['core', 'cache'] },
      { title: 'All is taken back', body: 'The guess was wrong. Registers are restored, the official result shows nothing.', technical: 'The architecture is intact. The cache is not part of the architecture, so nobody promised to restore it.', at: ['core', 'official'] },
      { title: 'Somebody looks at the shelf', body: 'Which piece now comes back quickly? From that, the value can be concluded.', technical: 'The signal is weak and noisy, so it takes many repetitions. The authors of Meltdown measured 3.2 to 503 KB each second on the machines they tested.', at: ['low', 'cache'] },
      { title: 'Where the repairs stand', body: 'Hide the protected memory. Forbid certain guesses. Clean the tables when the owner changes. Take the stopwatch away.', technical: 'Separate page tables act on the first arrow, barriers and safe indexing on the guess, flushing of predictors and buffers on what is shared.', at: ['secret', 'predictor', 'cache'] },
    ] },
  ],
  deep: [
    ...simply(
      '**Meltdown** broke the line between a program and the kernel. The kernel’s memory was always present in the map of every program, only marked as forbidden. That was convenient and fast, and the mark was thought to be enough. The repair is simple to say: take the kernel out of the map while a program runs. What is not on the map cannot be touched, not even too early. The price is that every visit to the kernel now begins with changing maps. Newer processors do the check in time and do not need this.',
      '**Spectre** is harder, because nothing is wrong with any single step. A shop assistant is trained by a stranger who asks the same thing ten times, and reaches for the wrong shelf at the eleventh. The secret is touched by its rightful owner. So there is no one repair. Programs with secrets put a small “wait here” before dangerous places. The system can make a processor forget its experience before another program takes its turn. Usually it does so only for programs that ask for it, because it costs time. Many browsers put each website into a process of its own, so that there is little foreign within reach.',
      '**Rowhammer** needs no guess at all. Memory cells are tiny buckets of charge, topped up many times a second. If the row next door is opened again and again, a weak bucket can leak faster than it is topped up. A 1 becomes a 0. If this bit happens to belong to a list of rights, the harm is large. Memory with spare bits notices most such errors, and newer memory tops up threatened rows earlier. That makes it harder and does not end it: in a study of 2021, all 40 tested DDR4 modules could still be made to err.',
      'What do the three have in common? In each case one side can **do something allowed** and thereby affect or observe what is on the other side of a line. With Meltdown and Spectre, nobody had promised otherwise. Rowhammer is different: there the memory breaks a promise, because reading one row must never change another. Makers knew of such disturbance, but their tests had let these modules pass.',
      { type: 'expand', title: 'Why did it take so long to notice?', text: 'Speculation was in ordinary processors for more than twenty years, and people did warn that caches tell tales. But the two ideas lived in different heads: one group built fast cores, another studied leaks of secret keys. Several teams found the connection independently within about a year. They told the makers first and the public months later, so that repairs could be prepared. That is how it is meant to work.' },
    ),
    ...technically(
      'Each flaw on the same six points. The numbers come from the papers and from the documentation of the Linux kernel.',
      { type: 'concepts', items: [
        { name: 'Spectre, variant 1 (CVE-2017-5753)', body: '**Feature:** prediction of conditional branches. **Weakness:** a bounds check is passed speculatively, and code behind it uses an index that is out of range. **Boundary:** kernel and program, or two parts of one process, such as a browser and a script. **Impact:** reading memory of the victim. **Mitigation:** safe indexing or a barrier at each dangerous place, and one process for each website. **Remains:** the kernel documentation says plainly that such protections are added case by case, with no guarantee that all places are covered.' },
        { name: 'Spectre, variant 2 (CVE-2017-5715)', body: '**Feature:** prediction of indirect jumps. **Weakness:** the table of targets is shared, so one program can influence where another one jumps speculatively. **Boundary:** program and kernel, two programs, guest and host. **Impact:** as above, with more freedom in the choice of code. **Mitigation:** return trampolines (retpoline), or restricted speculation in newer hardware (Enhanced IBRS), and an indirect branch prediction barrier between processes. **Remains:** the history of branches turned out to be shared as well, which needed another round of repairs.' },
        { name: 'Meltdown (CVE-2017-5754)', body: '**Feature:** out-of-order execution past a fault. **Weakness:** the value is passed on before the refusal takes effect, on Intel processors since 2010 according to the paper, and on some others. **Boundary:** program and kernel. **Impact:** reading all memory mapped in the kernel, which often means all physical memory. **Mitigation:** page table isolation. Newer processors have it repaired in hardware. **Remains:** the older machines, if they are not updated.' },
        { name: 'Microarchitectural data sampling, 2019', body: '**Feature:** small buffers for stores, loads and cache fills. **Weakness:** under a fault, leftovers of other work are forwarded. **Boundary:** every one, also between two threads of a core. The reader cannot choose the address and only collects samples. **Impact:** leaks across programs and guests. **Mitigation:** overwrite the buffers when leaving the kernel, which needs new microcode. **Remains:** for most affected processors, full protection also means switching off simultaneous multithreading.' },
        { name: 'Rowhammer, 2014', body: '**Feature:** dense DRAM. **Weakness:** toggling the word line of a row makes cells in neighbouring rows lose charge faster. **Boundary:** the one between two pages of memory, and with it all others. **Impact:** changed bits, so [[integrity]] and not only secrecy. **Mitigation:** more frequent refresh, refreshing neighbours, error correction. **Remains:** each of these has limits. The next paragraphs show those of refresh and spare bits, and in 2021 patterns were found that the watchers in DDR4 did not notice.' },
      ] },
      '**Rowhammer in numbers.** The authors tested 129 DDR3 modules and found errors in 110 of them. As few as 139,000 activations of a row sufficed. Is that much? A row is refreshed every 64 ms, and a row can be opened about every 55 ns, so within one interval there is room for about 1.16 million activations: more than eight times as many. To be safe by refresh alone, the worst families would have needed it up to 7.8 times as often, at a corresponding cost in time and power.',
      { type: 'formula', tex: 'N = \\frac{T}{t}', inputs: [
        { symbol: 'T', name: 'time between two refreshes', unit: 'ms', min: 4, max: 128, value: 64, step: 1 },
        { symbol: 't', name: 'shortest time between two activations', unit: 'ns', min: 40, max: 500, value: 55, step: 1 },
      ], result: { symbol: 'N', name: 'activations that fit in between', unit: '', of: (v) => (v.T * 1e6) / v.t }, say: (_, n) => `${n > 139000 ? `About ${Math.round(n / 1000).toLocaleString('en-GB')} thousand, ${(n / 139000).toPrecision(2)} times what the weakest tested row could bear.` : 'Fewer than the weakest row in that study of 2014 needed. For newer chips this can still be far too many.'} The threshold differs between chips, and has fallen with newer generations.` },
      'Error correction helps, but only within its limits. Ordinary ECC corrects one wrong bit in a word of 64 and reports two. The same study found words with more than that. Watch the counter of corrected errors on a server: a sudden rise is a warning.',
      '**What the kernel does.** This is how safe indexing looks in C. The bounds check stays, and after it the index itself is forced into range by arithmetic. Arithmetic is not predicted.',
      { type: 'code', language: 'c', title: 'The repair of a bounds check in the style of the Linux kernel (a fragment, not a program)', code: '/* Before: correct, but the core may run ahead with a large index. */\nif (index < count)\n        value = table[index];\n\n/* After: even a wrong guess stays inside the table. */\nif (index < count) {\n        index = array_index_nospec(index, count);\n        value = table[index];\n}', notes: [
        { line: 2, text: 'By the rules of C this is right. The rules say nothing about time.' },
        { line: 7, text: 'The macro computes a mask from the comparison. For an index that is too large, the mask is zero, and so is the index.' },
      ] },
      '**The price** depends on how often a program crosses the line. Changing the page table register costs in the order of a hundred cycles, and it happens at every entry to the kernel and every exit. Suppose a server makes 200,000 system calls a second on one core. That is 200,000 × 2 × 100 = 40 million cycles, or 1% of a 4 GHz core, before counting the misses that follow in the TLB. A program that only calculates pays almost nothing. A database notices.',
      '**Which repairs do I need?** Linux groups them today by the line they defend: program to kernel, program to program, guest to host, guest to guest, and across threads. The documentation says that a machine without programs of strangers may leave some of them out. Make that decision in writing, not by copying a line from a forum.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A cloud provider', body: 'Two customers share one machine. So two threads of a core are not given to different customers at the same time, or the threads are switched off.', to: '/learn/virtual-machines' },
      { title: 'A browser', body: 'Modern browsers put websites into separate processes as far as memory allows, and clocks for scripts were made coarser. A stranger’s code should have nothing worth guessing within reach.', to: '/learn/processes-and-threads' },
      { title: 'A laptop', body: 'Repairs come with the system and with a new UEFI version, which brings microcode. That is one more reason not to skip firmware updates.', to: '/how-things-work/laptop' },
      { title: 'A microcontroller', body: 'Many small cores have no speculation and no cache. For them this lesson hardly matters. Their weak points lie elsewhere.', to: '/learn/embedded-device-security' },
    ] },
    'How do you find out the state of a Linux machine? You read a few files. This command changes nothing. The output is an example: yours depends on processor, microcode and kernel.',
    { type: 'code', language: 'bash', title: 'What does the kernel say about this processor? (example output)', code: 'grep . /sys/devices/system/cpu/vulnerabilities/*\n\n.../mds:Not affected\n.../meltdown:Not affected\n.../spectre_v1:Mitigation: usercopy/swapgs barriers and __user pointer sanitization\n.../spectre_v2:Mitigation: Enhanced / Automatic IBRS; IBPB: conditional; ...', notes: [
      { line: 1, text: 'Each file belongs to one family of flaws. `grep .` prints name and content of all of them.' },
      { line: 3, text: '“Not affected” means one of two things: this design never had the flaw, or it was built after the repair.' },
      { line: 5, text: '“Mitigation” means that a repair is active. It does not say “impossible”.' },
      { line: 6, text: 'Look for the word “Vulnerable”. It is the one that asks for action: updates of kernel, microcode or firmware.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts of a processor and its memory that take part in these flaws: predictor, core, buffers, cache, address translation, DRAM, and above them kernel and hypervisor.',
      nodes: { kernel: ['Kernel', 0, 0, 'code'], hyper: ['Hypervisor', 1, 0, 'code'], predictor: ['Branch predictor', 0, 1, 'logic'], core: ['Core with two threads', 1, 1, 'machines'], buffers: ['Small buffers', 2, 1, 'matter'], mmu: ['Address translation', 0, 2, 'logic'], cache: ['Caches', 1, 2, 'matter'], dram: ['Memory chips', 2, 2, 'matter'] },
      links: ['kernel>predictor: clears', 'hyper>core: shares out', 'predictor>core', 'core<>buffers', 'mmu>core: allows', 'core<>cache', 'cache<>dram'],
      frames: [{ name: 'One processor', from: [0, 1], to: [2, 2] }],
    }, components: [
      { id: 'kernel', name: 'Kernel', purpose: 'Owns the secrets of all, and applies most repairs.', how: 'It changes maps on the way in and out, clears tables, and uses safe indexing where strangers supply a number.', technical: 'At start it reads what the processor reports about itself and chooses the cheapest sufficient repair for each flaw.', inputs: 'System calls', outputs: 'Services', connects: 'All programs', topic: 'user-kernel-space' },
      { id: 'hyper', name: 'Hypervisor', purpose: 'Keeps guests apart.', how: 'It decides whose work shares a core, and clears what one guest left behind before the next one runs.', inputs: 'Guests', outputs: 'Time on a core', connects: 'Hardware and guests', topic: 'virtualization' },
      { id: 'predictor', name: 'Branch predictor', purpose: 'Says where the program will probably go.', how: 'It remembers earlier decisions in small tables.', technical: 'Tables are indexed by parts of addresses and history, so that two programs can meet in one entry. Newer designs mark entries with the privilege level.', inputs: 'Past branches', outputs: 'A guess', connects: 'Core', topic: 'cpu-pipelines', fails: 'Its experience can come from somebody else.' },
      { id: 'core', name: 'Core with two threads', purpose: 'Runs instructions, often two programs at once.', how: 'Two threads share the same units, so that one can work while the other waits.', technical: 'Simultaneous multithreading gains throughput, and shares buffers and first-level cache between two programs.', inputs: 'Instructions', outputs: 'Results', connects: 'Everything here', topic: 'modern-processors' },
      { id: 'buffers', name: 'Small buffers', purpose: 'Hold data for a moment on its way.', how: 'Stores, loads and cache fills pass through them.', technical: 'The kernel overwrites them with an instruction that got this side effect from a microcode update.', inputs: 'Data in passing', outputs: 'The same, a little later', connects: 'Core and cache', topic: 'cache-memory' },
      { id: 'mmu', name: 'Address translation', purpose: 'Decides which memory a program may see.', how: 'It looks up each address in the page tables, with the rights beside it.', technical: 'Page table isolation gives each process two sets: a full one for the kernel and a nearly empty one for the program.', inputs: 'Virtual addresses', outputs: 'Physical addresses, or a fault', connects: 'Core and memory', topic: 'virtual-memory' },
      { id: 'cache', name: 'Caches', purpose: 'Keep what was used lately.', how: 'What is near comes back faster, and this can be measured.', technical: 'A shared last level also joins programs on different cores.', inputs: 'Accesses', outputs: 'Fast copies, and a trace', connects: 'Core and DRAM', topic: 'cache-memory', fails: 'It remembers even what was taken back.' },
      { id: 'dram', name: 'Memory chips', purpose: 'Hold everything that runs.', how: 'Charge in tiny capacitors, refreshed row by row.', technical: 'Defences are spread over refresh rate, tracking of busy rows inside the chip, and error correction in the controller.', inputs: 'Reads and writes', outputs: 'Bits', connects: 'Memory controller', topic: 'ram-rom', fails: 'A neighbour can cause a flipped bit.' },
    ] },
  ],
  system: [
    'All protection above rests on this layer: the walls of the operating system, of virtual machines and of containers. A container shares the kernel, so it has more to share with its neighbours than a virtual machine. A machine of your own has nothing to share.',
    { type: 'mermaid', label: 'From the discovery of a hardware flaw to the repaired machine: researchers, maker, microcode, kernel, distribution, administrator.', caption: 'A repair passes through many hands. The last ones are yours.', code: `flowchart LR
  A["Researchers<br/>report quietly"] --> B["Processor maker"]
  B --> C["Microcode"]
  B --> D["Kernel and compiler"]
  C --> E["UEFI update or<br/>system update"]
  D --> F["System update"]
  E --> G["Your machine,<br/>after a restart"]
  F --> G
  G --> H["Check the state"]` },
    'A small threat model for this layer helps to keep a sense of proportion.',
    { type: 'concepts', items: [
      { name: 'What is worth protecting', body: 'Keys and passwords in memory, and data of other customers.' },
      { name: 'From whom', body: 'Somebody who can already run code on the same machine: another guest, a script in a page, a plug-in. A stranger outside on the network gains very little.' },
      { name: 'What is easier for them', body: 'Almost anything else. A stolen password or an old program is a far shorter way. That is why these flaws are rarely the first thing to repair in a small company.' },
      { name: 'What remains', body: 'New members of the family. They have been found nearly every year since 2018.' },
    ] },
  ],
  security: [
    'Controls in the order in which you would take them. The first two are enough for most people.',
    { type: 'concepts', items: [
      { name: '1. Update everything that carries a repair', body: 'System, browser, UEFI. Microcode often arrives with the system as well.' },
      { name: '2. Check the state', body: 'After the restart, look at what the system reports. An update that is waiting for a restart protects nobody.' },
      { name: '3. Do not share with strangers', body: 'Secrets of high value belong on a machine, or at least on a core, that nobody else uses.' },
      { name: '4. Keep secrets short-lived and small', body: 'A key that lies in a [[secure-element]] or an HSM is not in memory where a trace could betray it.' },
      { name: '5. Use memory with error correction', body: 'In servers, and look at the error counter. Against flipped bits of every origin.' },
      { name: '6. Decide about threads', body: 'Only where strangers share a machine and the processor is affected. Measure what it costs.' },
    ] },
    'One caution. Do not run “test programs” for such flaws from unknown websites. The state files of your system answer the question without any risk.',
    ...technically('For developers: write code that handles keys so that neither branches nor addresses depend on the secret, use libraries that do so already, and keep untrusted code in another process. The compiler can add barriers, but only broad and expensive ones. The lesson on leaks and faults shows the same family from the outside of the chip.'),
  ],
  takeaways: [
    'Meltdown and Spectre do not break the rules of the manual. They use what the manual is silent about: time, traces and neighbours.',
    'Meltdown crosses the line between program and kernel, Spectre makes a victim touch its own secret, Rowhammer changes bits next door.',
    'For each flaw ask: which feature, which wall, which harm, which repair, and what remains?',
    'Repairs cost most where a program often crosses into the kernel, and almost nothing where it only calculates.',
    'The attacker must already run code on your machine. Sharing hardware with strangers is what makes this matter.',
    'Updates of system, browser and firmware are the main defence, followed by a look at the reported state.',
  ],
  check: { questions: [
    ask('promise', 'concept', 'Why can one say that the processors “made no mistake” in Meltdown and Spectre?',
      wrong('Because the flaws were only in software', 'The repairs were partly in software, but the behaviour is one of hardware.'),
      right('Because all official results were correct, and only traces outside the promised state gave something away', 'Registers and memory ended up as the manual says. The cache is not part of that promise.'),
      wrong('Because the results were wrong but nobody noticed', 'The results of the programs were right. That is why ordinary tests found nothing.')),
    ask('wall', 'choice', 'Which wall does Rowhammer cross, compared with Meltdown?',
      right('It can change data next door, while Meltdown only reads', 'So it concerns integrity. A flipped bit in a table of rights can have large effects.'),
      wrong('It reads the kernel faster', 'It reads nothing. It disturbs.'),
      wrong('None, since it only happens in laboratories', 'The study induced errors on ordinary computers with ordinary memory.')),
    ask('sharing', 'scenario', 'A small company runs its own accounting on its own server, with no programs of strangers. A blog advises switching off multithreading at once. What do you think?',
      wrong('Do it, more security is always better', 'It costs speed, and there is nobody on this machine from whom it would protect.'),
      right('Install the updates, and leave the threads as they are', 'Attacks across threads need hostile code on the same core. Here, updates and strong logins bring far more.'),
      wrong('Do nothing at all, since the company is small', 'Updates are still needed, for many other reasons too.')),
    ask('cost', 'practice', 'After the repair, a scientific calculation runs as fast as before, and a database is slower. Why?',
      right('The database enters the kernel very often, and each crossing became more expensive', 'The calculation stays in its own memory for seconds at a time.'),
      wrong('Databases are always repaired less carefully', 'The repair is the same for both. The way they use the kernel differs.'),
      wrong('The calculation is not protected', 'It is. It simply does not cross the line often.')),
    ponder('six', 'concept', 'Describe Meltdown on six points: feature, weakness, boundary, impact, mitigation, what remains.', 'Feature: out-of-order execution, which goes on past an access before its check is finished. Weakness: on affected processors the forbidden value was passed to following instructions before the refusal took effect, and those could leave a trace in the cache. Boundary: between a program and the kernel. Impact: a program without rights could read memory mapped in the kernel, often all physical memory. Mitigation: page table isolation, which takes the kernel out of the program’s map, and corrected hardware in later processors. What remains: older machines without updates, and the cost of changing maps on those that are updated.'),
    ponder('decide', 'practice', 'You rent out virtual machines to customers. Name three decisions that this lesson asks of you, and one sentence of reason for each.', 'First, whether two customers may use the two threads of one core at the same time: I would not allow it, because several flaws leak between threads. Second, which generation of processors I buy: newer ones have several repairs in hardware and lose less speed. Third, how quickly I can move customers to other machines, because microcode needs a restart and a new flaw will come. In addition I would use memory with error correction and watch its counter.'),
  ] },
  related: [
    { label: 'A guess that leaves a trace', to: '/visualizations/speculation-trace', why: 'The walk of this lesson, with switches for the repairs.' },
    { label: 'Rows that disturb each other', to: '/visualizations/rowhammer-rows', why: 'What refresh and spare bits can do.' },
    { label: 'Known flaws', to: '/security/flaws#meltdown', why: 'Each on the same points, with sources and status.' },
    { label: 'Out-of-order execution', to: '/learn/out-of-order-execution', why: 'Why a core runs ahead at all.' },
    { label: 'Virtual memory', to: '/learn/virtual-memory', why: 'The map from which the kernel was removed.' },
    { label: 'Leaks and faults', to: '/learn/side-channels-and-faults', why: 'The same idea, for somebody who holds the chip.' },
  ],
  references: [
    cite('meltdown', 'How Meltdown works, which processors were tested, how fast it read, and why separate page tables stop it.'),
    cite('spectre', 'The two first variants of Spectre, and the discussion of countermeasures.'),
    cite('kernelSpectre', 'The repairs in Linux, and the statement that variant 1 is handled case by case.'),
    cite('intelSpec', 'Data sampling from small buffers, the clearing of them, and the role of multithreading.'),
    cite('pti', 'How page tables are separated, and what it costs.'),
    cite('rowhammerCacm', 'Errors in 110 of 129 modules, 139,000 activations, and the limits of several remedies.'),
    cite('kernelMitigations', 'Repairs grouped by the line that they defend.'),
  ],
} satisfies Lesson
