// Checks the planner's rules: slot conflicts, dates and the weekly plan.
import assert from "node:assert/strict";
import test from "node:test";
import { ApData } from "../data.js";
import { Planner } from "../logic.js";

test("every exam has a unique id, a weekday date in May 2027 and a session", () => {
  const ids = new Set();
  for (const exam of ApData.EXAMS) {
    assert.ok(!ids.has(exam.id));
    ids.add(exam.id);
    assert.match(exam.date, /^2027-05-(0[3-7]|1[0-4])$/);
    assert.ok(["am", "pm"].includes(exam.session));
    const weekday = new Date(`${exam.date}T00:00:00Z`).getUTCDay();
    assert.ok(weekday >= 1 && weekday <= 5, exam.id);
  }
  assert.equal(ApData.EXAMS.length, 38);
});

test("exams in the same session of the same day conflict, other pairs do not", () => {
  const found = Planner.conflicts(["calculus-ab", "calculus-bc", "physics-1", "physics-c-em", "chemistry", "psychology"]);
  assert.deepEqual(found.map((item) => [item.date, item.session, item.exams.map((e) => e.id)]), [
    ["2027-05-05", "pm", ["physics-1", "physics-c-em"]],
    ["2027-05-10", "am", ["calculus-ab", "calculus-bc"]],
  ]);
  assert.deepEqual(Planner.conflicts(["physics-1", "chemistry", "us-history", "psychology"]), []);
  assert.deepEqual(Planner.conflicts([]), []);
});

test("date helpers count in whole days and find Mondays", () => {
  assert.equal(Planner.daysBetween("2026-12-14", "2027-05-03"), 140);
  assert.equal(Planner.addDays("2027-02-28", 1), "2027-03-01");
  assert.equal(Planner.weekStart("2027-05-05"), "2027-05-03");
  assert.equal(Planner.weekStart("2027-05-03"), "2027-05-03");
  assert.equal(Planner.isDate("2027-02-30"), false);
  assert.equal(Planner.isDate("2027-5-3"), false);
  assert.equal(Planner.isDate("2027-05-03"), true);
});

test("share gives exact totals in half hours", () => {
  for (const [total, weights] of [[8, [1, 1, 1]], [7.5, [3, 1]], [10, [1.2, 3.3, 0.4, 2]]]) {
    const parts = Planner.share(total, weights);
    assert.equal(parts.reduce((a, b) => a + b, 0), total);
    assert.ok(parts.every((p) => (p * 2) % 1 === 0));
  }
});

test("each week's hours add up, courses leave after their exam and weak courses get more", () => {
  const plan = Planner.plan({
    ids: ["calculus-bc", "physics-1", "us-history"],
    today: "2027-03-01",
    hoursPerWeek: 8,
    confidence: {"calculus-bc": 1, "physics-1": 3, "us-history": 2},
  });
  assert.equal(plan.weeks[0].start, "2027-03-01");
  for (const week of plan.weeks.slice(0, -1)) {
    assert.equal(week.items.reduce((a, b) => a + b.hours, 0), 8);
  }
  const first = Object.fromEntries(plan.weeks[0].items.map((i) => [i.id, i.hours]));
  assert.ok(first["calculus-bc"] > first["us-history"] && first["us-history"] > first["physics-1"], JSON.stringify(first));
  // US History is on May 7, so it is not in the week of May 10.
  const lastWeek = plan.weeks.at(-1);
  assert.equal(lastWeek.start, "2027-05-10");
  assert.deepEqual(lastWeek.items.map((i) => i.id), ["calculus-bc"]);
  assert.equal(plan.totalHours, plan.weeks.reduce((a, w) => a + w.items.reduce((s, i) => s + i.hours, 0), 0));
});

test("a mid-week start gets a matching share, and exams already past make an empty plan", () => {
  const plan = Planner.plan({ids: ["biology"], today: "2027-04-28", hoursPerWeek: 7, confidence: {}});
  assert.equal(plan.weeks[0].start, "2027-04-28");
  assert.equal(plan.weeks[0].items[0].hours, 5);
  assert.deepEqual(Planner.plan({ids: ["biology"], today: "2027-06-01", hoursPerWeek: 7, confidence: {}}), {weeks: [], totalHours: 0});
});
