import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, shell, source, test } from './write'

export default {
  id: 'explore-virtual-memory',
  objective: 'Prove two things with small programs: that the same address can mean different memory, and that memory you ask for does not exist until you touch it.',
  prerequisites: [need('Virtual memory', '/learn/virtual-memory'), need('Paging and swapping', '/learn/paging-and-swapping'), need('Pointers and memory', '/learn/pointers-and-memory'), need('Drawing: address translation', '/visualizations/address-translation')],
  setup: ['A Linux system with a C compiler, best a virtual machine with at least 1 GB of memory.', 'Root rights only for the third step. Use them for that one command, and not for everything.'],
  steps: [
    { title: 'Two processes, one address', text: '`fork` turns one process into two. Both have a variable at the same address. Then the child changes its own.', code: source('twins.c', `/* Two processes, one address, two values. */
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/wait.h>
#include <unistd.h>

/* Asks the kernel which physical page stands behind an address. Needs root. */
static uint64_t frame_of(const void *p) {
    long page = sysconf(_SC_PAGESIZE);
    uint64_t entry = 0;
    FILE *f = fopen("/proc/self/pagemap", "rb");
    if (!f) return 0;
    if (fseek(f, (long)((uintptr_t)p / (uintptr_t)page * sizeof entry), SEEK_SET) ||
        fread(&entry, sizeof entry, 1, f) != 1) entry = 0;
    fclose(f);
    return entry >> 63 ? entry & ((1ULL << 55) - 1) : 0;   /* bit 63: the page is in RAM */
}

int main(void) {
    int *number = aligned_alloc(4096, 4096);  /* a page of its own: fopen and printf also write to the heap */
    if (!number) return 1;
    *number = 1;
    fflush(stdout);
    pid_t child = fork();                     /* from here on there are two of us */
    if (child < 0) { perror("fork"); return 1; }
    if (child == 0) {
        printf("child  before: %p holds %d, frame %#llx\\n", (void *)number, *number,
               (unsigned long long)frame_of(number));
        *number = 2;                          /* now the kernel makes a copy */
        printf("child  after:  %p holds %d, frame %#llx\\n", (void *)number, *number,
               (unsigned long long)frame_of(number));
        return 0;
    }
    wait(NULL);
    printf("parent:        %p holds %d, frame %#llx\\n", (void *)number, *number,
           (unsigned long long)frame_of(number));
    return 0;
}`, [
      ['static uint64_t frame_of', 'Reads the kernel’s table for this process: 8 bytes for each page.'],
      ['entry >> 63 ?', 'Without root, the kernel gives 0 as the place. Physical addresses are a secret, because they help attackers.'],
      ['fflush(stdout)', 'Otherwise text that has not been printed yet would be copied too, and appear twice.'],
      ['pid_t child = fork()', 'Returns twice: 0 in the child, and the child’s number in the parent.'],
      ['*number = 2', 'The page was marked as read-only for both. This write causes a page fault, the kernel copies the page, and the child goes on without noticing.'],
    ], 'c') },
    { title: 'Run it', text: 'The address is the same in all three lines. The value is not.', code: shell('Compile and run', `gcc -Wall -Wextra -o twins twins.c
./twins`), output: `child  before: 0x55e0c1b1b000 holds 1, frame 0
child  after:  0x55e0c1b1b000 holds 2, frame 0
parent:        0x55e0c1b1b000 holds 1, frame 0` },
    { title: 'Look behind it', text: 'With root rights, the kernel also says which physical page stands behind the address. Before the write, parent and child share one. After it, the child has its own.', code: shell('Once, as root', 'sudo ./twins'), output: `child  before: 0x5581f0c47000 holds 1, frame 0x1a4c07
child  after:  0x5581f0c47000 holds 2, frame 0x21b3d9
parent:        0x5581f0c47000 holds 1, frame 0x1a4c07` },
    { title: 'Ask for memory, and do not use it', text: 'This program asks for 256 MB, touches a quarter of it, and gives it back. After each step it asks the kernel how large it is.', code: source('touch.c', `/* Memory is promised first, and delivered when it is touched. */
#include <stdio.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/resource.h>
#include <unistd.h>

static void show(const char *when) {
    char line[128];
    FILE *f = fopen("/proc/self/status", "r");
    struct rusage u;
    if (!f || getrusage(RUSAGE_SELF, &u)) return;
    printf("%s\\n", when);
    while (fgets(line, sizeof line, f))
        if (!strncmp(line, "VmSize", 6) || !strncmp(line, "VmRSS", 5)) printf("  %s", line);
    printf("  page faults without a drive: %ld\\n", u.ru_minflt);
    fclose(f);
}

int main(void) {
    const size_t size = 256UL * 1024 * 1024;
    long page = sysconf(_SC_PAGESIZE);
    show("at the start");
    char *p = mmap(NULL, size, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    if (p == MAP_FAILED) { perror("mmap"); return 1; }
    madvise(p, size, MADV_NOHUGEPAGE);        /* small pages only, so that they can be counted */
    show("256 MB asked for");
    for (size_t i = 0; i < size / 4; i += (size_t)page) p[i] = 1;
    show("a quarter touched");
    munmap(p, size);
    show("given back");
    return 0;
}`, [
      ['VmSize', 'VmSize is all that was promised. VmRSS is what really lies in RAM.'],
      ['ru_minflt', 'Page faults that the kernel could settle without a drive.'],
      ['mmap(NULL, size', 'Asks the kernel directly for a range of addresses. `malloc` does the same for large requests.'],
      ['MADV_NOHUGEPAGE', 'Otherwise the kernel may use pages of 2 MB, and there would be fewer faults to count.'],
      ['i += (size_t)page', 'One byte in each page is enough to make the whole page real.'],
    ], 'c') },
    { title: 'Read the numbers', text: 'Calculate before you look: a quarter of 256 MB, in pages of 4 KB, is 16,384 pages.', code: shell('Compile and run', `gcc -Wall -Wextra -o touch touch.c
./touch`, [['-o touch', 'There is a system tool with this name too. `./` makes sure that you start your own.']]), output: `at the start
  VmSize:     2664 kB
  VmRSS:      1536 kB
  page faults without a drive: 92
256 MB asked for
  VmSize:   264808 kB
  VmRSS:      1664 kB
  page faults without a drive: 95
a quarter touched
  VmSize:   264808 kB
  VmRSS:     67200 kB
  page faults without a drive: 16480
given back
  VmSize:     2664 kB
  VmRSS:      1664 kB
  page faults without a drive: 16481` },
  ],
  explanation: ['An address in a program is a wish. The processor looks it up in a table that belongs to the process, and two processes have two tables. So the same number can lead to two places.', '`fork` does not copy memory. It copies the table and marks the pages as read-only. The first one to write causes a fault, and only that page is copied. That is **copy-on-write**, and it makes starting a program cheap even if its parent is large.', 'A range from `mmap` is only a note in the kernel: these addresses are allowed. When the program touches one, there is no entry in the table, the processor calls the kernel, and the kernel puts in an empty page. That is why the third block shows about 16,384 more faults.'],
  tests: [test('Compare the addresses in the three lines of twins.', 'Equal. If they were different, the experiment would prove nothing.'), test('Run twins several times.', 'The address changes from run to run. That is address space layout randomisation, at work.'), test('Change `size / 4` to `size`.', 'VmRSS rises to about 264,000 kB, with about 65,536 more faults.'), test('Read each page instead of writing to it, for example into a `volatile char`.', 'Faults again, but VmRSS hardly grows: the kernel shows one shared page full of zeros everywhere.')],
  result: 'Two short programs whose output only makes sense if memory is virtual.',
  real: ['A kernel does much more in the same fault: it fetches pages from files or from swap, joins them into huge pages, and stops programs that touch what is not theirs.', 'Because promises are cheap, a system can promise more than it has. If everyone claims their share, the kernel has to end a process.'],
  checked: 'Both programs were compiled for 64-bit Linux with all warnings on, with musl and with the GNU library, without a warning. They were not run, because there was no Linux system on the computer where this page was made. The outputs are examples. The number of pages is calculated.',
  improvements: ['Map a file with `mmap` instead of empty memory, and read it without calling `read`.', 'Let parent and child share a page on purpose, with `MAP_SHARED`, and pass a number through it.', 'Leave out `MADV_NOHUGEPAGE`, and see how the number of faults falls.'],
  references: [cite('manFork', 'What a child inherits, and copy-on-write.'), cite('manMmap', 'The flags, and private or shared memory.'), cite('kernelProc', 'VmSize, VmRSS and pagemap.'), cite('ostepPaging', 'Pages and page tables from the beginning.')],
} satisfies SystemProject
