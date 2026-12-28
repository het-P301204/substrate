import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'identity-and-access',
  intro: {
    what: 'Three questions behind every login: who do you claim to be, how do you prove it, and what may you do? And the systems with which a company answers them ten thousand times a day.',
    why: 'Walls round a network lost their force when work moved to the cloud and to the kitchen table. What is left to stand at the door is the identity of the person and of the device.',
    problem: 'A stolen password is a valid password. The system cannot tell the thief from the owner, and all other protections open politely. Most careful people have given one away at some point.',
    where: 'At every sign-in, at the badge reader of an office, in the token of an app, and also between machines: a server that asks another server is a user as well.',
    engineer: 'Good access is granted to a person, for a task, for a time. In real companies it grows for years and is never cut back. Half of the work is taking rights away again without stopping anybody’s work.',
  },
  simple: [
    { type: 'statement', text: 'At the hotel you show your passport once. After that a small card opens your room, and only your room, until Sunday at noon.' },
    'Everything important about access is in this picture. The passport proves who you are. The front desk checks it, once and carefully. The card is much less than a passport: it carries no name, opens few doors, and dies by itself on Sunday. If you lose it, somebody can perhaps get into a room. They cannot open a bank account in your name.',
    'Computers in a company work in the same way. You sign in once in the morning, at one place that checks you well. From then on your computer shows little cards to the mail, the calendar and the file server. You notice nothing of it. This is called **single sign-on**: signing in once for many doors.',
    'It has two advantages. You need only one good proof instead of thirty bad ones. And if you leave the company, one place is enough to switch off everything.',
    'It also has a price. Whoever gets past the front desk has all the cards. So the check there must be strong: something you know **and** something you have. A stranger may learn your password. It is much harder to learn your password and also get hold of the key in your pocket.',
    'And there is the third question, which is often forgotten: which doors does the card open? In a good hotel it is your room, the breakfast room and the sauna. In a bad one, all cards open everything, because that was simpler to set up.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Identification', body: '“I am Maria.” A claim, and nothing more.' },
      { name: 'Authentication', body: 'The proof of the claim, by something you know, have or are.' },
      { name: 'Authorisation', body: 'The decision about what Maria may do. It comes after the proof and is a separate matter.', term: 'access-control' },
      { name: 'Accountability', body: 'It can be found out later that it was Maria. This needs an own account for each person and a record.' },
      { name: 'Multi-factor authentication', body: 'Proofs of two different kinds. Two passwords are one kind.', term: 'multi-factor' },
      { name: 'Passkey', body: 'A pair of keys in place of a password. The private one is never shown to the website, and signs only for the right one. It stays on one device, or is synchronised between your own.', term: 'passkey' },
      { name: 'Directory', body: 'The list of all people, devices and groups in one place. Programs ask it with a protocol called LDAP. Microsoft’s directory is Active Directory.' },
      { name: 'Privileged account', body: 'An account that may change systems or other accounts. There should be few, and nobody reads mail with one.' },
    ] },
    { type: 'table', id: 'access-models' },
    'Authentication and authorisation are mixed up more than any other two words in this field. A badge that proves you are an employee does not prove that you may enter the laboratory. Many flaws in web applications come from exactly this confusion: the program checked who somebody was, and forgot to ask whether they may.',
  ],
  inside: [
    'How does a computer show a “card” without sending your password round? The oldest answer in wide use is **Kerberos**, a protocol from the eighties that every Windows domain uses today. Three parties take part: you, the service, and a third one whom both trust, the key distribution centre, KDC. In a Windows domain it runs on the domain controller.',
    { type: 'walk', title: 'One sign-in, two tickets', diagram: {
      label: 'Maria’s computer signs in at the key distribution centre, gets a ticket-granting ticket, exchanges it for a service ticket, and shows that to the file server, which never talks to the centre.',
      nodes: { maria: ['Maria', 0, 0, 'machines'], pc: ['Her computer', 1, 0, 'machines'], kdc: ['Key distribution centre', 2, 0, 'logic'], dir: ['Directory with keys', 3, 0, 'logic'], store: ['Ticket store', 1, 1, 'code'], files: ['File server', 2, 1, 'code'], log: ['Record', 3, 1, 'logic'] },
      links: ['maria>pc: password', 'pc<>kdc: tickets', 'kdc<>dir', 'pc<>store', 'store>files: service ticket', 'files>log'],
      frames: [{ name: 'Most trusted', from: [2, 0], to: [3, 0] }],
    }, steps: [
      { title: 'Maria types her password', body: 'Her computer makes a key from it. The password itself is not sent.', technical: 'A key is derived from the password. The client uses it to encrypt the current time and sends that with the request. The centre knows the same key and can check it. This step is called pre-authentication.', at: ['maria', 'pc'] },
      { title: 'She gets a day pass', body: 'The centre answers with a ticket that says: this is Maria, valid until this evening.', technical: 'The ticket-granting ticket, TGT, is encrypted with a key that only the centre knows. Her computer can store it and cannot read or change it. A session key for further talks comes with it.', at: ['pc', 'kdc', 'dir'] },
      { title: 'The computer puts it away', body: 'From now on the password is no longer needed.', technical: 'The ticket lies in a cache in memory. Whoever takes over this computer with high rights could take it from there. So a ticket has a short life.', at: ['pc', 'store'] },
      { title: 'She opens a folder', body: 'Her computer shows the day pass at the centre and asks for a card for the file server.', technical: 'The service ticket is encrypted with the key of the file server. It names the user, the session key and the end of its validity.', at: ['pc', 'kdc'] },
      { title: 'The file server looks at the card', body: 'It can check the card itself. It asks nobody.', technical: 'The server decrypts the ticket with its own key. The client also sends the time, encrypted with the session key, so that a recorded message is of no use later. Clocks may differ only a little, by five minutes in the usual setting.', at: ['store', 'files'] },
      { title: 'And may she?', body: 'Only now comes the third question. The server compares Maria and her groups with the list at the folder, and writes down the visit.', technical: 'Kerberos has proved the identity. The authorisation is a decision of the server, by the access list of the file. In Windows the ticket also carries the groups of the user.', at: ['files', 'log'] },
    ] },
    'Notice who learned what. The file server never saw a password. The password never crossed the network. And if Maria is removed from the directory, she gets no new tickets, although an old one may still work until it ends.',
  ],
  deep: [
    ...simply(
      '**Which second proof?** All are better than none, and they differ. A code by text message can be read by somebody who has taken over your number. A code from an app can be typed into a false page, which passes it on within seconds. A message on the phone that says “was that you?” gets a tired “yes” at some point, when it comes twenty times in the night. A security key or a passkey cannot be talked into anything: it looks at the address of the website, and for a false address it has no answer.',
      '**What makes a good password today?** Length, above all, and that it is used nowhere else. The American standards agency has stopped recommending rules such as “one digit and one special character”, because people then write `Password1!`. It also advises against a change every few months. You change it when there is a sign that somebody knows it.',
      '**Starting, moving, leaving.** Three days decide much. On the first day a new person gets exactly what the role needs. On the day somebody changes departments, the new rights are added, and the old ones must go. This second part is forgotten nearly everywhere, and after ten years a colleague can do everything. On the last day all doors close at once, including the ones that nobody thinks of: the shared account of the newspaper, the key to the cloud.',
      '**Two hats.** The person who manages the computers has two accounts. With one they read mail and surf. With the other they change systems, on a computer that is used for nothing else. If the first one is stolen, that is a nuisance. If there is only one, it is a catastrophe.',
      '**Machines have identities too.** The program that writes bills at night signs in to the database. Often its password has stood in a file for six years, and everyone knows it. Such accounts are popular with intruders, since nobody notices when they are used.',
    ),
    ...technically(
      '**Resistance to phishing is a defined property.** The guideline of NIST on authentication demands that the proof is bound to the channel or to the name of the site. One-time codes and confirmations that are carried over by hand can be passed on by a false page, so they do not count as resistant. FIDO2 with passkeys does, because the browser puts the domain into what is signed. Passkeys that are synchronised between devices stay resistant to phishing, but the account that synchronises them becomes part of your security.',
      '**Password rules in the same document.** At least 15 characters if the password is the only factor, at least 8 if it is one of two. A comparison with a list of known and expected passwords. No rules on composition, no periodic change, but a change when there is evidence that it was compromised. Attempts must be limited.',
      '**Why limits per account are not enough.** Somebody can try one very common password on every account, instead of a thousand on one. No account is ever locked. The chance that it works somewhere grows with the number of accounts:',
      { type: 'formula', tex: 'P = 1 - (1 - q)^{\\,n}', inputs: [
        { symbol: 'q', name: 'share of people with this password', unit: '', min: 0.0001, max: 0.05, value: 0.001, log: true },
        { symbol: 'n', name: 'accounts', unit: '', min: 1, max: 10000, value: 40, log: true },
      ], result: { symbol: 'P', name: 'chance that one account opens', unit: '', of: (v) => 1 - (1 - v.q) ** v.n }, say: (v, r) => `${(100 * r).toPrecision(2)} % with a single try at each of ${Math.round(v.n)} accounts. ${v.n > 1000 ? 'In a large organisation somebody always has the common password. A blocklist and a second factor take the point out of it.' : 'With a blocklist for common passwords, the share falls to almost nothing.'}` },
      'It is noticed by looking across accounts: many names from one source, one failure each. The watch room lesson contains a rule for this.',
      '**Single sign-on for the web.** Two families are in use. SAML passes signed statements in XML, mostly in companies. OpenID Connect, OIDC, sits on top of OAuth 2.0 and uses short signed tokens in JSON. OAuth alone answers “may this app read your calendar?”, and not “who are you?”. The identity provider signs, the application checks signature, issuer, audience and time. If the application forgets to check the audience, a token that was made for another one works here too.',
      '**Tokens are bearer cards.** Whoever has a session cookie or a token is the user, whatever the second factor was. So a strong sign-in can be followed by a theft. What helps: short lives, tokens bound to a device, and withdrawing sessions when something is odd. Changing the password alone does not always end running sessions. In an incident both have to be done.',
      '**Privileged access.** Three ideas have proved themselves. “Just in time”: a role is only activated for an hour, with a reason and perhaps an approval. “Separate places”: administrators work from hardened machines, and accounts of a high tier never sign in on machines of a low one. “Different local passwords”: Windows LAPS gives each computer its own random administrator password and changes it, so that one stolen password does not open the next machine.',
      '**NTLM, the older way.** It proves knowledge of a hash of the password to the server, which asks the domain controller each time. The client cannot verify the server. Microsoft names Kerberos as the preferred method. Before you switch it off, record who still uses it.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Your phone', body: 'The fingerprint never leaves the device. It only opens a key that is stored there, and this key proves to the bank that it is you.', to: '/learn/mobile-security' },
      { title: 'A university', body: 'One account for library, mail and exams, and the same account opens the Wi-Fi in another country, because universities trust each other’s front desks.' },
      { title: 'A cloud account', body: 'The first account that was ever created can do everything. It gets a security key, goes into the safe, and is never used for daily work.', to: '/learn/cloud-networks' },
      { title: 'A web server', body: 'The program runs as a user of its own who may read three folders. If it is taken over, the intruder is this user.', to: '/learn/os-security' },
    ] },
    'A failure, worked through. The company is the invented bakery.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'At 03:12 somebody signed in to the wages program as Olga. Olga had left in May. It was September.' },
      { name: 'What it was', body: 'Her main account had been closed on the last day. The wages program had a list of users of its own, from the time before single sign-on. Her password there was the same as at a web shop that lost its customer list in summer.' },
      { name: 'What limited it', body: 'She had only been allowed to see her own department: nine people. The program recorded what was opened.' },
      { name: 'What prevents it now', body: 'The program asks the central directory. For the two old programs that cannot, there is a list, and it is worked through on every last day. Once a quarter each head of department confirms who may do what.' },
    ] },
  ],
  parts: [
    'These are the parts of identity in a company, with the border between what the company runs itself and what it rents.',
    { type: 'explorer', diagram: {
      label: 'The personnel list feeds the directory, which feeds the identity provider. It checks the proof and the device, gives tokens to applications, while rights and privileged access stand beside it.',
      nodes: { hr: ['Personnel list', 0, 0, 'machines'], dir: ['Directory', 1, 0, 'logic'], idp: ['Identity provider', 2, 0, 'logic'], apps: ['Applications', 3, 0, 'code'], proof: ['Proof and device', 2, 1, 'machines'], roles: ['Roles and groups', 1, 1, 'logic'], admin: ['Privileged access', 3, 1, 'logic'], review: ['Review', 0, 1, 'machines'] },
      links: ['hr>dir', 'dir>idp', 'idp>apps: token', 'proof>idp', 'dir<>roles', 'admin>apps', 'review>roles'],
    }, components: [
      { id: 'hr', name: 'Personnel list', purpose: 'Knows who works here, and since when.', how: 'A new entry creates an account. An end date closes it.', technical: 'Guests, suppliers and temporary staff are often missing here. Give their accounts an end date and a responsible person.', inputs: 'Contracts', outputs: 'Joining, moving, leaving', connects: 'Directory', topic: 'enterprise-security', fails: 'When the end is reported a week late.' },
      { id: 'dir', name: 'Directory', purpose: 'The one list of people, devices and groups.', how: 'Every program asks it instead of keeping its own list.', technical: 'Active Directory or a service in the cloud. Whoever controls it controls everything that trusts it. Protect its servers like the safe.', inputs: 'Accounts, groups', outputs: 'Answers', connects: 'Identity provider, roles', topic: 'windows-security' },
      { id: 'idp', name: 'Identity provider', purpose: 'The front desk.', how: 'Checks the proof, then gives out a token for each application.', technical: 'It can decide by circumstances: new country, unknown device, risky time. Then it asks for more, or refuses.', inputs: 'Claim and proof', outputs: 'Signed, short-lived tokens', connects: 'Applications', topic: 'enterprise-security', fails: 'If it stands still, nobody can work. Keep two emergency accounts with security keys in a safe.' },
      { id: 'proof', name: 'Proof and device', purpose: 'Shows that it is you, on a machine in good order.', how: 'A passkey or a security key, and a device that the company knows.', inputs: 'You', outputs: 'A signature', connects: 'Identity provider', topic: 'hashing-passwords', fails: 'At the help desk. A second factor is worth as much as the way to reset it.' },
      { id: 'roles', name: 'Roles and groups', purpose: 'Turn a job into rights.', how: 'Rights are given to the group “shop”, and people join the group. Nobody gets rights as an individual.', technical: 'Role-based access is easy to check. For fine rules, attributes such as department, time or classification of a document are added.', inputs: 'A role', outputs: 'A set of rights', connects: 'Directory', topic: 'risk-governance' },
      { id: 'apps', name: 'Applications', purpose: 'Decide on each action.', how: 'They read the token, and then ask for the right at every single access.', technical: 'The check belongs on the server, for each object. A hidden button protects nothing.', inputs: 'Token, request', outputs: 'Yes or no', connects: 'Identity provider', topic: 'web-vulnerabilities' },
      { id: 'admin', name: 'Privileged access', purpose: 'Gives strong rights for a short time.', how: 'Asked for with a reason, recorded, and gone after an hour.', inputs: 'A task', outputs: 'A role with an end', connects: 'Applications and servers', topic: 'enterprise-security' },
      { id: 'review', name: 'Review', purpose: 'Asks whether it is still right.', how: 'The person responsible confirms each right, or it ends.', inputs: 'Lists of rights', outputs: 'Fewer rights', connects: 'Roles', topic: 'risk-governance', fails: 'When 400 lines are ticked in a minute. Show only what is unusual.' },
    ] },
  ],
  system: [
    'The same three questions run through all layers. A TLS certificate is the proof of a server. A device with a key in a secure chip has a passport from the factory. A process in an operating system carries a token with its user and groups, and the kernel compares it with the list at the file. What this lesson describes for people is a special case.',
    { type: 'mermaid', label: 'The sequence of single sign-on with a token: the browser asks the application, is sent to the identity provider, proves the identity there, and returns with a signed token.', caption: 'The application never sees the proof. It sees a signature by somebody it trusts.', code: `sequenceDiagram
  participant B as Browser
  participant A as Application
  participant I as Identity provider
  B->>A: Open the calendar
  A-->>B: Go to the front desk
  B->>I: Passkey, known device
  I-->>B: Signed token for this application
  B->>A: Here is the token
  A->>A: Signature, issuer, audience, time?
  A-->>B: The calendar, and only your own` },
    'If you want to see the difference between a proof and a permission on a small scale, read the permissions of a file on Linux. The login proved who you are, and nine letters decide what you may do.',
  ],
  security: [
    'A small threat model for the front desk itself:',
    { type: 'concepts', items: [
      { name: 'Worth protecting', body: 'The directory, the signing key of the identity provider, the privileged accounts, and the way in which a second factor is reset.' },
      { name: 'Stolen or guessed password', body: 'Noticed by sign-ins from new devices and by many names from one source. Prevented by a proof that cannot be passed on.' },
      { name: 'A tired “yes”', body: 'Repeated requests on the phone until somebody confirms. Noticed by several refusals in a row. Limited by having to type in a number that the login page shows, prevented by passkeys.' },
      { name: 'Stolen session', body: 'Noticed when one session suddenly comes from another country. Limited by short lives, and by asking again before important actions.' },
      { name: 'What remains', body: 'Somebody who is allowed, and does harm with it. Few rights, four eyes for large steps, and a record.' },
    ] },
    'A sensible order for building it:',
    { type: 'concepts', items: [
      { name: '1. One account for each person', body: 'No shared logins. Without this, nothing below works.' },
      { name: '2. A second factor for all', body: 'First for mail, remote access and administrators, there as a passkey or security key at once.' },
      { name: '3. One directory', body: 'Connect the programs to it, beginning with those that hold the most.' },
      { name: '4. Separate accounts for administration', body: 'And a different local password on each computer.' },
      { name: '5. The three days', body: 'Joining, moving, leaving, each with a list.' },
      { name: '6. Rights that end', body: 'Privileged roles for hours, project rights with a date.' },
      { name: '7. A look at the odd ones', body: 'Accounts of machines, old programs, guests.' },
    ] },
  ],
  takeaways: [
    'Who are you, how do you prove it, what may you do: three questions, three answers.',
    'Sign in once at a strong front desk, then show short-lived cards that open few doors.',
    'Every second factor helps. Only one that is bound to the real address cannot be passed on by a false page.',
    'Long and unique beats complicated. Change a password when there is a reason.',
    'Rights grow by themselves. Taking them away has to be organised.',
    'A stolen session needs no password. End sessions in an incident, not only passwords.',
  ],
  check: { questions: [
    ask('az', 'concept', 'Ben signs in correctly, changes the number in the address bar from 17 to 18, and sees Carla’s wage slip. What failed?',
      wrong('Authentication', 'The system knew very well that it was Ben.'),
      right('Authorisation', 'It did not ask whether Ben may see slip 18. This check belongs on the server, for every object.'),
      wrong('Encryption', 'The slip travelled encrypted, to the wrong person.')),
    ask('factor', 'choice', 'Which second factor cannot be passed on by a false sign-in page?',
      wrong('A six-digit code from an app', 'The false page asks for the code and uses it at once on the real page.'),
      wrong('A code by text message', 'It can be passed on in the same way.'),
      right('A security key or a passkey', 'What it signs contains the address of the website. A signature for the false address is useless on the real one.')),
    ask('ticket', 'concept', 'Why does the file server in Kerberos not have to ask the centre for each visitor?',
      right('Because the ticket is encrypted with a key that only the centre and the file server know', 'If it can be decrypted properly, it was made by the centre. That is proof enough.'),
      wrong('Because the user’s computer guarantees it', 'That computer could lie. It cannot even read the ticket.'),
      wrong('Because the server stores all passwords', 'It knows none of them. That is an important advantage of the design.')),
    ask('spray', 'scenario', 'In one hour 300 accounts each had one failed sign-in, all from the same foreign address. No account was locked. What is it?',
      wrong('A clock that is wrong', 'Then the failures would come from your own computers, and mostly several for each.'),
      right('One common password, tried on many accounts', 'A limit per account does not see it. A rule that counts different names for each source does.'),
      wrong('Nothing, since nobody got in', 'Perhaps not in this hour. Look for a success from the same address, too.')),
    ponder('leave', 'practice', 'A colleague who managed the website leaves on Friday. Write down everything that has to happen to their access, and in which order.', 'Before Friday: list what they have, together with them: main account, administrator account, website, domain registrar, cloud, certificates, shared mailboxes, keys to rooms, devices. Hand over the tasks and add the successor, so that nobody is the only one. On Friday at the end of work: close the main and the administrator account, end running sessions, collect laptop, security key and badge, change every shared password and every key that they knew, such as the one with which the website signs in to the database. Afterwards: forward mails for a limited time to the successor, look for accounts outside the directory, and check a week later whether any of the accounts was used. The order matters: first hand over, then close, since otherwise the website depends on somebody who can no longer sign in.'),
    ponder('hats', 'scenario', 'The administrator of a small company says: “I need no second account. I know what I am doing.” What do you answer?', 'The point is not whether they are careful. An ordinary account opens attachments, visits websites and gets false mails all day. If it also has the highest rights, then whatever slips through once has these rights immediately. With two accounts, the same mistake costs one mailbox and not the company. It also protects them: if something happens under the administrator account while they were reading mail, the record shows that it was not normal work. The price is small. The second account is used a few times a day, on a clean machine or in a separate session, with a security key.'),
  ] },
  related: [
    { label: 'A ticket for everything', to: '/visualizations/kerberos-ticket', why: 'Kerberos in motion: who learns what?' },
    { label: 'Security of operating systems', to: '/learn/os-security', why: 'How a kernel compares a user with a file.' },
    { label: 'TLS and certificates', to: '/learn/tls-and-certificates', why: 'How a server proves its name.' },
    { label: 'Read a Windows event log', to: '/lab/defence/windows-event-log', why: 'Sign-ins as the log sees them, good and bad.' },
    { label: 'Hashes, and how to store a password', to: '/learn/hashing-and-passwords', why: 'What lies on the server when you type your password.' },
    { label: 'Broken access', to: '/learn/broken-access', why: 'When a program forgets the third question.' },
    { label: 'A sign-in from nowhere', to: '/security/soc/suspicious-login', why: 'An alarm at the bakery, to be judged by you.' },
  ],
  references: [
    cite('nist63b', 'Rules for passwords and factors, and what makes a proof resistant to phishing.'),
    cite('msKerberos', 'The three parties, the two tickets, and what Kerberos does better than NTLM.'),
    cite('rfcKerberos', 'The protocol itself, with the clock difference that is allowed.'),
    cite('fido', 'What passkeys are and where they are stored.'),
    cite('cisaMfa', 'Any second factor is better than none, and which are resistant to phishing.'),
    cite('azurePim', 'Privileged roles for a limited time, with a reason and an approval.'),
    cite('msLaps', 'An own administrator password for each computer, changed automatically.'),
    cite('rfcOauth', 'Current advice on the use of OAuth 2.0 and its tokens.'),
  ],
} satisfies Lesson
