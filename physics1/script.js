// The AP Physics 1 Desk page. App.page holds the state and operations; the assistant's
// actions (site-actions.js) call the same operations as the page's own controls.
import { Desk } from "./desk.js";
import { Problems } from "./problems.js";

class DeskPage {
  constructor() {
    this.version = 0;
    this.current = null;
    this.lastResult = null;
    this.score = {correct: 0, tried: 0};
    this.random = Math.random;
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

  getState() {
    const catalog = Desk.catalog();
    return {
      version: this.version,
      course: catalog.course.name,
      units: catalog.course.units,
      weightsMeaning: catalog.weightsMeaning,
      weightsSource: catalog.weightsSource,
      topics: catalog.topics,
      currentProblem: this.current,
      lastResult: this.lastResult,
      score: {...this.score},
      problemNote: catalog.problemNote,
    };
  }

  /**
   * Show a new practice problem on the page.
   *
   * :param topic: A topic id.
   * :param seed: Optional seed.
   * :return: The new state or a refusal.
   */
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

  /**
   * Check an answer to the problem on the page and count it.
   *
   * :param answer: What the student typed.
   * :return: The new state or a refusal.
   */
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
    const rows = state.units.map((u) => {
      const row = View.el("tr");
      row.append(View.el("td", String(u.unit)), View.el("td", u.title), View.el("td", `${u.weightPercent[0]}–${u.weightPercent[1]}%`));
      return row;
    });
    document.getElementById("units").replaceChildren(...rows);
    const topics = state.topics.map((t) => {
      const option = new Option(`Unit ${t.unit}: ${t.title}`, t.id);
      return option;
    });
    document.getElementById("topic").replaceChildren(...topics);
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
