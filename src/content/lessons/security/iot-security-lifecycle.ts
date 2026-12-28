import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'iot-security-lifecycle',
  intro: {
    what: 'A connected device passes through eight stages: it is made, gets an identity, meets its owner, is installed, talks, is watched, gets updates, and is thrown away. Security has a task at each of them, and no stage can do the task of another.',
    why: 'A camera or a meter hangs on its wall for ten years. In that time its maker changes the team, its owner moves house, and the cryptography gets older. What was safe on the first day needs somebody who looks after it.',
    problem: 'Many products are planned up to the day of sale. After that, nobody is responsible. The device goes on working, and everybody takes “it works” for “it is safe”.',
    where: 'In homes, offices, hospitals, farms and factories, wherever things are bought in dozens and then forgotten.',
    engineer: 'The most valuable line in your plan is not a technical one. It says: until which date do we supply updates, who does it, and what does the device do on the day after?',
  },
  simple: [
    { type: 'statement', text: 'Nobody would buy a dog and plan only the first evening.' },
    'A connected device is a little like that. It needs a name, a home, food, somebody who notices when it is ill, and a good end. Let us go through its life with a camera.',
    'It is **made** in a factory. There it receives its program, and there the doors for the workshop are closed. Then it is **given an identity**: a number and a secret that no other camera has. Without this, nobody could later tell the real one from an impostor.',
    'It comes home with you and is **introduced**. You scan a code, it joins your Wi-Fi, and asks for a password of your own. This is **deployment**, and here the owner takes over. It is worth ten quiet minutes. Later nobody will do it.',
    'Now it **talks**, every day, with an app and a server. And somebody should **watch**: is it still there, does it send as much as usual, does it suddenly talk to strangers?',
    'Every now and then comes an **update**. It is the most important meal of all. A mistake that nobody knew about when you bought the camera is found in year three. If there is an update, it is forgotten a week later. If there is none, the camera is open from then on, and will be for the rest of its life.',
    'And finally the **end**. You sell it, give it away or throw it out. It still knows your Wi-Fi password and perhaps your pictures. So: erase it, remove it from your account, and only then let it go.',
    'If you leave out one of these stages, nothing happens. Not at once. That is what makes it so tempting.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Provisioning', body: 'Giving a device its identity, keys and basic settings, usually at the factory.' },
      { name: 'Onboarding', body: 'Introducing a device to its owner and to the network it will live in.' },
      { name: 'Unique credential', body: 'A password or key that belongs to exactly one device.' },
      { name: 'Attestation', body: 'A device proves which software it is running.', term: 'attestation' },
      { name: 'Support period', body: 'The time for which the maker promises security updates.' },
      { name: 'Phased rollout', body: 'An update goes to a few devices first, then to more, and is stopped if something is wrong.' },
      { name: 'Coordinated disclosure', body: 'Somebody finds a flaw and tells the maker first. The public learns of it when there is a repair, or after an agreed time.' },
      { name: 'Decommissioning', body: 'Taking a device out of service: data erased, rights withdrawn, identity blocked.' },
      { name: 'Botnet', body: 'Many devices of other people that take orders from one stranger. Its owners usually notice nothing.' },
    ] },
    'How large is the hole when an update arrives slowly? If each device fetches it at a random moment, with an average delay, then the number of those still open falls quickly at first and slowly at the end. The last ones are the problem.',
    { type: 'formula', tex: 'V = N\\,e^{-t/\\tau}', inputs: [
      { symbol: 'N', name: 'devices in the field', unit: '', min: 100, max: 1e6, value: 20000, log: true },
      { symbol: 't', name: 'days since the update appeared', unit: 'd', min: 1, max: 365, value: 30, step: 1 },
      { symbol: 'τ', name: 'average delay', unit: 'd', min: 1, max: 365, value: 14, log: true },
    ], result: { symbol: 'V', name: 'devices still without the repair', unit: '', of: (v) => v.N * Math.exp(-v.t / v['τ']) }, say: (v, open) => `${open < 1 ? 'Practically all have it.' : `About ${Math.round(open).toLocaleString('en-GB')} of ${Math.round(v.N).toLocaleString('en-GB')} are still open.`} ${v['τ'] > 60 ? 'This is what it looks like when owners have to do it by hand.' : 'Automatic updates keep the average delay short.'} Devices that are switched off or forgotten never appear in such a formula.` },
  ],
  inside: [
    'Accompany one camera through eight stages. It is invented, and its maker does things properly. At each stage you see who is in charge, because that is what changes most often.',
    { type: 'walk', title: 'A camera, from the factory to the scrapyard', diagram: {
      label: 'Factory and identity service of the maker, the camera with app and home network of the owner, the maker’s server for data, updates and monitoring, and the end of life.',
      nodes: { factory: ['Factory', 0, 0, 'machines'], identity: ['Identity service', 1, 0, 'logic'], updates: ['Update service', 2, 0, 'code'], camera: ['Camera', 1, 1, 'code'], server: ['Data service', 2, 1, 'connection'], watch: ['Monitoring', 3, 1, 'logic'], owner: ['Owner with app', 0, 1, 'machines'], end: ['End of life', 1, 2, 'matter'] },
      links: ['factory<>identity: counted', 'identity>camera: its own key', 'updates>camera: sealed', 'owner<>camera: introduces', 'camera<>server', 'server>watch', 'watch>updates: a flaw was found', 'camera>end: erased'],
      frames: [{ name: 'The maker', from: [0, 0], to: [2, 0] }],
    }, steps: [
      { title: '1. Manufacturing', body: 'The camera gets its first firmware. Debug port and console are locked, and a test confirms it.', technical: 'The station that loads firmware checks its signature. Locks are the last step, after the electrical test, because they cannot be undone.', at: ['factory', 'camera'] },
      { title: '2. Provisioning', body: 'The camera makes a key for itself. The service signs its public half and writes the number into a list.', technical: 'The private key never leaves the chip. The factory may only ask for as many certificates as units were ordered. DICE describes how such an identity can also be derived from a secret in the chip and the software that was started.', at: ['identity', 'factory', 'camera'] },
      { title: '3. Authentication and introduction', body: 'At home the owner reads a code from the label. App and camera meet, and nobody else can pretend to be either.', technical: 'The code proves possession of the device, and the certificate proves that it is genuine. Then Wi-Fi settings travel over an encrypted channel. There is no universal password, not even for the first minute.', at: ['owner', 'camera', 'identity'] },
      { title: '4. Deployment', body: 'It goes into the network for gadgets, not next to the laptop. Services that nobody uses are off.', at: ['camera', 'owner'] },
      { title: '5. Communication', body: 'It opens connections outwards, always encrypted, and only to the addresses that it needs.', technical: 'The server knows it by its certificate and gives it rights only for its own data. No open port at home is needed.', at: ['camera', 'server'] },
      { title: '6. Monitoring', body: 'One camera out of 20,000 sends a hundred times as much as the others. Somebody looks at it.', technical: 'Version, last contact, amount of data, failed logins, restarts. Nothing about the pictures: monitoring needs no private data.', at: ['server', 'watch'] },
      { title: '7. Update', body: 'A flaw is found. The new version goes to 1% of the devices, then to 10%, then to all.', technical: 'Signed, not older than the version allowed, with a second slot and a way back. RFC 9019 describes such an architecture with a signed manifest that says for which device a version is meant.', at: ['watch', 'updates', 'camera'] },
      { title: '8. Decommissioning', body: 'The owner presses “erase”, and removes the camera from the account. If it is passed on, only the old rights end. If it is thrown away, its certificate is blocked.', technical: 'With encrypted storage it is enough to destroy the key. And after the last update, the maker tells all owners the date well in advance.', at: ['owner', 'camera', 'end', 'identity'] },
    ] },
    'Leave out one stage in the drawing of the life of a device, and see what follows two stages later.',
  ],
  deep: [
    ...simply(
      '**When you buy.** The most useful information is rarely on the front of the box. Look for one date: until when are there security updates? If the maker does not name one, that is an answer too. Then ask yourself whether the thing also works without the internet. A lamp that goes dark because a company closes was never really yours.',
      '**On the first evening.** Four things. Set a password of its own, not the one from your mail. Switch on automatic updates. Put it into the guest network or one for gadgets, if your router can do that. Switch off what you do not use, such as access from outside.',
      '**Once a year.** Go through the list of devices in your router. Do you know them all? When was the last update of each? Which one is nobody using any more? This takes half an hour, and it is the only monitoring that most homes need.',
      '**At the end.** Reset to factory settings, delete it from the app, change the Wi-Fi password if in doubt. And if a maker stops the updates: not everything has to be thrown away. A thermometer without internet access remains a good thermometer. A camera that is reachable from outside should go.',
      { type: 'expand', title: 'Why should I care if my lamp is taken over?', text: 'Because it is rarely about the lamp. A taken-over device stands inside your home network and can try the doors of the others. And it can be used against strangers. One lamp has a small line, a hundred thousand of them together can take a website off the net. Their owners notice at most that the internet is a bit slow. So a small device with an update also protects people you will never meet.' },
    ),
    ...technically(
      '**Two documents help you not to forget anything.** ETSI EN 303 645 is written for makers of consumer products and has thirteen groups of provisions. It begins with unique passwords, a way to report flaws, and updates, and also asks that the support period be published. NIST IR 8259A names what a device itself must be able to do: be identified, be configured, protect data, limit access to interfaces, be updated, and report its state. The first is a standard with requirements, the second a baseline for choosing them. Neither is a certificate.',
      { type: 'concepts', items: [
        { name: 'Manufacturing', body: 'Threat: overproduction, stolen firmware, open doors. Evidence: count of units against certificates, test record of the locks.' },
        { name: 'Provisioning', body: 'Threat: copied keys. Evidence: keys made in the chip, signing in an HSM, log of every certificate.' },
        { name: 'Introduction', body: 'Threat: a stranger answers first. Evidence: proof of possession, limited time window, one owner at a time.' },
        { name: 'Deployment', body: 'Threat: open services, a flat network. Evidence: list of services, zone, rule for outgoing traffic.' },
        { name: 'Communication', body: 'Threat: listening, impersonation, too many rights. Evidence: mutual TLS, rights for each device.' },
        { name: 'Monitoring', body: 'Threat: nobody notices. Evidence: a normal profile and an alarm that a person receives.' },
        { name: 'Updates', body: 'Threat: forged, old or interrupted versions. Evidence: signature, version counter, second slot, rollout in phases.' },
        { name: 'Decommissioning', body: 'Threat: data and rights live on. Evidence: erased storage, blocked certificate, removed account.' },
      ] },
      '**A rollout in numbers.** Let 20,000 devices be in the field, and let a new version fail on 2% of them for a reason that the laboratory did not see. Sent to all at once, 400 people have a dead camera. In a first phase of 1%, that is 200 devices, about 4 fail. Is that enough to notice? The chance of seeing no failure at all in 200 devices is 0.98 to the power of 200, or 1.8%. So a first phase of this size finds the fault almost certainly, at the price of one day.',
      '**The rarer the fault, the larger the first phase** has to be. For a fault in 0.1% of all devices, 200 devices would miss it in 82% of the cases. So one continues in steps, 1%, 10%, 50%, with a pause and a condition for stopping at each.',
      { type: 'code', language: 'text', title: 'The life of a device as a plan on one page (example)', code: 'device        Garden camera GC-2, invented\nidentity      key made in the chip, certificate, serial number\nowner proof   code on the label, valid until first use\nnetwork       own zone, outgoing 443 and 123, names from the router\nwatched       version, last contact, bytes per day, failed logins\nupdates       signed, automatic, phases 1 / 10 / 50 / 100 %\nsupport until 31 December 2033, printed on the box\nreport a flaw security@example.com, answer within 5 working days\nafter support works locally, cloud off, owners told 12 months before\nend           button "erase", certificate blocked, account removed', notes: [
        { line: 2, text: 'If this line says “password from the manual”, stop here.' },
        { line: 4, text: 'A device that needs only two ports outwards, and the router for names and its address, is easy to watch. Everything else is an alarm.' },
        { line: 7, text: 'A date. “As long as possible” is not a plan.' },
        { line: 9, text: 'What the device does on the day after decides whether it becomes a danger or an ordinary thing.' },
      ] },
      '**Keys age as well.** A device sold today may still run when today’s signature method has to be replaced. So plan a way to change the key and the algorithm of updates, signed with the old one while it is still trusted. A device whose first program can check only one kind of signature has its end date built in.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A home', body: 'Fourteen devices, one person who looks after them on a rainy Sunday. Automatic updates do the rest.', to: '/learn/home-network' },
      { title: 'A bakery', body: 'An oven with internet access, thermometers in the cold room, three cameras. For each there is a line in a list: owner, zone, date of support.', to: '/security/soc/iot-compromise' },
      { title: 'A hospital', body: 'Devices are used for fifteen years and may be changed only with approval. Separation and monitoring carry the weight.', to: '/learn/firewalls-and-segmentation' },
      { title: 'A city', body: 'Forty thousand street lamps with radio. Nobody climbs up for an update. Whether it works from afar was decided when they were bought.', to: '/learn/iot-networks' },
    ] },
    'A worked failure, invented and typical. A landlord sells ten used smart locks from a holiday house on the internet.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'A buyer sets up a lock and sees a list of strangers’ names with times. A week later a former guest can still open one of the new owner’s doors with the app.' },
      { name: 'What it was', body: 'The locks had been taken off the doors, not out of the account. The server still knew the landlord as owner, and all shared keys were valid.' },
      { name: 'What was done', body: 'The maker ended the old ownership after proof of purchase, and changed the product: whoever sets up a lock with physical access becomes the only owner, and all earlier rights end.' },
      { name: 'What would have prevented it', body: 'Stage eight. One button, and a sentence in the manual.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Eight stages of the life of a device in two rows, from manufacturing to decommissioning.',
      nodes: { make: ['Manufacturing', 0, 0, 'machines'], provision: ['Provisioning', 1, 0, 'logic'], meet: ['Introduction', 2, 0, 'connection'], deploy: ['Deployment', 3, 0, 'connection'], talk: ['Communication', 3, 1, 'connection'], watch: ['Monitoring', 2, 1, 'logic'], update: ['Updates', 1, 1, 'code'], end: ['Decommissioning', 0, 1, 'matter'] },
      links: ['make>provision', 'provision>meet', 'meet>deploy', 'deploy>talk', 'talk>watch', 'watch>update', 'update>end'],
    }, components: [
      { id: 'make', name: 'Manufacturing', purpose: 'Builds a device whose doors are closed.', how: 'Load, test, lock, test the locks.', inputs: 'Parts, signed firmware', outputs: 'Closed devices', connects: 'Supply chain', topic: 'supply-chain-security', fails: 'If it is left out, workshop doors go into the shops.' },
      { id: 'provision', name: 'Provisioning', purpose: 'Gives each unit an identity of its own.', how: 'A key made in the chip, a signature from the maker.', inputs: 'A public key', outputs: 'A certificate', connects: 'Factory and server', topic: 'device-identity', fails: 'If it is left out, one secret opens all units.' },
      { id: 'meet', name: 'Introduction', purpose: 'Joins device and owner.', how: 'A code, a button or closeness proves that both are in the same place.', inputs: 'Proof of possession', outputs: 'A shared key', connects: 'App and device', topic: 'matter', fails: 'Otherwise a neighbour can become the owner.' },
      { id: 'deploy', name: 'Deployment', purpose: 'Puts the device in the right place.', how: 'Own zone, own password, unneeded services off.', inputs: 'Rules of the house', outputs: 'A narrow reach', connects: 'Router', topic: 'firewalls', fails: 'Otherwise one taken device stands beside the laptop.' },
      { id: 'talk', name: 'Communication', purpose: 'Carries data safely.', how: 'Encrypted, with proof on both sides, and few rights at the server.', inputs: 'Values, commands', outputs: 'Values, commands', connects: 'Server and app', topic: 'mqtt', fails: 'Otherwise one device can read the data of others.' },
      { id: 'watch', name: 'Monitoring', purpose: 'Notices what is unusual.', how: 'Compares a device with its own past and with its siblings.', inputs: 'State and numbers, no content', outputs: 'An alarm', connects: 'People', topic: 'network-operations', fails: 'Otherwise strangers tell you, or nobody does.' },
      { id: 'update', name: 'Updates', purpose: 'Repair what nobody knew at the start.', how: 'Signed, in phases, with a way back.', inputs: 'A repaired version', outputs: 'A closed hole', connects: 'All devices', topic: 'ota-updates', fails: 'Otherwise each known flaw stays open until the end.' },
      { id: 'end', name: 'Decommissioning', purpose: 'Ends rights and erases data.', how: 'Erase, remove, block.', inputs: 'A decision', outputs: 'A thing without a past', connects: 'Next owner or recycling', topic: 'iot-security', fails: 'Otherwise the past is sold with it.' },
    ] },
  ],
  system: [
    'Who is responsible at which stage? Maker, seller, installer and owner share the work, and most gaps lie between two of them. So write a name beside every stage, not a department.',
    { type: 'mermaid', label: 'States of a device: made, identified, owned, in service, isolated, retired, with the transitions between them.', caption: 'A device is always in exactly one of these states. The server should know in which.', code: `stateDiagram-v2
  [*] --> Made
  Made --> Identified: key and certificate
  Identified --> Owned: proof of possession
  Owned --> InService: own zone, updates on
  InService --> Isolated: unusual behaviour
  Isolated --> InService: repaired
  InService --> Retired: erased, blocked
  Owned --> Identified: reset, new owner
  Retired --> [*]` },
    'The threat model for a whole fleet. Worth protecting: people’s homes and data, the service, and other people’s networks. From whom: programs that search for open devices all day, and somebody with one opened unit. Main threats: a shared secret, an unrepaired flaw, a forgotten device. What remains: units that never go online again. They are blocked at the server.',
  ],
  security: [
    'If you make devices, take these steps in this order. If you buy them, turn each into a question.',
    { type: 'concepts', items: [
      { name: '1. Name a date', body: 'Support period, published before the sale.' },
      { name: '2. One identity for each unit', body: 'No common password, not even for a minute.' },
      { name: '3. Updates first, features second', body: 'The update path is the first thing that works in a prototype, and the last that may break.' },
      { name: '4. A door for reports', body: 'An address, a person, a promised answer. ETSI asks for a public policy on this.' },
      { name: '5. Know your fleet', body: 'Version and last contact for each unit. What you cannot count, you cannot repair.' },
      { name: '6. Secure default settings', body: 'Most people never change them. So the default is the product.' },
      { name: '7. A dignified end', body: 'Erase button, transfer to a new owner, and a use without the cloud.' },
    ] },
    ...technically('For reviews, take the plan on one page from above and ask for evidence for every line: a photo of the test record, a log of the certificates, the last rollout with its phases, the last report of a flaw and the days until the answer. A line without evidence is a wish. The threat model workspace can hold the list, and the project on a sensor that can be trusted walks through the whole design.'),
  ],
  takeaways: [
    'Security has a task at each of eight stages, from manufacturing to decommissioning.',
    'An identity of its own for each unit belongs into the factory. Added later, it can only rest on the weaker secret that it is meant to replace.',
    'Without updates, every known flaw stays until the device is thrown away. Ask for the date before you buy.',
    'Send updates in phases. A small first phase finds common faults at small cost.',
    'Watch versions and amounts, not content. Unusual behaviour of one unit among many is a good alarm.',
    'At the end: erase and remove from the account. Block the identity if nobody will use the device again.',
  ],
  check: { questions: [
    ask('date', 'choice', 'You compare two cameras. Which piece of information says most about their security in five years?',
      wrong('The resolution of the picture', 'It says something about the picture today.'),
      right('The date until which security updates are promised', 'New flaws will be found in both. Only one of them may be repaired then.'),
      wrong('The number of functions in the app', 'More functions mean more to look after.')),
    ask('phase', 'practice', 'A new version fails on 2% of all devices. It goes to 200 of 20,000 first. What is likely?',
      right('About four fail, and the rollout can be stopped', 'The chance of seeing none is under 2%. So 200 devices are enough for a fault of this size.'),
      wrong('None fail, because 200 is too few', 'For a fault in one of a thousand that would often be true. Not for one in fifty.'),
      wrong('All 20,000 fail', 'Only 2% are affected, and most have not received it yet.')),
    ask('sold', 'scenario', 'You sell a used video doorbell. What do you do first?',
      wrong('Pull the plug and pack it', 'Then your account still owns it, and it still knows your Wi-Fi.'),
      wrong('Change the name of the device in the app', 'That changes nothing about rights and data.'),
      right('Erase it and remove it from your account', 'So your data and rights end, and the buyer can become its owner.')),
    ask('monitor', 'concept', 'Which observation is useful for monitoring, and invades nobody’s privacy?',
      right('One of 20,000 devices sends a hundred times as much as usual', 'Amounts and versions suffice for an alarm. The content is not needed.'),
      wrong('Who walks past each camera', 'That is exactly the content that monitoring must not look at.'),
      wrong('The Wi-Fi passwords of all owners', 'The maker should not even have them.')),
    ponder('home', 'practice', 'Choose one connected device at home and write one line for each of the eight stages: what do you know, what do you not know?', 'Example, a smart plug. Manufacturing: unknown, the maker says nothing about locked ports. Provisioning: the app shows a serial number, whether each has its own key is unknown. Introduction: over a button and the app, no password asked. Deployment: it is in the same network as my laptop, which I will change. Communication: goes to the maker’s cloud. Monitoring: only my router’s list. Updates: last one eleven months ago, no date promised. End: the app has a button “remove device”. Result: guest network today, and at the next purchase I will ask for the date.'),
    ponder('after', 'concept', 'A maker ends support for a thermostat. Describe an end that is fair to owners and safe for others.', 'Owners are told a year before, by mail and in the app, with the exact date. The last update switches off what depends on the cloud and opens a local mode: the thermostat continues to regulate by its buttons and perhaps by a local interface. It no longer accepts connections from outside. The server blocks remaining certificates, so that forgotten units cannot be misused. Those who want to pass theirs on can erase it. And the maker publishes which last version is the final one, so that anybody can check it.'),
  ] },
  related: [
    { label: 'The life of a connected device', to: '/visualizations/device-lifecycle', why: 'Leave out a stage, and see what follows.' },
    { label: 'Update without risk', to: '/lab/hardware-security/firmware-update', why: 'Stage seven on the bench.' },
    { label: 'A sensor that can be trusted', to: '/security/projects/secure-iot-architecture', why: 'Plan all eight stages for one device.' },
    { label: 'The oven that scans the network', to: '/security/soc/iot-compromise', why: 'What it looks like when stage four was forgotten.' },
    { label: 'Security of an embedded device', to: '/learn/embedded-device-security', why: 'What must be locked at stage one.' },
    { label: 'Home network', to: '/learn/home-network', why: 'Where a zone for gadgets is set up.' },
  ],
  references: [
    cite('etsi303645', 'Thirteen groups of provisions for consumer devices, among them passwords, reports, updates, support period and erasing of data.'),
    cite('nistIr8259a', 'Six capabilities of a device that can be secured.'),
    cite('nist800213', 'What an organisation should settle before it buys a connected device.'),
    cite('rfcSuit', 'An architecture for firmware updates of small devices, with a signed manifest.'),
    cite('tcgDice', 'Deriving an identity from a secret in the chip and the software that was started.'),
    cite('cvdGuide', 'How reports of flaws are received, repaired and published.'),
  ],
} satisfies Lesson
