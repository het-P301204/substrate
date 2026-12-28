import { cite } from '@/content/sources'
import { need, shell, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'secure-boot-model',
  objective: 'Build a small model of a device that checks each stage before starting it: with real signatures, a counter against old versions, a spare copy of every stage, and a clear end when nothing genuine is left.',
  prerequisites: [need('Firmware and secure boot', '/learn/firmware-and-secure-boot'), need('Public-key cryptography', '/learn/public-key-cryptography'), need('Experiment: start only what you trust', '/lab/hardware-security/secure-boot'), need('Drawing: a chain of trust', '/visualizations/secure-boot-chain'), need('What happens between power-on and the first program', '/learn/uefi-and-bootloaders')],
  setup: ['Python 3.', 'OpenSSL, which does all the cryptography. Git for Windows brings it along, in `C:\\Program Files\\Git\\usr\\bin`, and the program looks there by itself.', 'An empty folder with three files: `signer.py`, `boot.py` and `try_it.py`.'],
  safety: 'The keys are made for one run in a temporary folder, and are deleted with it. Never use a practice key for anything real. The “programs” are lines of text, and nothing of them is executed.',
  requirements: ['The fingerprint of the first key and the first check cannot be changed. In the model they belong to the device, and not to its flash memory.', 'Nothing in a header is believed before the signature over it has been checked.', 'Each stage names the key that the next one must be signed with.', 'A genuine older version is refused as soon as a newer one has run.', 'If the first copy of a stage is refused, the spare one gets a chance. If both are, the device stops and says so.', 'All signatures come from a proven library. No line of cryptography is your own.'],
  architecture: {
    label: 'The chip checks the loader, the loader checks the system, the system checks the app. Keys and counters stand beside the chain. The maker’s signing key is far away from the device.',
    nodes: { fuse: ['Burnt in: fingerprint of the maker’s key', 0, 0, 'matter'], rom: ['Stage 1: first check, in the chip', 0, 1, 'machines'], loader: ['Stage 2: loader, 2 copies', 1, 1, 'code'], system: ['Stage 3: system, 2 copies', 2, 1, 'code'], app: ['Stage 4: app, 2 copies', 3, 1, 'code'], count: ['Counters that only rise', 1, 0, 'matter'], maker: ['Maker’s signing key, offline', 1, 2, 'logic'], product: ['Product key, at the build server', 2, 2, 'logic'] },
    links: ['fuse>rom', 'count>rom', 'rom>loader: checks', 'loader>system: checks', 'system>app: checks', 'maker>loader: signs', 'product>system: signs', 'product>app: signs'],
  },
  steps: [
    { title: 'Leave the signatures to OpenSSL', text: 'This file only hands files to OpenSSL and looks at its answer. The method is Ed25519, which has few settings that could be chosen wrongly. Notice that `is_genuine` returns true for one single outcome. An error, a missing file or a broken key all count as no.', code: source('signer.py', `"""Signatures by OpenSSL. This file only calls it, and contains no cryptography of its own."""
import hashlib
import shutil
import subprocess
import tempfile
from pathlib import Path

OPENSSL = shutil.which("openssl") or r"C:\\Program Files\\Git\\usr\\bin\\openssl.exe"


def openssl(*words):
    return subprocess.run([OPENSSL, *map(str, words)], capture_output=True)


def new_key(folder, name):
    """Makes a pair for Ed25519. The private half never leaves the folder."""
    private, public = Path(folder) / f"{name}.private.pem", Path(folder) / f"{name}.public.pem"
    openssl("genpkey", "-algorithm", "ed25519", "-out", private).check_returncode()
    openssl("pkey", "-in", private, "-pubout", "-out", public).check_returncode()
    return private, public.read_bytes()


def sign(private, message):
    with tempfile.TemporaryDirectory() as folder:
        text, signature = Path(folder) / "text", Path(folder) / "signature"
        text.write_bytes(message)
        openssl("pkeyutl", "-sign", "-inkey", private, "-rawin", "-in", text, "-out", signature).check_returncode()
        return signature.read_bytes()


def is_genuine(public, message, signature):
    """True only if OpenSSL says so. Every other outcome counts as no."""
    with tempfile.TemporaryDirectory() as folder:
        files = {"key": public, "text": message, "signature": signature}
        for name, content in files.items():
            (Path(folder) / name).write_bytes(content)
        key, text, mark = (Path(folder) / name for name in files)
        return openssl("pkeyutl", "-verify", "-pubin", "-inkey", key, "-rawin", "-in", text, "-sigfile", mark).returncode == 0


def fingerprint(data):
    return hashlib.sha256(data).hexdigest()`, [
      ['OPENSSL = shutil.which', 'Takes the OpenSSL that is found first. If there is none, it tries the place where Git puts it.'],
      ['The private half never leaves the folder', 'In a real company it never leaves a special device either, a hardware security module.'],
      ['"-rawin"', 'OpenSSL gets the text itself, not a fingerprint of it. Ed25519 wants it so.'],
      ['.returncode == 0', 'Zero means that the signature fits. Anything else is a refusal.'],
    ]) },
    { title: 'Write the device', text: 'An image has four parts: a header, a signature over that header, the public key that belongs to it, and the program. The signature covers the header, and the header contains the fingerprint of the program. So one small signature protects any amount of data. The order inside `why_not` is the whole project. Read it twice.', code: source('boot.py', `"""A device that checks each stage before it starts it. Stage 1 is the chip itself and cannot be changed."""
import json
from dataclasses import dataclass, field

from signer import fingerprint, is_genuine, sign

STAGES = ["loader", "system", "app"]


@dataclass
class Image:
    header: bytes      # name, version, fingerprint of the payload, and whom the next stage must trust
    signature: bytes   # over the header
    public: bytes      # the key that fits the signature
    payload: bytes     # the program. Here it is only text, and nobody runs it


def build(key, name, version, payload, next_key=None):
    private, public = key
    header = {"name": name, "version": version, "payload": fingerprint(payload)}
    if next_key:
        header["next_key"] = fingerprint(next_key[1])
    header = json.dumps(header, sort_keys=True).encode()
    return Image(header, sign(private, header), public, payload)


@dataclass
class Device:
    root: str                                                      # burnt in: fingerprint of the maker's key
    lowest: dict = field(default_factory=lambda: dict.fromkeys(STAGES, 0))   # fuses: can only rise
    flash: dict = field(default_factory=dict)                      # stage: [image, spare image]

    def why_not(self, image, name, trusted):
        """The reason to refuse an image, or None."""
        if fingerprint(image.public) != trusted:
            return "signed with a key that nobody here trusts"
        if not is_genuine(image.public, image.header, image.signature):
            return "the signature does not fit the header"
        header = json.loads(image.header)            # read only after it has been checked
        if header["payload"] != fingerprint(image.payload):
            return "the program is not the one that was signed"
        if header["name"] != name:
            return f"genuine, but it is the {header['name']}"
        if header["version"] < self.lowest[name]:
            return f"genuine, but version {header['version']} is older than {self.lowest[name]}"
        return None

    def boot(self):
        trusted, running = self.root, {}
        for name in STAGES:
            for slot, image in zip("AB", self.flash[name]):
                reason = self.why_not(image, name, trusted)
                print(f"   {name:<7} {slot}  {'refused: ' + reason if reason else 'starts'}")
                if reason is None:
                    header = json.loads(image.header)
                    running[name], trusted = header["version"], header.get("next_key", trusted)
                    break
            else:
                print("   stopped. The device waits for a signed image over the cable.")
                return False
        for name, version in running.items():        # everything runs, so older versions are no longer needed
            self.lowest[name] = max(self.lowest[name], version)
        return True`, [
      ['header["next_key"] = fingerprint', 'The loader says whom the next stage must trust. Because the loader itself was signed, this sentence is trustworthy too.'],
      ['root: str', 'Only a fingerprint is burnt in. It is short, and it reveals nothing.'],
      ['if fingerprint(image.public) != trusted', 'The image brings its own public key. That is no weakness as long as this comparison comes first.'],
      ['# read only after it has been checked', 'Before this line, the header is just bytes from a stranger. A reader that can be confused is a door.'],
      ['header["name"] != name', 'Without this line, a genuine system could be put where the app belongs.'],
      ['header["version"] < self.lowest', 'The signature of an old version remains valid for ever. Only the counter makes it worthless.'],
      ['# everything runs, so older', 'Raised after a complete start, not before. Otherwise a new version that does not work would lock out the last one that did.'],
    ]) },
    { title: 'Give it seven bad days', text: 'One healthy device is copied for every case, so that they do not influence each other. The lines with `assert` are the expectations: if one is wrong, the program stops there.', code: source('try_it.py', `"""One healthy device, and seven days on which something is wrong."""
import copy
import tempfile
from dataclasses import replace

from boot import Device, build
from signer import fingerprint, new_key

with tempfile.TemporaryDirectory() as folder:          # the keys disappear with the folder
    maker, product, stranger = (new_key(folder, name) for name in ("maker", "product", "stranger"))
    loader = build(maker, "loader", 3, b"loader, version 3", next_key=product)
    system = build(product, "system", 21, b"system, version 21")
    app = build(product, "app", 12, b"door sensor, version 12")
    old_app = build(product, "app", 11, b"door sensor, version 11, with a known hole")

    healthy = Device(root=fingerprint(maker[1]))
    healthy.flash = {"loader": [loader, loader], "system": [system, system], "app": [app, app]}

    def day(title, **changes):
        device = copy.deepcopy(healthy)
        device.flash.update(changes)
        print(title)
        return device.boot()

    print("A healthy device")
    assert healthy.boot()
    changed = replace(app, payload=app.payload.replace(b"12", b"13"))
    assert day("One letter of the app was changed", app=[changed, app])
    header = app.header.replace(b'"version": 12', b'"version": 13')
    assert day("The version number was changed", app=[replace(app, header=header), app])
    assert day("Somebody else signed an app", app=[build(stranger, "app", 13, b"looks real"), app])
    assert day("The genuine old version was put back", app=[old_app, app])
    assert day("The genuine system in the place of the app", app=[system, app])
    assert not day("Both copies of the loader are damaged", loader=[replace(loader, payload=b"?"), replace(loader, payload=b"?")])
    print("The same old version on a device whose counter was never raised")
    careless = Device(root=healthy.root, flash={**healthy.flash, "app": [old_app, app]})
    assert careless.boot()`, [
      ['healthy = Device(root=fingerprint(maker[1]))', 'The only thing that the factory burns into the chip.'],
      ['One letter of the app was changed', 'The header still fits its signature. The program no longer fits the header.'],
      ['The genuine old version was put back', 'Nothing here is forged. This is the case that people forget.'],
      ['a device whose counter was never raised', 'The same images, but the counters still stand at zero.'],
    ]) },
    { title: 'Run it, and read each refusal', text: 'Every sentence after “refused” names another protection. If you can say for each which line of `boot.py` produced it, you have understood the chain.', code: shell('Run', 'python try_it.py'), output: `A healthy device
   loader  A  starts
   system  A  starts
   app     A  starts
One letter of the app was changed
   loader  A  starts
   system  A  starts
   app     A  refused: the program is not the one that was signed
   app     B  starts
The version number was changed
   loader  A  starts
   system  A  starts
   app     A  refused: the signature does not fit the header
   app     B  starts
Somebody else signed an app
   loader  A  starts
   system  A  starts
   app     A  refused: signed with a key that nobody here trusts
   app     B  starts
The genuine old version was put back
   loader  A  starts
   system  A  starts
   app     A  refused: genuine, but version 11 is older than 12
   app     B  starts
The genuine system in the place of the app
   loader  A  starts
   system  A  starts
   app     A  refused: genuine, but it is the system
   app     B  starts
Both copies of the loader are damaged
   loader  A  refused: the program is not the one that was signed
   loader  B  refused: the program is not the one that was signed
   stopped. The device waits for a signed image over the cable.
The same old version on a device whose counter was never raised
   loader  A  starts
   system  A  starts
   app     A  starts` },
    { title: 'Look at the last case for a while', text: 'The old version with the known hole starts, and every check says yes. The signature is genuine, the fingerprint fits, the name is right. That is what secure boot really promises: the program comes from the maker. It does not promise that the program is good, or that it is the newest.' },
    { title: 'Write down what your model needs from the real world', text: 'Make a table with three columns: what the model assumes, who guarantees it in a real device, and what happens if it is not true. Begin with “`root` cannot be changed”, “`lowest` can only rise”, “the check itself is not skipped”, and “the maker’s key is secret”.', output: `Assumption                      Guaranteed by                       If it fails
The burnt-in value is fixed     one-time fuses, or ROM              anybody can be the maker
Counters only rise              fuses, or a security chip           old versions come back
The check is never skipped      ROM code, checks against faults     one disturbed moment is enough
The maker's key is secret       a device for keys, two people       every device believes a stranger
Debug ports are closed          fuses set at the factory            the chain is walked around` },
  ],
  explanation: [
    'A chain of trust passes on one small certainty. The chip knows a fingerprint of 32 bytes. With it, it can judge the loader, whatever its size. The loader then knows the next fingerprint. If any link would take a word on faith, everything after it would be worth nothing.',
    'Two keys are better than one because they are used differently. The maker’s key signs a loader perhaps once a year, and can lie in a safe. The product key signs each new version, so it is in daily use and in more danger. If it is lost, the maker signs a new loader that names another product key, and raises the version.',
    'The spare copy does not make the device safer against an attacker. It makes it safer against accidents, and against the temptation to switch the checks off because devices keep failing.',
  ],
  tests: [
    test('Run `try_it.py`.', 'Every case ends as shown, and no `assert` stops the program.'),
    test('Remove the two lines that compare `header["name"]`.', 'The genuine system now starts in the place of the app.'),
    test('Raise the counter at the top of the inner loop, before `why_not` is asked.', 'The case with the changed version number now stops the device for good. The forged 13 is refused, but the counter has already believed it, and the genuine 12 is too old. A protection in the wrong order becomes a weapon.'),
    test('Let `is_genuine` return `True` whenever OpenSSL cannot be found, “so that it works everywhere”.', 'Everything is accepted on a computer without OpenSSL. A check that fails must say no.'),
    test('Sign the system with the maker’s key instead of the product key.', 'It is refused. Even the highest key is only valid in its own place.'),
  ],
  result: 'A working chain of four stages with genuine signatures, a list of refusals that you can explain, and a table of what a real device has to guarantee.',
  report: ['The drawing of the chain, with both keys and the place where each is kept.', 'What is burnt in, and why exactly that.', 'The seven bad days, with the line that catches each of them, and the one that nothing catches.', 'What secure boot does not promise, in three sentences for a customer.', 'The table of assumptions, with the weakest one marked.', 'A plan for the day when the product key is stolen.'],
  real: ['A real first stage is a few kilobytes of ROM code. A mistake in it cannot be repaired in chips that are already sold.', 'The ESP32 does it in a similar way: the public key travels with the image, and its fingerprint is stored in one-time fuses. It uses RSA signatures with 3,072 bits in place of Ed25519.', 'Real devices must also resist a disturbance at the moment of the comparison. The model cannot show that.', 'Counters in fuses are few. The documentation of the ESP32 speaks of 32 steps at most, so only an update that closes a hole uses one.'],
  checked: 'All three programs were run with Python 3.12 and OpenSSL 3.5 on Windows 11, with genuine Ed25519 signatures. The output is the real one. The tests about the missing name and the early counter were tried in the same way. Nothing was run on a chip.',
  improvements: ['Give the device two fingerprints of maker’s keys, and a way to cross one out.', 'Add a line to the header that forbids a start with an open debug port.', 'Let the device write down a fingerprint of each stage as well. Compare this with the drawing “Secure or measured?”.', 'Replace the lines of text by the image that you build in the project “Open a firmware image”.'],
  references: [cite('espSecureBoot', 'A documented chain in a real chip: key in the image, fingerprint in fuses, and what happens when a check fails.'), cite('rfcEd25519', 'The signature method that OpenSSL calculates here.'), cite('nist800193', 'Roots of trust for updates, and why unauthorised rollback has to be prevented.'), cite('opentitanSecure', 'The same idea in an open design, stage by stage.')],
} satisfies SecurityProject
