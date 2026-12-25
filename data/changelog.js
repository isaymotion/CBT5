/* What's new. Newest entry FIRST. version = semver string (also the key for the unseen badge),
   date = ISO YYYY-MM-DD. Item type: feature | update | correction | content.
   Optional per item: href (an in-app '#/...' link) shown as "Open". Add an entry for every release,
   then bump APP_META.version, VERSION in sw.js, and "Latest version" in the footer / README. */
window.APP_CHANGELOG = [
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
