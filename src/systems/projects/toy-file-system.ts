import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, source, test } from './write'

export default {
  id: 'toy-file-system',
  objective: 'Build a file system with directories inside one array of 64 kilobytes, check it for contradictions, and find out what a power cut does to it.',
  prerequisites: [need('How file systems work', '/learn/how-file-systems-work'), need('Drawing: inside a file system', '/visualizations/file-system-map'), need('Table: seven file systems', '/systems/tables#file-systems'), need('Project: look at bytes in memory', '/systems/projects/binary-memory')],
  setup: ['Python 3, and nothing else.', 'An empty folder with two files, `toy_fs.py` and `try_fs.py`. Your real drive is not touched: everything happens in an array in memory.'],
  steps: [
    { title: 'Draw the drive', text: '128 blocks of 512 bytes. Block 0 says what this is. Block 1 is a map of taken blocks. Blocks 2 to 5 hold 32 **inodes**: one record for each file, with its kind, its size and the numbers of its blocks. Everything after that is content. Notice what an inode does not contain: a name.' },
    { title: 'Write the file system', text: 'Read it from below: first blocks and inodes, then names, then the check. A directory is a file whose content is a list of names and inode numbers.', code: source('toy_fs.py', `"""A small file system inside one file. 64 kilobytes, 128 blocks of 512 bytes.

block 0      superblock: a magic word, and how many blocks and inodes there are
block 1      bitmap: one byte for each block, 1 means taken
blocks 2-5   32 inodes of 64 bytes: kind, size, and 14 block numbers
blocks 6...  contents of files and directories
"""
import struct

BLOCK, BLOCKS, INODES, FIRST = 512, 128, 32, 6
INODE = struct.Struct("<HI14H30x")            # 64 bytes
ENTRY = struct.Struct("<H30s")                # 32 bytes: inode number and name
FREE, FILE, FOLDER = 0, 1, 2


class ToyFs:
    def __init__(self, image):
        self.image = image                    # a bytearray, as large as the "drive"
        if image[:4] != b"TOY1":
            raise ValueError("this is not a toy file system")

    @classmethod
    def format(cls):
        image = bytearray(BLOCK * BLOCKS)
        image[:8] = b"TOY1" + struct.pack("<HH", BLOCKS, INODES)
        image[BLOCK:BLOCK + FIRST] = b"\\1" * FIRST
        fs = cls(image)
        fs.put(0, FOLDER, 0, [])              # inode 0 is the root directory
        return fs

    # ---- inodes and blocks ----
    def get(self, number):
        kind, size, *blocks = INODE.unpack_from(self.image, 2 * BLOCK + 64 * number)
        return kind, size, [b for b in blocks if b]

    def put(self, number, kind, size, blocks):
        filled = blocks + [0] * (14 - len(blocks))
        INODE.pack_into(self.image, 2 * BLOCK + 64 * number, kind, size, *filled)

    def take_block(self):
        at = self.image.find(0, BLOCK, BLOCK + BLOCKS)
        self.image[at] = 1
        return at - BLOCK

    def content(self, number):
        _, size, blocks = self.get(number)
        return b"".join(self.image[b * BLOCK:(b + 1) * BLOCK] for b in blocks)[:size]

    def fill(self, number, data):
        kind, _, old = self.get(number)
        need = -(-len(data) // BLOCK)
        if need > 14 or need - len(old) > self.image.count(0, BLOCK, BLOCK + BLOCKS):
            raise OSError("too large, or no room")    # before anything is changed
        blocks = old[:need]
        while len(blocks) < need:
            blocks.append(self.take_block())
        for i, b in enumerate(blocks):
            piece = data[i * BLOCK:(i + 1) * BLOCK]
            self.image[b * BLOCK:(b + 1) * BLOCK] = piece.ljust(BLOCK, b"\\0")
        self.put(number, kind, len(data), blocks)
        for b in old[need:]:                  # it became shorter
            self.image[BLOCK + b] = 0

    # ---- names ----
    def entries(self, folder):
        for number, name in ENTRY.iter_unpack(self.content(folder)):
            yield name.rstrip(b"\\0").decode(), number

    def find(self, path):
        number = 0
        for name in filter(None, path.split("/")):
            inside = dict(self.entries(number)) if self.get(number)[0] == FOLDER else {}
            if name not in inside:
                raise FileNotFoundError(path)
            number = inside[name]
        return number

    def create(self, path, kind=FILE):
        folder, _, name = path.rpartition("/")
        parent = self.find(folder)
        if self.get(parent)[0] != FOLDER or not 0 < len(name.encode()) <= 30 or name in dict(self.entries(parent)):
            raise ValueError(f"cannot create {path}")
        number = next((n for n in range(INODES) if self.get(n)[0] == FREE), None)
        if number is None:
            raise OSError("no inode left")
        self.fill(parent, self.content(parent) + ENTRY.pack(number, name.encode()))
        self.put(number, kind, 0, [])
        return number

    def write(self, path, data):
        try:
            number = self.find(path)
        except FileNotFoundError:
            number = self.create(path)
        if self.get(number)[0] != FILE:
            raise IsADirectoryError(path)
        self.fill(number, data)

    def read(self, path):
        return self.content(self.find(path))

    def delete(self, path):
        folder, _, name = path.rpartition("/")
        parent, number = self.find(folder), self.find(path)
        kind, size, blocks = self.get(number)
        if number == 0 or (kind == FOLDER and size):
            raise OSError("the directory is not empty")
        left = [ENTRY.pack(i, n.encode()) for n, i in self.entries(parent) if n != name]
        self.fill(parent, b"".join(left))     # first the name
        self.put(number, FREE, 0, [])         # then the inode
        for b in blocks:                      # then the blocks. Their content stays
            self.image[BLOCK + b] = 0

    # ---- is everything in order? ----
    def check(self):
        faults, used, seen, todo = [], {}, {0}, [("", 0)]
        while todo:
            path, number = todo.pop()
            kind, _, blocks = self.get(number)
            if kind == FREE:
                faults.append(f"{path} points to a free inode")
            for b in blocks:
                if b in used:
                    faults.append(f"block {b} belongs to {used[b]} and to {path or '/'}")
                used[b] = path or "/"
                if not self.image[BLOCK + b]:
                    faults.append(f"block {b} of {path or '/'} is marked free")
            if kind == FOLDER:
                for name, child in self.entries(number):
                    seen.add(child)
                    todo.append((f"{path}/{name}", child))
        for b in range(FIRST, BLOCKS):
            if self.image[BLOCK + b] and b not in used:
                faults.append(f"block {b} is taken, but belongs to nobody")
        for n in range(INODES):
            if self.get(n)[0] != FREE and n not in seen:
                faults.append(f"inode {n} has no name")
        return faults`, [
      ['INODE = struct.Struct', 'The layout of an inode: kind (2 bytes), size (4), fourteen block numbers (28), and 30 bytes left over.'],
      ['fs.put(0, FOLDER, 0, [])', 'The root directory has to exist before anything can be found.'],
      ['at = self.image.find(0', 'The first free block. Files that grow later end up in pieces all over the drive. That is fragmentation.'],
      ['before anything is changed', 'All checks come first. An operation that fails half-way would leave a contradiction behind.'],
      ['for name in filter(None', 'A path is followed one name at a time, from inode 0. Each step reads one directory.'],
      ['ENTRY.pack(number, name.encode())', 'Only here does the file get its name: in the directory, beside the number of its inode.'],
      ['# first the name', 'The order matters. If the power fails now, the file is lost but nothing points to a free inode.'],
      ['Their content stays', 'Deleting changes a few bytes of bookkeeping. The text is still on the drive.'],
      ['def check(self)', 'Walks from the root and compares what it finds with the map. Repair tools for real file systems do the same.'],
    ]) },
    { title: 'Try it', text: 'The second program uses it, deletes a file, and then cuts the power in the middle of a change.', code: source('try_fs.py', `from toy_fs import BLOCK, FOLDER, ToyFs

fs = ToyFs.format()
fs.create("/notes", FOLDER)
fs.write("/notes/plan.txt", b"Buy flour. Bake bread.")
fs.write("/long.txt", b"x" * 1300)
print(dict(fs.entries(0)), fs.get(fs.find("/long.txt")))
print(fs.read("/notes/plan.txt").decode())
print("check:", fs.check())

# What is left after deleting?
fs.delete("/notes/plan.txt")
print("name gone:", dict(fs.entries(fs.find("/notes"))), "text still there:", b"Bake bread" in fs.image)

# A power cut in the middle of a change: stop after the first few writes.
class Cut(Exception):
    pass

class Failing(bytearray):
    left = 99
    def __setitem__(self, where, what):
        if not self.left:
            raise Cut
        self.left -= 1
        super().__setitem__(where, what)

for writes in (0, 1, 3, 5):
    drive = Failing(fs.image)
    drive.left = writes
    broken = ToyFs(drive)
    try:
        broken.write("/long.txt", b"y" * 2000)
    except Cut:
        pass
    text = broken.read("/long.txt")
    print(f"cut after {writes}: {len(text)} bytes, {text.count(b'y')} of them new, {broken.check()}")`, [
      ['b"Bake bread" in fs.image', 'Looks for the text on the whole drive, after the file was deleted.'],
      ['class Failing', 'An array that allows only so many writes, and then stops everything. This is our power cut.'],
      ['for writes in (0, 1, 3, 5)', 'The same change, interrupted at four different moments.'],
    ]) },
    { title: 'Read the result', text: 'Take the last four lines one by one. The file had 1,300 bytes of x and should become 2,000 bytes of y.', output: `{'notes': 1, 'long.txt': 3} (1, 1300, [9, 10, 11])
Buy flour. Bake bread.
check: []
name gone: {} text still there: True
cut after 0: 1300 bytes, 0 of them new, []
cut after 1: 1300 bytes, 0 of them new, ['block 7 is taken, but belongs to nobody']
cut after 3: 1300 bytes, 1024 of them new, ['block 7 is taken, but belongs to nobody']
cut after 5: 2000 bytes, 2000 of them new, []` },
    { title: 'Find the worst case', text: 'After one write, a block is marked as taken and belongs to nobody. That costs room, and the check finds it. After three writes it is worse: the file has its old length, and 1,024 of its bytes are new. The check complains about the block, but says nothing about the content. A file system can be in perfect order and your file still be ruined.' },
    { title: 'Try to break it', text: 'Write a loop that creates, writes and deletes files at random, keeps the right contents in an ordinary dictionary, and compares. Call `check()` every so often. Such a test found a mistake in the first version of this program: when the drive was full, blocks were lost.' },
  ],
  explanation: ['Two ideas carry everything. The **inode** separates a file from its name, so a name can change without touching the file. And the **map** makes finding a free block quick, at the price of a second truth that has to agree with the first.', 'Whenever one change needs several writes, a power cut can hit between them. The order of the writes decides which kind of damage is possible, but no order avoids it completely.', 'That is why real file systems keep a **journal**: they write down what they are about to do, then do it, then cross it out. Others never write over old data, and change one pointer at the very end.'],
  tests: [test('Write a file of 7,168 bytes, then one of 7,169.', 'The first fits into 14 blocks. The second is refused.'), test('Fill the drive, delete one file, and write again.', 'It works, and `check()` returns an empty list.'), test('Create `/a/b.txt` without the directory `/a`.', '`FileNotFoundError`.'), test('Change one byte in the map by hand: `fs.image[512 + 9] = 0`.', 'The check says which file loses a block.'), test('Save `fs.image` to a file, read it back, and open it with `ToyFs(bytearray(...))`.', 'All files are there. You have mounted a drive.')],
  result: 'A file system of 140 lines, a checker, and a picture of what a power cut leaves behind.',
  real: ['Real file systems keep owners, rights and times, handle files of terabytes with trees of blocks, and serve many programs at once.', 'They keep often used blocks in memory and write later. That makes them fast, and makes the order of writes a science of its own.', 'This one has no journal and no checksums. Do not keep anything in it that you want back.'],
  checked: 'Run with Python 3.12 on Windows 11. The output is the real one. In addition, 20,000 random operations were compared with a dictionary, with a full drive among them, and the check found no contradiction.',
  improvements: ['Add a journal: one block that holds the planned writes. Then repeat the power cut and show that the check stays empty and the file is either old or new.', 'Add `rename`, and make it move a file from one directory to another. In which order do you write?', 'Add a second kind of block that holds block numbers, so that files can be larger.', 'Compare it with FAT, where the map itself is the chain of blocks.'],
  references: [cite('ostepFs', 'A very similar design, explained in depth.'), cite('ostepJournal', 'What can go wrong between two writes, and how a journal helps.'), cite('kernelExt4', 'Blocks, groups and inodes of a real one.')],
} satisfies SystemProject
