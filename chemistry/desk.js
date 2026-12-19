import { CONFIG } from "./config.js";
import { Problems } from "./problems.js";
import { Fraction } from "./fraction.js";

export class Desk {
  static catalog() {
    return {
      name: CONFIG.name,
      courses: CONFIG.courses,
      topics: Problems.TOPICS.map((t) => ({id: t.id, unit: t.unit, courses: t.courses, title: t.title})),
      weightsSource: CONFIG.source,
      problemNote: CONFIG.problemNote,
    };
  }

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

  static check(id, answer) {
    const parsed = Problems.parseId(id);
    if (!parsed) {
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
