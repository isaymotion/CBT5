/* The whole book, in order. Study content for a chapter lives in data/chNN.js (one file per chapter).
   A chapter counts as ready when its file is loaded; every other row shows as "coming".
   To add a chapter: 1) drop in data/chNN.js  2) add its script tag in index.html  3) add it to CORE in sw.js. Nothing changes here. */
window.CTR_BOOK = {
  title: 'Recovery-Oriented Cognitive Therapy for Serious Mental Health Conditions',
  edition: '1st edition',
  author: 'Aaron T. Beck, Paul Grant, Ellen Inverso, Aaron P. Brinen and Dimitri Perivoliotis',
  authorShort: 'Beck, Grant, Inverso, Brinen and Perivoliotis',
  year: 2021,
  resources: 'https://www.guilford.com/beck15-materials',
  parts: [
    { n: 'I', title: 'CT-R Model of Transformation and Empowerment', from: 1, to: 6 },
    { n: 'II', title: 'Empowerment for Common Challenges', from: 7, to: 11 },
    { n: 'III', title: 'CT-R Contexts', from: 12, to: 15 }
  ],
  chapters: [
    { n: 1, title: 'Introduction to Recovery-Oriented Cognitive Therapy', page: 3 },
    { n: 2, title: 'Mapping Recovery: Developing a Plan for Transformative Action', page: 17 },
    { n: 3, title: 'Accessing and Energizing the Adaptive Mode', page: 29 },
    { n: 4, title: 'Developing the Adaptive Mode: Aspirations', page: 58 },
    { n: 5, title: 'Actualizing the Adaptive Mode: Positive Action', page: 79 },
    { n: 6, title: 'Strengthening the Adaptive Mode', page: 88 },
    { n: 7, title: 'Empowering When Negative Symptoms Are the Challenge', page: 105 },
    { n: 8, title: 'Empowering When Delusions Are the Challenge', page: 116 },
    { n: 9, title: 'Empowering When Hallucinations Are the Challenge', page: 133 },
    { n: 10, title: 'Empowering When Communication Is the Challenge', page: 143 },
    { n: 11, title: 'Empowering When Trauma, Self-Injury, Aggressive Behavior, or Substance Use Is the Challenge', page: 155 },
    { n: 12, title: 'Individual CT-R for the Sole Provider', page: 179 },
    { n: 13, title: 'The CT-R Inpatient Service', page: 193 },
    { n: 14, title: 'CT-R Group Therapy', page: 211 },
    { n: 15, title: 'Families as Facilitators of Empowerment', page: 222 }
  ],
  appendices: [
    { n: 'A', title: 'CT-R Terminology', page: 233 },
    { n: 'B', title: 'Blank Recovery Map', page: 234 },
    { n: 'C', title: 'Recovery Map How-To Guide', page: 235 },
    { n: 'D', title: 'Suggestions for Activities to Access the Adaptive Mode', page: 237 },
    { n: 'E', title: 'Blank Activity Schedule', page: 238 },
    { n: 'F', title: 'Blank Chart for Breaking Aspirations into Steps', page: 239 },
    { n: 'G', title: 'Interventions for Individuals Experiencing Negative Symptoms', page: 240 },
    { n: 'H', title: 'CT-R Benchmarks', page: 241 }
  ]
};
