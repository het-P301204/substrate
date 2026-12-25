import { cite } from '@/content/sources'
import type { SystemProject } from '../types'
import { need, shell, source, test } from './write'

export default {
  id: 'kernel-module',
  objective: 'Load a small piece of your own code into a running Linux kernel, talk to it through a file, and take it out again, on a machine that you can throw away.',
  prerequisites: [need('Inside a kernel', '/learn/kernel-architecture'), need('Linux internals', '/learn/linux-internals'), need('Virtual machines and hypervisors', '/learn/virtual-machines'), need('Project: talk to the kernel in C', '/systems/projects/syscalls-in-c')],
  setup: ['A virtual machine with a fresh Linux, for example Debian or Ubuntu, in VirtualBox, Hyper-V, UTM or GNOME Boxes. Give it 2 GB of memory. Do not connect folders of your real computer to it.', 'In the machine: `sudo apt install build-essential linux-headers-$(uname -r)`.', 'Take a **snapshot** now, and call it “before the module”. It is your way back.'],
  safety: 'Code in the kernel has all rights and no net. One wrong pointer can freeze the whole system or damage its files. So do this only in a virtual machine with a snapshot, and never on a computer that you or others need. Load only modules whose source you have read. If the machine freezes, switch it off from outside and go back to the snapshot.',
  steps: [
    { title: 'Write the module', text: 'It has a beginning and an end, but no `main`. The kernel calls the first function when the module is loaded, and the second when it is taken out. In between, it calls `hello_show` whenever somebody reads the file.', code: source('hello.c', `/* A module that says hello, and offers one file: /proc/hello */
#include <linux/atomic.h>
#include <linux/init.h>
#include <linux/jiffies.h>
#include <linux/module.h>
#include <linux/proc_fs.h>
#include <linux/sched.h>
#include <linux/seq_file.h>

static unsigned long loaded_at;
static atomic_t readers = ATOMIC_INIT(0);

/* Runs in the kernel, each time somebody reads the file. */
static int hello_show(struct seq_file *m, void *unused)
{
	seq_printf(m, "Hello from the kernel, loaded %u seconds ago.\\n",
		   jiffies_to_msecs(jiffies - loaded_at) / 1000);
	seq_printf(m, "You are reader %d: %s, process %d.\\n",
		   atomic_inc_return(&readers), current->comm, current->pid);
	return 0;
}

static int __init hello_start(void)
{
	loaded_at = jiffies;
	if (!proc_create_single("hello", 0444, NULL, hello_show))
		return -ENOMEM;
	pr_info("hello: loaded\\n");
	return 0;
}

static void __exit hello_end(void)
{
	remove_proc_entry("hello", NULL);
	pr_info("hello: gone\\n");
}

module_init(hello_start);
module_exit(hello_end);
MODULE_LICENSE("GPL");
MODULE_DESCRIPTION("A first module, for learning");`, [
      ['static atomic_t readers', 'Two programs may read the file at the same time, on two cores. An ordinary `++` could lose one of them.'],
      ['seq_printf(m, "Hello', 'Writes into a buffer that grows by itself. The kernel then copies it to the reader. We never touch the reader’s memory.'],
      ['current->comm', '`current` is the process that is asking. Our function runs on its behalf.'],
      ['proc_create_single("hello", 0444', 'Creates `/proc/hello`, which everybody may read and nobody may write.'],
      ['return -ENOMEM', 'If something fails, say so. The module is then not loaded at all.'],
      ['remove_proc_entry("hello"', 'Whatever the beginning creates, the end must remove. If the file stayed, the next reader would call code that is gone.'],
      ['MODULE_LICENSE', 'Without it, current kernels refuse to build the module. With a licence that is not free, the kernel makes a note of it when loading, and keeps some functions closed.'],
    ], 'c') },
    { title: 'Write the Makefile', text: 'A module is built by the build system of the kernel, because it has to fit exactly to the running version. The lines under `all:` and `clean:` must begin with a tab, not with spaces.', code: source('Makefile', `obj-m += hello.o

all:
	$(MAKE) -C /lib/modules/$(shell uname -r)/build M=$(CURDIR) modules

clean:
	$(MAKE) -C /lib/modules/$(shell uname -r)/build M=$(CURDIR) clean`, [['obj-m += hello.o', 'm stands for module.'], ['$(shell uname -r)', 'The version that is running now.']], 'makefile') },
    { title: 'Build and look before you load', text: '`modinfo` shows what the file says about itself, among other things the version it was built for.', code: shell('In the virtual machine', `make
modinfo ./hello.ko`) },
    { title: 'Load it and talk to it', text: 'The message about a tainted kernel is normal here. It is a note for those who read error reports: this kernel contains something that did not come with it.', code: shell('In the virtual machine', `sudo insmod ./hello.ko
lsmod | grep hello
cat /proc/hello
cat /proc/hello
sudo dmesg | tail -n 3`, [['insmod', 'Uses a system call that only root may use.'], ['lsmod', 'The third column says how many others are using the module.']]), output: `hello                  12288  0
Hello from the kernel, loaded 4 seconds ago.
You are reader 1: cat, process 2207.
Hello from the kernel, loaded 6 seconds ago.
You are reader 2: cat, process 2208.
[  912.114031] hello: loading out-of-tree module taints kernel.
[  912.114207] hello: loaded` },
    { title: 'Take it out', text: 'Then check that nothing is left.', code: shell('In the virtual machine', `sudo rmmod hello
cat /proc/hello
sudo dmesg | tail -n 1`), output: `cat: /proc/hello: No such file or directory
[  960.502118] hello: gone` },
    { title: 'If something goes wrong', text: 'If `insmod` says “Key was rejected by service”, secure boot is on in the virtual machine, and the kernel accepts only signed modules. Switch it off in the settings of that machine, and not on your real computer. If it says “Invalid module format”, the headers do not fit the running kernel: restart the machine after updates and build again. If the kernel prints an “Oops”, part of it has stopped working. Do not go on. Go back to the snapshot.' },
  ],
  explanation: ['A module is not a program. It is an object file that is linked into the kernel while it runs. From then on it belongs to it, with the same rights and the same memory. That is why Linux can support thousands of devices without carrying all drivers in memory, and why it is still called monolithic.', 'When `cat` reads the file, it makes ordinary system calls. The virtual file system sees that `/proc/hello` belongs to us and calls our function. We run inside the process that asked: that is why `current` names it.', 'The C library does not exist here. There is no `printf` and no `malloc`, but relatives of them, and no fractions. The stack is only some kilobytes. And nobody cleans up behind you.'],
  tests: [test('Read the file twice, a few seconds apart.', 'The seconds grow, and the reader number rises by one.'), test('Try to load it a second time.', '“File exists”.'), test('Try to write: `echo x | sudo tee /proc/hello`.', 'It fails. There is no function for writing.'), test('Load and remove it a hundred times in a loop.', 'Always the same, and no `/proc/hello` at the end.')],
  result: 'A module of about 40 lines, loaded, used and removed, and a machine that still works.',
  real: ['Real drivers answer interrupts, share data between cores with locks, and must survive a device that is pulled out in the middle of a transfer.', 'They are read by others before they enter the kernel, and tested with tools that look for missing locks and wrong memory accesses.', 'New drivers can also be written in Rust, which rules out many mistakes with memory.'],
  checked: 'Not built and not run: there was no Linux system on the computer where this page was made. The module follows the kernel’s own documentation and the module programming guide. Its syntax and the types of its calls were checked with a compiler against small stand-ins for the kernel’s headers. The outputs are examples. Treat the first run as a test, in the virtual machine.',
  improvements: ['Add a parameter with `module_param`, for a name that is used in the greeting.', 'Let the file accept a number, and check it before you believe it. Look up `copy_from_user`.', 'Write a character device, `/dev/hello`, with `open`, `read` and `release`.', 'Write a module that lists all processes, and compare its output with `ps`.'],
  references: [cite('kernelLkmpg', 'The guide this project follows, with many more examples.'), cite('kernelModules', 'How modules are built outside the kernel’s source.'), cite('kernelProc', 'What belongs under /proc, and what does not.'), cite('kernelRust', 'Writing kernel code in Rust.')],
} satisfies SystemProject
