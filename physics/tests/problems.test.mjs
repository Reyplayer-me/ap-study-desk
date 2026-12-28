// Checks every practice topic: each answer is computed, readable, graded and not NaN.
import assert from "node:assert/strict";
import test from "node:test";
import { Fraction } from "../fraction.js";
import { Problems } from "../problems.js";

test("every topic: fraction and decimal answers grade right, a wrong answer is refused", () => {
  for (let seed = 1; seed <= 400; seed += 1) {
    for (const topic of Problems.TOPICS) {
      const problem = Problems.make(topic.id, seed);
      assert.ok(Number.isFinite(problem.answer.num) && problem.answer.den > 0, problem.id);
      assert.ok(Problems.grade(problem, Fraction.text(problem.answer)).correct, `${problem.id} fraction`);
      assert.ok(Problems.grade(problem, (problem.answer.num / problem.answer.den).toFixed(3)).correct, `${problem.id} decimal`);
      assert.equal(Problems.grade(problem, String(problem.answer.num / problem.answer.den + 1)).correct, false, problem.id);
      assert.ok(problem.steps.length >= 2 && !/NaN|undefined/.test(problem.prompt + problem.steps.join(" ")), problem.id);
    }
  }
});

test("a problem is the same every time for the same seed", () => {
  for (const topic of Problems.TOPICS) {
    assert.deepEqual(Problems.make(topic.id, 77), Problems.make(topic.id, 77));
  }
});

test("ids that are not valid are refused", () => {
  assert.equal(Problems.parseId("nope-5"), null);
  assert.equal(Problems.parseId("power-rule-0012"), null);
  assert.equal(Fraction.parse("1/0"), null);
  assert.equal(Fraction.parse("abc"), null);
});
