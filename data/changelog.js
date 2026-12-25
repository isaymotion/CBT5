/* What's new. Newest entry FIRST. version = semver string (also the key for the unseen badge),
   date = ISO YYYY-MM-DD. Item type: feature | update | correction | content.
   Optional per item: href (an in-app '#/...' link) shown as "Open". Add an entry for every release,
   then bump APP_META.version, VERSION in sw.js, and "Latest version" in the footer / README. */
window.APP_CHANGELOG = [
  {
    version: '1.2.1',
    date: '2026-12-25',
    title: 'Checked against the book: Chapters 1 to 6, appendices and Tagalog',
    summary: 'An independent line-by-line check of Chapters 1 to 6 and Appendices A to H against the book, and a Tagalog review of every chapter, checklist and challenge card.',
    items: [
      { type: 'correction', text: 'Chapters 1 to 6: wording that ran too close to the book is now in our own words, a few page numbers and section page ranges are corrected, and a small number of statements that went beyond the book are fixed or marked as app notes. Every quiz answer key was confirmed.' },
      { type: 'correction', text: 'Appendices A to H: definitions reworded, the Recovery Map guide corrected (the challenges row has no recovery component), and one closing point in Appendix G that was not in the book replaced.', href: '#/appx' },
      { type: 'correction', text: 'Tagalog (still a draft): lines that could be misheard are fixed, including the questions that ask what an action shows about the person, the line about voices in Chapter 9, and the safety line in Chapter 11. Grammar and spelling are tidied throughout.' },
      { type: 'update', text: 'The fourth stage now reads "Patatagin ang positibong paniniwala" in Tagalog.' }
    ]
  },
  {
    version: '1.2.0',
    date: '2026-12-25',
    title: 'Part III: CT-R in every setting, with checklists and a ward view',
    summary: 'Chapters 12 to 15, a checklist for each setting, study notes on Appendices A to H, and a large-text ward view.',
    items: [
      { type: 'content', text: 'Chapters 12 to 15 (the sole provider, the inpatient service, group therapy and families): study guide, tests, high yield, flashcards, quiz, slides and a draft Tagalog page for each. The whole book is now in the app.', href: '#/chapters' },
      { type: 'feature', text: 'Settings checklists: one for each Part III chapter, with boxes you can tick, what to say in English and Tagalog, what to avoid, and a one-page PDF.', href: '#/settings' },
      { type: 'feature', text: 'Ward view: large text for use on duty, with only what to do, what to say and what to avoid for each challenge and setting. No quizzes.', href: '#/ward' },
      { type: 'content', text: 'Appendices A to H as study notes in the app\'s own words. The book\'s forms are not copied; the notes explain what each form is for and how to use it.', href: '#/appx' },
      { type: 'update', text: 'A standard safety note now appears on Chapters 4, 8, 9, 10 and 11, on their challenge cards and on every ward page. It is an app note, not from the book.' },
      { type: 'content', text: 'What would you say?, Which stage is this? and This week\'s action now include Chapters 12 to 15.', href: '#/say' }
    ]
  },
  {
    version: '1.1.0',
    date: '2026-12-25',
    title: 'Part II: common challenges, with one-page cards',
    summary: 'Chapters 7 to 11, and a challenge card for each that you can print for the ward.',
    items: [
      { type: 'content', text: 'Chapters 7 to 11 (negative symptoms, delusions, hallucinations, communication, and trauma, self-injury, aggressive behavior and substance use): study guide, tests, high yield, flashcards, quiz, slides and a draft Tagalog page for each.', href: '#/chapters' },
      { type: 'feature', text: 'Challenge cards: one page for each challenge, with what it can look like, what may lie underneath, what to do by stage, what to say in English and Tagalog, and what to avoid. Each card makes a one-page PDF.', href: '#/cards' },
      { type: 'content', text: 'What would you say?, Which stage is this? and This week\'s action now include Chapters 7 to 11.', href: '#/say' }
    ]
  },
  {
    version: '1.0.0',
    date: '2026-12-25',
    title: 'First release: Part I and the Recovery Map',
    summary: 'Chapters 1 to 6 of Recovery-Oriented Cognitive Therapy for Serious Mental Health Conditions, with the Recovery Map trainer.',
    items: [
      { type: 'content', text: 'Chapters 1 to 6 (the CT-R model): study guide, pre-test and post-test, high yield, flashcards, quiz, slides and a draft Tagalog page for each.', href: '#/chapters' },
      { type: 'feature', text: 'Recovery Map trainer: four practice vignettes with a model answer under every box, and blank maps of your own with a one-page PDF.', href: '#/map' },
      { type: 'feature', text: 'The four stages, with a "Which stage is this?" drill.', href: '#/stages' },
      { type: 'feature', text: 'What would you say? Choose the reply that fits CT-R, then practise it in Tagalog.', href: '#/say' },
      { type: 'feature', text: 'This week\'s action: one small thing to try on duty, with a note on what happened.', href: '#/action' },
      { type: 'feature', text: 'Language matters drill, and a CBT and CT-R comparison that links to the CBT apps.', href: '#/language' },
      { type: 'feature', text: 'Recall first: write what you remember before a chapter\'s high-yield page opens.' },
      { type: 'update', text: 'Mistakes now lists the questions you were sure of first.' }
    ]
  }
];
