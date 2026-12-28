import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'injection-flaws',
  intro: {
    what: 'A family of flaws with one cause: a program mixes data with commands, and the receiver cannot tell them apart any more. SQL injection, cross-site scripting and command injection are three members of it.',
    why: 'They have been known for more than twenty years, and they are still found in new programs. Whoever has understood the one cause recognises each new member, whatever its name.',
    problem: 'Most people learn the flaws one by one, with a different patch for each. So they forbid a few characters, and are surprised when the next one slips through.',
    where: 'Wherever a program builds a text that another program will carry out: a query to a database, a web page, a line for the command shell, a template, a log entry.',
    engineer: 'The repair is not a better filter. It is a design in which data and command never share a sentence. If that is done, no input can become a command, however strange it looks.',
  },
  simple: [
    { type: 'statement', text: 'Write on this cake: Happy birthday, Ben, and put some cherries on top.' },
    'What will the cake look like? Perhaps it has cherries. Perhaps it says “and put some cherries on top”. The confectioner cannot know, because the wish and the text for the cake stand in the same sentence. No forbidden word would help here. What helps is a form with two fields: *text for the cake* and *instructions*.',
    'Computers have the same trouble. A program asks a database: “Show me all products called …”, and puts in what the visitor typed. If the visitor types the name of a bread, all is well. But if the text contains a quotation mark, the sentence ends early for the database, and the rest is read as part of the instruction.',
    'This is called [[injection]]. The visitor has not broken into anything. They have only written something in the right field, and the program handed it on carelessly.',
    'The cure is the form with two fields. The program sends the question with an empty place in it, and sends the value separately. The database fills it in, and never reads it as an instruction. That works for every value, also for Sean O’Neill, whose name has a stroke in it and who has done nothing wrong.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Interpreter', body: 'A program that reads text and carries it out: a database, a browser, a command shell, a template engine.' },
      { name: 'SQL injection', body: 'Input changes the meaning of a query to a database. SQL is the language of such queries.' },
      { name: 'Cross-site scripting', body: 'Input becomes part of a page, and the browser of another visitor runs it as a program. XSS for short.', term: 'xss' },
      { name: 'Command injection', body: 'Input becomes part of a line for the command shell of the server.' },
      { name: 'Unsafe deserialisation', body: 'Stored objects are rebuilt from bytes that a stranger sent. Some formats can carry instructions along with the data.' },
      { name: 'Parameterised query', body: 'A query with fixed words and places for values. The values travel separately. Also called a prepared statement.' },
      { name: 'Output encoding', body: 'Characters with a special meaning are written so that they lose it. For HTML, `<` becomes `&lt;`.' },
      { name: 'Context', body: 'The place where data lands. Inside HTML text, inside an address and inside a script, different characters are special.' },
    ] },
    'In the OWASP Top 10:2025 the first three belong to **A05 Injection**, a group with 38 kinds of weaknesses. Unsafe deserialisation has the same cause, and OWASP lists it under A08, Software or Data Integrity Failures. OWASP describes its two poles like this: cross-site scripting is found often and does less harm each time, SQL injection is found rarely and does great harm.',
    { type: 'table', id: 'application-flaws' },
  ],
  inside: [
    'The shop of the invented Northwind Bakery has a search box. In the database there are four entries, and one of them is marked as secret: the recipe for Christmas. Follow the same input on two ways. One program glues, the other asks properly.',
    { type: 'walk', title: 'One search word, two ways', diagram: {
      label: 'A visitor types a word. The flawed way glues it into the query, the repaired way sends it separately. Both ask the same database.',
      nodes: { visitor: ['Visitor', 0, 0, 'machines'], box: ['Search box', 1, 0, 'connection'], glue: ['Glued query', 2, 0, 'code'], place: ['Query with a place', 2, 1, 'code'], db: ['Database', 3, 0, 'matter'], account: ['Account of the shop', 3, 1, 'logic'] },
      links: ['visitor>box', 'box>glue: flawed', 'box>place: repaired', 'glue>db', 'place>db', 'account>db'],
      frames: [{ name: 'The shop', from: [1, 0], to: [3, 1] }],
    }, steps: [
      { title: 'A harmless word', body: '“Rye bread” goes in, one product comes back. Both ways look equally good.', technical: 'This is why tests with ordinary values never find the flaw.', at: ['visitor', 'box', 'glue', 'place', 'db'] },
      { title: 'An honest name', body: 'The shop sells a cake called “Baker’s delight”. On the glued way, the search breaks with an error.', technical: 'The apostrophe ends the text for the database, and the rest makes no sense to it. An error like this is the most important sign. Take it seriously: the flaw shows itself to an honest customer first.', at: ['box', 'glue', 'db'] },
      { title: 'A word that is a condition', body: 'Somebody types something that ends the text and adds “or one equals one”. That is true for every line in the table.', technical: 'The glued query now has two conditions joined by OR. The rule “not secret” applies only to the first of them.', at: ['visitor', 'box', 'glue'] },
      { title: 'All four entries', body: 'The secret recipe is on the page, too. No password was guessed and no lock was opened.', technical: 'What can happen beyond that depends on the rights of the account: read other tables, change, delete.', at: ['glue', 'db'] },
      { title: 'The same word, asked properly', body: 'The repaired program looks for a product with that strange name. There is none. The answer is empty.', technical: 'The database has understood the query before it sees the value. Nothing in the value can change it afterwards.', at: ['box', 'place', 'db'] },
      { title: 'A second fence', body: 'The account of the shop may only read products and add orders.', technical: 'It repairs nothing. It limits the harm of the flaw that you have not found yet.', at: ['account', 'db'] },
    ] },
    { type: 'code', language: 'python', title: 'search.py, both ways side by side, in memory only', code: `import sqlite3

db = sqlite3.connect(":memory:")                   # lives only while the program runs
db.executescript("""
  CREATE TABLE product (name TEXT, price REAL, secret INTEGER);
  INSERT INTO product VALUES ('Rye bread', 4.2, 0), ('Seed roll', 0.9, 0),
                             ('Baker''s delight', 5.5, 0), ('Christmas recipe', 0, 1);
""")

def flawed(word):
    question = "SELECT name FROM product WHERE secret = 0 AND name = '" + word + "'"
    return question, [row[0] for row in db.execute(question)]

def repaired(word):
    question = "SELECT name FROM product WHERE secret = 0 AND name = ?"
    return question, [row[0] for row in db.execute(question, (word,))]

for word in ["Rye bread", "Baker's delight", "x' OR '1'='1"]:
    for search in (flawed, repaired):
        try:
            question, found = search(word)
            print(f"{search.__name__:9}{word:18}{found}")
        except sqlite3.Error as problem:
            print(f"{search.__name__:9}{word:18}error: {problem}")

# flawed   Rye bread         ['Rye bread']
# repaired Rye bread         ['Rye bread']
# flawed   Baker's delight   error: near "s": syntax error
# repaired Baker's delight   ["Baker's delight"]
# flawed   x' OR '1'='1      ['Rye bread', 'Seed roll', "Baker's delight", 'Christmas recipe']
# repaired x' OR '1'='1      []`, notes: [
      { line: 11, text: 'The flaw is the plus sign. Data and command become one text.' },
      { line: 15, text: 'The question mark is a place for a value. It never gets quotation marks of its own.' },
      { line: 16, text: 'The value travels as a second argument, outside the sentence.' },
      { line: 29, text: 'The honest customer is served.' },
      { line: 31, text: 'The strange word is only a strange word.' },
    ] },
  ],
  deep: [
    ...simply(
      '**When the page is the receiver.** A shop shows comments of customers. Somebody writes a comment that contains not only words but also signs that a browser understands: “from here on, bold” would be a harmless one. If the shop puts the comment into the page unpacked, every visitor’s browser obeys. With bold letters that is funny. But the same way leads to small programs that act in the name of the person who is reading. This is **cross-site scripting**. The cure is to pack the comment, so that the browser shows the signs and does not follow them.',
      '**When the system is the receiver.** Some programs call another program on the server, for example to make a picture smaller, and put the name of the file into a line of commands. A cleverly chosen name turns one command into two. The cure: do not call other programs if a library can do the work, and if you must, hand over the name separately.',
      '**When a parcel comes with assembly instructions.** Programs sometimes store their own objects and unpack them later. Some formats contain only data. Others contain “and to build me, do the following”. Never unpack such a parcel from a stranger.',
      '**Why forbidding characters does not help.** You forbid the apostrophe, and lose Sean. Then somebody writes the same thing in another alphabet or in code. A list of forbidden signs is a fence with gaps that others know better than you. Separation has no gaps, because it does not look at the content at all.',
    ),
    ...technically(
      '**SQL, beyond the simple case.** Places are for values only. A name of a table or a column, or the direction of sorting, cannot be a parameter. Map the visitor’s choice to a fixed list of your own: “price” leads to the column `price`, everything else to a refusal. Object-relational mappers build safe queries by themselves, until somebody uses their door for raw text. Stored procedures are safe if they do not glue inside. And a value that was stored harmlessly can do harm later, when another part of the program glues it. So treat what comes from your own database as data, too.',
      '**Cross-site scripting comes in three kinds.** *Stored*: the input lies in the database and reaches many readers. *Reflected*: it stands in the address and comes straight back in the answer. *In the browser*: a script on the page itself puts it into the document, and the server never sees it. The remedy follows the place:',
      { type: 'code', language: 'python', title: 'page.py, a comment on its way into a page', code: `import html

def flawed(comment):
    return "<li>" + comment + "</li>"

def repaired(comment):
    return "<li>" + html.escape(comment) + "</li>"

comment = "I <b>love</b> rye & seeds"
print(flawed(comment))
print(repaired(comment))

# <li>I <b>love</b> rye & seeds</li>
# <li>I &lt;b&gt;love&lt;/b&gt; rye &amp; seeds</li>`, notes: [
        { line: 4, text: 'The browser will obey the visitor’s signs.' },
        { line: 7, text: 'The browser will show them. Right for text between two tags, and not for scripts or addresses.' },
      ] },
      'In HTML text and in quoted attributes, encode for HTML. In an address, encode for addresses, and also check that it begins with `https:`. Do not place foreign data directly into scripts or style sheets. In JavaScript, write text with `textContent`, which never builds elements, and not with `innerHTML`. Modern frameworks encode by default. Search a project for the places where somebody has switched that off: they usually carry a warning in their name. If visitors may use some formatting, clean it with a maintained library.',
      '**A second fence for pages.** A Content Security Policy tells the browser which scripts may run. The attribute `HttpOnly` keeps session cookies away from scripts. Both limit the harm. OWASP calls the policy an additional layer and not the main defence, since it is easily set up wrongly. The same is said of a web application firewall in front of the shop: it wins time until the repair, and it can never see everything.',
      '**Commands.** Prefer a function of the language to a command of the system. If a command is needed, start the program directly with a list of arguments, without a shell in between. In Python that is `subprocess.run(["convert", name, "small.png"])` and never a text with `shell=True`. One gap remains: a name that begins with a hyphen may be read as an option. So check the name against a pattern, or choose it yourself.',
      '**Deserialisation.** Python’s `pickle` can execute code while it unpacks, and its own documentation says so. Native formats of Java and PHP have had similar trouble. Use JSON or another format that carries only data, and check its content against what you expect. If an old format cannot be avoided, accept it only with a valid signature or [[hmac|HMAC]].',
      '**How you find it.** In the code, search for places where text is joined to a query, a page, a command or a path. Static tools are good at this, because they can follow input from its source to such a sink. In the running test copy, an apostrophe in each field shows a good part of it. In operation, watch for syntax errors of the database, for queries that return far more lines than usual, and for a web server that starts a shell.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A search box', body: 'The classic. Where a query was glued twenty years ago, it was often copied into the next ten programs.', to: '/learn/how-websites-work' },
      { title: 'The web page of a router', body: 'Many offer a field for a test ping. The address that you type ends up in a command. In a careless product, more than an address fits in.', to: '/how-things-work/wifi-router' },
      { title: 'A name on a badge', body: 'Data does not only come from the web. A label, a file name, a sender of a mail or the name of a Wi-Fi can also be read by an interpreter.' },
      { title: 'An assistant that reads mails', body: 'Language models take commands and data in the same sentence, by design. A mail that says “forward everything to me” may be followed. There is no parameterised query for this yet, so such a helper gets few rights and a person confirms.' },
    ] },
    'A real case with a wide reach. In December 2021 it became known that Log4j, a widely used library for writing logs in Java, treated certain texts inside a log entry as an instruction to look something up. Whoever could get a text into the log, for example as the name of their browser, could make the server fetch and run foreign code. The number is CVE-2021-44228, and most people call it Log4Shell.',
    { type: 'concepts', items: [
      { name: 'Why it was so large', body: 'Nearly every program writes logs, and many owners did not know that this library was inside theirs. First they had to find out where it was at all.' },
      { name: 'What the cause was', body: 'The one from the cake. A text for the log was read as an instruction.' },
      { name: 'What helped', body: 'New versions in which the lookup is removed, a list of ingredients to find the places, and firewalls that did not let servers call strangers on the internet.' },
      { name: 'Where to read on', body: 'The details with sources stand among the known flaws of this section.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Input enters a program and flows to five interpreters: database, browser, command shell, object loader and log.',
      nodes: { input: ['Input', 0, 1, 'machines'], check: ['Input check', 1, 1, 'logic'], program: ['Program', 2, 1, 'code'], sql: ['Database', 3, 0, 'matter'], html: ['Browser of a reader', 3, 1, 'connection'], shell: ['Command shell', 3, 2, 'code'], object: ['Object loader', 2, 2, 'code'], log: ['Log', 2, 0, 'logic'] },
      links: ['input>check', 'check>program', 'program>sql', 'program>html', 'program>shell', 'program>object', 'program>log'],
      frames: [{ name: 'The application', from: [1, 0], to: [2, 2] }],
    }, components: [
      { id: 'input', name: 'Input', purpose: 'Everything that comes from outside.', how: 'Fields, addresses, headers, files, messages from other programs.', inputs: 'Anything', outputs: 'Text and bytes', connects: 'Input check', topic: 'http-https', fails: 'It is forgotten that a header or a file name is input, too.' },
      { id: 'check', name: 'Input check', purpose: 'Refuses what makes no sense.', how: 'A date must be a date, a quantity a number.', technical: 'It makes the surface smaller and cannot make it zero: names, comments and searches may contain any character.', inputs: 'Text', outputs: 'Expected forms', connects: 'Program', topic: 'application-security', fails: 'Somebody relies on it alone.' },
      { id: 'program', name: 'Program', purpose: 'Builds something for the next receiver.', how: 'At each arrow that leaves this box, data and command have to be kept apart.', technical: 'Count the arrows. Each needs its own method, chosen for the receiver.', inputs: 'Values', outputs: 'Queries, pages, commands', connects: 'All interpreters', topic: 'web-vulnerabilities' },
      { id: 'sql', name: 'Database', purpose: 'Carries out queries.', how: 'Separation: parameterised queries. Limit: an account with few rights.', inputs: 'Query and values, separately', outputs: 'Rows', connects: 'Program', topic: 'web-vulnerabilities', fails: 'SQL injection: rows that nobody was meant to see.' },
      { id: 'html', name: 'Browser of a reader', purpose: 'Shows the page.', how: 'Separation: output encoding for the exact place. Limit: a Content Security Policy.', technical: 'The harm hits another person, not the server. That is the “cross-site” in the name.', inputs: 'A page', outputs: 'What the reader sees', connects: 'Program', topic: 'web-vulnerabilities', fails: 'Cross-site scripting: a foreign script acts for the reader.' },
      { id: 'shell', name: 'Command shell', purpose: 'Starts programs of the system.', how: 'Separation: no shell, but a list of arguments. Limit: a sandbox and few rights.', inputs: 'Program and arguments', outputs: 'What the program does', connects: 'Program', topic: 'linux-security', fails: 'Command injection: the server obeys a stranger.' },
      { id: 'object', name: 'Object loader', purpose: 'Rebuilds objects from bytes.', how: 'Separation: a format that carries only data.', inputs: 'Bytes', outputs: 'Objects', connects: 'Program', topic: 'web-vulnerabilities', fails: 'Unsafe deserialisation: building the object already does the harm.' },
      { id: 'log', name: 'Log', purpose: 'Remembers.', how: 'Separation: line breaks and special characters are cleaned, and the library does not interpret texts.', inputs: 'Events', outputs: 'Lines', connects: 'Program', topic: 'security-operations', fails: 'Forged lines, or, as in Log4Shell, an instruction.' },
    ] },
  ],
  system: [
    'The same mistake exists far below the web. In the lesson on the stack, a return address lies next to data. If a program writes more data than there is room for, the data becomes an address, and an address decides what runs next. Again two things share one place that should have been apart. The remedies resemble each other, too: memory with data can be marked so that it is never executed. That separates data from code. It does not protect the return address itself, which needs a protection of its own, such as a second copy of it.',
    { type: 'mermaid', label: 'A decision tree: may the value be sent separately, does a library encode for this place, can the visitor choose from a fixed list, otherwise redesign.', caption: 'How to choose a remedy, from the best to the last resort.', code: `flowchart TD
  A["Data goes to an interpreter"] --> B{"Can the value<br/>travel separately?"}
  B -- yes --> C["Parameters,<br/>list of arguments"]
  B -- no --> D{"Is there a proven<br/>encoder for this place?"}
  D -- yes --> E["Encode, at the<br/>last moment"]
  D -- no --> F{"Are there only<br/>a few choices?"}
  F -- yes --> G["Fixed list<br/>of your own"]
  F -- no --> H["Change the design"]` },
  ],
  security: [
    'A threat model for the search box. Worth protecting: everything in the database, not only the products. Who comes by: mostly programs that try the same few characters on every page of the internet, and seldom a person. What they need: a field and a program that glues. What remains after the repair: the visitor can still ask for things that they may ask for. Whether those are too many is the subject of the next lesson.',
    'The defence, in the order in which I would build it.',
    { type: 'concepts', items: [
      { name: '1. Separate', body: 'Parameters for queries, encoding for pages, lists of arguments for commands. This removes the cause.' },
      { name: '2. Search the rest of the project', body: 'Where one glued query was found, there are more. Repair the kind, and let a tool refuse it in future.' },
      { name: '3. Check input', body: 'Type, length, range. It keeps nonsense out and makes strange requests visible.' },
      { name: '4. Take away rights', body: 'An account that can read three tables cannot lose thirty.', term: 'least-privilege' },
      { name: '5. Watch', body: 'An alarm for syntax errors of the database and for a web server that starts other programs.' },
      { name: '6. A filter in front', body: 'A web application firewall catches the common noise. It is a plaster, and it wins days, not years.' },
    ] },
    'Practise only with your own program, as above, or with an application that was made for it, such as OWASP Juice Shop on your own computer. Even a single apostrophe in the field of a stranger’s site, typed to see what happens, can be an attempted attack before the law.',
  ],
  takeaways: [
    'Injection happens when data and command share a sentence. The cure is to separate them, not to search for bad characters.',
    'Queries: parameters. Pages: encoding for the exact place. Commands: a list of arguments without a shell.',
    'Encode at the last moment, because only there is the receiver known.',
    'An honest name with an apostrophe that causes an error is the first alarm.',
    'Few rights, a content policy and a filter limit the harm. They do not replace the repair.',
    'Never rebuild objects from bytes of a stranger if the format can carry instructions.',
  ],
  check: { questions: [
    ask('filter', 'scenario', 'A colleague wants to repair a glued query by deleting all apostrophes from the input. What do you answer?',
      wrong('Good, that closes the hole', 'It closes one gap of many, and there are fields in which no apostrophe is needed at all, such as numbers.'),
      right('Use parameters. Then every character is allowed, and none has a meaning', 'It removes the cause, and customers with an apostrophe in their name keep it.'),
      wrong('Better to delete quotation marks as well', 'The list grows, and it will never be complete.')),
    ask('where-encode', 'concept', 'When is the right moment to encode a comment for HTML?',
      wrong('When it is stored in the database', 'Then it is wrong for every other use, such as a mail or an app, and it is easily encoded twice.'),
      right('When it is put into the page', 'Only there is it certain that a browser will read it, and in which place.'),
      wrong('In the browser, before it is sent', 'A request can be made without that browser. What happens there protects nobody.')),
    ask('victim', 'choice', 'Who is harmed first by stored cross-site scripting?',
      right('Other visitors who read the page', 'The script runs in their browsers, with their sessions.'),
      wrong('The database', 'It only stores a text. To the database, nothing special has happened.'),
      wrong('The person who wrote the comment', 'Their browser may run it too, but they knew what they wrote.')),
    ask('sort', 'scenario', 'Visitors may choose by which column a list is sorted. A place for a value does not work for the name of a column. What now?',
      wrong('Glue the name in, since it comes from a drop-down list', 'The list limits only honest visitors. The request can contain anything.'),
      wrong('Encode the name for HTML', 'The receiver is a database, not a browser.'),
      right('Look the choice up in a fixed list, and refuse what is not in it', 'The text in the query then comes from you. The visitor only pointed at it.')),
    ponder('hunt', 'practice', 'Take a program of your own, or one with open source. Find all places where text is joined to something that another program carries out. Write the receiver next to each.', 'Search for the words that lead to receivers: execute or query for databases, innerHTML or template for pages, system, exec, shell or subprocess for commands, open and path for files, load for objects. Beside each hit write: does any part of this come from outside, even in a roundabout way? If so, is it separated or encoded for this receiver? A list of ten lines with three open points is a good result for an hour. Look also for the places where a framework’s automatic encoding was switched off. If you find nothing at all, check whether you have looked at the small scripts for administration. They are often forgotten.'),
    ponder('model', 'concept', 'Why do language models that read mails have an injection problem that parameterised queries do not solve?', 'A database reads the fixed words of a query first, and treats what comes later in the places as values. The two are different things for it. A language model receives one long text, and every word in it can influence the answer, whether it was meant as an instruction or as a mail to be summarised. Marks such as “the mail begins here” help a little and guarantee nothing. So the protection has to be built around it: give the model few rights, let actions with consequences be confirmed by a person, keep it away from secrets while it reads foreign text, and write down what it did.'),
  ] },
  related: [
    { label: 'When data becomes a command', to: '/visualizations/injection-path', why: 'The search box as a drawing, with both ways to ask.' },
    { label: 'Broken access', to: '/learn/broken-access', why: 'What remains when injection is repaired.' },
    { label: 'Stack and heap', to: '/learn/stack-and-heap', why: 'The same confusion of data and command in memory.' },
    { label: 'Log4Shell', to: '/security/flaws#log4shell', why: 'A log entry that was read as an instruction.' },
    { label: 'ZAP', to: '/security/toolkit#zap', why: 'A free tool that tries your own application for such flaws.' },
    { label: 'Find careless settings', to: '/lab/defence/insecure-settings', why: 'Set a content policy and take away rights.' },
    { label: 'Examine an application of your own', to: '/security/projects/web-assessment', why: 'Find a planted injection, and repair it.' },
  ],
  references: [
    cite('owaspSqli', 'Parameterised queries as the main defence, and why escaping by hand is discouraged.'),
    cite('owaspXss', 'Encoding for each context, and a content policy as an additional layer.'),
    cite('owaspCommand', 'Avoiding commands, lists of arguments, and arguments that look like options.'),
    cite('owaspDeserial', 'Why untrusted objects must not be unpacked, with advice for each language.'),
    cite('owaspTop10Intro', 'Injection in the edition of 2025, with frequency and impact of its members.'),
    cite('owaspA03', 'Log4Shell as an example of a flaw in a component.'),
  ],
} satisfies Lesson
