import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'stack-and-function-calls',
  intro: {
    what: 'When a program calls a function, the processor jumps to another place, and must later find its way back. The stack is the memory in which it keeps the way back, together with everything the function needs for itself.',
    why: 'Programs are made of functions that call other functions. Each needs a few registers and some space, and there are only a few registers for all of them.',
    problem: 'Any function can be called from many places, and can even call itself. So neither the way back nor the local variables can have one fixed place in memory. They need a fresh one for each call, and it has to vanish afterwards.',
    where: 'In every running program. The list of functions that you see in an error message, the stack trace, is read from exactly this memory.',
    engineer: 'The stack explains crashes, debugger views, the cost of calls, and why endless recursion ends as it does. It is also where the most famous security holes lie, and the reason for several protections in modern processors.',
  },
  simple: [
    { type: 'statement', text: 'You are reading a book and find a word you do not know. You put a bookmark in, take the dictionary, and look it up. Its explanation contains another strange word. Bookmark again, next book.' },
    'After a while you have a small pile of books on the table, each with a bookmark. When you understand the last word, you put that book away and go on in the one **below** it, exactly at the bookmark. In the end you are back in your story.',
    'A processor works like this. Calling a function means: put a bookmark, go somewhere else, and come back. The pile is called the **[[stack]]**. The bookmark is the **return address**. And because you always come back from the last call first, a pile is precisely the right order.',
    'In each book lies not only a bookmark but also a slip of paper with your notes. That is the space for the **local variables** of a function. When the function is finished, its book goes back on the shelf, and the slip is gone with it.',
    'If a function calls itself for ever, the pile grows until it reaches the ceiling. The program is then stopped with the message **stack overflow**.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Stack', body: 'A region of memory for running functions. It grows with every call and shrinks with every return.', term: 'stack' },
      { name: 'Stack pointer', body: 'A register with the address of the top of the pile. On nearly all processors the stack grows **downwards**, towards smaller addresses.' },
      { name: 'Return address', body: 'The address of the instruction after the call. There the program goes on.' },
      { name: 'Frame', body: 'The part of the stack that belongs to one call: saved registers, local variables, sometimes the return address.' },
      { name: 'Push and pop', body: 'Put something on top, and take it off again.' },
      { name: 'Calling convention', body: 'The agreement about who may change which register and where arguments lie.', term: 'calling-convention' },
    ] },
    'The agreement is important, because caller and function are often written by different people, in different languages, and compiled years apart. Both must find the arguments in the same place. And both must know which registers survive a call.',
    'So registers are divided into two groups. Some may be used by any function without asking. If the caller still needs their contents, it must save them **before** the call. The others must look the same afterwards. A function that wants to use one has to save it first and restore it at the end.',
  ],
  inside: [
    { type: 'walk', title: 'A call and its return', diagram: {
      label: 'A caller puts arguments in registers and calls. The function makes a frame on the stack, works, removes it and returns.',
      nodes: { caller: ['Caller', 0, 0, 'code'], args: ['Argument registers', 1, 0, 'logic'], link: ['Return address', 0, 1, 'logic'], callee: ['Function', 2, 0, 'code'], stack: ['Its frame on the stack', 2, 1, 'connection'], result: ['Result register', 1, 1, 'logic'] },
      links: ['caller>args', 'args>callee', 'caller>link: call', 'callee<>stack', 'stack>result'],
    }, steps: [
      { title: 'Lay out the arguments', body: 'The caller puts the arguments in the agreed registers. The first is in a0 on RISC-V, in w0 or x0 on ARM64.', technical: 'More arguments than registers go onto the stack: after 8 on ARM64 and RISC-V, after 6 on Linux and 4 on Windows for x86-64.', at: ['caller', 'args'] },
      { title: 'Call', body: 'One instruction does two things: it notes the address of the next instruction, and jumps to the function.', technical: 'x86 `call` pushes the return address onto the stack. ARM64 `bl` puts it in x30, RISC-V `jal ra` in ra. If the function calls others, it must save that register itself.', at: ['caller', 'link'] },
      { title: 'Make room', body: 'The function lowers the stack pointer. The space that opens up belongs to it alone. There it saves the registers it is going to need.', technical: 'This is the prologue. The three conventions all want the stack pointer to be a multiple of 16 at calls.', at: ['callee', 'stack'] },
      { title: 'Work', body: 'Local variables that do not fit in registers live in the frame, at fixed distances from the stack pointer.', at: ['callee', 'stack'] },
      { title: 'Leave everything as it was', body: 'It puts the result in the agreed register, restores what it had saved, and raises the stack pointer again. Nothing is erased. The space just counts as free.', at: ['stack', 'result'] },
      { title: 'Return', body: 'The processor jumps to the noted address. The caller goes on as if nothing had happened, only with a result.', technical: 'x86 `ret` pops the address from the stack. On ARM64 and RISC-V, `ret` jumps to the link register.', at: ['link', 'caller', 'result'] },
    ] },
    'Here is a function that calls itself. It calculates the factorial, so 5 × 4 × 3 × 2 × 1 = 120 for 5.',
    { type: 'code', language: 'text', title: 'Factorial for RISC-V', code: 'fact:   addi sp, sp, -16     # a new frame\n        sw   ra, 12(sp)      # the way back\n        sw   s0, 8(sp)       # s0 belongs to our caller\n        mv   s0, a0          # keep n over the call\n        li   t0, 2\n        blt  a0, t0, base    # n < 2: answer is 1\n        addi a0, a0, -1\n        jal  ra, fact        # fact(n - 1)\n        mul  a0, a0, s0      # times n\n        j    done\nbase:   li   a0, 1\ndone:   lw   s0, 8(sp)       # put everything back\n        lw   ra, 12(sp)\n        addi sp, sp, 16\n        ret', notes: [
      { line: 2, text: 'jal in line 8 will overwrite ra. Without this line, the first return would lead back to line 9, again and again.' },
      { line: 3, text: 's0 must survive a call. We want to use it, so we save it first.' },
      { line: 8, text: 'At this moment, each unfinished call has its own frame with its own n.' },
      { line: 14, text: 'For fact(5), the stack reached 80 bytes: five frames of 16.' },
    ] },
  ],
  deep: [
    ...simply(
      'What does a call cost? A few instructions: noting, jumping, saving, restoring. That is around a billionth of a second. For a function that itself does almost nothing, it can still be more than the work. Compilers therefore often copy small functions directly to the place where they are needed.',
      'The stack is limited. A program usually gets a few megabytes, a small microcontroller perhaps one kilobyte. Normally that is plenty, because functions come and go. It gets tight with large local arrays, and when a function calls itself very often.',
      { type: 'expand', title: 'What is a stack trace?', text: 'When a program fails, the system can walk down the pile and read each bookmark. That gives a list: this function failed, it was called by that one, and so on down to the beginning. Start at the end where the failure is. In most languages that is the top, in Python the bottom. The first line from there that belongs to your own program is usually the right place to look.' },
      { type: 'expand', title: 'Why does the stack grow downwards?', text: 'It is a habit from the time of small memories. The program and its data lay at the bottom, and the stack began at the top. Both could grow towards each other until they met in the middle. Nobody had to decide in advance how much each would need.' },
    ),
    ...technically(
      'The three conventions, side by side:',
      { type: 'code', language: 'text', title: 'Who holds what', code: '                    x86-64 Linux        x86-64 Windows   ARM64      RISC-V\narguments           rdi rsi rdx         rcx rdx          x0 - x7    a0 - a7\n                    rcx r8  r9          r8  r9\nresult              rax                 rax              x0         a0\nreturn address      on the stack        on the stack     x30        ra\nstack pointer       rsp                 rsp              sp         sp\nkept by a function  rbx rbp r12-r15     also rdi rsi     x19-x29    s0 - s11', notes: [
        { line: 2, text: 'The same processor, two agreements: Linux and macOS use one, Windows the other. Code from one cannot simply call code of the other.' },
        { line: 5, text: 'With a link register, a function that calls nobody needs no stack at all.' },
        { line: 7, text: 'Every other general register may be changed by any function you call.' },
      ] },
      'A typical x86-64 function begins with `push rbp`, `mov rbp, rsp`, `sub rsp, 32` (55, 48 89 E5, 48 83 EC 20) and ends with `leave`, `ret` (C9, C3). The frame pointer rbp forms a linked list through all frames, which makes stack traces easy. Optimised code often leaves it out and uses separate unwinding tables.',
      { type: 'formula', tex: 'S = d \\cdot F', inputs: [
        { symbol: 'd', name: 'depth of the calls', unit: '', min: 1, max: 1e6, value: 1e4, log: true },
        { symbol: 'F', name: 'bytes for each frame', unit: 'B', min: 16, max: 4096, value: 48, log: true },
      ], result: { symbol: 'S', name: 'stack used', unit: 'B', of: (v) => v.d * v.F }, say: (_, r) => (r > 8.4e6 ? 'More than 8 MB, the usual limit on Linux. The program is stopped.' : r > 1.05e6 ? 'More than 1 MB, the usual limit of a Windows program. On Linux it still fits.' : r > 2000 ? 'No problem for a PC, but more than a small microcontroller has in total.' : 'This fits even on a small microcontroller.') },
      '**How the limit is noticed.** Below the stack lies a **guard page** that may not be touched. The first access causes a [[page-fault]], and the system ends the program, or enlarges the stack if there is still room. A single huge local array can jump over the guard, so compilers touch each page of large frames in order. Microcontrollers usually have no such guard, and the stack silently overwrites variables.',
      '**Recursion or a loop?** If the recursive call is the very last action, the frame is no longer needed, and a compiler can turn the call into a jump. This is a tail call. Our factorial still has to multiply after the call, so it needs all frames. With an accumulator as a second argument, it would not.',
      '**Leaf functions** call nobody. On ARM64 and RISC-V they often need no frame. On x86-64 Linux they may use 128 bytes below the stack pointer without moving it, the so-called red zone. Kernels must be compiled without it, because an interrupt would use that very space.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'An error message with twenty lines', body: 'The stack trace of a Python or Java program is this pile, printed. Languages with their own machine also keep such a pile, often a separate one.' },
      { title: '“Undo” in a text editor', body: 'The same idea in another place: the last change is the first to be taken back.' },
      { title: 'A folder with folders', body: 'A program that adds up the size of a folder calls itself for each folder inside. The depth of the stack follows the depth of the folders.' },
      { title: 'A small sensor', body: 'With 2 kilobytes of memory, two nested functions with large buffers are enough to break everything.', to: '/learn/pointers-and-memory' },
    ] },
  ],
  parts: [
    'What lies in one frame, from the top (large addresses) to the bottom.',
    { type: 'explorer', diagram: {
      label: 'A stack frame with arguments, return address, saved registers and local variables, with the stack pointer at the bottom.',
      nodes: { above: ['Frame of the caller', 0, 0, 'connection'], ret: ['Return address', 1, 0, 'logic'], canary: ['Check value', 2, 0, 'matter'], saved: ['Saved registers', 1, 1, 'logic'], locals: ['Local variables', 2, 1, 'code'], sp: ['Stack pointer', 3, 1, 'logic'] },
      links: ['above>ret', 'ret>saved', 'saved>locals', 'canary>locals: guards', 'sp>locals: points to the end'],
    }, components: [
      { id: 'above', name: 'Frame of the caller', purpose: 'Waits until we are done.', how: 'It lies at larger addresses and stays untouched, unless we write past our own end.', inputs: 'The call', outputs: 'Arguments that did not fit in registers', connects: 'Our frame', topic: 'assembly-programming' },
      { id: 'ret', name: 'Return address', purpose: 'The bookmark.', how: 'Written by the call itself on x86, saved by the function on ARM64 and RISC-V.', technical: 'Whoever can overwrite it decides where the program goes next. That is why it gets special protection.', inputs: 'Address of the next instruction', outputs: 'The target of ret', connects: 'Program counter', topic: 'cpu-registers' },
      { id: 'saved', name: 'Saved registers', purpose: 'Keep what belongs to others.', how: 'Each register that must survive is stored at the start and restored at the end.', inputs: 'Registers in use by the caller', outputs: 'The same values again', connects: 'Prologue and epilogue', topic: 'assembly-programming' },
      { id: 'canary', name: 'Check value', purpose: 'Notices if something wrote too far.', how: 'A random number between local data and return address. Before returning, the function checks whether it is still the same.', technical: 'Called a stack canary, after the birds that warned miners of gas. Compilers insert it into functions with arrays.', inputs: 'A random number, chosen when the program starts', outputs: 'Go on, or stop the program', connects: 'Between buffers and return address', topic: 'memory-protection' },
      { id: 'locals', name: 'Local variables', purpose: 'The notes of this call.', how: 'At fixed distances from the stack pointer. Many never get here, because they live in registers all the time.', inputs: 'Values of the function', outputs: 'Values of the function', connects: 'Registers', fails: 'Its address is worthless after the return. Using it is a classic mistake', topic: 'c-memory' },
      { id: 'sp', name: 'Stack pointer', purpose: 'Marks the end of what is in use.', how: 'Moving it down reserves memory, moving it up frees it. That is the fastest memory management there is.', inputs: 'Prologue and epilogue', outputs: 'An address', connects: 'All loads and stores of the frame', topic: 'cpu-registers' },
    ] },
  ],
  system: [
    'Each [[kernel-thread|thread]] of a program has a stack of its own, because each is somewhere else in the program. The kernel has separate stacks too: when a program calls it, the system switches to a kernel stack, so that the kernel never relies on memory that the program could have spoilt.',
    { type: 'mermaid', label: 'The pile of calls grows from main to draw to line, and shrinks in the opposite order.', caption: 'Last in, first out. The order of returns is always the reverse of the order of calls.', code: `sequenceDiagram
  participant M as main
  participant D as draw
  participant L as line
  M->>D: call, new frame
  D->>L: call, new frame
  L-->>D: return, frame gone
  D-->>M: return, frame gone` },
    'The stack is one of two places for data that comes and goes. It is for things whose life ends with the function. Everything that should live longer goes to the [[heap]].',
  ],
  security: [
    'On the stack, your data lies next to the address that decides where the program goes. Nearly everything here follows from that.',
    { type: 'concepts', items: [
      { name: 'Writing too far', body: 'If a program copies a long text into a short array without checking, it overwrites what lies behind it: other variables, and in the end the return address. The first defence is to check every length.' },
      { name: 'Check value', body: 'The canary notices the damage before the function returns, and stops the program. A crash is bad. A hijacked program is worse.' },
      { name: 'A second pile', body: 'With a **shadow stack**, the processor keeps the return addresses a second time, where normal instructions cannot write. If the two differ at the return, it stops.' },
      { name: 'Signed addresses', body: 'ARM64 can add a short signature to the return address before storing it (`paciasp`), and check it before the return (`autiasp`). A foreign address does not have a valid one.' },
    ] },
    ...technically('These measures stack up: data pages that cannot be executed, addresses that are random at each start, a canary, and a hardware check of return addresses. Languages that check array bounds remove the cause. In new C code, use functions that know the size of the target, and let the compiler switch on all of its protections.'),
  ],
  takeaways: [
    'A call notes where to go on, jumps, and later returns. The stack keeps the notes in the right order.',
    'Each call has its own frame with return address, saved registers and local variables.',
    'A calling convention says where arguments lie and which registers must survive.',
    'The stack is limited. Deep recursion and large local arrays use it up.',
    'Because return addresses lie beside data, compilers and processors guard them in several ways.',
  ],
  check: { questions: [
    ask('order', 'choice', 'Function A calls B, and B calls C. Which frame is removed first?',
      wrong('That of A', 'A is still waiting for B. Its frame lies at the bottom of the pile.'),
      right('That of C', 'The last one called is the first to finish. That is why a stack is the right structure.'),
      wrong('All three at the same time', 'Each disappears when its own function returns.')),
    ask('saved', 'concept', 'A function wants to use register s0 on RISC-V. What does the calling convention demand?',
      right('Save its old value first and restore it before returning', 'The s registers belong to the caller. Whoever borrows one gives it back unchanged.'),
      wrong('Nothing, every register is free', 'That holds for the t and a registers. The s registers must survive a call.'),
      wrong('Ask the operating system', 'The convention is an agreement among functions. The system has no part in it.')),
    ask('crash', 'scenario', 'A program that searches folders crashes on one particular computer with “stack overflow”. There, somebody has made a link inside a folder that points back to the folder itself. What is happening?',
      wrong('The computer has too little memory', 'The stack has a limit of its own, long before memory runs out.'),
      wrong('The names of the folders are too long', 'That would fill a buffer, but not the stack with calls.'),
      right('The search calls itself without end', 'Every round needs another frame, until the guard page is hit. The program should not follow such links, or should remember where it has been.')),
    ponder('dangling', 'concept', 'A C function returns the address of one of its local arrays. Sometimes the program works, sometimes it prints nonsense. Why?', 'After the return, the frame is free, but nothing erases it. The address still points at the old bytes, so right after the call they may look correct. As soon as another function is called, it uses the same place for its own frame and overwrites them. Whether that happens before you read depends on the rest of the program. The array has to live elsewhere: in the caller, who passes its address, or on the heap.'),
    ponder('depth', 'practice', 'The factorial function uses 16 bytes for each call. How deep could it go with a stack of 4 kilobytes? And with 8 megabytes? What limits it in practice?', '4,096 ÷ 16 = 256 calls, and 8 × 1,048,576 ÷ 16 = 524,288. But the result does not fit long before that: 13! is 6,227,020,800, which is more than 32 bits can hold. The function would return wrong numbers without any warning. So here the size of the number is the real limit, and not the stack.'),
  ] },
  related: [
    { label: 'Stack and heap', to: '/visualizations/stack-and-heap-map', why: 'A small program, line by line, with its frames.' },
    { label: 'Call a function', to: '/lab/assembly/riscv-function', why: 'Save a register, or see what happens if you do not.' },
    { label: 'A function that calls itself', to: '/lab/assembly/riscv-recursion', why: 'Factorial on the bench, with the stack in view.' },
    { label: 'Stack, heap and memory leaks', to: '/learn/stack-and-heap', why: 'Where data goes that should live longer.' },
  ],
  references: [
    cite('riscvCalls', 'Argument, temporary and saved registers of RISC-V, and the alignment of its stack.'),
    cite('armCalls', 'The same for ARM64, with the link register.'),
    cite('x64Windows', 'The convention of Windows on x86-64.'),
    cite('kernelSelfProtection', 'Stack canaries and shadow stacks as defences.'),
    cite('ostepAddress', 'Where the stack lies in the memory of a process.'),
  ],
} satisfies Lesson
