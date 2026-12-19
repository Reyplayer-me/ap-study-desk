import { Desk } from "./desk.js";
import { Problems } from "./problems.js";
import { CONFIG } from "./config.js";

class DeskPage {
  constructor() {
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
      problemNote: c.problemNote,
    };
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
    document.getElementById("topic").replaceChildren(...state.topics.map((t) => new Option(`Unit ${t.unit}: ${t.title}`, t.id)));
    const p = state.currentProblem;
    document.getElementById("problem").textContent = p ? p.prompt : "Choose a topic and press New problem.";
    document.getElementById("hint").textContent = p ? p.hint : "";
    const r = state.lastResult;
    document.getElementById("result").textContent = r ? (r.correct ? "Correct." : `Not quite. The answer is ${r.correctAnswer}.`) : "";
    document.getElementById("steps").replaceChildren(...(r ? r.steps.map((s) => View.el("li", s)) : []));
    document.getElementById("score").textContent = `Score this visit: ${state.score.correct} of ${state.score.tried}`;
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
    View.render();
  }
}

export class App {
  static page = new DeskPage();
  static view = View;
}

View.init();
