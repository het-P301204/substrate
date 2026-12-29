# Security

## Reporting a weakness

Please report it privately, not in a public issue: open the tab **Security** of this repository and choose **Report a vulnerability**. Only the maintainer can read it.

Say which page or file it concerns, the steps, what happens, and what you expected. A harmless demonstration is enough. Please test only with your own copy of the app, never against other people or services.

This is a project of one person in their free time. There is no reward, and no promised time to answer. You will be told what was found and when it is repaired, and you are named in the change log if you want.

## What is supported

The newest version on the branch `main`, and the site that is built from it. Older versions get no repairs.

## What counts

The app is a set of files that runs in the browser. It has no server, no accounts and no database of its own. Weaknesses that matter here:

- text, a file, an address or an answer of the tutor that makes the page run foreign code, or send something away,
- a way for code from the laboratories to leave its virtual machine,
- the key of the tutor turning up in a copy, an export, a log or an error,
- a prepared file that blocks the browser or destroys what the learner has kept,
- a way round the security headers, a fault in the service worker, or a harmful dependency.

Known and accepted limits are listed in [Security and privacy](docs/security.md#what-it-does-not-protect-against), for example that data in the browser is not encrypted.

## How the project protects itself

[docs/security.md](docs/security.md) describes what is protected, against whom, and which test proves it. Every change runs the unit tests with hostile input, a check of the dependencies, and CodeQL.

The lessons about security explain attacks from the side of those who protect. A working attack in them would be a fault: please report it as well.
