import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'owasp-top-ten',
  intro: {
    what: 'The OWASP Top 10 in the edition of 2025: ten groups of risks that web applications suffer from most, each with an example and the first repair.',
    why: 'Nobody can think of everything at once. A short list that thousands of people have agreed on tells you where to look first, and gives a team common names for its problems.',
    problem: 'The list is often taken for more than it is. Some call a product “OWASP compliant”, some learn the ten names by heart, and both may still leave the door open.',
    where: 'In requirements of customers, in reports about security tests, in the settings of scanners, in training for developers.',
    engineer: 'Use it as the first page of a conversation. It shows the usual causes. It does not know your application, and a flaw in your own rules of business will never appear on a list for everybody.',
  },
  simple: [
    { type: 'statement', text: 'A list of the ten most common causes of house fires does not protect your house. It tells you to look at the candle before you worry about lightning.' },
    'OWASP is a non-profit foundation. Every few years it collects results of security tests, asks people who do this work, and publishes a list of ten groups of risks. The edition used here is that of **2025**, the eighth one. The names and numbers below are the official ones, and the year belongs to them: A05 meant something else in 2021.',
    'The ten in one breath. Somebody sees what they should not (**A01**). A setting is too generous (**A02**). A part that others made is bad (**A03**). Something is encrypted poorly or not at all (**A04**). Data is taken for a command (**A05**). The plan itself had a hole (**A06**). The sign-in can be tricked (**A07**). Something is trusted without a check whether it was changed (**A08**). Nobody writes down what happens, or nobody is told (**A09**). And something unusual occurs, and the program does the wrong thing with it (**A10**).',
    'Look at them again, and you see that few are about clever tricks. Most are about something that was forgotten.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'OWASP', body: 'The Open Worldwide Application Security Project, a foundation with free guides, tools and practice applications.' },
      { name: 'Awareness document', body: 'What the Top 10 calls itself. It wants to make people attentive. It is no test plan and no certificate.' },
      { name: 'Category', body: 'A group of related weaknesses with one common cause, named with a number and the year, for example A01:2025.' },
      { name: 'CWE', body: 'Common Weakness Enumeration, a catalogue of kinds of mistakes kept by MITRE. The ten categories of 2025 collect 248 entries of it.' },
      { name: 'CVE', body: 'A number for one known hole in one product. The difference matters: a CWE is a kind of mistake, a CVE is one case of it.', term: 'cve' },
      { name: 'Root cause', body: 'What has to be repaired. “Data was exposed” is what one sees. “Nobody checked the owner” is why.' },
      { name: 'Failing closed', body: 'When something unexpected happens, the answer is no. The opposite is failing open.' },
    ] },
    { type: 'table', id: 'owasp-ten' },
    'What changed since 2021? Two names are new. Supply chain failures (A03) grew out of “vulnerable and outdated components”. Mishandling of exceptional conditions (A10) did not exist before. Requests that a server is tricked into making, a category of its own in 2021, now belong to A01. Misconfiguration climbed from place five to place two.',
  ],
  inside: [
    'Real incidents seldom use one flaw. Here is an invented one at the Northwind Bakery, in which four small things from the list join hands. None of them alone would have been a disaster.',
    { type: 'walk', title: 'Four small mistakes in a row', diagram: {
      label: 'A visitor outside, and the shop with web server, order program, database, error page and log.',
      nodes: { visitor: ['Visitor', 0, 0, 'machines'], web: ['Web server', 1, 0, 'connection'], app: ['Order program', 2, 0, 'code'], db: ['Orders', 3, 0, 'matter'], error: ['Error page', 1, 1, 'code'], log: ['Log', 2, 1, 'logic'], person: ['Person on duty', 3, 1, 'machines'] },
      links: ['visitor<>web', 'web<>app', 'app<>db', 'app>error', 'error>web', 'app>log', 'log>person'],
      frames: [{ name: 'The shop', from: [1, 0], to: [3, 1] }],
    }, steps: [
      { title: 'A setting from the workshop', body: 'The program runs in the mode that developers use, with long explanations of every error.', technical: 'A02 Security Misconfiguration. The mode was right on the developer’s computer, and nobody had a list of what changes on the day of release.', at: ['app'] },
      { title: 'An odd value', body: 'A visitor types a word where a number should be. The program does not expect that and stops.', technical: 'A10 Mishandling of Exceptional Conditions. The case “not a number” was never planned.', at: ['visitor', 'web', 'app'] },
      { title: 'The error page talks', body: 'It shows names of files, the version of the software, and the address `/orders/1041`.', technical: 'The two mistakes together. Either one alone would have shown much less.', at: ['app', 'error', 'web', 'visitor'] },
      { title: 'One number higher', body: 'The visitor asks for order 1042. It belongs to somebody else. The program shows it.', technical: 'A01 Broken Access Control. The program checks that somebody is signed in, and does not check whose order it is.', at: ['visitor', 'web', 'app', 'db'] },
      { title: 'Nine hundred times', body: 'The same account opens nine hundred orders in ten minutes. The log has every line of it. Nobody is told.', technical: 'A09 Security Logging and Alerting Failures. The word “alerting” in the name is new in 2025, and it is the point here.', at: ['app', 'log', 'person'] },
      { title: 'Where would you cut the chain?', body: 'Any of the four repairs would have helped. The check of the owner would have ended it.', technical: 'Repair the root first (A01), then the noise that helps the next attacker (A02, A10), then the silence (A09).', at: ['app', 'log'] },
    ] },
  ],
  deep: [
    ...simply(
      'Let us walk through the ten once more, each with a picture and the first thing to do.',
      '**A01 Broken Access Control.** The hotel card opens every room. *Do:* check at each door, on the server, whether this guest belongs here. **A02 Security Misconfiguration.** The safe was delivered with the code 0000, and it still has it. *Do:* a written list of settings, applied by a program and not by memory. **A03 Software Supply Chain Failures.** The flour was bad before it reached the bakery. *Do:* know your ingredients, and take them only from sources that you can name.',
      '**A04 Cryptographic Failures.** The letter was sent as a postcard. *Do:* encrypt on the way and in storage, with methods of today. **A05 Injection.** Somebody writes “and give me the till” on the order slip, and the assistant does so. *Do:* keep orders and commands on different paper. **A06 Insecure Design.** The door is perfect, and the wall next to it was never planned. *Do:* ask what could go wrong before anything is built.',
      '**A07 Authentication Failures.** The doorman lets you guess the password a million times. *Do:* limits, a second proof, proven building blocks. **A08 Software or Data Integrity Failures.** A parcel arrives with a broken seal, and it is used all the same. *Do:* check the seal. **A09 Security Logging and Alerting Failures.** The camera runs, and nobody looks at the screen. *Do:* a bell for the few things that matter. **A10 Mishandling of Exceptional Conditions.** The lift does not know what to do in a power cut, so it opens its doors between two floors. *Do:* decide beforehand what happens when something goes wrong, and choose the harmless answer.',
    ),
    ...technically(
      '**How the order came about.** For the 2025 edition, contributors delivered test results for more than 2.8 million applications. For each kind of weakness OWASP counts in how many applications it was found at least once. Whether it was there four times or four thousand times does not matter. Twelve candidate groups were ranked from this together with exploit and impact scores of known CVEs. Then a survey among practitioners could lift two groups, because data from tests always look back: what no tool can test yet appears in no statistics. Supply chain failures and logging owe their places to this voice.',
      '**Read the percentages with care.** The page for A01 says that 100% of the tested applications had some form of broken access control. The introduction gives an average of 3.73% for the same category. Both can be right, because the second number looks at one kind of weakness at a time and then takes the mean over the forty in the group. If a number surprises you, ask what was divided by what.',
      '**A new category in code.** A10 has 24 kinds of mistakes, among them CWE-636, failing open. Here it is in nine lines, with its repair below. The question is whether somebody may pay money back, and the service that knows the rights is down.',
      { type: 'code', language: 'python', title: 'rights.py, the same bad day handled twice', code: `class Down(Exception):
    pass

def ask_rights(user):
    raise Down("rights service does not answer")   # stands for a bad day

def may_refund_open(user):                         # flawed: an error means yes
    try:
        return ask_rights(user)
    except Exception:
        return True

def may_refund(user):                              # repaired: an error means no
    try:
        return ask_rights(user) is True
    except Down as problem:
        print("ALERT refund check failed:", problem)
        return False

print("flawed:  ", may_refund_open("ada"))
print("repaired:", may_refund("ada"))

# flawed:   True
# ALERT refund check failed: rights service does not answer
# repaired: False`, notes: [
        { line: 10, text: 'Catches everything, says nothing, allows it. Probably written on a stressful evening “for the time being”.' },
        { line: 15, text: 'Only a clear yes is a yes. An empty answer or a text does not count.' },
        { line: 16, text: 'Catches the one error that was expected. Any other goes on to a central place that also refuses.' },
        { line: 17, text: 'Somebody is told. That is A09, done right.' },
      ] },
      '**The borders between the groups are soft**, and OWASP says so itself. A leaked key can be A02 (it lay in a public folder), A04 (it was too weak) or A07 (it allowed a sign-in). Do not argue about the letter. Name the cause in a sentence and repair that.',
      '**Related lists.** For interfaces between programs there is the OWASP API Security Top 10, last issued in 2023. It begins with broken authorisation at the level of single objects, which is the same flaw as in our story. For requirements that can be tested there is the Application Security Verification Standard, version 5.0.0 since May 2025. For testing by hand there is the Web Security Testing Guide. The Top 10 is the poster on the wall, and these are the books on the shelf.',
      '**Using it in a team.** Take one category in each meeting. Ask three questions: where in our application could this happen, which control stands there, and how do we know that the control works? After ten meetings you have a better picture than any scanner gives you, and a list of gaps with owners.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A storage folder that is open to all', body: 'Photos of customers lie in the cloud, and anybody with the address can see them. A02, and one of the most common stories about clouds.', to: '/learn/cloud-security' },
      { title: 'An update from a trusted maker', body: 'It brings something along that nobody ordered. A03. How that happened in a compression library is told among the known flaws.', to: '/security/flaws#xz' },
      { title: 'A log entry that is read as a command', body: 'A widely used Java library did this until the end of 2021. The cause is A05, and for everybody who used the library it was A03.', to: '/security/flaws#log4shell' },
      { title: 'A camera with a web page', body: 'The list is about web applications, and most connected devices contain one. A07 with a default password is their classic.', to: '/how-things-work/security-camera' },
    ] },
    'A documented case for A03, as OWASP describes it. In 2025 a worm called Shai-Hulud spread through npm, the store for JavaScript packages.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'New versions of popular packages contained a script that ran while they were being installed.' },
      { name: 'What it was', body: 'The script collected secrets from the computer of the developer. If it found a token for the store, it used it to publish poisoned versions of further packages. So it spread by itself, and reached more than 500 versions of packages before npm stopped it.' },
      { name: 'What limited it', body: 'npm put a stop to it. The page of OWASP does not say how. A project with fixed versions that installed nothing new in those days would not have fetched the poisoned ones.' },
      { name: 'What helps', body: 'Fixed versions, scripts at installation switched off where possible, tokens that live for a short time and may do little, and a second factor for publishing. More in the lesson on the software supply chain.' },
    ] },
  ],
  parts: [
    'The ten risks are not spread evenly. Each has a place where it likes to live. Click on a place, and see which categories to think of there.',
    { type: 'explorer', diagram: {
      label: 'A web application with browser, front server, program, identity, database, libraries, settings and secrets, and the log with its alarm.',
      nodes: { browser: ['Browser', 0, 0, 'machines'], front: ['Front server', 1, 0, 'connection'], app: ['Program', 2, 0, 'code'], db: ['Database', 3, 0, 'matter'], identity: ['Sign-in', 1, 1, 'logic'], settings: ['Settings and secrets', 2, 1, 'logic'], libs: ['Libraries and build', 3, 1, 'code'], log: ['Log and alarm', 2, 2, 'logic'] },
      links: ['browser<>front', 'front<>app', 'app<>db', 'front<>identity', 'settings>app', 'libs>app', 'settings>log'],
      frames: [{ name: 'What you are responsible for', from: [1, 0], to: [3, 2] }],
    }, components: [
      { id: 'browser', name: 'Browser', purpose: 'Shows the application, and belongs to the visitor.', how: 'Nothing that it sends can be trusted, and nothing that it checks counts as a check.', technical: 'Cross-site scripting works here (A05), although its cause lies on the server.', inputs: 'Pages', outputs: 'Requests of any kind', connects: 'Front server', topic: 'http-https', fails: 'A foreign script acts in the name of the visitor.' },
      { id: 'front', name: 'Front server', purpose: 'Receives requests and passes them on.', how: 'It ends the encrypted connection, sets protective headers, and limits how often somebody may ask.', technical: 'Think of A02 and A04: old versions of TLS, listings of folders, headers that say which software runs.', inputs: 'Requests', outputs: 'Filtered requests', connects: 'Browser, program', topic: 'web-infrastructure', fails: 'An example page from the installation is still there.' },
      { id: 'app', name: 'Program', purpose: 'Does the work and makes the decisions.', how: 'Every rule of your business lives here.', technical: 'The home of A01, A05, A06 and A10.', inputs: 'Requests, settings, libraries', outputs: 'Pages, queries, log lines', connects: 'Everything', topic: 'application-security', fails: 'One forgotten check among hundreds.' },
      { id: 'db', name: 'Database', purpose: 'Keeps what is worth protecting.', how: 'It believes every question that arrives with the right password.', technical: 'Give the program an account with few rights, so that A05 stays small. Encrypt copies (A04).', inputs: 'Queries', outputs: 'Rows', connects: 'Program', topic: 'web-vulnerabilities', fails: 'A backup lies in a public folder.' },
      { id: 'identity', name: 'Sign-in', purpose: 'Finds out who somebody is.', how: 'Password and second factor, or a passkey, and after that a session.', technical: 'A07 with its 36 kinds of weaknesses. Reused passwords from other leaks are tried here every day.', inputs: 'Proofs', outputs: 'A session', connects: 'Front server', topic: 'enterprise-security', fails: 'The way to reset a password is weaker than the password.' },
      { id: 'settings', name: 'Settings and secrets', purpose: 'Make one program behave differently in two places.', how: 'Address of the database, keys, level of detail in errors.', technical: 'A02. More and more behaviour is decided here, which is why this category has climbed.', inputs: 'Decisions, often old ones', outputs: 'Behaviour', connects: 'Program, log', topic: 'key-management', fails: 'The settings of the workshop go live.' },
      { id: 'libs', name: 'Libraries and build', purpose: 'Bring in the work of others and turn it into a product.', how: 'A list of parts, a build server, a store.', technical: 'A03 for the whole chain. A08 when an artefact or a piece of data is accepted without checking its integrity.', inputs: 'Packages', outputs: 'The running program', connects: 'Program', topic: 'software-supply-chain', fails: 'Something changes between the source and the server, and nobody compares.' },
      { id: 'log', name: 'Log and alarm', purpose: 'Remember, and call somebody.', how: 'A few events lead to a message: many refusals, new rights, an error that should never happen.', technical: 'A09. Send the log to another machine, so that whoever takes this one cannot erase it.', inputs: 'Events', outputs: 'A story, and sometimes a call at night', connects: 'A person', topic: 'security-operations', fails: 'All is recorded and nothing is read.' },
    ] },
  ],
  system: [
    'The list describes one layer of a tall building. Below the application are a system, a network and a machine that have their own common mistakes, and beside it are people who receive mails. But the categories are familiar from all of these floors. A debug port that was left open is a misconfiguration, a sensor with one key for all units is a cryptographic failure, and firmware without a signature is an integrity failure. If you know the ten causes, you recognise them in hardware as well.',
    { type: 'mermaid', label: 'How the categories of the edition of 2021 became those of 2025.', caption: 'From 2021 to 2025. A request forged by a server joined A01, and A10 is new. A07, A08 and A09 kept their places.', code: `flowchart LR
  a1["A01 Broken access control"] --> b1["A01 Broken access control"]
  a10["A10 Server-side request forgery"] --> b1
  a5["A05 Misconfiguration"] --> b2["A02 Misconfiguration"]
  a6["A06 Outdated components"] --> b3["A03 Supply chain failures"]
  a2["A02 Cryptographic failures"] --> b4["A04 Cryptographic failures"]
  a3["A03 Injection"] --> b5["A05 Injection"]
  a4["A04 Insecure design"] --> b6["A06 Insecure design"]
  n["new in 2025"] --> b10["A10 Exceptional conditions"]` },
    'Because of these moves a report has to name the year. “A05” in an old report means misconfiguration, and in a new one injection.',
  ],
  security: [
    'A threat model for the list itself. What can go wrong when a team uses it?',
    { type: 'concepts', items: [
      { name: 'It becomes a ticket to be closed', body: 'Ten boxes are ticked once a year. Control: tie each category to a test that runs with every change.' },
      { name: 'The scanner decides', body: 'A tool finds much of A02, A03 and A05, and hardly anything of A01 and A06. Control: plan time for a person who knows the business.' },
      { name: 'It is used as a certificate', body: 'There is no such thing as “OWASP Top 10 certified”. Control: if a customer wants proof, agree on a standard with requirements that can be checked.' },
      { name: 'Number eleven is forgotten', body: 'What is not among the ten still exists. Control: a threat model of your own application comes first.' },
    ] },
    'In which order would you work through it? Begin with A01 and A02, since they are frequent and need no new tools. Then A03, by making a list of what you use. Then a second factor for all accounts that can change something (A07), and an alarm for the three events that would frighten you most (A09).',
    'If you want to see the flaws with your own eyes, use an application that was made for it, such as OWASP Juice Shop, on your own computer. It contains weaknesses from all ten categories. A stranger’s website is never a place for practice.',
  ],
  takeaways: [
    'The OWASP Top 10 is an awareness document. The current edition is that of 2025, and the year belongs to every number.',
    'Broken access control stays first. Misconfiguration has risen to second place, and supply chain failures are third.',
    'A10 is new: plan for errors, and let them end in a refusal.',
    'Most categories describe something forgotten, not something clever.',
    'Scanners find patterns. Flaws in rules and design need a person.',
    'Incidents join several small mistakes. Repair the root first, then the rest of the chain.',
  ],
  check: { questions: [
    ask('year', 'choice', 'An old report says “A05, high”. What do you do before you repair anything?',
      wrong('Look for injection, because A05 means injection', 'That is true for 2025. In 2021 the same number meant misconfiguration.'),
      right('Find out which edition the report uses', 'The numbers move with each edition. A05:2021 is misconfiguration, A05:2025 is injection.'),
      wrong('Ignore it, since old reports are worthless', 'The hole may still be there. Only its label has changed.')),
    ask('which', 'scenario', 'A program cannot reach the service that checks licences, and starts without any limits. Which category of 2025 fits best?',
      wrong('A04 Cryptographic Failures', 'Nothing was encrypted badly here.'),
      wrong('A03 Software Supply Chain Failures', 'No foreign part is involved. The program itself made the decision.'),
      right('A10 Mishandling of Exceptional Conditions', 'An unusual state was answered with permission. That is failing open.')),
    ask('scanner', 'concept', 'Your scanner reports nothing for A06 Insecure Design. What does that tell you?',
      right('Almost nothing, because a tool cannot know what your rules should be', 'A missing limit or a wrong process looks like perfectly normal code. Somebody has to compare it with the purpose.'),
      wrong('The design is secure', 'It tells you only that the tool found no pattern it knows.'),
      wrong('The scanner is broken', 'It does what it can. This category is outside its reach.')),
    ask('survey', 'concept', 'Why does OWASP let a survey decide on two places, although it has data from millions of applications?',
      wrong('Because the data were too large to evaluate', 'They were evaluated. Their weakness lies elsewhere.'),
      right('Because data from tests show only what could already be tested', 'New risks appear in practice years before a tool can find them. The survey makes room for them.'),
      wrong('Because members pay for a place on the list', 'Nothing of the kind is described. The method is public.')),
    ponder('own', 'practice', 'Choose an application that you use or have written. For three categories of 2025, write where it could happen, which control stands there, and how you would check the control.', 'An example with a small booking page for a sports hall. A01: somebody opens the booking of another club by changing a number in the address. Control: the query asks for bookings of the club that is signed in. Check: a test signs in as club A, asks for a booking of club B, and expects “not found”. A02: the administration page still has the password from the installation. Control: the program refuses to start with it. Check: try it on a fresh copy. A09: nobody notices thousands of attempts to sign in. Control: a mail after twenty failures in five minutes. Check: cause them on a test copy and wait for the mail. The third column is the valuable one. Without it, a control is only an intention.'),
    ponder('chain', 'scenario', 'In the story of the four mistakes the team has time for two repairs this week. Which two do you choose, and what do you say about the others?', 'First the check of the owner, because it is the root and closes the leak completely, also for people who guess the address without any error page. Second I would choose the alarm for many openings by one account, or alternatively switching off the detailed error pages. The setting is a change of one line, so it can probably be done on the same day besides the two. For the odd input a general rule helps: unexpected errors lead to a plain page and a line in the log. I would write down the open items with an owner and a date, so that “later” does not become “never”. And I would look into the old logs, to find out whether the leak was used before.'),
  ] },
  related: [
    { label: 'Broken access', to: '/learn/broken-access', why: 'The first place of the list, in detail.' },
    { label: 'Injection', to: '/learn/injection-flaws', why: 'The oldest entry, and its one repair.' },
    { label: 'Building software that holds', to: '/learn/secure-development', why: 'How to avoid the ten from the start.' },
    { label: 'Find careless settings', to: '/lab/defence/insecure-settings', why: 'A02 with your own hands.' },
    { label: 'HTTP and the web', to: '/learn/http-and-the-web', why: 'The language in which all of this happens.' },
    { label: 'Examine an application of your own', to: '/security/projects/web-assessment', why: 'Five planted flaws, on your own computer.' },
  ],
  references: [
    cite('owaspTop10', 'The ten categories of 2025 with their official names, and the purpose of the list.'),
    cite('owaspTop10Intro', 'What changed since 2021, how the data were used, and why there is a survey.'),
    cite('owaspA01', 'The first category, its weaknesses and its remedies.'),
    cite('owaspA03', 'Supply chain failures, with the description of the Shai-Hulud worm.'),
    cite('owaspA10', 'The new category, and why a program should fail closed.'),
    cite('owaspApi', 'The related list for interfaces between programs, edition of 2023.'),
    cite('owaspJuice', 'An application with weaknesses for practice, for your own computer.'),
  ],
} satisfies Lesson
