import { Desk } from "./desk.js";
import { Problems } from "./problems.js";
import { CONFIG } from "./config.js";
import { Weak } from "./weak.js";

const STORE_KEY = `ap-desk-weak-${CONFIG.name}`;

class DeskPage {
  constructor() {
    this.stats = {};
    this.version = 0;
    this.current = null;
    this.lastResult = null;
    this.score = {correct: 0, tried: 0};
    this.random = Math.random;
    this.onChange = null;
  }

  changed() {
    this.version += 1;
    if (this.onChange) {
      this.onChange();
    }
  }

  getState() {
    const c = Desk.catalog();
    return {
      version: this.version,
      name: c.name,
      courses: c.courses,
      topics: c.topics,
      weightsSource: c.weightsSource,
      currentProblem: this.current,
      lastResult: this.lastResult,
      score: {...this.score},
      weakSpots: Weak.spots(this.stats, c.topics),
      checkedBy: "Every problem and every answer check is computed by the site's code, not by the AI.",
      problemNote: c.problemNote,
    };
  }

  loadStats() {
    try {
      this.stats = Weak.clean(JSON.parse(localStorage.getItem(STORE_KEY) || "null"), Desk.catalog().topics);
    } catch (error) {
      this.stats = {};
    }
  }

  saveStats() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(this.stats));
    } catch (error) {
      // Private window or blocked storage: the page works without it.
    }
  }

  clearWeak() {
    this.stats = {};
    this.saveStats();
    this.changed();
  }

  newProblem(topic, seed) {
    const made = Desk.newProblem(topic, seed, this.random);
    if (made.ok === false) {
      return made;
    }
    this.current = made.problem;
    this.lastResult = null;
    this.changed();
    return this.getState();
  }

  checkAnswer(answer) {
    if (!this.current) {
      return {ok: false, reason: "There is no problem on the page yet. Start one first.", field: "problemId"};
    }
    const result = Desk.check(this.current.id, answer);
    if (result.ok === false) {
      return result;
    }
    this.lastResult = result;
    this.score.tried += 1;
    this.score.correct += result.correct ? 1 : 0;
    this.stats = Weak.record(this.stats, this.current.topic, result.correct);
    this.saveStats();
    this.changed();
    return this.getState();
  }
}

class View {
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

  static render() {
    const state = App.page.getState();
    const sections = CONFIG.courses.map((course) => {
      const wrap = View.el("div");
      wrap.append(View.el("h3", course.name, "course"));
      const table = View.el("table");
      const head = View.el("tr");
      head.append(View.el("th", "Unit"), View.el("th", "Title"), View.el("th", "Weight"));
      table.append(View.el("thead"));
      table.querySelector("thead").append(head);
      const body = View.el("tbody");
      for (const u of course.units) {
        const row = View.el("tr");
        row.append(View.el("td", String(u.unit)), View.el("td", u.title), View.el("td", `${u.weightPercent[0]}–${u.weightPercent[1]}%`));
        body.append(row);
      }
      table.append(body);
      wrap.append(table);
      return wrap;
    });
    document.getElementById("units").replaceChildren(...sections);
    const menu = document.getElementById("topic");
    if (!menu.options.length) {
      menu.replaceChildren(...state.topics.map((t) => new Option(`Unit ${t.unit}: ${t.title}`, t.id)));
    }
    const p = state.currentProblem;
    if (p) {
      // Keep the menu on the topic of the problem shown, also when the assistant chose it.
      menu.value = p.topic;
    }
    document.getElementById("problem").textContent = p ? p.prompt : "Choose a topic and press New problem.";
    document.getElementById("hint").textContent = p ? p.hint : "";
    const r = state.lastResult;
    document.getElementById("result").textContent = r ? (r.correct ? "Correct." : `Not quite. The answer is ${r.correctAnswer}.`) : "";
    document.getElementById("steps").replaceChildren(...(r ? r.steps.map((s) => View.el("li", s)) : []));
    document.getElementById("score").textContent = `Score this visit: ${state.score.correct} of ${state.score.tried}`;
    document.getElementById("badge").textContent = r ? "✓ Answer checked by code, not by the AI" : (p ? "✓ Problem and answer made by code, not by the AI" : "");
    View.renderWeak(state);
  }

  static weakCourse = "";
  static weakPicked = false;

  // The visitor says which course these topics are for, so the planner gets one exam, not
  // every course a topic is shared with.
  static renderWeak(state) {
    const menu = document.getElementById("weak-course");
    const spots = state.weakSpots;
    if (!menu.options.length) {
      menu.replaceChildren(...CONFIG.courses.map((c) => new Option(c.name, c.id)));
    }
    // Until the visitor picks a course, follow the topic they miss most.
    if (!View.weakPicked) {
      View.weakCourse = spots.length ? spots[0].courses[0] : CONFIG.courses[0].id;
    }
    menu.value = View.weakCourse;
    const mine = spots.filter((s) => s.courses.includes(View.weakCourse));
    document.getElementById("weak-empty").textContent = mine.length ? "" : "Miss a problem and its topic appears here. Then the AP Planner can give it extra study time.";
    document.getElementById("weak-list").replaceChildren(...mine.map((s) => View.el("li", `${s.label} (missed ${s.missed} of ${s.tried})`)));
    const link = document.getElementById("weak-link");
    link.href = mine.length ? Weak.plannerLink(mine.map((s) => ({...s, courses: [View.weakCourse]}))) : "#";
    link.hidden = !mine.length;
    document.getElementById("weak-clear").hidden = !spots.length;
  }

  static showError(result) {
    document.getElementById("error").textContent = result.ok === false ? result.reason : "";
  }

  static onNew() {
    View.showError(App.page.newProblem(document.getElementById("topic").value));
    View.render();
  }

  static onCheck(event) {
    if (event && event.preventDefault) {
      event.preventDefault();
    }
    View.showError(App.page.checkAnswer(document.getElementById("answer").value));
    View.render();
  }

  static init() {
    App.page.onChange = View.render;
    document.getElementById("new-problem").addEventListener("click", View.onNew);
    document.getElementById("check-form").addEventListener("submit", View.onCheck);
    document.getElementById("weak-clear").addEventListener("click", () => App.page.clearWeak());
    document.getElementById("weak-course").addEventListener("change", (e) => {
      View.weakCourse = e.target.value;
      View.weakPicked = true;
      View.render();
    });
    App.page.loadStats();
    View.render();
  }
}

export class App {
  static page = new DeskPage();
  static view = View;
}

View.init();
