/* App-wide study content that is not tied to one chapter: the four stages, the Recovery Map trainer,
   the language drill and the CBT / CT-R comparison. Written in the app's own words from Beck AT, Grant P, Inverso E,
   Brinen AP, Perivoliotis D. Recovery-Oriented Cognitive Therapy for Serious Mental Health Conditions (2021).
   The practice vignettes are invented for this app; none describes a real person. Tagalog is draft, for review. */
window.CTR_EXTRAS = {

  /* ---------- Standard safety note (not from the book). Shown on these chapters, their challenge cards and every ward page.
     {hospital} is filled from data/hospital.js. ---------- */
  safety: { chapters: [4, 8, 9, 10, 11],
    text: 'App note, not from this chapter: CT-R works alongside risk assessment and does not replace it. If you are worried that a person may harm themselves or someone else, follow the {hospital} risk and safety procedures and tell your senior or consultant right away.' },

  /* ---------- The four stages (the book's Part I) ---------- */
  stages: [
    { id: 'access', name: 'Access and energize', tl: 'Abutin at pasiglahin', ch: 3, gain: 'Connection', page: 9,
      what: 'Find the person at their best and make that happen more often and more predictably.',
      how: ['Start from interests, not from symptoms', 'Do something together: a song, a game, food, a walk', 'Ask for advice or ask to be taught', 'Keep it brief, frequent and predictable', 'Keep trying activities until one brings a response'],
      ask: ['Rock or pop?', 'What do you think about that?', 'Can you teach me?'] },
    { id: 'develop', name: 'Develop', tl: 'Palaguin ang pangarap', ch: 4, gain: 'Hope', page: 9,
      what: 'Find out what the person really wants in life and what it would mean to them.',
      how: ['Identify aspirations: big, meaningful, motivating', 'Make them vivid with imagery', 'Find the meaning underneath: it can be lived every day', 'Accept every answer without judgment'],
      ask: ['What would that look like?', 'What would be the best part?', 'What would it say about you?'] },
    { id: 'actualize', name: 'Actualize', tl: 'Isabuhay araw-araw', ch: 5, gain: 'Purpose', page: 10,
      what: 'Turn the aspiration and its meaning into action in daily life.',
      how: ['Break the aspiration into small, achievable steps together', 'Find a meaningful role that carries the same meaning', 'Address a challenge when it stands in the way of the aspiration', 'Use a flexible schedule to give the days a shape'],
      ask: ['What is one small step this week?', 'Who could you do that with?'] },
    { id: 'strengthen', name: 'Strengthen', tl: 'Patatagin ang positibong paniniwala', ch: 6, gain: 'Resilience', page: 10,
      what: 'Help the person notice what each success shows about them, and build resilience for hard days. It runs through every other stage.',
      how: ['Draw attention to positive experiences as they happen', 'Ask what the experience says about the person, others and the future', 'Compare what happened with what was expected', 'Build beliefs about getting through setbacks'],
      ask: ['Did that go better or worse than you expected?', 'What does that say about you?', 'In what ways did you have more control?'] }
  ],
  interaction: {
    page: 12,
    steps: ['Open by reaching the adaptive mode', 'Agree on what this time together is for (the bridge and shared mission)', 'Develop or review aspirations and what they mean', 'Take a step, or work on a challenge, in the context of the aspiration', 'Make an action plan that carries it into daily life']
  },

  /* ---------- Recovery Map trainer. Row and box names are the app's wording; the official form is the book's Appendix B. ---------- */
  map: {
    official: 'https://www.guilford.com/beck15-materials',
    rows: [
      { id: 'r1', title: 'Access and energize the adaptive mode', tl: 'Abutin at pasiglahin ang pinakamahusay na sarili', page: 19,
        a: { id: 'r1a', label: 'Interests and ways to engage', hint: 'When is the person at their best? Interests, favorite activities, things they know well or can teach. If you know nothing yet, finding this is your first job.' },
        b: { id: 'r1b', label: 'Beliefs active when at their best', hint: 'How might they see themselves, others and the future during those moments? Write guesses and mark them "Guess:". Confirm later by asking during the activity.' } },
      { id: 'r2', title: 'Aspirations', tl: 'Mga pangarap', page: 21,
        a: { id: 'r2a', label: 'Aspirations', hint: 'Big, long-range hopes that make up the life they want. Separate a step (discharge) from the aspiration behind it. "Not known yet" is a fair entry and becomes a priority.' },
        b: { id: 'r2b', label: 'What reaching them would mean', hint: 'What would be the best part? What would it say about them? Meanings can be lived every day, even when the aspiration is far off or cannot happen as stated.' } },
      { id: 'r3', title: 'Challenges', tl: 'Mga hamon', page: 22,
        a: { id: 'r3a', label: 'Current behaviors and challenges', hint: 'What gets in the way of the aspirations right now? Describe what you see. This is usually the easiest box to fill.' },
        b: { id: 'r3b', label: 'Beliefs under the challenges', hint: 'Why might someone do this? What might they believe about themselves, others or the future? What need might a grand belief meet? Mark guesses.' } },
      { id: 'r4', title: 'Positive action and empowerment', tl: 'Positibong pagkilos at pagpapalakas', page: 19,
        a: { id: 'r4a', label: 'Strategies and interventions', hint: 'Strategy: the overall mission (for example, find interests). Intervention: how you will do it (for example, ask for advice about music). Fill this row last, from the three rows above.' },
        b: { id: 'r4b', label: 'What each one targets', hint: 'The belief, aspiration, meaning or challenge that should change. Number them to match the strategies on the left.' } }
    ],
    selfCheck: [
      'I marked my guesses as guesses.',
      'Every belief box has an entry, even if it is a guess.',
      'I separated steps (such as discharge) from aspirations.',
      'I listed challenges because they block the aspirations, not as a full symptom list.',
      'Each strategy in the last row names what it targets.',
      'If little is known, finding interests and aspirations is in my plan.'
    ],
    vignettes: [
      { id: 'ramon', title: 'Ramon: most of the day in bed', level: 'Start here', focus: 'Negative symptoms, very little known',
        text: [
          'Ramon is 54 and has lived on a long-stay ward for six years. He was given a diagnosis of schizophrenia in his twenties.',
          'He spends most of the day lying on his bed facing the wall and answers in one word. He turns down ward activities with "Hindi ko kaya" (I cannot do it).',
          'Staff have noticed that he hums when the radio plays old Filipino love songs, and once he corrected an aide who got a lyric wrong. Before his first admission he drove a jeepney.',
          'Asked about his plans, he says, "Wala na. Matanda na ako." (Nothing anymore. I am old.)'
        ],
        model: {
          r1a: ['Old Filipino love songs: he hums along and knows the lyrics', 'Driving and knowing the routes (a knowledge pocket)', 'Ways in: listen to one song together; ask him to teach you a lyric; ask his advice about a route'],
          r1b: ['Guess: I know things other people do not', 'Guess: I can still enjoy something', 'Guess: time with others is worth it when we share music'],
          r2a: ['Not known yet: finding out is a priority', 'Guess: something linked to driving, or to being relied on'],
          r2b: ['Guess: being useful to people', 'Guess: being someone others count on', 'Guess: connection'],
          r3a: ['In bed most of the day', 'Says very little', 'Declines activities'],
          r3b: ['Guess: I cannot do it, so why try (a defeatist belief)', 'Guess: I am too old and nothing is ahead of me', 'Guess: I have nothing to offer'],
          r4a: ['1. Access and energize: one song together each day at the same time; let him choose it; ask him to teach the words', '2. Find aspirations: ask about his driving days and what the best part was', '3. Strengthen: after the song, ask what it says about him that he knew the lyric'],
          r4b: ['1. Beliefs about enjoyment and capability; less time alone in bed', '2. Hope: a future worth wanting', '3. "I know things" and "I can still do things"']
        },
        coach: 'The map starts from the one bright spot, the songs, not from the hours in bed. Almost every belief here is a guess, and the first two strategies are about finding out more.' },
      { id: 'liza', title: 'Liza: the chosen healer', level: 'Next', focus: 'A grand belief and the need beneath it',
        text: [
          'Liza is 29 and in her second week on an acute ward. She was given a diagnosis of schizoaffective disorder.',
          'She says she is the chosen healer of the province and can cure people by touch. She approaches other individuals on the ward to heal them, and this has led to arguments.',
          'She was in her second year of nursing school when she stopped studying, and she has helped raise her younger siblings. Staff see her brighten when she is asked to help hand out snacks.',
          'She says she wants to go home and work in a hospital.'
        ],
        model: {
          r1a: ['Helping roles: handing out snacks', 'Caring for her younger siblings', 'What she learned in nursing school', 'Ways in: ask for her help with a ward task; ask her to teach a simple health tip'],
          r1b: ['Guess: I am a helpful person', 'Guess: I am capable', 'Guess: other people value what I do'],
          r2a: ['Work in a hospital', 'Going home is a step toward it, not the aspiration itself'],
          r2b: ['Guess: helping people who are sick', 'Guess: mattering to others', 'Ask her: what would be the best part of working in a hospital?'],
          r3a: ['Grand belief about being a chosen healer', 'Approaches others to heal them, which ends in arguments'],
          r3b: ['Guess: without something special I have nothing to offer', 'Guess: I failed when I stopped school', 'The healer belief may meet a need to be helpful and valued'],
          r4a: ['1. Energize: a daily helping role (snacks, welcoming someone new)', '2. Enrich the aspiration: picture a day working in a hospital; ask what the best part would be', '3. Strengthen: after she helps, ask what it says about her'],
          r4b: ['1. "I am helpful and capable" lived every day; fewer arguments', '2. Hope and the meaning of helping', '3. A positive belief that does not depend on being chosen']
        },
        coach: 'Notice that the grand belief and the aspiration may carry the same meaning: being a helper who matters. The plan gives her that meaning every day instead of arguing with the belief.' },
      { id: 'jun', title: 'Jun: voices in the afternoon', level: 'Next', focus: 'A challenge placed in the context of an aspiration',
        text: [
          'Jun is 35 and comes for outpatient follow-up. He lives with his mother.',
          'He hears voices that call him useless, mostly in the afternoon when he is alone in his room. He has stopped helping at the family sari-sari store.',
          'He follows basketball closely. His mother says the voices seem quieter when he watches a game with his cousin.',
          'He says that someday he wants a family of his own.'
        ],
        model: {
          r1a: ['Basketball: knows the teams and players', 'Watching games with his cousin', 'Ways in: ask who will win this week; watch a short clip together; ask him to explain a play'],
          r1b: ['Guess: I can enjoy things', 'Guess: people like having me around', 'Guess: I know this game well'],
          r2a: ['A family of his own someday'],
          r2b: ['Guess: being loved and belonging', 'Guess: being someone who provides', 'Ask him: what would be the best part?'],
          r3a: ['Voices in the afternoon when alone', 'Stays in his room', 'Stopped helping at the store'],
          r3b: ['Guess: I am useless (the voices may echo his own belief)', 'Guess: I have no control over the voices', 'Guess: I am a burden to my family'],
          r4a: ['1. Plan an activity for the afternoon: an hour at the store counter, or a game with his cousin', '2. Break the aspiration into steps: more time with people, contributing at home', '3. Strengthen: ask what he noticed about the voices while he was busy, and what that says about his control'],
          r4b: ['1. Less time alone with the voices; "I am useful"', '2. Belonging and providing, lived in small ways now', '3. "I have more control than I thought"']
        },
        coach: 'The voices are in the plan because they keep him from the store and from people, which is where his aspiration lives. The intervention is activity with meaning at the hardest time of day.' },
      { id: 'nena', title: 'Nena: almost nothing known', level: 'Stretch', focus: 'Mapping from observation alone',
        text: [
          'Nena is 61 and was transferred to your ward three days ago. The referral note lists only her challenges.',
          'She has not spoken to staff. She walks the hallway for long stretches.',
          'Twice a nurse has seen her fold the blankets on the empty beds, very neatly.',
          'No family member has visited yet.'
        ],
        model: {
          r1a: ['Folding blankets neatly (seen twice)', 'Ways in: ask for her help folding linen; work beside her without needing talk'],
          r1b: ['Guess: I am useful', 'Guess: I can do things well'],
          r2a: ['Not known yet: a priority'],
          r2b: ['Not known yet', 'Guess: being needed'],
          r3a: ['Does not speak to staff', 'Walks the hallway for long periods'],
          r3b: ['Guess: people here cannot be trusted', 'Guess: nobody will understand me'],
          r4a: ['1. Access the adaptive mode: brief, predictable time folding linen together each morning', '2. Ask her family what she used to enjoy and what she was good at', '3. Keep a note of any moment she brightens, and share it with the team'],
          r4b: ['1. "I am useful"; trust in one staff member', '2. Fill in interests and aspirations', '3. A shared picture of her at her best']
        },
        coach: 'A map with many blanks is still a plan. One observed behavior is enough to start, and the empty boxes tell the team what to find out.' }
    ]
  },

  /* ---------- Language matters: the book's wording (Preface and Appendix A) ---------- */
  language: {
    page: 'xi, 233',
    pairs: [
      { old: 'patient', use: 'individual', why: 'The book does not call people patients. "Patient" appears only in quotes, as in the "patient" mode, so that being a patient is not treated as an identity.', page: 233 },
      { old: 'a schizophrenic; has schizophrenia', use: 'given a diagnosis of schizophrenia', why: 'A diagnosis is something a person was given. They may or may not agree with it.', page: 'xi' },
      { old: 'grandiose delusion', use: 'expansive or grand belief', why: 'The term points to a big idea with a deeper meaning under it, instead of a label that closes the conversation.', page: 233 },
      { old: 'homework', use: 'action plan', why: 'An action plan is a step toward an aspiration, or toward handling a challenge that stands in its way.', page: 233 },
      { old: 'engagement', use: 'accessing the adaptive mode', why: 'It is a formulation-based way of thinking about engagement: you are looking for the person at their best.', page: 233 },
      { old: 'symptoms, problems', use: 'challenges', why: 'A catch-all word for anything that blocks progress toward aspirations.', page: 233 },
      { old: 'unmotivated', use: 'has low access to motivation right now', why: 'Motivation is treated as something the person can reach more or less easily, not something they lack.', page: 8 },
      { old: 'serious mental illness', use: 'serious mental health condition', why: 'The book chose this term to balance accuracy with respect for lived experience.', page: 'xi' },
      { old: 'goals for treatment', use: 'aspirations', why: 'Aspirations are the person\'s own big, meaningful desires for their future, and the meaning they seek in it.', page: 233 }
    ],
    drill: [
      { id: 'lg-1', old: 'The patient in Bed 4 refused group again.', options: ['The individual in Bed 4 turned down group again.', 'The schizophrenic in Bed 4 refused group again.', 'Bed 4 is noncompliant with group again.'], answer: 0, why: 'The book speaks of individuals, not patients, and avoids naming a person by a bed or a diagnosis.', page: 233 },
      { id: 'lg-2', old: 'She is a chronic schizophrenic.', options: ['She suffers from chronic schizophrenia.', 'She was given a diagnosis of schizophrenia.', 'She is a schizophrenia case.'], answer: 1, why: '"Given a diagnosis" describes what happened without making the diagnosis her identity.', page: 'xi' },
      { id: 'lg-3', old: 'He has grandiose delusions about being a general.', options: ['He has bizarre ideas about being a general.', 'He falsely claims to be a general.', 'He holds a grand belief about being a general.'], answer: 2, why: '"Expansive or grand belief" replaces "grandiose" and invites you to look for the meaning beneath it.', page: 233 },
      { id: 'lg-4', old: 'For homework, walk to the canteen once a day.', options: ['Your assignment is to walk to the canteen daily.', 'Let us make an action plan: one walk to the canteen each day, as a step toward working again.', 'You must walk to the canteen daily before discharge.'], answer: 1, why: 'An action plan replaces homework and is tied to the person\'s aspiration.', page: 233 },
      { id: 'lg-5', old: 'We need better engagement with this patient.', options: ['We need to find when this individual is at their best and reach that adaptive mode.', 'We need this patient to comply with engagement.', 'We need to confront this patient about not engaging.'], answer: 0, why: 'Accessing the adaptive mode is the formulation-based version of engagement.', page: 233 },
      { id: 'lg-6', old: 'Her problem list: voices, isolation, poor hygiene.', options: ['Her deficits: voices, isolation, poor hygiene.', 'Her pathology: voices, isolation, poor hygiene.', 'Challenges in the way of her aspiration: voices, time alone, self-care.'], answer: 2, why: 'Challenges are named in relation to what they block.', page: 233 },
      { id: 'lg-7', old: 'He is unmotivated.', options: ['He is lazy on the ward.', 'He has low access to motivation at the moment.', 'He has no interest in getting well.'], answer: 1, why: 'The book describes access to motivation, which can rise once the adaptive mode is reached.', page: 8 },
      { id: 'lg-8', old: 'Treatment goal: reduce symptoms.', options: ['Aspiration: to be a good father again. Meaning: being someone his children can rely on.', 'Treatment goal: eliminate all symptoms.', 'Treatment goal: improve insight into illness.'], answer: 0, why: 'CT-R organizes care around the person\'s aspirations and their meaning, with challenges placed in that context.', page: 10 }
    ]
  },

  /* ---------- CBT and CT-R side by side. Left column summarizes the sister apps (Beck JS, CBT: Basics and Beyond, 3rd ed.). ---------- */
  compare: {
    intro: 'CT-R grew out of cognitive therapy and keeps the cognitive model. What changes is where you start and what you aim at. The CBT column summarizes the CBT Basics app; the CT-R column comes from this book.',
    shared: ['The cognitive model: beliefs about the self, others and the future shape how people feel and act', 'A formulation that guides every decision', 'Collaboration: the mission is agreed together', 'Learning by doing, then reflecting on what happened', 'Action plans between contacts'],
    rows: [
      ['Who it was written for', 'Clients who come to sessions, with depression as the teaching case', 'Individuals given a diagnosis of a serious mental health condition, in any setting, including those who do not want treatment', 'viii'],
      ['Where you start', 'Problems, goals and values in an evaluation session', 'The adaptive mode: interests and moments when the person is at their best', '9'],
      ['What the person must bring', 'Willingness to attend and work on goals', 'Nothing: no insight, motivation or wish for help is needed to begin', 'ix'],
      ['The formulation tool', 'Cognitive Conceptualization Diagram', 'Recovery Map: four rows that end in an action plan', '18'],
      ['Main focus of change', 'Evaluate and respond to unhelpful thoughts and beliefs', 'Activate and strengthen positive beliefs through experience', '10'],
      ['Place of symptoms', 'Central targets of treatment', 'Challenges, addressed when they block an aspiration', '22'],
      ['What drives the work', 'Goals, with aspirations and values behind them', 'Aspirations and, above all, their meaning, which can be lived every day', '21'],
      ['Shape of a contact', 'Structured session: mood check, agenda, review, work, summary, feedback', 'Any interaction: adaptive mode, shared mission, aspirations, a step or challenge, action plan', '12'],
      ['Who delivers it', 'A therapist', 'Anyone on the team, each from their own role', '18'],
      ['Words used', 'Client, problems, Action Plan', 'Individual, challenges, action plan', '233']
    ],
    note: 'The third edition of Basics and Beyond already borrows from CT-R: it asks about aspirations and values and adds a strengths-based diagram. Read the two books as one family.',
    apps: [
      { name: 'CBT Basics and Beyond', href: 'https://isaymotion.github.io/CBT4/' },
      { name: 'CBT Session Guide', href: 'https://isaymotion.github.io/CBT3/' },
      { name: 'CBT Made Simple', href: 'https://isaymotion.github.io/CBT2/' },
      { name: 'CBT Trainer', href: 'https://isaymotion.github.io/CBT/' }
    ]
  }
};
