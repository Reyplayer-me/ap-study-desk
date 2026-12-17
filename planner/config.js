// Where the two practice desks live. Set these to their real https addresses before you
// publish (see README.md), then rebuild. The values below are for running all three
// sites on this machine with serve_site.mjs.
export class Config {
  static DESKS = {
    "calculus": {name: "AP Calculus Desk", url: "https://ap-study-desk-calculus.vercel.app/", courses: ["calculus-ab", "calculus-bc"]},
    "physics-1": {name: "AP Physics 1 Desk", url: "https://ap-study-desk-physics1.vercel.app/", courses: ["physics-1"]},
  };
}
