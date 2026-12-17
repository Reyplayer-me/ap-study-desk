// Checks that every practice problem's answer is computed, readable and graded correctly.
import assert from "node:assert/strict";
import test from "node:test";
import { Fraction, Problems } from "../problems.js";

test("every topic grades its own answer as a fraction and a 3-place decimal, and rejects a wrong one", () => {
  for (let seed = 1; seed <= 2000; seed += 1) {
    for (const topic of Problems.TOPICS) {
      const problem = Problems.make(topic.id, seed);
      assert.ok(Problems.grade(problem, Fraction.text(problem.answer)).correct, `${problem.id} fraction`);
      assert.ok(Problems.grade(problem, (problem.answer.num / problem.answer.den).toFixed(3)).correct, `${problem.id} decimal`);
      assert.equal(Problems.grade(problem, String(problem.answer.num / problem.answer.den + 1)).correct, false);
      assert.ok(problem.steps.length >= 2 && !problem.prompt.includes("NaN") && !problem.prompt.includes("undefined"));
    }
  }
});

test("a problem is the same every time for the same seed", () => {
  assert.deepEqual(Problems.make("balanced-seesaw", 77), Problems.make("balanced-seesaw", 77));
});

test("answers worked out by hand", () => {
  assert.equal(Fraction.text(Problems.make("constant-acceleration", 12345).answer), "72");
  assert.equal(Fraction.text(Problems.make("net-force", 12345).answer), "17/2");
  assert.equal(Fraction.text(Problems.make("spring-energy", 12345).answer), "87/32");
  assert.equal(Fraction.text(Problems.make("fluid-pressure", 12345).answer), "370000");
});

test("ids and answers that are not valid are refused", () => {
  assert.equal(Problems.parseId("net-force-0012"), null);
  assert.equal(Problems.parseId("nope-5"), null);
  assert.equal(Fraction.parse("1/0"), null);
  assert.equal(Fraction.parse("abc"), null);
  assert.deepEqual(Fraction.parse("6/4").value, {num: 3, den: 2});
});
