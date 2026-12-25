/* What's new. Newest entry FIRST. version = semver string (also the key for the unseen badge),
   date = ISO YYYY-MM-DD. Item type: feature | update | correction | content.
   Optional per item: href (an in-app '#/...' link) shown as "Open". Add an entry for every release,
   then bump APP_META.version, VERSION in sw.js, and "Latest version" in the footer / README. */
window.APP_CHANGELOG = [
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
