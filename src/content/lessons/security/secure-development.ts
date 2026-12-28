import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'secure-development',
  intro: {
    what: 'What to do for security at each stage of building software, from the first drawing to the last update, and the seven habits in the code that prevent most trouble.',
    why: 'A flaw that is seen in a drawing costs a conversation. The same flaw in a finished product costs a repair, an update for every customer, and perhaps an apology.',
    problem: 'Security is often a visitor who comes at the end, looks at the finished house and says that the door is in the wrong place. By then nobody wants to move it.',
    where: 'In every program that takes something from outside: a shop, an app, the firmware of a thermostat, a small script that reads a file from a customer.',
    engineer: 'Security work is mostly ordinary good work: clear requirements, simple designs, checked input, tests, and somebody who answers the mail. What makes it special is one more question at each step: what if somebody does this on purpose?',
  },
  simple: [
    { type: 'statement', text: 'Nobody builds a bakery first and then asks where the fire exit could go.' },
    'Software is built in stages, like a house. Somebody says what is needed, somebody draws it, others build it, it is tested, people move in, and for years after that something has to be repaired. Each of these stages has its own small piece of security work. If one is left out, the next has to make up for it, and that is always more expensive.',
    'While drawing, you ask what could go wrong and who might want it to. While building, you keep to a few habits. Before the opening, somebody tries the doors. And afterwards there must be an address to which a stranger can write: “your back door does not close.”',
    'The habits in the code are surprisingly few. **Look at everything that comes in**, before you use it. **Pack everything that goes out**, so that the receiver cannot mistake it for something else. **Know who is asking**, and check each time whether that person may do this. **Keep passwords and keys out of the code.** **Choose the safe setting as the one that applies when nobody has chosen.** And **write down what happened**, so that you can find out later.',
    'None of this is a guarantee. But most break-ins do not need genius. They need one of these habits to be missing.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Secure development lifecycle', body: 'The stages of building software, each with its security work. SDLC for short, and the S is sometimes read as “secure”.' },
      { name: 'Input validation', body: 'Checking whether what arrives has the form that you expect: a number between 1 and 200, a date, a name of up to 60 characters.' },
      { name: 'Output encoding', body: 'Writing data in such a way that the receiver reads it as data and never as an instruction.' },
      { name: 'Authentication', body: 'Finding out who somebody is.' },
      { name: 'Authorisation', body: 'Deciding what this person may do. It comes after authentication, and it is asked again at every single step.', term: 'access-control' },
      { name: 'Session', body: 'The time between signing in and signing out. A long random number in a [[cookie]] stands for it.' },
      { name: 'Secret', body: 'A password, key or token that a program needs for its work.' },
      { name: 'Secure default', body: 'The setting that applies when nobody has chosen one. It should be the safe one.' },
      { name: 'Secure by design', body: 'Security belongs to the requirements of a product, like speed and price, and is not sold as an extra.' },
    ] },
    'NIST has collected these practices in its Secure Software Development Framework, SSDF for short. It has four groups, and they are easy to remember as four questions. Are our people and tools **prepared**? Is the software itself **protected** from being changed? Do we **produce** it well? And do we **respond** when somebody finds a hole? It does not say how you must work, and you can use it in a team of two.',
    { type: 'table', id: 'code-checks' },
  ],
  inside: [
    'The invented Northwind Bakery wants a page where customers order rolls for the next morning. Follow the order from the browser to the database. Between the two outlined areas runs the border of trust: on the left, everything can have been changed by the person at the keyboard.',
    { type: 'walk', title: 'One order, seven checks', diagram: {
      label: 'A browser outside, and the order program inside with sign-in, input check, rights check, database, secret store and log.',
      nodes: { browser: ['Browser', 0, 0, 'machines'], session: ['Sign-in and session', 1, 0, 'logic'], input: ['Input check', 2, 0, 'logic'], page: ['Page builder', 1, 1, 'code'], rights: ['Rights check', 2, 1, 'logic'], db: ['Database', 3, 1, 'matter'], secrets: ['Secret store', 3, 0, 'logic'], log: ['Log', 2, 2, 'code'] },
      links: ['browser<>session', 'session>input', 'input>rights', 'rights<>db', 'rights>page', 'page>browser', 'secrets>db', 'rights>log'],
      frames: [{ name: 'Not trusted', from: [0, 0], to: [0, 0] }, { name: 'The order program', from: [1, 0], to: [3, 2] }],
    }, steps: [
      { title: 'Something arrives', body: 'A request with a name, a number of rolls and a cookie.', technical: 'Every part of it is input: path, parameters, headers, cookies, files, and also values that you hid in the form yourself. A check in the browser helps the customer. It protects nothing, because a request can be made without a browser.', at: ['browser'] },
      { title: 'Who is it?', body: 'The program looks up the number in the cookie, and finds the session of Ada.', technical: 'The session number is random with at least 64 bits of entropy, carries no meaning, and is replaced by a new one after signing in.', at: ['browser', 'session'] },
      { title: 'Is it an order at all?', body: 'The number of rolls must be a whole number between 1 and 200. The name must not be empty or a novel.', technical: 'Say what is allowed and refuse the rest. A list of forbidden characters is never complete.', at: ['input'] },
      { title: 'May Ada do this?', body: 'Ada may order for her own shop. She may not change the order of another.', technical: 'The check stands on the server, next to the access, for each object. How often it is forgotten is told in the lesson on broken access.', at: ['rights', 'log'] },
      { title: 'Into the database', body: 'The order is stored. The question to the database has fixed words, and the values travel separately.', technical: 'A parameterised query. The program signs in with an account that can add and read orders, and cannot delete a table. Its password comes from the secret store when the program starts.', at: ['rights', 'secrets', 'db'] },
      { title: 'Back to the browser', body: 'The page says “12 rolls for Ada”. The name is packed first, so that the browser shows it and does nothing else with it.', technical: 'Output encoding for the place where it lands. Most template engines do this by themselves, as long as nobody switches it off.', at: ['page', 'browser'] },
      { title: 'And if something breaks?', body: 'The customer reads “please try again”. The details go into the log, with a number that both can quote.', technical: 'An unexpected error ends in refusal, never in permission. A full error message on the page tells a stranger which software runs here.', at: ['page', 'log'] },
    ] },
  ],
  deep: [
    ...simply(
      '**Checking what comes in.** Imagine the counter of the bakery. Somebody orders minus five rolls, and the till pays them money. The seller would laugh. A program does not, unless somebody taught it. So write down for each field what a sensible answer looks like, and refuse the rest. Do not try to list all the silly answers. There are more of them than you can think of.',
      '**Packing what goes out.** A customer’s name is Sean O’Neill. The small stroke in it is harmless on paper, but for a database or a web page it can be a sign with a meaning. You must not forbid Sean his name. You pack it, so that it arrives as a name. Checking and packing are two different jobs: one happens at the entrance, the other at the exit.',
      '**Who, and what may they do?** At a hotel the desk asks for your passport once, and then you get a card. Each door asks the card whether it fits. Many programs check only at the desk. After that every door stands open. This is the most common flaw of all, and the lesson on broken access is about nothing else.',
      '**The card itself.** The number on it has to be so long and so random that guessing is hopeless. After signing in there is a new one, after signing out it is worthless, and it travels only through encrypted connections.',
      '**Secrets.** A password in the code is a key under the doormat. Everybody who has ever had a copy of the code has it too, and it stays in the history when you delete it. If it has happened, do not hide it: change the password.',
      '**When nobody chooses.** Most people never open the settings. So whatever is set at the factory is what the world uses. A new account without rights, a door that is closed, a password that has to be chosen first: that is a kind decision.',
      '**The diary.** Write down who signed in, who was refused, and what was changed. Never write down passwords. A diary that nobody reads helps only afterwards. One that rings a bell helps in time.',
    ),
    ...technically(
      '**Validation in detail.** Bring data into one form first (decode it, normalise it), and check it after that. Check type, length, range and set of characters, in that order, against what is allowed. Validation reduces the surface and catches mistakes early. It does not replace the separation of data and command: `O’Neill` is a valid name and still breaks a query that was glued together.',
      { type: 'code', language: 'python', title: 'order.py, checking at the entrance and packing at the exit', code: `import html, re

def order(raw_name, raw_count):
    name = raw_name.strip()
    if not re.fullmatch(r"[0-9]{1,3}", raw_count) or not 1 <= int(raw_count) <= 200:
        return 400, "Please order between 1 and 200 rolls."
    if not 1 <= len(name) <= 60:
        return 400, "Please enter a name of up to 60 characters."
    return 200, f"<p>{int(raw_count)} rolls for {html.escape(name)}.</p>"

for name, count in [("Ada", "12"), ("Ada", "-5"), ("Sean O'Neill", "3"), ("<b>Ada</b>", "2")]:
    print(order(name, count))

# (200, '<p>12 rolls for Ada.</p>')
# (400, 'Please order between 1 and 200 rolls.')
# (200, '<p>3 rolls for Sean O&#x27;Neill.</p>')
# (200, '<p>2 rolls for &lt;b&gt;Ada&lt;/b&gt;.</p>')`, notes: [
        { line: 5, text: 'What is allowed: one to three digits. fullmatch looks at the whole text, so nothing can hang on behind.' },
        { line: 6, text: 'The answer says what would be right. It does not repeat the input.' },
        { line: 9, text: 'The last moment before the text enters a page. Here, and only here, is it known that the receiver reads HTML.' },
        { line: 16, text: 'Sean keeps his name. The browser shows the apostrophe again.' },
      ] },
      '**How long must a session number be?** OWASP asks for at least 64 bits of entropy. If one number is valid, a guesser needs on average half of all numbers. The more are valid at the same time, the sooner one of them is hit:',
      { type: 'formula', tex: 't = \\frac{2^{b}}{g\\,(s+1)}', inputs: [
        { symbol: 'b', name: 'entropy of the number', unit: 'bit', min: 16, max: 128, value: 64, step: 1 },
        { symbol: 'g', name: 'guesses each second', unit: '1/s', min: 1, max: 1e6, value: 1e4, log: true },
        { symbol: 's', name: 'sessions that are valid now', unit: '', min: 1, max: 1e7, value: 1e5, log: true },
      ], result: { symbol: 't', name: 'average time until a hit', unit: 'years', of: (v) => 2 ** v.b / (v.g * (v.s + 1)) / 31557600 }, say: (_, t) => (t < 1 / 365 ? 'Less than a day. This number is far too short.' : t < 10 ? 'Too short for comfort. Somebody with patience gets in.' : 'Guessing is hopeless. An attacker will rather steal a number than guess one, so protect it on its way.') },
      'In Python, `secrets.token_urlsafe(32)` gives 256 bits. Ordinary random functions, made for games and statistics, are predictable and do not belong here. The cookie carries the attributes `Secure` (only over TLS), `HttpOnly` (no script reads it) and `SameSite`. After signing in, issue a new number, so that one that was planted before becomes useless. After signing out, forget it on the server.',
      '**Authentication** is seldom worth building yourself. Use a proven framework or an identity service, slow password hashes, a second factor, and limits on attempts. **Authorisation** you must write, because only you know your rules. Put it into one place that every request passes, and let that place refuse when no rule fits.',
      '**Secrets management.** The program receives secrets when it starts, from a store that logs who fetched what. Better still are credentials that live for minutes. Scanners such as Gitleaks search the history of a project. A secret that was ever committed counts as known: revoke it, replace it, and only then tidy up.',
      '**Logging.** Record successful and failed sign-ins, refusals, changes to rights, and errors of validation, with time, account and address. Never record passwords, session numbers or keys. Clean line breaks out of the values first, or an attacker writes entries of their own into your log.',
      '**Dependencies** are part of your code, even if others wrote them. The lesson on the software supply chain takes them up.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A web shop', body: 'The price is taken from the shop’s own list when the order is placed. If it came back from the form, a customer could name their own.', to: '/learn/how-websites-work' },
      { title: 'A thermostat', body: 'Its program cannot be repaired by hand in ten thousand cellars. The way for signed updates is designed first, and the temperature display second.', to: '/how-things-work/smart-thermostat' },
      { title: 'A game', body: 'The app on the phone says “I have reached level 90”. The server does not take its word for it. The phone belongs to the player.', to: '/learn/android-internals' },
      { title: 'A script for the office', body: 'It reads a list from a supplier. A file is input too, even if it comes by mail from a friendly person.' },
    ] },
    'A failure, worked through, at the invented bakery. On Monday, 30 orders carry the price 0.00.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'The log of orders shows one account, thirty orders, each with the price zero. The page itself works as before.' },
      { name: 'What it was', body: 'The form carried the price in a hidden field, and the server used it. Hidden means only that the browser does not display it. Somebody had changed the value on its way.' },
      { name: 'What helped at once', body: 'The orders had not been baked yet. They were stopped, and the account was asked for an explanation.' },
      { name: 'What was repaired', body: 'The server now looks up the price by the number of the product. The field is gone. A test sends an order with a false price and expects the right one on the bill.' },
      { name: 'What would have prevented it', body: 'One line in the drawing: “Which of these values may the customer decide?” Product and number, yes. Price, no. That is threat modelling, and it takes ten minutes.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The seven stages of building software in two rows, from requirements to retirement, each with its security work.',
      nodes: { need: ['Requirements', 0, 0, 'connection'], design: ['Design', 1, 0, 'connection'], code: ['Coding', 2, 0, 'code'], test: ['Testing', 3, 0, 'logic'], release: ['Release', 3, 1, 'machines'], run: ['Operation', 2, 1, 'machines'], end: ['Retirement', 1, 1, 'matter'] },
      links: ['need>design', 'design>code', 'code>test', 'test>release', 'release>run', 'run>end', 'run>code: repairs'],
    }, components: [
      { id: 'need', name: 'Requirements', purpose: 'Say what must never happen.', how: 'Beside “a customer can order” stands “a customer never sees the orders of others”.', technical: 'Take a ready-made list, such as the OWASP Application Security Verification Standard, and choose what fits. Each line can be tested.', inputs: 'Wishes, laws, contracts', outputs: 'Requirements that can be checked', connects: 'Design', topic: 'risk-governance', fails: 'If nobody wrote it down, nobody will test it.' },
      { id: 'design', name: 'Design', purpose: 'Finds the flaws that no scanner finds.', how: 'A drawing with borders of trust, and the question what could go wrong at each.', technical: 'Prefer less: fewer entrances, fewer rights, fewer secrets. A design without a rate limit has none, however clean the code is.', inputs: 'Requirements', outputs: 'A drawing and a list of threats', connects: 'Requirements and code', topic: 'hardware-threat-modelling' },
      { id: 'code', name: 'Coding', purpose: 'Keeps the habits.', how: 'Proven libraries, a second pair of eyes for each change, and tools that complain while you type.', technical: 'Review the few places that matter most: sign-in, rights, everything that builds a query, a page, a path or a command.', inputs: 'A drawing', outputs: 'Reviewed code', connects: 'Design and testing', topic: 'application-security' },
      { id: 'test', name: 'Testing', purpose: 'Tries what an unfriendly visitor would try.', how: 'Tests that expect a refusal, and programs that search for known patterns.', technical: 'Static tools read the code, dynamic ones ask the running program, and both miss flaws in the logic. A person has to look for those.', inputs: 'A program', outputs: 'Findings', connects: 'Code and release', topic: 'security-assessment' },
      { id: 'release', name: 'Release', purpose: 'Makes sure that what was tested is what is delivered.', how: 'An automatic build, a signature, a list of ingredients.', technical: 'No single person can bring code to the customer alone. Settings for production are part of the review.', inputs: 'Tested code', outputs: 'A signed product', connects: 'Testing and operation', topic: 'software-supply-chain' },
      { id: 'run', name: 'Operation', purpose: 'Notices, repairs, and answers.', how: 'Logs that raise an alarm, updates, and a contact for people who have found something.', technical: 'A file called `security.txt` at a fixed address tells finders whom to write to. For each hole, ask which others have the same cause.', inputs: 'Reports, logs', outputs: 'Updates', connects: 'Coding, again and again', topic: 'security-operations', fails: 'A report that lands in an unread mailbox becomes a publication.' },
      { id: 'end', name: 'Retirement', purpose: 'Closes the shop properly.', how: 'Data are deleted, keys are revoked, users are told in time.', inputs: 'An old product', outputs: 'Nothing that still runs', connects: 'Operation', topic: 'key-management', fails: 'Forgotten test servers are popular entrances.' },
    ] },
  ],
  system: [
    'Code does not stand alone. Below it an operating system decides what the program may touch, and if it runs with few rights, a mistake in it stays small. Around it a [[container]] and a network add walls. In front of it, TLS protects the way, and says nothing about what the visitor sends. Each layer assumes that the others can fail.',
    { type: 'mermaid', label: 'A change travels from an idea through design question, review, automatic checks and staged release to operation, and problems found there go back to the start.', caption: 'One change on its way. The arrows back are the important ones.', code: `flowchart LR
  A["Idea"] --> B{"New entrance,<br/>right or secret?"}
  B -- yes --> C["Ten minutes<br/>of threat modelling"]
  B -- no --> D["Write it, with tests"]
  C --> D
  D --> E["Second person reads"]
  E -- "question" --> D
  E --> F["Automatic checks"]
  F -- "finding" --> D
  F --> G["To a few users first"]
  G --> H["To everybody"]
  H -- "report" --> D` },
    ...simply('You do not need all this for a program of fifty lines that only you use. The moment a stranger can send it something, the first question of the diagram is worth asking.'),
    ...technically('Measure little, and what matters: how long a known hole stays open, how many findings return, how many changes were released without a second reader. The number of findings by itself says nothing. It rises when you begin to look. A maturity model such as OWASP SAMM, with five business functions and fifteen practices, helps to decide what to improve next. It certifies nobody.'),
  ],
  security: [
    'A small threat model for the order page. What is worth protecting: the orders, the addresses of customers, the prices, and the bakery’s ability to work tomorrow morning. Who might be interested: a customer who likes bargains, somebody who collects addresses, and programs that try every page on the internet without knowing whose it is.',
    { type: 'concepts', items: [
      { name: 'Somebody else’s order is read', body: 'Controls: a check of ownership at every access, and a test that expects a refusal.' },
      { name: 'Input becomes a command', body: 'Controls: parameterised queries, packed output, a database account with few rights.', term: 'injection' },
      { name: 'Passwords are tried', body: 'Controls: a second factor, limits on attempts, an alarm on many failures.' },
      { name: 'A secret leaks', body: 'Controls: a secret store, a scanner over the history, and a practised way to replace a key.' },
      { name: 'A library is poisoned', body: 'Controls: few dependencies, fixed versions, a list of ingredients.' },
      { name: 'What remains', body: 'A flaw in the logic that nobody has thought of. That is why logs, backups and an address for finders come last on the list, and are never left out.' },
    ] },
    'If you can begin with only four things tomorrow, take them in this order: a second pair of eyes for each change, parameterised queries everywhere, a check of rights on the server for every object, and a way to deliver an update within a day.',
  ],
  takeaways: [
    'Each stage has its own security work. What is left out in one costs more in the next.',
    'Everything from outside is input, including cookies, files and hidden fields.',
    'Check at the entrance, pack at the exit. One does not replace the other.',
    'Authentication asks who you are, once. Authorisation asks whether you may do this, every time.',
    'A secret in the code is known. Replace it before you hide it.',
    'The setting that nobody chose should be the safe one, and an unexpected error should end in a refusal.',
  ],
  check: { questions: [
    ask('hidden-field', 'scenario', 'A form carries the price in a hidden field, and the server uses it for the bill. What is wrong?',
      right('The customer can change the value before it is sent', 'Everything that comes back from a browser can have been changed. The server has to look up the price itself.'),
      wrong('Hidden fields are slow', 'Speed is no issue. A few bytes more are not noticed.'),
      wrong('Nothing, as long as the page uses HTTPS', 'TLS protects the way between two ends. The customer sits at one of the ends.')),
    ask('valid-name', 'concept', 'The input check accepts the name O’Neill, and the page still breaks. Which habit is missing?',
      wrong('A stricter input check that forbids apostrophes', 'Then people with real names cannot order, and the cause remains for the next character.'),
      wrong('A second factor', 'That answers who somebody is. Here a harmless name was misread.'),
      right('Packing the output for the place where it lands', 'The name is right. It has to be encoded for HTML, or passed separately to a database.')),
    ask('committed', 'scenario', 'You notice that a database password was committed to the project two months ago. What comes first?',
      wrong('Delete the line and commit again', 'It stays in the history, and in every copy of it.'),
      right('Replace the password, so that the old one is worthless', 'It must count as known. After that you look for signs of use, and tidy up the history if it is worth the trouble.'),
      wrong('Make the project private', 'Copies may exist already. It is a sensible second step.')),
    ask('design-flaw', 'choice', 'Which of these flaws will a scanner for source code most likely miss?',
      wrong('A query that is glued together from text', 'This is a pattern, and patterns are what such tools find.'),
      wrong('A key written into a file', 'Searching for keys is their specialty.'),
      right('A discount code that can be used a thousand times', 'The code does exactly what somebody wrote. Only a person who knows the shop can say that it is wrong.')),
    ponder('stages', 'practice', 'Take a program that you have written or use, even a small one. Add one security step to each of four stages: design, coding, testing, operation.', 'An example for a small program that sorts photos. Design: write down that it must never delete an original, only move it. Coding: work out the real path of every file and refuse anything outside the chosen folder. Testing: a file with a strange name, an empty file and one of 4 GB must not stop it. Operation: it writes down what it moved, so that every step can be undone, and the libraries for reading pictures are updated, because they read files from strangers. If your four steps can each be checked by somebody else, they are good ones.'),
    ponder('fail', 'concept', 'The service that answers questions about rights is down for five minutes. Should the order page let people in, or shut them out? Argue for both, and decide.', 'Letting them in keeps the business running, and most visitors are honest. But for five minutes nobody has any limits, and an attacker who can bring the service down has a key to every door. Shutting them out annoys customers and is safe. The usual answer is to refuse whatever needs rights, to keep open what everybody may see anyway, such as the opening hours, and to raise an alarm at once. In some systems, a fire door for example, letting people through is the safe side. So the question to ask is always: what is the worst that follows from each answer?'),
  ] },
  related: [
    { label: 'OWASP Top 10:2025', to: '/learn/owasp-top-ten', why: 'What goes wrong when these habits are missing.' },
    { label: 'Find careless settings', to: '/lab/defence/insecure-settings', why: 'Improve three short settings files without breaking the service.' },
    { label: 'A software factory', to: '/visualizations/software-factory', why: 'The way from the keyboard to the customer, with its entrances.' },
    { label: 'Threat model workspace', to: '/security/threat-model', why: 'Do the ten minutes of modelling for a program of your own.' },
    { label: 'How websites work', to: '/learn/how-websites-work', why: 'The parts between browser and database.' },
    { label: 'Firmware architecture', to: '/learn/firmware-architecture', why: 'The same care, where a repair is far more difficult.' },
    { label: 'Semgrep', to: '/security/toolkit#semgrep', why: 'A tool that searches source code for patterns.' },
  ],
  references: [
    cite('nist800218', 'The four groups of practices in the Secure Software Development Framework.'),
    cite('owaspAsvs', 'Security requirements for applications that can be tested one by one.'),
    cite('owaspSession', 'At least 64 bits of entropy for session numbers, and the attributes of a session cookie.'),
    cite('owaspSecrets', 'Storing, rotating and logging access to secrets.'),
    cite('owaspLogging', 'Which events to record, and what must not be in a log.'),
    cite('saltzer', 'Fail-safe defaults, complete mediation and least privilege, stated in 1975.'),
    cite('rfcSecurityTxt', 'The file that tells finders of a vulnerability whom to write to.'),
  ],
} satisfies Lesson
