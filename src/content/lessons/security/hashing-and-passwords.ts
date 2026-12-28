import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'hashing-and-passwords',
  intro: {
    what: 'A [[hash]] function turns data of any size into a short value of fixed size, its fingerprint. The same data always gives the same value. There is no way back from the value to the data.',
    why: 'A fingerprint answers the question “is this the same?” without looking at the thing itself. It finds changed files, joins the pieces of a program’s history, and lets a website check a password that it does not know.',
    problem: 'Three jobs look alike and need three different tools. A plain fingerprint is right for files, useless as a proof of origin, and dangerous for passwords.',
    where: 'In every download list, every version control system, every signature, every login, and in the first moments of a computer’s start.',
    engineer: 'Sooner or later you will store passwords, verify files or check messages. If you pick the wrong tool, nothing looks broken. It shows on the day when somebody copies your database.',
  },
  simple: [
    { type: 'statement', text: 'Imagine a mincer for texts. A letter goes in, and 64 characters come out. The whole Bible goes in, and 64 characters come out.' },
    'The mincer is not random. The same letter always gives the same 64 characters. But change one comma, and the result has nothing in common with the old one. And nobody can put minced meat back together.',
    'So you can check a file without reading it. The maker publishes the fingerprint. You download the file, put it through the same mincer and compare. If one bit is different, the values are different.',
    'Now think of a guest book that you want to protect from strangers. A plain fingerprint does not help, since anybody has the same mincer: they change the page and write the new fingerprint underneath. So you put a **secret** into the mincer together with the page. Now only those who know the secret can make a matching value. This is called [[hmac]].',
    'And passwords? A website should not know yours. It keeps only the minced version, and minces again when you sign in. If somebody steals the list, they hold minced passwords. But they have the same mincer. They can put in “123456”, “password” and all the words of a dictionary, and compare.',
    'Two things stop them. First, a pinch of [[salt]]: a random value for each person, so that the same password looks different for everyone and each must be attacked separately. Second, a mincer that is **slow on purpose**. Half a second does not disturb you when you sign in. For someone with a billion attempts to make, it is a wall.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Hash function', body: 'Any length in, fixed length out. SHA-256 gives 256 bits, written as 64 hexadecimal digits.', term: 'hash' },
      { name: 'One way', body: 'From a value nobody can find data that gives it, other than by trying.' },
      { name: 'Collision', body: 'Two different inputs with the same value. They must exist, since there are more files than values. Nobody should be able to find one.' },
      { name: 'HMAC', body: 'A hash with a key. It shows that a message comes from someone with the key and was not changed.', term: 'hmac' },
      { name: 'Salt', body: 'A random value, stored openly beside each password hash. It makes equal passwords look different.', term: 'salt' },
      { name: 'Cost', body: 'The number that says how much time and memory one attempt takes. It is raised as computers get faster.' },
      { name: 'Key derivation', body: 'Making a key out of another secret: quickly from a strong one, slowly from a password.', term: 'key-derivation' },
    ] },
    'Which one for what? The table has the whole family. Read the column about purpose first.',
    { type: 'table', id: 'hash-functions' },
    'How quickly does a stolen list fall? That depends on the number of possible passwords and on the cost of one attempt. The speeds here are assumptions for you to change. A plain hash allows billions of attempts a second on graphics hardware. A slow one brings the same machine down to thousands or fewer.',
    { type: 'formula', tex: 't = \\frac{a^{L}}{2\\,r}', inputs: [
      { symbol: 'a', name: 'characters to choose from', unit: '', min: 10, max: 94, value: 26, step: 1 },
      { symbol: 'L', name: 'length of a random password', unit: 'characters', min: 4, max: 20, value: 8, step: 1 },
      { symbol: 'r', name: 'attempts each second (assumed)', unit: '', min: 1, max: 1e11, value: 1e10, log: true },
    ], result: { symbol: 't', name: 'average time to find it', unit: 's', of: (v) => v.a ** v.L / (2 * v.r) }, say: (_, s) => { const y = s / 31557600; return s < 60 ? `${s < 1 ? 'Less than a second' : `${Math.round(s)} seconds`}. The list is worth something.` : s < 86400 ? `About ${Math.round(s / 60).toLocaleString('en-GB')} minutes. A slower hash or three more letters would change that.` : y < 1 ? `About ${Math.round(s / 86400)} days.` : y < 1e6 ? `About ${Math.round(y).toLocaleString('en-GB')} years with one such machine. Attackers can use a thousand.` : 'Out of reach. This holds for random passwords only. A name and a year fall in the first minutes.' } },
  ],
  inside: [
    'What happens between typing a password and “welcome”? The secret passes through several hands, and each should know as little as possible.',
    { type: 'walk', title: 'A password that nobody stores', diagram: {
      label: 'The password goes from the person through an encrypted connection to the login service. That combines it with salt and cost and compares the result with an entry in the database. A pepper lies in a separate key store.',
      nodes: { person: ['Person', 0, 0, 'machines'], tls: ['Encrypted line', 1, 0, 'connection'], login: ['Login service', 2, 0, 'code'], slow: ['Slow hash', 2, 1, 'logic'], db: ['User table', 1, 1, 'code'], pepper: ['Key store', 3, 1, 'matter'], cmp: ['Compare', 2, 2, 'logic'], limit: ['Limit on tries', 3, 0, 'logic'] },
      links: ['person>tls', 'tls>login', 'login<>limit', 'login>slow: password', 'db>slow: salt, cost', 'pepper>slow: secret', 'slow>cmp'],
      frames: [{ name: 'Server', from: [1, 1], to: [3, 2] }],
    }, steps: [
      { title: 'On the way', body: 'The password travels inside an encrypted connection. The service sees it for a moment and must not write it down, least of all in a log.', at: ['person', 'tls', 'login'] },
      { title: 'Have you tried too often?', body: 'Before any work is done, the service checks how many attempts this account and this address made lately.', technical: 'This stops guessing through the front door. It does nothing for a stolen table. You need both.', at: ['login', 'limit'] },
      { title: 'Fetch salt and cost', body: 'They stand in the row of this user, in the open: `$argon2id$v=19$m=19456,t=2,p=1$<salt>$<hash>`.', technical: 'Method, version, memory in KiB, passes and lanes are part of the entry. So old entries can still be checked after the cost has been raised.', at: ['db', 'slow'] },
      { title: 'Work for half a second', body: 'Password and salt go through a function that needs a lot of memory and time.', technical: 'Argon2id fills the memory in several passes. The memory is what hurts an attacker: a graphics card has thousands of small calculators, but not thousands times 19 MiB of fast memory to spare.', at: ['slow'] },
      { title: 'One more secret, kept elsewhere', body: 'Some services mix in a further secret, the pepper, which does not lie in the database.', technical: 'For example an HMAC over the result, with a key in a hardware module. A copied database alone is then useless. If the pepper is lost, all users need a new password.', at: ['pepper', 'slow'] },
      { title: 'Compare, and forget', body: 'If both values are equal, the door opens. The password itself is wiped from memory.', technical: 'Compare in constant time. A comparison that stops at the first difference tells by its duration how much was right.', at: ['slow', 'cmp'] },
    ] },
    { type: 'code', language: 'python', title: 'Fingerprints, salt and cost, with Python’s own library', code: `import hashlib, hmac, secrets, time

def bits(a, b):
    return sum(bin(x ^ y).count("1") for x, y in zip(a, b))

one, two = (hashlib.sha256(t).digest() for t in (b"24 rolls", b"25 rolls"))
print(one.hex()[:16], two.hex()[:16], "different bits:", bits(one, two), "of 256")

COST = dict(n=2**17, r=8, p=1, maxmem=2**28)

def store(password):
    salt = secrets.token_bytes(16)
    return salt, hashlib.scrypt(password.encode(), salt=salt, **COST)

def check(password, salt, stored):
    return hmac.compare_digest(hashlib.scrypt(password.encode(), salt=salt, **COST), stored)

anna, ben = store("cinnamon"), store("cinnamon")
print("same password, same entry:", anna[1] == ben[1])
print(check("cinnamon", *anna), check("Cinnamon", *anna))

t = time.perf_counter(); hashlib.sha256(b"cinnamon").digest(); fast = time.perf_counter() - t
t = time.perf_counter(); store("cinnamon"); slow = time.perf_counter() - t
print(f"one SHA-256 {fast * 1e6:.0f} µs, one scrypt {slow * 1e3:.0f} ms")`, notes: [
      { line: 7, text: 'Prints 488993e06c3aeeda and ed6baeb52305cf19: one digit changed, and 126 of 256 bits are different. Half of them is what you would expect from chance.' },
      { line: 9, text: 'The smallest setting that OWASP recommends for scrypt. It uses 128 MiB for each attempt.' },
      { line: 12, text: 'A new random salt for each user. It needs no protection, only uniqueness.' },
      { line: 19, text: 'False. Two people with the same password have different entries.' },
      { line: 24, text: 'On the computer where this was tried: 19 to 39 µs against about 460 ms. That is more than ten thousand times slower, for you and for a thief.' },
    ] },
  ],
  deep: [
    ...simply(
      'What makes a good password, then? Above all **length**. Eight random small letters have about 209 billion possibilities. Six random words from a list of 7,776 have a trillion times as many, and you can remember them. The American guideline asks for at least 15 characters where the password is the only protection. It forbids rules such as “one capital, one digit, one sign”, because they make people write `Password1!`. And it no longer wants a change every three months. You change it when there is a reason.',
      'What helps even more is not to use the same one twice. Whoever has a stolen list tries it at other websites as well. A password manager remembers a different long one for each site.',
      'And better than any password is a **passkey**. Your device holds a private key for each site. There is nothing to steal at the site, and nothing you could type into a false page.',
      { type: 'expand', title: 'Can a website send me my forgotten password?', text: 'It should not be able to. If a site can mail you your old password, it has stored it in a form that can be read. Be careful with such a site, and use a password there that you use nowhere else. A good site sends a link with which you set a new one.' },
    ),
    ...technically(
      '**Inside SHA-256.** The message is padded and cut into blocks of 512 bits. A state of eight 32-bit words is stirred with each block in 64 rounds of additions, rotations and logic. The final state is the hash. Such a chain has a quirk: from a hash and the length alone, one can continue the calculation with more data. Therefore “hash of key followed by message” is not a safe seal.',
      '**HMAC solves this by hashing twice:** H(K ⊕ opad, H(K ⊕ ipad, text)). It is proven to be sound under modest assumptions about H. Use it for messages between two parties who share a key, such as webhooks. Because both can make the value, it does not show which of them did.',
      '**SHA-3** is built differently. A state of 1,600 bits takes in data and gives out data like a sponge. It is not a replacement for a broken SHA-2, which is not broken. It is a second design, in case something is ever found.',
      '**How hard are collisions?** With n bits, two equal values appear by chance after roughly 2^(n/2) attempts, as with birthdays. For 256 bits that is 2¹²⁸. MD5 and SHA-1 fell because methods were found that need far fewer. For signatures they are unusable.',
      '**Choosing the cost.** OWASP lists minimum settings: Argon2id with 19 MiB, two passes and one lane; scrypt with N = 2¹⁷, r = 8, p = 1; bcrypt with a work factor of 10 or more, which reads only 72 bytes; PBKDF2 with HMAC-SHA-256 and 600,000 rounds where FIPS approval is required. RFC 9106 suggests much more where the machine allows it: 2 GiB with one pass, or 64 MiB with three.',
      { type: 'concepts', items: [
        { name: 'Measure on your own server', body: 'Raise the cost until one check takes as long as your users accept, often a quarter to half a second. Multiply by the logins at the busiest minute, or you build a way to overload yourself.' },
        { name: 'Raise it later', body: 'At the next successful sign-in you have the password in your hands for a moment. Hash it again with the new cost.' },
        { name: 'Move from old hashes', body: 'If a table holds plain SHA-256 values, run those through Argon2id at once, and replace them one by one at the next sign-in.' },
        { name: 'Refuse known passwords', body: 'Compare new ones with a list of common and leaked passwords. NIST requires it.' },
      ] },
      '**Keys from strong secrets.** If the input is already random, for example the result of a key exchange, slowness makes no sense. HKDF first extracts an even key and then expands it into as many keys as needed, each with a label of its own. TLS 1.3 makes all its keys this way.',
    ),
  ],
  world: [
    'A worked case with an invented company. Northwind Bakery finds a copy of its customer table on a forum: 9,000 rows with name, mail address and a “password hash”.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'The values have 32 hexadecimal digits, and 212 rows share the same one. Both facts are visible without any calculation.' },
      { name: 'What they mean', body: '32 digits are 128 bits, which points to MD5. Equal values mean that there was no salt. So 212 customers have the same password, probably a very common one, and a single hit opens them all.' },
      { name: 'What was done', body: 'All passwords were declared invalid, all customers informed with the advice to change it elsewhere too, the way in was closed, and new passwords were stored with Argon2id.' },
      { name: 'What would have prevented it', body: 'The theft: the repair of an [injection flaw](/learn/injection-flaws). The damage: a slow hash with salt. With that, the same table would have been an embarrassment and no catastrophe.' },
    ] },
    { type: 'examples', items: [
      { title: 'A download', body: 'The page shows a SHA-256 value. PowerShell calculates yours with `Get-FileHash`. In the lab you find the one file out of five that was exchanged.', to: '/lab/defence/file-hashes' },
      { title: 'Evidence', body: 'An investigator hashes a copied drive at once. A year later the same value proves that nobody changed the copy.', to: '/learn/digital-forensics' },
      { title: 'A phone’s code', body: 'Six digits have only a million possibilities. A chip that waits longer after each wrong try does what a slow hash alone could not.', to: '/security/cases/smartphone' },
      { title: 'A start-up check', body: 'A device does not store the whole public key of its maker. It keeps the hash in fuses.', to: '/learn/firmware-and-secure-boot' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'Four tools side by side: plain hash for files, HMAC for messages, slow hash for passwords, key derivation for keys. Each with what goes in and what comes out.',
      nodes: { file: ['File', 0, 0, 'code'], hash: ['Plain hash', 1, 0, 'logic'], same: ['Same or not', 2, 0, 'machines'], msg: ['Message and key', 0, 1, 'code'], hmac: ['HMAC', 1, 1, 'logic'], origin: ['Origin shown', 2, 1, 'machines'], pass: ['Password, salt', 0, 2, 'code'], slow: ['Slow hash', 1, 2, 'logic'], entry: ['Table entry', 2, 2, 'connection'], secret: ['Shared secret', 0, 3, 'matter'], kdf: ['Key derivation', 1, 3, 'logic'], keys: ['Several keys', 2, 3, 'matter'] },
      links: ['file>hash', 'hash>same', 'msg>hmac', 'hmac>origin', 'pass>slow', 'slow>entry', 'secret>kdf', 'kdf>keys'],
    }, components: [
      { id: 'file', name: 'File', purpose: 'What should be recognised.', how: 'Every byte counts, including invisible ones such as the kind of line ending.', inputs: 'Bytes', outputs: 'The same bytes', connects: 'Plain hash', topic: 'hashing-passwords' },
      { id: 'hash', name: 'Plain hash', purpose: 'A fast fingerprint.', how: 'SHA-256 or SHA-3. Hundreds of megabytes each second.', technical: 'Many processors have instructions for SHA-256.', inputs: 'Data of any length', outputs: '32 bytes', connects: 'A comparison', topic: 'hashing-passwords' },
      { id: 'same', name: 'Same or not', purpose: 'The only answer it can give.', how: 'You compare with a value that you got in a trustworthy way.', inputs: 'Two values', outputs: 'Yes or no', connects: 'A person or a program', topic: 'hashing-passwords', fails: 'If file and value come from the same place, whoever changed one changed both.' },
      { id: 'msg', name: 'Message and key', purpose: 'Two sides who share a secret.', how: 'The key goes into the calculation and never into the message.', inputs: 'Text, key', outputs: 'Both to HMAC', connects: 'HMAC', topic: 'key-management' },
      { id: 'hmac', name: 'HMAC', purpose: 'A seal that needs the key.', how: 'It hashes twice, with the key mixed in differently each time.', inputs: 'Key and message', outputs: '32 bytes with SHA-256', connects: 'The receiver', topic: 'hashing-passwords' },
      { id: 'origin', name: 'Origin shown', purpose: 'Someone with the key made this, unchanged.', how: 'The receiver calculates it too, and compares in constant time.', technical: 'It is no signature: the receiver could have made the same value. For a proof towards third persons, use a signature.', inputs: 'Message and seal', outputs: 'Accept or refuse', connects: 'The application', topic: 'public-key-cryptography' },
      { id: 'pass', name: 'Password, salt', purpose: 'A weak secret, made unique.', how: 'The salt is 16 random bytes and lies openly beside the result.', inputs: 'What the person typed', outputs: 'Both to the slow hash', connects: 'Slow hash', topic: 'hashing-passwords' },
      { id: 'slow', name: 'Slow hash', purpose: 'Makes each attempt expensive.', how: 'Argon2id, scrypt, bcrypt or PBKDF2, with a cost that you choose.', technical: 'The first two need memory as well, which is what makes special hardware expensive.', inputs: 'Password, salt, cost', outputs: 'A value for the table', connects: 'User table', common: 'A tenth of a second to a second', topic: 'hashing-passwords' },
      { id: 'entry', name: 'Table entry', purpose: 'All that the service keeps.', how: 'Method, cost, salt and result in one line.', inputs: 'The result', outputs: 'Something to compare with', connects: 'Database', topic: 'application-security', fails: 'If it is copied, weak passwords fall after a while, and strong ones do not.' },
      { id: 'secret', name: 'Shared secret', purpose: 'Strong, and in the wrong shape.', how: 'For instance the result of a key exchange.', inputs: 'An exchange', outputs: 'Bytes with much entropy', connects: 'Key derivation', topic: 'public-key-cryptography' },
      { id: 'kdf', name: 'Key derivation', purpose: 'Turns one secret into many keys.', how: 'HKDF: extract, then expand, with a label for each purpose.', inputs: 'Secret, label', outputs: 'Keys', connects: 'Ciphers and seals', topic: 'key-management' },
      { id: 'keys', name: 'Several keys', purpose: 'One for each direction and task.', how: 'Knowing one does not help to find another.', inputs: 'Derived bytes', outputs: 'Work for ciphers', connects: 'Encryption', topic: 'symmetric-encryption' },
    ] },
  ],
  system: [
    'Hashes are the glue between the larger methods. A signature signs a hash. A certificate log joins hashes to a tree, so that nobody can remove an entry unnoticed. A measured start chains hashes in a chip. A version control system names each state of a project by its hash. The function is the same each time, and only the question changes.',
    'Passwords sit at the edge between people and machines, which is why the mathematics alone does not carry them. The chain has more links: an encrypted line, a limit on attempts, a second factor, a way to set a new password that is no easier than guessing, and an alarm when a thousand accounts are tried from one address. [Identity and access](/learn/identity-and-access) looks at the whole.',
    ...simply('Try it on Windows. Open PowerShell and type `Get-FileHash` and the name of a file. Copy the file, change one letter in the copy, and do it again. Then rename the copy and do it a third time. The name does not count, only the content does.'),
    ...technically('For the engineer it is a question of budgets. A login service with 50 sign-ins in its busiest second and 0.4 seconds for each needs 20 processor cores for nothing else, and with 19 MiB each about 400 MiB of memory. Put the slow hash into a service of its own, with a queue and a limit. Otherwise a burst of false logins stops the shop.'),
  ],
  security: [
    'A small threat model. What is worth protecting: the passwords, because people use them elsewhere, and the truth of files and messages. From whom: somebody with a copy of the database, somebody who can change a file on the way, somebody who guesses at the front door. What remains: a password that was typed into a false page is lost, whatever the hash.',
    { type: 'concepts', items: [
      { name: '1. Use a ready-made function', body: 'Argon2id through a known library, or the login of a service that does nothing else. Do not combine hashes yourself.' },
      { name: '2. Limit the attempts', body: 'By account and by address, with growing pauses. Tell the owner about unusual ones.' },
      { name: '3. Add a second factor or a passkey', body: 'Then a guessed password alone opens nothing.' },
      { name: '4. Keep passwords out of logs', body: 'They slip in when somebody types the password into the field for the name, or when a program logs whole requests.' },
      { name: '5. Get fingerprints from elsewhere', body: 'A value on the same server as the file protects against damage, and not against an intruder. A signature solves this.' },
    ] },
    'How do you notice trouble? Many failures for one account look like guessing. One failure each for many accounts look like a stolen list being tried. The [Windows event log](/lab/defence/windows-event-log) in the lab shows both patterns.',
  ],
  takeaways: [
    'A hash is a fingerprint: same data, same value, and no way back.',
    'A plain hash shows change, not origin. For origin you need a key: HMAC or a signature.',
    'Passwords are stored with a salt for each person and a function that is slow on purpose.',
    'Speed is a virtue for files and a fault for passwords. Choose the cost by measuring, and raise it over the years.',
    'Length beats odd characters, and a different password for each site beats both. Passkeys leave nothing to steal at the site.',
    'Limits on attempts protect the door. The slow hash protects the copied table.',
  ],
  check: { questions: [
    ask('hash-salt', 'concept', 'The salt lies openly beside the password hash. What is it good for, if a thief can read it?',
      right('Each entry has to be attacked separately, and lists prepared in advance are useless', 'Without salt one calculation tests a guess against all users at once.'),
      wrong('It makes a weak password strong', 'A weak password is still among the first guesses for this one user.'),
      wrong('It encrypts the password', 'Nothing is encrypted here. There is no key and no way back.')),
    ask('hash-fast', 'choice', 'A colleague proposes to store passwords as SHA-256, “because it is secure and fast”. What do you answer?',
      wrong('Yes, if the values are encrypted as well', 'Then all depends on that one key, and the values below are still quick to try.'),
      wrong('No, SHA-256 is broken', 'It is not. It is the right tool for files and signatures.'),
      right('No, the speed helps whoever tries billions of guesses', 'Use a function with adjustable cost and salt, such as Argon2id.')),
    ask('hash-origin', 'scenario', 'A supplier sends a price list by mail, with its SHA-256 value in the same mail. The value fits. What do you know?',
      wrong('That the supplier wrote it', 'Whoever writes a false mail also calculates a fitting value.'),
      right('That the attachment was not damaged after the value was calculated', 'That is all. For origin you need a signature, or a value received in another way.'),
      wrong('That the list contains no malware', 'A hash says nothing about the content.')),
    ponder('hash-paper', 'practice', 'Store a password on paper. Write down what the entry in the table contains, and what a thief with this entry would have to do.', 'The entry: method and version, cost, a random salt of 16 bytes, and the result. For example `argon2id, 19 MiB, 2 passes, <salt>, <result>`. The thief takes a guess, runs it through the same function with this salt and this cost, and compares. Each guess costs time and memory, and the work counts for this one user only. A password from a common list still falls early, so the service should refuse those at the start.'),
    ponder('hash-budget', 'practice', 'Your server has 8 cores. At the busiest time, 12 people sign in each second. How long may one check take, if logins should use at most half of the cores?', 'Half of the cores are 4, so there are 4 seconds of calculation in each second. Divided by 12 sign-ins, that is 0.33 seconds each. Choose the cost so that one check takes about 0.3 seconds, and limit the number that run at once, so that a flood of false logins waits in a queue and does not stop everything else.'),
  ] },
  related: [
    { label: 'How long does a password hold?', to: '/visualizations/password-cost', why: 'Change length and kind of hash, and watch the years.' },
    { label: 'Compare fingerprints of files', to: '/lab/defence/file-hashes', why: 'Find the download that is not what it claims to be.' },
    { label: 'Fingerprints of files', to: '/security/projects/inspect-file-hashes', why: 'A small program that notices any change in a folder.' },
    { label: 'Text and byte order', to: '/learn/text-and-byte-order', why: 'Why the same word can have two fingerprints: its bytes differ.' },
    { label: 'The life of a key', to: '/learn/managing-keys', why: 'Where derived keys go next.' },
  ],
  references: [
    cite('fips180', 'SHA-256 and its relatives.'),
    cite('fips202', 'SHA-3 and its sponge.'),
    cite('rfcHmac', 'A hash with a key, and why it hashes twice.'),
    cite('rfcArgon', 'Argon2 with its recommended settings.'),
    cite('owaspPasswords', 'Minimum settings for storing passwords, salt and pepper.'),
    cite('nist63b', 'Length of passwords, no rules for characters, no regular change.'),
    cite('rfcHkdf', 'Deriving several keys from one secret.'),
  ],
} satisfies Lesson
