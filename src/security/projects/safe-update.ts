import { cite } from '@/content/sources'
import { need, shell, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'safe-update',
  objective: 'Build an update for a device with two slots that refuses everything that is not genuine, new and complete, and that survives a power cut at every single moment. Then prove the second half by cutting the power at every moment.',
  prerequisites: [need('Project: a secure boot, in small', '/security/projects/secure-boot-model'), need('Firmware and secure boot', '/learn/firmware-and-secure-boot'), need('Experiment: update without risk', '/lab/hardware-security/firmware-update'), need('How flash memory is written', '/visualizations/flash-blocks'), need('The security life of a connected device', '/learn/iot-security-lifecycle')],
  setup: ['Python 3 and OpenSSL, as in the project “A secure boot, in small”.', 'A new folder. Copy `signer.py` from that project into it.', 'Two more files: `update.py` and `try_it.py`.'],
  safety: 'Everything happens in memory. Do not try power cuts on a device that you need: a real one can be lost for good.',
  requirements: ['The manifest is checked before a single byte of the image is stored.', 'Refused: a stranger’s signature, another model, a version that is not newer, an incomplete image.', 'The slot that is running is never written to.', 'A new version gets one attempt. If its self-test fails, the old one returns by itself.', 'After a power cut at any write, the device starts a complete version.'],
  architecture: {
    label: 'The build server signs a manifest. The device checks it, writes the image into the spare slot, tries it, and only then makes it the version in use.',
    nodes: { build: ['Build server, signs the manifest', 0, 0, 'logic'], store: ['Download server', 1, 0, 'machines'], check: ['Updater: checks the manifest', 2, 0, 'code'], spare: ['Slot B, spare', 3, 0, 'matter'], state: ['Small record: which slot, counter', 2, 1, 'matter'], boot: ['Bootloader', 1, 1, 'code'], use: ['Slot A, in use', 0, 1, 'matter'], test: ['Self-test: reaches its server?', 3, 1, 'code'] },
    links: ['build>store', 'store>check: manifest, image', 'check>spare: writes', 'check>state: “try B”', 'state<>boot', 'boot>use: starts, or goes back', 'spare>test: one attempt', 'test>state: confirms'],
  },
  steps: [
    { title: 'Think in moments', text: 'Flash memory is written piece by piece, and the power can fail between any two pieces. So the plan needs one small record that is either old or new, and never half of both. In the program it is `state`, and `write_state` replaces it as a whole. Every other write is allowed to be torn. Before you read on, write down in which order **you** would do things.' },
    { title: 'Write the device', text: 'The class `Memory` counts writes and can fail at any of them. The class `Device` holds the updater and the bootloader. Follow the state through an update: the spare slot counts as empty, is filled, is read back, is marked “try”, is tried once, and is confirmed.', code: source('update.py', `"""An update for a device with two slots. Whatever happens, one of them can start."""
import json

from signer import fingerprint, is_genuine

BLOCK = 16


class PowerCut(Exception):
    pass


class Memory:
    """Flash that survives a power cut. Every write is one moment in which the power can go."""
    def __init__(self, slots, state):
        self.slots, self.state, self.left = slots, state, None     # left: writes until the power fails

    def tick(self):
        if self.left is not None:
            if self.left == 0:
                raise PowerCut
            self.left -= 1

    def write_block(self, slot, at, block):
        self.tick()
        self.slots[slot] = self.slots[slot][:at] + block

    def write_state(self, **changes):
        """One small record, written as a whole or not at all."""
        self.tick()
        self.state = {**self.state, **changes}


class Device:
    model = "door-sensor-2"

    def __init__(self, maker, program, version):
        self.maker = maker                                          # public key, part of the bootloader
        self.memory = Memory({"A": program, "B": b""}, {"use": "A", "try": None, "counter": version,
                             "A": {"version": version, "print": fingerprint(program)}, "B": None})

    def install(self, manifest, signature, image):
        """Returns why the update was refused, or None if it is ready to be tried."""
        if not is_genuine(self.maker, manifest, signature):
            return "the manifest is not signed by the maker"
        facts, state = json.loads(manifest), self.memory.state
        if facts["model"] != self.model:
            return f"meant for {facts['model']}"
        if facts["version"] <= state["counter"]:
            return f"version {facts['version']} is not newer than {state['counter']}"
        if len(image) != facts["size"] or fingerprint(image) != facts["print"]:
            return "the image is damaged or incomplete"
        spare = "B" if state["use"] == "A" else "A"
        self.memory.write_state(**{"try": None, spare: None})       # from now on the spare slot counts as empty
        for at in range(0, len(image), BLOCK):
            self.memory.write_block(spare, at, image[at:at + BLOCK])
        if fingerprint(self.memory.slots[spare]) != facts["print"]:  # read back what really lies there
            return "writing failed"
        self.memory.write_state(**{spare: {"version": facts["version"], "print": facts["print"]}, "try": spare})

    def boot(self):
        """Starts one slot, and returns its version."""
        state = self.memory.state
        if state["try"]:                                            # a new version gets exactly one attempt
            slot = state["try"]
            self.memory.write_state(**{"try": None})
            if self.fits(slot) and self.works(slot):
                self.memory.write_state(use=slot, counter=state[slot]["version"])
                return state[slot]["version"]
        slot = self.memory.state["use"]
        if not self.fits(slot):
            raise RuntimeError("nothing left to start")
        return self.memory.state[slot]["version"]

    def fits(self, slot):
        about = self.memory.state[slot]
        return bool(about) and fingerprint(self.memory.slots[slot]) == about["print"]

    def works(self, slot):
        """The self-test: does the new program reach its server? Here the text of the program answers."""
        return b"cannot reach the server" not in self.memory.slots[slot]`, [
      ['raise PowerCut', 'The write does not happen. Whatever was written before stays.'],
      ['"counter": version', 'The newest version that has run. Only a higher one may be installed. In a real device it lies in fuses or in a security chip.'],
      ['if not is_genuine(self.maker, manifest, signature)', 'First question, before the content is even read.'],
      ['if facts["model"] != self.model', 'A genuine update for another product can destroy this one. It happens by mistake more often than by malice.'],
      ['spare = "B" if', 'The whole safety rests on this line: never the slot that is in use.'],
      ['from now on the spare slot counts as empty', 'Without it, a torn new image could be taken for the old content of that slot.'],
      ['read back what really lies there', 'Flash wears out. What was sent and what was stored may differ.'],
      ['a new version gets exactly one attempt', 'The mark is removed before the attempt. A version that crashes at once cannot be tried for ever.'],
      ['self.memory.write_state(use=slot, counter=', 'Both change in the same write. If the counter rose earlier, going back would be impossible.'],
    ]) },
    { title: 'Write the trial', text: 'The first half sends six parcels. The second half repeats the good update again and again, and lets the power fail one write later each time, until an update gets through without being cut.', code: source('try_it.py', `"""Six updates, and a power cut at every single moment."""
import copy
import json
import tempfile

from signer import fingerprint, new_key, sign
from update import Device, PowerCut


def pack(key, version, image, model="door-sensor-2"):
    manifest = json.dumps({"model": model, "version": version, "size": len(image), "print": fingerprint(image)}).encode()
    return manifest, sign(key[0], manifest), image


OLD, NEW = b"door sensor 1.4 " * 10, b"door sensor 1.5 " * 12
with tempfile.TemporaryDirectory() as folder:
    maker, stranger = new_key(folder, "maker"), new_key(folder, "stranger")
    device = Device(maker[1], OLD, 14)
    good = pack(maker, 15, NEW)

    for title, parcel in {
        "good": good,
        "signed by somebody else": pack(stranger, 15, NEW),
        "for another model": pack(maker, 15, NEW, "door-lock-1"),
        "genuine, but old": pack(maker, 13, OLD),
        "half of it is missing": (*good[:2], NEW[:90]),
        "new, but does not work": pack(maker, 15, b"cannot reach the server " * 8),
    }.items():
        one = copy.deepcopy(device)
        refused = one.install(*parcel)
        print(f"{title:<26} {'refused: ' + refused if refused else 'installed'}; starts version {one.boot()}")

    ends, moment, finished = {}, 0, False
    while not finished:                             # cut the power before write 1, before write 2, and so on
        one = copy.deepcopy(device)
        one.memory.left = moment
        moment += 1
        try:
            one.install(*good)
            one.boot()
            finished = True                         # no write was left to be cut
        except PowerCut:
            one.memory.left = None                  # the power comes back
            ends.setdefault(one.boot(), []).append(moment)
    print(f"The power failed at each of {moment - 1} writes. After the restart:")
    for version, moments in ends.items():
        print(f"   version {version} runs {len(moments)} times, cut before write {moments}")`, [
      ['pack(maker, 13, OLD)', 'A genuine parcel from last year. Its signature is still perfect.'],
      ['NEW[:90]', 'The connection broke off. The manifest knows how long the image should be.'],
      ['while not finished', 'No guessing which moment is dangerous. All of them are tried.'],
      ['one.memory.left = None', 'After the restart, the power stays on. A second cut during the restart is an exercise for you.'],
    ]) },
    { title: 'Run it', text: 'Look at the last two lines first. In no case is there a third outcome.', code: shell('Run', 'python try_it.py'), output: `good                       installed; starts version 15
signed by somebody else    refused: the manifest is not signed by the maker; starts version 14
for another model          refused: meant for door-lock-1; starts version 14
genuine, but old           refused: version 13 is not newer than 14; starts version 14
half of it is missing      refused: the image is damaged or incomplete; starts version 14
new, but does not work     installed; starts version 14
The power failed at each of 16 writes. After the restart:
   version 14 runs 15 times, cut before write [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16]
   version 15 runs 1 times, cut before write [15]` },
    { title: 'Explain write 16', text: 'Fifteen writes are done, the new version is stored and correct, and the device still starts the old one. Why? Write 15 removed the mark “try”, and write 16 would have confirmed. In between, the one attempt was used up. The device is healthy, and will download the update again. That is a price worth paying: the other order would risk a device that starts a crashing version for ever.' },
    { title: 'Fill in the manifest of a real product', text: 'The model needs four facts. Write down which ones your own product would need besides, and who fills them in.', output: `model      door-sensor-2                    refuses parcels for other devices
version    15                               refuses old versions
size       192 bytes                        refuses incomplete images before storing
print      SHA-256 of the image             refuses changed images
needs      loader 3 or newer                (your addition) order of updates
until      2027-06-30                       (your addition) a parcel cannot be held back for years
where      https://updates.northwind.example/   (your addition)` },
  ],
  explanation: [
    'Two different dangers are handled by two different means. Malice is handled by the signature, the model and the counter. Accidents are handled by the second slot, the small record and the single attempt. A protection against one does nothing against the other.',
    'The trick against power cuts is to have one moment in which everything changes. Before that write, the old version counts. After it, the new one does. Databases and file systems use the same idea, and call the record a journal or a log.',
    'The encrypted connection to the download server is useful, but the safety of the update does not depend on it. The signature travels with the parcel. It holds even if the server is taken over, as long as the signing key was never there.',
  ],
  tests: [
    test('Run `try_it.py`.', 'Four parcels are refused, one falls back by itself, one is installed. After 16 power cuts, only versions 14 and 15 appear.'),
    test('Change the line `spare = …` to `spare = state["use"]`.', 'The program ends with “nothing left to start”. This device would have to be thrown away.'),
    test('Remove `and self.works(slot)`.', 'The version that cannot reach its server is now started and confirmed. It will never receive the update that repairs it.'),
    test('Change `<=` to `<` in the comparison of versions.', 'The same version can be installed twice. Harmless here, but a parcel that was recorded can then be sent again and again until the battery is empty.'),
    test('Let the power fail a second time, during the restart.', 'The device still starts a complete version. If it does not, look at the order in `boot`.'),
  ],
  result: 'An updater that says no for the right reasons, and a list of all moments at which it was interrupted, each with a device that still works.',
  report: ['The drawing with both slots, and the path of a parcel.', 'The manifest, field by field, with the attack or accident that each field stops.', 'The table of all writes, and which version starts after a cut before each.', 'What the user sees while it happens, and when they are asked.', 'Who holds the signing key, and what happens when it is lost.', 'How long updates are promised, and what the device does afterwards.'],
  real: ['A real write of a record is not indivisible either. Devices keep two copies with a number and a checksum, and take the newest one that is whole.', 'Two slots cost twice the flash. Small devices keep a tiny recovery program in place of a second slot, and are without function while they update.', 'A battery can be too empty for the job. Real devices ask that first.', 'Sending a new version to all devices on one day is brave. Most makers begin with a few of a hundred, and watch.'],
  checked: 'Both programs were run with Python 3.12 and OpenSSL 3.5 on Windows 11, with genuine Ed25519 signatures, and the output is the real one. The change of the spare slot and the missing self-test were tried too, with the results described. Nothing was run on a device.',
  improvements: ['Cut the power twice, at every pair of moments. How many pairs are there, and how long does it take?', 'Let one bit of the spare slot fall over after writing, and see who notices.', 'Send only the difference between two versions. Which fingerprint must the manifest contain then?', 'Combine it with the secure boot model, so that the bootloader checks a signature at every start and not only a fingerprint.'],
  references: [cite('rfcSuit', 'An architecture for updating small devices: author, manifest, recovery after a failed update.'), cite('idfOta', 'Two slots, a self-test after the first start, and a counter against old versions in a real chip.'), cite('etsi303645', 'What is expected of updates in devices for the home.'), cite('nist800193', 'Protecting, detecting and recovering firmware.')],
} satisfies SecurityProject
