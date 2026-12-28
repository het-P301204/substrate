import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'broken-access',
  intro: {
    what: 'The most common group of flaws in applications: somebody is allowed something because nobody asked whether they may. Counting up a number in an address, a click that another page triggers, a server that fetches what a stranger names.',
    why: 'It stands in first place of the OWASP Top 10:2025, and OWASP reports that every application in its data had some form of it. No password is broken and no code is smuggled in. The program works as written, and only a question is missing.',
    problem: 'The missing question is invisible. The page looks right, all tests are green, and a scanner sees a normal answer to a normal request. Only somebody who asks “whose is this?” notices.',
    where: 'In shops, portals of schools and doctors, apps for connected devices, interfaces between companies, and in every folder that is shared.',
    engineer: 'Think of each access as a sentence with three parts: who does what to which object. If your code checks only the first part, it has checked a third of the sentence.',
  },
  simple: [
    { type: 'statement', text: 'At the cloakroom you give your ticket with the number 41. You get your coat. What happens if you say 42?' },
    'In a good cloakroom, somebody looks at the ticket. In a bad one, they only hear the number and bring the coat. That is the most common flaw on the internet. A page shows your order at an address that ends in `/orders/1041`. You change it to 1042, and you see the order of somebody else.',
    'The program did check something. It made sure that you are signed in. But “signed in” is not the same as “allowed to see this one”. The first question is asked once at the entrance. The second has to be asked at every single door, each time.',
    'There are two relatives of this flaw, in which somebody is used as a messenger. In the first, **you** are the messenger. While you are signed in at your bank, you open another page, and that page makes your browser send an order to the bank. Your browser politely adds your pass. The bank sees your pass and obeys. In the second, the **server** is the messenger. A website offers to fetch a picture from an address that you type. You type an address inside the company, which you cannot reach yourself. The server can.',
    'In all these cases somebody who has the right acts for somebody who has not. The cure is always a question that the person with the right has to ask before acting: does this wish really come from someone who may have it?',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Access control', body: 'Deciding who may do what to which object, and refusing the rest.', term: 'access-control' },
      { name: 'Insecure direct object reference', body: 'A number or name points to an object, and nobody checks whether the asker may have it. IDOR for short.' },
      { name: 'Missing check of a function', body: 'An address for administrators is only hidden from the menu, and not protected.' },
      { name: 'Cross-site request forgery', body: 'A foreign page makes your browser send a request with your session. CSRF for short.', term: 'csrf' },
      { name: 'Server-side request forgery', body: 'A server is led to send a request that a stranger chose. SSRF for short.' },
      { name: 'Path traversal', body: 'A file name with “one folder up” in it leads out of the folder that was meant.' },
      { name: 'Deny by default', body: 'If no rule says yes, the answer is no.' },
      { name: 'Confused deputy', body: 'An old name for what these cases have in common. Somebody with rights uses them for a stranger, without noticing.' },
    ] },
    'The edition of 2025 puts all of them under **A01 Broken Access Control**. Server-side request forgery had a place of its own only in the edition of 2021. For interfaces between programs, the API list of 2023 names three separate places for this: access to objects, to single fields of an object, and to functions.',
    'The table in the lesson on injection compares each of them by cause, sign, harm and repair.',
  ],
  inside: [
    'Ada is signed in at the shop of the Northwind Bakery and asks for two orders. One is hers. Watch where the question about the owner has to stand, and what the answer looks like.',
    { type: 'walk', title: 'Two requests, one question', diagram: {
      label: 'A browser sends a request through sign-in and a rights check to the store of orders. Refusals go into the log and to an alarm.',
      nodes: { ada: ['Ada’s browser', 0, 0, 'machines'], session: ['Session', 1, 0, 'logic'], rights: ['Rights check', 2, 0, 'logic'], store: ['Orders', 3, 0, 'matter'], answer: ['Answer', 1, 1, 'code'], log: ['Log', 2, 1, 'code'], alarm: ['Alarm', 3, 1, 'machines'] },
      links: ['ada>session', 'session>rights: who', 'rights<>store: whose?', 'rights>answer', 'answer>ada', 'rights>log', 'log>alarm'],
      frames: [{ name: 'The server decides', from: [1, 0], to: [3, 1] }],
    }, steps: [
      { title: 'A request with a number', body: 'The browser asks for order 1041 and shows its session cookie.', technical: 'Session and number are of different quality. The session was issued by the server. The number is a claim of the visitor.', at: ['ada', 'session'] },
      { title: 'Who is it?', body: 'The session belongs to Ada. That is authentication, and it is finished here.', technical: 'Take the name from the session and never from the request. A field `user=ada` in the form can be changed as easily as the number.', at: ['session'] },
      { title: 'Whose is it?', body: 'Order 1041 belongs to Ada. She may see it.', technical: 'Best of all, make the question part of the search: orders with this number **and** this owner. Then it cannot be forgotten afterwards.', at: ['rights', 'store'] },
      { title: 'The order appears', body: 'All is well, and nobody has noticed that a check took place.', at: ['rights', 'answer', 'ada'] },
      { title: 'One number higher', body: 'Ada asks for 1042. It belongs to Ben. The answer is “not found”.', technical: 'The same answer as for a number that does not exist. A “forbidden” would tell her that there is something.', at: ['ada', 'session', 'rights', 'answer'] },
      { title: 'Somebody is told', body: 'One refusal can be a typing error. Thirty in a minute are not.', technical: 'Count refusals for each account and address, and raise an alarm. It is one of the clearest signs that there are, because honest visitors hardly ever cause it.', at: ['rights', 'log', 'alarm'] },
    ] },
    'Why is counting so attractive? Suppose the shop has 40,000 orders, numbered one after the other, and a small program asks for ten each second. After 4,000 seconds, a little over an hour, it has them all. With long random numbers in place of 1041 it would not hit a single one. That is a good second fence. It is not the first, because addresses are forwarded, stored and printed.',
  ],
  deep: [
    ...simply(
      '**The hidden door.** Some programs simply leave the button “delete user” out of the menu for ordinary people. But the address behind the button still works. A door without a sign is not a locked door.',
      '**The foreign click.** You are signed in at a shop. A page with cat pictures contains an invisible form: “change delivery address to …”, addressed to the shop. Your browser sends it and adds the cookie of the shop, as it always does. Three things help. The shop puts a secret number into its own forms, which the cat page cannot know. The cookie gets a mark: “do not send me along if the wish comes from a foreign page”. And the shop asks for the password again before something important changes. You help too, by signing out.',
      '**The helpful server.** If a website can load a picture from an address that you give, somebody will give it addresses inside the company. So the visitor should not type an address at all. They choose from a list, and the shop knows the addresses. If any address must be possible, a separate machine does the fetching, and that machine can reach nothing inside.',
      '**The way out of the folder.** A page shows invoices: “give me the file 2026-12”. Somebody asks for “one folder up, and there the file with the passwords”. The program has to work out where the name really leads, and refuse if it is outside the folder.',
      '**The uploaded file.** If visitors may leave files, then one of them will leave a program in place of a picture. Give each file a new name of your own, store it where nothing is ever started, accept only the kinds that you need, and set a limit for the size.',
    ),
    ...technically(
      '**In code, the difference is one comparison.** The first function has the flaw, the second has the repair. Below them, a check for file names.',
      { type: 'code', language: 'python', title: 'orders.py, an owner for each object and a border for each path', code: `from pathlib import Path

ORDERS = {1041: ("ada", "12 seed rolls"), 1042: ("ben", "1 wedding cake")}
LOG = []

def show_flawed(user, number):
    return ORDERS[number][1]                      # signed in, so what could go wrong?

def show(user, number):
    owner, text = ORDERS.get(number, (None, None))
    if owner != user:
        LOG.append(f"refused user={user} order={number}")
        return "404 not found"                    # the same answer for "not yours" and "does not exist"
    return text

print("flawed:  ", show_flawed("ada", 1042))
for number in (1041, 1042, 9999):
    print("repaired:", show("ada", number))

ROOM = Path("invoices").resolve()

def invoice(name):
    wanted = (ROOM / name).resolve()              # first work out where it really leads
    return "inside" if wanted.is_relative_to(ROOM) else "refused"

for name in ("2026-12.txt", "../orders.py"):
    print(name, "->", invoice(name))

# flawed:   1 wedding cake
# repaired: 12 seed rolls
# repaired: 404 not found
# repaired: 404 not found
# 2026-12.txt -> inside
# ../orders.py -> refused`, notes: [
        { line: 7, text: 'The parameter user is there and is never used. Reviewers should stop at such a line.' },
        { line: 11, text: 'The missing question. It also covers the number that does not exist.' },
        { line: 23, text: 'resolve() removes “..” and follows links. Checking the text for two dots would miss other ways of writing it.' },
        { line: 24, text: 'The decision is made about the real place, not about the name.' },
      ] },
      '**Put the check into the data access.** A function `orders_of(user)` that only ever returns the person’s own orders is safer than forty pages that each have to remember a comparison. The repair in one place holds for all. For many roles, use a proven library that describes rules in one place, refuse when no rule matches, and test the refusals: for each function two accounts, A and B, and A asks for things of B, for reading, changing and deleting.',
      '**CSRF.** The cause is that browsers attach cookies by themselves. The usual defences are a token that belongs to the session and is sent in the form or in a header, the cookie attribute `SameSite`, and the header `Sec-Fetch-Site`, in which the browser says whether a request came from a foreign site. All large browsers have sent it since March 2023. Changes never happen by GET, because a mere picture tag sends a GET. Use what your framework offers before you write your own. And one warning by OWASP: cross-site scripting defeats all of these defences, because the script then sits on the right side.',
      '**SSRF.** Best is a design in which no address comes from outside:',
      { type: 'code', language: 'python', title: 'fetch.py, the visitor chooses a name and not an address', code: `PARTNERS = {"flour": "https://api.flour.example/prices", "post": "https://track.post.example/state"}

def address_flawed(url):
    return url                                    # the visitor decides where the server goes

def address(partner):
    return PARTNERS.get(partner)                  # the visitor chooses a name, we know the address

print(address("flour"))                           # https://api.flour.example/prices
print(address("http://10.0.9.5/admin"))           # None`, notes: [
        { line: 4, text: 'Whoever controls this value uses the server’s place in the network.' },
        { line: 7, text: 'A fixed list. What is not in it does not exist.' },
      ] },
      'If free addresses are part of the product, as with a link preview, several fences are needed: allow only `https`, look up the name, refuse private and internal addresses, connect to exactly the address that was checked, do not follow redirects, and above all let a separate service in its own network do it, with a firewall that forbids the way inside. In clouds, the internal address from which machines fetch their own credentials deserves special protection. The providers offer settings for that.',
      '**Uploads.** OWASP’s list in short: allowed extensions only, a check of the real type besides the claimed one, a name of your own, limits for size and name, storage on another host or at least outside the folder that the web server serves, and only for people who are signed in.',
      '**Interfaces.** An app shows five fields of a profile, and the interface behind it delivers thirty. Anybody can read the answer without the app. The other way round, a request that changes a profile may contain the field `role`, and a careless program takes it over. So list the fields that may be read and those that may be written, for each role.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A portal of a school', body: 'Reports lie at addresses that end in the number of the pupil. One curious child is enough.' },
      { title: 'An app for cameras', body: 'The app asks a server for camera 5512. If the server does not check who owns it, one can look into other people’s living rooms.', to: '/how-things-work/security-camera' },
      { title: 'A link to a shared document', body: 'Whoever has the link may read. That is a decision and not a flaw, as long as everybody knows it, and as long as the link is long and random.' },
      { title: 'Preview of a link in a chat', body: 'The server of the chat fetches a page that a stranger named. Services that do this properly use a machine that sees only the public internet.', to: '/learn/cloud-networks' },
    ] },
    'An invented case, worked through. A driver of a parcel service reports that parcels of other districts can be seen in their app.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'They had typed the number of a parcel from memory, with a mistake in it, and a stranger’s name and address appeared.' },
      { name: 'What was tested', body: 'Two test accounts for two districts. Account A asked the interface for a parcel of B. The answer was complete, with a telephone number that the app does not even display.' },
      { name: 'What it was', body: 'Two flaws. The server checked only whether the driver was signed in, and it delivered more fields than necessary.' },
      { name: 'What was done', body: 'The search now contains the district of the driver. The answer has four fields. The log of the last months was searched for accounts that asked for unusually many foreign parcels. There were none, and that was written down, too.' },
      { name: 'What would have prevented it', body: 'A test that expects a refusal. The team had 200 tests, and each of them asked whether something works.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Five places where a missing question opens a way: the object, the function, the foreign page, the fetching server and the file name.',
      nodes: { person: ['Visitor', 0, 1, 'machines'], foreign: ['Foreign page', 0, 0, 'connection'], app: ['Application', 1, 1, 'code'], object: ['Object of another', 2, 0, 'matter'], admin: ['Function for admins', 2, 1, 'logic'], files: ['Files', 2, 2, 'matter'], fetch: ['Fetching service', 1, 2, 'code'], inside: ['Internal server', 0, 2, 'machines'] },
      links: ['person>app', 'foreign>person: hidden form', 'app>object', 'app>admin', 'app>files', 'app>fetch', 'fetch>inside'],
    }, components: [
      { id: 'person', name: 'Visitor', purpose: 'Has a session and some rights.', how: 'Everything beside the session is a claim: numbers, names, fields, addresses.', inputs: 'Pages', outputs: 'Requests', connects: 'Application', topic: 'web-vulnerabilities', fails: 'Their browser can be used by a foreign page.' },
      { id: 'foreign', name: 'Foreign page', purpose: 'Wants something done in the visitor’s name.', how: 'It triggers a request. It cannot read the answer, and it does not need to.', technical: 'The same-origin policy of browsers forbids reading. It does not forbid sending simple requests.', inputs: 'A visit', outputs: 'A forged request', connects: 'Visitor', topic: 'web-vulnerabilities', fails: 'It fails when a token, SameSite or Sec-Fetch-Site is checked.' },
      { id: 'app', name: 'Application', purpose: 'Has all rights, and uses them for others.', how: 'Before every use it asks: who, what, which object?', technical: 'A central place for the check, deny by default, tests for refusals.', inputs: 'Requests', outputs: 'Answers', connects: 'Everything', topic: 'application-security', fails: 'It becomes a confused deputy.' },
      { id: 'object', name: 'Object of another', purpose: 'An order, a camera, a patient file.', how: 'It has an owner, and the search contains the owner.', inputs: 'A number', outputs: 'Data or “not found”', connects: 'Application', topic: 'web-vulnerabilities', fails: 'IDOR: whoever can count can read.' },
      { id: 'admin', name: 'Function for admins', purpose: 'Creates users, pays money back, deletes.', how: 'The server checks the role at each call, however the caller found the address.', inputs: 'A command', outputs: 'A change', connects: 'Application', topic: 'enterprise-security', fails: 'It was only left out of the menu.' },
      { id: 'files', name: 'Files', purpose: 'Invoices, pictures, uploads.', how: 'The real place is worked out first and compared with the allowed folder. Uploads get new names.', inputs: 'A name', outputs: 'A file or a refusal', connects: 'Application', topic: 'file-systems', fails: 'Path traversal, or an upload that the server runs.' },
      { id: 'fetch', name: 'Fetching service', purpose: 'Gets something from another address.', how: 'From a fixed list. If that is impossible, from a separate network without a way inside.', technical: 'Redirects switched off, the checked address used for the connection, answers limited in size and time.', inputs: 'A wish', outputs: 'Content from elsewhere', connects: 'Application, networks', topic: 'network-defence', fails: 'SSRF: a stranger borrows its place in the network.' },
      { id: 'inside', name: 'Internal server', purpose: 'Serves colleagues only.', how: 'It should ask for proof as well, since the place in the network proves nothing.', technical: 'This is where [[zero-trust]] pays: a forged request without credentials gets nothing.', inputs: 'Requests', outputs: 'Internal data', connects: 'Fetching service', topic: 'network-architecture', fails: 'It trusts everybody inside.' },
    ] },
  ],
  system: [
    'You know the question “who, what, which object” from the operating system. When a program opens a file, the kernel compares its user with the rights of the file, each time, and no program can leave that out. Applications have lost this comfort: to the kernel, all orders are one database file of one user. So the application has to be its own kernel, and most flaws of this lesson come from the fact that nobody built it one.',
    { type: 'mermaid', label: 'A request passes authentication, then a check of the function, then a check of the object, then a selection of fields. Each step can refuse, and refusals are logged.', caption: 'Four questions in a fixed order.', code: `flowchart LR
  A["Request"] --> B{"Who?"}
  B --> C{"May this role<br/>do this?"}
  C --> D{"To this<br/>object?"}
  D --> E{"Which<br/>fields?"}
  E --> F["Answer"]
  B -- no --> X["Refuse, log"]
  C -- no --> X
  D -- no --> X` },
    'Databases can help. Some offer rules at the level of rows, so that a query for all orders returns only those of the present user. Then the check stands behind the program, and a forgotten comparison does less harm.',
  ],
  security: [
    'A threat model for the shop. Worth protecting: orders with names and addresses, the functions for paying back, and the internal servers behind the shop. Interested are curious customers, collectors of addresses, and a former employee who still knows the addresses of the pages. What each needs is little: an account and a browser.',
    { type: 'concepts', items: [
      { name: '1. Deny by default', body: 'A new page without a rule answers “no” to everybody. Then forgetting makes a loud error and not a silent leak.' },
      { name: '2. Owner in every search', body: 'In the layer that touches the data, once for all.' },
      { name: '3. Tests with two accounts', body: 'For each function, A asks for things of B. The test is green when the answer is no.' },
      { name: '4. Protection against forged clicks', body: 'The one built into your framework, switched on, and no change by GET.' },
      { name: '5. No foreign addresses', body: 'A list, or a separate network for fetching.' },
      { name: '6. Count refusals', body: 'An alarm from a certain number on, and limits on how often somebody may ask.' },
      { name: '7. Long random numbers', body: 'As an addition. They make counting pointless.' },
    ] },
    'What remains: somebody with real rights who misuses them, and a stolen session. Against the first, logs and a second person for important steps help. Against the second, short sessions and a fresh proof before anything important.',
    'Try this only with your own accounts in your own application. Changing a number in the address of a stranger’s site, “just to look”, can already be punishable. If you stumble on such a flaw by accident, stop, do not look at more, and tell the operator.',
  ],
  takeaways: [
    'Signed in does not mean allowed. Ask at each access: who does what to which object?',
    'The check belongs on the server, next to the data, in one place, with “no” as the default.',
    'CSRF uses your browser as a messenger, SSRF uses the server. In both, somebody with rights acts for somebody without.',
    'For files, work out the real path first, and compare after that.',
    'Random numbers in addresses are a second fence, never the first.',
    'Write tests that expect a refusal. Scanners rarely find this group of flaws.',
  ],
  check: { questions: [
    ask('uuid', 'scenario', 'A team replaces 1042 in its addresses by a long random number and calls the flaw repaired. Is it?',
      right('No. Whoever gets hold of an address can still open the object', 'Addresses are forwarded, printed and stored in histories. The check of the owner is still missing.'),
      wrong('Yes, because nobody can guess the number', 'Guessing is over. Sharing, stealing and finding are not.'),
      wrong('Yes, if the number is also encrypted', 'An encrypted number is only another long number. It answers no question about the owner.')),
    ask('csrf-why', 'concept', 'Why does CSRF work although the foreign page never sees your cookie?',
      wrong('Because the page steals the cookie first', 'It does not have to. That would be a different attack.'),
      wrong('Because the connection is not encrypted', 'It works over HTTPS just as well.'),
      right('Because the browser attaches the cookie by itself to requests for that site', 'The foreign page only has to cause the request. The proof is added by your own browser.')),
    ask('answer', 'choice', 'Ada asks for an order that belongs to Ben. Which answer tells her the least?',
      wrong('“This order belongs to another customer”', 'It confirms that the number exists, and says more than necessary.'),
      right('“Not found”, exactly as for a number that does not exist', 'She cannot tell the two cases apart. Your log can.'),
      wrong('“You need more rights”', 'It confirms that something is there.')),
    ask('preview', 'scenario', 'Your chat fetches a preview for any address that people post. Which measure helps most?',
      wrong('A list of forbidden words in addresses', 'There are many ways to write the same address, and names can point anywhere.'),
      wrong('A faster server', 'Speed changes nothing about where the request may go.'),
      right('A separate machine that can reach the internet and nothing inside', 'Whatever address slips through, there is nothing to find behind it. Checks of the address are added in front.')),
    ponder('three', 'practice', 'Choose an app with accounts that you know well. Write five sentences of the form “who may do what to which object”, and for each one how you would test the refusal with accounts of your own.', 'An example for a library app. A reader may see their own loans: sign in as A, ask for the list of B, expect “not found”. A reader may extend their own loan: A tries to extend a loan of B, and it must stay unchanged. A librarian may see all loans of their branch: a librarian of branch 1 asks for branch 2. Only a librarian may create a reader: A calls the address for it directly. Nobody may see who reads what, except the reader and the branch: A asks for the history of a book and must find no names. If a sentence is hard to write, the rule is not clear yet, and then the program cannot be right either. Test only a copy of your own, or with permission.'),
    ponder('deputy', 'concept', 'What do CSRF, SSRF and a kind colleague who opens the door for a stranger with a cake in their hands have in common?', 'In all three somebody with rights acts on the wish of somebody without. The browser has the session, the server has its place in the internal network, the colleague has the key card. None of them is malicious, and none is broken. They only fail to ask where the wish comes from. That is why it does not help to make the lock stronger. What helps is a proof that travels with the wish: a token in the form, a list of allowed targets, a visitor’s badge. And it helps to give the messenger fewer rights in the first place, so that less can happen if the question is forgotten.'),
  ] },
  related: [
    { label: 'Identity and access', to: '/learn/identity-and-access', why: 'How to know who somebody is, before you decide what they may.' },
    { label: 'Injection', to: '/learn/injection-flaws', why: 'The other large family of flaws.' },
    { label: 'Send HTTP requests', to: '/lab/internet/http-requests', why: 'See requests without a page around them, and what a cookie changes.' },
    { label: 'System calls', to: '/learn/system-calls', why: 'Where the kernel asks the question for every file.' },
    { label: 'Repair a cloud configuration', to: '/lab/defence/cloud-settings', why: 'The same question, asked by settings.' },
    { label: 'Burp Suite', to: '/security/toolkit#burp-suite', why: 'A tool to look at the requests of your own application.' },
    { label: 'Flaws of applications', to: '/security/tables#application-flaws', why: 'All of them side by side.' },
  ],
  references: [
    cite('owaspA01', 'Broken access control in the edition of 2025, with typical forms and remedies.'),
    cite('owaspIdor', 'Checking the owner in the search, and testing with two accounts.'),
    cite('owaspCsrf', 'Tokens, cookie attributes and Fetch Metadata, and the warning about scripts.'),
    cite('owaspSsrf', 'Fixed lists where possible, and network limits where not.'),
    cite('owaspUpload', 'The list of protections for uploaded files.'),
    cite('owaspApi', 'Broken authorisation of objects, fields and functions in interfaces, 2023.'),
  ],
} satisfies Lesson
