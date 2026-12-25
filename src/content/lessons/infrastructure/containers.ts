import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'containers',
  intro: {
    what: 'A container is an ordinary process, or a few of them, to which the [[kernel]] shows only a part of the system: its own files, its own network, its own list of processes. It also gets limits for what it may use.',
    why: 'Programs need libraries, settings and other programs around them, in exactly the right versions. If all of this travels together in one package, a program behaves on the server as it did on the laptop.',
    problem: 'A container looks like a small computer, and is none. Whoever takes it for one trusts its walls too much, or looks for things in it that are not there.',
    where: 'Behind most websites and apps, in the tests of software teams, in home servers, and more and more in devices at the edge of the network.',
    engineer: 'Containers have become the usual way to deliver server software. If you know the three or four kernel features they are made of, the tools around them lose their mystery.',
  },
  simple: [
    { type: 'statement', text: 'A horse with blinkers walks down the same street as everybody else. It only sees less of it.' },
    'The horse is not in another street. Nobody has built a wall for it. But as far as it can tell, there is only the road ahead, and so it walks calmly.',
    'A container is a program with blinkers. It runs on the same computer and under the same kernel as all the others. But when it looks around, it sees only **its own** files. When it asks who else is running, it sees only **itself**. And there is a rein as well: it may use this much memory and this much processor time, and not more.',
    'What it sees comes out of a package, the **image**. It is like a packed lunch box: the program, its libraries, its settings, everything in the right version. You can hand the same box to a hundred computers, and in each of them it contains the same.',
    'That solves a problem every programmer knows: “But it works on my machine!” With a container, one sends **the machine along**, or at least everything about it that matters.',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Image', body: 'A finished package of files and a note about what is to be started. It is never changed. A new version is a new image.' },
      { name: 'Container', body: 'A running instance of an image. From one image, you can start as many as you like.', term: 'container' },
      { name: 'Namespace', body: 'The blinkers: a kernel feature that gives a group of processes its own view of something.', term: 'namespace' },
      { name: 'Control group', body: 'The rein: a kernel feature that counts and limits what a group of processes uses.', term: 'cgroup' },
      { name: 'Registry', body: 'A store on the network from which images are fetched.' },
      { name: 'Volume', body: 'A folder from outside that is shown inside the container. Whatever must survive belongs there.' },
    ] },
    'The most important sentence of this lesson: **there is no second kernel**. A [[virtual-machine]] starts an operating system. A container starts a process. That is why it is there in a fraction of a second, and why a hundred of them fit where ten virtual machines do.',
    'From this follows a limit. A container for Linux needs a Linux kernel. If you use containers on Windows or a Mac, a small virtual machine with Linux runs in the background, and they are in it.',
  ],
  inside: [
    '**What is in an image?** Layers. Each step of building adds one layer of files on top of the others. The container sees all of them from above, as one folder.',
    { type: 'code', language: 'bash', title: 'A recipe for an image', code: 'FROM python:3.13-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nUSER 1000\nCMD ["python", "server.py"]', notes: [
      { line: 1, text: 'Begin with an existing image. Its layers are stored once on each computer, however many images use them.' },
      { line: 4, text: 'The slow step comes early. As long as the list of libraries stays the same, this layer is taken from the store and not built again.' },
      { line: 5, text: 'Your own files last, because they change most often.' },
      { line: 6, text: 'Not as administrator. One line, and one of the most effective.' },
    ] },
    'And what happens when you start it?',
    { type: 'walk', title: 'From “run” to a running container', diagram: {
      label: 'A command, the container service, a registry, the image layers, the low-level runtime, the kernel and the new process.',
      nodes: { cmd: ['Your command', 0, 0, 'machines'], daemon: ['Container service', 1, 0, 'code'], registry: ['Registry', 2, 0, 'connection'], layers: ['Layers, read only', 2, 1, 'connection'], runtime: ['Low-level runtime', 1, 1, 'code'], kernel: ['Kernel', 1, 2, 'code'], proc: ['Process with blinkers', 0, 2, 'code'], top: ['Writable layer', 2, 2, 'connection'] },
      links: ['cmd>daemon: run', 'daemon<>registry: image?', 'registry>layers', 'daemon>runtime: description', 'runtime>kernel: calls', 'kernel>proc: starts', 'layers>top', 'top<>kernel'],
    }, steps: [
      { title: 'Is the image there?', body: 'If not, the service fetches the missing layers. Each has a fingerprint, so a changed one would be noticed.', technical: 'An OCI image is a manifest that names a configuration and a list of layers by their hashes.', at: ['cmd', 'daemon', 'registry'] },
      { title: 'Lay them on top of each other', body: 'The layers are stacked, and a fresh, empty one comes on top. Everything that the container writes lands there.', technical: 'Usually with OverlayFS. If a file from a lower layer is changed, it is first copied up: copy-on-write for whole files.', at: ['layers', 'top'] },
      { title: 'A description', body: 'The service writes down how this container should look: which program, which user, which limits, which view.', technical: 'A file `config.json` as defined by the OCI runtime specification, handed to a small program such as `runc`.', at: ['daemon', 'runtime'] },
      { title: 'Put on the blinkers', body: 'The runtime asks the kernel for a new process with its own view of processes, network, files and names.', technical: 'Namespaces for PID, network, mounts, IPC, host name and others, created with flags of `clone` or `unshare`.', at: ['runtime', 'kernel'] },
      { title: 'Take the reins', body: 'The process is put into a control group with its limits.', technical: 'Values are written into files such as `memory.max` and `cpu.max` below `/sys/fs/cgroup`.', at: ['runtime', 'kernel'] },
      { title: 'Give up rights', body: 'Everything that is not needed is dropped, and a filter for system calls is set.', at: ['kernel', 'proc'] },
      { title: 'Start', body: 'The process becomes the program from the image. It sees itself as number 1, and a tidy little world. From outside, it is one line among many in the list of processes.', technical: 'If this first process ends, the kernel ends the rest of the container.', at: ['kernel', 'proc'] },
    ] },
  ],
  deep: [
    ...simply(
      '**Where do my files go when I delete a container?** Away. The top layer belongs to the container and disappears with it. That is intended: a container should be replaceable at any time. Data that matters, such as a database, is kept in a volume outside.',
      '**Is a container safe?** It is a good wall against accidents, and a decent one against attacks. But all containers share one kernel. If there is a hole in it, it concerns everybody. For programs you really do not trust, a virtual machine is the better choice.',
      '**What is Kubernetes?** With three containers you can look after them by hand. With three thousand on a hundred machines you cannot. Kubernetes is a system to which you say what should be running. It chooses the machines, starts the containers, notices when one fails, and replaces it.',
    ),
    ...technically(
      '**Limits by example.** `cpu.max` contains two numbers in microseconds: how much processor time the group gets in each period. `50000 100000` means 50 ms in every 100 ms, half a core. A program that has used up its share stands still until the next period. This is why answers can become slow although the machine is idle:',
      { type: 'formula', tex: 'T = (k-1)\\,P + \\left(w - (k-1)\\,Q\\right),\\quad k = \\left\\lceil \\frac{w}{Q} \\right\\rceil', inputs: [
        { symbol: 'w', name: 'work of one request, one thread', unit: 's', min: 0.01, max: 0.5, value: 0.12, step: 0.01 },
        { symbol: 'Q', name: 'share in each period', unit: 's', min: 0.01, max: 0.1, value: 0.05, step: 0.01 },
        { symbol: 'P', name: 'period', unit: 's', min: 0.1, max: 0.2, value: 0.1, step: 0.05 },
      ], result: { symbol: 'T', name: 'time until it is done', unit: 's', of: (v) => { const k = Math.ceil(v.w / v.Q - 1e-9); return (k - 1) * v.P + (v.w - (k - 1) * v.Q) } }, say: (v, t) => (t <= v.w + 1e-9 ? 'The limit is not felt: the work fits into one share, or the share is a whole core.' : `The work itself takes ${Math.round(v.w * 1000)} ms, and is stretched to ${Math.round(t * 1000)} ms by waiting for the next period.`) },
      'The memory limit works differently. When a group reaches `memory.max` and nothing can be given back, the kernel ends a process in it. The container then stops with code 137, that is 128 plus signal 9.',
      { type: 'code', language: 'bash', title: 'For a virtual machine or a test computer: a container with narrow limits', code: 'docker run --rm --read-only \\\n  --user 1000 --cap-drop ALL \\\n  --memory 256m --cpus 0.5 --pids-limit 100 \\\n  --network none \\\n  alpine sh -c "id; ps; ls /"', notes: [
        { line: 1, text: 'Remove it afterwards, and make all of its files read-only.' },
        { line: 2, text: 'An ordinary user without a single piece of administrator power.' },
        { line: 3, text: 'At most 256 MB, half a core, 100 processes. A runaway loop stays harmless.' },
        { line: 4, text: 'No network at all. For a program that only calculates, that is the right setting.' },
        { line: 5, text: 'Inside, `ps` shows only the processes of this container.' },
      ] },
      '**Capabilities and seccomp.** By default, Docker gives “root” in a container only a few of the kernel’s capabilities, and blocks a number of system calls with a filter. With **user namespaces**, user 0 inside is an ordinary number outside. Then even a break-out would arrive without special rights.',
      '**The chain of tools.** A command line or Kubernetes talks to a **high-level runtime** such as containerd or CRI-O, which manages images and containers. That calls a **low-level runtime** such as runc, which sets up namespaces and groups, starts the process and leaves. Between them are two open standards of the Open Container Initiative: one for images, one for runtimes. So tools of different makers fit together.',
      '**Kubernetes in outline.** The smallest unit is a **pod**: one or more containers that share a network address. A control plane with an API server, a store called etcd, a scheduler and controllers keeps comparing what should be with what is. On every machine a **kubelet** makes sure that its pods run. Dead containers are not repaired, but replaced.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A web shop', body: 'Shop, search, payment and pictures are separate containers. On a busy day, one starts ten more of the shop, and stops them in the evening.', to: '/how-things-work/rack-server' },
      { title: 'Tests', body: 'For every change, a fresh database is started in a container, filled, tested and thrown away. No test disturbs the next.' },
      { title: 'Home server', body: 'Photos, home automation and an advert blocker run side by side on one small computer. Each can be updated or removed without touching the others.', to: '/how-things-work/smart-home-hub' },
      { title: 'Old software', body: 'A program that needs an outdated library keeps it in its image. The rest of the system stays up to date.' },
      { title: 'Cloud', body: 'Containers of different customers are usually separated by virtual machines as well, some of them so small that they start in a fraction of a second.', to: '/learn/virtual-machines' },
    ] },
    { type: 'table', id: 'isolation' },
  ],
  parts: [
    { type: 'explorer', diagram: {
      label: 'The tools and kernel features behind a container, from Kubernetes or a command line down to the kernel.',
      nodes: { k8s: ['Kubernetes or command', 0, 0, 'machines'], high: ['High-level runtime', 1, 0, 'code'], image: ['Image and layers', 2, 0, 'connection'], low: ['Low-level runtime', 1, 1, 'code'], volume: ['Volume', 2, 1, 'connection'], container: ['Container', 1, 2, 'code'], ns: ['Namespaces', 0, 3, 'code'], cg: ['Control groups', 1, 3, 'code'], filter: ['Capabilities, filters', 2, 3, 'code'], net: ['Virtual network', 0, 2, 'connection'] },
      links: ['k8s>high', 'high<>image', 'high>low', 'low>container: starts', 'volume<>container', 'net<>container', 'ns>container: view', 'cg>container: limits', 'filter>container: rights'],
    }, components: [
      { id: 'k8s', name: 'Kubernetes or command', purpose: 'Says what should run.', how: 'Either a person types a command, or a system decides on the basis of a description.', inputs: 'Your wish', outputs: 'Orders', connects: 'High-level runtime', topic: 'kubernetes' },
      { id: 'high', name: 'High-level runtime', purpose: 'Manages images and containers.', how: 'It fetches, stores, starts, stops and keeps the output of each container.', technical: 'containerd and CRI-O speak a common interface with Kubernetes. Docker uses containerd underneath.', inputs: 'Orders', outputs: 'A description for the low-level runtime', connects: 'Registry, images, runtime', topic: 'containers' },
      { id: 'image', name: 'Image and layers', purpose: 'Hold the files.', how: 'Read-only, and shared by all containers made from them.', inputs: 'A recipe', outputs: 'A file tree', connects: 'Runtime', common: 'From 5 MB to several GB', topic: 'containers' },
      { id: 'low', name: 'Low-level runtime', purpose: 'Asks the kernel for everything needed.', how: 'It sets up view, limits and rights, starts the program, and ends itself.', technical: 'runc is the most common one. Others put each container into a tiny virtual machine, and offer the same interface.', inputs: 'config.json', outputs: 'A process', connects: 'Kernel', common: 'runc, crun', topic: 'containers' },
      { id: 'container', name: 'Container', purpose: 'Does the work.', how: 'A normal process with a small world around it.', inputs: 'Requests', outputs: 'Answers, log lines', connects: 'Volume, network', topic: 'process-management' },
      { id: 'volume', name: 'Volume', purpose: 'Keeps what must last.', how: 'A folder of the host, or storage in the network, that is mounted into the container.', inputs: 'Files', outputs: 'Files', connects: 'Host and container', topic: 'storage-systems' },
      { id: 'net', name: 'Virtual network', purpose: 'Connects containers and the outside.', how: 'Each gets a network card of its own that leads to a switch in software.', technical: 'A pair of virtual Ethernet devices and a bridge. Address translation makes a port reachable from outside.', inputs: 'Packets', outputs: 'Packets', connects: 'Host and other containers', topic: 'nat' },
      { id: 'ns', name: 'Namespaces', purpose: 'Decide what a process sees.', how: 'There are eight kinds, among them processes, network, mounts, users and host name.', technical: '`ls -l /proc/self/ns` shows those of your shell. `lsns` lists all.', inputs: 'Flags at creation', outputs: 'A view of its own', connects: 'Kernel', topic: 'linux-internals' },
      { id: 'cg', name: 'Control groups', purpose: 'Decide how much a process may use.', how: 'Processor time, memory, input and output, number of processes. They also measure what was used.', inputs: 'Values in files', outputs: 'Limits and figures', connects: 'Kernel', topic: 'system-performance' },
      { id: 'filter', name: 'Capabilities, filters', purpose: 'Decide what a process may ask for.', how: 'Pieces of administrator power are taken away, and unneeded system calls are blocked.', inputs: 'Lists', outputs: 'Fewer ways into the kernel', connects: 'Kernel', topic: 'os-security' },
    ] },
  ],
  system: [
    'If you look from outside, the riddle dissolves. On a Linux host, `ps aux` shows the programs of all containers as ordinary processes. They have a second number that only exists inside.',
    { type: 'mermaid', label: 'One kernel carries several containers and ordinary programs side by side; each container is a group of processes with its own view.', caption: 'One kernel for everyone. The boxes are views, not machines.', code: `flowchart TB
  subgraph A["Container A sees only this"]
    A1["web server, number 1 inside<br/>4711 outside"]
  end
  subgraph B["Container B sees only this"]
    B1["database, number 1 inside<br/>4822 outside"]
  end
  C["Ordinary program<br/>5003"]
  A1 --> K["One Linux kernel"]
  B1 --> K
  C --> K` },
    'You have met all the parts in other lessons: processes, file systems laid over each other, copy-on-write, scheduling with limits. The new idea was only to combine them, and to put the result into a box that can be sent around.',
  ],
  security: [
    'NIST’s guide on container security begins with the point that matters most: containers share the kernel of the host. From this follow the habits of careful people:',
    { type: 'concepts', items: [
      { name: 'Images from a known source', body: 'An image is a program from a stranger, with everything it brings along. Take it from the maker, name an exact version, and check it regularly for known holes.' },
      { name: 'Small images', body: 'What is not in it cannot have a hole. Many programs need no shell and no package manager in operation.' },
      { name: 'Not as root', body: 'Set a user, and drop capabilities that are not needed.' },
      { name: 'Never “privileged”', body: 'This option gives back all the rights that were taken away, switches the filter off, and opens the devices of the host. The same goes for showing the container the socket of the container service or the root folder of the host: whoever has them has the host.' },
      { name: 'Limits', body: 'Memory, processor and number of processes. A mistake in one container then does not bring down the machine.' },
      { name: 'No secrets in images', body: 'A password that was once copied into a layer stays there, even if a later step deletes it. Hand secrets over at the start.' },
      { name: 'Kernel up to date', body: 'It is the only wall that all share. NIST also advises putting only containers of the same importance on one kernel.' },
    ] },
  ],
  takeaways: [
    'A container is a process with a limited view and limited use, not a small computer.',
    'Namespaces decide what it sees, control groups how much it uses, capabilities and filters what it may ask.',
    'An image is a stack of read-only layers. What a container writes disappears with it, unless it goes to a volume.',
    'All containers share the host’s kernel. That makes them quick, and their wall thinner than that of a virtual machine.',
    'Run them as an ordinary user, with limits, from known images, and never “privileged”.',
  ],
  check: { questions: [
    ask('kernel', 'choice', 'What is missing in a container, compared with a virtual machine?',
      right('A kernel of its own', 'It uses that of the host. This is why it starts so quickly, and why a hole in this kernel concerns all containers.'),
      wrong('Files of its own', 'It has them. They come from its image.'),
      wrong('A network address of its own', 'It usually has one, on a virtual network card.')),
    ask('data', 'scenario', 'You run a database in a container. After an update to a new image, all data is gone. What went wrong?',
      wrong('The new image was damaged', 'Its fingerprint is checked when it is fetched. And a damaged image would not start.'),
      wrong('Databases cannot run in containers', 'They can, if the data lies outside.'),
      right('The data lay in the writable layer of the old container, and not in a volume', 'With the container, its top layer was deleted. Everything that must last belongs into a volume, and into a backup.')),
    ask('slow', 'concept', 'A service in a container answers slowly, although the host is only 20% busy. What could be the reason?',
      wrong('Containers make programs slower in general', 'The program runs directly on the processor. There is almost no loss.'),
      right('Its processor limit is reached, and it waits for the next period', 'The limit applies even if everything around it is idle. The figures of the control group show how often it was held back.'),
      wrong('The host has too many processors', 'More processors do not slow anything down here.')),
    ponder('vm', 'concept', 'When would you choose a virtual machine rather than a container, although it is heavier?', 'If another operating system is needed, because a container always uses the kernel of the host. If the kernel itself is part of the task, for example to test a driver or a module. If you run programs that you do not trust, or programs of customers who do not trust one another, because the wall is thicker there. And if a system is to be looked after as a whole for years, with its own updates and users. For many equal services of your own, containers are the better choice. In large systems you find both: virtual machines as walls between customers, and containers inside.'),
    ponder('look', 'practice', 'On a Linux system, type `ls -l /proc/self/ns` and `cat /proc/self/cgroup`. What do these two commands show, although you are not in a container?', 'The first shows a list of links such as `net:[4026531840]`. These are the namespaces of your shell. So every process has namespaces, not only containers. Yours are simply the ones the whole system started with. The second shows the control group of your shell, on most systems below `user.slice`, because systemd sorts all processes into groups. A container therefore differs from an ordinary program only in the values. Both commands only read.'),
  ] },
  related: [
    { label: 'What a container can see', to: '/visualizations/container-isolation', why: 'Switch the walls on, one by one.' },
    { label: 'Virtual machines and hypervisors', to: '/learn/virtual-machines', why: 'The thicker wall.' },
    { label: 'Linux internals', to: '/learn/linux-internals', why: 'Where namespaces and groups come from.' },
    { label: 'Kubernetes fundamentals', to: '/explore/infrastructure/kubernetes', why: 'What comes after the third container.' },
  ],
  references: [
    cite('manNamespaces', 'The eight kinds of namespace, and how they are created.'),
    cite('kernelCgroup', 'Control groups, with cpu.max and memory.max.'),
    cite('seccomp', 'Filters for system calls, and why they are not a sandbox by themselves.'),
    cite('ociImage', 'Manifest, configuration and layers of an image.'),
    cite('ociRuntime', 'What the description of a container contains on Linux.'),
    cite('dockerOverview', 'A container as an ordinary process with its own files, view and limits.'),
    cite('dockerSecurity', 'Namespaces, control groups and reduced capabilities in Docker.'),
    cite('kubernetesParts', 'The components of a cluster.'),
    cite('kubernetesRuntime', 'Runtimes that work with Kubernetes.'),
    cite('nistContainers', 'The risks of containers, and what to do about them.'),
  ],
} satisfies Lesson
