import json, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import os as _os
SKILL = _os.environ.get("AGENTIFY_SKILL", "/tmp/claude-0/aw/skills/agentify-website")  # path to the agentify-website skill folder
SHARED = open(os.path.join(ROOT, "gen", "shared.js.txt"), encoding="utf-8").read()

def shared_files():
    out = {}
    for block in re.split(r"^=== (.+?) ===\n", SHARED, flags=re.M)[1:]:
        pass
    parts = re.split(r"^=== (.+?) ===\n", SHARED, flags=re.M)
    for i in range(1, len(parts), 2):
        out[parts[i]] = parts[i + 1]
    return out

# ---- shared sub-files, written into every desk ----
SHARED_FILES = shared_files()

COMMON_TOPICS_HEADER = 'import { Fraction } from "./fraction.js";\n\nconst sg = (n) => (n < 0 ? "−" : "+");\nconst ab = (n) => Math.abs(n);\nconst pow2 = (k) => (k >= 0 ? Fraction.of(2 ** k) : Fraction.of(1, 2 ** -k));\n\nexport const TOPICS = [\n'

# ---- Desks: courses, units, topics ----
MATH = {
    "dir": "math",
    "config": {
        "name": "AP Math Desk",
        "source": "https://apcentral.collegeboard.org/courses/ap-precalculus",
        "problemNote": "Practice problems are original and their answers are computed by code. They are not College Board questions. Weights are College Board ranges.",
        "courses": [
            {"id": "precalculus", "name": "AP Precalculus", "units": [
                {"unit": 1, "title": "Polynomial and Rational Functions", "weightPercent": [30, 40]},
                {"unit": 2, "title": "Exponential and Logarithmic Functions", "weightPercent": [25, 40]},
                {"unit": 3, "title": "Trigonometric and Polar Functions", "weightPercent": [30, 35]},
            ]},
            {"id": "calculus-ab", "name": "AP Calculus AB", "units": [
                {"unit": 1, "title": "Limits and Continuity", "weightPercent": [10, 15]},
                {"unit": 2, "title": "Differentiation: Definition and Fundamental Properties", "weightPercent": [10, 10]},
                {"unit": 3, "title": "Differentiation: Composite, Implicit, and Inverse Functions", "weightPercent": [10, 10]},
                {"unit": 4, "title": "Contextual Applications of Differentiation", "weightPercent": [10, 15]},
                {"unit": 5, "title": "Analytical Applications of Differentiation", "weightPercent": [15, 20]},
                {"unit": 6, "title": "Integration and Accumulation of Change", "weightPercent": [15, 20]},
                {"unit": 7, "title": "Differential Equations", "weightPercent": [5, 10]},
                {"unit": 8, "title": "Applications of Integration", "weightPercent": [10, 15]},
            ]},
            {"id": "calculus-bc", "name": "AP Calculus BC", "units": [
                {"unit": 1, "title": "Limits and Continuity", "weightPercent": [5, 10]},
                {"unit": 2, "title": "Differentiation: Definition and Fundamental Properties", "weightPercent": [5, 10]},
                {"unit": 3, "title": "Differentiation: Composite, Implicit, and Inverse Functions", "weightPercent": [5, 10]},
                {"unit": 4, "title": "Contextual Applications of Differentiation", "weightPercent": [5, 10]},
                {"unit": 5, "title": "Analytical Applications of Differentiation", "weightPercent": [10, 15]},
                {"unit": 6, "title": "Integration and Accumulation of Change", "weightPercent": [15, 20]},
                {"unit": 7, "title": "Differential Equations", "weightPercent": [5, 10]},
                {"unit": 8, "title": "Applications of Integration", "weightPercent": [5, 10]},
                {"unit": 9, "title": "Parametric Equations, Polar Coordinates, and Vector-Valued Functions", "weightPercent": [10, 15]},
                {"unit": 10, "title": "Infinite Sequences and Series", "weightPercent": [15, 20]},
            ]},
        ],
    },
    "topics": r'''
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
'''
}

PHYS = {
    "dir": "physics",
    "config": {
        "name": "AP Physics Desk",
        "source": "https://apcentral.collegeboard.org/courses",
        "problemNote": "Practice problems are original and their answers are computed by code. Problems use g = 10 m/s². They are not College Board questions. Weights are College Board ranges.",
        "courses": [
            {"id": "physics-1", "name": "AP Physics 1: Algebra-Based", "units": [
                {"unit": 1, "title": "Kinematics", "weightPercent": [10, 15]},
                {"unit": 2, "title": "Force and Translational Dynamics", "weightPercent": [18, 23]},
                {"unit": 3, "title": "Work, Energy, and Power", "weightPercent": [18, 23]},
                {"unit": 4, "title": "Linear Momentum", "weightPercent": [10, 15]},
                {"unit": 5, "title": "Torque and Rotational Dynamics", "weightPercent": [10, 15]},
                {"unit": 6, "title": "Energy and Momentum of Rotating Systems", "weightPercent": [5, 8]},
                {"unit": 7, "title": "Oscillations", "weightPercent": [5, 8]},
                {"unit": 8, "title": "Fluids", "weightPercent": [10, 15]},
            ]},
            {"id": "physics-2", "name": "AP Physics 2: Algebra-Based", "units": [
                {"unit": 9, "title": "Thermodynamics", "weightPercent": [15, 18]},
                {"unit": 10, "title": "Electric Force, Field, and Potential", "weightPercent": [15, 18]},
                {"unit": 11, "title": "Electric Circuits", "weightPercent": [15, 18]},
                {"unit": 12, "title": "Magnetism and Electromagnetism", "weightPercent": [12, 15]},
                {"unit": 13, "title": "Geometric Optics", "weightPercent": [12, 15]},
                {"unit": 14, "title": "Waves, Sound, and Physical Optics", "weightPercent": [12, 15]},
                {"unit": 15, "title": "Modern Physics", "weightPercent": [12, 15]},
            ]},
            {"id": "physics-c-mechanics", "name": "AP Physics C: Mechanics", "units": [
                {"unit": 1, "title": "Kinematics", "weightPercent": [10, 15]},
                {"unit": 2, "title": "Force and Translational Dynamics", "weightPercent": [20, 25]},
                {"unit": 3, "title": "Work, Energy, and Power", "weightPercent": [15, 25]},
                {"unit": 4, "title": "Linear Momentum", "weightPercent": [10, 20]},
                {"unit": 5, "title": "Torque and Rotational Dynamics", "weightPercent": [10, 15]},
                {"unit": 6, "title": "Energy and Momentum of Rotating Systems", "weightPercent": [10, 15]},
                {"unit": 7, "title": "Oscillations", "weightPercent": [10, 15]},
            ]},
            {"id": "physics-c-em", "name": "AP Physics C: Electricity and Magnetism", "units": [
                {"unit": 8, "title": "Electric Charges, Fields, and Gauss's Law", "weightPercent": [15, 25]},
                {"unit": 9, "title": "Electric Potential", "weightPercent": [10, 20]},
                {"unit": 10, "title": "Conductors and Capacitors", "weightPercent": [10, 15]},
                {"unit": 11, "title": "Electric Circuits", "weightPercent": [15, 25]},
                {"unit": 12, "title": "Magnetic Fields and Electromagnetism", "weightPercent": [10, 20]},
                {"unit": 13, "title": "Electromagnetic Induction", "weightPercent": [10, 20]},
            ]},
        ],
    },
    "topics": r'''
  {id: "constant-acceleration", unit: 1, courses: ["physics-1", "physics-c-mechanics"], title: "Distance with constant acceleration", make: ({pick}) => {
    const v0 = pick(0, 12); const a = pick(1, 6); const t = pick(2, 8);
    const d = Fraction.add(Fraction.of(v0 * t), Fraction.of(a * t * t, 2));
    return {prompt: `A cart starts with a speed of ${v0} m/s and speeds up at a constant ${a} m/s² along a straight track. How far, in meters, does it travel in ${t} s?`, answer: d,
      steps: ["Use d = v₀t + ½at².", `d = (${v0})(${t}) + ½(${a})(${t})² = ${v0 * t} + ${Fraction.text(Fraction.of(a * t * t, 2))}.`, `d = ${Fraction.text(d)} m.`]};
  }},
  {id: "net-force", unit: 2, courses: ["physics-1", "physics-c-mechanics"], title: "Acceleration with friction", make: ({pick}) => {
    const m = pick(2, 10); const mu = pick(1, 4); const n = m * 10;
    const friction = mu * n / 10;
    const push = friction + pick(2, 20);
    const net = push - friction;
    const a = Fraction.of(net, m);
    return {prompt: `A ${m} kg crate slides on a horizontal floor with coefficient of kinetic friction 0.${mu}. A horizontal push of ${push} N acts on it. Use g = 10 m/s². What is the crate's acceleration, in m/s²?`, answer: a,
      steps: [`Normal force N = mg = ${n} N, so friction f = 0.${mu}(${n}) = ${friction} N.`, `Net force = ${push} − ${friction} = ${net} N.`, `a = F/m = ${net}/${m} = ${Fraction.text(a)} m/s².`]};
  }},
  {id: "work-energy", unit: 3, courses: ["physics-1", "physics-c-mechanics"], title: "Work and kinetic energy", make: ({pick}) => {
    const f = pick(5, 40); const d = pick(2, 15);
    return {prompt: `A ${pick(2, 9)} kg block starts at rest on a frictionless surface. A constant horizontal force of ${f} N pushes it through ${d} m. What is its kinetic energy afterward, in joules?`, answer: Fraction.of(f * d),
      steps: ["By the work–energy theorem, the net work equals the change in kinetic energy.", `W = Fd = (${f})(${d}) = ${f * d} J.`, `The block started at rest, so KE = ${f * d} J.`]};
  }},
  {id: "spring-energy", unit: 3, courses: ["physics-1", "physics-c-mechanics"], title: "Energy stored in a spring", make: ({pick}) => {
    const k = pick(10, 200); const xcm = pick(2, 30); const x = Fraction.of(xcm, 100);
    const energy = Fraction.mul(Fraction.of(k, 2), Fraction.mul(x, x));
    return {prompt: `A spring with spring constant ${k} N/m is stretched ${xcm} cm from its relaxed length. How much energy is stored in the spring, in joules?`, answer: energy,
      steps: ["Use U = ½kx², with x in meters.", `x = ${xcm} cm = ${Fraction.text(x)} m.`, `U = ½(${k})(${Fraction.text(x)})² = ${Fraction.text(energy)} J.`]};
  }},
  {id: "inelastic-collision", unit: 4, courses: ["physics-1", "physics-c-mechanics"], title: "Perfectly inelastic collision", make: ({pick}) => {
    const m1 = pick(1, 6); const m2 = pick(1, 6); const v1 = pick(2, 10); const v2 = -pick(0, 6);
    const v = Fraction.of(m1 * v1 + m2 * v2, m1 + m2);
    return {prompt: `A ${m1} kg cart moving right at ${v1} m/s hits a ${m2} kg cart moving ${v2 === 0 ? "at rest" : `left at ${-v2} m/s`}. They stick together. What is their velocity afterward, in m/s, with right as positive?`, answer: v,
      steps: ["Momentum is conserved: m₁v₁ + m₂v₂ = (m₁ + m₂)v.", `(${m1})(${v1}) + (${m2})(${v2}) = ${m1 * v1 + m2 * v2} kg·m/s.`, `v = ${m1 * v1 + m2 * v2}/${m1 + m2} = ${Fraction.text(v)} m/s.`]};
  }},
  {id: "balanced-seesaw", unit: 5, courses: ["physics-1"], title: "Balanced torques", make: ({pick}) => {
    const m1 = pick(2, 9); const d1 = pick(1, 5); const m2 = pick(2, 9);
    const d2 = Fraction.of(m1 * d1, m2);
    return {prompt: `A uniform seesaw of negligible mass is balanced at its center. A ${m1} kg child sits ${d1} m from the pivot on one side. A ${m2} kg child sits on the other side. How far from the pivot, in meters, must the second child sit for the seesaw to balance?`, answer: d2,
      steps: ["Balance means the torques are equal: m₁gd₁ = m₂gd₂.", `g cancels: (${m1})(${d1}) = (${m2})d₂.`, `d₂ = ${m1 * d1}/${m2} = ${Fraction.text(d2)} m.`]};
  }},
  {id: "angular-momentum", unit: 6, courses: ["physics-1", "physics-c-mechanics"], title: "Conservation of angular momentum", make: ({pick}) => {
    const i1 = pick(4, 12); const w1 = pick(2, 9); const i2 = pick(2, i1 - 1);
    const w2 = Fraction.of(i1 * w1, i2);
    return {prompt: `A skater spins at ${w1} rad/s with rotational inertia ${i1} kg·m². She pulls in her arms, and her rotational inertia drops to ${i2} kg·m². No outside torque acts. What is her new angular speed, in rad/s?`, answer: w2,
      steps: ["With no outside torque, angular momentum is conserved: I₁ω₁ = I₂ω₂.", `(${i1})(${w1}) = ${i1 * w1} kg·m²/s.`, `ω₂ = ${i1 * w1}/${i2} = ${Fraction.text(w2)} rad/s.`]};
  }},
  {id: "spring-period", unit: 7, courses: ["physics-1"], title: "Period of a mass on a spring", make: ({pick}) => {
    const t0 = pick(1, 6);
    const options = [[4, 2], [9, 3], [16, 4], [25, 5]];
    const [ratio, root] = options[pick(0, options.length - 1)];
    return {prompt: `A mass on a spring oscillates with a period of ${t0} s. The mass is replaced by one ${ratio} times as heavy, on the same spring. What is the new period, in seconds?`, answer: Fraction.of(t0 * root),
      steps: ["For a mass on a spring, T = 2π√(m/k), so T is proportional to √m.", `The mass is ${ratio} times as large, so the period is √${ratio} = ${root} times as large.`, `New period = ${root} × ${t0} = ${t0 * root} s.`]};
  }},
  {id: "fluid-pressure", unit: 8, courses: ["physics-1"], title: "Pressure at a depth", make: ({pick}) => {
    const h = pick(2, 30); const p0 = 100000;
    return {prompt: `A diver is ${h} m below the surface of a lake. The air pressure at the surface is ${p0} Pa. The density of water is 1000 kg/m³ and g = 10 m/s². What is the total pressure on the diver, in pascals?`, answer: Fraction.of(p0 + 10000 * h),
      steps: ["Use P = P₀ + ρgh.", `ρgh = (1000)(10)(${h}) = ${10000 * h} Pa.`, `P = ${p0} + ${10000 * h} = ${p0 + 10000 * h} Pa.`]};
  }},
  {id: "ideal-gas", unit: 9, courses: ["physics-2"], title: "Isothermal compression", make: ({pick}) => {
    const p0 = pick(2, 9); const k = pick(2, 5); const v = k * pick(2, 9);
    return {prompt: `A sample of ideal gas at ${p0} atm and ${v} L is compressed at constant temperature to ${v / k} L. What is its new pressure, in atm?`, answer: Fraction.of(p0 * k),
      steps: ["At constant temperature, PV is constant (Boyle's law).", `P₂ = P₁V₁/V₂ = (${p0})(${v})/(${v / k}).`, `P₂ = ${p0 * k} atm.`]};
  }},
  {id: "ohm", unit: 11, courses: ["physics-2", "physics-c-em"], title: "Current from Ohm's law", make: ({pick}) => {
    const R = pick(2, 20); const V = pick(1, 40);
    return {prompt: `A ${R} Ω resistor has ${V} V across it. What is the current through it, in amperes? Give a fraction if needed.`, answer: Fraction.of(V, R),
      steps: ["Ohm's law: V = IR, so I = V/R.", `I = ${V}/${R} = ${Fraction.text(Fraction.of(V, R))} A.`]};
  }},
  {id: "coulomb-ratio", unit: 10, courses: ["physics-2", "physics-c-em"], title: "Coulomb's law with a larger distance", make: ({pick}) => {
    const k = pick(2, 5);
    return {prompt: `Two point charges are a distance r apart. The distance is changed to ${k} times r, and the charges stay the same. By what factor does the electric force change? Give a fraction.`, answer: Fraction.of(1, k * k),
      steps: ["Coulomb's law: F = kq₁q₂/r², so F depends on 1/r².", `With r′ = ${k}r, the force scales by 1/${k}² = 1/${k * k}.`, `The force changes by a factor of ${Fraction.text(Fraction.of(1, k * k))}.`]};
  }},
  {id: "free-fall", unit: 1, courses: ["physics-c-mechanics", "physics-1"], title: "Time to fall from rest", make: ({pick}) => {
    const k = pick(1, 8); const h = 5 * k * k;
    return {prompt: `A ball is dropped from rest from a height of ${h} m. Use g = 10 m/s². How long, in seconds, does it take to reach the ground?`, answer: Fraction.of(k),
      steps: ["From rest, h = ½gt², so t = √(2h/g).", `t = √(2 · ${h} / 10) = √${h / 5 * 2} = ${k} s.`, `The time is ${k} s.`]};
  }},
  {id: "capacitor-charge", unit: 10, courses: ["physics-c-em"], title: "Charge on a capacitor", make: ({pick}) => {
    const c = pick(2, 30); const v = pick(2, 20);
    return {prompt: `A ${c} μF capacitor is connected across ${v} V. What charge, in microcoulombs, is stored on it?`, answer: Fraction.of(c * v),
      steps: ["For a capacitor, Q = CV.", `Q = (${c} μF)(${v} V) = ${c * v} μC.`, `The charge is ${c * v} μC.`]};
  }},
];
'''
}

CHEM = {
    "dir": "chemistry",
    "config": {
        "name": "AP Chemistry Desk",
        "source": "https://apcentral.collegeboard.org/courses/ap-chemistry",
        "problemNote": "Practice problems are original and their answers are computed by code. Atomic masses are rounded to whole numbers. They are not College Board questions. Weights are College Board ranges for the multiple-choice section.",
        "courses": [
            {"id": "chemistry", "name": "AP Chemistry", "units": [
                {"unit": 1, "title": "Atomic Structure and Properties", "weightPercent": [7, 9]},
                {"unit": 2, "title": "Compound Structure and Properties", "weightPercent": [7, 9]},
                {"unit": 3, "title": "Properties of Substances and Mixtures", "weightPercent": [18, 22]},
                {"unit": 4, "title": "Chemical Reactions", "weightPercent": [7, 9]},
                {"unit": 5, "title": "Kinetics", "weightPercent": [7, 9]},
                {"unit": 6, "title": "Thermochemistry", "weightPercent": [7, 9]},
                {"unit": 7, "title": "Equilibrium", "weightPercent": [7, 9]},
                {"unit": 8, "title": "Acids and Bases", "weightPercent": [11, 15]},
                {"unit": 9, "title": "Thermodynamics and Electrochemistry", "weightPercent": [7, 9]},
            ]},
        ],
    },
    "topics": r'''
  {id: "moles-from-mass", unit: 1, courses: ["chemistry"], title: "Moles from mass and molar mass", make: ({pick}) => {
    const M = [2, 4, 8, 12, 16, 18, 20, 24, 28, 32, 36, 40, 44, 56, 64, 80][pick(0, 15)]; const m = pick(1, 99);
    const ans = Fraction.of(m, M);
    return {prompt: `How many moles are in ${m} g of a substance with a molar mass of ${M} g/mol? Give a fraction in lowest terms.`, answer: ans,
      steps: ["moles = mass / molar mass.", `moles = ${m} g / ${M} g/mol = ${Fraction.text(ans)} mol.`]};
  }},
  {id: "mass-percent", unit: 2, courses: ["chemistry"], title: "Fraction of a compound's mass from one element", make: ({pick}) => {
    const list = [{n: "H₂O", part: "oxygen", num: 16, den: 18}, {n: "CO₂", part: "carbon", num: 12, den: 44}, {n: "CH₄", part: "carbon", num: 12, den: 16}, {n: "NH₃", part: "nitrogen", num: 14, den: 17}];
    const c = list[pick(0, list.length - 1)];
    const ans = Fraction.of(c.num, c.den);
    return {prompt: `What fraction of the mass of ${c.n} is ${c.part}? Give a fraction in lowest terms.`, answer: ans,
      steps: [`Molar mass of ${c.n} = ${c.den} g/mol; the ${c.part} contributes ${c.num} g/mol.`, `Fraction = ${c.num}/${c.den} = ${Fraction.text(ans)}.`]};
  }},
  {id: "molarity", unit: 3, courses: ["chemistry"], title: "Molarity from moles and volume", make: ({pick}) => {
    const m = pick(1, 12); const v = pick(2, 9);
    const ans = Fraction.of(m, v);
    return {prompt: `${m} mol of solute is dissolved to make ${v} L of solution. What is the molarity, in mol/L? Give a fraction in lowest terms.`, answer: ans,
      steps: ["Molarity = moles of solute / liters of solution.", `M = ${m} mol / ${v} L = ${Fraction.text(ans)} M.`]};
  }},
  {id: "stoichiometry", unit: 4, courses: ["chemistry"], title: "Mole ratio from a balanced equation", make: ({pick}) => {
    const list = [{eq: "N₂ + 3H₂ → 2NH₃", from: "H₂", to: "NH₃", a: 3, b: 2}, {eq: "2H₂ + O₂ → 2H₂O", from: "O₂", to: "H₂O", a: 1, b: 2}, {eq: "CH₄ + 2O₂ → CO₂ + 2H₂O", from: "O₂", to: "H₂O", a: 2, b: 2}];
    const r = list[pick(0, list.length - 1)];
    const n = r.a * pick(1, 9);
    const ans = Fraction.of(n * r.b, r.a);
    return {prompt: `For ${r.eq}, how many moles of ${r.to} form from ${n} moles of ${r.from}? Give an integer.`, answer: ans,
      steps: [`The mole ratio is ${r.b} mol ${r.to} : ${r.a} mol ${r.from}.`, `${n} mol ${r.from} × ${r.b}/${r.a} = ${Fraction.text(ans)} mol ${r.to}.`]};
  }},
  {id: "half-life", unit: 5, courses: ["chemistry"], title: "Fraction remaining after half-lives", make: ({pick}) => {
    const h = pick(2, 9); const k = pick(1, 5);
    const ans = Fraction.of(1, 2 ** k);
    return {prompt: `A sample has a half-life of ${h} years. What fraction of the original sample remains after ${k * h} years? Give a fraction.`, answer: ans,
      steps: [`${k * h} years is ${k} half-lives.`, `Fraction remaining = (1/2)^${k} = ${Fraction.text(ans)}.`]};
  }},
  {id: "hess-sum", unit: 6, courses: ["chemistry"], title: "Enthalpy from two reactions", make: ({pick, nz}) => {
    const a = nz(90); const b = nz(90);
    const ans = Fraction.of(a + b);
    return {prompt: `Reaction A has ΔH = ${a} kJ and reaction B has ΔH = ${b} kJ. Reaction C is A plus B. What is ΔH for C, in kJ?`, answer: ans,
      steps: ["Enthalpy is a state function, so the enthalpies of added reactions add.", `ΔH(C) = ${a} + (${b}) = ${a + b} kJ.`]};
  }},
  {id: "equilibrium-kc", unit: 7, courses: ["chemistry"], title: "Equilibrium constant from concentrations", make: ({pick}) => {
    const a = pick(1, 6); const b = pick(1, 6); const c = pick(1, 12);
    const ans = Fraction.of(c, a * b);
    return {prompt: `For A + B ⇌ C at equilibrium, [A] = ${a} M, [B] = ${b} M and [C] = ${c} M. What is Kc? Give a fraction in lowest terms.`, answer: ans,
      steps: ["Kc = [C] / ([A][B]) for A + B ⇌ C.", `Kc = ${c} / (${a} × ${b}) = ${Fraction.text(ans)}.`]};
  }},
  {id: "ph-from-h", unit: 8, courses: ["chemistry"], title: "pH from hydrogen ion concentration", make: ({pick}) => {
    const k = pick(1, 9);
    return {prompt: `A solution has [H⁺] = 1.0 × 10^-${k} M. What is its pH?`, answer: Fraction.of(k),
      steps: ["pH = −log[H⁺].", `pH = −log(1.0 × 10^-${k}) = ${k}.`]};
  }},
];
'''
}

MATH_TITLE = "AP Math Desk"

# Per-desk topic files use the shared header, then the desk's topic objects.
def topics_file(desk):
    body = desk["topics"]
    return COMMON_TOPICS_HEADER + body

def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)

def js_config(desk):
    return "export const CONFIG = " + json.dumps(desk["config"], ensure_ascii=False, indent=2) + ";\n"

def html_page(title, desc):
    return f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{title}</title>
    <meta name="description" content="{desc}">
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="assistant.css">
    <script type="module" src="script.js"></script>
    <script type="module" src="site.js"></script>
  </head>
  <body>
    <nav class="site-nav" style="padding:10px 16px;font:15px system-ui">{{{{NAV}}}}</nav>
    <header class="top">
      <h1>{title}</h1>
      <p>{desc} Code works out every answer; the assistant only explains.</p>
    </header>
    <main>
      <section aria-labelledby="units-h">
        <h2 id="units-h">Units and exam weights</h2>
        <div id="units"></div>
      </section>
      <section aria-labelledby="practice-h">
        <h2 id="practice-h">Practice</h2>
        <p><label>Topic <select id="topic"></select></label> <button id="new-problem" type="button">New problem</button></p>
        <p id="problem" class="problem" role="status"></p>
        <p id="badge" class="badge"></p>
        <form id="check-form">
          <label>Your answer <input id="answer" type="text" autocomplete="off"></label>
          <button type="submit">Check</button>
        </form>
        <p id="hint" class="muted"></p>
        <p id="error" class="warn" role="alert"></p>
        <p id="result" role="status"></p>
        <ol id="steps"></ol>
        <p id="score" class="muted"></p>
      </section>
      <section aria-labelledby="weak-h">
        <h2 id="weak-h">Your weak spots</h2>
        <p><label>Course <select id="weak-course"></select></label></p>
        <p id="weak-empty" class="muted"></p>
        <ul id="weak-list"></ul>
        <p><a id="weak-link" class="btn" href="#">Add these to my AP Planner plan</a> <button id="weak-clear" type="button" class="secondary">Clear</button></p>
        <p class="muted">Saved in this browser only. The link carries the list to the planner, so no account is needed.</p>
      </section>
      <section id="assistant" class="assistant" aria-labelledby="assistant-heading">
        <h2 id="assistant-heading">Ask the assistant</h2>
        <p>Ask which units matter most, or ask for a problem and check your answer.</p>
        <p class="assistant-note">Your messages and this page's data go to the LLM provider you choose in the settings below.</p>
        <p id="assistant-status" role="status">Connecting the assistant… If this message stays, the assistant could not load. You can still use the page directly.</p>
        <div id="agent-app">
          <div data-ns-slot="header"></div>
          <div class="assistant-panels">
            <div data-ns-slot="chat"></div>
            <div data-ns-slot="agents"></div>
          </div>
          <div data-ns-slot="settings"></div>
        </div>
      </section>
    </main>
    <footer>
      <p>Weights are from College Board's AP course pages. Practice problems are original, not College Board questions. This project is not affiliated with College Board. AP is a trademark of College Board.</p>
    </footer>
  </body>
</html>
'''

if __name__ == "__main__":
    print("shared parts:", sorted(SHARED_FILES))
