import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'tls-and-certificates',
  intro: {
    what: '[[tls|TLS]], short for Transport Layer Security, turns an ordinary connection into a private one. Before the first word of real content, both sides agree on secret keys, and the server proves its name with a [[certificate]].',
    why: 'Your packets pass through equipment that belongs to strangers. Any of them could read, change or answer them. TLS makes it unnecessary to trust the way.',
    problem: 'You and the server have never met. You need a common secret, but everything you say can be overheard. And even if you had a secret, how would you know that the other side is the bank, and not somebody who pretends to be?',
    where: 'Every web address with `https`, nearly every app, mail between servers, software updates, and many connected devices.',
    engineer: 'A large share of all outages of websites comes from certificates: expired, for the wrong name, or sent without the rest of the chain. If you can read a certificate and a handshake, you can find these faults in a minute.',
  },
  simple: [
    { type: 'statement', text: 'Two strangers stand in a crowded square. They want to agree on a secret number, and they have to do it aloud.' },
    'It sounds impossible, and it works with paint. Both agree, loudly, on a common colour: yellow. Each then picks a secret colour at home and mixes it into the yellow. They hold up the two mixtures for everybody to see. Now each takes the **other’s mixture** and adds **their own** secret colour. Both end up with the same three colours in the pot, and so with the same shade. Those who watched saw yellow and two mixtures. To get the final colour they would have to unmix paint.',
    'TLS does this with numbers. There is a calculation that is easy forwards and practically impossible backwards, just like mixing.',
    'But there is a gap. You now share a secret with **somebody**. Who is it? That is what the certificate is for. It works like a passport: it holds a name and something that only the owner can do, and it is stamped by an office that both sides know. Your browser and your phone bring along a list of such offices: a few dozen organisations with a hundred or more root certificates.',
    'So a TLS connection promises three things. Nobody on the way can **read** it. Nobody can **change** it without being noticed. And the server really has the **name** that you typed. It does not promise that the people behind this name are honest.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Symmetric encryption', body: 'One key locks and unlocks. Very fast, so it does the bulk of the work. The difficulty: both sides need the same key.' },
      { name: 'Asymmetric encryption', body: 'Two keys that belong together. The public one may be known to all, the private one never leaves its owner. Slow, so it is used only for a few small things.' },
      { name: 'Hash', body: 'A fingerprint of any length of data. Change one letter and the fingerprint is completely different.', term: 'hash' },
      { name: 'Digital signature', body: 'Made with the private key, checked with the public one. It proves who signed, and that not one bit has changed since.', term: 'digital-signature' },
      { name: 'Certificate', body: 'A public key together with a name, signed by somebody else.', term: 'certificate' },
      { name: 'Certificate authority', body: 'An organisation that checks who controls a name and then signs. CA for short.', term: 'certificate-authority' },
      { name: 'Session key', body: 'A key for this one connection. It is thrown away afterwards.' },
      { name: 'Handshake', body: 'The first messages, in which all of this is arranged.' },
    ] },
    'Each of the three kinds of cryptography has one job here. Asymmetric methods agree on a secret and prove a name. Hashes make sure that both sides saw the same conversation. Symmetric encryption then carries the data. The result is called **HTTPS** when the data is [[http|HTTP]].',
  ],
  inside: [
    'Follow the opening of a connection to `shop.example`. All names and values are invented. The version is TLS 1.3, which needs one trip there and back.',
    { type: 'walk', title: 'One round trip to a private connection', diagram: {
      label: 'A browser with its list of trusted roots, a listener on the way, the server with its private key, and the chain of certificates from server to intermediate to root.',
      nodes: { browser: ['Browser', 0, 0, 'machines'], way: ['Everybody on the way', 1, 0, 'connection'], server: ['shop.example', 2, 0, 'code'], store: ['Trusted roots', 0, 1, 'logic'], chain: ['Certificate chain', 1, 1, 'logic'], priv: ['Private key', 2, 1, 'matter'], keys: ['Session keys', 0, 2, 'logic'], keys2: ['Session keys', 2, 2, 'logic'] },
      links: ['browser<>way', 'way<>server', 'store>browser', 'server>chain', 'priv>server', 'keys2>keys: never sent'],
    }, steps: [
      { title: 'Hello, and half a secret', body: 'The browser says which methods it knows, which name it is looking for, and holds up its mixture: a public number, calculated from a secret one that it has just made up.', technical: 'ClientHello: a random value, the cipher suites, supported groups, a key share for [[diffie-hellman]], the server name (SNI) and the wanted application protocol (ALPN). Everything here is still in the clear, unless Encrypted Client Hello is in use.', at: ['browser', 'way', 'server'] },
      { title: 'Hello back, and the other half', body: 'The server picks a method and holds up its own mixture. From this moment both can work out the same secret. Everything that follows is encrypted.', technical: 'ServerHello carries the chosen suite and the server’s key share. Both sides feed the shared secret and a hash of the conversation into a key derivation function and get handshake keys.', at: ['server', 'way', 'browser', 'keys', 'keys2'] },
      { title: 'The passport', body: 'The server sends its certificate, and those of the office that signed it.', technical: 'Certificate: the server’s own certificate first, then the intermediates. The root is not needed, because the browser has it already. In TLS 1.3 this message is encrypted, in 1.2 it was readable.', at: ['server', 'chain', 'browser'] },
      { title: 'Proof that it is not a copy', body: 'Anybody can copy a certificate, since it is public. So the server signs the conversation up to here with its private key. Only the owner can do that.', technical: 'CertificateVerify: a signature over the hash of all messages so far. An old signature cannot be replayed, because the browser’s random value is part of the hash.', at: ['priv', 'server', 'browser'] },
      { title: 'The browser checks', body: 'Does the name fit? Is today within the dates? Does the chain end at an office on my list? Is the signature right? One “no” and there is a warning instead of a page.', technical: 'Path validation as in RFC 5280: signatures, validity period, name constraints, basic constraints, key usage, and the subject alternative name against the host name. Browsers also ask for proof that the certificate is in public logs.', at: ['browser', 'store', 'chain'] },
      { title: 'Finished, and off it goes', body: 'Both send a checksum of the whole conversation. If somebody had changed a single word of it, the sums would differ. The browser sends its request right along with this message.', technical: 'Finished: a keyed hash of the transcript. It is what protects the hello messages, which were sent in the clear. Application keys are then derived anew.', at: ['browser', 'way', 'server', 'keys', 'keys2'] },
    ] },
    { type: 'mermaid', label: 'Sequence of the TLS 1.3 handshake between browser and server, with a mark where encryption begins.', caption: 'Compared with TLS 1.2, one round trip is saved because the browser guesses the method and sends its half at once.', code: `sequenceDiagram
  participant B as Browser
  participant S as shop.example
  B->>S: ClientHello, key share, name
  S->>B: ServerHello, key share
  Note over B,S: from here on encrypted
  S->>B: Certificate
  S->>B: Signature over the conversation
  S->>B: Finished
  B->>S: Finished
  B->>S: GET / HTTP
  S->>B: The page` },
  ],
  deep: [
    ...simply(
      'Who signs the offices? They sign themselves. A **root** certificate is trusted because it is on the list in your device, and for no other reason. Roots are so valuable that they are kept offline, in guarded rooms. They sign a few **intermediate** certificates, and these sign those of the websites. The path from the website up to the root is the **chain of trust**.',
      'How does an office know that you own `shop.example`? For the simplest kind, it sets you a small task: put this file on your website, or this record into your [[dns|name server]]. If it can then see the result from several places in the world, you control the name. A program does all of it, without a person. That is why such certificates cost nothing today. It also shows how little they say: you control the name. Nobody asked whether you are nice.',
      'What if the key is stolen? The certificate can be **revoked**. The office publishes a list of invalid ones, and browsers get to know it in one way or another. Because this never worked perfectly, certificates also have short lives. Many last ninety days, and the trend is towards less.',
      'And what if somebody recorded your traffic for a year and then stole the server’s key? With TLS 1.3 it is of no use. The key only signs. The secret for each connection came from fresh numbers that no longer exist. This is called [[forward-secrecy|forward secrecy]].',
    ),
    ...technically(
      '**The key exchange in small numbers.** Public: the prime 23 and the base 5. The browser picks 6 and sends 5⁶ mod 23 = 8. The server picks 15 and sends 5¹⁵ mod 23 = 19. The browser calculates 19⁶ mod 23 = 2, and the server 8¹⁵ mod 23 = 2. A listener sees 23, 5, 8 and 19. With a prime of this size they can try all exponents. Real groups are so large that nobody can. Elliptic curves such as X25519 have public values of only 32 bytes. Most browsers now combine X25519 with a second method, ML-KEM-768, which a future quantum computer should not be able to break either. The two values together are about 1,200 bytes long.',
      '**What each version costs.** A new connection over [[tcp|TCP]] needs one round trip for TCP, one for TLS 1.3 or two for TLS 1.2, and one for the request:',
      { type: 'formula', tex: 't = (2 + n)\\,RTT', inputs: [
        { symbol: 'n', name: 'round trips of the TLS handshake', unit: '', min: 0, max: 2, value: 1, step: 1 },
        { symbol: 'RTT', name: 'round trip to the server', unit: 's', min: 0.005, max: 0.3, value: 0.12, log: true },
      ], result: { symbol: 't', name: 'time to the first byte of the answer', unit: 's', of: (v) => (2 + v.n) * v.RTT }, say: (v, t) => `${Math.round(t * 1000)} ms before anything arrives. ${v.n === 2 ? 'This is TLS 1.2.' : v.n === 1 ? `This is TLS 1.3. The older version would need ${Math.round(4 * v.RTT * 1000)} ms.` : 'This is TLS 1.3 with early data on a resumed connection. Early data can be replayed, so only harmless requests belong in it.'}` },
      '**TLS 1.2 is still in use** and safe if it is set up well, with ECDHE for the key exchange and an authenticated cipher. TLS 1.0, 1.1 and all versions of SSL are not. TLS 1.3 removed the choices that had gone wrong: exchange by RSA encryption, old ciphers, compression. Every full handshake now has forward secrecy. Only early data, and resumption with an old key alone, do without it.',
      '**Revocation.** A CA publishes a certificate revocation list (CRL), and may answer single questions over the Online Certificate Status Protocol (OCSP). The answer is good, revoked or unknown. Asking tells the CA which site you visit, so a server can attach a fresh, signed answer itself, called stapling. The largest free CA now relies on lists alone. Clients differ in how strictly they treat a missing answer.',
      '**Certificate transparency.** Every publicly trusted certificate is written into public logs that can only grow. The certificate carries receipts from them. The owner of a domain can watch the logs and notice a certificate that they never asked for. It does not prevent a mistake, it makes it visible.',
      '**Mutual TLS.** The server may also ask the client for a certificate. This is common between services inside a company and for devices without a keyboard, where a private key in the device replaces a password.',
      { type: 'code', language: 'text', title: 'A certificate, shortened and invented', code: 'Version: 3\nSerial Number: 04:9a:77:...\nIssuer: C=XX, O=Example Trust, CN=Example Intermediate 1\nNot Before: Jan 10 00:00:00 2027 GMT\nNot After : Apr 10 00:00:00 2027 GMT\nSubject: CN=shop.example\nPublic Key: id-ecPublicKey, 256 bit\nX509v3 Subject Alternative Name:\n    DNS:shop.example, DNS:www.shop.example\nX509v3 Basic Constraints: critical\n    CA:FALSE\nSignature Algorithm: ecdsa-with-SHA384', notes: [
        { line: 3, text: 'Who signed. This name leads to the next certificate in the chain.' },
        { line: 5, text: 'After this moment every browser refuses it. Watch this date with a program, not with a calendar in somebody’s head.' },
        { line: 9, text: 'The names that count. Browsers compare the address bar with this list and ignore the subject.' },
        { line: 11, text: 'This certificate may not sign others. Only one marked CA:TRUE may. Without this check, every website owner could act as an authority.' },
      ] },
    ),
  ],
  world: [
    'Here is a fault that happens somewhere every day. A colleague says: “Our new page works in my browser, but our app says that the connection is not secure.”',
    { type: 'concepts', items: [
      { name: 'What you know', body: 'Name, date and page are fine, or the browser would complain too. So the difference lies in what each program already has.' },
      { name: 'What you test', body: 'Ask the server what it sends: `openssl s_client -connect shop.example:443 -servername shop.example`. It lists the chain, and it only looks. The answer shows one certificate, the server’s own, and “unable to get local issuer certificate”.' },
      { name: 'What it was', body: 'The intermediate certificate is missing in the server’s settings. The browser had seen it on another site and kept it, or fetched it by itself. The app did neither. After the file with the whole chain was configured, both worked.' },
    ] },
    { type: 'examples', items: [
      { title: 'A page that will not open on an old device', body: 'The clock is wrong after the battery was empty, so every certificate seems to be from the future. Or its list of roots is ten years old and lacks the one in use.', to: '/how-things-work/smart-tv' },
      { title: 'Two companies, one connection', body: 'A partner’s service accepts requests only from clients with a certificate that it issued itself. Stolen passwords are of no use here.', to: '/how-things-work/rack-server' },
      { title: 'A lock on the door', body: 'A connected device checks the certificate of its cloud before it obeys. If it skipped the check, anybody on the same network could give the orders.', to: '/how-things-work/smart-lock' },
      { title: 'Office computers', body: 'Some companies install a root of their own on their computers, so that a gateway can open and inspect encrypted traffic. On such a computer, “encrypted” means as far as the gateway. It should be announced to those who use it.' },
    ] },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The chain from root to intermediate to server certificate, with the authority, the public logs, the client’s trust store and the server’s private key.',
      nodes: { root: ['Root certificate', 1, 0, 'logic'], store: ['Trust store', 0, 0, 'machines'], inter: ['Intermediate', 1, 1, 'logic'], log: ['Public logs', 2, 1, 'connection'], leaf: ['Server certificate', 1, 2, 'logic'], priv: ['Private key', 2, 2, 'matter'], check: ['Browser’s check', 0, 2, 'code'], rev: ['Revocation lists', 0, 1, 'connection'] },
      links: ['root>store: is on the list', 'root>inter: signs', 'inter>leaf: signs', 'inter>log: reports', 'leaf>check', 'rev>check', 'priv<>leaf: belong together', 'inter>rev'],
    }, components: [
      { id: 'root', name: 'Root certificate', purpose: 'The beginning of all trust.', how: 'It signs itself. Its private key is kept offline and is used a few times a year.', technical: 'Usually valid for ten to twenty-five years. Removing one from the trust stores is the hardest sanction there is, and has been used.', inputs: 'An audit by those who keep the lists', outputs: 'Signatures on intermediates', connects: 'Trust stores', common: 'On the order of a hundred in each store', topic: 'tls' },
      { id: 'store', name: 'Trust store', purpose: 'Says whom this device believes.', how: 'A file or database with root certificates. It comes with the system or the browser and is updated with it.', inputs: 'Updates', outputs: 'Yes or no to a chain', connects: 'Browser and apps', topic: 'device-identity' },
      { id: 'inter', name: 'Intermediate', purpose: 'Does the daily signing, so that the root can stay locked away.', how: 'If it is ever misused, only this one is withdrawn.', technical: 'Must be marked as a CA in its basic constraints. The server has to send it.', inputs: 'Checked requests', outputs: 'Signed certificates', connects: 'Root and server certificate', topic: 'tls' },
      { id: 'leaf', name: 'Server certificate', purpose: 'Joins a name to a public key.', how: 'It is sent to every visitor. There is nothing secret in it.', inputs: 'Name, key, dates', outputs: 'A claim that can be checked', connects: 'Intermediate and private key', common: 'Valid for weeks to months', topic: 'tls', fails: 'When it expires, every visitor sees a warning at the same second.' },
      { id: 'priv', name: 'Private key', purpose: 'Proves that this server is the owner.', how: 'It signs each handshake and never leaves the machine.', technical: 'Keep it readable for one account only, or in a hardware module. A fresh key at each renewal limits the damage of a leak.', inputs: 'A hash of the conversation', outputs: 'A signature', connects: 'The server program', topic: 'hsm' },
      { id: 'check', name: 'Browser’s check', purpose: 'Decides between a page and a warning.', how: 'Name, dates, chain, signatures, logs. All must fit.', inputs: 'Certificates and today’s date', outputs: 'Go on, or stop', connects: 'Trust store and server', topic: 'tls' },
      { id: 'log', name: 'Public logs', purpose: 'Make every certificate visible to everybody.', how: 'Append only. Nobody can take an entry back unnoticed.', inputs: 'New certificates', outputs: 'Receipts, and a public list', connects: 'Authorities and domain owners', topic: 'tls' },
      { id: 'rev', name: 'Revocation lists', purpose: 'Name the certificates that must no longer be believed.', how: 'Published by the authority, collected by browsers.', inputs: 'Reports of stolen keys', outputs: 'Serial numbers', connects: 'Authority and browser', topic: 'tls' },
    ] },
  ],
  system: [
    'TLS sits between two layers. Below it is a transport that delivers bytes in order. Above it is any application, which writes as if nothing were in between. So the same TLS protects a page, a mail and a message from a light bulb. [[quic|QUIC]] takes the handshake of TLS 1.3 into itself and saves another round trip.',
    'It relies on more than mathematics. The clock of your device must be right. Its random numbers must be random, which on a small [[microcontroller]] takes a special circuit. The list of roots must come from somewhere honest, which is the task of the signed updates of your system. And the private key must be kept, which is where a [[tpm|security chip]] helps.',
    'What it does not hide: that you talk to this address, when, how much, and in most cases the name of the site, because the browser’s first message carries it in the clear. A newer extension, Encrypted Client Hello, closes that last gap where both sides support it.',
  ],
  security: [
    'Most trouble with TLS is no attack on the mathematics. It is a check that somebody left out.',
    { type: 'concepts', items: [
      { name: 'Never click it away', body: 'A warning means that this proof has failed. On a site that worked yesterday, wait or call. The harmless cause and the harmful one look the same.' },
      { name: 'Never switch the check off', body: 'A setting such as “ignore certificate errors” turns a program into one that talks privately with anybody. Fix the certificate, or add your own authority.' },
      { name: 'Renew by program', body: 'Notice it: a monitor warns two weeks ahead. Limit it: short lives. Prevent it: automatic renewal over the ACME protocol.' },
      { name: 'Say who may sign for you', body: 'A CAA record in the DNS names the authorities that may issue for your domain. Watch the public logs for the rest.' },
      { name: 'Keep private keys private', body: 'Not in a chat, not in a repository, not in a firmware image that anybody can download. If one gets out, revoke and replace it the same day.' },
    ] },
    ...technically('Send `Strict-Transport-Security`, so that browsers never try the unencrypted address again. It stops somebody on the way from quietly keeping a visitor on HTTP. Use it with care: a mistake then locks visitors out for as long as the header said.'),
  ],
  takeaways: [
    'TLS promises privacy, integrity and the right name. It says nothing about honesty.',
    'Both sides mix public values with fresh secrets and reach the same key, which is never sent.',
    'A certificate joins a name to a public key. The signature over the conversation proves that the server owns the private one.',
    'Trust runs from the server’s certificate over an intermediate to a root in your device.',
    'TLS 1.3 needs one round trip, encrypts the certificate, and gives every full handshake forward secrecy.',
    'Most faults are dates, names and missing intermediates. All three can be seen by looking.',
  ],
  check: { questions: [
    ask('copy', 'concept', 'A certificate is public. Why can nobody copy it and pretend to be the shop?',
      wrong('Because certificates are encrypted for each visitor', 'The content is the same for everybody, and is even published in logs.'),
      right('Because the server must also sign the conversation with the private key', 'The certificate says which public key belongs to the name. Without the matching private key, no valid signature can be made.'),
      wrong('Because the authority is asked at each connection', 'The authority is not part of the handshake. It may be offline.')),
    ask('padlock', 'choice', 'A page at `my-bank-login.example` shows no warning. What do you know?',
      wrong('That it belongs to your bank', 'Whoever registered this name gets a certificate for exactly this name.'),
      right('That nobody on the way can read along, and that the site controls this name', 'That is all that was checked. Whether the name is the right one, you have to see yourself.'),
      wrong('That the site has been checked for fraud', 'No authority examines the content of a website.')),
    ask('forward', 'concept', 'Someone recorded encrypted traffic and later steals the server’s private key. With TLS 1.3, what can they read?',
      right('Nothing of the recording', 'The key only signs. Each session key came from fresh secrets that were deleted.'),
      wrong('Everything, since the key decrypts the session keys', 'That was true for the old exchange by RSA encryption, which TLS 1.3 removed.'),
      wrong('Only the pages without a password', 'The content plays no role in it.')),
    ask('expired', 'scenario', 'On Monday at 01:00 all visitors get a warning. Nothing was changed on the weekend. What do you look at first?',
      wrong('The list of ciphers', 'It does not change by itself at one o’clock.'),
      wrong('The router in front of the server', 'A network fault gives no certificate warning.'),
      right('The end date of the certificate', 'It ends at a precise second and for everybody at once. The automatic renewal must have failed some time before.')),
    ponder('home', 'practice', 'Open any page that you use, click on the symbol beside the address, and find its certificate. Which names, dates and authorities do you see?', 'You will find the name that you typed in the list of alternative names, often with many others that share the certificate. The dates usually lie weeks to months apart. The chain has two or three steps: the site, an intermediate and a root. If you find a root with the name of your company or of a security program, traffic on this computer is opened and inspected by it. That is worth knowing.'),
    ponder('order', 'concept', 'Why does TLS use slow asymmetric methods at all, if symmetric encryption is so much faster?', 'Because symmetric encryption needs a key that both sides already have, and two strangers have none. The asymmetric methods solve exactly this and nothing more: one agrees on a secret in public, one proves the owner of a name. Both handle only a few dozen bytes. After that, all data goes through the fast symmetric cipher, so the slow part costs a fraction of a millisecond once and not for each packet.'),
  ] },
  related: [
    { label: 'A handshake in public', to: '/visualizations/tls-handshake', why: 'Each message, with invented keys.' },
    { label: 'Check a TLS handshake', to: '/lab/internet/tls-exchange', why: 'Break the certificate in four ways.' },
    { label: 'HTTP and the web', to: '/learn/http-and-the-web', why: 'What travels inside.' },
    { label: 'Designing secure hardware', to: '/learn/designing-secure-hardware', why: 'Where a device keeps its private key.' },
    { label: 'VPNs and tunnels', to: '/learn/vpn-and-tunnels', why: 'The same cryptography, for whole networks.' },
  ],
  references: [
    cite('tls', 'The messages of TLS 1.3, what is encrypted, early data and its risk.'),
    cite('pki', 'Fields of a certificate and the rules for checking a chain.'),
    cite('ocsp', 'The three answers good, revoked and unknown.'),
    cite('certTransparency', 'Public logs for certificates.'),
    cite('letsEncrypt', 'How control of a name is proved, and how revocation is published.'),
    cite('nistTls', 'Recommended settings, and what forward secrecy means.'),
    cite('cloudflare2026', 'How many connections already use a key exchange that is meant to resist quantum computers.'),
  ],
} satisfies Lesson
