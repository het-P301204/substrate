/** What an operating system decides, as plain calculations. No drawing here. */
import type { Frame } from '../types'

/* ---- Scheduling ---- */
export type Rule = 'fcfs' | 'sjf' | 'srtf' | 'rr' | 'priority'
export interface Job { name: string; arrives: number; needs: number; /** 1 is the most important. */ rank: number }
export interface JobResult { done: number; turnaround: number; waits: number; first: number }
export interface Plan { /** Who has the core in each unit of time. −1 is idle, −2 a change. */ core: number[]; /** Who was ready but had to wait. */ queue: number[][]; results: JobResult[]; waits: number; response: number; turnaround: number; switches: number }
export const IDLE = -1, CHANGE = -2
/** One core, whole units of time. `cost` units are lost at each change from one job to another. */
export function plan(jobs: Job[], rule: Rule, slice = 2, cost = 0): Plan {
  const left = jobs.map((j) => j.needs), core: number[] = [], queue: number[][] = [], first = jobs.map(() => -1), done = jobs.map(() => 0)
  let line: number[] = [], now = -1, used = 0, last = -1, t = 0, switches = 0, changing = 0
  const enter = () => jobs.forEach((j, i) => { if (j.arrives === t) line.push(i) })
  const best = (key: (i: number) => number) => line.reduce((a, b) => (key(b) < key(a) ? b : a), line[0])
  const choose = () => (rule === 'sjf' || rule === 'srtf' ? best((i) => left[i]) : rule === 'priority' ? best((i) => jobs[i].rank) : line[0])
  enter()
  while (t < 400 && left.some((n) => n > 0)) {
    // A more urgent job takes the core at once, under the rules that allow it.
    if (now >= 0 && !changing && line.length) { const c = choose(); if ((rule === 'srtf' && left[c] < left[now]) || (rule === 'priority' && jobs[c].rank < jobs[now].rank)) { line.push(now); now = -1 } }
    if (now < 0 && line.length) { now = choose(); line = line.filter((i) => i !== now); used = 0; if (last >= 0 && last !== now) { switches++; changing = cost } last = now }
    queue.push([...line, ...(changing ? [now] : [])])
    if (changing) { core.push(CHANGE); changing--; t++; enter(); continue }
    if (now < 0) { core.push(IDLE); t++; enter(); continue }
    if (first[now] < 0) first[now] = t
    core.push(now); left[now]--; used++; t++; enter()
    if (!left[now]) { done[now] = t; now = -1 } else if (rule === 'rr' && used >= slice) { if (line.length) { line.push(now); now = -1 } else used = 0 }
  }
  const results = jobs.map((j, i) => ({ done: done[i], turnaround: done[i] - j.arrives, waits: done[i] - j.arrives - j.needs, first: first[i] - j.arrives })), mean = (key: keyof JobResult) => results.reduce((s, r) => s + r[key], 0) / jobs.length
  return { core, queue, results, waits: mean('waits'), response: mean('first'), turnaround: mean('turnaround'), switches }
}

/* ---- Page replacement ---- */
export type PageRule = 'fifo' | 'lru' | 'clock' | 'best'
export interface Paging { rule: PageRule; asks: number[]; at: number; frames: (number | undefined)[]; /** Marks of the clock rule. */ marks: boolean[]; hand: number; hit?: boolean; out?: number; slot?: number; faults: number; hits: number; /** What was in memory after each request, for the table. */ past: { page: number; hit: boolean; frames: (number | undefined)[] }[] }
export function paging(asks: number[], size: number, rule: PageRule): Frame<Paging>[] {
  let x: Paging = { rule, asks, at: -1, frames: Array(size).fill(undefined), marks: Array(size).fill(false), hand: 0, faults: 0, hits: 0, past: [] }
  const came = new Map<number, number>(), used = new Map<number, number>(), out: Frame<Paging>[] = [{ text: `A program will ask for ${asks.length} pages. There is room for ${size}. All places are empty.`, lit: ['memory'], state: x }]
  asks.forEach((page, at) => {
    const frames = [...x.frames], marks = [...x.marks]; let { hand } = x, slot = frames.indexOf(page), gone: number | undefined, text = '', lit = ['requests', 'memory']
    const hit = slot >= 0
    if (hit) text = `Page ${page} is in memory. Nothing to do${rule === 'clock' ? ' but set its mark' : ''}.`
    else {
      slot = frames.indexOf(undefined)
      if (slot >= 0) { text = `Page ${page} is not there: a page fault. A place is free, so it goes there.`; if (rule === 'clock') hand = (slot + 1) % size }
      else {
        const pick = (key: (p: number) => number) => frames.reduce<number>((a, _, i) => (key(frames[i]!) < key(frames[a]!) ? i : a), 0)
        let why = ''
        if (rule === 'fifo') { slot = pick((p) => came.get(p)!); why = 'It came first' }
        else if (rule === 'lru') { slot = pick((p) => used.get(p)!); why = 'It has not been used for longest' }
        else if (rule === 'best') { const next = (p: number) => { const i = asks.indexOf(p, at + 1); return i < 0 ? Infinity : i }; slot = pick((p) => -next(p)); why = next(frames[slot]!) === Infinity ? 'It is never needed again' : 'It is needed again last' }
        else { let passed = 0; while (marks[hand]) { marks[hand] = false; hand = (hand + 1) % size; passed++ } slot = hand; hand = (hand + 1) % size; why = passed ? `The hand passed ${passed} ${passed === 1 ? 'page' : 'pages'} with a mark and took the marks away. This one had none` : 'The hand points to it, and it has no mark' }
        gone = frames[slot]; text = `Page ${page} is not there, and memory is full. Page ${gone} has to go. ${why}.`; lit = [...lit, 'victim']
      }
      frames[slot] = page; came.set(page, at)
    }
    marks[slot] = true; used.set(page, at)
    x = { ...x, at, frames, marks, hand, hit, out: gone, slot, faults: x.faults + Number(!hit), hits: x.hits + Number(hit), past: [...x.past, { page, hit, frames }] }
    out.push({ text, lit, state: x })
  })
  return out
}
export const requests: Record<string, number[]> = { usual: [7, 1, 2, 7, 3, 7, 4, 1, 7, 2], loop: [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4], textbook: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], places: [1, 2, 1, 2, 1, 3, 4, 3, 4, 3, 5, 5] }

/* ---- Context switch ---- */
export interface Registers { pc: string; sp: string; r1: number; r2: number }
export interface Switching { cpu: Registers; owner: 'a' | 'b' | 'kernel'; saved: { a: Registers; b: Registers }; map: 'a' | 'b'; moving?: 'save' | 'load' | 'map'; /** The timer has just rung. */ ring?: boolean; ran: { a: number; b: number }; mode: 'user' | 'kernel' }
export function switching(threads: boolean): Frame<Switching>[] {
  const A: Registers = { pc: '1040', sp: '7F20', r1: 12, r2: 7 }, B: Registers = { pc: threads ? '1210' : '1040', sp: threads ? '6E80' : '7E40', r1: 300, r2: 5 }, two = threads ? 'Thread' : 'Process', on = (r: Registers, n: number): Registers => ({ ...r, pc: (parseInt(r.pc, 16) + 8).toString(16), r1: r.r1 + n })
  let x: Switching = { cpu: A, owner: 'a', saved: { a: { ...A, pc: '1038', r1: 11 }, b: B }, map: 'a', ran: { a: 0, b: 0 }, mode: 'user' }
  const out: Frame<Switching>[] = [], add = (text: string, lit: string[], change: Partial<Switching>) => { x = { ...x, moving: undefined, ring: undefined, ...change }; out.push({ text, lit, state: x }) }
  add(`${two} A is running. Its numbers are in the registers of the core. B is waiting, and its registers are only a copy in memory.`, ['core', 'a'], {})
  add('A goes on, instruction by instruction. The program counter moves, and register 1 changes. The copy of A in memory is out of date by now.', ['core'], { cpu: on(A, 1), ran: { a: 1, b: 0 } })
  add('The timer rings. The core stops after the current instruction, changes to kernel mode and jumps to the kernel. A has not been asked.', ['timer', 'kernel'], { owner: 'kernel', mode: 'kernel', ring: true })
  const a2 = on(A, 1)
  add('The kernel writes all registers of A into its control block. From now on, the core may forget them.', ['kernel', 'a'], { saved: { ...x.saved, a: a2 }, moving: 'save' })
  add('The scheduler looks at who is ready, and chooses B.', ['kernel', 'b'], {})
  if (threads) add('A and B are threads of the same process. They share their memory, so the page table stays as it is.', ['map'], {})
  else add('The core gets the page table of B. From now on, address 1040 means a different place in memory. The TLB entries of A are of no use to B.', ['map'], { map: 'b', moving: 'map' })
  add('The registers of B are loaded from its control block, the program counter last.', ['kernel', 'b', 'core'], { cpu: B, moving: 'load' })
  add('Back to user mode. B goes on exactly where it was stopped, and notices nothing. All of this took a few microseconds.', ['core', 'b'], { owner: 'b', mode: 'user', cpu: on(B, 1), ran: { a: 1, b: 1 } })
  const b2 = on(B, 1)
  add('Later the timer rings again, and the same happens in the other direction.', ['timer', 'kernel', 'b'], { owner: 'kernel', mode: 'kernel', saved: { a: a2, b: b2 }, moving: 'save', ring: true })
  add(`A has its old numbers back${threads ? '' : ' and its own page table'}. For A, no time has passed.`, ['core', 'a', 'map'], { owner: 'a', mode: 'user', cpu: a2, map: 'a', moving: 'load' })
  return out
}

/* ---- Stack and heap ---- */
export type Bug = 'none' | 'leak' | 'after' | 'deep'
export interface StackFrame { name: string; vars: [name: string, value: string][] }
export interface Block { id: number; at: number; size: number; name: string; state: 'used' | 'free' | 'lost' }
export interface Areas { line: number; stack: StackFrame[]; heap: Block[]; trouble?: string }
export const HEAP = 16
export const program: Record<Bug, string[]> = {
  none: ['int main(void) {', '  int n = 3;', '  int *list = malloc(6);', '  list[0] = square(n);', '  char *name = malloc(4);', '  free(list);', '  int *big = malloc(8);', '  free(name); free(big);', '}', 'int square(int x) { return x * x; }'],
  leak: ['int main(void) {', '  for (int i = 0; i < 4; i++)', '    show(i);', '}', 'void show(int i) {', '  char *text = malloc(5);', '  print(text, i);', '  // free(text) is missing', '}'],
  after: ['int main(void) {', '  char *user = malloc(6);', '  copy(user, "guest");', '  free(user);', '  char *role = malloc(6);', '  copy(role, "admin");', '  print(user);', '}'],
  deep: ['int main(void) {', '  count(1);', '}', 'int count(int n) {', '  return count(n + 1);', '}'],
}
/** First place that is large enough. */
const place = (heap: Block[], size: number) => { let at = 0; for (const b of heap.filter((x) => x.state !== 'free').sort((p, q) => p.at - q.at)) { if (b.at - at >= size) return at; at = b.at + b.size } return HEAP - at >= size ? at : -1 }
export function areas(bug: Bug): Frame<Areas>[] {
  const out: Frame<Areas>[] = []; let stack: StackFrame[] = [], heap: Block[] = [], id = 0
  const add = (line: number, text: string, lit: string[], trouble?: string) => out.push({ text, lit, state: { line, stack: stack.map((f) => ({ ...f, vars: [...f.vars] })), heap: heap.map((b) => ({ ...b })), trouble } })
  const enter = (name: string, vars: StackFrame['vars'] = []) => { stack = [...stack, { name, vars }] }, leave = () => { stack = stack.slice(0, -1) }, set = (name: string, value: string) => { const top = stack.at(-1)!; stack = [...stack.slice(0, -1), { ...top, vars: [...top.vars.filter(([n]) => n !== name), [name, value]] }] }
  const get = (name: string, size: number) => { const at = place(heap, size); if (at >= 0) heap = [...heap.filter((b) => b.state !== 'free' || b.at + b.size <= at || b.at >= at + size), { id: ++id, at, size, name, state: 'used' }]; return at }
  const free = (name: string) => { heap = heap.map((b) => (b.name === name && b.state === 'used' ? { ...b, state: 'free' } : b)) }
  const spot = (at: number) => `heap + ${at}`
  if (bug === 'none') {
    enter('main'); add(0, 'main begins. It gets a frame on the stack, with room for its variables.', ['stack'])
    set('n', '3'); add(1, 'n is an ordinary variable. It lives in the frame, and will vanish with it.', ['stack'])
    set('list', spot(get('list', 6))); add(2, 'malloc asks for memory on the heap. The block lies there. Only its address is on the stack.', ['stack', 'heap'])
    enter('square', [['x', '3']]); add(9, 'A call puts a new frame on top. x is a copy of n.', ['stack'])
    leave(); add(3, 'square returns, and its frame is gone. No one had to tidy up.', ['stack', 'heap'])
    set('name', spot(get('name', 4))); add(4, 'A second block, behind the first.', ['heap'])
    free('list'); add(5, 'free gives the first block back. list still holds its address, but may no longer use it.', ['heap', 'stack'])
    const at = get('big', 8); set('big', at < 0 ? 'NULL' : spot(at)); add(6, at < 0 ? 'Twelve places are free, but no eight of them lie side by side: six at the front, six at the end. malloc fails and returns NULL. This is fragmentation.' : 'There is room for the third block.', ['heap', 'gap'], at < 0 ? 'No eight places side by side' : undefined)
    free('name'); free('big'); heap = []; add(7, 'All blocks are given back. Neighbouring free pieces are joined to one large one.', ['heap'])
    leave(); add(8, 'main ends. The stack is empty, and so is the heap.', ['stack', 'heap'])
  } else if (bug === 'leak') {
    enter('main', [['i', '0']]); add(1, 'main will call show four times.', ['stack'])
    for (let i = 0; i < 4; i++) {
      stack = [{ name: 'main', vars: [['i', String(i)]] }]; enter('show', [['i', String(i)]]); const at = get(`text ${i + 1}`, 5); set('text', at < 0 ? 'NULL' : spot(at))
      add(5, at < 0 ? 'The fourth call finds no room. malloc returns NULL, and a program that does not check this ends here.' : `Call ${i + 1} takes five places from the heap.`, ['stack', 'heap', ...(at < 0 ? ['gap'] : [])], at < 0 ? 'Out of memory' : undefined)
      leave(); heap = heap.map((b) => (b.state === 'used' ? { ...b, state: 'lost' } : b)); if (at < 0) break
      add(8, 'show returns. Its frame is gone, and with it the only copy of the address. The block is still taken, and nobody can ever give it back. This is a leak.', ['heap', 'gap'], `${heap.reduce((s, b) => s + b.size, 0)} of ${HEAP} places lost`)
    }
  } else if (bug === 'after') {
    enter('main'); set('user', spot(get('user', 6))); add(1, 'user points to a new block on the heap.', ['stack', 'heap'])
    add(2, 'The text “guest” is written there.', ['heap'])
    free('user'); add(3, 'The block is given back. But user still holds the address, and nothing prevents its use.', ['stack', 'heap', 'gap'])
    set('role', spot(get('role', 6))); add(4, 'The next request gets the same place, because it is free. Now two pointers lead to one block.', ['stack', 'heap'])
    add(5, '“admin” is written there.', ['heap'])
    add(6, 'The program prints user, and gets “admin”. It used memory after giving it back. In a real program, someone else could now decide what stands there.', ['stack', 'heap', 'gap'], 'user and role are the same place')
  } else {
    enter('main'); add(1, 'main calls count.', ['stack'])
    for (let n = 1; n <= 7; n++) { enter('count', [['n', String(n)]]); if (n < 7) add(4, n === 1 ? 'count calls itself before it returns. So its frame has to stay.' : `Call ${n}. Another frame, and none is ever given back.`, ['stack']) }
    add(4, 'The stack has reached its limit. Below it lies a page that nobody may touch. The processor raises a fault, and the system ends the program: stack overflow.', ['stack', 'gap'], 'The stack is full')
  }
  return out
}

/* ---- File system ---- */
export interface Inode { id: number; size: number; blocks: number[]; links: number }
export interface FileState { names: [name: string, inode: number][]; inodes: Inode[]; /** What lies in each block, even if it is free. */ blocks: string[]; used: boolean[]; journal: string[]; pending: string[]; touched: string[]; broken?: string }
export type Act = 'write' | 'rename' | 'delete' | 'crash'
const files: FileState = { names: [['notes.txt', 1], ['photo.jpg', 2]], inodes: [{ id: 1, size: 8, blocks: [0, 1], links: 1 }, { id: 2, size: 12, blocks: [2, 3, 5], links: 1 }], blocks: ['Buy m', 'ilk', 'img 1', 'img 2', '', 'img 3', '', '', '', '', '', ''], used: [true, true, true, true, false, true, false, false, false, false, false, false], journal: [], pending: [], touched: [] }
export const BLOCKS = 12
/** Is every used block claimed by exactly one file, and every claimed block marked as used? */
export function sound(x: FileState) { const claimed = x.inodes.flatMap((i) => i.blocks); return new Set(claimed).size === claimed.length && x.used.every((u, b) => u === claimed.includes(b)) && x.names.every(([, i]) => x.inodes.some((n) => n.id === i)) && x.inodes.every((i) => i.links === x.names.filter(([, n]) => n === i.id).length) }
export function filing(act: Act, journal: boolean): Frame<FileState>[] {
  let x = files; const out: Frame<FileState>[] = [], add = (text: string, lit: string[], change: Partial<FileState> = {}) => { x = { ...x, touched: [], ...change }; out.push({ text, lit, state: x }) }
  add('A small drive with twelve blocks. Names lead to inodes, and inodes lead to blocks. The photo is not in one piece, and that does not matter.', ['names', 'inodes', 'blocks'])
  if (act === 'rename') {
    add('Rename “photo.jpg” to “beach.jpg”. The file system looks for the name in the directory.', ['names'], { touched: ['name photo.jpg'] })
    add('Only the directory entry changes. The inode and all blocks stay as they are. That is why renaming takes the same time for any size.', ['names'], { names: [['notes.txt', 1], ['beach.jpg', 2]], touched: ['name beach.jpg'] })
    return out
  }
  if (act === 'delete') {
    add('Delete “photo.jpg”. First its name is taken out of the directory.', ['names'], { names: [['notes.txt', 1]], inodes: files.inodes.map((i) => (i.id === 2 ? { ...i, links: 0 } : i)) })
    add('No name leads to inode 2 any more, so the inode is given back.', ['inodes'], { inodes: [files.inodes[0]], touched: ['inode 2'] })
    add('Its blocks are marked as free. Nothing in them was erased. Until something else is written there, the photo could be found again. An SSD is usually told that the blocks are free, and may empty them soon.', ['map', 'blocks'], { used: x.used.map((u, b) => u && ![2, 3, 5].includes(b)), touched: ['block 2', 'block 3', 'block 5'] })
    return out
  }
  const crash = act === 'crash', text = ['Hello', ' you!'], where = [4, 6], inode: Inode = { id: 3, size: 10, blocks: where, links: 1 }
  add('A program saves a new file, “hello.txt”, which needs two blocks. The file system looks for free ones in the map: 4 and 6.', ['map'], { touched: ['block 4', 'block 6'] })
  add('The content is written first.', ['blocks'], { blocks: x.blocks.map((b, i) => (where.includes(i) ? text[where.indexOf(i)] : b)), touched: ['block 4', 'block 6'] })
  const plans = ['blocks 4, 6 used', 'inode 3', 'name hello.txt']
  if (journal) add('Three records have to change together: map, inode and directory. The journal notes all three, and then a mark that the note is complete.', ['journal'], { journal: [...plans, 'complete'] })
  add('Now the real places. The map says: blocks 4 and 6 are taken.', ['map'], { used: x.used.map((u, i) => u || where.includes(i)), touched: ['block 4', 'block 6'] })
  if (crash) {
    add(journal ? 'The power fails. Inode and name are missing. But the journal is complete.' : 'The power fails. The map says that two blocks are taken, but no file owns them. The records contradict one another.', ['map', 'inodes', 'names'], { broken: 'power cut' })
    if (!journal) { add('After the restart, a checking program has to compare the whole drive with its records. On large drives that took hours. Here it finds two blocks without an owner, and frees them. The new file is lost.', ['map', 'blocks'], { used: files.used, broken: undefined, touched: ['block 4', 'block 6'] }); return out }
    add('After the restart, the file system reads its journal and simply does the three changes again. It takes a moment, whatever the size of the drive.', ['journal', 'inodes', 'names'], { inodes: [...files.inodes, inode], names: [...files.names, ['hello.txt', 3]], broken: undefined, touched: ['inode 3', 'name hello.txt'] })
  } else {
    add('Inode 3 gets the size and the places.', ['inodes'], { inodes: [...files.inodes, inode], touched: ['inode 3'], names: [...files.names], })
    add('At last the directory gets the name. From now on, others can find the file.', ['names'], { names: [...files.names, ['hello.txt', 3]], touched: ['name hello.txt'] })
  }
  if (journal) add('Everything is in place, so the note in the journal can be forgotten.', ['journal'], { journal: [] })
  return out
}

/* ---- Bottlenecks ---- */
export type Work = 'sums' | 'mixed' | 'files'
export interface Load { programs: number; cores: number; ram: number; fast: boolean; work: Work }
/** Time that one task needs from the processor and the drive, in milliseconds, and the memory it takes, in gigabytes. */
const demand: Record<Work, { cpu: number; reads: number; gb: number }> = { sums: { cpu: 90, reads: 0, gb: 0.5 }, mixed: { cpu: 30, reads: 1, gb: 1.5 }, files: { cpu: 8, reads: 4, gb: 1 } }
export const SYSTEM_GB = 2
/** A closed queueing network: programs that calculate, then wait for the drive, and begin again. Solved exactly by mean value analysis, with several cores approximated in Seidmann’s way. */
export function throughput(cpu: number, disk: number, n: number, cores: number) {
  let [qc, qd] = [0, 0], x = 0, r = 0
  const c = cpu / cores, wait = (cpu * (cores - 1)) / cores
  for (let k = 1; k <= n; k++) { const rc = c * (1 + qc), rd = disk * (1 + qd); r = rc + wait + rd; x = k / r; qc = x * rc; qd = x * rd }
  return { /** Tasks in a millisecond. */ x, r, cpu: x * c, disk: x * disk }
}
export function bottleneck(l: Load) {
  const d = demand[l.work], need = SYSTEM_GB + l.programs * d.gb, over = Math.max(0, need / l.ram - 1), seek = l.fast ? 0.2 : 10
  // Memory that does not fit is fetched from the drive again and again.
  const swaps = over * 40, disk = (d.reads + swaps) * seek, solve = (n: number) => throughput(d.cpu, disk, n, l.cores), now = solve(l.programs)
  const parts = [['processor', now.cpu], ['drive', now.disk]] as const, busy = parts[0][1] >= parts[1][1] ? parts[0] : parts[1]
  const narrow = over > 0 && now.disk > now.cpu ? 'memory' : busy[1] > 0.85 ? busy[0] : over > 0 ? 'memory' : 'none'
  return { ...l, need, over, disk, tasks: now.x * 1000, answer: now.r, cpu: now.cpu, drive: now.disk, memory: Math.min(1, need / l.ram), narrow, curve: Array.from({ length: 24 }, (_, i): [number, number] => { const n = i + 1, o = Math.max(0, (SYSTEM_GB + n * d.gb) / l.ram - 1); return [n, throughput(d.cpu, (d.reads + o * 40) * seek, n, l.cores).x * 1000] }) }
}
export type LoadState = ReturnType<typeof bottleneck>
