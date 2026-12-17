// The reads the AP Calculus Desk shares with other agent sites through its action bridge.
// The bridge loads this file in a hidden frame with no page, so it imports only the desk's
// rules. Everything here is public or computed from the question alone, so any site may call it.
import { Desk } from "../desk.js";
import { Problems } from "../problems.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
    actions.register(BridgeActions.newProblemAction());
    actions.register(BridgeActions.checkProblemAction());
  }

  static readStateAction() {
    return {
      name: "get_site_state",
      description: "Read the units of AP Calculus AB and BC with College Board's exam weight ranges and the practice topics. Does not include any visitor's page or score. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: () => Desk.catalog(),
    };
  }

  static newProblemAction() {
    return {
      name: "new_problem",
      description: "Make an original practice problem for a topic id from website_get_site_state. Returns its statement and id; the answer is hidden. Shows nothing on any page and stores nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["topic"],
        properties: {
          topic: {type: "string", enum: Problems.TOPICS.map((t) => t.id), description: "A topic id."},
          seed: {type: "integer", minimum: 1, maximum: Problems.MAX_SEED, description: "Optional seed."},
        },
      },
      execute: (args) => Desk.newProblem(args.topic, args.seed),
    };
  }

  static checkProblemAction() {
    return {
      name: "check_problem",
      description: "Check a student's answer to a problem made by website_new_problem, by its id. Returns whether it is right, the correct answer and the worked steps. Stores nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["problemId", "answer"],
        properties: {
          problemId: {type: "string", maxLength: 40, description: "The id returned with the problem."},
          answer: {type: "string", maxLength: 40, description: "The answer as the student gave it."},
        },
      },
      execute: (args) => Desk.check(args.problemId, args.answer),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
