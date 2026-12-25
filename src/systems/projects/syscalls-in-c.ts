import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, shell, source, test } from './write'

export default {
  id: 'syscalls-in-c',
  objective: 'Write a program that copies a file with four system calls, handles everything that can go wrong with them, and then watch it ask.',
  prerequisites: [need('System calls', '/learn/system-calls'), need('C for microcontrollers', '/learn/c-for-microcontrollers'), need('Pointers and memory', '/learn/pointers-and-memory'), need('Drawing: a system call', '/visualizations/system-call')],
  setup: ['A Linux system, best a virtual machine, with a C compiler: on Debian or Ubuntu, `sudo apt install build-essential strace`.', 'An empty folder. The program refuses to overwrite a file, so it cannot destroy anything.'],
  steps: [
    { title: 'Know the four calls', text: '`open` turns a name into a small number, the **file descriptor**. `read` copies bytes from the kernel into your memory. `write` copies them the other way. `close` gives the number back. Each returns −1 if it failed, and leaves the reason in `errno`.' },
    { title: 'Write the program', text: 'It uses no `printf` and no `fopen`, so that every line that touches the outside world is a system call.', code: source('copy.c', `/* copy FROM TO: copies a file with system calls and nothing else. */
#include <errno.h>
#include <fcntl.h>
#include <string.h>
#include <unistd.h>

static void complain(const char *what) {
    const char *why = strerror(errno);        /* the kernel left a number here */
    write(2, what, strlen(what));
    write(2, ": ", 2);
    write(2, why, strlen(why));
    write(2, "\\n", 1);
}

static int write_all(int to, const char *data, size_t left) {
    while (left > 0) {
        ssize_t done = write(to, data, left);
        if (done < 0 && errno == EINTR) continue;   /* a signal came in between: try again */
        if (done < 0) return -1;
        data += done;                         /* the kernel may take less than we offered */
        left -= (size_t)done;
    }
    return 0;
}

int main(int count, char **words) {
    if (count != 3) {
        static const char help[] = "usage: copy FROM TO\\n";
        write(2, help, sizeof help - 1);
        return 2;
    }
    int from = open(words[1], O_RDONLY | O_CLOEXEC);
    if (from < 0) { complain(words[1]); return 1; }
    int to = open(words[2], O_WRONLY | O_CREAT | O_EXCL | O_CLOEXEC, 0644);
    if (to < 0) { complain(words[2]); return 1; }

    static char piece[65536];
    for (;;) {
        ssize_t got = read(from, piece, sizeof piece);
        if (got < 0 && errno == EINTR) continue;
        if (got < 0) { complain("read"); return 1; }
        if (got == 0) break;                  /* the end of the file */
        if (write_all(to, piece, (size_t)got) < 0) { complain("write"); return 1; }
    }
    if (fsync(to) < 0 || close(to) < 0) { complain("close"); return 1; }
    return 0;
}`, [
      ['const char *why = strerror(errno)', 'Turns the number that the kernel left into words, such as “No such file or directory”.'],
      ['ssize_t done = write(to, data, left)', 'This can write less than you asked for, for example when a drive is nearly full. Forgetting that is the classic mistake.'],
      ['errno == EINTR) continue;   /*', 'A signal arrived in the middle. Nothing is broken: ask again.'],
      ['O_RDONLY | O_CLOEXEC', 'Only reading. `O_CLOEXEC` closes the file if this program ever becomes another one.'],
      ['O_EXCL', 'Together with `O_CREAT`: create it, and fail if it exists. Checking first and creating afterwards would leave a gap in which someone else could be faster.'],
      ['if (got == 0) break', '0 bytes is not an error. It means that there is nothing more.'],
      ['fsync(to)', 'Until here, the data may only be in memory. This waits until the drive has it.'],
    ], 'c') },
    { title: 'Compile and try it', text: 'Then compare the two files byte by byte. On some systems, such as Ubuntu, the compiler warns that the result of write is ignored in a few places. Those are only the error messages, so it does no harm here.', code: shell('In your folder', `gcc -Wall -Wextra -O2 -o copy copy.c
head -c 1000000 /dev/urandom > original
./copy original second
cmp original second && echo "equal"`, [['head -c 1000000', 'A million random bytes, as test data.'], ['cmp', 'Says nothing if there is no difference.']]) },
    { title: 'Watch it ask', text: 'Each line is one trip into the kernel. Before the first line of your own program there are about twenty more: that is the loader, fetching the C library.', code: shell('With strace', 'strace -e trace=openat,read,write,fsync,close ./copy original third 2>&1 | tail -n 38'), output: `openat(AT_FDCWD, "original", O_RDONLY|O_CLOEXEC) = 3
openat(AT_FDCWD, "third", O_WRONLY|O_CREAT|O_EXCL|O_CLOEXEC, 0644) = 4
read(3, "\\207\\3322"..., 65536)       = 65536
write(4, "\\207\\3322"..., 65536)      = 65536
...
read(3, "\\31\\20G"..., 65536)          = 16960
write(4, "\\31\\20G"..., 16960)         = 16960
read(3, "", 65536)                     = 0
fsync(4)                               = 0
close(4)                               = 0` },
    { title: 'Feel the price of a call', text: 'Change the size of `piece` from 65536 to 1, compile again under another name, and count. A million bytes now need two million calls.', code: shell('Count and time', `time ./copy original fourth
time ./copy1 original fifth
strace -c ./copy original sixth`, [['strace -c', 'Counts the calls instead of listing them. Do this with the version that uses large pieces. With the other one it takes very long.']]) },
    { title: 'Make it fail', text: 'Give it a name that does not exist, a target that exists, a folder you may not write to, and a directory as the source. Read what the kernel answers each time.' },
  ],
  explanation: ['A program cannot reach a drive. It can only put a number into a register, arguments into others, and run one special instruction. The kernel checks the arguments, does the work, and comes back. `open` and `read` are thin wrappers in the C library around exactly that.', 'Crossing the border costs about as much as some hundred ordinary instructions. With one byte for each call, the program spends nearly all its time at the border. With 64 KB, it hardly notices it. That is why `printf` and `fread` collect data before they ask.', 'The kernel copies the data twice here: into your memory, and out again. Newer calls such as `copy_file_range` leave it in the kernel.'],
  tests: [test('Copy an empty file.', 'An empty file. The first `read` returns 0, and the loop ends.'), test('Copy a file onto an existing one.', '“File exists”, and the old file is unchanged.'), test('Copy to `/dev/full`.', 'It refuses with “File exists”. Change `O_EXCL` away in a test version, and you get “No space left on device” from `write`.'), test('Run `./copy original` without a target.', 'The help text, and `echo $?` shows 2.')],
  result: 'A program of about 50 lines that does one thing correctly, and a list of every request it made.',
  real: ['The real `cp` also copies rights, times, links and holes in files, and asks the file system for a shared copy if it can.', 'If something fails half-way, this program leaves half a file behind. Careful programs write to a temporary name and rename it at the end.', 'Large programs do not wait in `read`. They hand the kernel many requests at once, and collect the answers later.'],
  checked: 'Compiled for 64-bit Linux with all warnings on, with musl and with the GNU library, without a warning. It was not run, because there was no Linux system on the computer where this page was made. The output of strace is an example, written after its manual.',
  improvements: ['Write to a temporary name, call `fsync`, and then `rename`. Now there is always either no copy or a whole one.', 'Print the number of bytes for each second, and find the size of piece beyond which it gets no faster.', 'Replace the loop by `copy_file_range`, and look at the difference with strace.', 'Use `syscall(SYS_write, …)` directly, and compare with the wrapper.'],
  references: [cite('manSyscalls', 'The list of all system calls.'), cite('manSyscall', 'Which registers carry the number and the arguments.'), cite('manStrace', 'Watching the calls of a program.')],
} satisfies SystemProject
