// AP Physics 1 units and exam weightings, from College Board's AP Physics 1 course page and
// poster (apcentral.collegeboard.org/courses/ap-physics-1). Weights are College Board's ranges
// for the share of the multiple-choice section. Check the Course and Exam Description.
export class PhysicsData {
  static SOURCE = "https://apcentral.collegeboard.org/courses/ap-physics-1-algebra-based";

  static UNITS = [
    {unit: 1, title: "Kinematics", weightPercent: [10, 15]},
    {unit: 2, title: "Force and Translational Dynamics", weightPercent: [18, 23]},
    {unit: 3, title: "Work, Energy, and Power", weightPercent: [18, 23]},
    {unit: 4, title: "Linear Momentum", weightPercent: [10, 15]},
    {unit: 5, title: "Torque and Rotational Dynamics", weightPercent: [10, 15]},
    {unit: 6, title: "Energy and Momentum of Rotating Systems", weightPercent: [5, 8]},
    {unit: 7, title: "Oscillations", weightPercent: [5, 8]},
    {unit: 8, title: "Fluids", weightPercent: [10, 15]},
  ];
}
