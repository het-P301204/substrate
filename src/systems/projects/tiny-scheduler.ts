import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, source, test } from './write'

export default {
  id: 'tiny-scheduler',
  objective: 'Build a scheduler that runs many tasks on one thread, with priorities, sleeping and waiting for events, and then find and cure starvation.',
  prerequisites: [need('CPU scheduling', '/learn/cpu-scheduling'), need('Locks, races and deadlocks', '/learn/locks-and-deadlocks'), need('Project: schedule four jobs', '/systems/projects/scheduling-by-hand'), need('Drawing: a scheduler at work', '/visualizations/rtos-scheduler')],
  setup: ['Python 3, and nothing else.', 'If generators are new to you, try this first: a function with `yield` in it stops there, and goes on from the same place when you call `next` again. That is all we need to pause a task.'],
  steps: [
    { title: 'What is a task?', text: 'A real kernel saves the registers of a thread and loads those of another. Python cannot do that, but a generator keeps its place and its variables by itself. So each `yield` in a task means: **I give the processor back.** That is cooperative scheduling. A task that never yields would block everything.' },
    { title: 'Write the scheduler', text: 'Each priority has a queue of its own. `tick` does one round: wake those whose time has come, pick the first from the most important queue, let it run to its next `yield`, and look at what it wants.', code: source('scheduler.py', `"""A small cooperative scheduler. A task is a generator: each \`yield\` gives the processor back."""
from collections import deque
from itertools import count


class Sleep:
    def __init__(self, ticks):
        self.ticks = ticks


class Wait:
    """Sleep until someone calls wake() on the same event."""
    def __init__(self, event):
        self.event = event


class Task:
    numbers = count(1)

    def __init__(self, work, name, priority):
        self.work, self.name, self.base = work, name, priority
        self.priority = priority               # 0 is the most urgent
        self.number, self.waited, self.runs, self.wake_at = next(Task.numbers), 0, 0, 0


class Scheduler:
    def __init__(self, levels=4, patience=None):
        self.ready = [deque() for _ in range(levels)]   # one queue for each priority
        self.asleep, self.events = [], {}
        self.patience = patience               # turns of waiting that raise a task by one level
        self.now, self.log = 0, []

    def add(self, work, name, priority=2):
        task = Task(work, name, priority)
        self.ready[priority].append(task)
        return task

    def wake(self, event):
        for task in self.events.pop(event, []):
            self.make_ready(task)

    def make_ready(self, task):
        task.waited, task.priority = 0, task.base
        self.ready[task.priority].append(task)

    def pick(self):
        return next((queue.popleft() for queue in self.ready if queue), None)

    def age(self):
        """The cure for starvation: whoever waits long enough moves up."""
        for level in range(1, len(self.ready)):
            for task in list(self.ready[level]):
                task.waited += 1
                if task.waited >= self.patience:
                    self.ready[level].remove(task)
                    task.priority, task.waited = level - 1, 0
                    self.ready[level - 1].append(task)

    def tick(self):
        for task in [t for t in self.asleep if t.wake_at <= self.now]:
            self.asleep.remove(task)
            self.make_ready(task)
        task = self.pick()
        self.now += 1
        if task is None:
            self.log.append(".")               # nobody is ready: the processor rests
            return
        self.log.append(task.name[0])
        task.runs += 1
        if self.patience:
            self.age()
        try:
            wish = next(task.work)             # let it run until its next yield
        except StopIteration:
            return                             # finished. It is in no queue any more
        if isinstance(wish, Sleep):
            task.wake_at = self.now + wish.ticks
            self.asleep.append(task)
        elif isinstance(wish, Wait):
            self.events.setdefault(wish.event, []).append(task)
        else:
            self.make_ready(task)

    def run(self, ticks):
        end = self.now + ticks
        while self.now < end and (any(self.ready) or self.asleep):
            self.tick()
        return "".join(self.log)`, [
      ['self.ready = [deque()', 'Taking the first and adding at the end are quick, however long the queue is.'],
      ['task.waited, task.priority = 0, task.base', 'Whoever had moved up goes back to its own level after it has run.'],
      ['return next((queue.popleft()', 'The first task of the first queue that is not empty.'],
      ['def age(self)', 'Everybody who is ready, but not running, gets a little older.'],
      ['self.log.append(".")', 'Nobody wants to run. A real kernel puts the processor to sleep here.'],
      ['wish = next(task.work)', 'The context switch: from here, the task runs until it yields.'],
      ['except StopIteration', 'The function has reached its end.'],
      ['elif isinstance(wish, Wait)', 'It goes on a list of its own, and costs nothing until someone calls `wake`.'],
    ]) },
    { title: 'Let four stories run', text: 'Each letter in the output is one tick, and says who had the processor.', code: source('try_scheduler.py', `from scheduler import Scheduler, Sleep, Wait

def busy(steps):
    for _ in range(steps):
        yield

def blinker(log):
    while True:
        log.append("blink")
        yield Sleep(4)

# 1. Equal priority: everyone in turn.
s = Scheduler()
for name in "ABC":
    s.add(busy(3), name)
print("in turn:      ", s.run(30))

# 2. Priority: the urgent task runs first, and sleeping leaves room for others.
s, log = Scheduler(), []
s.add(blinker(log), "Blink", priority=0)
s.add(busy(8), "Work", priority=2)
print("with sleeping:", s.run(12))

# 3. Starvation, and its cure.
for patience in (None, 5):
    s = Scheduler(patience=patience)
    s.add(busy(1000), "High", priority=0)
    low = s.add(busy(1000), "Low", priority=2)
    print(f"patience {patience}:".ljust(15), s.run(40), f"Low ran {low.runs} times")

# 4. One task waits for another.
s, box = Scheduler(), []
def reader():
    while not box:
        yield Wait("post")
    print("the reader got:", box.pop())
def writer():
    yield Sleep(3)
    box.append("a letter")
    s.wake("post")
s.add(reader(), "Reader")
s.add(writer(), "Writer")
print("waiting:      ", s.run(30))`, [
      ['yield Sleep(4)', 'Woken after four ticks. In between, others can use the processor.'],
      ['for patience in (None, 5)', 'The same two tasks, without and with ageing.'],
      ['while not box', 'Check again after waking up. Between the call and your turn, somebody else may have been faster.'],
    ]) },
    { title: 'Read the traces', text: 'In the third line, Low never runs, although it is ready all the time: it **starves**. In the fourth, it gets a turn after every ten ticks. It waits five to climb from level 2 to 1, and five more to reach level 0.', output: `in turn:       ABCABCABCABC
with sleeping: BWWWWBWWWWBW
patience None:  HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH Low ran 0 times
patience 5:     HHHHHHHHHHLHHHHHHHHHHLHHHHHHHHHHLHHHHHHH Low ran 3 times
the reader got: a letter
waiting:       RW...WR` },
    { title: 'Break it on purpose', text: 'Write a task that calculates for a long time without a `yield`. Nothing else runs, and no priority helps. This is the weakness of every cooperative system, and the reason why real ones let a timer interrupt take the processor away.' },
  ],
  explanation: ['There are three places where a task can be: ready, asleep or waiting for an event. Only the ready ones cost the scheduler time. That is why a computer with 300 processes can rest nearly all the time.', 'Fixed priorities are a promise to the important, paid for by the others. **Ageing** limits the price: whoever waits long enough becomes important for one turn.', 'The loop `while not box: yield Wait(…)` looks careful, and it has to be. Waking up only means that something happened. It does not mean that it is still true when you get your turn.'],
  tests: [test('Run three tasks of equal priority.', 'ABCABCABCABC. The last round is only the end of each function.'), test('Let the urgent task sleep.', 'BWWWWBWWWWBW. The other one gets four ticks in between.'), test('Set `patience` to 20.', 'Low gets its first turn after 40 ticks, not after 10.'), test('Call `wake` for an event nobody waits for.', 'Nothing happens, and nothing is remembered. Think about what that means for a writer that is faster than its reader.')],
  result: 'A scheduler of 88 lines, with a trace that shows every decision.',
  real: ['A real scheduler is preemptive: a timer interrupt stops a task at any instruction, so shared data needs locks. Here, a task can only be interrupted at a `yield`, and that is why it needs none.', 'It has to decide in well under a microsecond, for many cores at once, and may not search through lists as `age` does.', 'Python’s own `asyncio` works like this project, with files and network connections as the events.'],
  checked: 'Run with Python 3.12 on Windows 11. The traces shown are the real output.',
  improvements: ['Replace priorities by shares: count what each task has used, and always take the one with the least. That is the idea behind fair scheduling.', 'Add a lock with a queue of waiters. Then build a deadlock, and let the scheduler find it: everybody waits, and nobody sleeps.', 'Add the average waiting time of each task to the report, and compare it with your drawings from the paper project.', 'Give each task a deadline, and always run the one whose deadline is nearest.'],
  references: [cite('ostepScheduling', 'Rules, and how to judge them.'), cite('ostepFeedback', 'Priorities that change, and ageing.'), cite('freertosTasks', 'Tasks with priorities in a small real system.')],
} satisfies SystemProject
