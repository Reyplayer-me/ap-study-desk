// The AP Planner page. App.page holds the state and the operations; the assistant's
// actions (site-actions.js) call the same operations as the page's own controls.
import { ApData } from "./data.js";
import { Config } from "./config.js";
import { Planner } from "./logic.js";

/**
 * The planner's state and rules for changing it.
 */
class PlannerPage {
  static MAX_HOURS = 40;

  constructor() {
    this.version = 0;
    this.courses = [];
    this.hoursPerWeek = 8;
    this.startDate = null;
    this.confidence = {};
    // Topics a practice desk says the student misses: {examId: [label]}.
    this.focus = {};
    // Tests replace this to pin the date.
    this.clock = PlannerPage.systemToday;
    // The page sets this to redraw itself when the assistant changes the state.
    this.onChange = null;
  }

  /**
   * Count a change and tell the page.
   */
  changed() {
    this.version += 1;
    if (this.onChange) {
      this.onChange();
    }
  }

  /**
   * Today's date on the visitor's computer, as YYYY-MM-DD.
   *
   * :return: The local date.
   */
  static systemToday() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
  }

  /**
   * The date the plan starts from: the chosen start date, else today.
   *
   * :return: YYYY-MM-DD.
   */
  planStart() {
    return this.startDate || this.clock();
  }

  /**
   * Ids of every exam on the 2027 calendar, in calendar order.
   *
   * :return: A list of ids.
   */
  examIds() {
    return ApData.EXAMS.map((exam) => exam.id);
  }

  /**
   * A copy of the state with the schedule, the slot conflicts and the plan worked out.
   *
   * :return: Plain JSON data.
   */
  getState() {
    const start = this.planStart();
    const ids = [...this.courses];
    const desks = Object.values(Config.DESKS).map((desk) => ({name: desk.name, url: desk.url, courses: desk.courses}));
    const plan = Planner.plan({ids: ids, today: start, hoursPerWeek: this.hoursPerWeek, confidence: this.confidence, focus: this.chosenFocus()});
    return {
      version: this.version,
      today: this.clock(),
      planStart: start,
      hoursPerWeek: this.hoursPerWeek,
      chosenCourses: ids,
      confidence: {...this.confidence},
      focus: this.chosenFocus(),
      schedule: Planner.schedule(ids, start),
      conflicts: Planner.conflicts(ids),
      plan: plan,
      courseTotals: Planner.courseTotals(plan),
      courseDesks: desks,
      catalog: ApData.EXAMS.map((exam) => ({id: exam.id, name: exam.name, date: exam.date, session: exam.session})),
      calendarSource: ApData.SOURCE,
      focusNote: "Focus areas come from the practice desks (topics the student missed). A course with focus areas gets extra hours.",
      note: "Exam sessions are morning and afternoon; most US schools start at 8 am and 12 pm local time. Students confirm start times with their school and on College Board's site.",
    };
  }

  /**
   * Choose which AP exams the plan covers.
   *
   * :param ids: Exam ids from the calendar.
   * :return: The new state, or {ok: false, reason, field}.
   */
  setCourses(ids) {
    if (!Array.isArray(ids)) {
      return {ok: false, reason: "Courses must be a list of exam ids.", field: "courses"};
    }
    const clean = [];
    for (const id of ids) {
      if (!Planner.exam(id)) {
        return {ok: false, reason: `"${id}" is not an exam on the 2027 calendar.`, field: "courses"};
      }
      if (!clean.includes(id)) {
        clean.push(id);
      }
    }
    this.courses = clean;
    for (const id of Object.keys(this.confidence)) {
      if (!clean.includes(id)) {
        delete this.confidence[id];
      }
    }
    this.changed();
    return this.getState();
  }

  /**
   * Set the weekly study time and, optionally, the date the plan starts.
   *
   * :param hoursPerWeek: Hours a week, 1 to 40 in half hours.
   * :param startDate: Optional YYYY-MM-DD; empty or missing means today.
   * :return: The new state, or {ok: false, reason, field}.
   */
  setStudyTime(hoursPerWeek, startDate) {
    if (typeof hoursPerWeek !== "number" || !(hoursPerWeek >= 1 && hoursPerWeek <= PlannerPage.MAX_HOURS) || (hoursPerWeek * 2) % 1 !== 0) {
      return {ok: false, reason: `Study time must be between 1 and ${PlannerPage.MAX_HOURS} hours a week, in half hours.`, field: "hoursPerWeek"};
    }
    if (startDate && !Planner.isDate(startDate)) {
      return {ok: false, reason: "The start date must be a real date written YYYY-MM-DD.", field: "startDate"};
    }
    this.hoursPerWeek = hoursPerWeek;
    this.startDate = startDate || null;
    this.changed();
    return this.getState();
  }

  /**
   * The focus areas of the chosen courses only.
   *
   * :return: {examId: [label]}.
   */
  chosenFocus() {
    const out = {};
    for (const id of this.courses) {
      if (this.focus[id] && this.focus[id].length) {
        out[id] = [...this.focus[id]];
      }
    }
    return out;
  }

  /**
   * Replace the focus areas of one chosen course. An empty list clears them.
   *
   * :param id: A chosen exam id.
   * :param topics: Up to 12 short labels such as "Unit 3: Chain rule".
   * :return: The new state, or {ok: false, reason, field}.
   */
  setFocus(id, topics) {
    if (!this.courses.includes(id)) {
      return {ok: false, reason: `"${id}" is not one of the chosen courses. Choose it first.`, field: "id"};
    }
    if (!Array.isArray(topics) || topics.length > Planner.MAX_FOCUS_PER_COURSE || topics.some((t) => typeof t !== "string")) {
      return {ok: false, reason: `Focus areas must be a list of at most ${Planner.MAX_FOCUS_PER_COURSE} short texts.`, field: "topics"};
    }
    const labels = topics.map(Planner.cleanLabel).filter(Boolean);
    this.focus = {...this.focus, [id]: []};
    this.focus = Planner.addFocus(this.focus, id, labels);
    this.changed();
    return this.getState();
  }

  /**
   * Take in the weak spots a practice desk sent. Courses the student has not chosen yet
   * are chosen, since they are practising them.
   *
   * :param items: Checked items from Planner.parseHandoff: [{courses, label}].
   * :return: The number of labels added and the courses that were newly chosen.
   */
  addFocusFromDesk(items) {
    let added = 0;
    const newCourses = [];
    let focus = this.focus;
    for (const item of items) {
      for (const id of item.courses) {
        if (!this.courses.includes(id)) {
          this.courses = [...this.courses, id];
          newCourses.push(id);
        }
        const before = (focus[id] || []).length;
        focus = Planner.addFocus(focus, id, [item.label]);
        added += (focus[id] || []).length - before;
      }
    }
    this.focus = focus;
    this.changed();
    return {added: added, newCourses: newCourses};
  }

  /**
   * Say how confident the student is in one chosen course.
   *
   * :param id: A chosen exam id.
   * :param level: 1 (needs work), 2 (okay) or 3 (strong).
   * :return: The new state, or {ok: false, reason, field}.
   */
  setConfidence(id, level) {
    if (!this.courses.includes(id)) {
      return {ok: false, reason: `"${id}" is not one of the chosen courses. Choose it first.`, field: "id"};
    }
    if (![1, 2, 3].includes(level)) {
      return {ok: false, reason: "Confidence must be 1 (needs work), 2 (okay) or 3 (strong).", field: "level"};
    }
    this.confidence[id] = level;
    this.changed();
    return this.getState();
  }
}

/**
 * Draws the page from the state and wires its controls to the same operations.
 */
class View {
  /**
   * Build one element.
   *
   * :param tag: Tag name.
   * :param text: Text content.
   * :param className: Optional class.
   * :return: The element.
   */
  static el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) {
      node.textContent = text;
    }
    if (className) {
      node.className = className;
    }
    return node;
  }

  /**
   * Format a date like "Mon May 3".
   *
   * :param date: YYYY-MM-DD.
   * :return: A short label.
   */
  static day(date) {
    return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {weekday: "short", month: "short", day: "numeric", timeZone: "UTC"});
  }

  /**
   * Redraw every part of the page from the state.
   */
  static render() {
    const state = App.page.getState();
    View.renderChoices(state);
    View.renderConflicts(state);
    View.renderSchedule(state);
    View.renderConfidence(state);
    View.renderPlan(state);
    View.renderFocus(state);
    document.getElementById("hours").value = String(state.hoursPerWeek);
    document.getElementById("start-date").value = App.page.startDate || "";
    document.getElementById("today-note").textContent = `Today is ${View.day(state.today)}. The plan starts ${View.day(state.planStart)}.`;
  }

  /**
   * Draw the exam checkboxes, grouped by day.
   *
   * :param state: The page state.
   */
  static renderChoices(state) {
    const list = document.getElementById("exam-list");
    const nodes = [];
    let date = null;
    for (const exam of state.catalog) {
      if (exam.date !== date) {
        date = exam.date;
        nodes.push(View.el("h3", View.day(date), "day"));
      }
      const label = View.el("label", undefined, "exam");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = state.chosenCourses.includes(exam.id);
      box.addEventListener("change", View.toggle.bind(null, exam.id, box));
      label.append(box, View.el("span", ` ${exam.name} (${exam.session === "am" ? "morning" : "afternoon"})`));
      nodes.push(label);
    }
    list.replaceChildren(...nodes);
  }

  /**
   * Add or remove one exam when its checkbox changes.
   *
   * :param id: The exam id.
   * :param box: The checkbox.
   */
  static toggle(id, box) {
    const chosen = new Set(App.page.courses);
    if (box.checked) {
      chosen.add(id);
    } else {
      chosen.delete(id);
    }
    App.page.setCourses([...chosen]);
    View.render();
    View.save();
  }

  /**
   * Draw the slot conflicts, or say there are none.
   *
   * :param state: The page state.
   */
  static renderConflicts(state) {
    const box = document.getElementById("conflicts");
    if (!state.chosenCourses.length) {
      box.replaceChildren(View.el("p", "Choose your exams to check them against each other."));
      return;
    }
    if (!state.conflicts.length) {
      box.replaceChildren(View.el("p", "No two of your exams share a session.", "ok"));
      return;
    }
    const nodes = [View.el("p", "These exams are in the same session. Ask your AP coordinator about late testing; College Board decides how a conflict is handled.", "warn")];
    for (const item of state.conflicts) {
      nodes.push(View.el("p", `${View.day(item.date)}, ${item.label}: ${item.exams.map((exam) => exam.name).join(" and ")}`, "conflict"));
    }
    box.replaceChildren(...nodes);
  }

  /**
   * Draw the exam order with days left and a link to a practice desk when there is one.
   *
   * :param state: The page state.
   */
  static renderSchedule(state) {
    const table = document.getElementById("schedule");
    const rows = [];
    for (const exam of state.schedule) {
      const row = View.el("tr");
      const link = state.courseDesks.find((desk) => desk.courses.includes(exam.id));
      const cell = View.el("td");
      if (link) {
        const anchor = View.el("a", `Practice at ${link.name}`);
        anchor.href = link.url;
        cell.append(anchor);
      }
      row.append(View.el("td", View.day(exam.date)), View.el("td", exam.session === "am" ? "Morning" : "Afternoon"), View.el("td", exam.name), View.el("td", exam.daysLeft >= 0 ? `${exam.daysLeft} days` : "Passed"), cell);
      rows.push(row);
    }
    table.replaceChildren(...rows);
  }

  /**
   * Draw one confidence menu per chosen course, so the plan can give weak courses more time.
   *
   * :param state: The page state.
   */
  static renderConfidence(state) {
    const box = document.getElementById("confidence");
    if (!state.chosenCourses.length) {
      box.replaceChildren(View.el("p", "Choose your exams first.", "muted"));
      return;
    }
    const rows = state.chosenCourses.map((id) => {
      const exam = state.catalog.find((item) => item.id === id);
      const label = View.el("label", undefined, "exam");
      const menu = document.createElement("select");
      for (const [value, text] of [[1, "Needs work"], [2, "Okay"], [3, "Strong"]]) {
        menu.append(new Option(text, String(value)));
      }
      menu.value = String(state.confidence[id] || 2);
      menu.addEventListener("change", () => {
        App.page.setConfidence(id, Number(menu.value));
        View.save();
      });
      label.append(View.el("span", `${exam.name}: `), menu);
      return label;
    });
    box.replaceChildren(...rows);
  }

  /**
   * Draw the focus areas that practice desks sent, with a way to clear each course's list.
   *
   * :param state: The page state.
   */
  static renderFocus(state) {
    const box = document.getElementById("focus");
    const ids = Object.keys(state.focus);
    if (!ids.length) {
      box.replaceChildren(View.el("p", "No focus areas yet. Practise on an AP desk; topics you miss can be sent here, and those courses get extra hours.", "muted"));
      return;
    }
    const nodes = [View.el("p", "Focus areas from the practice desks. These courses get extra hours in the plan.")];
    for (const id of ids) {
      const exam = state.catalog.find((item) => item.id === id);
      const line = View.el("p");
      line.append(View.el("strong", `${exam.name}: `), View.el("span", state.focus[id].join("; ") + " "));
      const clear = View.el("button", "Clear", "secondary");
      clear.type = "button";
      clear.addEventListener("click", () => {
        App.page.setFocus(id, []);
        View.save();
      });
      line.append(clear);
      nodes.push(line);
    }
    box.replaceChildren(...nodes);
  }

  /**
   * Draw the weekly plan.
   *
   * :param state: The page state.
   */
  static renderPlan(state) {
    const box = document.getElementById("plan");
    if (!state.plan.weeks.length) {
      box.replaceChildren(View.el("p", state.chosenCourses.length ? "Every chosen exam is already past the plan's start date." : "Your plan appears here once you choose exams."));
      return;
    }
    // One column per exam, in the order the exams first appear in the plan.
    const names = [];
    for (const week of state.plan.weeks) {
      for (const entry of week.items) {
        if (!names.includes(entry.name)) names.push(entry.name);
      }
    }
    const short = (name) => name.replace("AP ", "");
    const table = View.el("table", undefined, "plan-table");
    const head = View.el("tr");
    for (const title of ["Week", "Dates", ...names.map(short), "Total"]) {
      head.append(View.el("th", title));
    }
    table.append(View.el("thead"));
    table.querySelector("thead").append(head);
    const body = View.el("tbody");
    state.plan.weeks.forEach((week, index) => {
      const row = View.el("tr");
      const hoursFor = (name) => {
        const entry = week.items.find((item) => item.name === name);
        return entry ? entry.hours : 0;
      };
      const total = week.items.reduce((sum, item) => sum + item.hours, 0);
      row.append(
        View.el("td", String(index + 1)),
        View.el("td", `${View.day(week.start)} to ${View.day(week.end)}`),
        ...names.map((name) => View.el("td", hoursFor(name) ? `${hoursFor(name)} h` : "–")),
        View.el("td", `${total} h`),
      );
      body.append(row);
    });
    table.append(body);
    const totals = Planner.courseTotals(state.plan);
    const foot = View.el("tr");
    foot.append(View.el("td", "Total"), View.el("td", ""));
    for (const name of names) {
      const row = totals.find((item) => item.name === name);
      foot.append(View.el("td", row ? `${row.hours} h` : "–"));
    }
    foot.append(View.el("td", `${state.plan.totalHours} h`));
    table.append(View.el("tfoot"));
    table.querySelector("tfoot").append(foot);
    const wrap = View.el("div", undefined, "plan-wrap");
    wrap.append(table);
    box.replaceChildren(View.el("p", `${state.plan.totalHours} study hours in ${state.plan.weeks.length} weeks.`), wrap);
  }

  /**
   * Remember the visitor's choices in this browser only. It may fail, and the page works
   * without it.
   */
  static save() {
    try {
      const page = App.page;
      localStorage.setItem("ap-planner-v2", JSON.stringify({courses: page.courses, hoursPerWeek: page.hoursPerWeek, startDate: page.startDate, confidence: page.confidence, focus: page.focus}));
    } catch (error) {
      // A private window or blocked storage: nothing to do.
    }
  }

  /**
   * Restore the choices from an earlier visit. Anything malformed is ignored.
   */
  static restore() {
    try {
      let saved = JSON.parse(localStorage.getItem("ap-planner-v2") || "null");
      if (!saved) {
        // The first version of the page saved only the exams.
        saved = {courses: JSON.parse(localStorage.getItem("ap-planner-courses") || "[]")};
      }
      if (!saved || typeof saved !== "object") {
        return;
      }
      const page = App.page;
      if (Array.isArray(saved.courses) && saved.courses.every((id) => Planner.exam(id))) {
        page.setCourses(saved.courses);
      }
      if (typeof saved.hoursPerWeek === "number" && page.setStudyTime(saved.hoursPerWeek, Planner.isDate(saved.startDate) ? saved.startDate : null).ok === false) {
        page.setStudyTime(8, null);
      }
      for (const [id, level] of Object.entries(saved.confidence || {})) {
        page.setConfidence(id, level);
      }
      for (const [id, labels] of Object.entries(saved.focus || {})) {
        if (Planner.exam(id) && Array.isArray(labels)) {
          page.focus = Planner.addFocus(page.focus, id, labels.filter((l) => typeof l === "string").map(Planner.cleanLabel).filter(Boolean));
        }
      }
    } catch (error) {
      // No saved choice: start empty.
    }
  }

  /**
   * Take in a weak-spot list from the link a practice desk opened this page with, then
   * remove it from the address bar so a reload does not add it again.
   */
  static takeHandoff() {
    if (typeof location === "undefined" || !location.hash) {
      return;
    }
    const result = Planner.parseHandoff(location.hash);
    const note = document.getElementById("focus-note");
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (error) {
      // Not critical.
    }
    if (!result.ok) {
      return;
    }
    const done = App.page.addFocusFromDesk(result.items);
    View.save();
    const names = done.newCourses.map((id) => Planner.exam(id).name);
    note.textContent = `Added ${done.added} weak spot${done.added === 1 ? "" : "s"} from a practice desk to your plan.` + (names.length ? ` Also added to your exams: ${names.join(", ")}.` : "");
  }

  /**
   * Download the chosen exam dates as a calendar file.
   */
  static downloadCalendar() {
    const ids = App.page.courses;
    if (!ids.length) {
      document.getElementById("time-error").textContent = "Choose at least one exam first.";
      return;
    }
    const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const url = URL.createObjectURL(new Blob([Planner.ics(ids, stamp)], {type: "text/calendar"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ap-exams-2027.ics";
    link.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Apply the hours and date fields.
   */
  static applyTime() {
    const hours = Number(document.getElementById("hours").value);
    const result = App.page.setStudyTime(hours, document.getElementById("start-date").value);
    document.getElementById("time-error").textContent = result.ok === false ? result.reason : "";
    View.render();
    View.save();
  }

  /**
   * Wire the form controls and draw the page for the first time.
   */
  static init() {
    document.getElementById("hours").addEventListener("change", View.applyTime);
    document.getElementById("start-date").addEventListener("change", View.applyTime);
    document.getElementById("download-ics").addEventListener("click", View.downloadCalendar);
    document.getElementById("print-plan").addEventListener("click", () => window.print());
    // Restore before listening for changes, so loading does not overwrite what was saved.
    View.restore();
    View.takeHandoff();
    App.page.onChange = () => {
      View.render();
      View.save();
    };
    View.render();
    // A link opened in a tab that already shows this page changes only the hash.
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("hashchange", () => {
        View.takeHandoff();
      });
    }
  }
}

/**
 * The object the assistant's actions import.
 */
export class App {
  static page = new PlannerPage();
  static view = View;
}

View.init();
