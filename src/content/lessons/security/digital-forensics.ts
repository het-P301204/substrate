import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'digital-forensics',
  intro: {
    what: 'A computer keeps many small notes about what happened on it, most of them by accident. Digital forensics is the craft of collecting these notes without changing them, putting them in order, and saying honestly what they prove.',
    why: 'After an incident somebody has to answer simple questions: how did it begin, what was taken, is it over? Guesses are dangerous here. They cost jobs, they mislead a repair, and they do not hold in court.',
    problem: 'Looking changes things. Starting the computer writes files, opening a folder may change times, and pulling the plug empties the memory. The first ten minutes decide what can still be found out.',
    where: 'In companies after an incident, with the police and in courts, in disputes about a contract, and on a small scale whenever you ask yourself: where did this file come from?',
    engineer: 'Forensic analysts work slowly, on copies, with a notebook. Administrators are rarely analysts, but they are the first on the scene. What they do and leave alone decides whether the analysts have anything to work with.',
  },
  simple: [
    { type: 'statement', text: 'It has snowed. Somebody walked across the garden during the night. The first person who runs out to look walks right through the footprints.' },
    'That is the whole difficulty. The traces are there, and they are easily trampled. So you stop at the door, take photographs, and note the time. Then you walk round the outside.',
    'On a computer the photograph is an exact copy of the drive, bit by bit, including the parts that look empty. You calculate a **fingerprint** of the original and of the copy. If the two are the same, the copy is perfect. From then on you look only at the copy, and the original goes into a cupboard with a lock.',
    'Some traces melt quickly. What lies in memory, which programs are running and who is connected is gone when the power is gone. So these come first, and the drive second.',
    'And then comes the part that takes longest: a **timeline**. Mails, files, sign-ins, connections, each with a time, sorted into one list. Suddenly a heap of notes tells a story. It is also the moment to be careful, because a good story is tempting. You write next to each line whether you **know** it or only **think** it.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Artefact', body: 'A trace that a system leaves without being asked: an entry in a list of recently used files, a file prepared for a quicker start, a line in a log.' },
      { name: 'Image', body: 'A copy of a whole storage device, bit by bit, with free space and leftovers.', term: 'disk-image' },
      { name: 'Write blocker', body: 'A small device or program between drive and computer that lets reading through and stops writing.' },
      { name: 'Volatile data', body: 'What disappears without power: memory, connections, running programs.' },
      { name: 'Metadata', body: 'Data about data: who made a file, when it was changed, how large it is.' },
      { name: 'Chain of custody', body: 'A list without gaps: who had the evidence, from when to when, and what for.', term: 'chain-of-custody' },
      { name: 'Timeline', body: 'All events from all sources in one order, in one time zone.' },
      { name: 'Slack space', body: 'The unused rest of the last block of a file. It can still hold parts of an older one.' },
    ] },
    'The work has four phases, and NIST names them **collection, examination, analysis and reporting**. Collecting keeps the traces. Examining gets them out of formats that no person can read. Analysing connects them with a question. Reporting says what was found, how, and with what certainty.',
    'Before all of that stands a question of rights. Is this your computer, or do you have an order in writing? Private messages of other people are protected even on a company’s device. For anything that may end in court, call specialists **before** you touch it.',
  ],
  inside: [
    'A laptop at Northwind Bakery, an invented company, probably sent customer data to a stranger. It is still running. Follow how the evidence is secured, and in which order.',
    { type: 'walk', title: 'From the running laptop to the report', diagram: {
      label: 'The laptop with its memory and drive, a write blocker, the original in a cupboard, a working copy, logs of other machines, and a report.',
      nodes: { mem: ['Memory', 0, 0, 'machines'], lap: ['Laptop', 0, 1, 'machines'], block: ['Write blocker', 1, 1, 'logic'], safe: ['Original, locked away', 2, 0, 'machines'], image: ['Image and fingerprint', 2, 1, 'machines'], copy: ['Working copy', 3, 1, 'code'], logs: ['Logs of other machines', 2, 2, 'machines'], report: ['Report', 3, 2, 'machines'], note: ['Notebook', 1, 0, 'machines'] },
      links: ['lap<>mem', 'lap>block: drive', 'block>image: reading only', 'image>copy', 'note<>safe', 'copy>report', 'logs>report'],
      frames: [{ name: 'Trust boundary: evidence, never changed', from: [2, 0], to: [2, 1] }],
    }, steps: [
      { title: 'Stop and write down', body: 'What is on the screen, what is plugged in, what time does it show, and what time is it really? A photograph takes a second.', technical: 'Note the difference between its clock and UTC. Without it, its entries cannot be compared with those of other machines.', at: ['lap', 'note'] },
      { title: 'What melts comes first', body: 'The memory is copied to an external drive while the laptop is running.', technical: 'The copying program itself takes up some memory and leaves traces. That cannot be avoided, so it is noted. Use tools that you brought with you, because those on the machine may lie.', at: ['mem', 'lap'] },
      { title: 'Cut the network, or not?', body: 'Usually yes: more data could leave. The person who leads the response decides, since the intruder will notice.', technical: 'The internet guideline on evidence warns that some harmful programs erase themselves when the connection ends. So the memory is copied before that.', at: ['lap', 'note'] },
      { title: 'The drive', body: 'It is taken out and connected through a write blocker. The copy takes hours, and contains every block.', technical: 'If the drive is encrypted, the copy is worthless without the key. Get the recovery key first, or make the image while the system is running and say so in the report.', at: ['block', 'image'] },
      { title: 'The fingerprint', body: 'The same number for original and copy, written into the notebook and signed. The original goes into the cupboard.', technical: 'SHA-256 of the source and of the image. The sheet names the drive with its serial number, the time, and each person who has it in their hands.', at: ['image', 'safe', 'note'] },
      { title: 'Now look', body: 'Only on a copy of the copy. If something goes wrong, make another one.', technical: 'Tools such as Autopsy open an image read-only. Do not start the system in the image. If you must, then in a machine without a network.', at: ['copy'] },
      { title: 'Compare with outside', body: 'The firewall, the mail server and the directory have their own notes, which the intruder on the laptop could not change.', technical: 'A trace on the laptop and one elsewhere that agree are worth much more than two on the laptop.', at: ['logs', 'copy', 'report'] },
    ] },
  ],
  deep: [
    ...simply(
      '**Can deleted files come back?** Sometimes. Deleting usually removes the entry in the table of contents, and marks the space as free. The content stays until something else is written there. On a modern [[flash|flash]] drive this often happens within seconds, because the system tells the drive which blocks are free, and the drive tidies up. On a memory card or an old hard drive, the chances are better. So the rule is: do not write anything, and do not install a rescue program on the drive you want to rescue.',
      '**Do the times of files tell the truth?** They tell what a clock said when something happened. The clock may be wrong, a file copied in Windows gets a new creation time and keeps its old change time, while a plain `cp` on Linux makes both new, and whoever has the right to write can set times as they like. One time is a hint. Three independent ones that agree are strong evidence.',
      '**Why is the time zone so important?** A camera writes in local time, a server in world time, and in October there is an hour that happens twice. Convert everything into one time before you sort. Many wrong accusations come from an hour that was not noticed.',
      '**What if you find something you were not looking for?** Stop and ask the person who gave you the order. The order says what you may look for. Everything else is not yours.',
    ),
    ...technically(
      '**The order of volatility.** The guideline RFC 3227 gives an example for a typical system: registers and cache; routing table, ARP cache, table of processes, kernel statistics and memory; temporary file systems; the disk; remote logs; the physical arrangement; and last, archives. The first line is out of reach in practice. The second is what memory images are for.',
      '**One bit of eight million.** A fingerprint shows every change, however small. This program was run, and the image consists of a million zero bytes:',
      { type: 'code', language: 'python', title: 'Proving that a copy is a copy', code: 'import hashlib\n\nimage = bytes(1_000_000)\ncopy = bytearray(image)\nprint(hashlib.sha256(image).hexdigest())   # d29751f2649b32ff572b5e0a...\nprint(hashlib.sha256(copy).hexdigest() == hashlib.sha256(image).hexdigest())   # True\ncopy[731_204] ^= 1                         # one bit of eight million\nprint(hashlib.sha256(copy).hexdigest())    # 7e0d73ff51ef4dbf2d6327bb...', notes: [
        { line: 5, text: 'The whole value has 64 digits. All of them belong in the notebook.' },
        { line: 6, text: 'Equal values: nobody has found two different inputs with the same SHA-256.' },
        { line: 7, text: 'One bit is turned over, somewhere in the middle.' },
        { line: 8, text: 'Nothing is left of the first value. The fingerprint says that something changed, and not what.' },
      ] },
      'What it does not prove: that the drive was untouched **before** the first fingerprint. That is why the time of the first one matters, and the list of people before it.',
      '**How long does an image take?** Reading and checking each go through the whole drive, however little it contains:',
      { type: 'formula', tex: 't = 2\\,\\frac{S}{v}', inputs: [
        { symbol: 'S', name: 'size of the drive', unit: 'B', min: 6.4e10, max: 2e13, value: 1e12, log: true },
        { symbol: 'v', name: 'speed of the slowest part', unit: 'B/s', min: 2e7, max: 3e9, value: 1.5e8, log: true },
      ], result: { symbol: 't', name: 'time for copying and checking', unit: 's', of: (v) => (2 * v.S) / v.v }, say: (_, t) => `${t < 3600 ? `About ${Math.max(1, Math.round(t / 60))} minutes.` : `About ${(t / 3600).toFixed(1)} hours.`} ${t > 14400 ? 'Too long while a company is standing still. Often one first collects the most telling traces only, and makes the image afterwards.' : 'Time enough to begin with the logs of other machines.'}` },
      '**Three clocks, one story.** The heart of most investigations is dull arithmetic. Each source has a time zone and an error. The laptop runs 94 seconds slow and writes local time, the firewall is 12 seconds fast and writes UTC:',
      { type: 'code', language: 'text', title: 'Before and after setting the clocks right (invented, and calculated by a small program)', code: 'as written                                      corrected, UTC\nlaptop       08:12:31  invoice.zip created     07:09:57  mail server  mail with a link delivered\nlaptop       08:13:05  viewer.exe started      07:13:50  firewall     first contact with 198.51.100.9\nlaptop       08:13:40  invoice.zip deleted     07:14:05  laptop       invoice.zip created\nmail server  07:09:57  mail delivered          07:14:39  laptop       viewer.exe started\nfirewall     07:14:02  first contact           07:15:09  firewall     41 MB sent\nfirewall     07:15:21  41 MB sent              07:15:14  laptop       invoice.zip deleted', notes: [
        { line: 2, text: 'If only the time zone is corrected, the file appears at 07:12:31, a minute and a half **before** the first contact. One would look for a memory stick that never existed.' },
        { line: 3, text: 'With both corrections, the contact comes first, and 15 seconds later the file is there. The conclusion: it was probably downloaded.' },
        { line: 6, text: 'After the program had started, 41 MB went out. That is a fact. What was in them, this list does not say.' },
        { line: 7, text: 'The file was deleted five seconds later. Its name survived in the drive’s books, and in this case nothing else.' },
      ] },
      '**What times mean.** NTFS stores times in UTC, in steps of 100 nanoseconds. FAT, on many memory sticks, stores local time, and the time of the last change only in steps of two seconds. Linux keeps the last access, the last change of the content, the last change of the metadata, and on newer file systems the birth. The last access is often not updated at every read, to save writing. So its absence proves nothing.',
      '**Memory.** An image of RAM contains running programs, open connections, commands that were typed, and sometimes keys. Volatility finds the lists of the kernel in it again. It is the only source for programs that never touched the drive. A good comparison: programs in the kernel’s own list against programs that are found by searching the whole memory. A difference needs an explanation.',
      '**Recovering content.** If the books still know a file, it can be read from its blocks. If not, one searches free space for typical beginnings and ends, for example of pictures. This is called carving. It returns content without name, place or time. And each file leaves a rest in its last block: a file of 7 KB in a unit of 32 KB leaves 25 KB, in which older data may survive.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A company after an incident', body: 'The question is seldom “who?”. It is “what did they reach, and are they gone?”. That decides whom to inform.', to: '/learn/incident-response' },
      { title: 'A court', body: 'The other side will ask for the notebook. A gap of one night in the list of custody can make the best finding worthless.' },
      { title: 'A lost holiday picture', body: 'Take the card out of the camera, make an image, and work on the image. The same method, at the kitchen table.', to: '/learn/how-file-systems-work' },
      { title: 'A phone', body: 'Files are encrypted one by one, with keys in a chip. Much can be found in a backup or in an account in the cloud, if the owner or a court allows it.', to: '/learn/mobile-security' },
    ] },
    { type: 'table', id: 'traces' },
    'A failure worked through, invented and common. On a Monday, a server of the bakery behaved strangely.',
    { type: 'concepts', items: [
      { name: 'What was done', body: 'A helpful administrator restarted it, ran a virus scan over the whole drive, deleted what it found, and reinstalled the shop on the same drive.' },
      { name: 'What was lost', body: 'The memory by the restart. The access times by the scan. The harmful files themselves by the deletion. And large parts of the free space by the new installation.' },
      { name: 'What was left', body: 'The logs that had been sent to another machine. They showed that somebody had been there for three weeks, and not what they had taken. All customers had to be informed.' },
      { name: 'The rule that followed', body: 'One page next to the server: do not switch off, do not repair, cut the network, call this number, write down the time.' },
    ] },
  ],
  parts: [
    'Sources of traces on one computer and around it. Next to each: how long it lasts, and how easily it lies.',
    { type: 'explorer', diagram: {
      label: 'Sources of evidence, from memory over files, free space and system traces to logs, network and cloud, all leading into a timeline and a report.',
      nodes: { ram: ['Memory', 0, 0, 'machines'], files: ['Files and times', 1, 0, 'machines'], free: ['Free space', 2, 0, 'machines'], sys: ['Traces of the system', 0, 1, 'code'], time: ['Timeline', 1, 1, 'logic'], logs: ['Logs elsewhere', 2, 1, 'machines'], net: ['Network records', 0, 2, 'connection'], report: ['Report', 1, 2, 'machines'], cloud: ['Cloud and accounts', 2, 2, 'connection'] },
      links: ['ram>sys', 'files>time', 'free>logs', 'sys>time', 'logs>time', 'net>report', 'time>report', 'cloud>report'],
    }, components: [
      { id: 'ram', name: 'Memory', purpose: 'Shows what is running now.', how: 'A copy is made while the computer runs, and searched later.', technical: 'It changes while it is being copied, so its parts do not all show the same moment.', inputs: 'A running system', outputs: 'Programs, connections, keys', connects: 'System traces', topic: 'memory-protection', common: 'Gone within seconds to minutes without power' },
      { id: 'files', name: 'Files and times', purpose: 'Show what was there and when it changed.', how: 'Names, sizes, owners and times from the books of the file system.', inputs: 'An image', outputs: 'A list with times', connects: 'Timeline', topic: 'file-systems', fails: 'Times can be set by anybody who may write.' },
      { id: 'free', name: 'Free space', purpose: 'May hold what was deleted.', how: 'Searching for known beginnings of files.', technical: 'On an SSD that is told which blocks are free, usually empty.', inputs: 'Blocks without an owner', outputs: 'Pieces without a name', connects: 'Files', topic: 'hdd-ssd' },
      { id: 'sys', name: 'Traces of the system', purpose: 'Show what was started and opened.', how: 'Lists that exist for convenience: recently used files, programs that start by themselves, timed jobs, histories.', technical: 'On Windows among others the registry and the event logs, on Linux the journal, shell histories and timed jobs.', inputs: 'Daily use', outputs: 'Hints with times', connects: 'Timeline', topic: 'digital-forensics' },
      { id: 'logs', name: 'Logs elsewhere', purpose: 'Confirm or contradict.', how: 'Mail server, firewall, directory, collector.', inputs: 'Events', outputs: 'Lines that the intruder could not reach', connects: 'Timeline', topic: 'security-operations', fails: 'Kept for only seven days, and the incident began a month ago.' },
      { id: 'net', name: 'Network records', purpose: 'Show who talked to whom, and how much.', how: 'Flow records, name lookups, sometimes recorded packets.', inputs: 'Traffic', outputs: 'Contacts and amounts', connects: 'Report', topic: 'network-defence' },
      { id: 'cloud', name: 'Cloud and accounts', purpose: 'Show sign-ins and changes in rented services.', how: 'The provider keeps records, and hands over what the contract and the law allow.', technical: 'There is no drive to take out. Snapshots and logs replace it. What was not switched on does not exist.', inputs: 'Use of services', outputs: 'Records', connects: 'Report', topic: 'cloud-security' },
      { id: 'time', name: 'Timeline', purpose: 'Brings everything into one order.', how: 'Correct each clock, convert to UTC, sort, and mark the source of each line.', technical: 'Plaso does this for hundreds of formats and easily yields millions of lines. The skill lies in asking for ten minutes and three sources.', inputs: 'Lists with times', outputs: 'A sequence', connects: 'Report', topic: 'digital-forensics' },
      { id: 'report', name: 'Report', purpose: 'Lets others check you.', how: 'Order, evidence with fingerprints, method, findings, limits.', technical: 'Each sentence is a fact with a source, a conclusion with its reasons, or an open question. The three are not mixed.', inputs: 'Findings', outputs: 'An answer', connects: 'Those who decide', topic: 'incident-response' },
    ] },
  ],
  system: [
    'Everything in this lesson works because other parts of a computer were built the way they are. Deleting is cheap because a file system only changes its books. Memory forgets without power because its cells leak. A drive hides wear by moving blocks, so an address is not a place. Whoever knows the machine knows where to look.',
    { type: 'mermaid', label: 'From question to report: order, collection with fingerprints, examination of a copy, analysis with a timeline, report, and back to the question if something is missing.', caption: 'NIST’s four phases, with the question before them. The way back is taken often.', code: `flowchart LR
  Q["Question<br/>and order"] --> C["Collect:<br/>image, fingerprint"]
  C --> E["Examine:<br/>get it readable"]
  E --> A["Analyse:<br/>timeline"]
  A --> R["Report"]
  A -- "a gap" --> C` },
    'Forensics and response pull in different directions. One wants to leave everything as it is, the other wants to be back at work. In [Incident response](/learn/incident-response) both have a place: first secure, then clean. Who decides when they clash is agreed before the bad day.',
  ],
  security: [
    'A small threat model for the evidence itself. Worth protecting: that it is complete, that it is unchanged, and the privacy of the people in it.',
    { type: 'concepts', items: [
      { name: 'Your own hands', body: 'The most common danger. Limited by: a write blocker, copies, and a written procedure.' },
      { name: 'The intruder', body: 'They erase logs and set times. Limited by: logs on other machines. Noticed by: a gap, a log that begins today, times that are too round.' },
      { name: 'Doubt', body: 'Somebody claims later that you changed something. Limited by: fingerprints at the earliest moment, and a list of custody without gaps.' },
      { name: 'Too much knowledge', body: 'An image contains a whole private life. Limited by: an order with limits, encrypted storage, few readers, and a date of deletion.' },
    ] },
    'What to prepare today, so that there is something to find one day:',
    { type: 'concepts', items: [
      { name: '1. The same time everywhere', body: 'All machines ask the same time servers, and write UTC where possible.' },
      { name: '2. Logs away from the machine', body: 'For months and not days.' },
      { name: '3. Recovery keys in a safe place', body: 'An encrypted drive without its key is evidence for nobody.' },
      { name: '4. One page for the first ten minutes', body: 'Do not switch off, do not repair, write down, call.' },
      { name: '5. An empty drive, a write blocker, a form', body: 'In a drawer that everybody knows.' },
      { name: '6. A practice run', body: 'With a memory stick of your own and files that you deleted yourself.' },
    ] },
    ...technically('Practise with images made for it, or with your own. Tools such as [Autopsy](/security/toolkit#autopsy) and [The Sleuth Kit](/security/toolkit#sleuth-kit) read an image without changing it. Before you trust a tool, let it examine an image whose contents you know.'),
  ],
  takeaways: [
    'Looking changes things. So work on a copy, and lock away the original.',
    'What disappears without power comes first, the drive second.',
    'A fingerprint proves that nothing changed since it was made. It proves nothing about the time before.',
    'Set every clock right before you sort. A minute can turn the story round.',
    'A time stamp is a hint. Agreement between independent sources is strong evidence.',
    'Write what you know, what you conclude, and what you do not know, and keep the three apart.',
  ],
  check: { questions: [
    ask('first', 'scenario', 'A server is running, and something is clearly wrong. What do you do first?',
      wrong('Restart it, to see whether the problem comes back', 'The memory with running programs and connections is lost.'),
      wrong('Run a full virus scan', 'It touches every file and may delete the evidence.'),
      right('Write down time and screen, and secure memory and connections', 'They disappear first. The drive can wait an hour.')),
    ask('hash', 'concept', 'Two fingerprints, one taken on Monday and one on Friday, are the same. What does that prove?',
      wrong('That nobody tampered with the drive before Monday', 'The first fingerprint only knows the state on Monday.'),
      right('That the data on Friday are the same as on Monday', 'That is all, and it is enough, if the list of custody covers the time before.'),
      wrong('That the content is true', 'A forged file has a fingerprint, too.')),
    ask('delete', 'choice', 'On which device is a deleted file most likely to be recovered a week later?',
      right('A memory card that has not been used since', 'The content is still there until something is written over it.'),
      wrong('The internal SSD of a laptop in daily use', 'The drive clears free blocks by itself, usually soon.'),
      wrong('An encrypted phone that was reset', 'The keys are gone, and what remains is noise.')),
    ask('created', 'concept', 'A file was created on Tuesday and last changed on the Monday before. How is that possible?',
      wrong('The clock must have been wrong', 'Possible, and there is a much more common reason.'),
      wrong('The file was forged', 'Do not jump there. An everyday act explains it.'),
      right('It was copied to this drive on Tuesday', 'In Windows, a copy gets a new creation time and usually keeps the time of the last change.')),
    ponder('sort', 'practice', 'Two logs tell of one evening. The door system writes local time, UTC+1, and is 3 minutes fast: “19:04 door opened with Ben’s card”. The server writes UTC and is correct: “17:58 Ben signed in at the console”, “18:00 folder copied”. Put them in order, and say what is proven and what is not.', 'The door: 19:04 local time is 18:04 UTC, and minus three minutes it is 18:01 UTC. So the order is: 17:58 sign-in at the console, 18:00 copying, 18:01 door opened with the card. That is odd: somebody was at the console in the room before Ben’s card opened the door. Proven are the three events, if the statement about the clocks is right. Not proven: that Ben was there at all, since a card and a password can be used by others, and that the door was opened from outside. Possible explanations: somebody was already in the room, the door also reports when it is opened from inside to leave, or the clock of the door is not 3 but 7 minutes fast. The next steps are to test the door’s clock, to ask what it records when somebody leaves, and to ask Ben without accusing.'),
    ponder('page', 'scenario', 'Write the page for the first ten minutes for a small company without specialists. At most seven lines. What did you leave out on purpose?', 'One. Do not switch it off, do not restart it, do not repair anything. Two. Take a photograph of the screen and note the time of a phone next to the time on the screen. Three. Pull the network cable or switch off the Wi-Fi, if data may be leaving or files are changing. Four. Call this number, by telephone and not by mail. Five. Write down who did what and when, from now on. Six. Nobody uses this device, and nobody else is told by mail or chat. Seven. Tonight’s backup is stopped, so that good copies are not overwritten. Left out on purpose: copying the memory, tools, names of programs. People who do this once in their life would lose time and evidence with it. The specialist on the phone can guide them. Three has a disadvantage, since the intruder notices it, and for a small company the gain is still greater.'),
  ] },
  related: [
    { label: 'When it has happened', to: '/learn/incident-response', why: 'The larger process of which forensics is a part.' },
    { label: 'How file systems work', to: '/learn/how-file-systems-work', why: 'Why deleted is not erased.' },
    { label: 'Memory technologies', to: '/learn/memory-technologies', why: 'Why RAM forgets and flash does not.' },
    { label: 'Rebuild a timeline', to: '/lab/defence/incident-timeline', why: 'Three machines with three clocks, and one story.' },
    { label: 'Fingerprints of files', to: '/security/projects/inspect-file-hashes', why: 'Prove for a whole folder that nothing changed.' },
    { label: 'Cold boot', to: '/security/flaws#cold-boot', why: 'Memory forgets more slowly than one thinks.' },
  ],
  references: [
    cite('nist80086', 'The four phases, images and write blockers, slack space, and what file times mean.'),
    cite('rfcEvidence', 'The order of volatility, and what to avoid while collecting.'),
    cite('cisaChainCustody', 'What a chain of custody records, and why gaps matter.'),
    { title: 'File Times', publisher: 'Microsoft Learn', url: 'https://learn.microsoft.com/en-us/windows/win32/sysinfo/file-times', supports: 'NTFS stores UTC in steps of 100 nanoseconds, FAT local time with coarse steps.' },
    cite('manInode', 'The four time stamps of a file on Linux, and when they change.'),
    cite('volatility', 'What can be read from a copy of memory.'),
    cite('plaso', 'Making one timeline out of many sources.'),
  ],
} satisfies Lesson
