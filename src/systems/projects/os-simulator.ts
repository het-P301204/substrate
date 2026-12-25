import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, source, test } from './write'

export default {
  id: 'os-simulator',
  objective: 'Put the pieces together: processes, time slices, page faults, system calls and a drive with a queue, in one simulation that you can measure.',
  prerequisites: [need('Processes and threads', '/learn/processes-and-threads'), need('Paging, swapping and page replacement', '/learn/paging-and-swapping'), need('System calls', '/learn/system-calls'), need('Project: a small scheduler', '/systems/projects/tiny-scheduler')],
  setup: ['Python 3, and nothing else.', 'Two files, `os_sim.py` and `try_os.py`. Plan several evenings: the reading takes longer than the typing.'],
  steps: [
    { title: 'Draw the plan', text: 'A program is a list of wishes: calculate, touch a page, read from the drive, print, end. The machine has one processor, a few frames of memory and one drive. In each tick, the processor serves one process, and the drive works on its first request. Those two go on **side by side**, and that is the point of the whole project.' },
    { title: 'Write the machine', text: 'Read it in the order of the headings: memory, drive, processor. Then follow one page fault by hand through all three.', code: source('os_sim.py', `"""An operating system in miniature: processes, time slices, paging, system calls and a drive.

A program is a generator. It yields what it wants next:
    ("run", n)      calculate for n ticks
    ("touch", p)    use page p of its own memory
    ("read", b)     system call: read block b from the drive
    ("print", text) system call: write to the screen
"""
from collections import deque
from dataclasses import dataclass, field


@dataclass
class Process:
    pid: int
    name: str
    program: object
    state: str = "ready"
    table: dict = field(default_factory=dict)      # page -> frame
    wish: tuple = None                             # what it is doing now
    left: int = 0                                  # ticks of calculation still to do
    waited: int = 0                                # ready, but not running
    blocked: int = 0
    faults: int = 0
    ended: int = 0


@dataclass
class Frame:
    owner: Process = None
    page: int = 0
    used: bool = False                             # the mark that the clock looks at


class Machine:
    def __init__(self, frames=6, time_slice=3, drive_ticks=4):
        self.frames = [Frame() for _ in range(frames)]
        self.time_slice, self.drive_ticks = time_slice, drive_ticks
        self.processes, self.ready, self.drive = [], deque(), deque()
        self.running, self.used_slice, self.drive_left, self.hand = None, 0, 0, 0
        self.now, self.switches, self.idle, self.trace, self.screen = 0, 0, 0, "", []

    def start(self, name, program):
        p = Process(len(self.processes) + 1, name, program)
        self.processes.append(p)
        self.ready.append(p)

    # ---- memory ----
    def find_frame(self):
        """The clock rule: skip marked frames once, and take the first without a mark."""
        while True:
            number, frame = self.hand, self.frames[self.hand]
            self.hand = (self.hand + 1) % len(self.frames)
            if frame.owner is None:
                return number
            if not frame.used:
                del frame.owner.table[frame.page]
                return number
            frame.used = False

    def load_page(self, p, page):
        number = self.find_frame()
        self.frames[number] = Frame(p, page, True)
        p.table[page] = number

    # ---- the drive, which works while others run ----
    def ask_drive(self, p, done):
        p.state = "blocked"
        self.drive.append((p, done))
        if len(self.drive) == 1:
            self.drive_left = self.drive_ticks

    def drive_tick(self):
        if self.drive:
            self.drive_left -= 1
            if self.drive_left == 0:               # an interrupt: the drive is finished
                p, done = self.drive.popleft()
                done()
                p.state = "ready"
                self.ready.append(p)
                self.drive_left = self.drive_ticks

    # ---- the processor ----
    def step(self, p):
        """One tick of one process. Ends early if it has to wait."""
        if p.left:
            p.left -= 1
            return
        if p.wish is None:
            p.wish = next(p.program, ("exit", None))
        what, value = p.wish
        if what == "touch" and value not in p.table:
            p.faults += 1                          # page fault: the wish stays, and is tried again
            self.ask_drive(p, lambda: self.load_page(p, value))
            return
        p.wish = None
        if what == "touch":
            self.frames[p.table[value]].used = True
        elif what == "run":
            p.left = value - 1
        elif what == "read":
            self.ask_drive(p, lambda: None)
        elif what == "print":
            self.screen.append(f"{p.name}: {value}")
        elif what == "exit":
            p.state, p.ended = "ended", self.now + 1
            for frame in self.frames:
                if frame.owner is p:
                    frame.owner = None
        else:
            raise ValueError(f"unknown system call {what}")

    def tick(self):
        if self.running is None and self.ready:
            self.running, self.used_slice = self.ready.popleft(), 0
            self.running.state = "running"
            self.switches += 1
        p = self.running
        for other in self.processes:
            other.waited += other.state == "ready"
            other.blocked += other.state == "blocked"
        self.trace += p.name[0] if p else "."
        self.idle += p is None
        if p:
            self.step(p)
            self.used_slice += 1
            if p.state != "running":
                self.running = None
            elif self.used_slice >= self.time_slice:   # a timer interrupt
                p.state = "ready"
                self.ready.append(p)
                self.running = None
        self.drive_tick()
        self.now += 1

    def run(self, limit=10_000):
        while any(p.state != "ended" for p in self.processes) and self.now < limit:
            self.tick()
        return self`, [
      ['wish: tuple = None', 'What the process is doing. After a page fault, the wish is still here, and is tried again. Real processors repeat the instruction in the same way.'],
      ['if not frame.used:', 'The clock rule. Marks are taken away as the hand goes round, so a page that is used often gets a new one in time.'],
      ['del frame.owner.table[frame.page]', 'The page belonged to somebody. Its owner will have a page fault the next time.'],
      ['if len(self.drive) == 1', 'The drive was idle and begins at once. Otherwise the request waits in the queue.'],
      ['# an interrupt: the drive is finished', 'The process that waited becomes ready. It does not run at once: it has to queue like everybody else.'],
      ['p.wish = next(p.program, ("exit", None))', 'When a program has nothing more to say, it ends.'],
      ['p.state, p.ended = "ended"', 'The system cleans up. Every frame of the process is free again.'],
      ['# a timer interrupt', 'The slice is used up. The process goes to the end of the queue, whether it likes it or not.'],
    ]) },
    { title: 'Let three programs run', text: 'An editor that waits a lot, and two that calculate. The end of the file runs 96 combinations of settings, and checks what must always be true.', code: source('try_os.py', `from os_sim import Machine

def editor():
    for n in range(4):
        yield "touch", n % 2
        yield "print", f"line {n + 1}"
        yield "read", n                        # waits for the drive again and again

def maths(rounds=9, pages=3):
    for n in range(rounds):
        yield "touch", n // 2 % pages
        yield "run", 4

def desktop(**settings):
    m = Machine(**settings)
    m.start("Editor", editor())
    m.start("Maths", maths())
    m.start("Zip", maths(8, 2))
    return m.run()

m = desktop()
print(m.trace)
print("name     ended  waited  blocked  faults")
for p in m.processes:
    print(f"{p.name:8}{p.ended:6}{p.waited:8}{p.blocked:9}{p.faults:8}")
print(f"idle {m.idle} of {m.now} ticks, {m.switches} switches, screen: {m.screen[:2]}")

print("\\nframes  ticks  idle  faults")
for frames in (2, 3, 4, 5, 7):
    m = desktop(frames=frames)
    print(f"{frames:6}{m.now:7}{m.idle:6}{sum(p.faults for p in m.processes):8}")

# What must always be true, whatever the settings.
stuck = set()
for frames in range(1, 9):
    for time_slice in (1, 2, 3, 10):
        for drive in (1, 4, 9):
            m = desktop(frames=frames, time_slice=time_slice, drive_ticks=drive)
            if not all(p.state == "ended" for p in m.processes):
                stuck.add(frames)              # a page is taken away before it was ever used
                continue
            assert len(m.trace) == m.now and all(f.owner is None for f in m.frames)
            assert m.screen.count("Editor: line 4") == 1
            for p in m.processes:                  # every tick is spent running, waiting or blocked
                ran = m.trace.count(p.name[0])
                assert ran + p.waited + p.blocked == p.ended, p
print("all checks passed. Never finished with", sorted(stuck), "frames and a fast drive")`, [
      ['yield "read", n', 'The editor asks for the drive after every line, and sleeps until it answers.'],
      ['yield "touch", n // 2 % pages', 'Each page is used twice in a row, and then the next one. Programs often behave like that.'],
      ['stuck.add(frames)', 'With too few frames, some settings never come to an end.'],
      ['assert ran + p.waited + p.blocked == p.ended', 'Every tick in the life of a process is spent in exactly one of three ways. If the sum is wrong, the simulation is wrong.'],
    ]) },
    { title: 'Read the result', text: 'Each letter in the first line is one tick: E, M and Z are the three programs, and a dot means that nobody could run.', output: `EMZ.EEE.MMMMMMZZZMMMEZZZMMZZZEEEZZMMMEEEMMMZZZMMMEEEZZZMMZZZEZZZMMMZZZMMMZZZMMMZZZMMMZZZMMMZZZMMMZZZMMMZMMMMM
name     ended  waited  blocked  faults
Editor      61      22       24       2
Maths      109      48       12       3
Zip        104      47       14       2
idle 2 of 109 ticks, 41 switches, screen: ['Editor: line 1', 'Editor: line 2']

frames  ticks  idle  faults
     2    117     3      14
     3    115     2      13
     4    115     2      13
     5    110     2       8
     7    109     2       7
all checks passed. Never finished with [1, 2] frames and a fast drive` },
    { title: 'Learn from the table', text: 'With seven frames, every page is fetched once: 2 for the editor, 3 and 2 for the others. With fewer, pages are thrown out and fetched again, and everything takes longer. Notice how little the number of ticks changes: while one process waits for the drive, the others work.' },
    { title: 'Meet a system that never finishes', text: 'With one or two frames and a very fast drive, nothing ends. A page arrives for one process. Before that process gets its turn, the page of another arrives and takes the same frame. Everybody works, and nobody gets on. This is **thrashing**, in its purest form. Real systems have rules against it. Can you find one?' },
  ],
  explanation: ['Waiting is the normal state of a program. A system is fast if somebody else can use the processor meanwhile. The two idle ticks at the beginning are the only moments when all three were waiting for the drive at once.', 'The parts hang together in surprising ways. A longer slice helps those who calculate, and lets the editor wait longer. More memory shortens the queue at the drive. A faster drive can even make things worse when memory is short, as the last line shows.', 'The checks at the end are worth more than the pretty output. A simulation that is wrong looks exactly as convincing as one that is right.'],
  tests: [test('Run `try_os.py`.', 'The trace, the two tables, and “all checks passed”.'), test('Set `time_slice` to 100.', 'Longer runs of the same letter, fewer switches, and the editor waits longer.'), test('Set `drive_ticks` to 40.', 'Many dots. Now the drive is the bottleneck, and no rule for the processor can help.'), test('Give the machine 20 frames.', 'No more than 7 page faults. More memory than needed brings nothing.')],
  result: 'A simulation of 140 lines in which you can change one rule, and see what it does to everything else.',
  real: ['It counts ticks. It does not run machine code, and there is no protection: a program is trusted to say what it wants.', 'Pages are never written back, all requests to the drive take the same time, and switching is free. In a real system all three matter.', 'Real kernels have many cores, thousands of tasks, and must react to devices at any moment. That is where most of their code and most of their mistakes come from.'],
  checked: 'Run with Python 3.12 on Windows 11. The output shown is the real one. 96 combinations of memory, slice and drive speed were run, and the checks at the end of `try_os.py` held in all that finished.',
  improvements: ['Repair the thrashing: a page that has just arrived must not be taken before it was used once.', 'Add the cost of a context switch, and find the best length of a slice.', 'Mark pages as changed when they are written, and write them back before the frame is used again.', 'Add pipes: `("send", name, text)` and `("receive",)`. Then build two programs that wait for each other for ever, and let the machine notice.', 'Turn the trace into a drawing with one row for each process.'],
  references: [cite('ostepProcess', 'States of a process, and what happens when it waits.'), cite('ostepReplace', 'Page replacement, and thrashing.'), cite('ostepDevices', 'Interrupts and devices that work on their own.'), cite('xv6', 'A real teaching system that you can read from beginning to end.')],
} satisfies SystemProject
