// The reads the AP Planner shares with other agent sites through its action bridge. The
// bridge loads this file in a hidden frame with no page, so it imports only data and
// rules, never script.js. A partner's agents get only the names in "actions.agentTools".
import { ApData } from "../data.js";
import { Config } from "../config.js";
import { Planner } from "../logic.js";

class BridgeActions {
  /**
   * Every site, for reads that return only public facts: the 2027 exam calendar and
   * the sessions that clash. Nothing here depends on a visitor.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
    actions.register(BridgeActions.findConflictsAction());
  }

  /**
   * Describe the shared read of the calendar.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_site_state",
      description: "Read the 2027 AP exam calendar (id, name, date, session) and the links to the practice desks. Does not include any visitor's chosen courses or plan. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: BridgeActions.readState,
    };
  }

  /**
   * Return the public calendar.
   *
   * :return: The exams, the source and the desk links.
   */
  static readState() {
    return {
      catalog: ApData.EXAMS,
      calendarSource: ApData.SOURCE,
      courseDesks: Object.values(Config.DESKS),
    };
  }

  /**
   * Describe the shared read that finds sessions two exams share.
   *
   * :return: The action definition.
   */
  static findConflictsAction() {
    return {
      name: "find_conflicts",
      description: "Given exam ids from website_get_site_state, list the exams that share a session of the same day. Changes nothing and stores nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["courses"],
        properties: {
          courses: {type: "array", maxItems: 40, items: {type: "string", enum: ApData.EXAMS.map((exam) => exam.id)}, description: "Exam ids."},
        },
      },
      execute: BridgeActions.findConflicts,
    };
  }

  /**
   * Find the conflicts among exams.
   *
   * :param args: The validated arguments.
   * :return: The conflicts.
   */
  static findConflicts(args) {
    return {conflicts: Planner.conflicts([...new Set(args.courses)])};
  }
}

export const registerActions = BridgeActions.registerActions;
