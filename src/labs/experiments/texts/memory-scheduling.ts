import { cite } from '@/content/sources'
import { ask, ponder, right, wrong } from '@/content/write'
import type { Settings } from '../../engine/types'
import { experiment, near, see } from '../write'

const start = (scene: string, set: Settings = {}) => ({ scene, set })
const n = (x: unknown) => (typeof x === 'number' ? x : NaN)

export default [
  experiment<'system'>({
    id: 'cache-hits', sim: 'system', start: start('walk'), solution: start('walk', { order: 'column', lines: '8', at: 64 }),
    intro: 'A program adds up 64 numbers in a table of 8 rows and 8 columns. It can go along the rows or down the columns. The sum is the same, and so is the number of additions. The time is not, because a small cache stands between the processor and the memory.',
    background: ['A [[cache]] is a small, fast memory that keeps what was used lately.', 'It never fetches one number alone. It fetches a whole [[cache-line|line]], here four neighbours.', 'The table lies in memory row after row: the end of row 0 is followed by the beginning of row 1.'],
    objectives: ['See why neighbours come for free', 'Calculate a hit rate and an average access time', 'Explain why the order of two loops can matter'],
    parts: ['A table of 64 numbers', 'A cache that you can make larger or smaller', 'Two ways through the table'],
    steps: [
      { text: 'Go through the first four accesses, one step at a time. Which of them is a miss, and why only that one?', hint: 'Press “One step” four times, and read the sentence below the buttons.', when: (r) => r.order === 'row' && r.words === 4 && n(r.count) >= 4 },
      { text: 'Let it run to the end. How many of the 64 accesses were hits?', when: (r) => r.order === 'row' && r.words === 4 && r.count === 64 && r.hits === 48 },
      { text: 'Now walk column by column with the same cache, to the end. What is left of the hit rate?', when: (r) => r.order === 'column' && r.lines === 4 && r.count === 64 && r.hits === 0 },
      { text: 'Stay with the columns, and find the smallest cache that brings the 75% back.', hint: 'How many different lines does one column touch?', when: (r) => r.order === 'column' && r.lines === 8 && r.words === 4 && r.count === 64 },
      { text: 'Go back to the rows, and let one line hold eight numbers. What does the average access cost now?', when: (r) => r.order === 'row' && r.words === 8 && r.count === 64 && near(n(r.ns), 11) },
    ],
    explanation: [
      'Along a row, the first number of each line is a miss, and it brings three neighbours with it. So one access in four has to wait for RAM, and three do not. This is called spatial locality: what lies close together is used close together.',
      'Down a column, each step jumps to another row, and so to another line. Eight rows need eight lines. With only four, the cache has always just thrown out the line that comes next. It worked hard, fetched 256 numbers for 64 accesses, and helped nobody.',
      { tex: 't = t_{hit} + m \\cdot t_{RAM}', where: [['t', 'average time of one access'], ['t_{hit}', 'time to look into the cache, here 1 ns'], ['m', 'share of misses'], ['t_{RAM}', 'extra time for a line from RAM, here 80 ns']] },
      'With a quarter of misses, that is 1 + 0.25 × 80 = 21 nanoseconds. With misses only, it is 81. The two programs differ in nothing but the order of two loops.',
    ],
    simplified: 'Real lines are usually 64 bytes long, and a first cache holds hundreds of them. A real processor also notices steady steps and fetches ahead, which hides part of the difference. In this cache a line may lie anywhere. The next experiment takes that freedom away.',
    challenges: [
      { text: 'Reach a hit rate above 80% while walking down the columns.', when: (r) => r.order === 'column' && r.count === 64 && n(r.rate) > 0.8 },
      { text: 'Find a setting in which even walking along the rows gives no hit at all.', hint: 'What makes the neighbours come along?', when: (r) => r.order === 'row' && r.count === 64 && r.hits === 0 },
    ],
    questions: [
      ask('q1', 'choice', 'A cache has a hit rate of 90%. Looking into it takes 1 ns, and RAM takes 80 ns more. What does one access cost on average?', wrong('About 1 ns, because nearly all are hits', 'The few misses are eighty times as expensive, so they decide.'), right('About 9 ns', '1 + 0.1 × 80 = 9.'), wrong('About 40 ns', 'That would be the middle between both, as if half of them were misses.')),
      ask('q2', 'scenario', 'A colleague swaps two loops, and the program becomes five times as fast. The number of calculations is unchanged. What is the likely reason?', right('It now goes through memory in the order in which the data lies there', 'Each line that is fetched is then used completely.'), wrong('The processor now skips some of the additions', 'Then the result would be wrong.'), wrong('The data now needs less memory', 'The table has the same size as before.')),
      ponder('q3', 'practice', 'If you have a C compiler, add up a table of 5,000 × 5,000 numbers row by row and column by column, and measure both. What do you expect, and what could disturb the result?', 'The way along the rows is clearly faster, often several times. The compiler may swap the loops for you, or leave out a sum that nobody uses, so print the result. The first run also pays for bringing the pages into memory, so measure each way more than once.'),
    ],
    see: [see('How caches work', '/learn/how-caches-work', 'Lines, sets and tags in full.'), see('Cache and RAM', '/visualizations/memory-hierarchy', 'Other patterns, and times that add up.'), see('Addresses that get in each other’s way', '/lab/memory-scheduling/cache-conflicts', 'What happens when a line has only one possible place.')],
    sources: [cite('drepper', 'Lines, and the effect of the order of accesses on real programs.'), cite('mitCaches', 'Locality and average access time.')],
  }),
  experiment<'system'>({
    id: 'cache-conflicts', sim: 'system', start: start('sets'), solution: start('sets', { ways: '4', count: 4, at: 16 }),
    intro: 'This cache has room for eight lines. A program uses only two addresses, in turn. Everything should fit easily, and yet not one access is a hit. Both addresses insist on the same place, and take it from each other while the rest of the cache stays empty.',
    background: ['To find a line quickly, a cache does not search everywhere. The address says in which [[cache]] set to look.', 'The number of places in a set is called its ways. With one way, each line has exactly one possible place.', 'An address is cut into three parts: the tag, the number of the set, and the place inside the line.'],
    objectives: ['Read the set from an address', 'Tell three kinds of misses apart', 'Remove conflicts by more ways or by another distance'],
    parts: ['A cache of 8 lines with 4 numbers each', 'Between 2 and 12 addresses that take turns', 'Sets with 1, 2, 4 or 8 ways'],
    steps: [
      { text: 'Take the first two accesses, one step at a time. Into which set does each one go?', when: (r) => r.spacing === 32 && r.ways === 1 && n(r.count) >= 2 },
      { text: 'Go to the end. How many hits, and how many sets were used at all?', when: (r) => r.spacing === 32 && r.ways === 1 && r.many === 2 && r.ended === true && r.sets === 1 },
      { text: 'Leave the cache as it is, and move the addresses: set the distance to 36, and go to the end.', when: (r) => r.spacing === 36 && r.ways === 1 && r.ended === true && near(n(r.rate), 0.75) },
      { text: 'Go back to a distance of 32, and give each set two ways instead.', when: (r) => r.spacing === 32 && r.ways === 2 && r.many === 2 && r.ended === true && near(n(r.rate), 0.75) },
      { text: 'Let four addresses take turns, still 32 apart. Two ways are not enough any more. Which number of ways is?', when: (r) => r.spacing === 32 && r.many === 4 && r.ways === 4 && r.ended === true && r.conflict === 0 },
    ],
    explanation: [
      'With eight sets, the set is the remainder of the line number divided by eight. Addresses that are 32 numbers apart lie eight lines apart, so they all leave the same remainder. The distance 36 is nine lines, and the set moves on by one each time.',
      'Engineers sort misses into three kinds. The first time, nobody could have had the line. A capacity miss happens because the cache is too small for everything in use. A conflict miss happens although there was room, only in the wrong place. More ways help against the last kind and against no other.',
      'Distances that are powers of two are common: rows of 1,024 pixels, tables of 4,096 bytes. This is why a program may become slower when a table grows from 1,000 to 1,024 columns. A few unused numbers at the end of each row can repair it.',
      'Why not use one single set for everything? All places have to be compared at the same moment, and each comparison costs area, energy and time. Common first caches have 8 to 12 ways.',
    ],
    simplified: 'A line that was not used for longest has to go, which real caches only approximate. The last level of a real cache mixes the address before choosing the set, so that simple distances do less harm. Reading and writing are treated alike here.',
    challenges: [
      { text: 'Find a case in which one way gives more hits than a cache with one single set.', hint: 'Use more lines than the cache has, close together. The rule “not used for longest” is then always wrong.', when: (r) => r.ways === 1 && r.ended === true && n(r.rate) > n(r.whole) },
      { text: 'Produce misses that no number of ways can cure: some because the cache is too small, and no conflicts.', when: (r) => r.ways === 8 && r.ended === true && n(r.capacity) > 0 && r.conflict === 0 },
    ],
    questions: [
      ask('q1', 'choice', 'A cache has 64 sets, and a line has 64 bytes. Which addresses share a set with address 0?', wrong('All multiples of 64', 'Those are the beginnings of all lines, spread over all sets.'), right('Those in the lines at multiples of 4,096', '64 sets of 64 bytes are 4,096 bytes. After that the sets begin again.'), wrong('Only address 0 to 63', 'Those lie in the same line. Many other lines belong to the same set.')),
      ask('q2', 'scenario', 'A program is slow with a table of 1,024 × 1,024 numbers, and fast with 1,000 × 1,000 and with 1,100 × 1,100. What do you suspect?', wrong('The table is just too large', 'Then the largest of the three would be slow as well.'), right('With 1,024 columns, the rows collide in a few sets', 'The distance between two rows is a power of two, so the same sets are used again and again.'), wrong('The processor cannot calculate with 1,024', 'For a processor it is a number like any other.')),
      ponder('q3', 'concept', 'Two programs run on two cores and share the last cache. Why can one of them make the other slower without touching its data?', 'Both put their lines into the same sets. If one of them reads a great deal, it pushes out the lines of the other, which then has to go to RAM. Nothing is lost or changed, only time. By measuring this time, one program can even learn something about the other.'),
    ],
    see: [see('How caches work', '/learn/how-caches-work', 'How an address is cut up, with real numbers.'), see('Walk through an array', '/lab/memory-scheduling/cache-hits', 'The same table in two orders.'), see('Two cores, one number', '/visualizations/cache-coherence', 'What happens when each core has a cache of its own.')],
    sources: [cite('mitCaches', 'Associativity, conflicts and replacement.'), cite('drepper', 'Sets, tags, and measurements with several ways.')],
  }),
  experiment<'system'>({
    id: 'address-translation', sim: 'system', start: start('translate'), solution: start('translate', { asks: '4100r 4200r 16400r 100w 24000r', at: 24 }),
    intro: 'A program asks for address 4,100. That is not the place in the memory chips where its data lies. Between the two stands a table that the kernel fills in and the processor reads. You will send addresses through it, and meet one that is allowed, one that has to be fetched, and two that end the program.',
    background: ['Memory is handed out in [[page|pages]], here of 4,096 bytes. A place in real memory that can hold one page is called a frame.', 'The [[page-table]] says which frame belongs to each page, and what may be done with it.', 'The [[tlb]] keeps the last few answers, because looking into the table costs an access to memory.'],
    objectives: ['Cut an address into page and position', 'Follow it to a real address', 'Tell a page fault from a protection fault'],
    parts: ['A program with eight pages', 'A page table and a TLB', 'Eight frames of real memory'],
    steps: [
      { text: 'Ask for address 4,100, and go through the steps until the real address appears. Which page is it, and which position?', hint: 'Press “Ask”, then “One step” until the calculation appears.', when: (r) => r.end === 'found' && r.page === 1 && r.offset === 4 },
      { text: 'Ask for another address in the same page. What does not happen this time?', hint: 'Page 1 reaches from 4,096 to 8,191.', when: (r) => r.end === 'found' && r.page === 1 && r.known === true },
      { text: 'Read something in page 4. Follow what the kernel does until the program can go on.', hint: 'Page 4 begins at 16,384.', when: (r) => r.end === 'found' && r.page === 4 && n(r.faults) >= 1 },
      { text: 'Try to write to page 0, where the program itself lies.', when: (r) => r.end === 'protection' && r.what === 'write' && (r.page === 0 || r.page === 1) },
      { text: 'Ask for an address that was never promised to this program.', hint: 'Look for a page without an entry.', when: (r) => r.end === 'nothing' },
    ],
    explanation: [
      'A page has 4,096 bytes, which is 2 to the power of 12. So the last 12 bits of an address say where inside the page, and all bits before them say which page. The position never changes on the way. Only the number of the page is exchanged for the number of a frame.',
      { tex: 'real = frame \\cdot 4096 + position', where: [['frame', 'number found in the page table'], ['position', 'the last 12 bits of the virtual address']] },
      'A [[page-fault]] is no accident. The kernel has promised more than lies in memory, and keeps the promise when it is needed. The program is stopped in the middle of an instruction, the page is fetched, and the same instruction runs again.',
      'The other two faults look the same to the processor: something in the table does not fit, so it calls the kernel. The kernel decides what it means. Writing to code, or reading where nothing is, ends the program. The memory of all others stays untouched, and this is the real use of the whole arrangement.',
    ],
    simplified: 'Real 64-bit systems use tables with four or five levels, so a miss in the TLB can cost several accesses to memory. Here one level is enough for eight pages. Pages are never moved out again, two frames are free from the beginning, and only one program is shown.',
    challenges: [
      { text: 'Which virtual address leads to the real address 28,680? Find it, and ask for it.', hint: 'Divide by 4,096. Which frame is it, and which page lies there?', when: (r) => r.end === 'found' && r.real === 28680 },
      { text: 'Clear the list, and make six successful requests in a row without a single TLB hit.', hint: 'Keep changing the page. How many pages does the TLB remember?', when: (r) => r.hits === 0 && r.end === 'found' && n(r.found) >= 6 && r.found === r.asked },
    ],
    questions: [
      ask('q1', 'practice', 'Pages have 4,096 bytes. The table says: page 2 lies in frame 6. Where does the virtual address 8,200 lead?', right('24,584', '8,200 is page 2, position 8. And 6 × 4,096 + 8 = 24,584.'), wrong('8,200', 'That would only be true if page 2 lay in frame 2.'), wrong('24,576', 'That is the beginning of the frame. The position 8 is missing.')),
      ask('q2', 'scenario', 'Two programs both store a number at address 5,000, at the same time. What happens?', wrong('The second one overwrites the first', 'That would happen on a machine without translation.'), right('Each finds its own number again', 'Each program has its own table, and the same page leads to different frames.'), wrong('The kernel ends one of them', 'Both use an address that was promised to them.')),
      ponder('q3', 'concept', 'After a change from one program to another, the first accesses are slow, even though all data is still in memory. Why?', 'The answers in the TLB belonged to the other program. They must not be used, because the same page number now means another frame. So each page has to be looked up in the table again. Many processors add a number for the program to each entry, so that they can keep the entries of several programs apart.'),
    ],
    see: [see('Virtual memory', '/learn/virtual-memory', 'The whole story, with real sizes.'), see('From a virtual to a physical address', '/visualizations/address-translation', 'A table with two levels, drawn.'), see('Explore virtual memory', '/systems/projects/explore-virtual-memory', 'Prove it with a program on Linux.'), see('Choose the page that has to go', '/lab/memory-scheduling/page-replacement', 'What happens when no frame is free.')],
    sources: [cite('ostepPaging', 'Pages, frames, and what an entry contains.'), cite('ostepTlb', 'Hits and misses of the TLB, with an example.')],
  }),
  experiment<'system'>({
    id: 'page-replacement', sim: 'system', start: start('replace'), solution: start('replace', { rule: 'best', frames: 3, compare: true, at: 12 }),
    intro: 'A program wants twelve pages, one after the other, and there is room for three at a time. Each time a page is missing, another one has to leave. Which one? A good choice saves a trip to the drive, and a bad one sends away what is needed next. More memory should always help. It does not.',
    background: ['Every [[page-fault]] that has to go to the drive costs a very long time, so the aim is to have as few as possible.', '“First in, first out” sends away the page that came first. “Least recently used” sends away the one that nobody has asked for lately.', 'The optimal rule sends away the page that will be needed last. It has to know the future.'],
    objectives: ['Follow three rules by hand', 'Count page faults and compare them', 'See an example in which more memory makes things worse'],
    parts: ['A list of twelve requests that you can change', 'Between two and five frames', 'Three rules'],
    steps: [
      { text: 'Go forwards until the first page has to leave. Which one is it, and why?', when: (r) => r.rule === 'fifo' && n(r.asked) >= 4 },
      { text: 'Go to the end. How many page faults does “first in, first out” need with three frames?', when: (r) => r.rule === 'fifo' && r.frames === 3 && r.textbook === true && r.ended === true && r.faults === 9 },
      { text: 'Give the program a fourth frame, and look at the end again. Do you believe the number?', when: (r) => r.rule === 'fifo' && r.frames === 4 && r.textbook === true && r.ended === true && r.faults === 10 },
      { text: 'Change the rule to “least recently used”. Compare three frames with four.', hint: 'End with four frames.', when: (r) => r.rule === 'lru' && r.frames === 4 && r.textbook === true && r.ended === true },
      { text: 'What would be possible with three frames if somebody knew the future?', when: (r) => r.rule === 'best' && r.frames === 3 && r.textbook === true && r.ended === true && r.faults === 7 },
    ],
    explanation: [
      'With “first in, first out”, three frames give nine faults and four give ten. This is called Belady’s anomaly, after László Bélády, who described it with colleagues in 1969. The rule looks only at the age of a page. With another frame, the ages are different, and the wrong pages happen to leave at the wrong moments.',
      '“Least recently used” cannot do this. With four frames it always keeps the same three pages as with three, and one more. So whatever was a hit before stays a hit. The optimal rule has the same property.',
      'The optimal rule needs seven faults here, and no rule can do better with three frames. No system can use it, because no system knows the next requests. It serves as a yardstick: “least recently used” needs ten, so this list is unkind to it.',
    ],
    simplified: 'Real kernels do not note the time of every access. They look now and then whether a page was used since the last look. A page that was changed must also be written to the drive before its frame is free, so sending it away costs more. Here all pages cost the same.',
    challenges: [
      { text: 'Write a list with only four different pages, on which “least recently used” with three frames has a page fault every single time.', hint: 'A program that goes round and round does this.', when: (r) => r.rule === 'lru' && r.frames === 3 && r.pages === 4 && n(r.asked) >= 8 && r.ended === true && r.hits === 0 },
      { text: 'Change the list so that it is a different one, and four frames are still worse than three.', hint: 'Show all rules side by side, and compare the first row.', when: (r) => r.anomaly === true && r.textbook === false },
    ],
    questions: [
      ask('q1', 'choice', 'Frames hold the pages 4, 7 and 2. The last requests were 7, 4, 2, 7. Page 5 is wanted. Which page leaves under “least recently used”?', wrong('7', 'It was used most recently of all.'), right('4', 'The others were asked for after it.'), wrong('2', 'It was used after page 4.')),
      ask('q2', 'scenario', 'A computer is short of memory. The drive is busy all the time, and programs hardly move. What is going on?', right('The pages in use do not fit, so each program sends away what the next one needs', 'This is called thrashing. Fewer programs or more memory help, another rule hardly does.'), wrong('The drive is broken', 'It does what it is told, only too often.'), wrong('The rule for choosing pages has crashed', 'The rule works. There is no good choice left.')),
      ponder('q3', 'practice', 'On Linux, `vmstat 1` shows in the columns `si` and `so` how much comes from swap and goes there. On Windows, the Resource Monitor shows “hard faults”. Both only look. What does a high value for a few seconds mean, and what does it mean for minutes?', 'For a few seconds it is normal: you have opened a program or returned to an old one, and its pages are fetched. For minutes, together with a slow machine, it means that the pages in use do not fit into memory. Then look at which program holds the most.'),
    ],
    see: [see('Paging and swapping', '/learn/paging-and-swapping', 'What a kernel does before and after the choice.'), see('Page replacement', '/visualizations/page-replacement', 'With a fourth rule, the clock.'), see('Translate a virtual address', '/lab/memory-scheduling/address-translation', 'How a page fault comes about.')],
    sources: [cite('ostepReplace', 'The rules, the optimal one, and Belady’s anomaly.'), cite('ostepSwap', 'How a page fault is handled.')],
  }),
  experiment<'system'>({
    id: 'cpu-scheduling-lab', sim: 'system', start: start('schedule'), solution: start('schedule', { rule: 'rr', slice: 3, cost: 1, at: 340 }),
    intro: 'Four jobs want the same core. One of them is long, the others are short. Somebody has to decide who runs, and for how long. No rule makes everybody happy, but the numbers show who pays. You will compare the rules, and then find out why a time slice must be neither long nor tiny.',
    background: ['The [[scheduler]] is the part of the kernel that decides who gets the core next.', 'Waiting time is all the time that a job stands in the queue. Response time is the wait until its first turn.', 'Every [[context-switch]] costs a little time in which nobody’s work is done.'],
    objectives: ['Read a chart of who has the core', 'Compare waiting and response time under several rules', 'Weigh the length of a time slice against the cost of changing'],
    parts: ['Four jobs with arrival, length and rank', 'Five rules', 'A time slice, and a cost for each change'],
    steps: [
      { text: 'Run the four jobs in the order in which they stand there. How long do they wait on average?', when: (r) => r.rule === 'fcfs' && r.ended === true && near(n(r.waits), 11.25) },
      { text: 'Let the shortest job go first. Who pays for it, and who gains?', when: (r) => r.rule === 'sjf' && r.ended === true && near(n(r.waits), 3.75) },
      { text: 'Let the other three arrive at 1, when A has already begun. What is left of the advantage?', hint: 'Set the arrival of B, C and D to 1, and go to the end.', when: (r) => r.rule === 'sjf' && r.late === true && r.ended === true },
      { text: 'Put the arrivals back to 0. Now use round robin with a slice of 2. Compare the response time with that of “first come, first served”.', when: (r) => r.rule === 'rr' && r.slice === 2 && r.cost === 0 && r.late === false && r.ended === true && n(r.response) < 4 },
      { text: 'Make the slice as short as possible, and let each change cost 1. How much of the time is lost?', when: (r) => r.rule === 'rr' && r.slice === 1 && r.cost === 1 && r.ended === true && n(r.share) > 0.3 },
      { text: 'Keep the cost. Find a slice with which less than a fifth of the time is lost, and the average wait is still below 11.', when: (r) => r.rule === 'rr' && r.cost === 1 && n(r.share) < 0.2 && n(r.waits) < 11 && r.ended === true },
      { text: 'Switch to priorities. Let B arrive at 4 with rank 1. What happens to the job that is running?', when: (r) => r.rule === 'priority' && r.urgent === true && r.ended === true },
    ],
    explanation: [
      'In the first run, three short jobs stand behind a long one, like people with one item behind a full trolley. Shortest first is the best possible answer for the average wait if all jobs are there and their lengths are known. As soon as they arrive a little later, the long job already has the core, and the rule helps only if it may interrupt.',
      'Round robin is not made for the shortest wait. It is made for a quick first answer: everybody has had a turn after a few slices. That is what you notice at a keyboard. The price is that long jobs are cut into pieces.',
      'Each cut costs a change. With a slice of 1 and a change that costs 1, more than a third of the time goes into changing, and the average wait is longer than in the plain queue. With a slice that is long enough for every job, no job is ever cut, and round robin is “first come, first served” under another name. Good values lie between the two.',
      'Priorities answer another question: not who is quick, but who is important. If important jobs keep arriving, somebody at the end may wait for ever. This is called starvation, and real systems therefore raise the rank of those who have waited long.',
    ],
    simplified: 'Real jobs often stop by themselves, because they wait for a drive, the network or you. A real change costs only some microseconds, against slices of milliseconds, plus the time in which the caches fill again. And there are several cores. Linux and Windows use rules that mix the ideas on this page.',
    challenges: [
      { text: 'With priorities, make one job wait for more than 20 units.', hint: 'Give it the last rank, and the others a lot to do.', when: (r) => r.rule === 'priority' && n(r.longest) > 20 && r.ended === true },
      { text: 'Choose a slice with which round robin does exactly the same as “first come, first served”.', hint: 'When does nobody get interrupted?', when: (r) => r.rule === 'rr' && r.likeFirst === true && r.ended === true },
    ],
    questions: [
      ask('q1', 'practice', 'Three jobs of 6, 2 and 1 units arrive together, in this order. What is the average wait under “first come, first served”?', right('About 4.7 units', 'They wait 0, 6 and 8 units. That is 14 in all, divided by 3.'), wrong('3 units', 'That is the average length, not the average wait.'), wrong('9 units', 'That is the time until all of them are done.')),
      ask('q2', 'scenario', 'A long calculation runs on your computer, and the pointer of the mouse still moves smoothly. Which property of the scheduler do you have to thank for it?', wrong('It always lets the shortest job finish first', 'It does not even know how long the calculation will take.'), right('It interrupts the calculation, and lets the pointer have its turn quickly', 'A short response time is worth more here than a few percent of speed.'), wrong('It gives the calculation no time while the mouse is moving', 'It only has to give up a tiny part.')),
      ponder('q3', 'concept', '“Shortest job first” is the best rule for the average wait. Why does no ordinary computer simply use it?', 'Nobody knows in advance how long a job will run. A system can only guess from the past, for example that a program which stopped early the last few times will do so again. And even with perfect knowledge, long jobs could wait for ever if short ones keep arriving.'),
    ],
    see: [see('CPU scheduling', '/learn/cpu-scheduling', 'The rules, and what Linux and Windows really do.'), see('Who runs next?', '/visualizations/process-scheduling', 'The queue and the core, drawn.'), see('Schedule four jobs', '/systems/projects/scheduling-by-hand', 'The same on paper, with your own lists.')],
    sources: [cite('ostepScheduling', 'The rules, and the difference between turnaround and response time.')],
  }),
  experiment<'system'>({
    id: 'memory-hierarchy-times', sim: 'system', start: start('levels'), solution: start('levels', { pattern: 'order', at: 24 }),
    intro: 'A program picks numbers from its data, over and over. With 32 kilobytes of data, each access takes about a nanosecond. With 32 gigabytes, the same instruction takes many thousand times as long. In between, the time does not grow evenly. It climbs in steps, and each step has a cause that you can name.',
    background: ['A computer has several memories: small and fast ones close to the core, large and slow ones far away.', 'The first [[cache]] of a core holds some tens of kilobytes. [[dram|RAM]] holds gigabytes, and is some eighty times slower.', 'What counts is the amount of data that is really in use, not the amount that the program owns.'],
    objectives: ['Name the levels of memory and their typical times', 'Read a curve with steps', 'Explain why the order of accesses matters most at the end'],
    parts: ['Data between 4 kilobytes and 64 gigabytes', 'Three caches, RAM and a drive, with typical values', 'Two ways to read'],
    steps: [
      { text: 'Double the size until the time rises for the first time. Which level has just become too small?', hint: 'Press “One step” until the time is no longer 1 ns.', when: (r) => r.pattern === 'random' && n(r.kib) >= 64 && n(r.kib) < 1024 },
      { text: 'Go on, until about half of all accesses have to go to RAM.', hint: 'Look at the last column of the table.', when: (r) => r.pattern === 'random' && r.last === 16 && r.kib === 32 * 1024 },
      { text: 'Go beyond the size of RAM. What does an access cost on average now?', when: (r) => r.pattern === 'random' && r.level === 'ssd' },
      { text: 'Go back to 32 MiB of data, and read it in order. Where do most of the accesses find their number now?', when: (r) => r.pattern === 'order' && r.kib === 32 * 1024 },
      { text: 'Back to random places, still with 32 MiB. Double the size of the L3 cache. Which part of the curve moves?', when: (r) => r.pattern === 'random' && r.last === 32 && r.kib === 32 * 1024 },
    ],
    explanation: [
      'As long as the data fits into a level, that level answers nearly everything. When the data grows to twice its size, only half of it can lie there, and the other half comes from further away. So the curve bends upwards at each size, and is flat again when the next level does nearly all the work.',
      'The last step is by far the highest. An SSD is a wonder compared with a hard disk, and still about a thousand times slower than RAM. If only one access in a thousand goes there, it already takes as long as the other 999 together.',
      'In order, the program uses all eight numbers of a line, so seven of eight accesses are answered by L1 whatever the size. Even the drive becomes bearable, because a whole page comes with each trip. This is why good programs for large data read it in order, or sort their work until they can.',
    ],
    simplified: 'The sizes and times are typical, and stand for no particular product. Nothing was measured on your computer. A real curve is rounder, and rises earlier with large data because the TLB runs out too. Real processors also fetch ahead when they notice an order, and work on several misses at the same time.',
    challenges: [
      { text: 'Find the largest size at which random reading still takes less than 10 ns on average.', when: (r) => r.pattern === 'random' && r.kib === 2048 && n(r.ns) < 10 },
      { text: 'At which sizes is reading in order more than a hundred times as fast as reading at random?', when: (r) => n(r.times) > 100 },
    ],
    questions: [
      ask('q1', 'practice', 'RAM answers in 80 ns, and the drive in 80,000 ns. One access in a hundred goes to the drive. What is the average?', wrong('About 80 ns, because 99 of 100 go to RAM', 'The one that remains costs as much as a thousand others.'), right('About 880 ns', '0.99 × 80 + 0.01 × 80,000 is about 879.'), wrong('About 40,000 ns', 'That would be right if every second access went to the drive.')),
      ask('q2', 'scenario', 'A database is quick for years. The data grows by a tenth, and suddenly everything is ten times slower. What has probably happened?', right('The part of the data that is in use no longer fits into RAM', 'At such an edge, a small step in size makes a large step in time.'), wrong('The drive has become slower with age', 'That would not happen from one week to the next, and only at this size.'), wrong('The processor needs ten times as long for a tenth more data', 'Its work grows evenly with the data.')),
      ponder('q3', 'practice', 'Find out how large the caches of your computer are. On Windows, the Task Manager shows them under Performance. On Linux, `lscpu` does. At which sizes would you expect the steps on your machine?', 'Near the size of L1 for one core, of L2 for one core, and of L3 for all cores together. The Task Manager adds up L1 and L2 of all cores, so divide them by the number of cores. Its number for L1 also contains the half that holds instructions. If cores of two kinds are built in, each kind has its own sizes.'),
    ],
    see: [see('What is RAM?', '/learn/what-is-ram', 'Why large memories are slow and far away.'), see('How caches work', '/learn/how-caches-work', 'The levels, and measured times of one processor.'), see('Cache and RAM', '/visualizations/memory-hierarchy', 'Single accesses instead of averages.')],
    sources: [cite('memoryHierarchy', 'The levels, and why they exist.'), cite('agner', 'Sizes and times of the caches in real processors.'), cite('drepper', 'Curves with steps, measured on real computers.')],
  }),
]
