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
  /**
   * Topics, each tied to a unit and the courses that study it.
   */
  static TOPICS = [
    {id: "limit-factor", unit: 1, courses: ["ab", "bc"], title: "Limit of a rational function that factors"},
    {id: "limit-infinity", unit: 1, courses: ["ab", "bc"], title: "Limit at infinity of a rational function"},
    {id: "power-rule", unit: 2, courses: ["ab", "bc"], title: "Derivative of a polynomial at a point"},
    {id: "chain-rule", unit: 3, courses: ["ab", "bc"], title: "Chain rule at a point"},
    {id: "implicit", unit: 3, courses: ["ab", "bc"], title: "Implicit differentiation on a circle"},
    {id: "particle", unit: 4, courses: ["ab", "bc"], title: "Acceleration of a particle"},
    {id: "critical-point", unit: 5, courses: ["ab", "bc"], title: "Local minimum of a cubic"},
    {id: "definite-integral", unit: 6, courses: ["ab", "bc"], title: "Definite integral of a polynomial"},
    {id: "separable", unit: 7, courses: ["ab", "bc"], title: "Initial value problem dy/dx = kx"},
    {id: "area-between", unit: 8, courses: ["ab", "bc"], title: "Area between a parabola and a line"},
    {id: "parametric", unit: 9, courses: ["bc"], title: "Slope of a parametric curve"},
    {id: "series", unit: 10, courses: ["bc"], title: "Maclaurin series coefficient of e^(ax)"},
  ];

  static MAX_SEED = 999999;

  /**
   * A small seeded random generator, so the same seed gives the same problem.
   *
   * :param seed: Integer seed.
   * :return: A function giving a number in [0, 1).
   */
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

  /**
   * Split a problem id into its topic and seed.
   *
   * :param id: Such as "power-rule-482913".
   * :return: {topic, seed} or null when the id is not a valid one.
   */
  static parseId(id) {
    const m = /^([a-z-]+)-([1-9]\d{0,5})$/.exec(String(id));
    if (!m || !Problems.TOPICS.some((t) => t.id === m[1])) {
      return null;
    }
    return {topic: m[1], seed: Number(m[2])};
  }

  /**
   * Build a problem.
   *
   * :param topic: A topic id.
   * :param seed: An integer from 1 to MAX_SEED.
   * :return: {id, topic, unit, courses, prompt, hint, answer (Fraction), steps}.
   */
  static make(topic, seed) {
    const meta = Problems.TOPICS.find((t) => t.id === topic);
    const r = Problems.rng(seed * 7919 + topic.length);
    // Pick an integer in [lo, hi].
    const pick = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    // Pick a non-zero integer in [-hi, hi].
    const nz = (hi) => {
      const v = pick(1, hi);
      return r() < 0.5 ? -v : v;
    };
    const signed = (n, term) => (n === 1 ? `+ ${term}` : n === -1 ? `- ${term}` : n > 0 ? `+ ${n}${term}` : `- ${-n}${term}`);
    const built = Problems.builders[topic](pick, nz, signed, r);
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

  /**
   * The statement a student sees, with no answer or steps.
   *
   * :param problem: A problem from make().
   * :return: {id, topic, unit, courses, title, prompt, hint}.
   */
  static publicView(problem) {
    const {id, topic, unit, courses, title, prompt, hint} = problem;
    return {id, topic, unit, courses, title, prompt, hint};
  }

  /**
   * Check a student's answer against the computed one.
   *
   * A fraction must equal the answer exactly. A decimal may be off by 0.0005, the error
   * of rounding to 3 places.
   *
   * :param problem: A problem from make().
   * :param text: The student's answer.
   * :return: {readable, correct}.
   */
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
    "limit-factor": (pick, nz, signed) => {
      let a = nz(6);
      let b = nz(6);
      while (b === a) {
        b = nz(6);
      }
      const sum = a + b;
      const prod = a * b;
      const mid = sum === 0 ? "" : ` ${sum < 0 ? "+" : "−"} ${co(sum)}x`;
      const xa = `(x ${a < 0 ? "+" : "−"} ${Math.abs(a)})`;
      return {
        prompt: `Find the limit as x approaches ${mn(a)} of (x²${mid} ${prod < 0 ? "−" : "+"} ${Math.abs(prod)}) / ${xa}.`,
        answer: Fraction.of(a - b),
        steps: [`Factor the numerator: it equals ${xa}(x ${b < 0 ? "+" : "−"} ${Math.abs(b)}).`, `Cancel ${xa} for x ≠ ${mn(a)}, leaving x ${b < 0 ? "+" : "−"} ${Math.abs(b)}.`, `Substitute x = ${mn(a)}: ${mn(a - b)}.`],
      };
    },
    "limit-infinity": (pick, nz) => {
      const a = pick(1, 9);
      const d = pick(1, 9);
      const b = nz(9);
      const e = nz(9);
      return {
        prompt: `Find the limit as x approaches infinity of (${lead(a)}x² ${b < 0 ? "−" : "+"} ${co(b)}x) / (${co(d)}x² ${e < 0 ? "−" : "+"} ${Math.abs(e)}).`,
        answer: Fraction.of(a, d),
        steps: ["The numerator and denominator both have degree 2.", `Divide each term by x²: the limit is the ratio of the leading coefficients, ${a}/${d}.`, `That is ${Fraction.text(Fraction.of(a, d))}.`],
      };
    },
    "power-rule": (pick, nz, signed) => {
      const [a, b, c] = [nz(5), nz(6), nz(9)];
      const k = pick(-3, 4);
      const d = pick(1, 9);
      const value = 3 * a * k * k + 2 * b * k + c;
      return {
        prompt: `Let f(x) = ${lead(a)}x³ ${b < 0 ? "−" : "+"} ${co(b)}x² ${c < 0 ? "−" : "+"} ${co(c)}x + ${d}. Find f′(${k}).`,
        answer: Fraction.of(value),
        steps: [`f′(x) = ${3 * a}x² ${2 * b < 0 ? "−" : "+"} ${Math.abs(2 * b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}.`, `f′(${k}) = ${3 * a}(${k})² + (${2 * b})(${k}) + (${c}) = ${value}.`],
      };
    },
    "chain-rule": (pick, nz) => {
      const a = nz(4);
      const b = nz(6);
      const n = pick(2, 5);
      const k = pick(-2, 3);
      const inner = a * k + b;
      const value = n * a * inner ** (n - 1);
      return {
        prompt: `Let f(x) = (${lead(a)}x ${b < 0 ? "−" : "+"} ${Math.abs(b)})^${n}. Find f′(${k}).`,
        answer: Fraction.of(value),
        steps: [`f′(x) = ${n}(${lead(a)}x ${b < 0 ? "−" : "+"} ${Math.abs(b)})^${n - 1} · ${a}.`, `At x = ${k}, the inside is ${inner}.`, `f′(${k}) = ${n} · ${inner}^${n - 1} · ${a} = ${value}.`],
      };
    },
    "implicit": (pick) => {
      const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]];
      const [x, y, rr] = triples[pick(0, triples.length - 1)];
      const sx = pick(0, 1) ? 1 : -1;
      const sy = pick(0, 1) ? 1 : -1;
      const px = sx * x;
      const py = sy * y;
      return {
        prompt: `The point (${px}, ${py}) lies on the circle x² + y² = ${rr * rr}. Find dy/dx at that point.`,
        answer: Fraction.of(-px, py),
        steps: ["Differentiate both sides: 2x + 2y·(dy/dx) = 0.", "So dy/dx = −x / y.", `At (${px}, ${py}): dy/dx = ${-px}/${py} = ${Fraction.text(Fraction.of(-px, py))}.`],
      };
    },
    "particle": (pick, nz) => {
      const a = pick(1, 6);
      const b = nz(9);
      const k = pick(1, 5);
      const value = 6 * k - 2 * a;
      return {
        prompt: `A particle moves along a line with position x(t) = t³ − ${co(a)}t² ${b < 0 ? "−" : "+"} ${co(b)}t for t ≥ 0. Find its acceleration at t = ${k}.`,
        answer: Fraction.of(value),
        steps: [`Velocity: x′(t) = 3t² − ${2 * a}t ${b < 0 ? "−" : "+"} ${Math.abs(b)}.`, `Acceleration: x″(t) = 6t − ${2 * a}.`, `x″(${k}) = ${6 * k} − ${2 * a} = ${value}.`],
      };
    },
    "critical-point": (pick, nz) => {
      const a = pick(1, 6);
      const c = nz(20);
      return {
        prompt: `Let f(x) = x³ − ${3 * a * a}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}. Find the x-coordinate of the local minimum of f for x > 0.`,
        answer: Fraction.of(a),
        steps: [`f′(x) = 3x² − ${3 * a * a} = 0 gives x = ±${a}.`, `f″(x) = 6x, so f″(${a}) = ${6 * a} > 0: a local minimum at x = ${a}.`],
      };
    },
    "definite-integral": (pick, nz) => {
      const [a, b, c] = [pick(1, 6), nz(8), nz(9)];
      const p = pick(-2, 1);
      const q = p + pick(1, 4);
      let total = Fraction.of(0);
      const coeffs = [c, b, a];
      coeffs.forEach((coef, i) => {
        const piece = Fraction.mul(Fraction.of(coef, i + 1), Fraction.of(q ** (i + 1) - p ** (i + 1)));
        total = Fraction.add(total, piece);
      });
      return {
        prompt: `Evaluate the definite integral from ${p} to ${q} of (${lead(a)}x² ${b < 0 ? "−" : "+"} ${co(b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}) dx.`,
        answer: total,
        steps: [`An antiderivative is F(x) = ${Fraction.text(Fraction.of(a, 3))}x³ ${b < 0 ? "−" : "+"} ${Fraction.text(Fraction.of(Math.abs(b), 2))}x² ${c < 0 ? "−" : "+"} ${co(c)}x.`, `Compute F(${q}) − F(${p}) by the Fundamental Theorem of Calculus.`, `The value is ${Fraction.text(total)}.`],
      };
    },
    "separable": (pick, nz) => {
      const k = nz(6);
      const y0 = nz(9);
      const m = pick(1, 4);
      const answer = Fraction.add(Fraction.of(y0), Fraction.of(k * m * m, 2));
      return {
        prompt: `A function y satisfies dy/dx = ${lead(k)}x with y(0) = ${mn(y0)}. Find y(${m}).`,
        answer: answer,
        steps: [`Integrate: y = ${Fraction.text(Fraction.of(k, 2))}x² + C.`, `y(0) = ${y0} gives C = ${y0}.`, `y(${m}) = ${Fraction.text(Fraction.of(k, 2))}·${m * m} + ${y0} = ${Fraction.text(answer)}.`],
      };
    },
    "area-between": (pick) => {
      const m = pick(2, 9);
      return {
        prompt: `Find the area of the region between y = x² and y = ${m}x, for x from 0 to ${m}.`,
        answer: Fraction.of(m ** 3, 6),
        steps: [`The line is above the parabola on [0, ${m}].`, `Area = ∫ from 0 to ${m} of (${m}x − x²) dx = ${m}·${m}²/2 − ${m}³/3.`, `That equals ${m ** 3}/6 = ${Fraction.text(Fraction.of(m ** 3, 6))}.`],
      };
    },
    "parametric": (pick, nz) => {
      const a = nz(5);
      const b = nz(6);
      const k = nz(4);
      return {
        prompt: `A curve is given by x = t² ${a < 0 ? "−" : "+"} ${Math.abs(a)} and y = t³ ${b < 0 ? "−" : "+"} ${co(b)}t. Find dy/dx at t = ${k}.`,
        answer: Fraction.of(3 * k * k + b, 2 * k),
        steps: ["dx/dt = 2t and dy/dt = 3t² " + (b < 0 ? "−" : "+") + ` ${Math.abs(b)}.`, "dy/dx = (dy/dt) / (dx/dt).", `At t = ${k}: (${3 * k * k + b}) / (${2 * k}) = ${Fraction.text(Fraction.of(3 * k * k + b, 2 * k))}.`],
      };
    },
    "series": (pick, nz) => {
      const a = nz(4);
      const n = pick(3, 5);
      const fact = [1, 1, 2, 6, 24, 120][n];
      return {
        prompt: `The Maclaurin series of e^(${lead(a)}x) is a power series in x. Find the coefficient of x^${n}.`,
        answer: Fraction.of(a ** n, fact),
        steps: [`e^u = Σ u^n / n!, so e^(${lead(a)}x) = Σ (${a}x)^n / n!.`, `The x^${n} coefficient is ${a}^${n} / ${n}! = ${a ** n}/${fact}.`, `That is ${Fraction.text(Fraction.of(a ** n, fact))}.`],
      };
    },
  };
}
