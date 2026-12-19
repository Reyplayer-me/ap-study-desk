import { Fraction } from "./fraction.js";

const sg = (n) => (n < 0 ? "−" : "+");
const ab = (n) => Math.abs(n);
const pow2 = (k) => (k >= 0 ? Fraction.of(2 ** k) : Fraction.of(1, 2 ** -k));

export const TOPICS = [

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
