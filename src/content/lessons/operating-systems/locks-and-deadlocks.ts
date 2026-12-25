import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'locks-and-deadlocks',
  intro: {
    what: 'When several threads work with the same data, they have to take turns. A lock is a simple agreement for that: only one thread at a time may hold it, and only the holder may touch the data.',
    why: 'Without taking turns, two threads can overwrite each other’s work. The result is wrong, but only sometimes, and usually not while you are watching.',
    problem: 'Locks bring a problem of their own. If two threads each hold what the other one needs, both wait for ever. Nothing crashes and nothing is reported. The program just stands still.',
    where: 'In every program with more than one thread: web servers, games, databases, phone apps, and above all in the kernel itself.',
    engineer: 'Mistakes of this kind are among the hardest to find, because they depend on timing. The good news: a few habits prevent nearly all of them, and you can learn to see them in the code before they happen.',
  },
  simple: [
    { type: 'statement', text: 'Two people keep one shopping list on the fridge, and both are in a hurry.' },
    'The list says “eggs: 6”. Anna reads it, goes to the table, and thinks: two more, that makes 8. At the same moment Ben reads it: 6, and three more, that makes 9. Anna writes 8. Ben writes 9. There should be 11 eggs on the list. Two of them have vanished, and nobody has made a mistake that they could have noticed.',
    'That is a **[[race-condition|race]]**. The trouble lies between reading and writing. Whoever comes in between works with an old number.',
    'The cure is a pen on a string. Only one pen exists, and only the person who holds it may read and change the list. Ben has to wait until Anna hangs the pen back. Then he reads 8, and writes 11. That pen is a **lock**. Programmers call it a **[[mutex]]**, short for “mutual exclusion”.',
    'Now a second list, with a second pen. Anna takes the pen of list one, then wants that of list two. Ben has taken the pen of list two, and wants that of list one. Both stand in the kitchen, hold their pen and wait politely. For ever. That is a **[[deadlock]]**.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Concurrency', body: 'Several things are in progress during the same time. One core is enough: it switches between them.' },
      { name: 'Parallelism', body: 'Several things happen at the same instant. That takes several cores.' },
      { name: 'Race condition', body: 'The result depends on who happens to be faster.', term: 'race-condition' },
      { name: 'Critical section', body: 'The lines of code that must not be run by two threads at once. Keep them short.' },
      { name: 'Mutex', body: 'A lock with one key. The thread that locked it has to unlock it.', term: 'mutex' },
      { name: 'Semaphore', body: 'A counter that cannot go below zero. It lets up to n threads through, or signals “something is ready”.', term: 'semaphore' },
      { name: 'Condition variable', body: 'A waiting room that belongs to a lock. A thread sleeps in it until another says that something has changed.' },
      { name: 'Atomic', body: 'An operation that happens completely or not at all. Nobody can see it half done.', term: 'atomic' },
    ] },
    'Races happen with concurrency already. You do not need two cores for them. It is enough that a thread can be interrupted at the wrong moment. With several cores they only become more frequent.',
    'And they need three things at once: data that is **shared**, at least one thread that **changes** it, and no agreement about turns. Take away any one of them and the race is gone. Data that never changes needs no lock, and neither does data that only one thread can see.',
  ],
  inside: [
    'How can a line as short as `tickets++` go wrong? Because the processor does it in three steps: load the number, add one, store it back. Another thread can come in between any two of them.',
    { type: 'code', language: 'text', title: 'How a ticket gets lost', code: 'thread 1             thread 2             tickets in memory\nload   → 41                               41\n                     load   → 41          41\nadd    → 42                               41\n                     add    → 42          41\nstore  42                                 42\n                     store  42            42', notes: [
      { line: 3, text: 'The second thread reads before the first has written. From here on the result is lost.' },
      { line: 7, text: 'Two tickets were sold, and the counter has gone up by one.' },
    ] },
    'We tried it on an ordinary PC: two threads, a million tickets each, without a lock. Four runs counted 1,980,530, then 1,967,898, then 1,977,763, then 1,858,131 tickets. The right answer, 2,000,000, never came up. Your numbers would be different again.',
    { type: 'walk', title: 'Two locks, and silence', diagram: {
      label: 'Thread 1 holds lock A and wants lock B. Thread 2 holds lock B and wants lock A. The arrows form a circle.',
      nodes: { t1: ['Thread 1', 0, 0, 'machines'], a: ['Lock A: account one', 1, 0, 'code'], t2: ['Thread 2', 1, 1, 'machines'], b: ['Lock B: account two', 0, 1, 'code'], order: ['A rule: A before B', 2, 0, 'logic'], fine: ['Both finish', 2, 1, 'logic'] },
      links: ['a>t1: held by', 't1>b: wants', 'b>t2: held by', 't2>a: wants', 'order>fine'],
    }, steps: [
      { title: 'Thread 1 takes A', body: 'It wants to move money from account one to account two. It needs both accounts to itself, and begins with the first.', at: ['t1', 'a'] },
      { title: 'Thread 2 takes B', body: 'It moves money the other way. So it begins with account two. Nothing is wrong yet.', at: ['t2', 'b'] },
      { title: 'Thread 1 wants B', body: 'B is taken. Thread 1 goes to sleep, and keeps A.', at: ['t1', 'b'] },
      { title: 'Thread 2 wants A', body: 'A is taken. Thread 2 goes to sleep, and keeps B. The circle is closed.', technical: 'Four things came together: a lock belongs to one thread only, each thread holds one while waiting for another, no lock can be taken away by force, and the waiting forms a circle. A deadlock needs all four.', at: ['t2', 'a', 't1', 'b'] },
      { title: 'Break the circle', body: 'One rule is enough: whoever needs both takes A first, always. Then thread 2 would have waited for A before taking B, and no circle can form.', technical: 'This is lock ordering. With many locks, give each a rank, or order them by address, and always take them upwards.', at: ['order'] },
      { title: 'Both finish', body: 'One goes first, the other waits a moment. Slower than doing both at once, but it ends.', at: ['fine'] },
    ] },
    'The four conditions are worth remembering, because each of them is a place where you can break the circle: **mutual exclusion**, **hold and wait**, **no taking away**, **circular wait**. The last one is the easiest to prevent.',
  ],
  deep: [
    ...simply(
      'There is a famous picture for this. Five philosophers sit round a table. Between every two of them lies one fork, so there are five. To eat, each needs the fork on the left and the one on the right. If all of them take the left one at the same moment, all of them wait for the right one, and all of them starve.',
      'You can save them in several ways. One philosopher picks up the right fork first, and the circle is broken. Or only four may sit down at once. Or everyone who cannot get the second fork puts the first one back. That last one sounds polite, but has a catch: if all do it in the same rhythm, they pick up and put down for ever, and still nobody eats. That is called a **livelock**.',
      'Locks also cost speed. Whatever happens inside a lock happens one after the other, however many cores you have.',
      { type: 'formula', tex: 'S = \\frac{1}{p + \\frac{1 - p}{n}}', inputs: [
        { symbol: 'p', name: 'part of the work done while holding the lock', unit: '', min: 0.001, max: 0.5, value: 0.1, log: true },
        { symbol: 'n', name: 'cores', unit: '', min: 1, max: 64, value: 8, step: 1 },
      ], result: { symbol: 'S', name: 'how many times faster than one core', unit: '×', of: ({ p, n }) => 1 / (p + (1 - p) / n) }, say: ({ p }) => `Even with endless cores it could never be more than ${(1 / p).toFixed(1)} times faster. Make the locked part shorter before you buy more cores.` },
      { type: 'expand', title: 'Can I leave the lock out if I only read?', text: 'Only if nobody writes at the same time. A reader can otherwise see half a change: a name that has already been replaced, with the old address still beside it. If there are many readers and few writers, there are special locks that let all readers in together, and keep them out only while someone writes.' },
    ),
    ...technically(
      'With a lock, the counter is right every time. The lines between lock and unlock are the critical section:',
      { type: 'code', language: 'c', title: 'Two sellers, one counter', code: 'static long tickets = 0;\nstatic pthread_mutex_t door = PTHREAD_MUTEX_INITIALIZER;\n\nstatic void *sell(void *unused) {\n    (void)unused;\n    for (int i = 0; i < 1000000; i++) {\n        pthread_mutex_lock(&door);\n        tickets++;\n        pthread_mutex_unlock(&door);\n    }\n    return NULL;\n}', notes: [
        { line: 7, text: 'If another thread holds the lock, this one sleeps here until it is free.' },
        { line: 8, text: 'Load, add and store, now without a guest in between.' },
        { line: 9, text: 'Must be reached on every path. A return before this line would lock everybody out.' },
      ] },
      '**How can a lock itself be safe?** Taking it means “look whether it is free, and mark it as mine”, which is two steps again. The processor helps with an atomic instruction that does both in one: test-and-set, or compare-and-swap. While it runs, the core owns the cache line, and no other core can come in between. All locks are built on such an instruction. For a simple counter you can use it directly, and need no lock: declare `static atomic_long tickets`, and write `atomic_fetch_add(&tickets, 1)`.',
      '**Spin or sleep?** A thread that finds the lock taken can try again in a loop. That is a **spinlock**. It is good when the wait is shorter than two context switches and the holder runs on another core. Otherwise it wastes a core. Or the thread can sleep and be woken. Linux combines both: a **futex** is taken in user space with one atomic instruction if it is free, and only a thread that has to wait makes a system call. So an uncontended lock costs some tens of nanoseconds and no trip into the kernel.',
      '**Waiting for a condition** is different from waiting for a lock. A thread that takes work from a queue has to sleep while the queue is empty, and it must not keep the lock while it sleeps:',
      { type: 'code', language: 'c', title: 'Sleep until there is work', code: 'void put(void) {\n    pthread_mutex_lock(&door);\n    waiting++;\n    pthread_cond_signal(&not_empty);\n    pthread_mutex_unlock(&door);\n}\n\nvoid take(void) {\n    pthread_mutex_lock(&door);\n    while (waiting == 0)\n        pthread_cond_wait(&not_empty, &door);\n    waiting--;\n    pthread_mutex_unlock(&door);\n}', notes: [
        { line: 4, text: 'Wakes one thread that sleeps, if there is one.' },
        { line: 10, text: '“while”, not “if”. Another thread may have taken the item before this one got the lock back.' },
        { line: 11, text: 'Releases the lock and falls asleep in one step, and takes the lock again before it returns.' },
      ] },
      '**Finding them.** A study of four large open programs looked at 105 concurrency bugs: 31 were deadlocks, and most of the others were steps that should have been atomic or an order that nobody had enforced. Tools help. ThreadSanitizer watches a running program and reports accesses that no lock protects. The Linux kernel has lockdep, which learns the order in which locks are taken and complains about a possible circle, even if it has never closed. A deadlock that has happened is easy to diagnose: list what every thread is waiting for, and look for the circle.',
      '**Living without them.** The safest lock is the one you do not need. Give each thread its own data and add up at the end. Pass messages through a queue. Or make data that is never changed, only replaced.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'The last seat on a plane', body: 'Two people book it at the same second. The database locks the row, or checks at the end whether somebody was quicker. One of them gets an apology.' },
      { title: 'A game that freezes', body: 'Picture and sound threads wait for each other. No error, no crash, only a still picture. A classic deadlock.' },
      { title: 'A microcontroller', body: 'Here the second “thread” is an interrupt. The lock is replaced by switching interrupts off for a moment.', to: '/learn/registers-and-volatile' },
      { title: 'A crossroads', body: 'Four cars from four sides, each waits for the one on the right. All four conditions are met. That is why there are traffic lights, or a wave of the hand.' },
      { title: 'A server with one big lock', body: 'Early Linux allowed only one core into the kernel at a time. Cutting that one lock into thousands of small ones took more than ten years.', to: '/how-things-work/rack-server' },
    ] },
  ],
  parts: [
    'Seven tools for taking turns. They are not rivals. Each fits one kind of waiting.',
    { type: 'explorer', diagram: {
      label: 'Tools for synchronisation around shared data: atomic instruction, mutex, spinlock, reader-writer lock, semaphore, condition variable and message queue.',
      nodes: { atomic: ['Atomic instruction', 1, 0, 'logic'], mutex: ['Mutex', 0, 1, 'code'], spin: ['Spinlock', 2, 1, 'code'], rw: ['Reader-writer lock', 0, 0, 'code'], data: ['Shared data', 1, 1, 'connection'], sem: ['Semaphore', 2, 0, 'code'], cond: ['Condition variable', 0, 2, 'code'], queue: ['Message queue', 2, 2, 'connection'] },
      links: ['atomic>data', 'mutex>data', 'spin>data', 'rw>mutex: built from', 'cond>mutex: needs', 'sem>spin: built from', 'queue>cond: waits in'],
    }, components: [
      { id: 'data', name: 'Shared data', purpose: 'The reason for all of it.', how: 'Write down for each piece of shared data which lock protects it. A comment of one line saves days.', inputs: 'Changes', outputs: 'Reads', connects: 'Every tool here', topic: 'synchronization' },
      { id: 'atomic', name: 'Atomic instruction', purpose: 'One number, changed in one step.', how: 'Add, exchange, or “replace if it is still the old value”. No waiting, no kernel.', technical: 'On x86 a locked instruction such as `lock xadd`. ARM64 and RISC-V have atomic instructions, or a pair of load-reserved and store-conditional.', inputs: 'An address and a value', outputs: 'The old value', connects: 'All locks are built from it', common: 'Counters, flags', topic: 'multicore-systems' },
      { id: 'mutex', name: 'Mutex', purpose: 'One thread at a time.', how: 'Lock, do something short, unlock. Whoever has to wait sleeps.', inputs: 'lock', outputs: 'The right to go on', connects: 'The scheduler, when somebody waits', common: 'The first choice in nearly every case', topic: 'synchronization' },
      { id: 'spin', name: 'Spinlock', purpose: 'Very short waits between cores.', how: 'The waiting core tries again and again. Used inside kernels, where sleeping is not always allowed.', inputs: 'lock', outputs: 'The right to go on', connects: 'Interrupt handling', common: 'Held for microseconds at most', topic: 'interrupt-handling' },
      { id: 'rw', name: 'Reader-writer lock', purpose: 'Many readers, few writers.', how: 'All readers may enter together. A writer waits until they are gone, and keeps others out.', inputs: 'Read or write', outputs: 'The right to go on', connects: 'Built from a mutex and a counter', common: 'Settings, tables that rarely change', topic: 'synchronization' },
      { id: 'sem', name: 'Semaphore', purpose: 'Counts places or signals.', how: 'Taking lowers the counter and waits at zero. Giving raises it. Unlike with a mutex, another thread may give.', inputs: 'take, give', outputs: 'The right to go on', connects: 'A counter, guarded by a short spinlock', common: 'Ten connections for a hundred users', topic: 'synchronization' },
      { id: 'cond', name: 'Condition variable', purpose: 'Sleep until something has changed.', how: 'Always used with a mutex and in a loop that checks again.', inputs: 'wait, signal', outputs: 'A wake-up', connects: 'A mutex', common: 'Work queues', topic: 'synchronization' },
      { id: 'queue', name: 'Message queue', purpose: 'Hand data over instead of sharing it.', how: 'The lock is hidden inside. After sending, the sender does not touch the data any more.', inputs: 'Messages', outputs: 'The same messages, in order', connects: 'Two or more threads', common: 'Often the simplest design of all', topic: 'process-management' },
    ] },
  ],
  system: [
    'Locks sit between the scheduler and the hardware. The atomic instruction comes from the processor, and the caches make sure that all cores see it. Sleeping and waking is the work of the scheduler. And a thread that holds a lock can be taken off its core like any other. Then everyone who needs the lock waits for a thread that is not even running.',
    { type: 'mermaid', label: 'A sequence of two threads and a lock: the first takes it, the second sleeps, the first releases it, and the second continues.', caption: 'If the lock is free, all of this happens without the kernel. Only waiting needs its help.', code: 'sequenceDiagram\n  participant A as Thread 1\n  participant L as Lock\n  participant B as Thread 2\n  A->>L: lock: free, mine now\n  B->>L: lock: taken\n  Note over B: sleeps, uses no processor\n  A->>L: unlock\n  L-->>B: wake up\n  B->>L: lock: mine now' },
    'Starvation belongs here too. If a lock is always handed to whoever asks at the right moment, an unlucky thread can wait very long without any deadlock. Fair locks keep a queue. They are a little slower, and nobody is forgotten.',
  ],
  security: [
    'A race is not only a source of wrong numbers. It can also be a gap in a wall. The typical pattern: a program checks something, and uses it a moment later. In between, someone else changes it.',
    { type: 'concepts', items: [
      { name: 'Check, then use', body: 'A program with high rights checks whether you may read a file, then opens it by name. If the name points to another file in between, the check was worthless.' },
      { name: 'Do it in one step', body: 'Open the file first, then check what you have opened. Or ask the kernel to create a file “only if it does not exist”, in one call.' },
      { name: 'Do not trust a pause', body: 'Waiting a little longer never repairs a race. It only makes it rarer, and harder to find.' },
    ] },
    ...technically('The pattern has a name: time of check to time of use, or TOCTOU. Work with descriptors instead of names, because a descriptor keeps pointing at the same file: `openat`, `fstat`, `O_CREAT | O_EXCL`, `O_NOFOLLOW`. In a kernel, copy arguments from user space once and check the copy, because another thread of the same program can change the original between your check and your use.'),
  ],
  takeaways: [
    'Changing a shared number takes several steps, and another thread can come in between.',
    'A lock lets one thread at a time into the critical section. Keep that section short.',
    'A deadlock needs four conditions at once. A fixed order for taking locks removes the easiest one.',
    'Wait for a condition in a loop, and never hold a lock while you sleep for something else.',
    'The best protection is to share less: own data, messages, or data that never changes.',
  ],
  check: { questions: [
    ask('needs-lock', 'choice', 'Which of these needs a lock?',
      wrong('Several threads read a table that never changes', 'Nobody writes, so nobody can see half a change.'),
      right('Several threads add entries to the same list', 'Shared, changed, and without an agreement about turns: all three ingredients of a race.'),
      wrong('Each thread counts in a variable of its own', 'Nothing is shared. Only adding up at the end needs care.')),
    ask('one-core', 'concept', 'Can a race happen on a computer with a single core?',
      right('Yes, because a thread can be interrupted between two instructions', 'Concurrency is enough. The other thread runs in the gap.'),
      wrong('No, because only one thing happens at a time', 'One instruction at a time, yes. But adding one to a number in memory often takes three.'),
      wrong('Only if the core is very slow', 'Speed changes how often it happens, not whether it can.')),
    ask('order', 'scenario', 'A program with two locks hangs about once a week. One function takes lock A and then B, another takes B and then A. What do you change?',
      wrong('Add a pause before the second lock', 'The gap in time moves, and the circle can still close. It would hang once a month.'),
      wrong('Add a third lock for each function', 'Two different new locks change nothing about the order of A and B.'),
      right('Let both functions take A before B', 'With one fixed order there can be no circle, so this deadlock is impossible, not only rare.')),
    ponder('four', 'concept', 'Four cars stand at a crossroads without signs, and each waits for the one on its right. Name the four conditions of a deadlock in this picture, and one way out for each.', 'Mutual exclusion: only one car fits into each part of the crossing. A bridge would remove it. Hold and wait: every car stands in its place while it waits for the next one. Reserving the whole crossing before entering would help. No taking away: nobody can push a car back. A police officer who sends one back breaks that. Circular wait: each waits for the next one round. A rule such as “the northern car goes first” breaks the circle, just as a fixed order does with locks.'),
    ponder('find', 'practice', 'Look at the drawing of a race condition, and move the interrupt to every possible place. In how many places is a count lost?', 'Only between the load and the store. If the other side runs before the load, the new value is read. If it runs after the store, the new value has already been kept. The dangerous window is two gaps wide: after the load and after the add. That is so narrow that a test can pass a thousand times. Which is why races are found by thinking and by tools, and seldom by trying.'),
  ] },
  related: [
    { label: 'A race condition', to: '/visualizations/race-condition', why: 'Three instructions, and the gap between them.' },
    { label: 'Two cores, one number', to: '/visualizations/cache-coherence', why: 'What an atomic instruction needs from the caches.' },
    { label: 'A lock in the way', to: '/visualizations/rtos-scheduler', why: 'How a lock can turn priorities upside down.' },
    { label: 'Processes and threads', to: '/learn/processes-and-threads', why: 'What threads share in the first place.' },
  ],
  references: [
    cite('ostepThreads', 'How a counter loses updates, instruction by instruction.'),
    cite('ostepLocks', 'Building locks from atomic instructions, spinning and sleeping.'),
    cite('ostepBugs', 'The study of 105 bugs, the four conditions, and lock ordering.'),
    cite('manFutex', 'A lock that needs the kernel only when somebody waits.'),
    cite('kernelLocks', 'Which locks may sleep in the Linux kernel, and which may not.'),
    cite('kernelBarriers', 'What cores may see of each other’s writes, and in which order.'),
  ],
} satisfies Lesson
