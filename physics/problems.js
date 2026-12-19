// The problem engine. A problem is rebuilt from its id ("topic-seed"), so nothing is
// stored and the answer is never shown before it is checked.
import { Fraction } from "./fraction.js";
import { TOPICS } from "./topics.js";

export class Problems {
  static TOPICS = TOPICS;
  static MAX_SEED = 999999;

  static rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  static parseId(id) {
    const m = /^([a-z0-9-]+?)-([1-9]\d{0,5})$/.exec(String(id));
    if (!m || !Problems.TOPICS.some((t) => t.id === m[1])) {
      return null;
    }
    return {topic: m[1], seed: Number(m[2])};
  }

  static make(topic, seed) {
    const meta = Problems.TOPICS.find((t) => t.id === topic);
    const r = Problems.rng(seed * 7919 + topic.length);
    const pick = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    const nz = (hi) => {
      const v = pick(1, hi);
      return r() < 0.5 ? -v : v;
    };
    const built = meta.make({pick, nz});
    return {
      id: `${topic}-${seed}`,
      topic: topic,
      unit: meta.unit,
      courses: meta.courses,
      title: meta.title,
      hint: "Give an integer, a fraction such as 7/3, or a decimal to 3 places.",
      ...built,
    };
  }

  static publicView(problem) {
    const {id, topic, unit, courses, title, prompt, hint} = problem;
    return {id, topic, unit, courses, title, prompt, hint};
  }

  static grade(problem, text) {
    const parsed = Fraction.parse(text);
    if (!parsed) {
      return {readable: false, correct: false};
    }
    if (parsed.kind === "fraction") {
      const v = parsed.value;
      return {readable: true, correct: v.num === problem.answer.num && v.den === problem.answer.den};
    }
    const target = problem.answer.num / problem.answer.den;
    return {readable: true, correct: Math.abs(parsed.value - target) <= 0.0005 + 1e-9};
  }
}
