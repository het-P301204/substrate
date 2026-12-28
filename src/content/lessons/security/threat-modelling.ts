import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'threat-modelling',
  intro: {
    what: 'An orderly way of finding out what could go wrong with a system: draw it, mark where trust ends, ask six questions at each arrow, and decide what to do.',
    why: 'A weakness found in a drawing costs an eraser. The same weakness found in a finished product costs a recall, a night shift, or the trust of the customers.',
    problem: 'Asked “what could go wrong?”, most people think of whatever was in the news last week. They forget the backup, the maintenance access and the colleague who leaves. A method makes you look at the boring places too.',
    where: 'Before a team writes the first line of a payment page, before a device gets its circuit board, and also at your kitchen table when you plan a camera for the front door.',
    engineer: 'A threat model is an agreement within a team about what it is worried about, and what it has decided to leave alone. The conversation is worth more than the document.',
  },
  simple: [
    { type: 'statement', text: 'Before a school trip, somebody asks: what do we do if one of the children misses the train?' },
    'Nobody calls this a method. Yet it is one. Somebody imagines the day from start to end, and stops at the places where something passes from one hand to another: at the platform, at the museum door, at the lunch break. These are the places where children get lost. In the middle of the carriage hardly anything happens.',
    'With systems it is the same. Things go wrong at the crossings: where a letter from a stranger reaches your program, where a phone talks to a server, where the cleaner has a key. So you draw the system with boxes and arrows, and you draw a line wherever one side should not simply believe the other.',
    'Then you walk along each arrow with the same short list. Could somebody pretend to be somebody else here? Could they change what passes? Could they later deny having done it? Could they read along? Could they block the way? Could they gain more rights than they should have?',
    'You will find twenty things in half an hour. Most are small, some are already taken care of, and two or three make the room go quiet. These are why you did it.',
    'At the end you ask whether it was done well enough. Then you put the drawing where everybody finds it, because next month somebody will add a new arrow.',
  ],
  fundamentals: [
    'The Threat Modeling Manifesto, written by a group of practitioners, puts the whole thing into **four questions**. Every method is a way of answering them:',
    { type: 'concepts', items: [
      { name: '1. What are we working on?', body: 'A drawing with people, programs, stores and the data between them.' },
      { name: '2. What can go wrong?', body: 'Threats, found in an orderly way, one arrow after another.' },
      { name: '3. What are we going to do about it?', body: 'For each one: reduce, avoid, share or accept.' },
      { name: '4. Did we do a good enough job?', body: 'Check it against the system that was really built, and again when it changes.' },
    ] },
    'Four things are drawn. **Actors** stand outside: people, or systems of others. **Processes** do something with data. **Stores** keep it. **Flows** are the arrows. Across them runs the line that matters most, the [[trust-boundary]]. Whatever crosses it must be checked on the more careful side.',
    { type: 'table', id: 'stride' },
    'The six letters come from Microsoft, and the list is a memory aid. It does not matter whether something is “tampering” or “elevation”. It matters that you noticed it.',
  ],
  inside: [
    'Northwind Bakery wants a page where customers order bread for the next morning. The team has a whiteboard and one hour. The frame shows what the bakery runs itself.',
    { type: 'walk', title: 'One order page on the whiteboard', diagram: {
      label: 'A customer’s browser, the order page, its database, a payment service, a mail service and the bakery’s staff, with a frame around the page, the database and the staff page.',
      nodes: { browser: ['Customer’s browser', 0, 0, 'machines'], page: ['Order page', 1, 0, 'code'], db: ['Orders and customers', 2, 0, 'logic'], pay: ['Payment service', 0, 1, 'connection'], staff: ['Staff page', 2, 1, 'code'], mail: ['Mail service', 1, 2, 'connection'], person: ['Baker with a phone', 3, 1, 'machines'] },
      links: ['browser<>page: order', 'page<>db', 'browser<>pay: card', 'page>mail: confirmation', 'staff<>db', 'person<>staff: sign in'],
      frames: [{ name: 'Run by the bakery', from: [1, 0], to: [2, 1] }],
    }, steps: [
      { title: 'Draw it', body: 'Five minutes. Somebody says: “and the photographs of the cakes?” Another box appears that nobody had thought of. That alone was worth the hour.', technical: 'Write on each arrow what travels, and by which protocol. An arrow without a label hides a question.', at: ['browser', 'page', 'db', 'staff', 'person'] },
      { title: 'Mark the borders', body: 'The browser belongs to a stranger. The payment and the mail service belong to other companies. The baker’s phone is private.', technical: 'Four boundaries: at the browser, at the payment service, at the mail service, and at the baker’s own phone. The least obvious one is the last. A phone at home is a different matter from a computer in the shop.', at: ['browser', 'pay', 'mail', 'person'] },
      { title: 'Walk along: the order', body: 'Could the browser send a different price? Yes: the page takes the price from the form. The room goes quiet.', technical: 'Tampering across a boundary. The browser is under the control of the visitor, so the price must come from the database, and only the number of the product from the form.', at: ['browser', 'page'] },
      { title: 'Walk along: the staff', body: 'Could somebody sign in as a baker? With a password that three people share, easily. And afterwards nobody could say who deleted an order.', technical: 'Spoofing and repudiation at one arrow. One change answers both: an account for each person with a second factor, and a record of who changed what.', at: ['person', 'staff', 'db'] },
      { title: 'Walk along: the store', body: 'Could somebody read all customers? The page may read the whole table, though it only needs to add orders.', technical: 'Information disclosure, made worse by too many rights. The account that the page uses in the database may read the products, insert an order, and read back the order just placed, no more.', at: ['page', 'db'] },
      { title: 'Decide and write down', body: 'Fourteen threats. Five are repaired before the start, six are already covered, two go to the list for spring, and one is accepted: somebody could order a hundred loaves for fun. The baker will notice.', technical: 'Each decision gets an owner and a test. “The price comes from the database” becomes an automatic test that sends a wrong price and expects the right one.', at: ['page', 'staff', 'mail'] },
    ] },
  ],
  deep: [
    ...simply(
      '**Which one first?** Give each threat two marks: how likely, and how bad. Threats that are high in both come first. Do not spend an hour on whether something is a 3 or a 4. If two people disagree strongly, let them explain. Usually one of them knows something that the other does not.',
      '**A tree of ways.** Sometimes you turn the question round: how could somebody get what they want? You write the goal at the top, and below it every way that leads there. Some ways consist of steps that must all be taken. For others one of several is enough. Then you see where a lock helps, and where it only makes a detour of five minutes necessary.',
      '**Imagine the ordinary person too.** Most systems are hurt by mistakes. “The apprentice deletes yesterday’s orders because the button is next to the other one” belongs into the model. The answer is a question before deleting, and a copy.',
      '**Turn the story round.** Developers write small stories: “as a customer I want to change my order”. For each write the bad twin: “as a stranger I want to change the order of somebody else”. If nobody can say what stops the twin, you have found something.',
      '**Good enough.** The model is finished when it has changed a decision and nobody in the room can think of another serious arrow. It is never complete. Two rounds of one hour are better than one round of a week.',
    ),
    ...technically(
      '**STRIDE for each element.** The six kinds do not fit everywhere, and that saves time. For an external actor, ask about spoofing and repudiation. For a process, ask all six. For a data flow, ask about tampering, disclosure and denial of service. For a store, ask the same three, and repudiation if it holds the records. This is a common convention, and it is a help for thinking. Seven elements then give about thirty short questions.',
      '**Attack trees.** The goal is the root. A node of the kind “any” needs one of its children, a node of the kind “all” needs every one. If each leaf carries an estimated effort, the cheapest way follows by simple rules: take the minimum at “any”, take the sum at “all”. The numbers below are invented, and the program was run as printed.',
      { type: 'code', language: 'python', title: 'The cheapest way through an attack tree', code: `# Effort in days, estimated for an invented shop.
TREE = ("read the customer list", "any", [
    ("sign in as a member of staff", "any", [
        ("use a password from an old leak", 1),
        ("ask for it with a false mail", 2),
    ]),
    ("get a copy of the backup", "all", [
        ("reach the storage account", 5),
        ("find the key of the backup", 20),
    ]),
    ("use a flaw in the shop itself", 15),
])

def cheapest(node):
    if len(node) == 2:                 # a leaf: name and effort
        return node[1], [node[0]]
    name, kind, children = node
    ways = [cheapest(child) for child in children]
    if kind == "any":                  # one of them is enough
        return min(ways)
    return sum(w[0] for w in ways), [step for w in ways for step in w[1]]

print("before:", cheapest(TREE))
# A second factor that cannot be passed on makes both sign-in leaves much harder.
harder = {"use a password from an old leak": 40, "ask for it with a false mail": 40}
def protect(node):
    if len(node) == 2:
        return node[0], harder.get(node[0], node[1])
    return node[0], node[1], [protect(child) for child in node[2]]
print("after: ", cheapest(protect(TREE)))

# Output:
# before: (1, ['use a password from an old leak'])
# after:  (15, ['use a flaw in the shop itself'])`, notes: [
        { line: 7, text: 'Both steps are needed here, so the efforts add up to 25. An encrypted backup is worth something only if its key lies elsewhere.' },
        { line: 20, text: 'The defender looks at the cheapest way, because the attacker does.' },
        { line: 34, text: 'One measure moved the cheapest way from 1 day to 15, and to another place. The next euro belongs into the shop, no longer into the login.' },
      ] },
      'The lesson of such a tree is the order, and never the figure. If the cheapest way costs one day, a stronger lock on the way that costs 25 changes nothing at all.',
      '**Abuse cases.** They stand next to the use cases in the plan and become tests. “A customer who changes the number of the order in the address bar sees only an error” is an abuse case that a program can check every night.',
      '**Other methods.** PASTA begins with the goals of the business and simulates attacks in seven stages. OCTAVE is aimed at organisations. LINDDUN asks about privacy. There is no single standard for the process. What nearly all have in common are a model of the system, an orderly search, a response and a review.',
      '**Ranking.** Likelihood times harm on five levels sorts a list well enough, with the limits that the lesson on risk describes. Avoid ranking by CVSS here: that score is meant for a known vulnerability in a product, and says nothing about a threat to your design.',
      '**What the threats become.** Write each one as a sentence with four parts: who, does what, at which arrow, with which result. Then the answer: which control, who builds it, which test proves it. An answer without a test is a wish.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A smart lock', body: 'The phone, the radio, the lock, the cloud, the maker’s support line. The support line is the arrow that everybody forgets: could a caller have the door opened?', to: '/lab/hardware-security/threat-model' },
      { title: 'A microcontroller board', body: 'Here a border runs through the plug of the debug port. On one side is the workshop, on the other anyone with a cable.', to: '/learn/debugging-hardware' },
      { title: 'An update service', body: 'One arrow leads to every device at once. That makes it the most valuable one in the drawing, for both sides.', to: '/lab/hardware-security/firmware-update' },
      { title: 'A club’s spreadsheet', body: 'Shared by link with forty people. The question “who has this link?” is a threat model of one line.' },
    ] },
    'A failure, worked through. It is invented, and it shows the gap that is met most often.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'Eight months after the start, orders of other customers appeared in a search engine.' },
      { name: 'What it was', body: 'In month five a colleague had added a page for the driver: all orders of the day, reachable under a long address without a login. The address had found its way into a public calendar.' },
      { name: 'Why the model did not help', body: 'It was good, and it was from month zero. The new page was a new arrow across a border, and nobody drew it.' },
      { name: 'What would have prevented it', body: 'One sentence in the way of working: whoever adds an arrow in the drawing, or a page, a port or a partner in the system, takes the four questions along. That costs ten minutes.' },
    ] },
  ],
  parts: [
    'The same drawing once more, this time as a collection of questions. Choose a box, and see what you would ask there.',
    { type: 'explorer', diagram: {
      label: 'The elements of a data flow diagram: an actor outside, a flow over a trust boundary, a process, a store, the administrator, and a partner.',
      nodes: { actor: ['Actor outside', 0, 0, 'machines'], flow: ['Flow across a border', 1, 0, 'connection'], process: ['Process', 2, 0, 'code'], store: ['Store', 3, 0, 'logic'], partner: ['Partner system', 1, 1, 'connection'], admin: ['Administrator', 2, 1, 'machines'], record: ['Record of events', 3, 1, 'logic'] },
      links: ['actor>flow', 'flow>process', 'process<>store', 'partner<>process', 'admin>process', 'process>record'],
      frames: [{ name: 'Trusted more', from: [2, 0], to: [3, 1] }],
    }, components: [
      { id: 'actor', name: 'Actor outside', purpose: 'Uses the system, or tries to.', how: 'You control nothing here, no device and no intention.', technical: 'Ask about spoofing and repudiation: how do we know who it is, and could they deny it later?', inputs: 'Answers', outputs: 'Requests of any kind', connects: 'Flow', topic: 'hardware-threat-modelling' },
      { id: 'flow', name: 'Flow across a border', purpose: 'Carries data from one level of trust to another.', how: 'Encrypted and with proof of who is at the other end.', technical: 'TLS answers disclosure and tampering on the way. It does not make the content trustworthy: a lie arrives encrypted as well.', inputs: 'Data', outputs: 'The same data', connects: 'Actor and process', topic: 'tls', fails: 'When the receiving side believes the content because the channel was secure.' },
      { id: 'process', name: 'Process', purpose: 'Does something with the data.', how: 'Checks every input for form and size, then for permission, and runs with few rights.', technical: 'All six questions apply. The most expensive answer is elevation: a flaw here inherits all rights of the process.', inputs: 'Data that was checked at the border', outputs: 'Results, changes', connects: 'Store, record', topic: 'application-security' },
      { id: 'store', name: 'Store', purpose: 'Keeps data for longer.', how: 'With rights for each account, encryption, and copies.', technical: 'Ask who else reaches it: exports, copies, test systems with real data.', inputs: 'Records', outputs: 'Records', connects: 'Process', topic: 'cloud-security', fails: 'Through its copies. They are often forgotten in the drawing.' },
      { id: 'partner', name: 'Partner system', purpose: 'Does a part of the work elsewhere.', how: 'With an interface, a key and a contract.', technical: 'It is an actor too. What it sends is input like any other. And if its key is stolen, somebody else is the partner.', inputs: 'Requests', outputs: 'Answers', connects: 'Process', topic: 'software-supply-chain' },
      { id: 'admin', name: 'Administrator', purpose: 'Changes settings and repairs.', how: 'By a way of their own, with strong proof, and only when needed.', technical: 'The way with the highest value has often the weakest drawing. Always draw it.', inputs: 'Tasks', outputs: 'Changes', connects: 'Process', topic: 'enterprise-security' },
      { id: 'record', name: 'Record of events', purpose: 'Makes it possible to know later what happened.', how: 'Written by the process, readable for few, changeable for none.', technical: 'This answers repudiation. It must not contain passwords or whole card numbers itself.', inputs: 'Events', outputs: 'Evidence', connects: 'Process', topic: 'security-operations' },
    ] },
  ],
  system: [
    'The method does not care about size. A processor has a border between user mode and kernel mode, and the six questions work there. A circuit board has a border at its plugs. A company has borders at its suppliers. What changes is only who sits at the table.',
    { type: 'mermaid', label: 'The four questions as a loop that starts again whenever the system gets a new part or a new connection.', caption: 'The arrow back is the one that is usually missing.', code: `flowchart LR
  A["Draw:<br/>what are we<br/>working on?"] --> B["Search:<br/>what can go<br/>wrong?"]
  B --> C["Decide:<br/>what do we<br/>do about it?"]
  C --> D["Check:<br/>was it good<br/>enough?"]
  D -- "something new<br/>is added" --> A` },
    'For the search, knowledge about real attackers helps. The next lesson shows where it comes from. For the decision, the four answers from the lesson on risk apply here unchanged.',
  ],
  security: [
    'The workshop itself needs a few precautions, and it has typical mistakes.',
    { type: 'concepts', items: [
      { name: 'Worth protecting', body: 'The finished model. It lists weak points that are still open. Share it with those who need it.' },
      { name: 'The hero', body: 'One expert models alone, and the team receives a document. Nobody reads it. Everybody who builds should be in the room.' },
      { name: 'Admiring the problem', body: 'Forty threats, no decision. Stop the search after a while and decide.' },
      { name: 'Looking only at attackers', body: 'Then failures, mistakes and curious insiders are missing.' },
      { name: 'What remains', body: 'What nobody in the room could imagine. Invite somebody from support or from the workshop next time.' },
    ] },
    'If you find something, prefer the answers in this order:',
    { type: 'concepts', items: [
      { name: '1. Leave it out', body: 'Data that is not collected, a port that does not exist.' },
      { name: '2. Change the design', body: 'The price comes from the database. Then the whole class of attacks is gone.' },
      { name: '3. Use something proven', body: 'A known login service, a known protocol. Do not build your own.' },
      { name: '4. Add a check', body: 'And a test that fails if somebody removes it.' },
      { name: '5. Notice and repair', body: 'A record, an alarm, a copy. For everything that slips through.' },
      { name: '6. Accept', body: 'With a name and a date.' },
    ] },
    'Model your own systems, or those you were asked to look at. The drawing of a stranger’s weak points, sent without being asked, is seldom understood as help.',
  ],
  takeaways: [
    'Four questions: what are we working on, what can go wrong, what do we do about it, did we do a good enough job?',
    'Draw first. Most findings come from boxes and arrows that nobody had mentioned.',
    'Look at the borders of trust. Whatever crosses one is checked on the more careful side.',
    'STRIDE is a list of six questions, so that you do not only ask the one from the news.',
    'Strengthen the cheapest way, not the one that is already hard.',
    'A new arrow needs a new look. A model from last year describes last year’s system.',
  ],
  check: { questions: [
    ask('boundary', 'concept', 'Where in a drawing do you look first?',
      wrong('At the box with the most lines of code', 'Large boxes deserve attention, but size alone does not show where trust changes.'),
      right('Where an arrow crosses from a side you trust less to one you trust more', 'There something arrives that must be checked. Most serious findings lie at such crossings.'),
      wrong('At the newest box', 'It may be weak. An old one with a forgotten connection may be weaker.')),
    ask('kind', 'choice', 'A customer says: “I never ordered these 80 rolls.” The shop has no record. Which letter of STRIDE is this?',
      wrong('T, tampering', 'Nothing is known to have been changed.'),
      wrong('I, information disclosure', 'Nobody read anything they should not have.'),
      right('R, repudiation', 'Somebody denies an action and nobody can show otherwise. A record with name and time answers it.')),
    ask('tree', 'practice', 'A goal can be reached by A (3 days), or by B and C together (2 days and 4 days). You make A twice as hard. What does the cheapest way cost now?',
      right('6 days', 'A now costs 6, and B with C costs 2 + 4 = 6. Both are equally cheap, so more effort on A alone would be wasted from here on.'),
      wrong('2 days', 'B alone does not reach the goal. Both steps are needed.'),
      wrong('12 days', 'The ways are alternatives. They are not added up.')),
    ask('price', 'scenario', 'The order page receives product number, amount and price from the browser. What is the best answer to a changed price?',
      wrong('Hide the price field in the page', 'Hidden fields are visible and changeable for anybody who looks. The browser belongs to the visitor.'),
      wrong('Encrypt the connection', 'It is already encrypted. The person who changes the price sits at the end of the connection.'),
      right('Ignore the price from the browser and read it from the database', 'The design no longer needs to trust the value. That removes the threat instead of guarding it.')),
    ponder('draw', 'practice', 'Draw a system that you use: people, programs, stores, arrows. Mark one border of trust and write down three threats at it, of different kinds, with an answer to each.', 'An example: a camera at the front door, its app and the maker’s cloud. A border runs between your home network and the cloud. Spoofing: somebody signs in to the app with your password from another service. Answer: a password of its own and a second factor. Information disclosure: pictures lie at the maker’s and could be read there. Answer: a camera that stores at home, or one with encryption up to your phone. Denial of service: the internet is down, and the camera records nothing. Answer: a memory card in the camera. If all your threats were attacks by strangers, look again for a failure and for a mistake.'),
    ponder('enough', 'concept', 'After an hour your team has 22 threats. Somebody suggests another two days, “to be complete”. What do you answer?', 'Completeness cannot be reached, and the attempt delays what matters. Sort the 22 now, decide on the five most serious ones, give each an owner and a test, and begin. Then set the date for the next round, best when the first version runs, because the real system will differ from the drawing. If somebody has a strong feeling that a whole area is missing, such as the maintenance access or the backups, look at that one area for another half hour. That is a reason. “To be complete” is none.'),
  ] },
  related: [
    { label: 'Threat model workspace', to: '/security/threat-model', why: 'Draw, collect threats, choose measures, and keep a report.' },
    { label: 'Model a sensor', to: '/lab/defence/model-a-sensor', why: 'Six threats in one small drawing.' },
    { label: 'The life of a device', to: '/visualizations/device-lifecycle', why: 'Borders of trust that lie in time instead of space.' },
    { label: 'How websites work', to: '/learn/how-websites-work', why: 'The parts behind an order page.' },
    { label: 'Risk and governance', to: '/learn/risk-and-governance', why: 'What happens to a threat once it is found.' },
    { label: 'Your first threat model', to: '/security/projects/first-threat-model', why: 'The method, applied to a door lock.' },
    { label: 'Designing secure hardware', to: '/learn/designing-secure-hardware', why: 'From threats to protections in a device.' },
  ],
  references: [
    cite('threatManifesto', 'The four questions, the values, and typical mistakes such as the hero and admiration for the problem.'),
    cite('stride', 'The six kinds of threats, as Microsoft describes them.'),
    cite('owaspThreat', 'Four steps for applications, and other methods such as PASTA.'),
    cite('saltzer', 'Principles that turn into good answers: few rights, safe defaults, checks at each access.'),
    cite('nist80030', 'How likelihood and impact are rated.'),
  ],
} satisfies Lesson
