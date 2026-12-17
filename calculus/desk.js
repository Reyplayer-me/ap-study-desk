// The desk's rules with no page: the page, the assistant's actions and the bridge all call
// these, so they give the same answers. Nothing here stores anything.
import { CalculusData } from "./data.js";
import { Problems, Fraction } from "./problems.js";

export class Desk {
  /**
   * What this site offers: both courses' units with weights, and the practice topics.
   *
   * :return: Plain data.
   */
  static catalog() {
    return {
      courses: {
        ab: {name: "AP Calculus AB", units: CalculusData.unitsFor("ab")},
        bc: {name: "AP Calculus BC", units: CalculusData.unitsFor("bc")},
      },
      weightsMeaning: "Percent of the multiple-choice section, as College Board's ranges.",
      weightsSource: CalculusData.SOURCE,
      topics: Problems.TOPICS.map((t) => ({id: t.id, unit: t.unit, courses: t.courses, title: t.title})),
      problemNote: "Practice problems are original and their answers are computed by code. They are not College Board questions.",
    };
  }

  /**
   * Make a practice problem. The answer is not included.
   *
   * :param topic: A topic id.
   * :param seed: Optional integer 1..999999; a random one is used when missing.
   * :param random: Function giving [0, 1), used only when there is no seed.
   * :return: The problem's statement, or {ok: false, reason, field}.
   */
  static newProblem(topic, seed, random = Math.random) {
    if (!Problems.TOPICS.some((t) => t.id === topic)) {
      return {ok: false, reason: `"${topic}" is not a practice topic here.`, field: "topic"};
    }
    if (seed !== undefined && !(Number.isInteger(seed) && seed >= 1 && seed <= Problems.MAX_SEED)) {
      return {ok: false, reason: `The seed must be a whole number from 1 to ${Problems.MAX_SEED}.`, field: "seed"};
    }
    const used = seed === undefined ? 1 + Math.floor(random() * Problems.MAX_SEED) : seed;
    return {ok: true, problem: Problems.publicView(Problems.make(topic, used))};
  }

  /**
   * Check an answer by building the problem again from its id.
   *
   * :param id: A problem id from newProblem.
   * :param answer: What the student typed.
   * :return: {ok: true, correct, correctAnswer, steps} or {ok: false, reason, field}.
   */
  static check(id, answer) {
    const parsed = Problems.parseId(id);
    if (!parsed || parsed.seed < 1) {
      return {ok: false, reason: "That is not a problem id from this site.", field: "problemId"};
    }
    const problem = Problems.make(parsed.topic, parsed.seed);
    const graded = Problems.grade(problem, answer);
    if (!graded.readable) {
      return {ok: false, reason: "Write the answer as an integer, a fraction like 7/3, or a decimal.", field: "answer"};
    }
    return {ok: true, problemId: problem.id, correct: graded.correct, correctAnswer: Fraction.text(problem.answer), steps: problem.steps};
  }
}
