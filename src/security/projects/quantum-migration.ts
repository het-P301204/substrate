import { cite } from '@/content/sources'
import { need, shell, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'quantum-migration',
  objective: 'Find out where a company uses which cryptography, sort it by urgency with a short program, and write a plan for the change in steps that can be undone.',
  prerequisites: [need('Post-quantum cryptography', '/learn/post-quantum-cryptography'), need('Drawing: what a quantum computer would break', '/visualizations/quantum-threat'), need('Table: methods against quantum computers', '/security/tables#post-quantum-standards'), need('Managing keys', '/learn/managing-keys'), need('TLS and certificates', '/learn/tls-and-certificates')],
  setup: ['Paper for the plan.', 'Python 3, without any library.', 'The company, invented: Northwind Bakery, forty people, two shops, a web shop, and ovens with a firmware of their own.'],
  requirements: ['The inventory names for every use the method, how long the secret must last, how long a change takes, and who can carry it out.', 'Urgency is calculated for three different years, because nobody knows the right one.', 'Exchanging keys and signing are judged differently, and the reason is written down.', 'Each step of the plan can be undone, and has a test that says whether it worked.', 'Only published standards are used in the plan. Drafts and proposals are marked as such.'],
  architecture: {
    label: 'From the inventory to the order of work. In the middle stands the question of how many years are left. Suppliers are asked at the same time.',
    nodes: { find: ['Find: where is cryptography?', 0, 0, 'connection'], list: ['Inventory, one line for each use', 1, 0, 'code'], judge: ['Years left, for three assumptions', 2, 0, 'logic'], ask: ['Questions to suppliers', 1, 1, 'connection'], agree: ['First: agreeing keys', 3, 0, 'logic'], sign: ['Then: signatures', 3, 1, 'logic'], agile: ['Always: able to change again', 2, 1, 'code'] },
    links: ['find>list', 'list>judge', 'list>ask', 'ask>agile', 'judge>agree', 'judge>sign'],
  },
  steps: [
    { title: 'Find it', text: 'Cryptography hides. Look at websites, tunnels, mail, backups, drives, sign-in, software updates and devices, and ask of each: which method, and who can change it? In the browser, the lock symbol leads to the certificate. For the rest, read settings and ask suppliers. This is the finished inventory.', code: source('inventory.csv', `system,use,method,secret_years,change_years,changed_by
Website and web shop,agree keys,X25519,1,1,settings
Tunnel between the shops,agree keys,ECDH P-256,5,2,settings
Medical notes of staff,agree keys,RSA-2048,30,2,supplier
Backup files,encrypt,AES-256,10,0,nothing
Laptop drives,encrypt,AES-128,5,1,settings
Firmware of the ovens,sign,ECDSA P-256,15,4,new device
Sign-in of staff,sign,RSA-2048,0,2,supplier
Invoices by mail,sign,RSA-3072,10,2,supplier
Check of downloads,fingerprint,SHA-256,0,0,nothing`, [
      ['Medical notes of staff', 'Must stay secret for thirty years. The most important line of the list, and the least noticed.'],
      ['Firmware of the ovens', 'The key for checking is built in. It can only be changed with the device.'],
      ['Backup files', 'One key for locking and opening. Quantum computers do not change much here.'],
    ], 'text') },
    { title: 'Know which methods fall', text: 'RSA, Diffie-Hellman and everything with elliptic curves would be broken by a large quantum computer with Shor’s algorithm. AES and SHA-256 would only lose some of their distance. NIST expects that even AES with 128 bits will remain secure for decades. So the list becomes shorter than people fear.' },
    { title: 'Calculate the years that are left', text: 'The rule is old and simple. A secret must last for some years, and the change takes some years. If both together are longer than the time until such a machine exists, you are late. Nobody knows that time, so the program tries three years. They are assumptions, and no forecast.', code: source('plan.py', `"""Sorts an inventory of cryptography by urgency. The year of the machine is an assumption, so three are tried."""
import csv
import sys

TODAY = 2027
BROKEN = ("RSA", "ECDSA", "ECDH", "X25519", "Ed25519", "DH")
NEW = {"agree keys": "ML-KEM-768 together with X25519", "sign": "ML-DSA, or SLH-DSA where updates are rare"}


def judge(row, machine):
    """Returns how many years are left before the work must have begun. Below zero is late."""
    if not row["method"].startswith(BROKEN):
        return None
    # What is agreed today can be recorded today, so the years of secrecy count. For a signature,
    # the years count in which a device out there must still believe it and cannot learn a new one.
    lasting = int(row["secret_years"]) if row["use"] == "agree keys" or row["changed_by"] == "new device" else 0
    return machine - TODAY - lasting - int(row["change_years"])


def plan(rows, machine):
    judged = [(judge(r, machine), r) for r in rows]
    return sorted((x for x in judged if x[0] is not None), key=lambda x: x[0]), [r for left, r in judged if left is None]


if __name__ == "__main__":
    with open(sys.argv[1], newline="") as file:
        rows = list(csv.DictReader(file))
    for machine in (2032, 2035, 2045):
        order, fine = plan(rows, machine)
        print(f"If such a machine existed in {machine}:")
        for left, r in order:
            word = "late" if left < 0 else "now" if left < 3 else "planned"
            print(f"   {left:>4}  {word:<8} {r['system']:<26} {r['method']:<11} by {r['changed_by']}")
        print()
    print("Stays as it is:", ", ".join(f"{r['system']} ({r['method']})" for r in fine))
    print("\\nWhat replaces it:")
    for use, method in NEW.items():
        print(f"   {use:<11} {method}")`, [
      ['TODAY = 2027', 'Change it when you use this page later.'],
      ['# What is agreed today can be recorded today', 'The message is stored now and opened later. For a signature this does not help: a signature is checked today, with a key that nobody can break today.'],
      ['row["changed_by"] == "new device"', 'The exception. A device that will believe an old key for fifteen years is in danger for fifteen years.'],
      ['for machine in (2032, 2035, 2045)', '2035 is no forecast either. It is the last year in which the standards of NIST allow the old methods.'],
    ]) },
    { title: 'Run it, and look at what stays on top', text: 'The numbers change with the assumption. The first two lines do not. That is the most useful result: you need not know the year to know where to begin.', code: shell('Run', 'python plan.py inventory.csv'), output: `If such a machine existed in 2032:
    -27  late     Medical notes of staff     RSA-2048    by supplier
    -14  late     Firmware of the ovens      ECDSA P-256 by new device
     -2  late     Tunnel between the shops   ECDH P-256  by settings
      3  planned  Website and web shop       X25519      by settings
      3  planned  Sign-in of staff           RSA-2048    by supplier
      3  planned  Invoices by mail           RSA-3072    by supplier

If such a machine existed in 2035:
    -24  late     Medical notes of staff     RSA-2048    by supplier
    -11  late     Firmware of the ovens      ECDSA P-256 by new device
      1  now      Tunnel between the shops   ECDH P-256  by settings
      6  planned  Website and web shop       X25519      by settings
      6  planned  Sign-in of staff           RSA-2048    by supplier
      6  planned  Invoices by mail           RSA-3072    by supplier

If such a machine existed in 2045:
    -14  late     Medical notes of staff     RSA-2048    by supplier
     -1  late     Firmware of the ovens      ECDSA P-256 by new device
     11  planned  Tunnel between the shops   ECDH P-256  by settings
     16  planned  Website and web shop       X25519      by settings
     16  planned  Sign-in of staff           RSA-2048    by supplier
     16  planned  Invoices by mail           RSA-3072    by supplier

Stays as it is: Backup files (AES-256), Laptop drives (AES-128), Check of downloads (SHA-256)

What replaces it:
   agree keys  ML-KEM-768 together with X25519
   sign        ML-DSA, or SLH-DSA where updates are rare` },
    { title: 'Write the plan', text: 'Four waves. For each: what is done, how you see that it works, and how you go back.', output: `Wave 1, this quarter
  Medical notes   ask the supplier for a date in writing. Until then: do not
                  send them over the internet. A paper letter is not a step back.
  Shop tunnel     switch on a hybrid exchange where both ends offer it.
                  Test: the log names the method. Back: one setting.
  Inventory       a new column "asked on", and one person who keeps it.

Wave 2, within a year
  Website         allow X25519MLKEM768 beside X25519. Old browsers keep working.
                  Test: which share of visits uses it? Back: remove one word.
  Ovens           every new model checks two signatures: ECDSA, and ML-DSA or SLH-DSA.
                  Ovens already sold: updates only with a technician after 2032.

Wave 3, before the end of 2030
  Sign-in, mail   when the suppliers offer standards. Nothing home-made.
                  Test: old and new sign-in side by side. Back: the old one, until 2030.
  Laptop drives   AES-256 at the next replacement. Not urgent.

Wave 4, always
  Rule            no method is written into a program. It stands in one setting.
  Rule            each contract asks: which methods, and how can they be changed?` },
    { title: 'Check for size', text: 'New methods are larger. With ML-KEM-768, a public key has 1,184 bytes and the answer 1,088, where X25519 needs 32 for each. A signature of ML-DSA-65 has 3,309 bytes, and one with Ed25519 has 64. A website hardly notices. A small radio with packets of 50 bytes does. Mark each line of the inventory where size could hurt.' },
  ],
  explanation: [
    'The order is decided by how long something must last, and by how long it takes to change. The name of the method comes last. That is why medical notes stand above a website that has a thousand times more traffic.',
    'A hybrid exchange uses an old and a new method together, and mixes both results. If either of them holds, the secret holds. It costs a little more data, and it takes away the fear of trusting a young method alone.',
    'The most valuable result is that the next change will be easier. Whoever knows where each method stands, and can replace it with a setting, is prepared for any surprise, quantum or not.',
  ],
  tests: [
    test('Run `plan.py`.', 'Medical notes and ovens are late in all three cases. The website never is.'),
    test('Set the change time of the website to 6 years.', 'It moves up, to 2 years below zero for 2032. A slow organisation is a risk of its own.'),
    test('Let the notes be secret for one year only.', 'They fall back into the middle of the list. Deleting early is a kind of protection.'),
    test('Add a line for a password list hashed with Argon2.', 'It stays as it is. Passwords are guessed, and that is no work for Shor’s algorithm.'),
    test('Ask of every step: how do I go back?', 'Each has an answer in one line. If one has none, it needs a trial in a small place first.'),
  ],
  result: 'An inventory, an order that does not depend on a guess, and a plan in four waves with a test and a way back for each step.',
  report: ['The inventory, with the date and the person who keeps it.', 'The rule for urgency in two sentences, and the three assumed years.', 'The order of work, and which lines are late under every assumption.', 'The four waves, each with cost, test and way back.', 'Questions to suppliers, and their answers.', 'What is a standard, what is a draft, and what the plan does not use.'],
  real: ['NIST published ML-KEM, ML-DSA and SLH-DSA as standards in August 2024. A further method for exchanging keys, HQC, has been chosen, and its standard is still to come.', 'There are dates as well, beside the calculation. A report of NIST from October 2026 sets them for its own standards: RSA, Diffie-Hellman and elliptic curves are deprecated after 2030, which means allowed with a risk, and disallowed after 2035. The most sensitive systems of the United States government have to change earlier, key exchange by the end of 2030 and signatures by the end of 2031. A bakery is not bound by this, but its suppliers will follow it.', 'Certificates and their whole chain need new signatures as well. That takes longer than the exchange of keys, and depends on browsers and authorities.', 'Signatures that must convince somebody in twenty years, for example under contracts, need a fresh time stamp before the old method falls. The program does not know this case.'],
  checked: 'The program was run with Python 3.12, and the output is the real one. The changes in the tests were tried. The company, its inventory and the plan are invented. No system was changed.',
  improvements: ['Add a column for money, and see whether the order of the first three lines still seems right.', 'Write a program that connects to a server of your own and notes which method was agreed.', 'Extend the inventory with the libraries in your own programs, from the list of ingredients of the project “What is my program made of?”.', 'Repeat the whole thing in a year, and compare.'],
  references: [cite('nistIr8547', 'The end dates for the old methods, the rule of three times, and the special case of devices.'), cite('nistPqcFaq', 'Why AES with 128 bits is expected to stay secure.'), cite('fips203', 'ML-KEM, with the sizes of keys and answers.'), cite('fips204', 'ML-DSA, with the sizes of signatures.'), cite('tlsHybrid', 'How an old and a new exchange are joined in TLS 1.3.'), cite('nistHqc', 'The choice of HQC as a further method.')],
} satisfies SecurityProject
