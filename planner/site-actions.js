// Registers the AP Planner's operations with the agent runtime. agent-manifest.json
// loads this module through "actions.module". Only the names in "actions.agentTools"
// become model tools, called website_<name>. Each action wraps the page's own operation,
// so the assistant and the page's controls share one set of rules.
import { App } from "./script.js";

class SiteActions {
  /**
   * Register every action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.setCoursesAction());
    actions.register(SiteActions.setStudyTimeAction());
    actions.register(SiteActions.setConfidenceAction());
  }

  /**
   * Describe the read of the whole planner state.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_site_state",
      description: "Read the planner: the exam calendar for 2027 (id, name, date, session), the visitor's chosen courses, exam order, exams that share a session, weekly study plan, study hours and the links to the practice desks for AP Calculus AB/BC and AP Physics 1. Call it before answering about exams, dates or the plan, and again in each turn that needs it: the visitor can also use the page. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.readState,
    };
  }

  /**
   * Return a fresh copy of the state.
   *
   * :return: The page state.
   */
  static readState() {
    return App.page.getState();
  }

  /**
   * Describe the write that chooses the exams.
   *
   * :return: The action definition.
   */
  static setCoursesAction() {
    return {
      name: "set_courses",
      description: "Call it only when the visitor asks. Replace the chosen AP exams with this list, using ids from website_get_site_state. The visitor can change it back on the page. Returns the new state with the exams that share a session and the plan, or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["courses"],
        properties: {
          courses: {
            type: "array",
            maxItems: 40,
            items: {type: "string", enum: App.page.examIds()},
            description: "Exam ids the visitor takes, such as calculus-bc. The whole list: it replaces the earlier choice.",
          },
        },
      },
      execute: SiteActions.setCourses,
    };
  }

  /**
   * Choose exams through the page's operation.
   *
   * :param args: The validated arguments.
   * :return: The new state or a refusal.
   */
  static setCourses(args) {
    return App.page.setCourses(args.courses);
  }

  /**
   * Describe the write that sets study time.
   *
   * :return: The action definition.
   */
  static setStudyTimeAction() {
    return {
      name: "set_study_time",
      description: "Call it only when the visitor asks. Set the hours a week they can study, and optionally the date the plan starts. The visitor can change it back on the page. Returns the new state with the rebuilt plan, or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["hoursPerWeek"],
        properties: {
          hoursPerWeek: {type: "number", minimum: 1, maximum: 40, description: "Study hours a week, 1 to 40, in half hours."},
          startDate: {type: "string", description: "Optional first day of the plan, written YYYY-MM-DD. Leave out to start today."},
        },
      },
      execute: SiteActions.setStudyTime,
    };
  }

  /**
   * Set study time through the page's operation.
   *
   * :param args: The validated arguments.
   * :return: The new state or a refusal.
   */
  static setStudyTime(args) {
    return App.page.setStudyTime(args.hoursPerWeek, args.startDate);
  }

  /**
   * Describe the write that rates the visitor's confidence in a course.
   *
   * :return: The action definition.
   */
  static setConfidenceAction() {
    return {
      name: "set_confidence",
      description: "Call it only when the visitor asks. Say how confident they are in one chosen course: 1 needs work, 2 okay, 3 strong. Weaker courses get more hours in the plan. The course must already be chosen. Returns the new state or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id", "level"],
        properties: {
          id: {type: "string", enum: App.page.examIds(), description: "A chosen exam id from website_get_site_state."},
          level: {type: "integer", minimum: 1, maximum: 3, description: "1 needs work, 2 okay, 3 strong."},
        },
      },
      execute: SiteActions.setConfidence,
    };
  }

  /**
   * Set confidence through the page's operation.
   *
   * :param args: The validated arguments.
   * :return: The new state or a refusal.
   */
  static setConfidence(args) {
    return App.page.setConfidence(args.id, args.level);
  }
}

export const registerActions = SiteActions.registerActions;
