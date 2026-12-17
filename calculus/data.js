// AP Calculus units and exam weightings, from College Board's AP Calculus AB and BC course
// pages and poster (apcentral.collegeboard.org). Weights are the share of the multiple-choice
// section, as College Board's ranges. Check the Course and Exam Description before relying on them.
export class CalculusData {
  static SOURCE = "https://apcentral.collegeboard.org/courses/ap-calculus-bc";

  static UNITS = [
    {unit: 1, title: "Limits and Continuity", ab: [10, 15], bc: [5, 10]},
    {unit: 2, title: "Differentiation: Definition and Fundamental Properties", ab: [5, 10], bc: [5, 10],
      note: "For AB, College Board's poster says 5–10% and its course page says 10–15%. Units 2 and 3 together are 20% either way."},
    {unit: 3, title: "Differentiation: Composite, Implicit, and Inverse Functions", ab: [10, 15], bc: [5, 10],
      note: "For AB, College Board's poster says 10–15% and its course page says 5–10%. Units 2 and 3 together are 20% either way."},
    {unit: 4, title: "Contextual Applications of Differentiation", ab: [10, 15], bc: [5, 10]},
    {unit: 5, title: "Analytical Applications of Differentiation", ab: [15, 20], bc: [10, 15]},
    {unit: 6, title: "Integration and Accumulation of Change", ab: [15, 20], bc: [15, 20]},
    {unit: 7, title: "Differential Equations", ab: [5, 10], bc: [5, 10]},
    {unit: 8, title: "Applications of Integration", ab: [10, 15], bc: [5, 10]},
    {unit: 9, title: "Parametric Equations, Polar Coordinates, and Vector-Valued Functions", ab: null, bc: [10, 15]},
    {unit: 10, title: "Infinite Sequences and Series", ab: null, bc: [15, 20]},
  ];

  /**
   * The units of one course with their weight ranges.
   *
   * :param course: "ab" or "bc".
   * :return: A list of {unit, title, weightPercent: [low, high], note?}.
   */
  static unitsFor(course) {
    return CalculusData.UNITS.filter((u) => u[course]).map((u) => {
      const row = {unit: u.unit, title: u.title, weightPercent: u[course]};
      if (u.note && course === "ab") {
        row.note = u.note;
      }
      return row;
    });
  }
}
