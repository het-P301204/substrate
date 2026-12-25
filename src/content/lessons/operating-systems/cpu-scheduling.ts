import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'cpu-scheduling',
  intro: {
    what: 'Scheduling is the decision about which thread uses a processor core next, and for how long. The part of the kernel that decides is the scheduler. It does so thousands of times a second.',
    why: 'There are nearly always more threads that want to run than cores to run them. Somebody has to say who goes first. The order changes nothing about the amount of work, but everything about how long people wait.',
    problem: 'There is no order that pleases everyone. A video needs a little time, but on time. A calculation needs a lot, and does not care when. If you serve one well, the other waits longer. A scheduler has to guess who is who.',
    where: 'In every operating system, from the four tasks in a thermostat to the thousands of threads on a server. The same rules turn up in printers, elevators, hospitals and supermarkets.',
    engineer: 'When a system feels slow although the processor is not busy, or when one job starves another, the answer is often in the scheduling. With the few rules of this lesson you can predict what a system will do, and set priorities that help.',
  },
  simple: [
    { type: 'statement', text: 'One counter is open, and four people stand in front of it.' },
    'The first has a cart full of things. The second wants to buy a newspaper. Who should be served first? The obvious rule says: whoever came first. It is simple and it feels fair. But the newspaper takes ten seconds, and its buyer now waits for ten minutes.',
    'If the short ones went first, the average wait would drop a lot. The person with the full cart hardly loses anything. But imagine that people with newspapers keep coming all day. Then the full cart never gets its turn. It **starves**.',
    'A third idea: serve everyone for one minute, then send them to the back of the queue. Now everybody makes progress, and the newspaper is done quickly. But the cashier spends time on changing over, and long jobs finish later than before.',
    'A processor core is such a counter, and the threads are the customers. There is one important difference. The cashier sees the carts. The [[scheduler]] usually does **not know** how much work a thread has. It can only look at how the thread behaved so far, and hope that it goes on in the same way.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Ready', body: 'A thread that could run at once if it had a core. Only such threads are considered. Threads that wait for something are not in the queue.' },
      { name: 'Time slice', body: 'The longest time a thread may run before others get a chance. Typically a few milliseconds.' },
      { name: 'Preemptive', body: 'The system can take the core away. A timer interrupts, and the kernel decides again.' },
      { name: 'Cooperative', body: 'A thread keeps the core until it gives it up by itself. Simple, but one greedy thread blocks all others.' },
      { name: 'Priority', body: 'A number that says how important a thread is.' },
      { name: 'Starvation', body: 'A thread is ready, but others are always preferred, so that it never runs.' },
    ] },
    'Three measures tell how good a schedule is. **Waiting time**: how long a job stood in the queue. **Turnaround time**: from its arrival to its end. **Response time**: from its arrival to the first moment it ran. For a calculation overnight, turnaround matters. For a key press, only response does.',
    'All systems that people sit in front of are preemptive today. In the 1980s and early 1990s many were cooperative, and a single hung program could freeze the whole screen. You still find the idea inside programs, where small tasks hand over to one another by agreement.',
  ],
  inside: [
    'Let us serve four jobs with one core, by four different rules. They do not arrive together. Times are in milliseconds.',
    { type: 'concepts', items: [
      { name: 'A arrives at 0, needs 7', body: 'The full cart.' },
      { name: 'B arrives at 1, needs 2', body: 'A short errand.' },
      { name: 'C arrives at 2, needs 4', body: 'Something in between.' },
      { name: 'D arrives at 3, needs 1', body: 'The newspaper.' },
    ] },
    { type: 'code', language: 'text', title: 'Who runs in each millisecond', code: 'time             0         1\n                 01234567890123    average wait\nfirst come       AAAAAAABBCCCCD    5.75\nshortest first   AAAAAAADBBCCCC    4.75\nleast remaining  ABBDCCCCAAAAAA    2.25\nround robin, 2   AABBCCAADCCAAA    4.5', notes: [
      { line: 3, text: 'D needs 1 millisecond and waits for 10. This is called the convoy effect.' },
      { line: 4, text: 'When A ends, the shortest job goes next. But A could not be interrupted, so the start is the same.' },
      { line: 5, text: 'As soon as someone with less work left arrives, they take over. A waits longest, but the average is by far the best.' },
      { line: 6, text: 'Two milliseconds for each in turn. Everyone gets started early, and A finishes last.' },
    ] },
    'Follow line five yourself, because it shows the idea of taking the core away:',
    { type: 'walk', title: 'Least remaining time first', diagram: {
      label: 'Jobs arrive in a ready queue. The scheduler compares the remaining work and gives the core to the smallest. A running job can be sent back to the queue.',
      nodes: { arrive: ['Jobs arrive', 0, 0, 'machines'], ready: ['Ready queue', 1, 0, 'code'], pick: ['Scheduler', 2, 0, 'code'], core: ['Core', 2, 1, 'logic'], timer: ['Clock', 3, 0, 'matter'], done: ['Finished', 3, 1, 'machines'], wait: ['Waiting for a device', 1, 1, 'connection'] },
      links: ['arrive>ready', 'ready>pick', 'pick>core: chosen', 'core>ready: taken away', 'timer>pick', 'core>done', 'core>wait', 'wait>ready'],
    }, steps: [
      { title: '0 ms: only A is there', body: 'So A runs. There is nothing to decide.', at: ['arrive', 'ready', 'pick', 'core'] },
      { title: '1 ms: B arrives', body: 'A still needs 6, B needs only 2. A goes back into the queue, and B runs.', technical: 'An arrival is one of the moments at which a scheduler decides again. The others are: a thread ends, a thread begins to wait, the time slice is over.', at: ['ready', 'pick', 'core'] },
      { title: '2 ms: C arrives', body: 'B has 1 left, C needs 4. B stays.', at: ['ready', 'core'] },
      { title: '3 ms: B is done, D arrives', body: 'D needs 1, C 4, A 6. D runs, and is finished right away.', at: ['pick', 'core', 'done'] },
      { title: '4 ms: C, and then A', body: 'C needs 4 and A 6, so C goes first. From 8 to 14, A finally has the core for itself.', at: ['ready', 'core', 'done'] },
      { title: 'What it cost', body: 'The waits are 7, 0, 2 and 0. The average is 2.25 milliseconds. A paid for the others.', technical: 'For a set of jobs that is known, no rule gives a shorter average wait. The catch is in the condition: somebody must know the remaining times.', at: ['done'] },
    ] },
  ],
  deep: [
    ...simply(
      'How can a system favour short jobs if it does not know which ones are short? It watches. A program that you type into runs for a moment and then waits for the next key. A calculation always uses up its whole slice. So the rule is: whoever has just waited gets a turn soon. Whoever has used a lot of time moves back.',
      'That simple trick makes a computer feel quick. The text editor needs almost no time, so it is always near the front when you press a key. The video export behind it takes everything that is left.',
      'And starvation? Two cures are common. A thread that has waited very long gets a higher priority, a little more each second. That is called **ageing**. Or everyone gets a guaranteed share, however small.',
      { type: 'formula', tex: 'share = \\frac{w}{w + W}', inputs: [
        { symbol: 'w', name: 'weight of your thread', unit: '', min: 1, max: 100, value: 10, log: true },
        { symbol: 'W', name: 'weights of all other busy threads', unit: '', min: 1, max: 1000, value: 90, log: true },
      ], result: { symbol: 'share', name: 'part of one core', unit: '', of: ({ w, W }) => w / (w + W) }, say: (_, x) => `${(x * 100).toFixed(x < 0.02 ? 1 : 0)}% of the core. Never zero, so nobody starves, but a small weight can mean a long wait.` },
      { type: 'expand', title: 'What does “100% processor” mean? Is that bad?', text: 'It only means that somebody always has something to do. While you export a video, that is exactly what you want. It becomes a problem when things you care about have to wait. So look at how the computer feels, and at who is using the time, not at the number alone.' },
    ),
    ...technically(
      '**Priority scheduling** always runs the most important ready thread. With the priorities B, D, A, C, highest first, our jobs run as `ABBDAAAAAACCCC`, with an average wait of 2.75. C has to wait 8 milliseconds before it gets the core at all. If important work kept arriving, it would wait for ever, unless its priority rises with time. Another trap, priority inversion, has its place in the lesson on real-time tasks.',
      '**Multi-level feedback queues** find out by themselves who is who. There are several queues, from high to low priority. A new thread starts at the top. If it uses up its allowance there, it moves down one. If it gives up the core before that, it stays. From time to time everyone is lifted to the top again, so that nobody starves and a thread that changes its behaviour gets a new chance. The rules are short, and you can write them down in a dozen lines. Here is the core of round robin, the building block of all of them:',
      { type: 'code', language: 'python', title: 'Round robin in twenty lines', code: 'from collections import deque\n\ndef round_robin(jobs, slice_):\n    queue, coming, t, order = deque(), deque(sorted(jobs, key=lambda j: j[1])), 0, ""\n    def admit():\n        while coming and coming[0][1] <= t:\n            name, _, work = coming.popleft()\n            queue.append([name, work])\n    while queue or coming:\n        admit()\n        if not queue:\n            t += 1\n            continue\n        job = queue.popleft()\n        for _ in range(min(slice_, job[1])):\n            order += job[0]; job[1] -= 1; t += 1\n            admit()\n        if job[1]:\n            queue.append(job)\n    return order\n\nprint(round_robin([("A", 0, 7), ("B", 1, 2), ("C", 2, 4), ("D", 3, 1)], 2))', notes: [
        { line: 6, text: 'Everyone who has arrived by now joins the end of the queue.' },
        { line: 15, text: 'At most one slice, or less if the job is finished earlier.' },
        { line: 18, text: 'Not finished: back to the end. Newcomers who arrived during the slice are already in front.' },
        { line: 22, text: 'Prints the last row of the table above.' },
      ] },
      '**Linux** aims at fair shares. For each thread it keeps a virtual run time that grows more slowly for heavier weights. The current rule is called EEVDF, for “earliest eligible virtual deadline first”. A thread that has had less than its share is owed time, and only such threads are eligible. Among them, the one with the earliest virtual deadline runs, and the deadline is earlier for threads that ask for short slices. So a thread that needs little, but soon, can say so. The weight is set with the “nice” value: from −20 for the greediest to 19 for the most polite.',
      '**Windows** has 32 priorities, from 0 to 31. The highest ready thread runs, and threads of equal priority take turns. The system changes priorities by itself within limits: a thread gets a boost when its window comes to the front or when what it waited for arrives, and loses it again as it runs. Microsoft warns against the real-time class for ordinary programs, because it can interrupt the threads that handle mouse, keyboard and disk.',
      '**Many cores.** Each core usually has a queue of its own, so that they do not fight over one list. A balancer moves threads when some cores are idle and others overloaded. Moving has a price, because the new core’s caches are cold. On processors with fast and economical cores there is one more question: not only when, but where. A thread in the wrong place costs time or battery.',
      'How long should a slice be? Long compared with the cost of a switch, short compared with what a person notices. With n busy threads and a slice s, the last one waits about (n − 1)·s. At 10 threads and 4 milliseconds that is 36 milliseconds, just below what you would feel.',
    ),
    { type: 'table', id: 'scheduling-rules' },
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Music while you work', body: 'The player needs perhaps one percent of a core, but it must have it every few milliseconds. A good scheduler gives it a turn at once, and you hear no gap.', to: '/how-things-work/laptop' },
      { title: 'A phone in your pocket', body: 'Threads of apps in the background get only the economical cores and a small share, however much they want.', to: '/how-things-work/smartphone' },
      { title: 'A server with many customers', body: 'Shares are set for groups, not for single threads. A customer with a thousand threads gets no more than one with ten.', to: '/how-things-work/rack-server' },
      { title: 'A machine with deadlines', body: 'A motor controller cannot live with “usually soon”. It uses fixed priorities, and somebody has calculated that every deadline is met.', to: '/learn/rtos-tasks' },
      { title: 'A hospital', body: 'The emergency room uses priorities with preemption, and ageing too: whoever waits very long is looked at again.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The parts of a scheduler: timer, ready queues, policy, dispatcher, balancer, and the cores.',
      nodes: { timer: ['Timer', 0, 0, 'matter'], wake: ['Wake-ups', 0, 1, 'connection'], queue: ['Ready queue', 1, 1, 'code'], policy: ['Rule', 1, 0, 'code'], dispatch: ['Dispatcher', 2, 0, 'code'], core: ['Core', 3, 0, 'logic'], balance: ['Balancer', 2, 1, 'code'], other: ['Queue of another core', 3, 1, 'code'] },
      links: ['timer>policy: decide again', 'wake>queue', 'queue<>policy', 'policy>dispatch: this one', 'dispatch>core', 'queue<>balance', 'balance<>other'],
    }, components: [
      { id: 'timer', name: 'Timer', purpose: 'Takes the core back.', how: 'It interrupts at regular moments, or exactly when a slice ends. Without it the system would depend on the good will of every program.', technical: 'Modern kernels stop the regular tick on idle cores to save energy.', inputs: 'A moment set by the kernel', outputs: 'An interrupt', connects: 'The rule', common: '100 to 1,000 times a second in Linux, depending on how it was built', topic: 'timers-interrupts' },
      { id: 'wake', name: 'Wake-ups', purpose: 'Bring back threads that waited.', how: 'When a key is pressed or a packet arrives, the thread that waited for it becomes ready.', inputs: 'Interrupts, released locks', outputs: 'A ready thread', connects: 'The ready queue', topic: 'interrupt-handling' },
      { id: 'queue', name: 'Ready queue', purpose: 'Holds all who could run now.', how: 'Usually one for each core. Its length is the simplest sign of overload.', technical: 'In Linux a balanced tree ordered by virtual deadline, so that the next one is found quickly even among thousands.', inputs: 'Ready threads', outputs: 'Candidates', connects: 'Rule and balancer', common: 'Shown as “load” or “run queue” in tools', topic: 'cpu-scheduling' },
      { id: 'policy', name: 'The rule', purpose: 'Chooses.', how: 'By time of arrival, priority, share or deadline. This is the only part that differs much between systems.', inputs: 'Candidates and their history', outputs: 'One thread', connects: 'Queue and dispatcher', common: 'EEVDF in Linux, priorities in Windows', topic: 'cpu-scheduling' },
      { id: 'dispatch', name: 'Dispatcher', purpose: 'Carries out the change.', how: 'It performs the context switch: old registers out, new registers in.', inputs: 'The chosen thread', outputs: 'A running thread', connects: 'The core', common: 'Around a microsecond', topic: 'process-management' },
      { id: 'core', name: 'Core', purpose: 'Runs one thread at a time.', how: 'With simultaneous multithreading it looks like two cores to the scheduler, although they share most of the machinery.', inputs: 'One thread', outputs: 'Work done', connects: 'Dispatcher', topic: 'cpu-architecture' },
      { id: 'balance', name: 'Balancer', purpose: 'Spreads the work.', how: 'It compares the queues now and then, and moves a thread from a long one to a short one.', inputs: 'Lengths of the queues', outputs: 'Moved threads', connects: 'All queues', common: 'Prefers cores that share a cache', topic: 'multicore-systems' },
      { id: 'other', name: 'Queue of another core', purpose: 'The same again.', how: 'Every core looks after itself most of the time, which avoids a lock that all would fight over.', inputs: 'Its own ready threads', outputs: 'Work for its core', connects: 'The balancer', topic: 'multicore-systems' },
    ] },
  ],
  system: [
    'The scheduler is the heart of [[process|process management]], but it depends on others. Without the timer interrupt it could never take a core back. Without the context switch it could not change over. And it is called by almost everything: each time a thread waits for a file, a lock or a packet, somebody else has to be chosen.',
    { type: 'mermaid', label: 'A flowchart of the moments at which a scheduler decides, and what it does next.', caption: 'If nobody is ready, the idle thread runs. Its only job is to put the core to sleep.', code: 'flowchart TB\n  T["Slice is over"] --> S{"Anyone ready?"}\n  W["Running thread waits or ends"] --> S\n  N["A more important thread wakes"] --> S\n  S -->|yes| P["Apply the rule,<br/>pick one"]\n  S -->|no| I["Idle thread:<br/>let the core sleep"]\n  P --> C["Context switch"]' },
    'Not only processors are scheduled. The same questions arise for requests to a drive, for packets on a wire and for jobs in a data centre, and the same rules come back with small changes.',
  ],
  security: [
    'Time on a processor is something that can be taken away from others. A program that starts itself over and over, by mistake or on purpose, can make a machine useless without breaking a single rule about files.',
    { type: 'concepts', items: [
      { name: 'Limits', body: 'Systems can cap how many processes a user may start, and how much time a group may use. On anything that several people share, these limits should be set.' },
      { name: 'High priority is a right', body: 'Raising your own priority needs special permission, because it takes time from others. Lowering it is always allowed.' },
      { name: 'Timing tells', body: 'Two programs on one core can notice each other’s work by how long their own takes. Where secrets matter, they are kept on separate cores.' },
    ] },
    ...technically('On Linux, control groups give a group of processes a weight (`cpu.weight`) or a hard ceiling (`cpu.max`). The ceiling contains a runaway service even when the machine is otherwise idle. For the last point, Linux offers core scheduling: only threads that trust each other may share the two halves of one core at the same time.'),
  ],
  takeaways: [
    'Scheduling decides who runs next. It changes waiting times, not the amount of work.',
    'First come, first served is simple, but one long job makes everyone wait.',
    'Favouring the shortest remaining work gives the lowest average wait, and can starve long jobs.',
    'Taking turns gives quick first answers. The slice must be long compared with the cost of a switch.',
    'Real systems watch behaviour, mix the rules, and make sure that everybody gets at least a little.',
  ],
  check: { questions: [
    ask('convoy', 'choice', 'Three jobs of 10, 1 and 1 milliseconds arrive together, in this order. How long is the average wait with first come, first served?',
      right('7 milliseconds', 'The waits are 0, 10 and 11, and 21 ÷ 3 is 7. With the short ones first it would be (0 + 1 + 2) ÷ 3, which is 1.'),
      wrong('4 milliseconds', 'That is the average length of the jobs, not their wait.'),
      wrong('1 millisecond', 'That is what you get if the two short ones go first.')),
    ask('preempt', 'concept', 'What does a preemptive system need that a cooperative one does without?',
      wrong('More than one core', 'Both work on a single core. Preemption was invented for exactly that case.'),
      right('A timer that interrupts the running program', 'Only an interrupt gives the kernel the core back while a program does not want to give it up.'),
      wrong('Programs that ask politely for a break', 'That is the cooperative way.')),
    ask('slow-ui', 'scenario', 'Since a backup runs, your computer reacts sluggishly to typing. The backup may take all night. What is the best measure?',
      wrong('Give the text editor the highest real-time priority', 'It can then block mouse, keyboard and disk. That makes things worse.'),
      right('Lower the priority of the backup', 'It then uses only what is left. The whole night is long enough, and typing gets its turn at once.'),
      wrong('Make the time slices ten times longer', 'Then the editor waits even longer behind the backup.')),
    ponder('worst', 'concept', 'For which list of jobs is round robin a bad choice?', 'For several jobs of the same length that all matter only when they are finished. Suppose three jobs need 10 milliseconds each. One after the other, they end at 10, 20 and 30, on average 20. In turns of 1 millisecond, all three end between 28 and 30, on average 29. Nobody has gained anything, and the switching costs time on top. Taking turns helps those who need an early answer, not those who need the end.'),
    ponder('by-hand', 'practice', 'Take the four jobs from this lesson and work out round robin with a slice of 1 on paper. Then open the drawing and compare.', 'If a newcomer joins the queue before the job that has just been interrupted, the order is `ABACBDACACACAA`. The waits are 7, 2, 6 and 2, on average 4.25, a little better than with a slice of 2. But the core changes hands 12 times instead of 6. If you got another order, check that rule about newcomers: books and systems handle it differently.'),
  ] },
  related: [
    { label: 'Who runs next?', to: '/visualizations/process-scheduling', why: 'Set your own jobs and compare five rules.' },
    { label: 'Schedule four jobs', to: '/systems/projects/scheduling-by-hand', why: 'Predict first, then check.' },
    { label: 'A small scheduler', to: '/systems/projects/tiny-scheduler', why: 'Build one, with priorities and a cure for starvation.' },
    { label: 'Tasks and deadlines', to: '/learn/rtos-tasks', why: 'Scheduling when late means wrong.' },
  ],
  references: [
    cite('ostepScheduling', 'The rules, turnaround and response time, and the convoy effect.'),
    cite('ostepFeedback', 'Feedback queues, starvation and the regular boost.'),
    cite('kernelEevdf', 'How Linux chooses today.'),
    cite('msScheduling', 'Priorities in Windows, and the warning about the real-time class.'),
    cite('kernelCgroup', 'Weights and ceilings for groups of processes.'),
    cite('kernelCoreSched', 'Keeping threads apart that do not trust each other.'),
  ],
} satisfies Lesson
