# Security and privacy

[Back to the overview](../README.md)

What is protected, against whom, and how. The assessment with its findings: [security report](reports/phase-12/08-security.md).

## What there is to protect

Notes, pictures, progress and, if the learner enters one, an API key. All of it lies in the browser of one person. A host that delivers the files sees only that they were asked for, so there is no server that could lose the data of many.

## Borders

```mermaid
flowchart LR
  file["A file somebody sent<br/>copy, bench, picture, threat model"] -- "checked field by field" --> app["App"]
  typed["Typed text<br/>notes, code, search"] -- "parsed, never executed" --> app
  store["Browser storage"] -- "checked field by field" --> app
  ai["Answer of a model"] -- "treated as text, links checked" --> app
  app -- "only if set up, only to the chosen address" --> prov["Claude or a local model"]
  server["Web server"] -- "HTTPS, fingerprints, content policy" --> app
```

| Threat | What stands against it |
|---|---|
| A prepared file or note runs a script | No `eval` and no `Function`. Ready-made HTML is inserted in two places only, for what KaTeX and Mermaid drew. Notes have a Markdown reader of their own that makes elements, not HTML. KaTeX with `trust: false`, Mermaid with `securityLevel: 'strict'`. Links only to pages of the app and to `http(s)` |
| A prepared file blocks the browser | Limits for size, length, depth and work, in every reader and in the virtual machine of the lab |
| Code from the lab gets out | It is compiled to a fixed list of instructions for a virtual machine without access to the page |
| A foreign script or frame | Content Security Policy: scripts from the own address only, no frames, no objects. The one inline script is allowed by its fingerprint |
| The key of the tutor leaks | It goes only to the provider, stays in the session unless told otherwise, and is in no copy, export, log or error |
| A model answers with a trap | Its answer is text. Links in it are checked against pages that exist, and it is labelled as an answer of a model |
| A dependency is harmful | Exact versions in `package-lock.json`, `npm audit` before a release, few dependencies. Not every one was read |

## What it does not protect against

- Somebody who uses the same browser profile can read everything. The data is not encrypted.
- Extensions of the browser can read every page. So can harmful software on the device.
- `style-src` allows inline styles, because Mermaid, KaTeX and CodeMirror need them.
- `connect-src` allows `localhost`, so that a local model can be used.
- A key that is used in a browser is visible in that browser. For more than one person, a small server that keeps the key would be needed.

## Privacy

No account, no cookie, no analytics, no fonts or scripts from elsewhere. A test (`e2e/routes.spec.ts`) follows a tour through the app and fails on the first request to another address. The page `/about` says all this to the learner in plain words, and [PRIVACY.md](../PRIVACY.md) to visitors of the repository.

## Security content

Lessons and labs explain attacks from the side of those who protect: how they are noticed, limited, prevented and repaired. No working exploit, no way round a protection of a real device, no target outside the browser, no key, no malware. Tests look for addresses that are not reserved for examples, and for anything that looks like a key.

## Reporting a weakness

See [SECURITY.md](../SECURITY.md).
