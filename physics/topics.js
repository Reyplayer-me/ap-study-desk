import { Fraction } from "./fraction.js";

const sg = (n) => (n < 0 ? "−" : "+");
const ab = (n) => Math.abs(n);
const pow2 = (k) => (k >= 0 ? Fraction.of(2 ** k) : Fraction.of(1, 2 ** -k));

export const TOPICS = [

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
