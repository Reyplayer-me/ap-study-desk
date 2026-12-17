// Registers the AP Calculus Desk's operations with the agent runtime. Each action wraps the
// page's own operation, so the assistant and the page's controls share one set of rules.
import { App } from "./script.js";
import { Problems } from "./problems.js";

const TOPIC_IDS = Problems.TOPICS.map((t) => t.id);

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.setCourseAction());
    actions.register(SiteActions.newProblemAction());
    actions.register(SiteActions.checkAnswerAction());
  }

  static readStateAction() {
    return {
      name: "get_site_state",
      description: "Read the units of AP Calculus AB and BC with College Board's exam weight ranges, the practice topics, the course chosen on the page, the problem now on the page (never its answer), the last result and the visitor's score. Call it before answering about units, weights or practice, and again in each turn that needs it: the visitor can also use the page. Changes nothing.",
      effect: "read",
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: () => App.page.getState(),
    };
  }

  static setCourseAction() {
    return {
      name: "set_course",
      description: "Call it only when the visitor asks. Switch the page between AP Calculus AB (ab) and BC (bc). This clears the problem on the page. The visitor can switch back on the page. Returns the new state.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["course"],
        properties: {course: {type: "string", enum: ["ab", "bc"], description: "ab or bc."}},
      },
      execute: (args) => App.page.setCourse(args.course),
    };
  }

  static newProblemAction() {
    return {
      name: "new_problem",
      description: "Call it only when the visitor asks for a problem. Show a new original practice problem on the page for a topic id from website_get_site_state. Topics in units 9 and 10 need course bc. Returns the state with the problem's statement; its answer is hidden. Say the statement to the visitor and ask for their answer. Never work out the answer yourself.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["topic"],
        properties: {
          topic: {type: "string", enum: TOPIC_IDS, description: "A topic id from website_get_site_state."},
          seed: {type: "integer", minimum: 1, maximum: Problems.MAX_SEED, description: "Optional. The same seed gives the same problem. Leave out for a random one."},
        },
      },
      execute: (args) => App.page.newProblem(args.topic, args.seed),
    };
  }

  static checkAnswerAction() {
    return {
      name: "check_answer",
      description: "Call it only when the visitor asks you to check their answer to the problem on the page. Code checks it and counts it in their score. Returns whether it is correct, the correct answer and the worked steps. Do not decide correctness yourself: report this result, then explain the steps.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["answer"],
        properties: {answer: {type: "string", maxLength: 40, description: "The visitor's answer exactly as they gave it: an integer, a fraction like 7/3, or a decimal."}},
      },
      execute: (args) => App.page.checkAnswer(args.answer),
    };
  }
}

export const registerActions = SiteActions.registerActions;
