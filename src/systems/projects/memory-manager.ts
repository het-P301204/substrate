import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, shell, source, test } from './write'

export default {
  id: 'memory-manager',
  objective: 'Write your own `malloc` and `free` over a fixed piece of memory, and a test that does its best to break them.',
  prerequisites: [need('Stack, heap and memory leaks', '/learn/stack-and-heap'), need('Pointers and memory', '/learn/pointers-and-memory'), need('C for microcontrollers', '/learn/c-for-microcontrollers'), need('Drawing: stack and heap', '/visualizations/stack-and-heap-map')],
  setup: ['A C compiler. On Linux `gcc` or `clang`, on macOS the Xcode command line tools, on Windows for example the compiler of Visual Studio or MSYS2.', 'Three files in one folder: `heap.h`, `heap.c` and `try_heap.c`.'],
  steps: [
    { title: 'The idea', text: 'Take one long strip of memory. Put a small header in front of every piece: how large it is, whether it is taken, and where the piece before it begins. The next piece needs no pointer, because it starts where this one ends. A request takes the first free piece that is large enough and cuts off what it does not need. Giving back joins neighbours that are both free.' },
    { title: 'What others may use', text: 'The header file is the contract. Nothing else is visible from outside.', code: source('heap.h', `#include <stddef.h>
struct heap_report { size_t pieces, taken, free, largest; };
void heap_start(void);
void *my_malloc(size_t size);
int my_free(void *p);
int heap_check(struct heap_report *r);`, [['heap_report', 'For the tests: how many pieces there are, and how large the largest free one is.'], ['int my_free', 'The real `free` returns nothing. Ours says −1 when it was given something wrong, so that we can learn from it.']], 'c') },
    { title: 'Write the manager', text: 'Draw the strip on paper, and go through `split` and `join` with a pencil before you run them. Each of them has to repair one pointer that points backwards. Forgetting that is the usual mistake.', code: source('heap.c', `/* A small memory manager: my_malloc and my_free over one array. */
#include <stddef.h>
#include <stdint.h>
#include "heap.h"

#define ROOM 65536
#define ALIGN 16

/* Stands in front of every piece, free or taken. */
typedef struct Block {
    size_t size;              /* usable bytes behind this header */
    struct Block *before;     /* the piece in front, NULL for the first */
    uint32_t taken;
    uint32_t magic;           /* a known number: if it changed, someone wrote too far */
} Block;

#define HEADER ((sizeof(Block) + ALIGN - 1) / ALIGN * ALIGN)
#define MAGIC 0x51A7B10Cu

static _Alignas(ALIGN) unsigned char room[ROOM];
static Block *first;

static Block *after(Block *b) {
    unsigned char *next = (unsigned char *)b + HEADER + b->size;
    return next < room + ROOM ? (Block *)next : NULL;
}

void heap_start(void) {
    first = (Block *)room;
    *first = (Block){.size = ROOM - HEADER, .before = NULL, .taken = 0, .magic = MAGIC};
}

/* Cuts what is not needed off the end, if a useful piece remains. */
static void split(Block *b, size_t size) {
    if (b->size < size + HEADER + ALIGN) return;
    Block *rest = (Block *)((unsigned char *)b + HEADER + size);
    *rest = (Block){.size = b->size - size - HEADER, .before = b, .taken = 0, .magic = MAGIC};
    b->size = size;
    Block *next = after(rest);
    if (next) next->before = rest;
}

/* Joins a free piece with the one behind it. */
static void join(Block *b) {
    Block *next = after(b);
    if (!next || next->taken) return;
    b->size += HEADER + next->size;
    if (after(b)) after(b)->before = b;
}

void *my_malloc(size_t size) {
    if (size == 0 || size > ROOM) return NULL;
    size = (size + ALIGN - 1) / ALIGN * ALIGN;
    for (Block *b = first; b; b = after(b)) {      /* first fit */
        if (b->taken || b->size < size) continue;
        split(b, size);
        b->taken = 1;
        return (unsigned char *)b + HEADER;
    }
    return NULL;                                   /* no piece is large enough */
}

int my_free(void *p) {
    if (!p) return 0;                              /* allowed, and does nothing */
    unsigned char *at = p;
    if (at < room + HEADER || at >= room + ROOM || (at - room) % ALIGN) return -1;
    Block *b = (Block *)(at - HEADER);
    if (b->magic != MAGIC || !b->taken) return -1; /* not ours, damaged, or freed twice */
    b->taken = 0;
    join(b);
    if (b->before && !b->before->taken) join(b->before);
    return 0;
}

/* Walks through everything. Returns 0 if the chain is whole. */
int heap_check(struct heap_report *r) {
    *r = (struct heap_report){0};
    Block *before = NULL;
    for (Block *b = first; b; before = b, b = after(b)) {
        if (b->magic != MAGIC || b->before != before || b->size % ALIGN) return -1;
        if (before && !before->taken && !b->taken) return -2;   /* should have been joined */
        r->pieces++;
        if (b->taken) r->taken += b->size;
        else {
            r->free += b->size;
            if (b->size > r->largest) r->largest = b->size;
        }
    }
    return 0;
}`, [
      ['uint32_t magic', 'A program that writes beyond the end of its piece hits the next header first. The magic number makes that visible.'],
      ['#define HEADER', 'Rounded up to 16 bytes, so that what follows can hold any type.'],
      ['return next < room + ROOM', 'The last piece has no neighbour.'],
      ['if (b->size < size + HEADER', 'A remainder too small to be useful stays with the piece. Memory that is lost inside a piece is called internal fragmentation.'],
      ['if (next) next->before = rest', 'The neighbour behind has to learn that somebody new stands in front of it.'],
      ['/* first fit */', 'The first piece that is large enough. Searching for the best one takes longer, and is not always better.'],
      ['!b->taken) return -1', 'Freeing twice is a mistake that has led to many break-ins. Here it is noticed, as long as the piece has not been joined with another one.'],
      ['join(b->before)', 'First with the piece behind, then with the one in front. After that, no two free pieces lie side by side.'],
      ['return -2', 'The check knows every rule of the design. It is the most useful function in the file.'],
    ], 'c') },
    { title: 'Write the test', text: 'First some simple cases that you can follow, then 200,000 random steps. Every piece is filled with a pattern, and the pattern is checked before the piece is given back.', code: source('try_heap.c', `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "heap.h"

static void show(const char *when) {
    struct heap_report r;
    int fault = heap_check(&r);
    printf("%-22s pieces %3zu  taken %5zu  free %5zu  largest %5zu  %s\\n",
           when, r.pieces, r.taken, r.free, r.largest, fault ? "BROKEN" : "ok");
    if (fault) exit(1);
}

int main(void) {
    heap_start();
    show("empty");
    char *a = my_malloc(100), *b = my_malloc(1000), *c = my_malloc(100);
    strcpy(a, "hello");
    show("three pieces");
    my_free(b);
    show("a hole in the middle");
    char *d = my_malloc(200);
    printf("the hole is used again: %s\\n", d == b ? "yes" : "no");
    printf("freed twice: %d, not ours: %d\\n", my_free(b) + my_free(b), my_free(a + 1));
    my_free(a); my_free(c);
    show("all given back");

    /* Many pieces, every second one freed: plenty of memory, and no room. */
    void *many[64];
    for (int i = 0; i < 64; i++) many[i] = my_malloc(900);
    for (int i = 0; i < 64; i += 2) my_free(many[i]);
    show("every second one free");
    printf("room for 6,000 bytes: %s\\n", my_malloc(6000) ? "yes" : "no");
    heap_start();

    /* Chaos, with a pattern in every piece that must survive. */
    static struct { unsigned char *at; size_t size; unsigned char mark; } mine[200];
    srand(1);
    int refused = 0;
    for (int n = 0; n < 200000; n++) {
        int i = rand() % 200;
        if (mine[i].at) {
            for (size_t k = 0; k < mine[i].size; k++)
                if (mine[i].at[k] != mine[i].mark) { puts("someone wrote into my piece"); return 1; }
            if (my_free(mine[i].at)) { puts("free failed"); return 1; }
            mine[i].at = NULL;
        } else {
            mine[i].size = 1 + (size_t)rand() % 1000;
            mine[i].mark = (unsigned char)rand();
            mine[i].at = my_malloc(mine[i].size);
            if (mine[i].at) memset(mine[i].at, mine[i].mark, mine[i].size); else refused++;
        }
        struct heap_report r;
        if (n % 100 == 0 && heap_check(&r)) { puts("the chain is broken"); return 1; }
    }
    for (int i = 0; i < 200; i++) my_free(mine[i].at);
    printf("200,000 steps, %d requests refused\\n", refused);
    show("after the chaos");
    return 0;
}`, [
      ['my_free(b) + my_free(b)', 'The first call is right, because `d` is the same piece. The second must fail.'],
      ['i += 2', 'Every second piece. The free ones cannot be joined, because a taken one lies between them.'],
      ['if (mine[i].at[k] != mine[i].mark)', 'If two pieces overlapped, one would have destroyed the pattern of the other.'],
    ], 'c') },
    { title: 'Run it, and run it again with a watchman', text: 'The second line builds a version that stops at undefined behaviour, such as a pointer that is not aligned.', code: shell('Terminal', `cc -std=c11 -Wall -Wextra -O1 -o try heap.c try_heap.c && ./try
cc -std=c11 -g -fsanitize=undefined -o watch heap.c try_heap.c && ./watch`, [['-fsanitize=undefined', 'Known to GCC and Clang. The program becomes slower, and much more honest.']]), output: `empty                  pieces   1  taken     0  free 65504  largest 65504  ok
three pieces           pieces   4  taken  1232  free 64176  largest 64176  ok
a hole in the middle   pieces   4  taken   224  free 65184  largest 64176  ok
the hole is used again: yes
freed twice: -1, not ours: -1
all given back         pieces   1  taken     0  free 65504  largest 65504  ok
every second one free  pieces  65  taken 29184  free 34272  largest  5088  ok
room for 6,000 bytes: no
200,000 steps, 3099 requests refused
after the chaos        pieces   1  taken     0  free 65504  largest 65504  ok` },
    { title: 'Understand the line that says no', text: 'After every second piece was freed, 34,272 bytes are free, more than half of everything. Yet there is no room for 6,000, because the largest free piece has 5,088. This is **external fragmentation**. Nothing is lost, and still nothing fits.' },
  ],
  explanation: ['A heap is bookkeeping, nothing more. The bytes were there all along. The manager only remembers who may use which, and it keeps its notes in the same memory, right between the pieces. That is why one write beyond the end of a piece can damage pieces that have nothing to do with it.', 'Joining is what keeps a heap alive. Without it, every request would cut the strip into smaller parts, and after a while only crumbs would be left. In the test, everything grows together into one piece again at the end.', 'A manager cannot move pieces to close the gaps, because it does not know who holds pointers to them. Languages with garbage collection can, and some do.'],
  tests: [test('Run the program.', 'Every line ends with ok, and the last one shows one piece of 65,504 bytes.'), test('Write one byte too many into a piece of 16 bytes, and call the check.', 'It returns −1: the header behind it is damaged.'), test('Take the line `join(b->before)` out.', 'The check returns −2, because two free pieces lie side by side.'), test('Ask for 0 bytes, and for more than there is.', '`NULL` both times.')],
  result: 'Your own allocator of about 90 lines, and a test you can trust more than your eyes.',
  real: ['A real `malloc` keeps lists of free pieces by size, so it does not walk through everything, and gives each thread an area of its own.', 'It gets its memory from the kernel in large ranges, and can give it back.', 'It defends itself: random places, checksums over its notes, and pieces that are not used again at once. Do not use this one in a program that others depend on.'],
  checked: 'Compiled with Clang 22 as C11 with all warnings on, without a warning, and run on Windows 11, once normally and once with the check for undefined behaviour. The output shown is the real one. The number of refused requests depends on the random numbers of your C library.',
  improvements: ['Keep a list of the free pieces only, inside the free pieces themselves. Measure how much faster the search becomes.', 'Try best fit in place of first fit, and compare the largest free piece after the chaos.', 'Add `my_realloc`, which grows into a free neighbour if there is one.', 'Write a second allocator for pieces of one fixed size. It needs no headers, and never fragments.'],
  references: [cite('ostepFree', 'Headers, splitting, joining, and strategies for the search.'), cite('ostepMalloc', 'The usual mistakes when using a heap.'), cite('slab', 'How the Linux kernel manages pieces of equal size.')],
} satisfies SystemProject
