// Pure planning rules for the AP Planner. No DOM, no clock: every date is passed in, so
// the page, the assistant's actions and the tests all get the same answers.
import { ApData } from "./data.js";

export class Planner {
  static DAY_MS = 86400000;
  static SESSION_LABEL = { am: "morning session", pm: "afternoon session" };

  /**
   * Find an exam by id.
   *
   * :param id: The exam id.
   * :return: The exam, or undefined.
   */
  static exam(id) {
    return ApData.EXAMS.find((exam) => exam.id === id);
  }

  /**
   * Whole days from one ISO date to another, counted in UTC so time zones cannot shift it.
   *
   * :param from: Start date, YYYY-MM-DD.
   * :param to: End date, YYYY-MM-DD.
   * :return: The number of days, negative when "to" is earlier.
   */
  static daysBetween(from, to) {
    return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / Planner.DAY_MS);
  }

  /**
   * Add days to an ISO date.
   *
   * :param date: YYYY-MM-DD.
   * :param days: Days to add, may be negative.
   * :return: The new date, YYYY-MM-DD.
   */
  static addDays(date, days) {
    return new Date(Date.parse(`${date}T00:00:00Z`) + days * Planner.DAY_MS).toISOString().slice(0, 10);
  }

  /**
   * The Monday on or before a date.
   *
   * :param date: YYYY-MM-DD.
   * :return: That week's Monday, YYYY-MM-DD.
   */
  static weekStart(date) {
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    return Planner.addDays(date, -((weekday + 6) % 7));
  }

  /**
   * Check that a string is a real calendar date.
   *
   * :param value: Text to test.
   * :return: True for an existing YYYY-MM-DD date.
   */
  static isDate(value) {
    return typeof value === "string"
      && /^\d{4}-\d{2}-\d{2}$/.test(value)
      && Planner.addDays(value, 0) === value;
  }

  /**
   * Group the chosen exams that sit in the same session of the same day.
   *
   * :param ids: Chosen exam ids.
   * :return: A list of {date, session, label, exams: [{id, name}]} with two or more exams.
   */
  static conflicts(ids) {
    const groups = new Map();
    for (const id of ids) {
      const exam = Planner.exam(id);
      const key = `${exam.date}|${exam.session}`;
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key).push({id: exam.id, name: exam.name});
    }
    const found = [];
    for (const [key, exams] of groups) {
      if (exams.length > 1) {
        const [date, session] = key.split("|");
        found.push({date: date, session: session, label: Planner.SESSION_LABEL[session], exams: exams});
      }
    }
    return found.sort((a, b) => a.date.localeCompare(b.date) || a.session.localeCompare(b.session));
  }

  /**
   * List the chosen exams in order, each with the days left from a start date.
   *
   * :param ids: Chosen exam ids.
   * :param today: The date to count from.
   * :return: Exams sorted by date and session.
   */
  static schedule(ids, today) {
    const rows = ids.map((id) => {
      const exam = Planner.exam(id);
      return {...exam, daysLeft: Planner.daysBetween(today, exam.date), hasDesk: ApData.DESKS.includes(id)};
    });
    return rows.sort((a, b) => a.date.localeCompare(b.date) || a.session.localeCompare(b.session) || a.name.localeCompare(b.name));
  }

  /**
   * Split a number of hours across weights in steps of half an hour. The pieces add up
   * to the total exactly, by giving leftover halves to the largest remainders.
   *
   * :param total: Hours to share, a multiple of 0.5.
   * :param weights: Positive weights.
   * :return: Hours for each weight.
   */
  static share(total, weights) {
    const halves = Math.round(total * 2);
    const sum = weights.reduce((a, b) => a + b, 0);
    const raw = weights.map((w) => (halves * w) / sum);
    const base = raw.map(Math.floor);
    let left = halves - base.reduce((a, b) => a + b, 0);
    const order = raw.map((value, index) => ({index: index, rest: value - base[index]}))
      .sort((a, b) => b.rest - a.rest || a.index - b.index);
    for (let i = 0; left > 0; i += 1, left -= 1) {
      base[order[i].index] += 1;
    }
    return base.map((count) => count / 2);
  }

  /**
   * Build a week-by-week study plan that ends at each exam.
   *
   * A course needs more time when the student is less confident in it (1 weak, 2 fine,
   * 3 strong) and gets a larger share as its exam gets closer. Each week's hours add up
   * to the weekly total, and a course leaves the plan after its exam day.
   *
   * :param options: {ids, today, hoursPerWeek, confidence: {id: 1|2|3}}.
   * :return: {weeks: [{start, end, items: [{id, name, hours, examInDays}]}], totalHours}.
   */
  static plan(options) {
    const schedule = Planner.schedule(options.ids, options.today);
    if (!schedule.length) {
      return {weeks: [], totalHours: 0};
    }
    const last = schedule[schedule.length - 1].date;
    const weeks = [];
    let totalHours = 0;
    for (let start = Planner.weekStart(options.today); start <= last; start = Planner.addDays(start, 7)) {
      const from = start < options.today ? options.today : start;
      const end = Planner.addDays(start, 6);
      const active = schedule.filter((exam) => exam.date >= from);
      if (!active.length) {
        break;
      }
      const weights = active.map((exam) => {
        const need = 4 - (options.confidence[exam.id] || 2);
        const weeksLeft = Math.max(1, Planner.daysBetween(from, exam.date) / 7);
        return need * (1 + 4 / weeksLeft);
      });
      // A partial first week gets a matching share of the weekly hours.
      const days = Math.min(7, Planner.daysBetween(from, end) + 1);
      const hours = Math.round(options.hoursPerWeek * days / 7 * 2) / 2;
      const split = Planner.share(hours, weights);
      const items = active.map((exam, index) => ({
        id: exam.id,
        name: exam.name,
        hours: split[index],
        examInDays: Planner.daysBetween(from, exam.date),
      })).filter((item) => item.hours > 0);
      totalHours += hours;
      weeks.push({start: from, end: end, items: items});
    }
    return {weeks: weeks, totalHours: totalHours};
  }
}
