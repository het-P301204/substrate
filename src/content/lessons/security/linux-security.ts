import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'linux-security',
  intro: {
    what: 'Linux asks one question thousands of times a second: may this process do this to that file, port or device? This lesson follows the question through all the places where it is answered, from nine letters in a listing to filters inside the kernel.',
    why: 'A web server, a camera and a phone run programs that strangers talk to. Sooner or later one of these programs has a flaw. What happens then is decided by the rights it was given on the day it was set up.',
    problem: 'Most tutorials stop at “run it with sudo”. That makes things work, and it removes every wall at once. The settings that would have limited a mistake exist on nearly every system, and are rarely used.',
    where: 'On most servers and in most clouds, under every Android phone, in routers, televisions and network storage, and in every container.',
    engineer: 'Give each service an account of its own, only the files it needs, only the powers it needs, and a log that somebody else keeps. Then test that it still works. The order matters: narrow first, and widen with a reason.',
  },
  simple: [
    { type: 'statement', text: 'In a hotel, the cook has a key to the kitchen, the guest a key to one room, and the manager a key to everything. Nobody gives the manager’s key to the person who delivers the flowers.' },
    'Linux works like this hotel. Every person has an account, and so has every service: one for the web server, one for the database, one for the printer. An account is only a number with a name. The number decides which doors open.',
    'One account is different. It is called **root**, it has the number 0, and nearly every door opens for it. If a web server runs as root, then a mistake in the web server is a mistake with the manager’s key. If it runs as its own small account, the same mistake reaches the pages of the website, and little else.',
    'So the first rule of Linux security is short: **give a program an account that owns almost nothing**. All the other tools in this lesson are finer versions of the same thought. Some take single powers away from root. Some let a program forget how to ask for things it never needs. Some write down who tried a door.',
    'You also meet the opposite habit. Something does not work, so somebody types `chmod 777`, which means “everybody may do everything”, and the error is gone. So is the lock. The better question is: which one right is missing, and for whom?',
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'User and group', body: 'Each account has a number, its UID. A group is a list of accounts, with a number called GID. Every process carries the numbers of the account that started it.' },
      { name: 'Permission bits', body: 'Read, write, execute, each for the owner, the group and everybody else. The lesson on file systems shows how to read them.' },
      { name: 'root', body: 'The account with UID 0. The kernel lets it pass over the ordinary file permissions.' },
      { name: 'sudo', body: 'Runs a single command as another account, usually root, if a rule allows it. It asks for your own password and writes a log entry.' },
      { name: 'PAM', body: 'The part of Linux that programs ask when somebody has to prove who they are. The administrator can change the method without changing the programs.' },
      { name: 'Capability', body: 'One slice of the power of root. A service can get the slice it needs and none of the others.', term: 'capability' },
      { name: 'Mandatory access control', body: 'Rules that the owner of a file cannot change. SELinux and AppArmor are the two common systems.' },
      { name: 'seccomp', body: 'A filter for [[system-call|system calls]]. What a program may not ask for, it cannot be tricked into asking.' },
      { name: 'Audit log', body: 'A record of who did what and when, written by the kernel’s audit system.' },
    ] },
    'Before you go on, one fact that surprises nearly everybody. **Only one of the three groups of letters is used.** If you own the file, the first three letters count, and the others are ignored. If you do not own it but belong to its group, the middle three count. Otherwise the last three do.',
    { type: 'table', id: 'access-models' },
  ],
  inside: [
    'A small shop runs on one Linux server. Somebody on the internet sends a request that makes the web server misbehave. Follow what it tries to do, and which wall answers each time.',
    { type: 'walk', title: 'One misbehaving service, six walls', diagram: {
      label: 'A web service in a room of its own, with the internet on the left, the kernel’s checks in the middle, and files, ports and logs on the right.',
      nodes: { net: ['Internet', 0, 0, 'connection'], fw: ['Firewall', 1, 0, 'connection'], web: ['Web service, user www', 2, 0, 'code'], filter: ['System call filter', 3, 1, 'code'], bits: ['File permissions', 2, 1, 'logic'], mac: ['SELinux or AppArmor', 1, 1, 'logic'], files: ['Files', 2, 2, 'machines'], log: ['Log on another machine', 1, 2, 'machines'], admin: ['Administrator, SSH', 0, 1, 'machines'] },
      links: ['net>fw', 'fw>web: port 443', 'web>filter: calls', 'web>bits: open', 'bits>mac', 'bits>files', 'mac>log', 'admin>fw: port 22'],
      frames: [{ name: 'Trust boundary: the service', from: [2, 0], to: [2, 0] }],
    }, steps: [
      { title: 'A request arrives', body: 'The firewall lets port 443 through, because that is the shop. The database port is closed from outside.', technical: 'On the host, `ss -tlnp` shows which program listens on which address. A service that listens on 127.0.0.1 only cannot be reached from another machine, whatever the firewall says.', at: ['net', 'fw', 'web'] },
      { title: 'It wants to read the password file', body: 'The list of password hashes belongs to root and is closed to others. The service runs as `www`. The answer is no.', technical: '`/etc/shadow` typically has mode 640 with owner root and group shadow. The process has a different UID and is not in the group, so the last three bits count, and they are empty.', at: ['web', 'bits', 'files'] },
      { title: 'It wants to change the website', body: 'The pages belong to another account, and `www` may only read them. The shop cannot rewrite itself.', technical: 'Separate the account that deploys from the account that serves. Upload folders are the exception, and the web server should never execute what lies in them.', at: ['web', 'bits', 'files'] },
      { title: 'It finds a file that is open to all', body: 'Somebody once set 777 on a folder with invoices. The nine letters say yes. The second system of rules says no, because no rule mentions invoices.', technical: 'A profile or policy names what the service may touch. In SELinux the decision is made between the label of the process and the label of the file, and the owner cannot override it.', at: ['bits', 'mac', 'files'] },
      { title: 'It wants to load a kernel module', body: 'That needs a call to the kernel that a web server never makes. The filter ends the process.', technical: 'With `SystemCallFilter=` in a systemd unit, a call that is not on the list ends the process with the signal `SIGSYS` by default. Without root, and with no capability for it, the call would have failed as well. Two walls, two reasons.', at: ['web', 'filter'] },
      { title: 'Somebody notices', body: 'The refusals by the second system of rules and by the filter left lines in a log. An ordinary “permission denied” leaves one only if an audit rule asks for it. The lines were sent to another machine at once, so the service cannot erase them.', technical: 'Refusals by a service that never causes any are a strong sign. `ausearch` reads the audit log, `journalctl -u shop` the messages of the unit.', at: ['mac', 'log', 'admin'] },
    ] },
    'The flaw in the web server is still there, and has to be repaired. The walls gave you time, and a log that tells you to hurry.',
  ],
  deep: [
    ...simply(
      '**How does root get smaller?** For a long time there were only two kinds of processes: those that may do everything, and those that may do little. A web server needed port 443, small port numbers were reserved for root, and so web servers were started as root. Linux later cut the power of root into slices, called capabilities. The slice for small port numbers is called `CAP_NET_BIND_SERVICE`. Give the service that one, and it never needs to be root.',
      '**What does sudo do that logging in as root does not?** It keeps names. If three people know the root password, the log says “root did it”. With sudo it says who, and which command. It can also allow a single command and nothing else. After you typed your password, sudo remembers it for five minutes on that terminal, unless it was set up differently.',
      '**Two extra guards.** SELinux and AppArmor hold a second list of rules, written for programs and not for people. Even if an owner is careless with permissions, the second list still holds. AppArmor describes a program mostly by the paths of files. SELinux puts a label on every file and process. Each distribution usually brings one of them, already set up. When a program is refused, repair the rule. Do not switch the guard off.',
      '**The door for administrators** is called SSH. It is encrypted, and it is also the door that strangers try all day. The best protection is to accept only keys, no passwords. A key cannot be guessed. Keep it protected by a passphrase, and never copy it to a server.',
    ),
    ...technically(
      '**The check itself.** For a file, the kernel compares the process’s filesystem UID with the owner, then its groups with the group, and takes the bits of the first class that fits. It does not try the next one. A few lines of Python say the same, and were run to get the answers below:',
      { type: 'code', language: 'python', title: 'may.py: which three letters count?', code: 'def may(mode, owner, group, uid, groups, want):\n    """want is one of r, w, x. The first class that fits decides, and only that one."""\n    if uid == 0:                       # root is allowed to pass over the bits\n        return want != "x" or bool(mode & 0o111)\n    if uid == owner:\n        bits = mode >> 6\n    elif group in groups:\n        bits = mode >> 3\n    else:\n        bits = mode\n    return bool(bits & {"r": 4, "w": 2, "x": 1}[want])\n\nada, web, staff, www = 1000, 33, 50, 33\nprint(may(0o640, 0, www, web, {www}, "r"))        # True\nprint(may(0o640, 0, www, web, {www}, "w"))        # False\nprint(may(0o777, 0, 0, ada, {staff}, "w"))        # True\nprint(may(0o044, ada, staff, ada, {staff}, "r"))  # False\nprint(*(f"{0o666 & ~u:03o}" for u in (0o022, 0o027, 0o077)))  # 644 640 600', notes: [
        { line: 3, text: 'Strictly speaking it is a capability, `CAP_DAC_OVERRIDE`, that passes over the bits. Root normally has it. To execute a file, at least one x must be set even then.' },
        { line: 13, text: 'Example accounts. A configuration file with 640 and owner root, group www can be read by the service and changed only by root.' },
        { line: 16, text: 'The dangerous case: any account may change a script that belongs to root. If root runs it every night, every account is root by tomorrow.' },
        { line: 17, text: 'The owner is refused although everybody else may read. The first class that fits decides.' },
        { line: 18, text: 'The umask takes bits away from new files. With 022, others can read what you create. With 077, nobody can.' },
      ] },
      'For a path such as `/srv/shop/config`, the process needs x on **every** directory of the path, and the wanted right on the last part. On a directory, w means that names may be created and deleted, even those of files that belong to others. The **sticky bit** on `/tmp` repairs that: only the owner of a file may remove it there. Access control lists add single users to the nine bits (`getfacl` shows them).',
      '**PAM** divides the work into four groups: *account* (may this account be used now?), *auth* (prove who you are), *password* (change the proof) and *session* (what happens before and after). A file for each program in `/etc/pam.d/` lists the modules in order. This is where a second factor or a limit on failed attempts is added, for `sudo` and SSH alike. A wrong line can lock everybody out, so an open root session is kept until the test has succeeded.',
      '**Capabilities.** Linux has had them since version 2.2. Look at a running process with `getpcaps`, and at files with `getcap -r /usr/bin`. One warning stands in the manual itself: `CAP_SYS_ADMIN` has become so broad that it is nearly root again. A service that asks for it deserves a question.',
      '**seccomp** runs a small filter program for every system call and looks at its number and its direct arguments. It cannot follow pointers, so it does not see the name of a file that is to be opened. The kernel documentation says plainly that it is no sandbox by itself. It makes the reachable part of the kernel smaller. [[namespace|Namespaces]] and [[cgroup|control groups]] add a view of its own and limits, and the lesson on containers puts all of them together.',
      '**A unit file is where it all comes together.** Under systemd, most of these walls are lines in a text file:',
      { type: 'code', language: 'ini', title: 'Part of a systemd unit for the shop (an example)', code: '[Service]\nUser=www\nExecStart=/srv/shop/bin/serve\nNoNewPrivileges=yes\nAmbientCapabilities=CAP_NET_BIND_SERVICE\nCapabilityBoundingSet=CAP_NET_BIND_SERVICE\nProtectSystem=strict\nProtectHome=yes\nPrivateTmp=yes\nReadWritePaths=/var/lib/shop\nSystemCallFilter=@system-service', notes: [
        { line: 2, text: 'An account of its own, without a login.' },
        { line: 4, text: 'No child process can ever gain more rights, not even through a set-user-ID program.' },
        { line: 6, text: 'The upper limit. With only this slice in it, no other power of root can be reached.' },
        { line: 7, text: 'The whole file system is read-only for this service, except /dev, /proc and /sys, which have settings of their own.' },
        { line: 10, text: 'The one folder where it may write.' },
        { line: 11, text: 'A ready-made group of calls that ordinary services need. Everything else ends the process.' },
      ] },
      '`systemd-analyze security shop` lists which of these walls a unit uses, with a number from 0 to 10 for how exposed it is: low is good. The number compares settings. It does not know whether the program is well written.',
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'A home server', body: 'Photos, music and home automation on one small computer. Each service gets an account of its own, and SSH accepts only keys.', to: '/how-things-work/smart-home-hub' },
      { title: 'An Android phone', body: 'The oldest idea of this lesson in a new place: every app gets its own user number, and SELinux watches as well.', to: '/learn/mobile-security' },
      { title: 'A small device', body: 'A camera with one program that runs as root has none of these walls. That is why its flaws are so serious.', to: '/learn/embedded-linux' },
      { title: 'A container', body: 'The same namespaces, capabilities and filters, packed so that a file can describe them.', to: '/learn/container-security' },
    ] },
    'A failure worked through. At Northwind Bakery (an invented company), a trainee account was able to become root. No clever trick was needed.',
    { type: 'concepts', items: [
      { name: 'What was seen', body: 'The audit log showed root running a command that no administrator knew, at 02:00, the time of the nightly backup.' },
      { name: 'What it was', body: 'root’s timetable started `/opt/backup.sh` every night. The script belonged to root, and its mode was 777, because somebody had once fixed an error that way. Any account could add a line to it.' },
      { name: 'How it is found', body: '`find / -xdev -type f -perm -0002 2>/dev/null` lists files that everybody may change. On a tidy system the list is short or empty. The lookup only reads.' },
      { name: 'What prevents it', body: 'Mode 755 or stricter, the folder around it as well, and a check that looks for such files every week. Whoever may write what root runs is root.' },
    ] },
  ],
  parts: [
    'The parts of a hardened Linux server, and what each one answers for.',
    { type: 'explorer', diagram: {
      label: 'The security parts of a Linux server: proof of identity, elevation, file rights, mandatory rules, capabilities, system call filter, firewall, SSH and audit.',
      nodes: { ssh: ['SSH', 0, 0, 'connection'], pam: ['PAM', 1, 0, 'code'], sudo: ['sudo', 2, 0, 'code'], fw: ['Firewall', 0, 1, 'connection'], bits: ['Permissions', 1, 1, 'logic'], caps: ['Capabilities', 2, 1, 'logic'], sec: ['seccomp', 2, 2, 'code'], mac: ['SELinux, AppArmor', 1, 2, 'logic'], audit: ['Audit', 0, 2, 'machines'] },
      links: ['ssh>pam', 'pam<>sudo', 'fw>ssh', 'pam>bits', 'sudo>caps', 'bits>mac', 'caps<>sec', 'mac>audit'],
    }, components: [
      { id: 'ssh', name: 'SSH', purpose: 'The encrypted way in for administrators.', how: 'The server proves itself with a host key, and the person with a key of their own.', technical: 'In OpenSSH, `PermitRootLogin` is `prohibit-password` by default, so root cannot use a password. Ordinary accounts can, until `PasswordAuthentication no` is set. `MaxAuthTries` is 6 for each connection.', inputs: 'A key or a password', outputs: 'A session', connects: 'PAM and the firewall', topic: 'linux-terminal', fails: 'A guessed password. On a public address the log shows failed attempts all day, which is normal, and one success, which is not.' },
      { id: 'pam', name: 'PAM', purpose: 'Decides how somebody proves who they are.', how: 'A list of modules for each program, tried in order.', inputs: 'Name and proof', outputs: 'Yes, no, and a prepared session', connects: 'Login, sudo, SSH', topic: 'linux-security' },
      { id: 'sudo', name: 'sudo', purpose: 'Lends rights for one command.', how: 'Rules say who may run what as whom.', technical: 'Edit the rules only with `visudo`, which checks them before saving. A rule for an editor or a pager is a rule for everything, because such programs can start others.', inputs: 'A command', outputs: 'The command, as another account, and a log line', connects: 'PAM', topic: 'linux-security' },
      { id: 'fw', name: 'Firewall', purpose: 'Decides which ports can be reached.', how: 'The kernel’s filter, today usually set through nftables, checks packets against rules in order.', technical: 'Refuse what comes in unless a rule allows it. Allow answers to conversations that began inside. For servers, limit what may go out as well.', inputs: 'Packets', outputs: 'Fewer packets', connects: 'Every service', topic: 'firewalls' },
      { id: 'bits', name: 'Permissions', purpose: 'The first answer to every file request.', how: 'Owner, group or others, and only the first that fits.', inputs: 'UID, GID, mode', outputs: 'Yes or no', connects: 'File systems', topic: 'file-systems' },
      { id: 'caps', name: 'Capabilities', purpose: 'Cut root into slices.', how: 'Each process has sets of them. A limit says which can never be gained.', inputs: 'A privileged request', outputs: 'Yes or no', connects: 'The kernel', topic: 'linux-security', common: 'CAP_NET_BIND_SERVICE, CAP_DAC_OVERRIDE, CAP_SYS_ADMIN' },
      { id: 'sec', name: 'seccomp', purpose: 'Makes the kernel look smaller.', how: 'A filter that the process cannot take off again.', inputs: 'Numbers of system calls', outputs: 'Allowed, refused, or the end of the process', connects: 'The kernel', topic: 'system-calls' },
      { id: 'mac', name: 'SELinux, AppArmor', purpose: 'Rules that owners cannot change.', how: 'A policy says what each program may touch.', technical: 'Programs without an AppArmor profile are *unconfined*: only the ordinary permissions apply. `getenforce` and `aa-status` show the state. Each has a mode that only reports, which is useful for writing a rule and dangerous when it is forgotten.', inputs: 'Process, object, action', outputs: 'Allowed or refused, and a log line', connects: 'Permissions and audit', topic: 'linux-security' },
      { id: 'audit', name: 'Audit', purpose: 'Remembers.', how: 'The kernel reports events that rules select. `auditd` writes them down.', inputs: 'Events', outputs: 'Records for `ausearch` and `aureport`', connects: 'A collector on another machine', topic: 'security-operations', fails: 'A log that only lies on the attacked machine can be erased there.' },
    ] },
  ],
  system: [
    'These walls rest on others. File permissions hold only while this kernel is running, so an [[encryption|encrypted]] drive protects against somebody who takes it out. The kernel itself has to be genuine, which is the work of [[secure-boot|secure boot]]. And the separation between processes is made by the [[mmu]] of the processor.',
    { type: 'mermaid', label: 'Order of checks for a request to open a file: user and group bits, then mandatory rules, then the file, mandatory rules log their refusals, permission bits only if an audit rule asks for it.', caption: 'Mandatory rules are asked after the permission bits have said yes. They can only take away.', code: `flowchart LR
  P["Process<br/>UID, groups, label"] --> S{"System call<br/>allowed?"}
  S -- no --> X["Refused"]
  S -- yes --> B{"Permission<br/>bits"}
  B -- no --> X
  B -- yes --> M{"SELinux or<br/>AppArmor"}
  M -- no --> X
  M -- yes --> F["File"]` },
    'Upwards, the same machine is one of many. Who may log in at all is often decided by a directory for the whole company, and what the logs say is read by people who look at hundreds of machines. [Security operations](/learn/security-operations) begins where this lesson ends.',
  ],
  security: [
    'A small threat model for one server that faces the internet. What is worth protecting: the customer data, the keys in the configuration, and the machine as a way into the network.',
    { type: 'concepts', items: [
      { name: 'A flaw in the service', body: 'From: anybody. Limited by: its own account, `ProtectSystem`, no capabilities. Remains: whatever the service itself may read.' },
      { name: 'A guessed or stolen login', body: 'From: programs that try all day, and mails that ask. Limited by: keys, a second factor, names instead of a shared root. Remains: a stolen laptop with an open session.' },
      { name: 'A mistake by an administrator', body: 'From: you, late in the evening. Limited by: settings kept as files with a history, and a test machine. Remains: more than anybody likes to admit.' },
    ] },
    'And the controls in the order in which you would take them. Try each on a virtual machine first, and keep a second session open while you change how people log in.',
    { type: 'concepts', items: [
      { name: '1. Install updates automatically', body: 'At least security updates. Many attacks use holes for which a repair has long existed.' },
      { name: '2. Remove and close', body: 'Uninstall services you do not use. `ss -tlnp` shows what is listening.' },
      { name: '3. Keys for SSH, no passwords', body: 'And no direct login as root.' },
      { name: '4. One account for each service', body: 'It owns its data, and neither its program nor its configuration.' },
      { name: '5. Narrow units', body: 'The lines from the deep dive, one at a time, with a test after each.' },
      { name: '6. Keep SELinux or AppArmor on', body: 'In the mode that enforces.' },
      { name: '7. Send logs away', body: 'With the right time on every machine.' },
      { name: '8. Compare with a list', body: 'The CIS benchmarks are detailed lists for each distribution. Not every item suits every server, so write down what you left out and why.' },
    ] },
  ],
  takeaways: [
    'A service with an account of its own turns a disaster into an incident.',
    'Only one of the three permission classes counts: the first that fits.',
    'Whoever may write what root runs is root.',
    'Capabilities, seccomp and mandatory rules take power away. None of them replaces the others.',
    '`chmod 777` and switching off SELinux make the message disappear, and the protection with it.',
    'A log belongs on another machine, before it is needed.',
  ],
  check: { questions: [
    ask('class', 'concept', 'A file has mode 044 and belongs to Ada. Ada tries to read it. What happens?',
      wrong('She may read it, because everybody else may', 'The kernel does not go on to the next class.'),
      right('She is refused, because the bits of the owner are the ones that count for her', 'The first class that fits decides. As the owner she can of course change the mode with `chmod`.'),
      wrong('She may read it, because the owner always can', 'Only root passes over the bits.')),
    ask('port', 'scenario', 'A small web server needs port 443. It fails with “permission denied”. What is the best repair?',
      wrong('Run the service as root', 'It works, and every flaw in the service now has the power of root.'),
      wrong('Set the program to 777', 'That lets everybody change the program, and has nothing to do with ports.'),
      right('Give it the capability `CAP_NET_BIND_SERVICE` and leave it under its own account', 'That is the one slice of root that is needed for ports below 1024.')),
    ask('mac', 'choice', 'SELinux refuses something that the permission bits allow. What does this mean?',
      right('The policy has no rule for it, so either the policy is incomplete or the program does something unusual', 'Both are possible. Read the log entry before you decide.'),
      wrong('A bug, because the owner has allowed it', 'Mandatory rules are meant to hold against the owner’s wishes.'),
      wrong('The file is damaged', 'The content plays no part in the decision.')),
    ask('seccomp', 'concept', 'What can a seccomp filter not do?',
      wrong('End a process that makes a forbidden call', 'It can also let the call fail with an error, as container runtimes usually do.'),
      right('Allow opening one file and refuse another by its name', 'It sees the number of the call and its direct arguments. The name lies behind a pointer, which it cannot follow.'),
      wrong('Apply to child processes', 'Children inherit the filter.')),
    ponder('backup', 'practice', 'You find that `/opt/tools` has mode 777 and contains scripts that root starts every night. The scripts themselves have mode 755. Is this safe? What do you do, and in which order?', 'It is not safe. Whoever may write in a directory may delete and create names in it, whatever the rights of the files are. So anybody can replace a script by another one of the same name. First look whether it has already happened: compare the scripts with a known good copy, look at owners and dates, and read the log of what root ran at night. Keep a copy if something looks wrong. Then set the directory to 755 with owner root, check the directories above it as well, and find out who made it 777 and what they needed. Give that need its own small place. Finally add a weekly check for files and folders that everybody may write.'),
    ponder('unit', 'scenario', 'After you added `ProtectSystem=strict` to a unit, the service no longer starts and complains about its cache folder. A colleague suggests removing the line. What do you suggest?', 'Keep the line, because it stops the service from changing the rest of the system. The service needs to write in one place, and that place can be named with `ReadWritePaths=`, or with `CacheDirectory=`, which creates the folder with the right owner. Then start it again and read the next message, if there is one. This is the normal way of working: narrow everything, look at what is refused, and open exactly that. Write a short comment into the unit, so that nobody removes the line a year from now.'),
  ] },
  related: [
    { label: 'Security of operating systems', to: '/learn/os-security', why: 'The walls that every system has, before the ones that are special to Linux.' },
    { label: 'Containers', to: '/learn/containers', why: 'Namespaces and control groups, step by step.' },
    { label: 'Read Linux permissions', to: '/lab/defence/linux-permissions', why: 'Nine letters, three groups of people, and a folder that is more open than it looks.' },
    { label: 'Cross a privilege border', to: '/lab/defence/privilege-borders', why: 'Take rights away from a service until only the needed ones are left.' },
    { label: 'A checklist that checks itself', to: '/security/projects/linux-hardening', why: 'Turn the list at the end into a program that only reads.' },
    { label: 'Ways to decide who may', to: '/security/tables#access-models', why: 'Owner, label, role or attribute, side by side.' },
  ],
  references: [
    cite('manPathRes', 'Which of the three groups of permission bits is used, and the x that is needed on every directory.'),
    cite('manCapabilities', 'The slices of root since Linux 2.2, the port limit of 1024, and the warning about CAP_SYS_ADMIN.'),
    cite('seccomp', 'Filters for system calls, what they can see, and why they are no sandbox by themselves.'),
    cite('systemdExec', 'What the settings for hardening a unit do.'),
    cite('sshdConfig', 'Default values for root login, passwords and attempts.'),
    cite('linuxPam', 'The four groups of PAM and the files that set them up.'),
    cite('linuxSudo', 'Five minutes of memory for each terminal, and logging of commands.'),
    cite('apparmor', 'Profiles, and what “unconfined” means.'),
  ],
} satisfies Lesson
