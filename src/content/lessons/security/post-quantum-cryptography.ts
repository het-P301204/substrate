import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'post-quantum-cryptography',
  intro: {
    what: 'Post-quantum cryptography is ordinary cryptography, for ordinary computers, that is built to withstand a large quantum computer too. It rests on different mathematical problems from those in use today.',
    why: 'The public-key methods that protect the internet rest on two problems, and a large quantum computer could solve both. No such machine exists. But replacing cryptography in the whole world takes ten years or more, so the work has begun.',
    problem: 'You must change the locks before the burglar’s tool exists, without knowing when it will, with new locks that have had less time to be tested, and without shutting anybody out.',
    where: 'Already in browsers and large web services for the exchange of keys. Next come signatures, updates, chips, and devices that will still be in the field in 2040.',
    engineer: 'You need no quantum physics for this. You need a list of where your systems use which method, a feeling for what is urgent, and designs in which a method can be exchanged like a part.',
  },
  simple: [
    { type: 'statement', text: 'A lock is safe because picking it takes a thousand years. Now somebody works on a tool that does not pick faster. It feels all the pins at once.' },
    'A quantum computer is not a faster computer. For most tasks it is useless. But for a few problems with a hidden **rhythm** in them, there is a trick that finds the rhythm directly. The two problems behind today’s public-key cryptography, finding the factors of a large number and undoing a certain kind of power, have just such a rhythm. The trick was found by Peter Shor in 1994, long before there was anything to run it on.',
    'Today’s quantum computers are small and make many errors. They cannot break any key that is in use. Experts disagree on when, or whether, a large one will come. Anybody who names a year is guessing.',
    'Why not wait, then? For two reasons. First, someone can **record** encrypted traffic today, put it in a cellar, and open it in fifteen years. If a secret must hold that long, today is the last day. Second, changing takes time. There are billions of devices, and some hang on a wall for twenty years.',
    'Now the good news. The ciphers that lock the actual data, such as AES, have no such rhythm. They stay. So do hashes. What must be replaced are the methods for **agreeing on keys** and for **signing**. The replacements exist, they are standards since August 2024, and they run on the computer in front of you.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Quantum computer', body: 'A machine that calculates with states of tiny things such as atoms or currents. It suits a few kinds of problems, and these include some that matter here.' },
      { name: 'Shor’s algorithm', body: 'Finds the period in a repeating calculation. That solves factoring and the hopping on elliptic curves. RSA, Diffie-Hellman and all curves fall, whatever their length.' },
      { name: 'Grover’s algorithm', body: 'Finds one entry among many in about the square root of the number of steps. It speeds up trying keys, in theory.' },
      { name: 'Harvest now, decrypt later', body: 'Recording today what can perhaps be opened one day.' },
      { name: 'KEM', body: 'A key encapsulation mechanism: one side sends a fresh secret, locked with the other’s public key.', term: 'key-encapsulation' },
      { name: 'Lattice', body: 'A regular grid of points in hundreds of dimensions. Finding the grid point nearest to a given spot is hard, for quantum computers too, as far as anybody knows.' },
      { name: 'Hybrid', body: 'An old and a new method together. The result holds as long as **one** of them holds.' },
      { name: 'Agility', body: 'The ability of a system to change its methods without being rebuilt.' },
    ] },
    'Which of these are standards, and which are still on their way? The distinction matters, since a product should be built on the first kind.',
    { type: 'table', id: 'post-quantum-standards' },
    'When is it urgent? There is a simple sum. Add the years your data must stay secret to the years the change will take. If that is more than the years until such a machine exists, you are late. Nobody knows the third number. So try several.',
    { type: 'formula', tex: 'g = z - (x + y)', inputs: [
      { symbol: 'x', name: 'years the data must stay secret', unit: 'years', min: 0, max: 50, value: 10, step: 1 },
      { symbol: 'y', name: 'years the change will take', unit: 'years', min: 1, max: 20, value: 7, step: 1 },
      { symbol: 'z', name: 'years until a large quantum computer (nobody knows)', unit: 'years', min: 5, max: 50, value: 15, step: 1 },
    ], result: { symbol: 'g', name: 'years to spare', unit: 'years', of: (v) => v.z - v.x - v.y }, say: (_, g) => (g >= 0 ? `Under this assumption you have ${g} year${g === 1 ? '' : 's'} to spare. Plan now, and test the plan with a smaller third number.` : `Data that is encrypted in the last ${-g} years before the change ends would be opened while it still matters. Under this assumption the exchange of keys should change first, and now.`) },
  ],
  inside: [
    'The first large use of the new methods is the opening of a web connection. Browser and server run two exchanges at once, the old one with a curve and the new one with **ML-KEM**, and mix both results.',
    { type: 'walk', title: 'A hybrid key exchange', diagram: {
      label: 'A browser sends a curve value and an ML-KEM key. The server answers with a curve value and a locked secret. Both sides mix two secrets into one key. A recorder on the way stores everything.',
      nodes: { b1: ['Curve pair', 0, 0, 'logic'], b2: ['ML-KEM pair', 0, 1, 'logic'], way: ['Recorder on the way', 1, 1, 'connection'], s1: ['Curve pair', 2, 0, 'logic'], s2: ['Locks a secret', 2, 1, 'logic'], mixb: ['Mixes both', 0, 2, 'code'], mixs: ['Mixes both', 2, 2, 'code'], data: ['AES carries data', 1, 2, 'code'] },
      links: ['b1<>s1: 32 bytes each', 'b2>way: 1,184 bytes', 'way>s2', 's2>way: 1,088 bytes', 'way>b2', 'b2>mixb', 's2>mixs', 'mixb<>data', 'data<>mixs'],
      frames: [{ name: 'Browser', from: [0, 0], to: [0, 2] }, { name: 'Server', from: [2, 0], to: [2, 2] }],
    }, steps: [
      { title: 'Two halves in one message', body: 'The browser makes a pair for the curve and a pair for ML-KEM. It sends both public parts together.', technical: 'The group X25519MLKEM768 in TLS 1.3. 1,184 + 32 = 1,216 bytes, where the curve alone needed 32.', at: ['b1', 'b2'] },
      { title: 'The curve, as always', body: 'The server answers with its own curve value. Both now share a first secret.', at: ['b1', 's1'] },
      { title: 'A secret in a new kind of box', body: 'The server also invents a random secret, locks it with the browser’s ML-KEM key, and sends the box.', technical: 'Encapsulation. The box has 1,088 bytes for ML-KEM-768, the secret in it has 32. That is not Diffie-Hellman: one side chooses, the other opens.', at: ['s2', 'way', 'b2'] },
      { title: 'Mix', body: 'Both sides put the two secrets one behind the other and derive the key from them.', technical: 'Concatenation, and then the key schedule of TLS. An attacker has to find both secrets. One is not enough.', at: ['mixb', 'mixs'] },
      { title: 'The rest stays as it was', body: 'AES or ChaCha20 carries the page. Nothing changes there.', at: ['data'] },
      { title: 'And the recorder?', body: 'It has everything. With a large quantum computer it could one day find the first secret. The second would still be missing.', at: ['way'] },
    ] },
    'What does the box look like inside? The idea can be shown with toy numbers. You have a secret row of numbers. You publish a table of sums that are **almost** right: each is off by a tiny amount. With exact sums, school algebra would find your row at once. The small errors spoil it.',
    { type: 'code', language: 'python', title: 'Learning with errors, in toy size', code: `from random import Random

# Learning with errors, in toy size. ML-KEM works with polynomials of 256 coefficients modulo 3329.
luck, Q = Random(7), 97
small = lambda: luck.choice([-1, 0, 1])
dot = lambda u, v: sum(x * y for x, y in zip(u, v)) % Q

numbers = lambda: [luck.randrange(Q) for _ in range(4)]
secret, table = numbers(), [numbers() for _ in range(8)]
public = [(dot(row, secret) + small()) % Q for row in table]        # almost right, on purpose

def lock(bit):
    pick = [luck.randrange(2) for _ in table]
    u = [sum(p * row[j] for p, row in zip(pick, table)) % Q for j in range(4)]
    return u, (sum(p * b for p, b in zip(pick, public)) + bit * (Q // 2)) % Q

def open_(box):
    u, v = box
    rest = (v - dot(u, secret)) % Q
    return rest, int(Q // 4 < rest < 3 * Q // 4)

for bit in (0, 1, 1, 0):
    print(bit, "->", open_(lock(bit)))
wrong = sum(open_(lock(b))[1] != b for b in [0, 1] * 500)
print("wrong after 1,000 bits:", wrong)`, notes: [
      { line: 10, text: 'The public key: a table, and sums that are off by at most 1. Four unknown numbers modulo 97 are a toy. A laptop finds them by trying.' },
      { line: 13, text: 'To lock a bit, add up a random choice of the rows. Everybody can do this without knowing the secret.' },
      { line: 15, text: 'A 1 adds 48, half of 97. A 0 adds nothing.' },
      { line: 19, text: 'With the secret, the large part cancels out. What remains is small for a 0 and near 48 for a 1.' },
      { line: 23, text: 'Prints 0 -> (0, 0), 1 -> (47, 1), 1 -> (48, 1), 0 -> (3, 0). The remains of the errors are visible, and too small to do harm.' },
      { line: 25, text: 'Prints 0. Eight errors of at most 1 can never add up to 24. In the real method a failure is possible, with a tiny probability.' },
    ] },
  ],
  deep: [
    ...simply(
      '**Will AES fall as well?** Grover’s trick would in theory turn 128 bits of strength into 64. In practice the machine would have to run one very long calculation without a break, and it cannot be shared well among many machines. NIST writes that AES with 128 bits will quite likely remain secure for decades. If you want more reserve, take 256. It costs little.',
      '**Which is more urgent, secrets or signatures?** Secrets. What is recorded today can be opened later. A signature is different: it is checked now, and a machine built in 2040 cannot go back and deceive today’s browser. There is one exception. A device that will be in the field in 2040, and trusts a key burnt into it today, has to be ready.',
      '**What will you notice?** Nothing, if all goes well. Your browser may already use the new exchange. The messages at the start of a connection are a kilobyte or two longer.',
      { type: 'expand', title: 'What about “quantum encryption” with light?', text: 'That is another thing. Quantum key distribution sends single particles of light over a special fibre, and notices if somebody measured them. It needs special equipment, bridges limited distances, and does not solve the question of who is at the other end. Post-quantum cryptography is software. It runs on what you have. Advertisements mix the two gladly.' },
    ),
    ...technically(
      '**The standards of August 2024.** FIPS 203 is ML-KEM, for agreeing on keys. FIPS 204 is ML-DSA, for signatures, and also rests on lattices. FIPS 205 is SLH-DSA, for signatures, and rests on nothing but hash functions. Its signatures are large and slow to make, but the trust it asks for is the smallest. **Not yet standards:** Falcon, planned as FN-DSA, and HQC, which was chosen in March 2025 as a second method for keys, with a final standard expected in 2027. Older and also approved are LMS and XMSS (SP 800-208): signatures from hashes, meant for firmware, whose signer must never use a one-time key twice. Most other proposals are still being examined. Some candidates that had reached a late round were broken on ordinary computers, which shows why the process takes years.',
      '**What it costs in bytes:**',
      { type: 'concepts', items: [
        { name: 'Agreeing on a key', body: 'X25519: 32 + 32 bytes. ML-KEM-768, which NIST recommends as the default: 1,184 + 1,088.' },
        { name: 'Signing with a curve', body: 'Ed25519: key 32, signature 64 bytes.' },
        { name: 'Signing with a lattice', body: 'ML-DSA-65: key 1,952, signature 3,309 bytes.' },
        { name: 'Signing with hashes', body: 'SLH-DSA in its smallest form: key 32, signature 7,856 bytes.' },
      ] },
      'A web connection carries several signatures: one of the server, one or more in the chain, two or three from the public logs. With 64 bytes each this never mattered. With 3,309 each it adds up to well over ten kilobytes, more than fits into the first burst of [TCP](/learn/tcp-in-depth). That is why the exchange of keys changed quickly, and certificates take longer.',
      '**Why hybrid?** The new methods have been examined for fewer years than the old ones. If a flaw is found in ML-KEM, the curve still protects against everybody without a quantum computer. The combination costs 32 bytes and a few microseconds. Not all authorities ask for it, and some prefer the new method alone. RFC 9954 describes the general construction for TLS 1.3, and RFC 10024 of August 2026 defines the group X25519MLKEM768.',
      '**The timetable.** NIST IR 8547, final since October 2026, calls RSA, Diffie-Hellman, ECDSA and EdDSA **deprecated** after 2030, whether they have 112 or 128 bits of strength, and **disallowed** after 2035. Deprecated means that they may still be used, and that whoever does so carries a risk. The most sensitive American federal systems have to be earlier, under Executive Order 14412: key exchange by the end of 2030, signatures by the end of 2031. All of this binds federal systems. Many others take it as a guide.',
      '**New corners in old systems.** Larger keys do not fit into fields that were laid out for small ones. A [[mtu|packet limit]] is exceeded, a chip lacks the memory for a signature check, a database column has 512 bytes. A middlebox drops a first message that suddenly needs two packets. Most of the work in a migration is of this kind, and has nothing to do with lattices.',
    ),
  ],
  world: [
    'A worked case with an invented company. Northwind Bakery wants to know what the subject means for its forty people, two shops and connected ovens. Someone sorts what they use:',
    { type: 'concepts', items: [
      { name: 'Unaffected', body: 'The backup, encrypted with AES-256. The password table with Argon2id. Fingerprints of files.' },
      { name: 'Comes by itself', body: 'Browsers, web shop, mail and phones. They change with updates and with the provider. The task is to install updates, and to ask the provider when.' },
      { name: 'Urgent', body: 'A line to the tax adviser over an old VPN. Pay slips and health data go through it, which have to stay secret for decades. It uses a classic exchange, and could be recorded today.' },
      { name: 'Has to be decided now', body: 'New ovens with an expected life of 15 years. They trust one signing key in hardware. The order now demands room for a second method, or an update of the first checking stage.' },
    ] },
    'The whole exercise took an afternoon. Its result was two phone calls and one sentence in a contract. For most small organisations it will be similar.',
    { type: 'examples', items: [
      { title: 'A web page today', body: 'Large providers and browsers already use X25519 together with ML-KEM. The certificates are still signed with RSA or a curve.', to: '/learn/tls-and-certificates' },
      { title: 'Firmware', body: 'A check that is burnt into a chip cannot be changed later. Here hash-based signatures fit well: large, but trusted.', to: '/learn/firmware-and-secure-boot' },
      { title: 'An electric car', body: 'It is designed today, sold for seven years and driven for fifteen more. What it trusts must last longer than any plan.', to: '/how-things-work/electric-car' },
      { title: 'A coin-cell sensor', body: 'A signature of 3 kilobytes takes a long time over a slow radio, and costs battery. Small devices will need the most care.', to: '/learn/iot-networks' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'What happens to each family: key exchange and signatures by curves or RSA fall to Shor and are replaced. AES and hashes face only Grover and stay.',
      nodes: { shor: ['Shor', 0, 0, 'matter'], kex: ['Key exchange today', 1, 0, 'logic'], sig: ['Signatures today', 1, 1, 'logic'], mlkem: ['ML-KEM', 2, 0, 'code'], mldsa: ['ML-DSA', 2, 1, 'code'], slh: ['SLH-DSA', 2, 2, 'code'], grover: ['Grover', 0, 3, 'matter'], aes: ['AES', 1, 3, 'logic'], hash: ['Hashes', 1, 2, 'logic'], hybrid: ['Hybrid', 3, 0, 'connection'] },
      links: ['shor>kex: breaks', 'shor>sig: breaks', 'kex>mlkem: replaced by', 'sig>mldsa: replaced by', 'hash>slh: built on', 'grover>aes: weakens a little', 'grover>hash', 'mlkem>hybrid'],
    }, components: [
      { id: 'shor', name: 'Shor', purpose: 'Finds hidden periods.', how: 'Needs a large quantum computer with corrected errors. None exists.', technical: 'Polynomial time for factoring and discrete logarithms. Longer keys therefore do not help.', inputs: 'A public key', outputs: 'The private one', connects: 'RSA, Diffie-Hellman, curves', topic: 'quantum-computing' },
      { id: 'grover', name: 'Grover', purpose: 'Searches faster.', how: 'The square root of the steps, one after the other.', technical: 'Hard to spread over many machines, which takes most of its power against keys.', inputs: 'A test for “found”', outputs: 'The entry', connects: 'AES, hashes', topic: 'quantum-computing' },
      { id: 'kex', name: 'Key exchange today', purpose: 'Agrees on a secret in the open.', how: 'X25519, P-256, or older groups.', inputs: 'Two public values', outputs: 'One secret', connects: 'Every secure connection', topic: 'public-key-cryptography', fails: 'What was recorded can be opened later. Replace it first.' },
      { id: 'sig', name: 'Signatures today', purpose: 'Prove origin.', how: 'RSA, ECDSA, Ed25519.', inputs: 'A fingerprint and a private key', outputs: 'A short proof', connects: 'Certificates, updates', topic: 'public-key-cryptography', fails: 'From the day such a machine exists, forgeries are possible. Old checks stay valid.' },
      { id: 'mlkem', name: 'ML-KEM', purpose: 'A new way to agree on a secret.', how: 'Almost correct sums over polynomials hide a secret.', technical: 'FIPS 203, in three sizes. NIST recommends 768 as the default.', inputs: 'A public key of 1,184 bytes', outputs: 'A box of 1,088 bytes and a secret of 32', connects: 'TLS, messengers, VPN', topic: 'post-quantum' },
      { id: 'mldsa', name: 'ML-DSA', purpose: 'The general replacement for signatures.', how: 'Also based on lattices. Quick to make and to check.', technical: 'FIPS 204.', inputs: 'A message and a private key', outputs: '2,420 to 4,627 bytes', connects: 'Certificates, software', topic: 'post-quantum' },
      { id: 'slh', name: 'SLH-DSA', purpose: 'A signature that rests on hashes only.', how: 'A huge tree of small one-time signatures.', technical: 'FIPS 205. From 7,856 to 49,856 bytes, and slow to make.', inputs: 'A message and a private key', outputs: 'A large proof', connects: 'Firmware, long-lived roots', topic: 'post-quantum' },
      { id: 'aes', name: 'AES', purpose: 'Carries the data, and stays.', how: 'It has no hidden period for Shor to find.', inputs: 'A key of 128 or 256 bits', outputs: 'Sealed data', connects: 'Everything', topic: 'symmetric-encryption' },
      { id: 'hash', name: 'Hashes', purpose: 'Stay as well.', how: 'SHA-256 and SHA-3 keep a wide margin.', inputs: 'Any data', outputs: 'A fingerprint', connects: 'SLH-DSA and all the rest', topic: 'hashing-passwords' },
      { id: 'hybrid', name: 'Hybrid', purpose: 'A bridge for the years in between.', how: 'Two secrets, one key.', inputs: 'An old and a new exchange', outputs: 'A key that holds if one of them holds', connects: 'TLS 1.3', topic: 'post-quantum' },
    ] },
  ],
  system: [
    'The new methods take the places of the old ones, and the building stays. TLS, certificates, signed updates, key services: each keeps its form. This is why agility pays off. A system that writes the name of the method beside each key and each signature can run two of them for a while, and then drop the older one.',
    'The change also travels through layers that you met earlier. A processor needs quick arithmetic on long rows of numbers, for which [vector instructions](/learn/instruction-set-architecture) are made. A boot ROM must check larger signatures with little memory. A network has to carry a longer first message. A standard, a library, a protocol, a product and a certificate programme have to be finished one after another, which explains the ten years.',
    ...simply('For yourself there is little to do: keep devices updated, and do not buy anything because the box says “quantum-safe”. Ask instead which standard is meant. A serious answer contains ML-KEM, ML-DSA or SLH-DSA.'),
    ...technically('A migration in five steps. **Inventory:** which system uses which method, from which library, for which data, until when. **Sort:** lifetime of the secret plus duration of the change. **Exchange first:** switch on hybrid key exchange wherever both sides already support it, often by an update. **Signatures next:** begin with whatever lives longest, such as roots and boot keys. **Remove:** switch the old method off, because one that is still accepted can be asked for. Measure at each step, and keep a way back.'),
  ],
  security: [
    'A small threat model. What is worth protecting: secrets with a long life, and devices with a long life. From whom: somebody who can store a great deal of traffic for years, and hopes for a machine that does not exist. What remains: nobody can prove that the new problems are hard. They have only withstood all attempts so far, just as the old ones have.',
    { type: 'concepts', items: [
      { name: '1. Keep less', body: 'What was never sent or stored cannot be opened later. This is the only protection without a doubt.' },
      { name: '2. Bring TLS and VPN up to date', body: 'Current libraries bring the hybrid exchange with them. Check that it is really used.' },
      { name: '3. Write it into orders', body: 'New hardware with a long life: which methods can it check, and can that be extended?' },
      { name: '4. Take only standards, in proven libraries', body: 'A home-made lattice is worse than a proven curve. Early code has leaked secrets through its timing, like all young code.' },
      { name: '5. Guard against going back', body: 'An attacker on the way may try to talk both sides into the older method. TLS 1.3 protects its negotiation with a seal over the whole conversation. Home-made protocols often do not.' },
    ] },
    'How do you notice whether you are protected? Browsers show the method of a connection in their developer tools, under “Security”. A record of the start of a connection in [Wireshark](/security/toolkit#wireshark) shows the group. An entry such as X25519MLKEM768 is what you are looking for.',
  ],
  takeaways: [
    'A large quantum computer would break RSA, Diffie-Hellman and elliptic curves. AES and hashes would stay.',
    'No such computer exists, and nobody knows when one will. Recordings made today can wait for it.',
    'ML-KEM, ML-DSA and SLH-DSA are standards since August 2024. FN-DSA and HQC are still on the way.',
    'Key exchange comes first, because of recordings. Signatures follow, beginning with devices that live long.',
    'Hybrid means old and new together, and it holds as long as one of them holds.',
    'The work consists of an inventory, updates and larger fields. Design systems so that methods can be exchanged.',
  ],
  check: { questions: [
    ask('pq-which', 'choice', 'Which of these would have to be replaced if a large quantum computer existed?',
      wrong('A backup encrypted with AES-256', 'Grover’s algorithm gives a small advantage at best. 256 bits have more than enough reserve.'),
      right('A certificate with an RSA-4096 key', 'Shor’s algorithm works for any length. A longer RSA key helps for a moment at most.'),
      wrong('A table of passwords hashed with Argon2id', 'Hashes have no structure that Shor could use.')),
    ask('pq-hybrid', 'concept', 'In a hybrid exchange, someone finds a serious flaw in ML-KEM that works on ordinary computers. What happens to connections made until then?',
      wrong('They are all open', 'The attacker would need the second secret too, and that one comes from the curve.'),
      wrong('Nothing at all changes', 'The protection against recordings and later quantum computers would be gone.'),
      right('They stay protected against ordinary computers, by the curve', 'That is the purpose of the combination: one of the two is enough.')),
    ask('pq-advert', 'scenario', 'A vendor offers a “military-grade quantum-proof encryption with a secret method of our own”. What do you make of it?',
      right('Not for use: no standard, no public examination', 'Open methods with years of public attempts behind them are the only ones worth trusting. Several candidates fell during such an examination.'),
      wrong('A secret method is safer, since nobody knows it', 'It gets known by looking into the product. Then its weaknesses show, and nobody has looked for them before.'),
      wrong('Good, as long as the key has more than 1,000 bits', 'Length says little about a method. ML-KEM keys are thousands of bits long for quite other reasons.')),
    ponder('pq-sort', 'practice', 'Sort these into urgent, planned and unaffected, with a reason: a messenger for doctors, the signature on yesterday’s app update, a hard disk with AES, a door lock with a life of 20 years, a public website without a login.', 'Urgent: the messenger, because health data must stay secret for decades and can be recorded now. The door lock is urgent in design: what it trusts is fixed at purchase, so it needs a way to learn a new method. Planned: the public website, which will change with its server software. It has little to hide, but its certificate will need a new signature one day. Planned too, though without hurry: the signature of the app update, since it is checked now, and the next update can carry another one. Unaffected: the disk with AES.'),
    ponder('pq-bytes', 'practice', 'A connection today carries one server signature, two signatures in the chain and two from public logs, at 64 bytes each. How many bytes are these, and how many would they be with ML-DSA-65? What follows for a slow radio link of 5 kilobits a second?', 'Today: 5 × 64 = 320 bytes. With ML-DSA-65: 5 × 3,309 = 16,545 bytes, and the public keys come on top. At 5 kilobits a second, 320 bytes take half a second and 16,545 bytes take more than 26 seconds. A small device would therefore avoid sending whole chains: it could use a shared symmetric key, keep connections open for a long time, or let a gateway do the handshake.'),
  ] },
  related: [
    { label: 'What a quantum computer would break', to: '/visualizations/quantum-threat', why: 'Seven methods, two algorithms, and a clock for secrets.' },
    { label: 'A plan for new cryptography', to: '/security/projects/quantum-migration', why: 'Inventory, order, and steps that can be undone.' },
    { label: 'The cryptography workshop', to: '/security/crypto', why: 'Today’s methods at work, to see what is being replaced.' },
    { label: 'Two keys that belong together', to: '/learn/public-key-cryptography', why: 'The problems that would no longer be hard.' },
    { label: 'TCP in depth', to: '/learn/tcp-in-depth', why: 'Why ten more kilobytes at the start of a connection matter.' },
  ],
  references: [
    cite('rfcHybridGroups', 'The hybrid groups for TLS 1.3 by name.'),
    cite('fips203', 'ML-KEM, its sizes, and the recommended default.'),
    cite('fips204', 'ML-DSA and the sizes of its signatures.'),
    cite('fips205', 'SLH-DSA, built on hash functions.'),
    cite('nistIr8547', 'The timetable: today’s public-key methods are deprecated after 2030 and disallowed after 2035.'),
    cite('nistPqcFaq', 'Why AES with 128 bits is expected to stay secure.'),
    cite('nistHqc', 'A second method for keys, on other mathematics.'),
    cite('tlsHybrid', 'How two exchanges are combined in TLS 1.3.'),
    cite('cloudflarePqc', 'A large provider describes its use of X25519 together with ML-KEM.'),
  ],
} satisfies Lesson
