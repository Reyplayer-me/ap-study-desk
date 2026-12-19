// The 2027 AP exam calendar, copied from College Board's "AP Exam Dates" page
// (apcentral.collegeboard.org/exam-administration-ordering-scores/exam-dates).
// Each exam is in the morning ("am") or afternoon ("pm") session of its day. Most US
// schools start at 8 am and 12 pm local time; some locations differ, so a student must
// confirm the start time with their school. Networking is left out: only pilot schools
// take it. Check College Board before relying on any date.
export class ApData {
  static SOURCE = "https://apcentral.collegeboard.org/exam-administration-ordering-scores/exam-dates";

  static EXAMS = [
    { id: "human-geography", name: "AP Human Geography", date: "2027-05-03", session: "am" },
    { id: "physics-c-mechanics", name: "AP Physics C: Mechanics", date: "2027-05-03", session: "am" },
    { id: "biology", name: "AP Biology", date: "2027-05-03", session: "pm" },
    { id: "italian", name: "AP Italian Language and Culture", date: "2027-05-03", session: "pm" },
    { id: "business-personal-finance", name: "AP Business with Personal Finance", date: "2027-05-04", session: "am" },
    { id: "us-government", name: "AP United States Government and Politics", date: "2027-05-04", session: "am" },
    { id: "european-history", name: "AP European History", date: "2027-05-04", session: "pm" },
    { id: "microeconomics", name: "AP Microeconomics", date: "2027-05-04", session: "pm" },
    { id: "cybersecurity", name: "AP Cybersecurity", date: "2027-05-05", session: "am" },
    { id: "english-literature", name: "AP English Literature and Composition", date: "2027-05-05", session: "am" },
    { id: "physics-1", name: "AP Physics 1: Algebra-Based", date: "2027-05-05", session: "pm" },
    { id: "physics-c-em", name: "AP Physics C: Electricity and Magnetism", date: "2027-05-05", session: "pm" },
    { id: "french", name: "AP French Language and Culture", date: "2027-05-06", session: "am" },
    { id: "physics-2", name: "AP Physics 2: Algebra-Based", date: "2027-05-06", session: "am" },
    { id: "world-history-modern", name: "AP World History: Modern", date: "2027-05-06", session: "am" },
    { id: "african-american-studies", name: "AP African American Studies", date: "2027-05-06", session: "pm" },
    { id: "chemistry", name: "AP Chemistry", date: "2027-05-06", session: "pm" },
    { id: "german", name: "AP German Language and Culture", date: "2027-05-07", session: "am" },
    { id: "us-history", name: "AP United States History", date: "2027-05-07", session: "am" },
    { id: "macroeconomics", name: "AP Macroeconomics", date: "2027-05-07", session: "pm" },
    { id: "calculus-ab", name: "AP Calculus AB", date: "2027-05-10", session: "am" },
    { id: "calculus-bc", name: "AP Calculus BC", date: "2027-05-10", session: "am" },
    { id: "music-theory", name: "AP Music Theory", date: "2027-05-10", session: "pm" },
    { id: "seminar", name: "AP Seminar", date: "2027-05-10", session: "pm" },
    { id: "japanese", name: "AP Japanese Language and Culture", date: "2027-05-11", session: "am" },
    { id: "precalculus", name: "AP Precalculus", date: "2027-05-11", session: "am" },
    { id: "statistics", name: "AP Statistics", date: "2027-05-11", session: "pm" },
    { id: "english-language", name: "AP English Language and Composition", date: "2027-05-12", session: "am" },
    { id: "art-history", name: "AP Art History", date: "2027-05-12", session: "pm" },
    { id: "computer-science-a", name: "AP Computer Science A", date: "2027-05-12", session: "pm" },
    { id: "spanish-language", name: "AP Spanish Language and Culture", date: "2027-05-13", session: "am" },
    { id: "chinese", name: "AP Chinese Language and Culture", date: "2027-05-13", session: "pm" },
    { id: "environmental-science", name: "AP Environmental Science", date: "2027-05-13", session: "pm" },
    { id: "comparative-government", name: "AP Comparative Government and Politics", date: "2027-05-14", session: "am" },
    { id: "computer-science-principles", name: "AP Computer Science Principles", date: "2027-05-14", session: "am" },
    { id: "spanish-literature", name: "AP Spanish Literature and Culture", date: "2027-05-14", session: "am" },
    { id: "latin", name: "AP Latin", date: "2027-05-14", session: "pm" },
    { id: "psychology", name: "AP Psychology", date: "2027-05-14", session: "pm" },
  ];

  /**
   * Courses with a practice site in this project: the site's address is filled in by
   * the network, so this only says which course ids have a desk.
   */
  static DESKS = ["precalculus", "calculus-ab", "calculus-bc", "physics-1", "physics-2", "physics-c-mechanics", "physics-c-em", "chemistry"];
}
