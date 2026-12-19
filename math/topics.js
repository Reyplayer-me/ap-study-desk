import { Fraction } from "./fraction.js";

const sg = (n) => (n < 0 ? "−" : "+");
const ab = (n) => Math.abs(n);
const pow2 = (k) => (k >= 0 ? Fraction.of(2 ** k) : Fraction.of(1, 2 ** -k));

export const TOPICS = [

  {id: "poly-vertex", unit: 1, courses: ["precalculus"], title: "Vertex of a parabola", make: ({pick, nz}) => {
    const a = nz(5); const b = nz(9); const c = nz(9);
    const ans = Fraction.of(-b, 2 * a);
    return {prompt: `Let f(x) = ${a}x² ${sg(b)} ${ab(b)}x ${sg(c)} ${ab(c)}. Find the x-coordinate of the vertex of its graph.`, answer: ans,
      steps: ["The vertex of ax² + bx + c is at x = −b/(2a).", `Here a = ${a} and b = ${b}, so x = −(${b})/(2·${a}).`, `x = ${Fraction.text(ans)}.`]};
  }},
  {id: "log-solve", unit: 2, courses: ["precalculus"], title: "Solve a base-2 logarithm", make: ({pick, nz}) => {
    const k = pick(-2, 5);
    const ans = pow2(k);
    return {prompt: `Solve log base 2 of x = ${k}. Give x as an integer or a fraction.`, answer: ans,
      steps: [`By definition, x = 2^${k}.`, `x = ${Fraction.text(ans)}.`]};
  }},
  {id: "pyth-cos", unit: 3, courses: ["precalculus"], title: "Cosine from sine in Quadrant I", make: ({pick}) => {
    const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
    const [a, b, c] = triples[pick(0, triples.length - 1)];
    const ans = Fraction.of(b, c);
    return {prompt: `Angle θ is in Quadrant I and sin θ = ${a}/${c}. Find cos θ as a fraction.`, answer: ans,
      steps: [`sin²θ + cos²θ = 1, so cos θ = √(1 − (${a}/${c})²).`, `Since θ is in Quadrant I, cos θ is positive: cos θ = ${b}/${c}.`, `cos θ = ${Fraction.text(ans)}.`]};
  }},
  {id: "limit-factor", unit: 1, courses: ["calculus-ab", "calculus-bc"], title: "Limit of a rational function that factors", make: ({pick, nz}) => {
    const a = nz(6); let b = nz(6); while (b === a) { b = nz(6); }
    const ans = Fraction.of(a - b);
    return {prompt: `Find the limit as x approaches ${a} of (x² ${sg(-(a + b))} ${ab(a + b)}x ${sg(a * b)} ${ab(a * b)}) / (x ${sg(-a)} ${ab(a)}).`, answer: ans,
      steps: [`The numerator factors as (x − ${a})(x − ${b}).`, `Cancel the factor (x ${sg(-a)} ${ab(a)}) for x ≠ ${a}, leaving x ${sg(-b)} ${ab(b)}.`, `Substitute x = ${a}: ${a} ${sg(-b)} ${ab(b)} = ${a - b}.`]};
  }},
  {id: "power-rule", unit: 2, courses: ["calculus-ab", "calculus-bc"], title: "Derivative of a cubic at a point", make: ({pick, nz}) => {
    const A = nz(5); const B = nz(6); const C = nz(9); const D = nz(9); const k = pick(-3, 4);
    const ans = Fraction.of(3 * A * k * k + 2 * B * k + C);
    return {prompt: `Let f(x) = ${A}x³ ${sg(B)} ${ab(B)}x² ${sg(C)} ${ab(C)}x ${sg(D)} ${ab(D)}. Find f′(${k}).`, answer: ans,
      steps: [`f′(x) = ${3 * A}x² ${sg(2 * B)} ${ab(2 * B)}x ${sg(C)} ${ab(C)}.`, `f′(${k}) = ${3 * A}(${k})² + (${2 * B})(${k}) + (${C}) = ${Fraction.text(ans)}.`]};
  }},
  {id: "chain-rule", unit: 3, courses: ["calculus-ab", "calculus-bc"], title: "Chain rule at a point", make: ({pick, nz}) => {
    const a = nz(4); const b = nz(6); const n = pick(2, 5); const k = pick(-2, 3);
    const inner = a * k + b;
    const ans = Fraction.of(n * a * inner ** (n - 1));
    return {prompt: `Let f(x) = (${a}x ${sg(b)} ${ab(b)})^${n}. Find f′(${k}).`, answer: ans,
      steps: [`f′(x) = ${n}(${a}x ${sg(b)} ${ab(b)})^${n - 1} · ${a}.`, `At x = ${k}, the inside is ${inner}.`, `f′(${k}) = ${n} · ${inner}^${n - 1} · ${a} = ${Fraction.text(ans)}.`]};
  }},
  {id: "definite-integral", unit: 6, courses: ["calculus-ab", "calculus-bc"], title: "Definite integral of a quadratic", make: ({pick, nz}) => {
    const A = pick(1, 6); const B = nz(8); const C = nz(9); const p = pick(-2, 1); const q = p + pick(1, 4);
    const ans = Fraction.add(Fraction.add(Fraction.of(A * (q ** 3 - p ** 3), 3), Fraction.of(B * (q ** 2 - p ** 2), 2)), Fraction.of(C * (q - p), 1));
    return {prompt: `Evaluate the definite integral from ${p} to ${q} of (${A}x² ${sg(B)} ${ab(B)}x ${sg(C)} ${ab(C)}) dx.`, answer: ans,
      steps: [`An antiderivative is F(x) = ${A}x³/3 ${sg(B)} ${ab(B)}x²/2 ${sg(C)} ${ab(C)}x.`, `Compute F(${q}) − F(${p}) by the Fundamental Theorem of Calculus.`, `The value is ${Fraction.text(ans)}.`]};
  }},
  {id: "separable", unit: 7, courses: ["calculus-ab", "calculus-bc"], title: "Initial value problem dy/dx = kx", make: ({pick, nz}) => {
    const k = nz(6); const y0 = nz(9); const m = pick(1, 4);
    const ans = Fraction.add(Fraction.of(k * m * m, 2), Fraction.of(y0));
    return {prompt: `A function y satisfies dy/dx = ${k}x with y(0) = ${y0}. Find y(${m}).`, answer: ans,
      steps: [`Integrate: y = ${Fraction.text(Fraction.of(k, 2))}x² + C.`, `y(0) = ${y0} gives C = ${y0}.`, `y(${m}) = ${Fraction.text(Fraction.of(k, 2))}·${m * m} + ${y0} = ${Fraction.text(ans)}.`]};
  }},
];
