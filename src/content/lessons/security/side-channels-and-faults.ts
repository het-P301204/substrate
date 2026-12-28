import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'side-channels-and-faults',
  intro: {
    what: 'A chip can keep a secret perfectly in its output and still betray it by the way it behaves: how long it takes, how much power it draws. And a chip that is disturbed at the wrong moment can make a mistake that opens a door. The first is a side channel, the second a fault attack.',
    why: 'Bank cards, passports, door locks and phones lie in the hands of people who may study them for weeks. Mathematics protects the message. It does not protect the circuit that does the calculating.',
    problem: 'Both weaknesses stay invisible in normal tests. The device does everything it should. Whoever has never heard of them will build them in without knowing it, often in one comfortable line of code.',
    where: 'Wherever a device must keep a key from the person who holds it, and in a milder form wherever a program compares a password.',
    engineer: 'You need no laboratory for the most important part. Choose the right library, the right chip and the right reaction to an error. Then most of this lesson is already done for you by people who had the laboratory.',
  },
  simple: [
    { type: 'statement', text: 'A safe with a number lock is made of the best steel. But if the right number is reached, the wheel clicks. Very softly. Whoever puts an ear to the door does not need a drill.' },
    'The steel stands for the [[encryption]]. It is as strong as promised. The click is the [[side-channel]]: something that the maker never intended to say. With electronics it is rarely a sound. It is **time**, **power**, **warmth** or **radio noise**.',
    'The simplest example is one that you can understand without any electronics. Somebody guards a gate and asks for a four-digit code. They compare digit by digit, and shake their head at the first wrong one. If the first digit is wrong, the head shakes at once. If it is right, it takes a tiny bit longer. After ten attempts you know the first digit. After ten more, the second. Forty attempts instead of ten thousand.',
    'The repair is just as simple: the guard always listens to the whole code, and only then answers. Same time for every answer. In a program this is one line, if you know that you need it.',
    'The second part of this lesson is about a guard who can be **startled**. Somebody bangs a door at just the moment when the guard is about to compare. The guard loses the thread and waves you through. For a chip, the bang is a short dip in its supply voltage, a clock pulse that comes too early, or a flash of a magnetic field. For a moment, a transistor does not keep up, and one instruction goes wrong. This is called a **glitch**.',
    'Here, too, the answer is ordinary common sense. Ask twice, in two different ways. If the answers differ, say no and ring the bell. And have a guard who notices when somebody is banging doors.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Side channel', body: 'Information that leaves through behaviour and not through the output.', term: 'side-channel' },
      { name: 'Constant time', body: 'Code whose duration does not depend on a secret. It may depend on the length of a public message.' },
      { name: 'Simple power analysis', body: 'Reading a single recording of the power consumption: here a multiplication, there none.' },
      { name: 'Differential power analysis', body: 'Statistics over many recordings. Even a signal far smaller than the noise comes out by averaging.' },
      { name: 'Fault injection', body: 'Disturbing a circuit on purpose, through voltage, clock, field or light, so that it errs.', term: 'fault-injection' },
      { name: 'Glitch', body: 'A very short disturbance: a dip, a spike, a clock edge too many.' },
      { name: 'Masking', body: 'Mixing a secret with fresh random numbers before calculating, so that no single value belongs to the secret alone.' },
      { name: 'Fail closed', body: 'If anything is odd, the answer is no.' },
    ] },
    'How much does averaging help? Noise that is purely random shrinks with the square root of the number of recordings. A signal that is 20 times smaller than the noise is as large as the noise after 400 of them, and clearly visible after some thousands. So “it is hidden in the noise” is not a protection by itself. It is a question of how often a key is used.',
    { type: 'formula', tex: 'n = \\left(\\frac{k\\,\\sigma}{s}\\right)^2', inputs: [
      { symbol: 's', name: 'size of the signal', unit: 'mV', min: 0.01, max: 10, value: 0.1, log: true },
      { symbol: 'σ', name: 'size of the noise', unit: 'mV', min: 0.1, max: 10, value: 2, log: true },
      { symbol: 'k', name: 'wanted distance from the noise', unit: '', min: 1, max: 5, value: 4, step: 1 },
    ], result: { symbol: 'n', name: 'uses of the key until it shows', unit: '', of: (v) => Math.max(1, ((v.k * v['σ']) / v.s) ** 2) }, say: (_, n) => `${n < 2 ? 'One recording is enough. The design leaks openly.' : n < 1e4 ? `About ${Math.round(n).toLocaleString('en-GB')} uses. A design should change its key long before that. Below this number the secret is less certain, not invisible, and better methods need fewer recordings.` : `About ${n.toExponential(1).replace('e+', ' × 10^')} uses. Noise and masking push this number up, and a limit on uses keeps you below it.`}` },
  ],
  inside: [
    'A door controller with a card reader checks a key. Follow one check, once careless and once careful. The controller is invented, and the walk shows where a design gives something away and where it holds.',
    { type: 'walk', title: 'One check, seen from inside and outside', diagram: {
      label: 'A reader passes a code to the processor, which compares it with a key in a key store. Supply and clock feed the processor. Monitors watch them. A decision opens the lock, and a counter remembers failures.',
      nodes: { reader: ['Reader', 0, 1, 'connection'], cpu: ['Processor', 1, 1, 'code'], keys: ['Key store', 2, 1, 'matter'], supply: ['Supply and clock', 1, 0, 'matter'], monitor: ['Monitor', 2, 0, 'logic'], decide: ['Decision, twice', 1, 2, 'logic'], lock: ['Lock', 0, 2, 'machines'], count: ['Failure counter', 2, 2, 'matter'] },
      links: ['reader>cpu: code', 'cpu<>keys: compare', 'supply>cpu', 'supply>monitor: watched', 'cpu>decide', 'decide>lock: open', 'decide<>count'],
      frames: [{ name: 'Inside the case', from: [1, 0], to: [2, 2] }],
    }, steps: [
      { title: 'A code arrives', body: 'It comes from outside, so it may be anything, and it may come a thousand times.', at: ['reader', 'cpu'] },
      { title: 'The careless comparison', body: 'Stop at the first difference. It is quick, and its duration says how much was right.', technical: 'Ordinary comparison functions of most languages do exactly this. They are meant for sorting, not for secrets.', at: ['cpu', 'keys'] },
      { title: 'The careful one', body: 'Look at every byte, collect the differences, decide at the end.', technical: 'Better still: compare a keyed fingerprint of both, or let the key store do the comparison, so that the secret never enters the processor.', at: ['cpu', 'keys'] },
      { title: 'Power tells on it as well', body: 'Each bit that flips costs a little current. A recording of the supply is therefore a blurred diary of the calculation.', technical: 'Paul Kocher and colleagues described this in 1999, and showed that a key could be found with a modest measuring device. Everything since then builds on it.', at: ['supply', 'cpu'] },
      { title: 'A bang at the door', body: 'The voltage dips for some nanoseconds, just when the decision is made.', technical: 'A logic path needs time to settle. If voltage falls or the clock edge comes early, a register stores a value that is not finished.', at: ['supply', 'cpu', 'decide'] },
      { title: 'The monitor notices', body: 'A small circuit watches voltage and clock. If one leaves its range, the chip restarts in a safe state.', technical: 'The list of hardware weaknesses calls its absence CWE-1247: improper protection against voltage and clock glitches.', at: ['monitor', 'supply'] },
      { title: 'Asked twice', body: 'The decision is made twice, in different ways, with a random pause between them. Both must say yes.', technical: 'Values for yes and no differ in many bits, for example 0x3CA5 and 0xC35A. One flipped bit then gives neither of the two, and that means no.', at: ['decide', 'lock'] },
      { title: 'The memory of failures', body: 'The counter goes up **before** the comparison and is cleared after a success. So cutting the power in time does not buy a free attempt.', at: ['decide', 'count'] },
    ] },
    'In the [[root-of-trust]] of a device, the same two questions stand behind every line: does it always take equally long, and what happens if this instruction is skipped?',
  ],
  deep: [
    ...simply(
      'Why does power depend on the data at all? A bit is a tiny charge on a wire. If the wire keeps its value, almost nothing flows. If it changes, a little current flows. Writing a number with many changing bits costs more than writing one with few. You could compare it with a staircase: from the creaking you can tell whether one person goes up or eight.',
      'How do you make a staircase silent? There are three ways, and good chips use all of them.',
      { type: 'concepts', items: [
        { name: 'Make it regular', body: 'Every step creaks equally. The chip does the same work for each value, even if some of it is not needed.' },
        { name: 'Make it confusing', body: 'Somebody runs up and down as well. The chip mixes in random numbers, and pauses that differ each time.' },
        { name: 'Go up less often', body: 'A key that is used only ten times gives ten recordings and no more. Then it is replaced.' },
      ] },
      'And who has to do this? The makers of the chip and of the cryptographic library. Not you. For you there remain four decisions: use a well-known library, use a chip that was tested for it if the device may fall into strange hands, give each device its own key, and let a wrong code cost time.',
      'That last one is the cheapest protection in the world. If after five wrong codes the lock waits a minute, then forty attempts are no longer a matter of seconds.',
      { type: 'expand', title: 'Has this ever harmed me?', text: 'Probably not directly. Such attacks need the device in hand, time and knowledge. They are worth it where one key opens many doors: a card system in which all cards share a secret, or a game console. That is the most important lesson for a designer. If each device has its own key, all this effort yields one device.' },
    ),
    ...technically(
      '**Time.** Kocher showed in 1996 that private-key operations whose duration depends on the key can be measured until the key is known. Three sources matter in software: branches on secret bits, table look-ups whose address depends on a secret (the cache makes them visible), and instructions with variable duration, such as division on many processors. The answer is to write none of them for secret data, or better, to use code whose authors have proven it.',
      { type: 'code', language: 'python', title: 'compare.py: count the steps, not the time (Python 3, run on this computer)', code: 'import hmac\n\nSECRET = "4711"                       # invented, for this program only\n\ndef early(guess):                     # stops at the first wrong digit\n    steps = 0\n    for a, b in zip(guess, SECRET):\n        steps += 1\n        if a != b:\n            return False, steps\n    return len(guess) == len(SECRET), steps\n\ndef steady(guess):                    # always looks at every digit\n    difference, steps = len(guess) ^ len(SECRET), 0\n    for a, b in zip(guess, SECRET):\n        steps += 1\n        difference |= ord(a) ^ ord(b)\n    return difference == 0, steps\n\nfor guess in ("0000", "4000", "4700", "4710", "4711"):\n    print(guess, "early", early(guess), "steady", steady(guess))\nprint("ready-made:", hmac.compare_digest("4711", SECRET))\n\n# 0000 early (False, 1) steady (False, 4)\n# 4000 early (False, 2) steady (False, 4)\n# 4700 early (False, 3) steady (False, 4)\n# 4710 early (False, 4) steady (False, 4)\n# 4711 early (True, 4) steady (True, 4)\n# ready-made: True', notes: [
        { line: 9, text: 'Here the number of steps begins to depend on the secret.' },
        { line: 17, text: 'Differences are collected with exclusive or. There is no branch on a secret.' },
        { line: 22, text: 'In real programs, use the ready-made function. A compiler may undo a careful loop of your own.' },
        { line: 24, text: 'One, two, three, four: until the code is right, the left number is one more than the correct digits at the start. The right one says nothing. The right one says nothing.' },
      ] },
      'The arithmetic of the careless version. For a code of six digits, an honest search needs up to 1,000,000 attempts. A search that learns digit by digit needs ten for each place, so up to 60.',
      '**Power and fields.** Simple analysis reads the structure of one trace: squares and multiplications of a careless RSA look different. Differential analysis guesses a small part of the key, predicts one bit of an intermediate value for each of many recordings, sorts them into two heaps and subtracts the averages. Only for the right guess does a difference remain. It attacks a key in pieces, and this is why the length of the key does not help. Electromagnetic measurement does the same without touching the supply.',
      { type: 'concepts', items: [
        { name: 'Balance', body: 'Circuits in which each step switches the same number of nodes. Expensive in area, never perfect.' },
        { name: 'Masking', body: 'Split every secret value into shares that are random one by one. An attacker then has to combine several points of a trace, and noise counts several times over.' },
        { name: 'Shuffling and jitter', body: 'Order and pauses vary. This multiplies the number of recordings, and does not remove the leak.' },
        { name: 'Protocol', body: 'Derive a fresh key for each session or each few messages. It is the most robust measure, because it does not depend on the quality of a circuit.' },
      ] },
      '**Faults.** A disturbance can skip an instruction, change a value, or corrupt a calculation. With the usual fast way of calculating RSA, in two halves (CRT), a single faulty signature can be enough to compute the private key, which is why libraries check a signature before they hand it out. Countermeasures act at three heights. In the chip: sensors for voltage, clock, temperature and light, and a filtered internal supply. In the program: repeated checks, control-flow counters, constants that differ in many bits, default to refuse. In the system: a limit on attempts, one key for each device.',
      '**Who confirms it?** FIPS 140-3 has four levels for cryptographic modules, and the higher ones also cover physical protection and unusual conditions. Such a certificate names a module, a version and a level. It is no statement about the whole product around it.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A bank card', body: 'It gets power and clock from a stranger’s reader. So it needs all of these protections inside, at a price of some cents.', to: '/learn/designing-secure-hardware' },
      { title: 'A smart lock', body: 'A wrong code costs time, a key belongs to one lock, and the comparison happens in a secure element.', to: '/how-things-work/smart-lock' },
      { title: 'A web server', body: 'It compares tokens with a constant-time function. Over the internet, the network adds a lot of noise, but the correct function costs nothing.', to: '/learn/tls-and-certificates' },
      { title: 'A modern processor', body: 'Its cache is a side channel between programs. The same idea on a different scale.', to: '/learn/cpu-vulnerabilities' },
    ] },
    'A worked failure, invented and typical. A maker of parcel lockers notices that one locker opens now and then although nobody entered a valid code.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'Eleven openings without a code in a month, all in one place, all in the evening, when the lifts in the building were busy.' },
      { name: 'What it was', body: 'No attacker. The supply dipped whenever a lift started. The brown-out detector had been switched off during development, because it “caused restarts”. So the processor went on with too little voltage, and a variable that should have been 0 was sometimes something else. The program opened for every value except 0.' },
      { name: 'What helped', body: 'Detector on, more capacitance, and one exact value for “open” in place of “anything but 0”. Three changes that would also stop somebody who dips the voltage on purpose.' },
      { name: 'The lesson', body: 'Nature is the first fault attacker. A design that treats every oddity as a no is safer against both.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The building blocks of a chip that resists: protected supply, clock, sensors, random numbers, masked crypto unit, key store, checking program and response unit.',
      nodes: { supply: ['Internal supply', 0, 0, 'matter'], clock: ['Own clock', 1, 0, 'matter'], sensors: ['Sensors', 2, 0, 'logic'], random: ['Random numbers', 0, 1, 'logic'], crypto: ['Masked crypto unit', 1, 1, 'machines'], store: ['Key store', 2, 1, 'matter'], program: ['Careful program', 1, 2, 'code'], response: ['Response', 2, 2, 'logic'] },
      links: ['supply>clock', 'clock>crypto', 'sensors<>clock', 'random>crypto: masks', 'crypto<>store', 'program<>crypto', 'program>response'],
    }, components: [
      { id: 'supply', name: 'Internal supply', purpose: 'Keeps disturbances out and secrets in.', how: 'A regulator and capacitors on the chip smooth what comes from outside, in both directions.', inputs: 'Outside voltage', outputs: 'A steady inner voltage', connects: 'Everything', topic: 'power-regulation' },
      { id: 'clock', name: 'Own clock', purpose: 'Does not let anybody else set the pace.', how: 'An oscillator on the chip, sometimes with a pace that varies on purpose.', inputs: 'Supply', outputs: 'Ticks', connects: 'All logic', topic: 'clock-signals' },
      { id: 'sensors', name: 'Sensors', purpose: 'Notice when somebody bangs the door.', how: 'They watch voltage, clock, temperature and sometimes light.', technical: 'Their limits are a compromise. Too tight, and a cold morning looks like an attack.', inputs: 'Conditions', outputs: 'An alarm', connects: 'Reset and response', topic: 'fault-injection' },
      { id: 'random', name: 'Random numbers', purpose: 'Supply fresh confusion for each calculation.', how: 'Physical noise, tested while running.', inputs: 'Noise', outputs: 'Masks, pauses, keys', connects: 'Crypto unit', topic: 'encryption-hardware', fails: 'If it stands still, masks protect nothing.' },
      { id: 'crypto', name: 'Masked crypto unit', purpose: 'Calculates with split secrets.', how: 'No wire carries a secret value by itself.', inputs: 'Data, masks, a key slot', outputs: 'Results', connects: 'Key store', topic: 'encryption-hardware' },
      { id: 'store', name: 'Key store', purpose: 'Holds one key for this device, not for all.', how: 'Only the crypto unit reads it.', inputs: 'Keys from the factory', outputs: 'Nothing readable', connects: 'Crypto unit', topic: 'device-identity' },
      { id: 'program', name: 'Careful program', purpose: 'Asks twice, and always takes equally long.', how: 'Checks are repeated, and unusual values mean no.', inputs: 'Requests', outputs: 'Decisions', connects: 'All units', topic: 'side-channels', fails: 'A compiler removes a second check that seems superfluous. Read the machine code of such places.' },
      { id: 'response', name: 'Response', purpose: 'Turns an alarm into an action.', how: 'Restart, wait longer, or erase keys in the last resort.', inputs: 'Alarms and failures', outputs: 'A safe state', connects: 'Everything', topic: 'defensive-analysis', fails: 'A response that is too harsh destroys honest devices in a thunderstorm.' },
    ] },
  ],
  system: [
    'Where does this stand among all other dangers? For a device that hangs on a wall, an open debug port or a shared password is reached long before anybody measures a current. So these protections come after the basics, and only where a device holds something that is worth weeks of work.',
    { type: 'mermaid', label: 'A decision: does the device hold a secret worth weeks of work? Is the same secret in many devices? Then choose a tested chip, otherwise library, limits and basics.', caption: 'Two questions decide most of it.', code: `flowchart TD
  A["Can a stranger hold the device?"] -- no --> B["Constant-time library,<br/>limit on attempts"]
  A -- yes --> C["Does one secret open many devices?"]
  C -- yes --> D["Change that first:<br/>one key for each device"]
  C -- no --> E["Is one device worth weeks?"]
  D --> E
  E -- no --> B
  E -- yes --> F["Tested secure element,<br/>sensors on, checked twice"]` },
    'The threat model in four lines. Worth protecting: long-lived keys. From whom: people with the device in hand, time and a laboratory. Main threats: measured time and power, skipped checks. What remains: a determined laboratory, which should gain only one device.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: '1. One key for each device', body: 'It turns a disaster into an incident.' },
      { name: '2. A known library, a ready-made comparison', body: 'No cryptography of your own, no comparison of secrets with `==`.' },
      { name: '3. Limits', body: 'Attempts cost time, counted before the check. Session keys live briefly.' },
      { name: '4. Detectors on', body: 'Brown-out, clock monitor, watchdog. A restart that annoys you in the laboratory is a question about your supply.' },
      { name: '5. Fail closed', body: 'Exact values for yes, no as the default, decisions of weight made twice.' },
      { name: '6. A tested chip', body: 'For secrets that are worth a laboratory. Read which level and which version the certificate names.' },
      { name: '7. Test your own', body: 'Only on boards of your own, and ask only: does time depend on the secret? A counter in the simulator already answers much.' },
    ] },
    ...technically('A remark on review. Leakage tests such as a comparison of traces with fixed and with random input tell whether something depends on the data. They do not tell how hard it is to use. Write both the test and its limit into the report, as described in the lesson on testing the security of a device.'),
  ],
  takeaways: [
    'A secret can leave through time, power, field or sound although the output is flawless.',
    'Compare secrets in constant time, with a ready-made function. Never stop at the first difference.',
    'Averaging beats noise. Fresh keys and limits beat averaging.',
    'A disturbed chip can skip a check. Check twice, use exact values, and let every doubt mean no.',
    'Detectors for voltage and clock belong switched on. They catch bad supplies as well as attackers.',
    'One key for each device limits the gain of the best laboratory to one device.',
  ],
  check: { questions: [
    ask('early', 'concept', 'Why does a comparison that stops at the first wrong digit give a code away?',
      right('Its duration shows how many digits at the start were right', 'So the code can be found digit by digit, with dozens of attempts and not with thousands.'),
      wrong('It sends the correct digits back', 'The output says only yes or no. The time says more.'),
      wrong('It uses more memory', 'Memory does not matter here.')),
    ask('noise', 'choice', 'A signal is 10 times smaller than the noise. Is it safe?',
      wrong('Yes, since noise always wins', 'Noise shrinks when you average, and the signal stays.'),
      right('Not if the same key is used many times', 'After 100 recordings, noise and signal are equally large. After a few thousand, the signal stands out.'),
      wrong('Yes, if the key is long enough', 'These methods attack a key in small pieces. Length does not help.')),
    ask('brownout', 'scenario', 'A colleague switches off the brown-out detector because the board “keeps restarting”. What do you say?',
      wrong('Good, a stable device is a safe device', 'It is not stable. It merely no longer admits it.'),
      wrong('Turn it off, but only in the finished product', 'There it is needed most.'),
      right('Switch it on again and find out why the supply dips', 'The detector reports a real fault. Without it, the chip calculates with too little voltage, and may take a wrong turn at a check.')),
    ask('twice', 'concept', 'Why are 0x3CA5 and 0xC35A better values for yes and no than 1 and 0?',
      right('One flipped bit does not turn the one into the other', 'They differ in all 16 bits. A disturbed value is neither of the two, and is treated as no.'),
      wrong('They are secret', 'They need not be. Their distance is what counts.'),
      wrong('The processor compares them faster', 'It does not. A little more work is the price.')),
    ponder('lock', 'practice', 'Write down the steps with which a door controller should check a code, so that neither time nor a power cut helps a stranger.', 'First increase the failure counter in permanent memory. If it is above the limit, wait. Then compare the whole code in constant time, or a keyed fingerprint of it. Compare again in a second way. Only if both results have the exact value for yes, clear the counter and open. Every other value means no, and the reaction to no always takes equally long. If the power is cut in between, the counter has already gone up, so nothing is gained.'),
    ponder('worth', 'scenario', 'A company makes garden lamps with a radio and asks whether it needs a chip with protection against power analysis. What do you answer?', 'Probably not. I would ask what the device holds. If every lamp has its own key, a laboratory that spends weeks gains one lamp. Then the money is better spent on basics: signed updates, a locked debug port, a library with constant-time functions, detectors switched on. If all lamps share one key, a protected chip would be the wrong repair. The shared key has to go. The answer would change if the lamp controlled something valuable, or if a contract demanded an evaluated chip.'),
  ] },
  related: [
    { label: 'What power gives away', to: '/visualizations/power-trace', why: 'A made-up chip and three remedies.' },
    { label: 'Threats by touch', to: '/security/tables#physical-threats', why: 'All physical threats on the same points.' },
    { label: 'Designing secure hardware', to: '/learn/designing-secure-hardware', why: 'Where these protections stand in a whole design.' },
    { label: 'Signals and noise on boards', to: '/learn/signals-and-noise-on-boards', why: 'Why a supply dips, and why every switch radiates.' },
    { label: 'Inside a MOSFET', to: '/learn/inside-a-mosfet', why: 'Where the current of a changing bit goes.' },
    { label: 'Where to put the key', to: '/security/projects/key-storage-design', why: 'A project: five places, four attackers.' },
  ],
  references: [
    cite('kocherTiming', 'Finding private keys from the duration of calculations, and ways to prevent it.'),
    cite('kocherDpa', 'Simple and differential power analysis, the use of averaging, and countermeasures.'),
    cite('cweHwView', 'Missing protection against glitches and physical side channels as named weaknesses of hardware.'),
    cite('sideChannel', 'What counts as a side channel.'),
    cite('fips1403', 'Four levels of requirements for cryptographic modules.'),
    cite('etsi303645', 'Protection of stored secrets and limits on guessing for consumer devices.'),
  ],
} satisfies Lesson
