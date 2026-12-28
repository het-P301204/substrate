import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'what-is-cybersecurity',
  intro: {
    what: 'The words and the way of thinking behind every protection of computers and data: what is worth protecting, what could happen to it, and what you do about it.',
    why: 'Without these words, security turns into a pile of products and warnings. With them you can look at a phone, a shop or a power station and ask the same five questions.',
    problem: 'Nobody can protect everything against everybody. Time and money are limited, protections get in the way of work, and whoever fears everything equally ends up protecting nothing well.',
    where: 'In every decision about a click, a purchase, a setting or a design. A person with one phone decides about security as often as a bank does, only with less paper.',
    engineer: 'Security is a property of a whole system, including its people. It is never finished. The honest question is whether the effort fits the danger, and whether somebody would notice when it went wrong.',
  },
  simple: [
    { type: 'statement', text: 'A bakery locks its front door, and leaves the window to the yard open because of the heat.' },
    'What does this bakery want to protect? The till, certainly. The recipes, perhaps. The oven, because without it there is no bread tomorrow. And the list of customers who pay monthly, with their addresses. These four things are worth something for different reasons, and they call for different protection. A lock helps the till. A copy in another place helps the list. Neither helps the oven when the power fails.',
    'Cybersecurity is the same thinking, applied to computers and to what is stored in them. It begins with a plain question: **what would hurt, if it were gone, changed or read by others?** Only then come locks.',
    'Next you ask what could happen. Somebody could steal the laptop from the counter. An employee could delete the wrong folder. A false mail could persuade somebody to type in a password. Water could drip from the ceiling. None of these needs an evil genius, and two of them need no evil at all.',
    'Then you look for the open windows. A laptop without a password is one. A folder without a copy is another. A danger and an open window together make something you have to take seriously. A danger without a window can wait, and so can a window that nobody and nothing could reach.',
    'At last you decide. Some windows you close. For some things you make a copy. A few dangers you accept with open eyes, because the cure would cost more than the harm. This last decision is part of security as well. The only bad version of it is the one that nobody made.',
  ],
  fundamentals: [
    'Seven words carry the whole subject. They are often mixed up, and most confusion about security comes from that.',
    { type: 'concepts', items: [
      { name: 'Asset', body: 'Anything worth protecting: data, a machine, a service, a good name, a person’s safety.' },
      { name: 'Threat', body: 'Something that could do harm to an asset. It may be a person, an accident or the weather.', term: 'threat' },
      { name: 'Vulnerability', body: 'A weakness that a threat could use: in a design, in a program, in a setting or in a habit.', term: 'vulnerability' },
      { name: 'Exploit', body: 'A way of using one particular vulnerability.', term: 'exploit' },
      { name: 'Risk', body: 'How likely the harm is, taken together with how bad it would be.', term: 'risk' },
      { name: 'Security control', body: 'Whatever makes a risk smaller: a lock, a rule, a check, a copy, a trained eye.', term: 'control' },
      { name: 'Attack surface', body: 'All places at which something from outside can get in, or something from inside can get out.', term: 'attack-surface' },
    ] },
    { type: 'table', id: 'security-words' },
    'What do you want to keep? Three goals are named in nearly every definition: **confidentiality**, only the right people can read it; **integrity**, it is complete and unchanged; **availability**, it is there when you need it. Their English initials spell CIA, which has nothing to do with the agency. Other goals grew around them.',
    { type: 'table', id: 'security-goals' },
    'The goals pull in different directions. Ten copies make data more available and give ten places from which it can be stolen. A very long password keeps strangers out, and on a bad day it keeps you out too. Choosing the right mixture is the work.',
  ],
  inside: [
    'A drawing helps. This one shows the invented company that you will meet on many pages here: Northwind Bakery, with two shops, an office and a little cloud. The frame marks what the bakery controls itself. Every line that crosses the frame is a [[trust-boundary]]: a place where something arrives that must be checked before it is believed.',
    { type: 'walk', title: 'One customer list, five questions', diagram: {
      label: 'A customer and a stranger outside, the shop counter, the office laptop and the file server inside the bakery, and a copy at a storage service outside.',
      nodes: { customer: ['Customer', 0, 0, 'machines'], shop: ['Shop counter', 1, 0, 'machines'], server: ['File server with the list', 2, 0, 'code'], copy: ['Copy, elsewhere', 3, 0, 'code'], stranger: ['Somebody outside', 0, 1, 'connection'], laptop: ['Office laptop', 1, 1, 'machines'], log: ['Record of access', 2, 1, 'logic'] },
      links: ['customer<>shop: orders', 'shop<>server', 'server>copy: every night', 'stranger>laptop: mail', 'laptop<>server', 'server>log'],
      frames: [{ name: 'Under the control of the bakery', from: [1, 0], to: [2, 1] }],
    }, steps: [
      { title: 'What is worth something?', body: 'The list of 300 customers with a monthly bill. If it is lost, nobody can be charged. If it becomes public, 300 people have a reason to be angry.', technical: 'The list of 300 customers with a monthly bill. Rate each goal on its own: here integrity and availability matter most to the daily work, confidentiality matters most to the customers and to the law on personal data.', at: ['server'] },
      { title: 'What could happen?', body: 'The disk of the server dies. A mail persuades somebody to give away a password. Somebody at the counter changes an entry by mistake.', technical: 'The disk of the server dies, a mail coaxes a password out of somebody, an entry is changed by mistake: failure, deliberate act, error. A list that contains only attackers is incomplete.', at: ['stranger', 'laptop', 'shop'] },
      { title: 'Where is the open window?', body: 'The counter uses one shared login that may change everything. The laptop needs only a password. The copy has never been tried.', technical: 'A shared login at the counter that may change everything is a weakness of design. A laptop that asks only for a password is one of configuration. A copy that was never tried is one of operation.', at: ['shop', 'laptop', 'copy'] },
      { title: 'How bad, and how likely?', body: 'A wrong click at the counter happens every month and costs an hour. A lost list happens perhaps once in ten years and would cost weeks.', technical: 'A wrong click every month that costs an hour, and a lost list once in ten years that costs weeks, cannot be compared by gut feeling. The lesson on risk shows two ways to put them in order.', at: ['server'] },
      { title: 'What do you do?', body: 'The counter may only read and add. The office gets a second proof at sign-in. The copy is restored once as a test. And the server writes down who opened the list.', technical: 'Fewer rights at the counter limit, a second proof at sign-in prevents, a tested copy repairs, a record of access detects. A set that contains only the kind that prevents leaves you blind when it fails.', at: ['shop', 'laptop', 'copy', 'log'] },
    ] },
    'The whole exercise takes half an hour and costs nothing. It would have found the open window in the yard.',
  ],
  deep: [
    ...simply(
      '**Several layers.** Think of an onion, or of a castle with a moat, a wall and a tower. If one layer has a hole, the next one still stands. A mail filter catches most false mails. Whoever still gets one meets a colleague who has learned to be suspicious. If the password is given away all the same, the second proof is missing. And if even that fails, the record shows a sign-in at three in the morning. The experts call it [[defence-in-depth|defence in depth]].',
      '**Small keys.** The person who bakes needs the key to the bakehouse, and none to the safe. That is no insult. If the key gets lost, less is lost with it. The rule is called [[least-privilege|least privilege]], and it holds for programs as much as for people. A torch app that wants to read your contacts has asked for too big a key.',
      '**No trust because of the place.** In the past, whoever sat in the office was trusted. Today somebody may sit in the office network who has never entered the building. So each door asks again, even inside. This is the idea behind the words [[zero-trust|zero trust]].',
      '**Safe from the start.** A lock that comes with the key 0000 will stay at 0000 in many houses. So a good product arrives with its doors closed, and you open what you need.',
      '**Noticing and recovering.** Something will get through one day. Then two things count: how soon you notice, and how fast you are back. A fire alarm and a second set of plans are as much a part of security as a fireproof door.',
      '**Who would do that?** Most attackers are neither geniuses nor interested in you. They try millions of doors and take the ones that open. That is good news: a few simple habits move you out of the group that is worth the effort. It is different if somebody wants something from you in particular. Then the simple habits are still needed, and no longer enough.',
    ),
    ...technically(
      '**Security has several fields, and they need each other.** Information security protects information in any form, on paper too. Cybersecurity means the part that involves computers and networks. Hardware security asks whether the machine itself deserves trust. Physical security means doors, cameras and guards. Operational security, in short, asks what your habits reveal and who follows which procedure. Network and cloud security name the place where controls are applied. The borders between them are drawn differently by different authors.',
      '**Design principles from 1975.** Saltzer and Schroeder listed eight, because nobody knew how to build a system without flaws. Fifty years later nobody knows it either, and the list still holds. Four of them return on nearly every page of this site:',
      { type: 'concepts', items: [
        { name: 'Economy of mechanism', body: 'Keep the protecting part small and simple. Mistakes in it are not noticed in normal use, so somebody must be able to read it.' },
        { name: 'Fail-safe defaults', body: 'Say what is allowed. What nobody thought of is then refused, and a mistake shows itself by a complaint.' },
        { name: 'Complete mediation', body: 'Check every access, every time. An answer that was remembered from yesterday may be wrong today.' },
        { name: 'Open design', body: 'The protection must hold although everybody knows how it works. Only the key is secret.' },
      ] },
      'The other four are separation of privilege (two keys for important things), least privilege, least common mechanism (share little between users) and psychological acceptability: if a protection is hard to use, people go round it.',
      '**What layers really give.** If an attack must pass several independent controls, its chance of success is the product of the single chances:',
      { type: 'formula', tex: 'P = p^{\\,n}', inputs: [
        { symbol: 'p', name: 'chance to pass one layer', unit: '', min: 0.05, max: 0.9, value: 0.3, step: 0.05 },
        { symbol: 'n', name: 'independent layers', unit: '', min: 1, max: 6, value: 3, step: 1 },
      ], result: { symbol: 'P', name: 'chance to pass all of them', unit: '', of: (v) => v.p ** v.n }, say: (v, r) => `Of 1,000 attempts about ${Math.round(1000 * r) || 'none'} get${Math.round(1000 * r) === 1 ? 's' : ''} through. ${v.n < 2 ? 'With one layer, everything depends on it.' : 'This holds only if the layers fail independently.'}` },
      'The word **independent** carries all the weight. Three controls that depend on the same administrator account are one layer in disguise: whoever takes that account passes all three at once. When you plan layers, ask for each pair what single event would defeat both.',
      '**Four jobs of a control.** It can prevent, detect, limit or repair. The Cybersecurity Framework of NIST, version 2.0, orders the work in a similar way, into six functions: govern, identify, protect, detect, respond, recover. Only one of the six is about keeping something out.',
      '**Severity is no risk.** The CVSS system gives a published vulnerability a number from 0 to 10 for its severity. The number that is usually published is the base score. It does not know whether you use the product, whether the service can be reached, or what is stored behind it. A 9.8 on a test machine without a network may be less urgent than a 6.5 on the till.',
      '**Two kinds of attackers.** For the indiscriminate kind, attacks are a trade in large numbers: scan everything, use what is known, move on. Updates, a second factor and copies ruin the trade. The targeted kind has patience and a reason to choose you. Against it, detection and fast response matter more, since you cannot count on being too much trouble. The table of attackers in the security tables tells more of them apart.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Your phone', body: 'The screen lock protects against somebody who finds it, the copy in the cloud against loss, the update against known holes. Three controls for three different threats.', to: '/security/cases/smartphone' },
      { title: 'A hospital', body: 'Availability comes first. A door that stays shut because the login server is down can be worse than one that opens too easily.' },
      { title: 'A bank transfer', body: 'Integrity comes first. It would be unpleasant if somebody read the amount, and a disaster if somebody could change it.' },
      { title: 'A machine in a factory', body: 'Here a changed number moves metal. Security and the safety of people become the same subject.', to: '/learn/industrial-networks' },
    ] },
    'A failure, worked through. It is invented, and something like it happens somewhere every week.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'On Monday the laptop in the office of Northwind Bakery does not start. Its disk is broken. On it was the only current list of the monthly customers.' },
      { name: 'What was believed', body: '“We are protected. We bought a virus scanner and a firewall last year.” Both were working. Neither has anything to do with a broken disk.' },
      { name: 'What it cost', body: 'The list was rebuilt from paper slips. Two people needed four days each, that is 64 hours. At 25 euros an hour this makes 1,600 euros, without the eleven customers who were charged twice.' },
      { name: 'What would have helped', body: 'A nightly copy to a second place, for a few euros a month, and one test. The question “what if it is gone?” was never asked, because everybody was thinking about hackers.' },
    ] },
    'Nobody attacked. It was a security incident all the same, because availability is one of the three goals.',
  ],
  parts: [
    'Here are the layers round the customer list, seen from the outside to the inside. For each one the drawing says what it does and also how it fails. No layer may be the last.',
    { type: 'explorer', diagram: {
      label: 'Six layers around data: people, network, device, application with identity, the data itself, and beside them the copy and the watch.',
      nodes: { people: ['People and rules', 0, 0, 'machines'], net: ['Network', 1, 0, 'connection'], device: ['Device', 2, 0, 'machines'], app: ['Program and login', 2, 1, 'code'], data: ['The data', 1, 1, 'logic'], watch: ['Watching', 0, 1, 'logic'], copy: ['Copy', 1, 2, 'logic'] },
      links: ['people>net', 'net>device', 'device>app', 'app>data', 'watch>data', 'data>copy'],
    }, components: [
      { id: 'people', name: 'People and rules', purpose: 'Recognise what no program recognises.', how: 'Everybody knows whom to ask when a mail seems odd, and nobody is blamed for asking.', technical: 'Training lowers the number of clicks and never brings it to zero. Plan the next layer as if somebody clicks.', inputs: 'Mails, calls, visitors', outputs: 'A question at the right moment', connects: 'Everything', topic: 'risk-governance', fails: 'Under time pressure, and when the boss is said to be calling.' },
      { id: 'net', name: 'Network', purpose: 'Lets through only what is needed.', how: 'A router, a firewall, separate networks for guests and gadgets.', inputs: 'Traffic', outputs: 'Allowed traffic', connects: 'All devices', topic: 'firewalls', fails: 'It cannot judge what happens inside an allowed and encrypted connection.' },
      { id: 'device', name: 'Device', purpose: 'Runs only what it should.', how: 'Updates, a locked screen, an encrypted disk, checked start-up.', technical: 'Without disk encryption, whoever takes the laptop can read the disk in another machine. The login does not matter then.', inputs: 'Programs, files, USB sticks', outputs: 'A place where programs can run', connects: 'People and programs', topic: 'hardware-security', fails: 'When updates are put off.' },
      { id: 'app', name: 'Program and login', purpose: 'Decides who may do what.', how: 'An own account for each person, few rights, a second proof.', inputs: 'A request with an identity', outputs: 'Yes or no', connects: 'Device and data', topic: 'application-security', fails: 'When several people share one account, nobody knows who did it.' },
      { id: 'data', name: 'The data', purpose: 'The thing that everything else is there for.', how: 'As little as possible is stored at all. What is not there cannot be stolen.', technical: 'Encryption at rest helps against theft of the medium. It does not help against somebody who is signed in.', inputs: 'Entries', outputs: 'Answers', connects: 'Program, copy, watch', topic: 'cryptography-basics', fails: 'When forgotten exports lie in five other folders.' },
      { id: 'watch', name: 'Watching', purpose: 'Notices what the other layers let through.', how: 'A record of who opened what, and somebody who looks at it.', inputs: 'Events', outputs: 'A warning', connects: 'All layers', topic: 'security-operations', fails: 'When nobody reads the record.' },
      { id: 'copy', name: 'Copy', purpose: 'Brings the data back.', how: 'At least one copy is out of reach for the network, and restoring it has been practised.', inputs: 'The data, every night', outputs: 'The data of yesterday', connects: 'The data', topic: 'redundancy', fails: 'When it was never tried, or can be deleted with the same login.' },
    ] },
  ],
  system: [
    'Everything you have learned here about computers returns in this subject as a question. A processor has privilege levels: who may change them? A bootloader starts the system: who checks the bootloader? A network carries packets: who says that the sender is true? Each layer trusts the one below it, and an attack that succeeds low down can stay invisible higher up. That is why this domain runs from silicon to whole companies.',
    { type: 'mermaid', label: 'The way of thinking as a loop: assets, threats, weaknesses, risk, controls, watching, and back to the assets when something changes.', caption: 'The loop starts again when something changes: a new device, a new colleague, a new flaw in the news.', code: `flowchart LR
  A["What is worth<br/>protecting?"] --> B["What could<br/>happen?"]
  B --> C["Where is it<br/>weak?"]
  C --> D["How likely,<br/>how bad?"]
  D --> E["Choose:<br/>reduce, share,<br/>avoid, accept"]
  E --> F["Watch, and<br/>notice change"]
  F --> A` },
    ...technically('Reliability engineering asks similar questions with one difference. A failing disk does not try again somewhere else because you have added a second one. A person does. So figures from failure statistics cannot simply be carried over to deliberate attacks: the threat adapts to your controls.'),
  ],
  security: [
    'A small threat model for one person with a phone, a laptop and a mail account. Yours will look similar.',
    { type: 'concepts', items: [
      { name: 'Worth protecting', body: 'The mail account above all, because every other password can be reset through it. Then photos, money, and the peace of not being embarrassed.' },
      { name: 'From whom', body: 'Senders of mass mails. A thief who wants the device. Accidents. In some lives also somebody close who knows the password.' },
      { name: 'What remains', body: 'A service that you use may lose your data. You cannot prevent that. You can give it less, and use a password there that fits nowhere else.' },
    ] },
    'Take these controls in this order. Each needs less effort than the one after it, and the first ones help against most of what happens.',
    { type: 'concepts', items: [
      { name: '1. Updates that install themselves', body: 'They close the holes that everybody already knows about.' },
      { name: '2. A second proof for mail', body: 'A passkey or a security key is best, a code from an app is good, a text message is still better than nothing.' },
      { name: '3. A different password everywhere', body: 'With a password manager. Then one stolen password opens one door.' },
      { name: '4. A copy that is not connected', body: 'And one try at restoring it.' },
      { name: '5. A locked screen and an encrypted disk', body: 'Recent phones encrypt by themselves, but the protection is only worth something once you have set a code. On a laptop, look it up.' },
      { name: '6. Fewer accounts, fewer apps, fewer rights', body: 'What you delete needs no protection any more.' },
    ] },
    ...technically('For an organisation the order begins earlier: with a list of devices, of software and of accounts. The first two of the 18 CIS Controls are the inventories of devices and of software, and accounts follow as number 5. You cannot protect a machine that you have forgotten.'),
    'One rule stands above all practice on this site. Test only what belongs to you, or what its owner has asked you in writing to test.',
  ],
  takeaways: [
    'Begin with what is worth protecting. Locks come later.',
    'A threat could do harm, a vulnerability lets it, and a risk is both together with how bad it would be.',
    'Secret, correct, available: ask for each thing which of the three matters most.',
    'Several independent layers, small rights, checks at every door, and safe settings from the start.',
    'Prevention fails one day. Plan how you notice, and how you get back.',
    'Accidents belong on the list. So does the decision to accept a risk.',
  ],
  check: { questions: [
    ask('words', 'concept', 'The office laptop has no updates since spring. Which word fits?',
      wrong('A threat', 'A threat is something that could do harm, such as a program that looks for old laptops.'),
      right('A vulnerability', 'It is a weakness. It becomes a risk because there are threats that use exactly this weakness.'),
      wrong('An exploit', 'That would be a particular way of using one of the holes.')),
    ask('goal', 'choice', 'Somebody changes the account number on a supplier’s bill before it is paid. Which goal is hurt first?',
      right('Integrity', 'The bill is there and may even be secret. But it no longer says what the supplier wrote.'),
      wrong('Availability', 'The bill can be opened as before.'),
      wrong('Confidentiality', 'Perhaps somebody also read it. The harm comes from the change.')),
    ask('layers', 'concept', 'A company has a firewall, a virus scanner and a backup. All three are managed with the same administrator account, without a second factor. How many layers are these against somebody who has that password?',
      wrong('Three, because they are three products', 'Products do not count. What counts is what must go wrong for all of them to fail.'),
      right('One, because the same password opens all three', 'Layers only help if a single event cannot defeat them together. Separate accounts and a second proof make them independent.'),
      wrong('None, because backups are no protection', 'A backup is a very good protection, as long as the attacker cannot delete it.')),
    ask('accept', 'scenario', 'The bakery’s radio in the shop could be used by anybody nearby to play their own music. Securing it would mean buying a new one. What is a sound decision?',
      wrong('Buy the new one, because every vulnerability must be closed', 'That principle would leave no money for the ones that matter.'),
      wrong('Say nothing, so that nobody worries', 'Then nobody decided, and nobody will check when the situation changes.'),
      right('Accept it, write it down, and keep the radio out of the office network', 'The harm is small. The one thing that must not happen is that the radio becomes a way to something valuable.')),
    ponder('own', 'practice', 'Choose one thing you own that holds data. Name what is worth protecting on it, three threats of which one is an accident, and one control for each.', 'An example: an external disk with ten years of photos. Worth protecting is above all that the photos stay there, and that private ones stay private. Threats: the disk falls off the table; somebody takes it from your bag; a harmful program on the laptop encrypts it while it is plugged in. Controls: a second copy in another place against the fall; encryption of the disk against the theft; unplugging it after every copy against the harmful program. Notice that encryption does nothing against the fall, and the second copy, if it is not encrypted, makes the theft easier. Each control answers one question.'),
    ponder('news', 'scenario', 'The news reports a “critical” flaw with a score of 9.8 in a program for video conferences. What do you find out before you worry?', 'First, whether you use the program at all, and in which version. Second, whether the affected part can be reached: is it a server that faces the internet, or an app that only connects outwards? Third, whether the flaw is already being used, for example whether it stands in the public list of CISA. Fourth, what would be lost on that machine. Then act: install the update, or switch the service off until there is one. The score describes the flaw. The risk depends on your use of it.'),
  ] },
  related: [
    { label: 'Layers of defence', to: '/visualizations/layers-of-defence', why: 'Take one layer away and watch how far the same attack gets.' },
    { label: 'What is a computer?', to: '/learn/what-is-a-computer', why: 'The parts that all this protection is for.' },
    { label: 'Risk and governance', to: '/learn/risk-and-governance', why: 'How to put many dangers in an order.' },
    { label: 'Threat modelling', to: '/learn/threat-modelling', why: 'The same questions, asked of a drawing.' },
    { label: 'Your first threat model', to: '/security/projects/first-threat-model', why: 'Half an afternoon with one door lock.' },
    { label: 'Who attacks', to: '/security/tables#attackers', why: 'What different attackers want, and how much effort it is worth to them.' },
    { label: 'Security of operating systems', to: '/learn/os-security', why: 'Small rights and closed rooms, inside one machine.' },
  ],
  references: [
    cite('saltzer', 'Eight design principles, among them least privilege, open design and fail-safe defaults.'),
    cite('rfcSecurityGlossary', 'Definitions of threat, vulnerability, risk and accountability.'),
    cite('csf2', 'Six functions of cybersecurity work, of which one is protection.'),
    cite('cisControls', 'Inventories of devices and software as the first two controls.'),
    cite('cvss4', 'A score for the severity of a vulnerability.'),
    cite('cisaMfa', 'Kinds of second factors, and why some are stronger than others.'),
  ],
} satisfies Lesson
