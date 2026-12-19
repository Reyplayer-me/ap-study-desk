// Exact fractions, so every answer is computed, not estimated.
export class Fraction {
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

  static text(f) {
    return f.den === 1 ? String(f.num) : `${f.num}/${f.den}`;
  }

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
