import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'public-key-cryptography',
  intro: {
    what: 'Public-key cryptography uses two keys that belong together. One may be known to everybody, the other stays with its owner. What one of them does, only the other can check or undo.',
    why: 'With a single shared key, two strangers could never begin. They would have to meet first. Two keys remove that meeting, and they make something new possible: a signature that anyone can check and only one person can make.',
    problem: 'How can a lock be public, and its key secret, if both come from the same numbers? There must be a calculation that is easy in one direction and hopeless in the other.',
    where: 'At the start of every secure web connection, in software updates, bank cards, passkeys, messengers, and in the first check of a computer that starts.',
    engineer: 'You will generate key pairs, request certificates, sign releases and choose between RSA and elliptic curves. You should know what each key does, what a signature covers, and which mistakes give the private key away.',
  },
  simple: [
    { type: 'statement', text: 'Hand out a thousand open padlocks, and keep the only key at home. Anyone can lock a box for you. Nobody else can open it.' },
    'That is the first use. The padlock is your **public key**. You may print it in the newspaper. The key at home is your **private key**, and it never leaves the house. No secret has to travel, so none can be stolen on the way.',
    'The second use turns the idea round. Now you do something that **only you can do**, and everybody can see that it was you. Think of a stamp that only you own, and a public booklet that shows what your stamp looks like. If a letter carries the stamp, and it matches the booklet, then it comes from you. This is a [[digital-signature]].',
    'A digital stamp is even better than one of rubber. It is made fresh for each letter, out of the letter itself. If somebody changes a comma, the stamp no longer fits. And nobody can peel it off and put it on another letter.',
    'How can numbers do this? With a calculation like mixing paint: easy forwards, hopeless backwards. Multiply two large prime numbers, and it takes an instant. Hand somebody only the result, and ask which two they were, and they will still be busy when the sun goes out.',
    'One question stays open: whose padlock is it? If a stranger hands you a padlock and says it is mine, you lock your secrets for the stranger. That is why public keys come with a **certificate**, a note signed by somebody whom both sides trust.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Key pair', body: 'A private key, and the public key calculated from it. The way back is not practical.' },
      { name: 'Encrypt to someone', body: 'Uses the receiver’s public key. Only their private key opens it.' },
      { name: 'Sign', body: 'Uses the sender’s private key. Everybody can check with the public one.', term: 'digital-signature' },
      { name: 'Key exchange', body: 'Both sides combine their own private key with the other’s public one, and get the same secret.', term: 'diffie-hellman' },
      { name: 'Trapdoor', body: 'A hard calculation that becomes easy for whoever knows one extra number.' },
      { name: 'Security level', body: 'How many attempts the best known attack needs, written as bits. 128 bits is the usual aim today.' },
      { name: 'Certificate', body: 'A public key and a name, signed by an authority.', term: 'certificate' },
    ] },
    'Mind the difference between the two uses. **Encrypting** hides, and proves nothing about who sent it. **Signing** proves, and hides nothing. Many explanations say that a signature is “encryption with the private key”. That is roughly true for one method, RSA, and wrong for the others. Think of signing and checking as two operations of their own.',
    { type: 'table', id: 'public-key-methods' },
    'Public keys are longer than symmetric ones, because there are better attacks than trying them all. NIST gives these pairs for the same strength of 128 bits: 3,072 bits for RSA, and 256 bits for elliptic curves. For 256 bits of strength, RSA would need 15,360. That is why [[elliptic-curve|elliptic curves]] have taken over wherever keys are made anew.',
  ],
  inside: [
    '[[rsa|RSA]] can be worked through on paper. The numbers here are toys: with a modulus of 3,233 anybody finds the factors in seconds. A real one has at least 2,048 bits, which is 617 decimal digits.',
    { type: 'walk', title: 'RSA with toy numbers', diagram: {
      label: 'The owner makes two primes, a public pair of numbers and a private number. A sender locks a number with the public pair. The owner opens it with the private number.',
      nodes: { primes: ['Primes 61 and 53', 0, 0, 'matter'], n: ['n = 3233', 1, 0, 'logic'], phi: ['60 × 52 = 3120', 0, 1, 'matter'], d: ['Private: 2753', 0, 2, 'matter'], pub: ['Public: 3233, 17', 1, 1, 'connection'], sender: ['Sender: 65', 2, 1, 'machines'], cipher: ['Locked: 2790', 2, 2, 'connection'], open: ['Opened: 65', 1, 2, 'machines'] },
      links: ['primes>n', 'primes>phi', 'phi>d', 'n>pub', 'pub>sender', 'sender>cipher', 'cipher>open', 'd>open'],
      frames: [{ name: 'Never leaves the owner', from: [0, 0], to: [0, 2] }],
    }, steps: [
      { title: 'Two primes', body: 'The owner picks 61 and 53 in secret and multiplies them: 3,233. This product may be known.', technical: 'Real primes have at least 1,024 bits each, come from a good random generator, and are tested for primality.', at: ['primes', 'n'] },
      { title: 'The secret in between', body: 'From the primes the owner also gets 60 × 52 = 3,120. Whoever has only 3,233 cannot get this number without finding the primes.', technical: 'Euler’s function φ(n) = (p−1)(q−1). The standard uses the least common multiple, which works as well.', at: ['primes', 'phi'] },
      { title: 'Two exponents that cancel', body: 'The public exponent is 17. The private one is 2,753, because 17 × 2,753 = 46,801, which is 15 × 3,120 + 1. That remainder of 1 is the trick: one undoes the other.', technical: 'd = e⁻¹ mod φ(n). Real keys nearly always use e = 65537.', at: ['phi', 'd', 'pub'] },
      { title: 'Lock', body: 'The sender wants to send the number 65. They raise it to the 17th power and keep the remainder after dividing by 3,233. The result is 2,790.', technical: 'c = 65¹⁷ mod 3233 = 2790. Real messages are padded with randomness first (OAEP). Without that, equal messages would look equal.', at: ['pub', 'sender', 'cipher'] },
      { title: 'Open', body: 'The owner raises 2,790 to the power of 2,753 and takes the remainder. Out comes 65.', technical: 'm = 2790²⁷⁵³ mod 3233 = 65. By repeated squaring this takes 15 multiplications, not 2,752.', at: ['cipher', 'd', 'open'] },
      { title: 'The same thing, turned round', body: 'To sign 65, the owner uses the private number: 588. Anyone raises 588 to the 17th power and gets 65 again. It fits, so the owner made it.', technical: 'Real signatures cover a [[hash]] of the message, padded as in PSS. Signing raw numbers would allow others to combine signatures into new ones.', at: ['d', 'open', 'pub'] },
    ] },
    { type: 'code', language: 'python', title: 'The same in Python', code: `from math import gcd
from secrets import randbelow

# RSA in toy size. Real moduli have at least 2,048 bits, that is 617 decimal digits.
p, q = 61, 53
n, phi = p * q, (p - 1) * (q - 1)
e = 17
assert gcd(e, phi) == 1
d = pow(e, -1, phi)
print("public ", (n, e), " private", d)

m = 65
c = pow(m, e, n)
print("locked ", c, " opened", pow(c, d, n))
s = pow(m, d, n)
print("signed ", s, " checks", pow(s, e, n) == m, " other text", pow(s, e, n) == 66)

# Diffie-Hellman in toy size
P, G = 97, 5
a, b = 2 + randbelow(94), 2 + randbelow(94)
A, B = pow(G, a, P), pow(G, b, P)
print("public ", A, B, " shared", pow(B, a, P), pow(A, b, P))`, notes: [
      { line: 9, text: 'The private exponent. Python finds it because it knows phi, and it knows phi because it knows the primes.' },
      { line: 13, text: 'Power and remainder in one go. The full number would have 31 digits here. When a real key opens a message, it would have more digits than there are atoms.' },
      { line: 16, text: 'Prints: signed 588, checks True, other text False.' },
      { line: 22, text: 'Two different calculations, one result. With a = 36 and b = 58 the public values are 50 and 44, and both sides get 75.' },
    ] },
  ],
  deep: [
    ...simply(
      '**Agreeing on a secret aloud.** Diffie and Hellman found a way that needs no padlock. Both sides know the numbers 97 and 5. You pick a secret, say 36, and call out the remainder of 5³⁶ divided by 97. It is 50. The other side picks 58 and calls out 44. You take their 44 to the power of 36, they take your 50 to the power of 58. Both get **75**. A listener heard 97, 5, 50 and 44. With real sizes, that is not enough.',
      '**Elliptic curves** play the same game on another board. The numbers are points on a curve. You begin at a known point and hop a secret number of times. Where you end up is public. How many hops it took is the secret. On this board much shorter numbers are safe, so it is faster and saves battery.',
      'Why not use two keys for everything? It is slow, and the methods can only handle short pieces. So real systems let the slow method agree on a fresh key, and the [fast one](/learn/symmetric-encryption) carry the film.',
      { type: 'expand', title: 'What if I lose my private key?', text: 'Then boxes locked for you stay closed for ever, and you cannot sign as yourself any more. If someone **steals** it, they can sign as you until everybody has learned that the key no longer counts. Losing and leaking need different answers: a backup for the first, a way to revoke for the second. A private key used only for signing needs no backup at all. You simply make a new one and have it certified.' },
    ),
    ...technically(
      '**A curve small enough to print.** Take y² = x³ + 2x + 2, calculated modulo 17, and the point G = (5, 1). Adding G to itself gives (6, 3), then (10, 6), (3, 1), and after 19 steps you are back at the start. If somebody shows you (13, 7), how many steps was it? Here you count: 8. On a real curve there are about 2²⁵² steps, and the best known method needs roughly the square root of that, 2¹²⁶.',
      { type: 'concepts', items: [
        { name: 'X25519', body: 'Key exchange on Curve25519, whose field is counted modulo 2²⁵⁵ − 19. Public values have 32 bytes. Designed so that careless implementations have less to get wrong.' },
        { name: 'ECDSA', body: 'Signatures on curves such as P-256. Needs a fresh secret number for each signature.' },
        { name: 'Ed25519', body: 'Signatures of 64 bytes on a related curve. The secret number is derived from the key and the message, so a poor random generator does no harm at that point.' },
        { name: 'RSA-PSS and RSA-OAEP', body: 'RSA with modern padding, for signing and for encrypting. Older padding is still found in many places.' },
      ] },
      '**The number that must not repeat.** ECDSA and its ancestor DSA mix a random number into every signature. Use it twice with one key, and two equations with two unknowns lie open: anybody can calculate the private key. It needs no quantum computer, only school algebra. FIPS 186-5 therefore also allows a deterministic variant, and Ed25519 always works that way.',
      '**What gives a private key away in practice.** A generator with too little [[entropy]] at first start, so that thousands of devices share a prime. A time that depends on the bits of the key, which is a [[side-channel]]. A calculation error at the wrong moment, a [[fault-injection|fault]], which can reveal the factors of an RSA key. And, very ordinary, a file in a public repository.',
      '**Forward secrecy.** If every connection uses a fresh key pair for the exchange, the long-lived key only signs. Stealing it later opens no old recording. TLS 1.3 insists on this for a full handshake. See [TLS and certificates](/learn/tls-and-certificates).',
      '**The end of an era.** A large quantum computer would solve both problems, factoring and hopping. None exists. The replacements are already standards, and they are the subject of [another lesson](/learn/post-quantum-cryptography).',
    ),
    'How does the strength of RSA grow? The formula shows roughly what the best known method for factoring, the number field sieve, needs. It is an estimate for comparing sizes, since the constant is left out.',
    { type: 'formula', tex: 'w \\approx \\log_2 \\exp\\!\\left(1.923\\,(\\ln n)^{1/3} (\\ln\\ln n)^{2/3}\\right)', inputs: [
      { symbol: 'k', name: 'length of the RSA modulus n', unit: 'bits', min: 512, max: 16384, value: 3072, step: 256 },
    ], result: { symbol: 'w', name: 'work for the best known method', unit: 'bits', of: (v) => { const ln = v.k * Math.LN2; return (1.923 * Math.cbrt(ln) * Math.log(ln) ** (2 / 3)) / Math.LN2 } }, say: (v, w) => `About 2 to the power of ${Math.round(w)} steps for ${v.k.toLocaleString('en-GB')} bits. ${v.k < 2048 ? 'No longer accepted for new keys.' : v.k < 3072 ? 'NIST counts 2,048 bits as 112 bits of strength.' : v.k < 7680 ? 'NIST counts 3,072 bits as 128 bits of strength.' : 'Strong, and slow. An elliptic curve reaches the same with a fraction of the length.'}` },
  ],
  world: [
    'A worked case with an invented company. Northwind Bakery signs the updates of its ovens. A technician finds that some ovens refuse the newest one.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: '“Signature invalid” on 12 of 40 ovens. The file on the server had the right [fingerprint](/learn/hashing-and-passwords), and the other 28 accepted it.' },
      { name: 'What was tested', body: 'The public key inside a refusing oven was compared with that inside an accepting one. They differed. The 12 were from an older delivery, with the key of the former supplier.' },
      { name: 'What it was', body: 'Nothing was wrong with the mathematics. Two groups trusted two different keys, and nobody had written that down. The refusal was correct behaviour.' },
      { name: 'What would have helped', body: 'Room for two keys in each device, an update signed with the old key that brings the new one, and a list of which device trusts which key.' },
    ] },
    { type: 'examples', items: [
      { title: 'The lock in the address bar', body: 'An exchange with X25519 makes the key, a signature with the key of the certificate proves the name.', to: '/learn/tls-and-certificates' },
      { title: 'A passkey', body: 'Your phone holds a private key for each website. The site gets the public one, so there is no password that could be stolen from it.', to: '/how-things-work/smartphone' },
      { title: 'A computer that starts', body: 'Each stage checks the signature of the next, with a public key that sits in the hardware.', to: '/learn/firmware-and-secure-boot' },
      { title: 'A smart lock', body: 'The server asks a question that only the real lock can answer, with a private key that never leaves its chip.', to: '/how-things-work/smart-lock' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'A signature from its making to its check: the private key in a safe, the file, its fingerprint, the signature, the public key with certificate, the authority, and the checker.',
      nodes: { random: ['Random numbers', 0, 0, 'matter'], priv: ['Private key', 1, 0, 'matter'], pub: ['Public key', 2, 0, 'connection'], ca: ['Authority', 3, 0, 'logic'], file: ['File', 0, 1, 'code'], hash: ['Fingerprint', 1, 1, 'logic'], sig: ['Signature', 2, 1, 'connection'], check: ['Checker', 3, 1, 'code'] },
      links: ['random>priv', 'priv>pub: calculated', 'pub<>ca: certificate', 'file>hash', 'hash>sig', 'priv>hash', 'sig>check', 'ca>check'],
      frames: [{ name: 'The signer’s side', from: [0, 0], to: [1, 1] }],
    }, components: [
      { id: 'random', name: 'Random numbers', purpose: 'The birth of the key.', how: 'Everything rests on the fact that nobody can guess these bytes.', technical: 'Small devices are most at risk at their very first start, when little noise has been collected. Make the key later, or in a chip with its own source.', inputs: 'Physical noise', outputs: 'A private key', connects: 'Private key', topic: 'encryption-hardware' },
      { id: 'priv', name: 'Private key', purpose: 'Does what only the owner can do.', how: 'It stays in a file with narrow rights, a chip, or a guarded machine. Programs hand in a fingerprint and get a signature.', inputs: 'A fingerprint', outputs: 'A signature', connects: 'Public key', common: '32 bytes for Ed25519', topic: 'key-management', fails: 'When stolen, others can sign as the owner until the key is revoked.' },
      { id: 'pub', name: 'Public key', purpose: 'Lets everybody check.', how: 'It is calculated from the private key and is handed out freely.', technical: 'For Ed25519 32 bytes, for RSA-3072 the modulus alone has 384 bytes.', inputs: 'The private key', outputs: 'A number for the world', connects: 'Authority', topic: 'public-key-cryptography' },
      { id: 'ca', name: 'Authority', purpose: 'Says whose key this is.', how: 'It checks the name and signs name and key together.', inputs: 'A request with a public key', outputs: 'A certificate', connects: 'Public key and checker', topic: 'tls' },
      { id: 'file', name: 'File', purpose: 'What is to be proven.', how: 'It stays readable. A signature hides nothing.', inputs: 'Somebody’s work', outputs: 'Bytes', connects: 'Fingerprint', topic: 'cryptography-basics' },
      { id: 'hash', name: 'Fingerprint', purpose: 'Makes a short value out of a long file.', how: 'Only this value is signed, so a film is as quick to sign as a letter.', technical: 'If somebody found two files with the same fingerprint, one signature would fit both. This is why MD5 and SHA-1 are out.', inputs: 'A file of any size', outputs: '32 bytes', connects: 'Private key', topic: 'hashing-passwords' },
      { id: 'sig', name: 'Signature', purpose: 'Joins this file to this key.', how: 'It travels beside the file or inside it.', inputs: 'Fingerprint and private key', outputs: '64 bytes for Ed25519, 384 for RSA-3072', connects: 'Checker', topic: 'public-key-cryptography' },
      { id: 'check', name: 'Checker', purpose: 'Answers yes or no.', how: 'It calculates the fingerprint itself, and tests it against signature and public key.', technical: 'The answer must be used. Programs that call the check and ignore the result appear again and again in reviews.', inputs: 'File, signature, certificate', outputs: 'Accept or refuse', connects: 'Everything the user sees', topic: 'secure-boot' },
    ] },
  ],
  system: [
    'A system of certificates around these keys is called a public key infrastructure, or PKI. It has a root that everybody trusts, authorities below it, certificates with dates, and lists of those that no longer count. The web has one. A company can have its own for its laptops, and a maker has one for devices.',
    'Follow one download, and count the pairs of keys. The connection uses a fresh pair for the exchange. The server’s certificate has a second one, the authority a third. The program itself is signed by its maker with a fourth. If the server were taken over, the first three would be worthless, and the fourth would still protect you.',
    ...simply('What you can do today: when a page offers a file and its signature, let your system check it. Windows shows it under the properties of the file, on a page called “Digital Signatures”. It answers who made the file. It does not answer whether the maker is worth your trust.'),
    ...technically('Choose by task. New key exchange: X25519, today mostly together with ML-KEM. New signatures: Ed25519 where both sides know it, ECDSA with P-256 where hardware or browsers ask for it. RSA with 3,072 bits where old partners need it. For signing inside a small device, count the time: checking an RSA signature is quick, making one is slow, which suits firmware well.'),
  ],
  security: [
    'A small threat model. What is worth protecting: the private key, and the link between a public key and a name. From whom: whoever can read your disk or your repository, or can put their own key in place of yours. What remains: if the owner signs something harmful, the signature is still correct.',
    { type: 'concepts', items: [
      { name: '1. Make keys where they are used', body: 'Then no private key ever travels. A chip or the system’s key store is the best birthplace.' },
      { name: '2. Check the owner, not only the mathematics', body: 'A correct signature with an unknown key proves nothing. Compare the fingerprint of the key over a second way, or use certificates.' },
      { name: '3. One pair, one task', body: 'Do not sign and encrypt with the same pair, and do not use the key for tests in production.' },
      { name: '4. Plan replacement', body: 'Dates, a list of who trusts which key, and room for a successor.' },
      { name: '5. Search for leaked keys', body: 'Programs such as [Gitleaks](/security/toolkit#gitleaks) look for the headline of a key file in a project and its history. A key that was public for a minute is replaced, not hidden.' },
    ] },
    'How is misuse noticed? By logs of what was signed and when, compared with what should have been signed. By public lists of certificates, in which you find those for your own name. And by devices that report a refused signature, as the ovens did.',
    ...technically('For ECDSA, watch the randomness: collect signatures of one key and look for equal first halves, which mean a repeated secret number. For RSA, collect the public moduli of your own fleet and test them for common factors. Both tests need only public data of your own devices.'),
  ],
  takeaways: [
    'Two keys belong together. The public one locks or checks, the private one opens or signs.',
    'Encrypting hides and signing proves. Neither does the work of the other.',
    'Everything rests on calculations that are easy forwards and impractical backwards. Toy numbers show the way, not the strength.',
    'A key exchange gives two strangers a common secret, which then feeds a fast symmetric cipher.',
    '256 bits on an elliptic curve count as much as 3,072 bits of RSA.',
    'Keys are lost through poor randomness, repeated numbers and careless files, hardly ever through mathematics.',
  ],
  check: { questions: [
    ask('pk-which', 'choice', 'You want to send a contract so that only Ben can read it, and he can be sure that it is from you. Which keys do you use?',
      wrong('Your private key for both', 'Everybody has your public key, so everybody could undo what your private key did. Nothing would be hidden.'),
      right('Ben’s public key to encrypt, your private key to sign', 'Only Ben’s private key opens it, and only you can make your signature.'),
      wrong('Ben’s private key to encrypt, yours to sign', 'You do not have Ben’s private key, and you must never have it.')),
    ask('pk-listener', 'concept', 'A listener hears all four public numbers of a Diffie-Hellman exchange. What do they lack?',
      right('One of the two secret exponents', 'With either of them the shared value is one calculation away. Finding one from the public numbers is the hard problem.'),
      wrong('The prime number', 'The prime is public and the same for many people.'),
      wrong('Nothing, they only need patience', 'That is true for the toy numbers. For real sizes no known method for ordinary computers is quick enough.')),
    ask('pk-replaced', 'scenario', 'Someone replaces the public key on a download page, along with the file and its signature. Your check says “valid”. What went wrong?',
      wrong('The signature method is broken', 'It did its work: the file fits the key that you gave it.'),
      wrong('The file was too large to be signed', 'Only the fingerprint is signed, whatever the size.'),
      right('You took the key from the same place as the file', 'Whoever controls the page controls both. The key must come from somewhere else: a certificate, the system, or a comparison made earlier.')),
    ponder('pk-by-hand', 'practice', 'Do a key exchange on paper with the prime 97 and the base 5. Your secret is 6, the other’s is 20. Which numbers are public, and what is the common one?', 'You publish 5⁶ mod 97. 5² = 25, 5⁴ = 625 mod 97 = 43, so 5⁶ = 43 × 25 = 1,075 mod 97 = 8. The other publishes 5²⁰ mod 97 = 93. You calculate 93⁶ mod 97 = 22, and the other 8²⁰ mod 97 = 22. A listener has 97, 5, 8 and 93. With a prime this small they need at most 96 tries.'),
    ponder('pk-lost', 'scenario', 'A colleague pushed the private signing key of your product into a public repository, and deleted it ten minutes later. What do you do, in which order?', 'Treat it as stolen, because copies may exist and the history still holds it. Stop signing with it. Tell those responsible. Make a new pair in a protected place. Bring the new public key to the devices with an update, signed by the second key that they already trust. Revoke the certificate of the old one. Check what was signed since the push. Then remove the file from the history, which tidies up and undoes nothing. Finally add a scan that stops such a commit.'),
  ] },
  related: [
    { label: 'Sign and check', to: '/visualizations/sign-and-verify', why: 'Change the file, the key or the name, and see which check notices.' },
    { label: 'Inspect a certificate', to: '/lab/defence/inspect-certificate', why: 'Find the public key, the name and the mistake.' },
    { label: 'A tool that reads certificates', to: '/security/projects/certificate-inspector', why: 'Write one yourself.' },
    { label: 'TLS and certificates', to: '/learn/tls-and-certificates', why: 'Exchange and signature at work together.' },
    { label: 'How logic gates work', to: '/learn/how-logic-gates-work', why: 'What a chip does all day when it multiplies long numbers.' },
  ],
  references: [
    cite('rfcRsa', 'RSA with its modern padding for encryption and signatures.'),
    cite('fips186', 'The approved signature methods, among them RSA, ECDSA and Ed25519.'),
    cite('rfcX25519', 'Curve25519 and the key exchange X25519.'),
    cite('rfcEd25519', 'Ed25519, its sizes, and why it needs no random number for each signature.'),
    cite('nist80057', 'Which key lengths give the same strength.'),
    cite('pki', 'Certificates and lists of revoked ones.'),
  ],
} satisfies Lesson
