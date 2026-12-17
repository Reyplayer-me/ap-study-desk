// Practice problems whose answers are computed by code. A problem is made from a topic and
// a seed alone, so its id ("topic-seed") is enough to build it again and check an answer:
// nothing is stored, and the model never sees an answer before the student gives one.
// All the problems are original, written for this site. They are not College Board questions.

/** Coefficient size for a term after its sign: "" for 1, else the number. */
const co = (n) => (Math.abs(n) === 1 ? "" : String(Math.abs(n)));
/** Leading coefficient with a real minus sign: "" for 1, "−" for -1. */
const lead = (n) => (n === 1 ? "" : n === -1 ? "−" : String(n).replace("-", "−"));
/** A number written with a real minus sign. */
const mn = (n) => String(n).replace("-", "−");

export class Fraction {
  /**
   * Make a reduced fraction with a positive denominator.
   *
   * :param num: Integer numerator.
   * :param den: Non-zero integer denominator.
   * :return: {num, den}.
   */
  static of(num, den = 1) {
    const sign = den < 0 ? -1 : 1;
    const g = Fraction.gcd(Math.abs(num), Math.abs(den)) || 1;
    return {num: (sign * num) / g, den: Math.abs(den) / g};
  }

  static gcd(a, b) {
    return b === 0 ? a : Fraction.gcd(b, a % b);
  }

  static add(a, b) {
    return Fraction.of(a.num * b.den + b.num * a.den, a.den * b.den);
  }

  static mul(a, b) {
    return Fraction.of(a.num * b.num, a.den * b.den);
  }

  /**
   * Write a fraction the way a student types it.
   *
   * :param f: A fraction.
   * :return: "5" or "-7/3".
   */
  static text(f) {
    return f.den === 1 ? String(f.num) : `${f.num}/${f.den}`;
  }

  /**
   * Read a student's answer: an integer, a fraction "a/b" or a decimal.
   *
   * :param text: What the student typed.
   * :return: {kind: "fraction", value} or {kind: "decimal", value} or null when unreadable.
   */
  static parse(text) {
    const s = String(text).trim().replace(/\s+/g, "");
    let m = /^([+-]?\d+)\/([+-]?\d+)$/.exec(s);
    if (m) {
      return Number(m[2]) === 0 ? null : {kind: "fraction", value: Fraction.of(Number(m[1]), Number(m[2]))};
    }
    m = /^[+-]?(\d+\.?\d*|\.\d+)$/.exec(s);
    return m ? {kind: "decimal", value: Number(s)} : null;
  }
}

export class Problems {
  static TOPICS = [
    {id: "constant-acceleration", unit: 1, title: "Distance with constant acceleration"},
    {id: "net-force", unit: 2, title: "Acceleration with friction"},
    {id: "work-energy", unit: 3, title: "Work and kinetic energy"},
    {id: "spring-energy", unit: 3, title: "Energy stored in a spring"},
    {id: "inelastic-collision", unit: 4, title: "Perfectly inelastic collision"},
    {id: "balanced-seesaw", unit: 5, title: "Balanced torques"},
    {id: "angular-momentum", unit: 6, title: "Conservation of angular momentum"},
    {id: "spring-period", unit: 7, title: "Period of a mass on a spring"},
    {id: "fluid-pressure", unit: 8, title: "Pressure at a depth"},
  ].map((t) => ({...t, courses: ["physics-1"]}));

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
    const m = /^([a-z-]+)-([1-9]\d{0,5})$/.exec(String(id));
    if (!m || !Problems.TOPICS.some((t) => t.id === m[1])) {
      return null;
    }
    return {topic: m[1], seed: Number(m[2])};
  }

  /**
   * Build a problem. All numbers are chosen so the answer is a whole number or a simple
   * fraction. Gravity is g = 10 m/s², and the problem says so.
   */
  static make(topic, seed) {
    const meta = Problems.TOPICS.find((t) => t.id === topic);
    const r = Problems.rng(seed * 7919 + topic.length);
    const pick = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    const built = Problems.builders[topic](pick);
    return {
      id: `${topic}-${seed}`,
      topic: topic,
      unit: meta.unit,
      courses: meta.courses,
      title: meta.title,
      hint: "Give a number, a fraction such as 7/3, or a decimal to 3 places. Units are in the question.",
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

  static builders = {
    "constant-acceleration": (pick) => {
      const v0 = pick(0, 12);
      const a = pick(1, 6);
      const t = pick(2, 8);
      const d = Fraction.add(Fraction.of(v0 * t), Fraction.of(a * t * t, 2));
      return {
        prompt: `A cart starts with a speed of ${v0} m/s and speeds up at a constant ${a} m/s² along a straight track. How far, in meters, does it travel in ${t} s?`,
        answer: d,
        steps: ["Use d = v₀t + ½at².", `d = (${v0})(${t}) + ½(${a})(${t})² = ${v0 * t} + ${Fraction.text(Fraction.of(a * t * t, 2))}.`, `d = ${Fraction.text(d)} m.`],
      };
    },
    "net-force": (pick) => {
      const m = pick(2, 10);
      const mu = pick(1, 4);
      const n = m * 10;
      const friction = Fraction.of(mu * n, 10);
      const push = Math.ceil(Number(friction.num) / friction.den) + pick(2, 20);
      const net = Fraction.add(Fraction.of(push), Fraction.of(-friction.num, friction.den));
      const a = Fraction.mul(net, Fraction.of(1, m));
      return {
        prompt: `A ${m} kg crate slides on a horizontal floor with coefficient of kinetic friction 0.${mu}. A horizontal push of ${push} N acts on it. Use g = 10 m/s². What is the crate's acceleration, in m/s²?`,
        answer: a,
        steps: [`Normal force N = mg = ${n} N, so friction f = 0.${mu}(${n}) = ${Fraction.text(friction)} N.`, `Net force = ${push} − ${Fraction.text(friction)} = ${Fraction.text(net)} N.`, `a = F/m = ${Fraction.text(net)}/${m} = ${Fraction.text(a)} m/s².`],
      };
    },
    "work-energy": (pick) => {
      const f = pick(5, 40);
      const d = pick(2, 15);
      return {
        prompt: `A ${pick(2, 9)} kg block starts at rest on a frictionless surface. A constant horizontal force of ${f} N pushes it through ${d} m. What is its kinetic energy afterward, in joules?`,
        answer: Fraction.of(f * d),
        steps: ["By the work–energy theorem, the net work equals the change in kinetic energy.", `W = Fd = (${f})(${d}) = ${f * d} J.`, `The block started at rest, so KE = ${f * d} J. The mass does not matter.`],
      };
    },
    "spring-energy": (pick) => {
      const k = pick(10, 200);
      const xcm = pick(2, 30);
      const x = Fraction.of(xcm, 100);
      const energy = Fraction.mul(Fraction.of(k, 2), Fraction.mul(x, x));
      return {
        prompt: `A spring with spring constant ${k} N/m is stretched ${xcm} cm from its relaxed length. How much energy is stored in the spring, in joules?`,
        answer: energy,
        steps: ["Use U = ½kx², with x in meters.", `x = ${xcm} cm = ${Fraction.text(x)} m.`, `U = ½(${k})(${Fraction.text(x)})² = ${Fraction.text(energy)} J.`],
      };
    },
    "inelastic-collision": (pick) => {
      const m1 = pick(1, 6);
      const m2 = pick(1, 6);
      const v1 = pick(2, 10);
      const v2 = -pick(0, 6);
      const v = Fraction.of(m1 * v1 + m2 * v2, m1 + m2);
      return {
        prompt: `A ${m1} kg cart moving right at ${v1} m/s hits a ${m2} kg cart moving ${v2 === 0 ? "at rest" : `left at ${-v2} m/s`}. They stick together. What is their velocity afterward, in m/s, with right as positive?`,
        answer: v,
        steps: ["Momentum is conserved: m₁v₁ + m₂v₂ = (m₁ + m₂)v.", `(${m1})(${v1}) + (${m2})(${v2}) = ${m1 * v1 + m2 * v2} kg·m/s.`, `v = ${m1 * v1 + m2 * v2}/${m1 + m2} = ${Fraction.text(v)} m/s.`],
      };
    },
    "balanced-seesaw": (pick) => {
      const m1 = pick(2, 9);
      const d1 = pick(1, 5);
      const m2 = pick(2, 9);
      const d2 = Fraction.of(m1 * d1, m2);
      return {
        prompt: `A uniform seesaw of negligible mass is balanced at its center. A ${m1} kg child sits ${d1} m from the pivot on one side. A ${m2} kg child sits on the other side. How far from the pivot, in meters, must the second child sit for the seesaw to balance?`,
        answer: d2,
        steps: ["Balance means the torques are equal: m₁gd₁ = m₂gd₂.", `g cancels: (${m1})(${d1}) = (${m2})d₂.`, `d₂ = ${m1 * d1}/${m2} = ${Fraction.text(d2)} m.`],
      };
    },
    "angular-momentum": (pick) => {
      const i1 = pick(4, 12);
      const w1 = pick(2, 9);
      const i2 = pick(2, i1 - 1);
      const w2 = Fraction.of(i1 * w1, i2);
      return {
        prompt: `A skater spins at ${w1} rad/s with rotational inertia ${i1} kg·m². She pulls in her arms, and her rotational inertia drops to ${i2} kg·m². No outside torque acts. What is her new angular speed, in rad/s?`,
        answer: w2,
        steps: ["With no outside torque, angular momentum is conserved: I₁ω₁ = I₂ω₂.", `(${i1})(${w1}) = ${i1 * w1} kg·m²/s.`, `ω₂ = ${i1 * w1}/${i2} = ${Fraction.text(w2)} rad/s.`],
      };
    },
    "spring-period": (pick) => {
      const t0 = pick(1, 6);
      const options = [[4, 2], [9, 3], [16, 4], [25, 5]];
      const [ratio, root] = options[pick(0, options.length - 1)];
      return {
        prompt: `A mass on a spring oscillates with a period of ${t0} s. The mass is replaced by one ${ratio} times as heavy, on the same spring. What is the new period, in seconds?`,
        answer: Fraction.of(t0 * root),
        steps: ["For a mass on a spring, T = 2π√(m/k), so T is proportional to √m.", `The mass is ${ratio} times as large, so the period is √${ratio} = ${root} times as large.`, `New period = ${root} × ${t0} = ${t0 * root} s.`],
      };
    },
    "fluid-pressure": (pick) => {
      const h = pick(2, 30);
      const p0 = 100000;
      return {
        prompt: `A diver is ${h} m below the surface of a lake. The air pressure at the surface is ${p0} Pa. The density of water is 1000 kg/m³ and g = 10 m/s². What is the total pressure on the diver, in pascals?`,
        answer: Fraction.of(p0 + 1000 * 10 * h),
        steps: ["Use P = P₀ + ρgh.", `ρgh = (1000)(10)(${h}) = ${10000 * h} Pa.`, `P = ${p0} + ${10000 * h} = ${p0 + 10000 * h} Pa.`],
      };
    },
  };
}
