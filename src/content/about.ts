/** The page about the app itself: what it is, how far to trust it, and what happens with your data. Text supports the marks of lessons. */
export interface AboutPart { id: string; title: string; text: string[]; list?: string[] }
export const about: AboutPart[] = [
  { id: 'what', title: 'What this is', text: ['Substrate is a personal place to learn how technology works, from moving charge to thinking machines. It is made for one learner on one device: everybody who opens it has a copy of their own, in their own browser. It is not a school, and nothing here is a certificate.'] },
  {
    id: 'trust', title: 'How far to trust it', text: ['The texts were written with the help of artificial intelligence. Separate reviewers, also artificial intelligence, checked them against standards, datasheets and the documentation of makers, and what they found was corrected. **No human expert has validated the whole.** Every lesson lists its sources at the end, so you can check what matters to you.'],
    list: [
      'Simple and Technical are both meant to be true. Simple leaves things out, and does not make them up.',
      'Simulations, drawings and laboratories follow models. Each one says what it leaves out.',
      'Facts about real products stand in case studies, each with its evidence. Device pages describe typical devices.',
      'Programs were compiled or run where the project page says so, and in no other case. None was tried on a real board.',
      'Lessons that are not written yet are marked “Planned”.',
      'Work with mains voltage, large batteries and moving machines needs training that no web page can give.',
    ],
  },
  {
    id: 'privacy', title: 'Privacy', text: ['Everything you do here stays in this browser. There is no account, no server that receives your data, no analytics, no advertising, and no cookie. Fonts, drawings and programs come from the same address as the app itself.'],
    list: [
      '**What is kept:** progress, answers, notes, pictures, bookmarks, goals, cards, assessments, portfolio, laboratory work, recorded time, preferences, and a short list of technical faults if any occurred. They lie in the local storage and the database of this browser.',
      '**Who can see it:** anybody who uses this browser profile on this device. The app does not encrypt it.',
      '**What can leave:** only what you ask the [tutor](/learn/tutor), and only after you have chosen a provider. The page says before the first message what is sent, and to whom. A provider follows its own privacy rules.',
      '**Loading the pages:** as with every website, the server that delivers the files sees your internet address, the time and the file that was asked for. The app itself sends nothing about you. The address of a page can say something, though: it holds the words of a search, or the number of a note that is open. After the first visit, a part of the app that works in the background asks for the same file whatever the address is, so this stays in the browser.',
      '**Time:** minutes are recorded while a page is in front and you use it. You can switch that off in the [preferences](/settings).',
      '**Your rights over it:** copy, export and delete everything at any time on the page [Your data](/settings/data). Clearing the data of the browser deletes it too, so keep a copy.',
      '**Links to sources** lead to other websites, which have rules of their own.',
    ],
  },
  {
    id: 'security', title: 'Security', text: ['The app is a set of files that runs in your browser. That keeps the target small, and it does not make it unbreakable.'],
    list: [
      'Text from notes, files and the tutor is shown as text. It cannot bring programs, pictures from elsewhere or unchecked links with it.',
      'Files are checked before they are used, and limited in size.',
      'Programs that you write in the laboratories run on small invented processors inside the page. They reach neither the page nor your computer.',
      'The key for the tutor stays in the open tab unless you ask to keep it, and is never part of a copy.',
      'Security topics are told from the side of those who protect. There are no working attacks here, and exercises use invented files.',
      'Whoever puts the app on a web server should use HTTPS and send the headers that the deployment guide lists.',
    ],
  },
]
