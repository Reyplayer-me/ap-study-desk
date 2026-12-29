// The weak-spot list and the link that carries it to the planner.
import assert from "node:assert/strict";
import test from "node:test";
import { Weak } from "../weak.js";

const topics = [
  {id: "a", unit: 1, courses: ["c1"], title: "Alpha"},
  {id: "b", unit: 2, courses: ["c1", "c2"], title: "Beta"},
  {id: "c", unit: 3, courses: ["c2"], title: "Gamma"},
];

test("a missed topic becomes weak and a mostly right topic does not", () => {
  let stats = {};
  stats = Weak.record(stats, "a", false);
  stats = Weak.record(stats, "b", true);
  stats = Weak.record(stats, "b", true);
  stats = Weak.record(stats, "b", false);
  const spots = Weak.spots(stats, topics);
  assert.deepEqual(spots.map((s) => s.topic), ["a"]);
  assert.equal(spots[0].label, "Unit 1: Alpha");
});

test("getting a weak topic right later can clear it", () => {
  let stats = Weak.record({}, "a", false);
  stats = Weak.record(Weak.record(stats, "a", true), "a", true);
  assert.deepEqual(Weak.spots(stats, topics), []);
});

test("the worst topic comes first", () => {
  let stats = {};
  for (let i = 0; i < 3; i += 1) stats = Weak.record(stats, "c", false);
  stats = Weak.record(stats, "a", false);
  assert.deepEqual(Weak.spots(stats, topics).map((s) => s.topic), ["c", "a"]);
});

test("saved data that is broken is dropped", () => {
  const clean = Weak.clean({a: {tried: 2, missed: 1}, b: {tried: 1, missed: 5}, c: "x", zzz: {tried: 1, missed: 1}}, topics);
  assert.deepEqual(clean, {a: {tried: 2, missed: 1}});
  assert.deepEqual(Weak.clean(null, topics), {});
});

test("the planner link carries labels and course ids", () => {
  const link = Weak.plannerLink(Weak.spots(Weak.record({}, "b", false), topics), "https://x.test/");
  assert.ok(link.startsWith("https://x.test/#focus="));
  const data = JSON.parse(decodeURIComponent(link.split("#focus=")[1]));
  assert.deepEqual(data, {v: 1, items: [{courses: ["c1", "c2"], label: "Unit 2: Beta"}]});
});
