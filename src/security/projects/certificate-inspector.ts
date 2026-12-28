import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'certificate-inspector',
  objective: 'Write a program that opens a certificate byte by byte, says for whom it is, until when and signed by whom, and complains in plain words when something is wrong.',
  prerequisites: [need('TLS and certificates', '/learn/tls-and-certificates'), need('Two keys that belong together', '/learn/public-key-cryptography'), need('Lab: inspect a certificate', '/lab/defence/inspect-certificate'), need('Lab: check a TLS handshake', '/lab/internet/tls-exchange')],
  setup: ['Python 3, and nothing else. The parts of a certificate are read by your own program.', 'An empty folder with `make_certificates.py`, `inspect_certificate.py` and `test_inspector.py`.', 'A browser, if you want to read a real certificate at the end.'],
  safety: 'A certificate is public, and there is no private key anywhere in this project. The practice certificates are not signed, so no browser will accept them. That is intended.',
  requirements: ['The program reads both usual forms: text with a frame of dashes, and plain bytes.', 'Names are compared as a browser does, with the rule for the star.', 'It says what it did not check, above all the signature.', 'Damaged files lead to an error, and never to a guess.'],
  architecture: {
    label: 'One program writes five practice certificates. The other one opens them, and compares them with a name and a date.',
    nodes: { make: ['make_certificates.py', 0, 0, 'code'], five: ['Five files', 1, 0, 'machines'], real: ['A certificate from your browser', 0, 1, 'machines'], parse: ['Read tag, length, value', 1, 1, 'code'], judge: ['Rules in plain words', 2, 1, 'logic'], ask: ['Name and date', 2, 0, 'connection'] },
    links: ['make>five', 'five>parse', 'real>parse', 'parse>judge', 'ask>judge'],
  },
  steps: [
    { title: 'Learn the grammar', text: 'A certificate is written in DER. Everything in it has the same form: a byte for the kind, the length, the content. The content can again be such a piece. `30` opens a list, `06` is the number of a thing from a worldwide directory, `0C` is text, `17` is a date. With this rule alone you can walk through any certificate.' },
    { title: 'Write five certificates', text: 'One is in order. The other four have one or two faults each. Read the comment at the top: no key is made, and where a signature belongs there are zeros.', code: source('make_certificates.py', `"""Writes five invented certificates to practise on. No key is made, and nothing is signed:
where the signature belongs there are zeros, and the public key is a number printed in every textbook."""
import base64
from datetime import datetime, timezone

POINT = bytes.fromhex("046B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296"
                      "4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5")   # the starting point of curve P-256


def tlv(tag, *parts):
    """Tag, length, value: the whole grammar of DER."""
    value = b"".join(parts)
    n = len(value)
    size = bytes([n]) if n < 128 else bytes([0x80 + (n.bit_length() + 7) // 8]) + n.to_bytes((n.bit_length() + 7) // 8, "big")
    return bytes([tag]) + size + value


def oid(dotted):
    first, second, *rest = map(int, dotted.split("."))
    out = [first * 40 + second]
    for n in rest:
        piece = [n & 127]
        while n := n >> 7:
            piece.append(n & 127 | 128)
        out += reversed(piece)
    return tlv(6, bytes(out))


seq = lambda *parts: tlv(0x30, *parts)
name = lambda text: seq(tlv(0x31, seq(oid("2.5.4.3"), tlv(0x0C, text.encode()))))
moment = lambda y, m, d: tlv(0x17, datetime(y, m, d, tzinfo=timezone.utc).strftime("%y%m%d%H%M%SZ").encode())
SHA256, SHA1 = seq(oid("1.2.840.10045.4.3.2")), seq(oid("1.2.840.10045.4.1"))


def certificate(number, subject, issuer, start, end, names, algorithm=SHA256):
    key = seq(seq(oid("1.2.840.10045.2.1"), oid("1.2.840.10045.3.1.7")), tlv(3, b"\\0", POINT))
    more = []
    if names:
        more.append(seq(oid("2.5.29.17"), tlv(4, seq(*[tlv(0x82, n.encode()) for n in names]))))
    more.append(seq(oid("2.5.29.19"), tlv(1, b"\\xff"), tlv(4, seq())))
    body = seq(tlv(0xA0, tlv(2, b"\\2")), tlv(2, bytes([number])), algorithm, name(issuer), seq(moment(*start), moment(*end)), name(subject), key, tlv(0xA3, seq(*more)))
    return seq(body, algorithm, tlv(3, bytes(65)))


CA, SITE = "Northwind Practice Authority", "shop.northwind.example"
FILES = {
    "good": certificate(1, SITE, CA, (2026, 2, 1), (2026, 5, 1), [SITE, "*.shop.northwind.example"]),
    "expired": certificate(2, SITE, CA, (2025, 11, 1), (2026, 1, 30), [SITE]),
    "other-name": certificate(3, "mail.northwind.example", CA, (2026, 2, 1), (2026, 5, 1), ["mail.northwind.example"]),
    "own-word": certificate(4, SITE, SITE, (2026, 1, 1), (2036, 1, 1), [SITE]),
    "old-habits": certificate(5, SITE, CA, (2026, 2, 1), (2026, 5, 1), [], SHA1),
}
for title, der in FILES.items():
    text = base64.encodebytes(der).decode()
    with open(title + ".pem", "w", newline="\\n") as f:
        f.write("-----BEGIN CERTIFICATE-----\\n" + text + "-----END CERTIFICATE-----\\n")
print(len(FILES), "certificates written")`, [
      ['def tlv(tag, *parts)', 'Up to 127 the length needs one byte. For more, the first byte says how many bytes the length has.'],
      ['while n := n >> 7', 'Seven bits in each byte, and the eighth says that another one follows.'],
      ['oid("2.5.29.17")', 'The number for the list of names. These names count, and not the one in the subject.'],
      ['tlv(3, bytes(65))', 'Here the authority would sign. Zeros are no signature, and everybody can see it.'],
    ]) },
    { title: 'Write the inspector', text: 'The first part takes the certificate apart. The second part, `complaints`, is a list of sentences with a condition in front of each.', code: source('inspect_certificate.py', `"""Reads a certificate and complains in plain words.
python inspect_certificate.py FILE [--host NAME] [--today 2026-03-02]"""
import argparse
import base64
import hashlib
import ipaddress
import re
from datetime import datetime, timezone

NAMES = {
    "1.2.840.113549.1.1.5": "RSA with SHA-1", "1.2.840.113549.1.1.11": "RSA with SHA-256", "1.2.840.113549.1.1.12": "RSA with SHA-384", "1.2.840.113549.1.1.4": "RSA with MD5",
    "1.2.840.10045.4.1": "ECDSA with SHA-1", "1.2.840.10045.4.3.2": "ECDSA with SHA-256", "1.2.840.10045.4.3.3": "ECDSA with SHA-384", "1.3.101.112": "Ed25519",
    "1.2.840.113549.1.1.1": "RSA", "1.2.840.10045.2.1": "elliptic curve", "1.2.840.10045.3.1.7": "P-256", "1.3.132.0.34": "P-384",
}


def items(data):
    """Splits DER into (tag, value) pairs, and refuses what does not fit."""
    out, at = [], 0
    while at < len(data):
        tag, n = data[at], data[at + 1]
        at += 2
        if n & 0x80:
            more = n & 0x7F
            n, at = int.from_bytes(data[at:at + more], "big"), at + more
        if at + n > len(data):
            raise ValueError("a length points past the end")
        out.append((tag, data[at:at + n]))
        at += n
    return out


def dotted(raw):
    out, n = [min(raw[0] // 40, 2)], 0
    out.append(raw[0] - 40 * out[0])
    for byte in raw[1:]:
        n = n << 7 | byte & 127
        if byte < 128:
            out.append(n)
            n = 0
    return ".".join(map(str, out))


def common_name(raw):
    for _, group in items(raw):
        for _, pair in items(group):
            (_, kind), (_, value) = items(pair)
            if dotted(kind) == "2.5.4.3":
                return value.decode("utf-8", "replace")
    return "(no common name)"


def moment(tag, raw):
    return datetime.strptime(raw.decode(), "%y%m%d%H%M%SZ" if tag == 0x17 else "%Y%m%d%H%M%SZ").replace(tzinfo=timezone.utc)


def parse(der):
    (_, whole), = items(der)
    (_, body), (_, algorithm), _ = items(whole)
    part = items(body)
    if part[0][0] == 0xA0:                       # the version, which very old certificates leave out
        part = part[1:]
    _, _, (_, issuer), (_, valid), (_, subject), (_, key), *rest = part
    kind, bits = items(key)
    kinds = items(kind[1])
    what = NAMES.get(dotted(kinds[0][1]), "unknown kind")
    if what == "RSA":
        modulus = items(items(bits[1][1:])[0][1])[0][1]
        what += f", {int.from_bytes(modulus, 'big').bit_length()} bits"
    elif len(kinds) > 1 and kinds[1][0] == 6:
        what += " " + NAMES.get(dotted(kinds[1][1]), dotted(kinds[1][1]))
    hosts, authority = [], False
    for tag, value in rest:
        for _, extension in items(items(value)[0][1]) if tag == 0xA3 else []:
            (_, kind), *_, (_, content) = items(extension)
            if dotted(kind) == "2.5.29.17":
                hosts = [v.decode() if t == 0x82 else str(ipaddress.ip_address(v)) for t, v in items(items(content)[0][1]) if t in (0x82, 0x87)]
            if dotted(kind) == "2.5.29.19":
                authority = items(items(content)[0][1])[:1] == [(1, b"\\xff")]
    start, end = (moment(*x) for x in items(valid))
    code = dotted(items(algorithm)[0][1])
    return {"subject": common_name(subject), "issuer": common_name(issuer), "own": subject == issuer, "from": start, "until": end, "key": what,
            "signed with": NAMES.get(code, code), "hosts": hosts, "authority": authority, "fingerprint": hashlib.sha256(der).hexdigest()}


def fits(host, pattern):
    """A star stands for exactly one part, at the very front."""
    host, pattern = host.lower().rstrip("."), pattern.lower()
    return host == pattern or (pattern.startswith("*.") and "." in host and host.split(".", 1)[1] == pattern[2:])


LIMITS = [(datetime(2029, 3, 15), 47), (datetime(2027, 3, 15), 100), (datetime(2026, 3, 15), 200)]


def longest(start):
    """How many days a public authority may give, by the date of issue. Before March 2026 it was 398."""
    return next((days for since, days in LIMITS if start.replace(tzinfo=None) >= since), 398)


def complaints(c, today, host=None):
    if today < c["from"]:
        yield f"not valid before {c['from']:%d %B %Y}"
    if today > c["until"]:
        yield f"expired {(today - c['until']).days} days ago"
    elif (c["until"] - today).days < 21:
        yield f"expires in {(c['until'] - today).days} days"
    if not c["hosts"]:
        yield "lists no names. Browsers ignore the common name, so it fits no website"
    elif host and not any(fits(host, p) for p in c["hosts"]):
        yield f"not for {host}, only for {', '.join(c['hosts'])}"
    if c["own"] and not c["authority"]:
        yield "vouches for itself: no authority has checked it"
    if re.search("SHA-1|MD5", c["signed with"]):
        yield f"signed with {c['signed with'].split()[-1]}, which can no longer be trusted"
    if (bits := re.search(r"RSA, (\\d+) bits", c["key"])) and int(bits[1]) < 2048:
        yield f"RSA key of only {bits[1]} bits"
    days = (c["until"] - c["from"]).days
    if days > longest(c["from"]) and not c["authority"]:
        yield f"runs for {days} days. A public authority may give {longest(c['from'])} at that date"


def load(path):
    data = open(path, "rb").read()
    found = re.search(rb"-----BEGIN CERTIFICATE-----(.+?)-----END CERTIFICATE-----", data, re.S)
    return base64.b64decode(found[1]) if found else data


if __name__ == "__main__":
    ask = argparse.ArgumentParser()
    ask.add_argument("file")
    ask.add_argument("--host")
    ask.add_argument("--today", type=lambda t: datetime.fromisoformat(t).replace(tzinfo=timezone.utc), default=datetime.now(timezone.utc))
    a = ask.parse_args()
    c = parse(load(a.file))
    print(f"for       {c['subject']}\\nnames     {', '.join(c['hosts']) or 'none'}\\nsigned by {c['issuer']} ({c['signed with']})")
    print(f"valid     {c['from']:%d %B %Y} to {c['until']:%d %B %Y}\\nkey       {c['key']}\\nprint     {c['fingerprint'][:32]}...")
    said = list(complaints(c, a.today, a.host))
    for line in said or ["nothing to complain about in what it says. Whether the signature is genuine was not checked"]:
        print("->", line)`, [
      ['raise ValueError("a length points past the end")', 'A length is a claim by a stranger. A reader that believes it reads past the end, and many famous holes began that way.'],
      ['if part[0][0] == 0xA0', 'The version stands in front, but only in newer certificates.'],
      ['bits[1][1:]', 'The first byte says how many bits at the end are not used. Here it is always zero.'],
      ['if dotted(kind) == "2.5.29.19"', 'Says whether the holder may sign for others. For a website the answer has to be no.'],
      ['host.split(".", 1)[1] == pattern[2:]', 'The star stands for one part: *.example.com fits a.example.com, but not a.b.example.com, and not example.com.'],
      ['LIMITS = [', 'The permitted time shrinks in steps. A certificate from last year is judged by last year’s rule.'],
      ['Whether the signature is genuine was not checked', 'An honest program names its own limit.'],
    ]) },
    { title: 'Inspect all five', text: 'The option `--today` sets the date, so that your result is the same as mine. For a real certificate you leave it out.', output: `5 certificates written

good.pem
for       shop.northwind.example
names     shop.northwind.example, *.shop.northwind.example
signed by Northwind Practice Authority (ECDSA with SHA-256)
valid     01 February 2026 to 01 May 2026
key       elliptic curve P-256
print     79ab506e6534d059b2a3b03453762d7e...
-> nothing to complain about in what it says. Whether the signature is genuine was not checked

expired.pem
for       shop.northwind.example
names     shop.northwind.example
signed by Northwind Practice Authority (ECDSA with SHA-256)
valid     01 November 2025 to 30 January 2026
key       elliptic curve P-256
print     e28b04df8c251381bd296b09f4cbe7d8...
-> expired 31 days ago

other-name.pem
for       mail.northwind.example
names     mail.northwind.example
signed by Northwind Practice Authority (ECDSA with SHA-256)
valid     01 February 2026 to 01 May 2026
key       elliptic curve P-256
print     b3d8af70e03a7593562b24ba9ec4c1ee...
-> not for shop.northwind.example, only for mail.northwind.example

own-word.pem
for       shop.northwind.example
names     shop.northwind.example
signed by shop.northwind.example (ECDSA with SHA-256)
valid     01 January 2026 to 01 January 2036
key       elliptic curve P-256
print     3d4daef7ccf487614c11a7f3c8a42d52...
-> vouches for itself: no authority has checked it
-> runs for 3652 days. A public authority may give 398 at that date

old-habits.pem
for       shop.northwind.example
names     none
signed by Northwind Practice Authority (ECDSA with SHA-1)
valid     01 February 2026 to 01 May 2026
key       elliptic curve P-256
print     246e82c6bbfd67e388268acf3b60997d...
-> lists no names. Browsers ignore the common name, so it fits no website
-> signed with SHA-1, which can no longer be trusted` },
    { title: 'Prove the rules', text: 'Five certificates, five comparisons of names, four dates for the longest permitted time, and one file that was cut off.', code: source('test_inspector.py', `"""Five certificates with planted faults, and a few names."""
from datetime import datetime, timezone

from inspect_certificate import complaints, fits, load, longest, parse

today, host = datetime(2026, 3, 2, tzinfo=timezone.utc), "shop.northwind.example"
expected = {"good": [], "expired": ["expired"], "other-name": ["not for"], "own-word": ["vouches", "runs for"], "old-habits": ["lists no names", "signed with SHA-1"]}
for title, starts in expected.items():
    said = list(complaints(parse(load(title + ".pem")), today, host))
    assert len(said) == len(starts) and all(a.startswith(b) for a, b in zip(said, starts)), (title, said)
assert fits("a.example.com", "*.example.com") and fits("EXAMPLE.com", "example.com")
assert not fits("example.com", "*.example.com") and not fits("a.b.example.com", "*.example.com") and not fits("badexample.com", "example.com")
assert [longest(datetime(*d, tzinfo=timezone.utc)) for d in ((2026, 3, 14), (2026, 3, 15), (2027, 3, 15), (2029, 3, 15))] == [398, 200, 100, 47]
try:
    parse(load("good.pem")[:-5])
    raise SystemExit("a cut certificate was accepted")
except ValueError:
    pass
print("five certificates, five names and four dates judged as expected")`), output: `five certificates, five names and four dates judged as expected` },
    { title: 'Read a real one', text: 'Open a website that you use, click the sign next to the address, find the certificate, and export it into a file. Every browser has a button for that. Then run `python inspect_certificate.py FILE --host NAME`. How many days does it have left, and how many names share it?' },
    { title: 'Ask who signed', text: 'The field “signed by” is only a text, and anybody can write any text into it. It becomes a proof when the signature is checked with the public key of the authority, up to one that your computer already knows. This calculation belongs into a proven library. Your browser does it on every visit, and Python does it in the module ssl.' },
  ],
  explanation: [
    'A certificate is a sentence: “this public key belongs to this name, until this date, says this authority”. The inspector reads the sentence. The signature decides whether it was really said.',
    'The most common faults are the dull ones. The date has passed, the name is missing, a test certificate stayed in place. A program that looks once a day prevents most of them.',
    'Certificates are valid for ever shorter times. Since 15 March 2026, a public authority may issue them for 200 days at most, before that it was 398. From 15 March 2027 it will be 100, and from 15 March 2029 only 47. The inspector chooses the limit by the date of issue. Short times limit the harm of a stolen key, and they force people to renew by machine.',
  ],
  tests: [test('Run test_inspector.py', 'Five certificates, five names and four dates judged as expected.'), test('Inspect good.pem without `--today`', 'It may be expired by now, and the program says for how long.'), test('Ask good.pem for `a.b.shop.northwind.example`', 'It does not fit: the star stands for one part.'), test('Change one letter in the middle of good.pem', 'The fingerprint is another one, or the file can no longer be read. The complaints may stay the same, because the signature is not checked.')],
  result: 'A reader for certificates that you understand down to the byte, and that can warn you three weeks before a website of yours stops working.',
  real: ['A browser also checks the signature, the whole chain, whether the certificate was withdrawn, and whether it stands in public logs.', 'Real readers for DER are attacked with files that were damaged on purpose. For daily work use a library that has been tested against that.', 'A valid certificate says that you talk to this name. It does not say that the people behind it are honest.'],
  checked: 'Written and run with Python 3.12 on Windows. The outputs are copied. OpenSSL read good.pem with the same result. In addition, the reader was tried on the 60 public certificates of authorities that this computer already has: end date, size of RSA keys and the mark for authorities agreed with OpenSSL for all of them.',
  improvements: ['Read a list of files, and sort by the days that are left.', 'Read a whole chain, and check that each issuer is the subject of the next.', 'Show what the key may be used for.', 'Check the signature with a proven library, and compare your complaints with its verdict.'],
  report: ['Which certificate, from where, with its fingerprint', 'Holder, names, authority, dates and key', 'Each complaint with its meaning for a visitor', 'What the program did not check', 'Who renews it, how, and when the next check is due'],
  references: [cite('pki', 'The form of a certificate, field by field.'), { title: 'RFC 9525: Service Identity in TLS', publisher: 'RFC Editor', url: 'https://www.rfc-editor.org/rfc/rfc9525', supports: 'How names are compared, what the star may do, and why the common name no longer counts.' }, { title: 'Baseline requirements for TLS server certificates', publisher: 'CA/Browser Forum', url: 'https://cabforum.org/working-groups/server/baseline-requirements/requirements/', supports: 'How long a certificate may be valid, and the end of SHA-1.' }, cite('letsEncrypt', 'How a certificate is issued and renewed without a person.')],
} satisfies SecurityProject
