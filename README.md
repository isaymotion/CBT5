# CT-R Recovery

A study app for psychiatry residents and nurses, built chapter by chapter from *Recovery-Oriented Cognitive Therapy for Serious Mental Health Conditions* (Aaron T. Beck, Paul Grant, Ellen Inverso, Aaron P. Brinen and Dimitri Perivoliotis, 2021).

Plain HTML, CSS and JavaScript. No build step, no accounts, no tracking. It runs on GitHub Pages and works offline after the first visit.

**Version 1.2.0** covers the whole book: Chapters 1 to 15 (Part I, the CT-R model; Part II, common challenges; Part III, CT-R in each setting) and study notes on Appendices A to H, with challenge cards, settings checklists and a large-text ward view.

## What's in each chapter

- **Guide**: objectives, sections with book pages, tables, steps, examples and cautions, "Check yourself" questions, tap-to-define glossary words, clinical tips, the people in the chapter, one action to try this week, and a "Can you do this?" checklist
- **Pre-test and post-test**: the same eight questions before and after reading, with the change in score. Pre-test misses do not go to Mistakes
- **High yield**: Recall first (write what you remember before the page opens), Hide key facts, and a PDF as an answer key or a fill-in worksheet, on A4 or Letter
- **Cards**: spaced repetition (SM-2: Again, Hard, Good, Easy)
- **Quiz**: ten questions a round, mostly short vignettes, every option explained, optional confidence rating
- **Tagalog**: concepts, phrases and a worked example, with a PDF. Draft, pending Dr. Navarro's review
- **Present**: the guide as slides (Short, Standard, Full, or one section), with notes, a presenter window and PowerPoint export
- **Listen**: reads the guide or the high-yield page aloud

## Particular to this book

- **Recovery Map trainer**: four invented practice vignettes with a model answer under every box and a self-check, plus blank maps for real cases (de-identified, saved on the device only) with a one-page PDF. The layout and wording are this app's own; the book's form is linked, not copied
- **The four stages**: Access and energize, Develop, Actualize, Strengthen, with a "Which stage is this?" drill
- **What would you say?**: a short moment with an individual and three replies, with the reason and a Tagalog version
- **Challenge cards**: one page for each challenge in Chapters 7 to 11 (what it can look like, what may lie underneath, what to do by stage, what to say in English and draft Tagalog, what to avoid), each with a one-page ward PDF
- **Settings checklists**: one for each setting in Chapters 12 to 15 (sole provider, inpatient unit, groups, families), with tick boxes saved on the device, what to say in English and draft Tagalog, what to avoid, and a one-page PDF
- **Ward view**: large text for duty, with only what to do, what to say and what to avoid for each challenge and setting. No quizzes
- **Appendices A to H**: study notes in the app's own words. The book's forms are linked, not copied
- **Safety note**: one standard app note (not from the book) on Chapters 4, 8, 9, 10 and 11, their challenge cards and every ward page. The wording is in `data/extras.js` (`safety`)
- **This week's action**: one small thing to try on duty, with a reflection note. It shows on Home until it is done
- **Language matters**: the book's terms, with a "Say this, not that" drill
- **CBT and CT-R**: what stays and what changes from Basics and Beyond, with links to the CBT apps

## Across the app

- Home with Continue, today's review and either this week's action or a tip of the day
- Daily review (all due cards and up to 20 new ones a day), mixed quiz, and a Mistakes pile that lists confident misses first and clears when you answer right
- High yield for all chapters with one PDF, glossary, clinical tips, the book's people in chapter order, all skill checklists, Tagalog concept list
- Search across chapters, sections, high yield, cards, questions, glossary, tips, Tagalog, vignettes and actions
- Section list beside the text on wide screens, or a "Jump to a section" bar (choice in Aa)
- How to Use guide with a tour, What's new, text size, light and dark, 12 colours, full screen
- Backup: export, import and undo. Everything saved is in the browser under `cbt5:v1:`

## Files to upload

Upload everything in this folder, keeping the folders as they are.

```
index.html              page shell and script list
sw.js                   offline cache (bump VERSION on every publish)
offline-files.json      file list for the Offline copy panel (made by make_offline_list.py)
manifest.webmanifest
README.md
css/app.css             look and layout
css/present.css         slides (shared with Stahl, Kaplan and DSM-5-TR)
js/app.js               shell: menu, search, theme, history, backup, router
js/study.js             all study screens
js/ctr.js               Recovery Map trainer, stages, phrase practice, challenge cards, settings checklists, ward view, appendices, action, language, CBT and CT-R
data/extras.js          content for those screens (stages, vignettes, language, comparison)
data/quick.js           the five challenge cards (Chapters 7 to 11)
data/settings.js        the four settings checklists (Chapters 12 to 15)
data/appendix.js        study notes on Appendices A to H
js/listen.js            turns this app's text into speech tracks
js/present.js           slide engine (shared; one change, see below)
js/present-pptx.js      PowerPoint export (shared), with js/pptxgen.js (library)
js/pdf.js               PDF generator, with js/pdf-fonts.js (fonts)
js/skins.js             shared, do not change
js/offline.js           shared, do not change
js/tour.js              shared, do not change
data/chapters.js        the book's table of contents
data/ch01.js … ch15.js  study content, one file per chapter
data/howto.js           How to Use topics and tour steps
data/changelog.js       What's new
data/app-meta.js, hospital.js, strings.js
icons/                  app icons
```

`index.html` must be replaced whenever a chapter, icon or manifest link changes.

## Publish on GitHub Pages

1. Open the repository on GitHub and choose **Add file, Upload files**.
2. Drag in all the files and folders above, then **Commit changes**.
3. First time only: **Settings, Pages**, source **Deploy from a branch**, branch `main`, folder `/ (root)`, **Save**.
4. After a minute or two the app is at `https://isaymotion.github.io/CBT5/`.

## How to add a chapter

1. Put the new file in `data/`, for example `data/ch19.js`. It pushes one chapter object onto `window.CBB_CHAPTERS`, in the same shape as `data/ch01.js`.
2. Add its line in `index.html`, under the other chapter files: `<script src="data/ch19.js"></script>`
3. Add `'./data/ch19.js'` to `CORE` in `sw.js`.

The chapter list, cards, quizzes, glossary, search, Tagalog, PDFs, slides and Listen pick it up by themselves. Then do the release steps below. The About page counts the ready chapters by itself.

## Every release

1. Add an entry at the top of `data/changelog.js`.
2. Set the same version in `data/app-meta.js` and `sw.js`, and update "Latest version" in `index.html`, `data/app-meta.js` and this file when the month changes.
3. Run `python scripts/make_offline_list.py <app>`, then `check_sw.py`, `check_design.py --browser` and `check_howto.py` from the app skills.

Storage keys start with `cbt5:v1:` and cache names with `cbt5-`. All isaymotion apps share one address, so do not change either after release.

## Notes

- **Listen** loads the shared player from `https://isaymotion.github.io/isabella-voice/voice.js` when the app starts. It is optional: with no connection on a first visit the button does not show and everything else works. Later it comes from the offline cache, and the device voice needs no internet.
- **Present** uses the same engine as Stahl, Kaplan Study and DSM-5-TR. One line differs: Exit does not leave the browser's full screen while the app's own full screen view is on.
- Card ids (`c1-01`), question ids (`q1-01`) and section ids (`s1`) hold people's progress. Do not renumber them after release.
- The book's own forms are at [guilford.com/beck15-materials](https://www.guilford.com/beck15-materials) for people who own the book. The app describes them and does not copy them.

## Attribution

App created by Isabella Navarro, MD. Latest version December 2026. isaymotion@gmail.com

An independent study aid for psychiatry residents and nurses built from Recovery-Oriented Cognitive Therapy for Serious Mental Health Conditions (Beck, Grant, Inverso, Brinen and Perivoliotis, 2021). Not affiliated with or endorsed by the authors, Guilford Press or the Beck Institute.
