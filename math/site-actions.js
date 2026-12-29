import { App } from "./script.js";
import { Problems } from "./problems.js";

const TOPIC_IDS = Problems.TOPICS.map((t) => t.id);

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_site_state",
      description: "Read the practice desk: its courses with unit names and College Board exam weight ranges, the practice topics, the problem now on the page (never its answer), the last result, the visitor's score and their weakSpots (topics they miss most). Call it before answering about units, weights or practice, and again in each turn that needs it: the visitor can also use the page. Changes nothing.",
      effect: "read",
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: () => App.page.getState(),
    });
    actions.register({
      name: "new_problem",
      description: "Call it only when the visitor asks for a practice problem. Show a new original problem on the page for a topic id from website_get_site_state. Returns the state with the problem's statement; its answer is hidden. Repeat the statement exactly as the prompt field gives it, in plain text, and ask for the answer. Never write a problem or answer yourself.",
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
    });
    actions.register({
      name: "check_answer",
      description: "Call it only when the visitor asks you to check their answer to the problem on the page. Code checks it and counts it in their score. Returns whether it is correct, the correct answer and the worked steps. Do not decide correctness yourself: report this result, then explain the steps.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["answer"],
        properties: {answer: {type: "string", maxLength: 40, description: "The visitor's answer exactly as they gave it."}},
      },
      execute: (args) => App.page.checkAnswer(args.answer),
    });
  }
}

export const registerActions = SiteActions.registerActions;
