# Privacy

This applies to the app Substrate, wherever a copy of it is hosted. The app says the same on its own page, *About, privacy and security*.

**In one sentence:** what you write, answer and build in Substrate stays in your browser, unless you connect the optional tutor to a provider yourself.

## What is kept, and where

Progress, answers, notes, pictures, bookmarks, goals, revision cards, assessments, portfolio, laboratory work, recorded time, preferences, and a short list of technical faults if any occurred. They lie in the local storage and the database (IndexedDB) of your browser, on your device. A copy of the app itself is kept there as well, so that it works without a connection.

There is no account, no cookie, no analytics, no advertising, and no font, picture or program from another address.

It is not encrypted. Whoever uses the same browser profile on the same device can read it.

## What leaves your device

- **Loading the pages.** Like every website, the server that delivers the files sees your internet address, the time, the kind of browser and the file that was asked for. What it records, and for how long, is decided by the company that hosts the site. The app itself sends nothing about you. The address of a page can say something, though: it holds the words of a search, or the number of a note that is open, never the text of the note. On your first visit, or in a browser without service workers, opening such an address directly shows it to the server. Afterwards the app asks for the same file whatever the address is, so this stays in your browser. If you run Substrate on your own computer, this does not happen.
- **The tutor, only if you set it up.** Without it, answers come from the lessons inside your browser. If you enter a key for Claude, your questions and the parts of lessons and records that the page names before the first message go directly from your browser to Anthropic, whose privacy rules then apply. If you choose a model on your own computer, they go only there.
- **Links to sources** lead to other websites, with rules of their own. They are not told which page you came from.

## The key of the tutor

It is sent only to the provider you chose. It stays in the open tab, unless you ask the app to keep it in this browser. It is never part of a copy, an export or the technical log.

## Your control

On the page *Your data* you can copy, export and delete everything at any time. Clearing the data of the site in your browser deletes it too. Nobody can restore it for you, because nobody else has it.

## Changes

This text changes only together with the app. Earlier versions are in the history of the repository.
