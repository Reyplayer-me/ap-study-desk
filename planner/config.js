// Where the three practice desks live. Set these to their real https addresses before you
// publish (see README.md), then rebuild. The values below are for running all four
// sites on this machine with serve_site.mjs.
export class Config {
  static DESKS = {
    "math": {name: "AP Math Desk", url: "https://ap-study-desk-math.vercel.app/", courses: ["precalculus", "calculus-ab", "calculus-bc"]},
    "physics": {name: "AP Physics Desk", url: "https://ap-study-desk-physics.vercel.app/", courses: ["physics-1", "physics-2", "physics-c-mechanics", "physics-c-em"]},
    "chemistry": {name: "AP Chemistry Desk", url: "https://ap-study-desk-chemistry.vercel.app/", courses: ["chemistry"]},
  };
}
