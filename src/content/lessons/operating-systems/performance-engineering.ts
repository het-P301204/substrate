import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'performance-engineering',
  intro: {
    what: 'Performance engineering is the craft of finding out why a system is as fast as it is, and changing the one thing that holds it back.',
    why: 'Nearly every slow computer is waiting. It waits for a drive, for memory, for a network, for another program. Making a part faster that nobody is waiting for changes nothing.',
    problem: 'Our guesses about speed are usually wrong. A new processor is bought, and the program still takes as long as before, because the time went somewhere else.',
    where: 'In web services, games, databases, phones and factories. Also on your desk, whenever you ask yourself whether more memory would help.',
    engineer: 'A measured answer saves money and weeks of work. The method is the same for a watch and for a data centre: measure, find the narrow place, change one thing, and measure again.',
  },
  simple: [
    { type: 'statement', text: 'A supermarket has ten aisles full of goods, and one open till. Everybody is waiting at the till.' },
    'The manager could make the aisles wider or let the shelf fillers run. The queue would stay as long as it is. Only one thing helps: open a second till, or make this one quicker. In every system there is one such place. It is called the **bottleneck**.',
    'If the second till opens, the queue is gone, and suddenly people are waiting at the cheese counter. That is no failure. The bottleneck has **moved**, and the whole shop has become faster. Then you decide whether it is fast enough.',
    'Notice something else about the till. When half of the time nobody is there, a customer hardly ever waits. When the cashier is busy **almost all** the time, the queue becomes long very quickly, although the till can still just manage it. Computers behave in the same way. A drive that is busy 95% of the time is not “nearly full”. It is a place where everybody waits.',
    'So before you change anything, do what a good manager does: stand in the shop for five minutes and look where people are standing.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Latency', body: 'How long **one** thing takes, from asking to receiving. For example 80 microseconds for a read.', term: 'latency' },
      { name: 'Throughput', body: 'How **much** gets done in a time: requests per second, megabytes per second.' },
      { name: 'Utilisation', body: 'The share of time in which a part was busy.' },
      { name: 'Saturation', body: 'Work that has to wait, because the part is busy. In short: the length of the queue.' },
      { name: 'Bottleneck', body: 'The part that everything else waits for. It decides the speed of the whole.' },
      { name: 'Contention', body: 'Several want the same thing at the same time: a core, a lock, a drive.' },
    ] },
    'Latency and throughput are not the same, and often pull in opposite directions. A lorry full of drives moves more data per day than any cable, and the first byte arrives tomorrow. If you collect a hundred small writes and send them together, the throughput rises, and the first one waits longer.',
    { type: 'note', title: 'Always say which of the two', text: '“Twice as fast” may mean that one answer takes half the time, or that twice as many are possible at once. For you at the screen, latency counts. For the owner of the server, it is often throughput.' },
  ],
  inside: [
    'Where does the time of **one** request go? Follow a page that takes 800 milliseconds to appear.',
    { type: 'walk', title: 'Eight hundred milliseconds, taken apart', diagram: {
      label: 'A browser, the network, a waiting queue, the processor of a server, its memory cache and its drive.',
      nodes: { browser: ['Browser', 0, 0, 'machines'], net: ['Network', 1, 0, 'connection'], queue: ['Waiting requests', 2, 0, 'code'], cpu: ['Processor', 3, 0, 'logic'], cache: ['Cache in RAM', 2, 1, 'connection'], drive: ['Drive', 3, 1, 'machines'] },
      links: ['browser<>net: 60 ms', 'net>queue', 'queue>cpu', 'cpu<>drive: 62 reads', 'cpu<>cache'],
    }, steps: [
      { title: 'On the way', body: 'The request and its answer spend 60 ms in the network.', technical: 'A round trip. No server can make it shorter, only a shorter distance or fewer trips.', at: ['browser', 'net'] },
      { title: 'In the queue', body: 'At this quiet hour nobody is in front of it. In the evening, there would be.', at: ['queue'] },
      { title: 'Calculating', body: 'The processor works for 120 ms on this page.', at: ['cpu'] },
      { title: 'Waiting for the drive', body: 'The page needs 62 small pieces of data. The hard disk takes 10 ms for each, one after the other. That is 620 ms, more than three quarters of the time.', technical: 'Mostly moving the arm and waiting for the turn of the disc. Reading the data itself takes almost no time.', at: ['cpu', 'drive'] },
      { title: 'First idea: a processor twice as fast', body: 'It saves 60 of 800 ms. The page needs 740 ms, and nobody will notice.', at: ['cpu'] },
      { title: 'Second idea: remember what was read', body: 'If nine of ten reads are found in memory, only 62 ms remain of the 620. The page needs 242 ms, and is more than three times as fast.', technical: 'Speed-up 800 ÷ 242 = 3.3. Now processor and network are the largest parts. The bottleneck has moved.', at: ['cache', 'cpu', 'drive'] },
    ] },
    '**Benchmarking** means measuring in such a way that somebody else would get the same result. Five rules cover most of it:',
    { type: 'concepts', items: [
      { name: 'Measure what you care about', body: 'A program for testing drives says little about your database.' },
      { name: 'Change one thing', body: 'With two changes at once, you never know which one helped, or whether one spoiled the other.' },
      { name: 'Repeat', body: 'Take ten or more runs, and report the middle one with the spread. A single number is an anecdote.' },
      { name: 'Warm up', body: 'The first run fills caches. Decide whether you want to know the cold or the warm case, and say so.' },
      { name: 'Write down the conditions', body: 'Machine, versions, amount of data, what else was running, mains or battery.' },
    ] },
    { type: 'code', language: 'python', title: 'A small honest stopwatch', code: 'import statistics, time\n\ndef measure(work, rounds=15):\n    work()                          # warm up, not counted\n    times = []\n    for _ in range(rounds):\n        start = time.perf_counter()\n        work()\n        times.append(time.perf_counter() - start)\n    return statistics.median(times), min(times), max(times)\n\nnumbers = list(range(200_000))\nmiddle, best, worst = measure(lambda: sorted(numbers, reverse=True))\nprint(f"{middle * 1000:.2f} ms, from {best * 1000:.2f} to {worst * 1000:.2f}")', notes: [
      { line: 4, text: 'The first round is thrown away. If the cold start is what you want to know, measure exactly this one instead.' },
      { line: 7, text: 'A clock made for measuring. The ordinary time of day can jump when it is corrected.' },
      { line: 10, text: 'The median is not disturbed by one bad round. If smallest and largest lie far apart, something else was running.' },
    ] },
  ],
  deep: [
    ...simply(
      '**Does more memory help?** Only if there is too little. If the “available” memory never gets low, the new modules will stay empty. If the computer constantly moves pages to the drive and back, more memory helps enormously.',
      '**Do more cores help?** Only for work that can be divided. If a tenth of the work must be done by one alone, even a thousand cores make it at most ten times as fast.',
      '**Why does my laptop become slower after a few minutes of hard work?** Because of heat. A processor may be very fast for a short time. When the case has warmed up, it lowers its speed so that nothing gets damaged. This is called **thermal throttling**. A thicker laptop with a clean fan can stay fast for longer.',
      '**Why is fast so expensive?** A little more speed needs a little more voltage, and power grows with the square of it. The last ten percent of speed can cost a third more power. On battery, slower is therefore often the better choice.',
    ),
    ...technically(
      '**The queue.** Requests arrive at irregular times and need irregular amounts of work. The simplest model for this gives the average time in the system, waiting included:',
      { type: 'formula', tex: 'R = \\frac{S}{1-\\rho}', inputs: [
        { symbol: 'S', name: 'time of one piece of work alone', unit: 's', min: 1e-5, max: 2e-2, value: 5e-3, log: true },
        { symbol: 'rho', name: 'utilisation ρ', unit: '', min: 0, max: 0.99, value: 0.5, step: 0.01 },
      ], result: { symbol: 'R', name: 'average time until it is done', unit: 's', of: (v) => v.S / (1 - v.rho) }, say: (v) => `${(1 / (1 - v.rho)).toFixed(1)} times as long as without company. ${v.rho > 0.9 ? 'From here on, every further percent hurts. A burst of requests now takes very long to clear.' : v.rho > 0.7 ? 'The curve begins to climb. Many teams plan to stay below this point.' : 'Waiting is still harmless. Move towards 90%, and watch it explode.'}` },
      'At 50% everything takes twice as long as alone, at 90% ten times, at 99% a hundred times. The model has one server and random arrivals. Real systems differ in detail, but not in the shape of this curve.',
      '**Little’s law** connects three numbers in any steady system: *L = λ · W*. If 200 requests arrive each second and each stays for 50 ms, then on average 10 are inside. It needs no assumptions about randomness, and is a good test of whether measured figures can be true.',
      '**Amdahl’s law** limits what an improvement can bring. If a part *p* of the time becomes *k* times faster, the whole becomes 1 ÷ ((1 − p) + p ÷ k) times faster. In the example above, the drive had p = 0.775 and k = 10, which gives 3.3. For parallel work with p = 0.9, 8 cores give 4.7 and 64 cores 8.8.',
      '**The USE method** is a checklist by Brendan Gregg: for every resource, check **u**tilisation, **s**aturation and **e**rrors. Resources are processors, memory, drives, network cards and the connections between them. Errors first, because they are quickly seen: a drive that has to read twice looks like a slow drive. A short burst can hide in an average. A processor that is 60% busy over a minute may have been full for half of it.',
      '**What a context switch costs.** Changing threads takes a few microseconds, and afterwards the caches are cold for the new one. At 10,000 switches a second and 5 µs each, 5% of one core is gone. This matters when many threads wake each other for tiny pieces of work.',
      '**Power and heat.** The switching power of a chip is roughly *P = C · V² · f*. If the clock rises by 25% and needs 20% more voltage, power rises by 1.2² × 1.25 = 1.8. On Linux a **governor** chooses the speed step, and sensors report the temperature in `/sys/class/thermal`. When a benchmark becomes slower from run to run, look there before you look at the code.',
      '**Profiling** finds the place in the program. A sampling profiler looks many times per second at which function is running. Functions with many samples cost much time. It shows only time on the processor. For waiting, trace system calls or use the timings of the application.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A game that stutters', body: 'The average is 60 pictures a second, and still it jerks. The average hides the few pictures that take three times as long. Look at the slowest one percent.', to: '/visualizations/cpu-and-gpu' },
      { title: 'A web shop in the evening', body: 'At noon the database is 60% busy, in the evening 90%. The same pages take four times as long, although traffic has only grown by half.', to: '/how-things-work/rack-server' },
      { title: 'An old laptop', body: 'The most noticeable change is usually a solid-state drive in place of a hard disk, because most waiting was for its arm.', to: '/visualizations/storage-drives' },
      { title: 'A phone in the sun', body: 'It dims the screen and becomes slow. It cannot get rid of its heat, so it makes less.', to: '/how-things-work/smartphone' },
      { title: 'A program with too many threads', body: 'All wait for the same lock. More threads make it slower, not faster.', to: '/learn/locks-and-deadlocks' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The resources a program can wait for: processor with cache and memory, drive, network, locks, and the power and cooling that set the pace.',
      nodes: { lock: ['Locks', 0, 0, 'code'], app: ['Program', 1, 0, 'machines'], net: ['Network', 2, 0, 'connection'], power: ['Power and cooling', 0, 1, 'matter'], cpu: ['Processor', 1, 1, 'logic'], drive: ['Drive', 2, 1, 'machines'], cache: ['Cache', 1, 2, 'logic'], ram: ['RAM', 2, 2, 'connection'] },
      links: ['app<>lock', 'app<>net', 'app>cpu', 'app<>drive', 'power>cpu', 'cpu<>cache', 'cache<>ram', 'ram<>drive: paging'],
    }, components: [
      { id: 'app', name: 'Program', purpose: 'Decides how much work there is.', how: 'The best improvement is often work that is not done at all: a loop left out, a question not asked twice.', technical: 'Look at the order of growth first. No machine saves a program that compares everything with everything.', inputs: 'Requests', outputs: 'Work for all others', connects: 'Everything below', topic: 'system-performance' },
      { id: 'cpu', name: 'Processor', purpose: 'Calculates.', how: 'Utilisation is the share of time a core was not idle. Saturation shows as threads that are ready and wait.', technical: 'A “busy” core may in truth be waiting for memory. Instructions per cycle tell: well below 1 usually points to cache misses.', inputs: 'Ready threads', outputs: 'Results', connects: 'Cache, program', common: 'top, vmstat column r', topic: 'cpu-scheduling' },
      { id: 'cache', name: 'Cache', purpose: 'Hides how slow memory is.', how: 'A program that walks through its data in order uses it well. One that jumps around does not.', inputs: 'Addresses', outputs: 'Data within nanoseconds', connects: 'Processor and RAM', common: 'perf stat: cache-misses', topic: 'cache-memory' },
      { id: 'ram', name: 'RAM', purpose: 'Holds what is needed now.', how: 'As long as there is enough, its amount has no influence on speed. When it runs out, pages move to the drive, and everything becomes slow at once.', inputs: 'Data', outputs: 'Data', connects: 'Cache and drive', common: 'free, vmstat columns si and so', topic: 'memory-management' },
      { id: 'drive', name: 'Drive', purpose: 'Keeps data, and makes others wait.', how: 'For many small pieces, latency decides. For large files, throughput does.', technical: 'A hard disk manages about a hundred random reads a second, an SSD tens to hundreds of thousands. SSDs reach that only with many requests at once.', inputs: 'Reads and writes', outputs: 'Data, late', connects: 'Program and RAM', common: 'vmstat columns b and wa', topic: 'storage-systems' },
      { id: 'net', name: 'Network', purpose: 'Connects with others, at the speed of light and less.', how: 'Many small questions one after the other are slow, however wide the line is. Ask for everything at once.', inputs: 'Requests', outputs: 'Answers', connects: 'Other computers', topic: 'data-across-internet' },
      { id: 'lock', name: 'Locks', purpose: 'Keep shared data correct.', how: 'Whoever waits for a lock uses no processor time. The machine seems idle, and is slow all the same.', inputs: 'Threads', outputs: 'One thread at a time', connects: 'Program', topic: 'synchronization' },
      { id: 'power', name: 'Power and cooling', purpose: 'Set the highest speed that can be kept up.', how: 'For seconds, a chip may take more than its cooling can carry away. After that, it slows down.', inputs: 'Electricity, air', outputs: 'A clock speed', connects: 'Processor', common: 'Dust in the fan is a performance problem', topic: 'cooling-power' },
    ] },
  ],
  system: [
    'Performance work is a loop, and it has an exit.',
    { type: 'mermaid', label: 'A loop: set a goal, measure, find the bottleneck, change one thing, measure again, and stop when the goal is reached.', caption: 'Without a goal in the beginning, this loop never ends.', code: `flowchart TB
  G["Goal:<br/>page in under 300 ms"] --> M["Measure"]
  M --> Q{"Goal reached?"}
  Q -->|yes| S["Stop, write it down"]
  Q -->|no| B["Find the bottleneck<br/>utilisation, saturation, errors"]
  B --> C["Change one thing"]
  C --> M` },
    'It also shows how everything in this field hangs together. Caches exist because memory is slow, scheduling because cores are few, drivers use DMA because copying is a waste. Nearly every clever part of a computer is an answer to the question: what are we waiting for?',
  ],
  security: [
    'Speed and safety meet more often than you would think.',
    { type: 'concepts', items: [
      { name: 'Overload', body: 'A service can be brought down by nothing more than too many requests. Because of the queueing curve, the last ten percent are enough. Limits for each user, and refusing early, keep it alive.' },
      { name: 'Limits as walls', body: 'A limit for processor, memory and processes contains whatever goes wrong: a mistake in a program just as well as an attack.' },
      { name: 'Switched-off protection', body: 'Some guides recommend switching off protections of processor or system for more speed. Measure first what it brings. Often it is hardly noticeable, and the risk is real.' },
      { name: 'Time as a traitor', body: 'How long something takes can give away what is inside. Comparisons of passwords and keys are therefore written so that they always take equally long.' },
      { name: 'Measuring needs care, too', body: 'Traces and profiles can contain personal data. And load tests belong on your own systems only.' },
    ] },
  ],
  takeaways: [
    'A system is as fast as its bottleneck. Everything else waits, however fast it is.',
    'Latency is the time for one thing, throughput the amount in a time. Say which one you mean.',
    'Above about 70% utilisation, waiting times climb steeply. At 90% it is ten times the time alone.',
    'For every resource ask: how busy, how long is the queue, any errors?',
    'Measure, change one thing, measure again. Repeat runs, report the spread, and stop at the goal.',
  ],
  check: { questions: [
    ask('bottleneck', 'choice', 'A task spends 80% of its time waiting for a drive. You buy a processor that is twice as fast. How much faster is the task at best?',
      wrong('Twice as fast', 'That would be true if all of the time were spent calculating.'),
      right('About 1.1 times', 'Only the remaining 20% shrink to 10%. From 100 parts, 90 remain: 100 ÷ 90 = 1.11.'),
      wrong('It becomes slower', 'It does become a little faster. It is just hardly worth the money.')),
    ask('curve', 'concept', 'Why do waiting times grow so steeply when a part is almost fully busy?',
      wrong('Because parts become hot and slow down', 'That happens as well, but the curve appears even if every piece of work takes equally long.'),
      right('Because work arrives irregularly, and there are hardly any pauses left to catch up', 'Every small jam then lasts until the next pause. The rarer the pauses, the longer the jams.'),
      wrong('Because computers are not built for more than 90%', 'There is no such limit in the hardware. It is a property of queues.')),
    ask('idle', 'scenario', 'A server answers slowly. The processor is 15% busy, memory is plentiful, the drive is quiet, the network too. What now?',
      right('Look for waiting: locks, a limit on connections, or another service that answers late', 'If no part is busy and all is still slow, something is waiting for something that uses no resource here.'),
      wrong('Buy a larger server', 'It would be idle at an even higher level.'),
      wrong('Conclude that the users are mistaken', 'Measure their requests from the outside before you do that.')),
    ponder('ssd', 'concept', 'A friend wants to know whether more memory or an SSD would make their old computer faster. Which questions do you ask, and how do you find out?', 'First: what is slow? Starting programs, or working in them? Then look while it is slow. If the memory is nearly full and the drive works without a break, pages are probably being moved, and memory helps. If memory is free and the drive is still at 100% whenever a program starts, it is the drive itself, and an SSD helps. If the processor is at 100%, neither of them does. Task Manager on Windows, or `free` and `vmstat` on Linux, show all three. With a hard disk and 4 GB of memory, both may be true. Then the SSD is usually felt first, because it also softens the lack of memory.'),
    ponder('measure', 'practice', 'Measure how long it takes to open the same program twice in a row, directly after a restart. Repeat it three times. What do you find, and why?', 'The first start is clearly slower than the second. The first time, the files of the program come from the drive. The second time, they are still in the page cache in RAM. After another restart the difference is there again, because RAM forgets. If you wrote only one number into a test report, it would be worth nothing without the word “cold” or “warm”. On an SSD the difference is smaller than on a hard disk, but it can be measured.'),
  ] },
  related: [
    { label: 'Where is the bottleneck?', to: '/visualizations/resource-management', why: 'Load a machine and watch the queue grow.' },
    { label: 'Linux tools, and what they do inside', to: '/learn/linux-tools', why: 'How to read the numbers.' },
    { label: 'A system monitor', to: '/systems/projects/system-monitor', why: 'Calculate utilisation yourself, from the kernel’s counters.' },
    { label: 'How caches work', to: '/learn/how-caches-work', why: 'The most common reason why a busy processor is really waiting.' },
  ],
  references: [
    cite('useMethod', 'Utilisation, saturation and errors, and bursts that hide in averages.'),
    cite('drepper', 'How access patterns decide the speed of a program.'),
    cite('manVmstat', 'Run queue, blocked threads, swap traffic and waiting time.'),
    cite('manPerfStat', 'Counting events of the processor.'),
    cite('kernelPm', 'Governors that choose the speed of a processor.'),
    cite('kernelThermal', 'Temperatures and cooling as files in Linux.'),
    cite('ostepScheduling', 'Response time against turnaround time.'),
  ],
} satisfies Lesson
